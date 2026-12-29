// The game review's brain. It replays a finished game from its record and plays each position on to the end many times with
// the game's own bots: the share of those games a seat wins is its win chance there. A move is judged against the bots'
// best ideas in the same position, over the same deals of everything that player could not see (games/redeal.js). No server and
// no outside service: it runs in the player's browser (reviewworker.js), a little at a time, and gets surer as it goes on.
import { redeal } from './games/redeal.js?v=my93iful';
import { dice, withDice } from './games/chance.js?v=my93iful';

const copy = x => (typeof structuredClone === 'function' ? structuredClone(x) : JSON.parse(JSON.stringify(x)));
const same = (a, b) => canon(a) === canon(b);
const canon = x => (x === null || typeof x !== 'object' ? JSON.stringify(x) ?? 'null' : Array.isArray(x) ? `[${x.map(canon).join()}]` : `{${Object.keys(x).filter(k => x[k] !== undefined && x[k] !== null).sort().map(k => `${k}:${canon(x[k])}`).join()}}`);
export const actorsOf = (g, s) => (typeof g.actors === 'function' ? g.actors(s) : [g.actor(s)].filter(a => a !== null && a !== undefined));

/** Every position of a recorded game: states[k] is the position before move k; the last one is the end. Throws when the
 *  record doesn't fit the rules any more (they changed since). */
export function replay(g, rec) {
  const states = [rec.first]; let s = rec.first;
  rec.moves.forEach(([seat, move, seed], k) => {
    s = copy(s);
    const err = withDice(seed || 1, () => (move === null ? (g.pass(s), null) : g.applyMove(s, seat, move))).result;
    if (err) throw new Error(`move ${k}: ${err}`);
    states.push(s);
  });
  return states;
}

/** Who won: 1 for the winner (shared when several are marked), else 0; the same choice as the results panel. */
export function wins(rk, n) {
  const w = Array(n).fill(0), marked = rk.some(x => x.won !== undefined);
  (marked ? rk.filter(x => x.won) : [rk[0]]).forEach((x, _, all) => { w[x.seat] = marked && !rk[0].team && !rk.some(y => y.role) ? 1 / all.length : 1; });
  return w;
}

/** One playout from s (changed): the bots play on to the end. Mostly their first choice, now and then the second or third,
 *  as people do. Returns the final ranking. */
const SLIP = 0.12, LIMIT = 1500, SINGLE = { glasshouse: 1 }; // SINGLE: finding one move is far quicker there than ranking them all
function playout(g, s, rnd) {
  for (let i = 0; i < LIMIT && !g.isOver(s); i++) {
    const on = actorsOf(g, s), a = on[on.length > 1 ? Math.floor(rnd() * on.length) : 0];
    const one = SINGLE[g.meta.id], slip = rnd() < (one ? SLIP / 5 : SLIP), r = slip || !one ? g.rankMoves(s, a, rnd, 'medium') : null;
    const m = r && r.length ? r[slip && r.length > 1 ? 1 + Math.floor(rnd() * Math.min(2, r.length - 1)) : 0].m : g.botMove(s, a, rnd);
    if (g.applyMove(s, a, m) && g.applyMove(s, a, g.botMove(s, a, rnd))) g.pass(s);
  }
  return g.ranking(s);
}

/** What a move is worth to its player at the end of a playout: half winning, half by how much. (Counting only wins would need
 *  many more games to tell two close moves apart.) `scale`: a usual margin in this game. */
function worth(rk, seat, scale) {
  const win = wins(rk, rk.length)[seat], me = rk.find(x => x.seat === seat);
  if (rk[0].team || rk.some(x => x.role) || !Number.isFinite(me.points)) return win;
  const best = Math.max(...rk.filter(x => x.seat !== seat).map(x => x.points));
  return 0.5 * win + 0.5 / (1 + Math.exp(-1.6 * (me.points - best) / scale));
}

/** The seat's choices in the game: [{ k (move number), base (the position to judge it from), played }]. In a round where
 *  everyone picks at once, the position is the one before anybody else's pick, because nobody could see those. */
export function choices(g, rec, states, seat) {
  const out = [];
  rec.moves.forEach(([who, move, , , auto], k) => {
    if (who !== seat || move === null || auto) return;
    let b = k; while (b > 0 && rec.moves[b - 1][0] !== seat && actorsOf(g, states[b - 1]).includes(seat) && actorsOf(g, states[b - 1]).length > 1) b--;
    out.push({ k, base: b, played: move });
  });
  return out;
}

export const GRADES = ['great', 'best', 'good', 'slip', 'mistake', 'blunder'], ENOUGH = 12;
/** From win chance lost (0–1) to a grade, or null while too few games have been played on from there. Doubtful cases go the
 *  player's way: the loss must stand clear of the noise. */
export function grade(c) {
  if (c.top || c.only) return 'best';
  if (c.n < ENOUGH) return null;
  const lost = c.lost, sure = lost > 1.3 * c.se;
  if (lost < -0.03 && -lost > 2 * c.se) return 'great';
  if (lost < 0.015) return 'best';
  if (!sure || lost < 0.04 || c.chance >= 0.95 || c.bestChance <= 0.05) return 'good'; // (nothing was really lost in a game already won or gone)
  return lost < 0.09 ? 'slip' : lost < 0.18 ? 'mistake' : 'blunder';
}
/** 0–100 for a whole game: every judged choice counts the same, by its grade. */
const MARKS = { great: 100, best: 100, good: 85, slip: 60, mistake: 30, blunder: 0 };
export function accuracy(all) {
  const list = all.map(grade).filter(Boolean);
  return list.length ? Math.round(list.reduce((a, x) => a + MARKS[x], 0) / list.length) : null;
}

/**
 * Work through a game, a bit at a time: an async generator that yields { curve, picks, done, sure } now and then. After a
 * report with `done` (the time is up) it goes on for next(ms) more; `sure` means there is nothing left to look at. `part` of
 * `parts` splits the work between several workers.
 *   curve: [{ k, p: [win chance per seat], n }]     picks: [{ k, top, best (move), lost, se, chance, bestChance, points, n }]
 */
export async function* analyse(g, rec, seat, { budget = 20000, part = 0, parts = 1, maxPoints = 40, now = () => performance.now(), rest = null } = {}) {
  const id = g.meta.id, states = replay(g, rec), n = states[0].players ? states[0].players.length : g.ranking(states[states.length - 1]).length;
  const N = states.length - 1; let t0 = now(); const over = () => now() - t0 > budget;
  maxPoints = Math.min(maxPoints, 28);
  const step = Math.max(1, N / maxPoints), marks = [...new Set(Array.from({ length: Math.min(maxPoints, N) }, (_, i) => Math.round(i * step)))].filter(k => k < N);
  const curve = marks.filter((_, i) => i % parts === part).map(k => ({ k, sum: Array(n).fill(0), n: 0 }));
  let scale = 0, margins = 0, last = now();
  const run = (s, know, salt, first) => { // one playout from a copy of s with its hidden parts dealt again
    const c = copy(s), rnd = dice(salt * 2654435761 >>> 0);
    redeal(id, c, know, rnd);
    return withDice((salt * 40503) >>> 0 || 1, () => { if (first && g.applyMove(c, seat, first)) return null; return playout(g, c, rnd); }).result;
  };
  const learn = rk => { const p = rk.map(x => x.points).filter(Number.isFinite).sort((a, b) => b - a); if (p.length > 1) { margins++; scale += (Math.abs(p[0] - p[1]) + 1 - scale) / margins; } };

  // which choices need a closer look: where the bots would have done something else
  const picks = [];
  for (const c of choices(g, rec, states, seat).filter((_, i) => i % parts === part)) {
    const s = states[c.base], ideas = []; let r = [];
    try { r = withDice(c.k + 1, () => g.rankMoves(copy(s), seat, dice(c.k + 7), 'hard')).result || []; } catch { /* no ideas here */ }
    for (const x of r) { if (ideas.length > 3) break; if (!ideas.some(m => same(m, x.m))) ideas.push(x.m); }
    if (r.length < 2 && ideas.length && same(ideas[0], c.played)) continue; // nothing to choose
    const says = m => { try { return g.describe(s, seat, m) || ''; } catch { return ''; } }, mineSays = says(c.played), alike = m => same(m, c.played) || (!!mineSays && says(m) === mineSays);
    const top = !!ideas.length && alike(ideas[0]);
    picks.push({ k: c.k, base: c.base, played: c.played, top, alts: top ? [] : ideas.filter(m => !alike(m)).slice(0, 3).map(m => ({ m, sum: 0, pts: 0, n: 0 })), first: { sum: 0, n: 0 }, mine: { sum: 0, n: 0 }, d: [], pd: [], best: null, open: !top, hope: 1 });
    if (rest && now() - last > 30) { await rest(); last = now(); }
  }

  const report = done => ({
    done, sure: curve.every(c => c.n >= 48) && picks.every(p => !p.open), part, curve: curve.filter(c => c.n).map(c => ({ k: c.k, n: c.n, p: c.sum.map(x => x / c.n) })),
    picks: picks.map(p => {
      const m = p.d.length, mean = m ? p.d.reduce((a, b) => a + b, 0) / m : 0, sd = m > 1 ? Math.sqrt(p.d.reduce((a, b) => a + (b - mean) ** 2, 0) / (m - 1)) : 0.3;
      const chance = p.mine.n ? p.mine.sum / p.mine.n : null;
      return { k: p.k, base: p.base, top: p.top, only: !p.top && !p.alts.length, best: p.best ? p.best.m : null, n: m, lost: mean, se: m ? Math.max(0.01, sd / Math.sqrt(m)) : 1, chance, bestChance: chance === null ? null : Math.max(0, Math.min(1, chance + mean)), points: p.pd.length ? p.pd.reduce((a, b) => a + b, 0) / p.pd.length : 0 };
    }),
  });
  const pts = (rk, i) => { const x = rk.find(y => y.seat === i); return x && Number.isFinite(x.points) ? x.points : 0; };
  let salt = 1 + part * 7919, shown = now();
  for (let round = 0; ; round++) {
    if (over()) { const more = yield report(true); if (!more) return; budget = more; t0 = shown = last = now(); }
    for (const c of curve) { // the curve: 4 more playouts for each point that is still loose
      if (c.n >= 48 || (round && c.n > 4 * round)) continue;
      for (let j = 0; j < 4 && !over(); j++) { const rk = run(states[c.k], null, salt += 3); if (rk) { learn(rk); wins(rk, n).forEach((w, i) => { c.sum[i] += w; }); c.n++; } }
      if (rest && now() - last > 30) { await rest(); last = now(); }
      if (now() - shown > 500) { shown = now(); yield report(false); }
    }
    if (!round) { // too much to do in the time? then go straight to the bots' first idea instead of comparing three
      const each = (now() - t0) / Math.max(1, 4 * curve.length), open = picks.filter(p => p.open);
      if (open.length * 44 * each > budget - (now() - t0)) open.forEach(p => { p.best = p.alts[0] || null; if (!p.best) p.open = false; });
    }
    picks.sort((a, b) => b.hope - a.hope); // where the most may have been lost comes first, in case the time runs out
    for (const p of picks) { // the choices: first find the best other idea, then measure it against the move played on new deals
      if (!p.open || over()) continue;
      const S = states[p.base], T = Math.max(1, scale);
      if (!p.best) {
        for (let j = 0; j < 5 && !over(); j++) { salt += 3; for (const a of [{ m: p.played, mine: 1 }, ...p.alts]) { const rk = run(S, seat, salt, a.m), to = a.mine ? p.first : a; if (rk) { to.sum += worth(rk, seat, T); to.n++; } } }
        const ok = p.alts.filter(a => a.n).sort((a, b) => b.sum / b.n - a.sum / a.n);
        if (ok.length) { p.best = ok[0]; p.hope = ok[0].sum / ok[0].n - (p.first.n ? p.first.sum / p.first.n : 0); } else p.open = false;
      } else {
        for (let j = 0; j < 6 && !over(); j++) {
          salt += 3; const a = run(S, seat, salt, p.played), b = run(S, seat, salt, p.best.m); if (!a || !b) { p.open = !!a; if (!a) break; continue; }
          p.d.push(worth(b, seat, T) - worth(a, seat, T)); p.pd.push(pts(b, seat) - pts(a, seat)); p.mine.sum += wins(a, n)[seat]; p.mine.n++;
        }
        const m = p.d.length, mean = p.d.reduce((a, b) => a + b, 0) / (m || 1), se = Math.sqrt(p.d.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, m - 1) / Math.max(1, m));
        p.hope = mean + se;
        if (m >= 60 || (m >= 18 && mean + 1.6 * se < 0.03) || (m >= 30 && mean - 2.5 * se > 0.18)) p.open = false; // clear enough
      }
      if (rest && now() - last > 30) { await rest(); last = now(); }
      if (now() - shown > 500) { shown = now(); yield report(false); }
    }
    if (curve.every(c => c.n >= 48) && picks.every(p => !p.open)) { yield report(true); return; }
  }
}

/** What a finished game's record says without any playouts: scores as they went, the lead, thinking time. */
export function story(g, rec) {
  const states = replay(g, rec), end = g.ranking(states[states.length - 1]), n = end.length, team = !!end[0].team, roles = end.some(x => x.role);
  const at = s => { try { const rk = g.ranking(s), p = Array(n).fill(0); rk.forEach(x => { p[x.seat] = Number.isFinite(x.points) ? x.points : 0; }); return p; } catch { return null; } };
  const scores = states.map(at), ok = !roles && scores.every(Boolean), out = { moves: rec.moves.length, n, scores: ok ? scores : null, team, roles };
  out.think = Array.from({ length: n }, (_, i) => { const t = rec.moves.filter(m => m[0] === i && !m[4]).map(m => m[3] / 10).sort((a, b) => a - b); return { moves: t.length, median: t.length ? t[t.length >> 1] : 0, longest: t.length ? t[t.length - 1] : 0 }; });
  if (ok && !team) {
    let lead = null, changes = 0; const held = Array(n).fill(0); let jump = { gain: 0 };
    scores.forEach((p, k) => {
      const top = Math.max(...p), who = p.flatMap((x, i) => (x === top ? [i] : []));
      if (who.length === 1) { if (lead !== null && lead !== who[0]) changes++; lead = who[0]; held[lead]++; }
      if (k) p.forEach((x, i) => { const d = x - scores[k - 1][i]; if (d > jump.gain && k < scores.length - 1) jump = { gain: d, seat: i, k: k - 1 }; });
    });
    out.changes = changes; out.held = held.map(x => x / scores.length); out.jump = jump.gain ? jump : null;
  }
  return out;
}
