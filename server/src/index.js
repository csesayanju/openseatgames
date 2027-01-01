// Open Seat Games game server: a Cloudflare Worker with two Durable Objects.
//   Room  — one per table code. Holds the authoritative game state, validates every move,
//           plays bots, and sends each connected player only the view they are allowed to see.
//   Lobby — a single directory of tables that are waiting for players.
import { DurableObject } from 'cloudflare:workers';
import { GAMES, useTestGames } from './games.js';
import { levelMove, BOT_LEVELS, FIRST } from '../../web/games/levels.js';
import { Stats, parseUA, DID_RE, SRC_RE } from './stats.js';
import { weekOf, dayOf, PERIOD_RE, seeded, who, saveScore, topScores, weeklyScore, reportScore, boardFor, hideScore } from './weekly.js';
import { readBoards, putBoards } from './backup.js';
import { cleanName, badName } from './names.js';
import { tryMove, botTurn, safely, stalled, MOVE_LIMIT } from './guard.js';
import { quiet, keep } from './undo.js';
import { cleanPlan, addGame, nightView } from './night.js';
import { newSeed, startRecord, record, unrecord } from './record.js';
import { together, actorsOf, nextClocks, seatDue, botPause } from './turns.js';
import { lockout } from './lockout.js';
import { Busy, viaDO, busyReply, nextReset } from './busy.js';
export { Stats };

/** A table's look: '' (classic) or one of the game's skins, such as 'desi'. */
const skinFor = (game, skin) => (GAMES[game] && (GAMES[game].meta.skins || []).includes(skin) ? skin : '');

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
/** How many quick reactions the table offers (the emoji themselves live in the web app). */
const REACTIONS = 5;

/** Bot names for each look: robot names, so nobody mistakes a bot for a person, in the look's own flavour. */
const BOT_NAMES = {
  '': ['Bolt', 'Gizmo', 'Sprocket', 'Widget', 'Rivet', 'Dynamo', 'Pixel', 'Servo', 'Gadget', 'Cog'],
  desi: ['Robo Raja', 'Botu', 'Chip Chacha', 'Pixel Pandit', 'Gizmo Guru', 'Robo Rani', 'Bolt Babu', 'Yantra', 'Servo Seth', 'Pulley Pehelwan'],
  bangla: ['যন্ত্রদাদা', 'বটু', 'কলকব্জা', 'রোবো রানি', 'চিপকাকু', 'পিক্সেলপিসি', 'বোল্টু', 'কলের মামা', 'স্ক্রুমাসি', 'ব্যাটারিবাবু'], // in Bengali script
};
/** A free bot name for this table's look. */
const botName = r => { const used = r.seats.map(s => s.name); return (BOT_NAMES[r.skin || ''] || BOT_NAMES['']).find(n => !used.includes(n)) || 'Bot'; };
const REPORTS_MAX = 3, REPORT_CHARS = 500, REPORT_STATE = 150e3; // problem reports: per player and game, the note, the game's copy
const BOT_DELAY_MS = 900;
const READ_MS = 180e3;                 // the longest the bots wait while the one person at the table reads the guide or a round's result
const UNDO_PAUSE = 3;                  // times BOT_DELAY_MS: time to take back a slip before a bot answers it
const AWAY_MS = 45e3;                  // a player who drops out gets this long on their move before a bot stands in
const TIMERS = [0, 30, 60, 120];       // per-move timer choices in seconds (0 = off)
const ROOM_TTL_MS = 48 * 3600e3;      // idle tables are removed after two days
const LOBBY_TTL_MS = 6 * 3600e3;      // open-table listings older than this are hidden
const PID_RE = /^[A-Za-z0-9_-]{16,64}$/;
/** What a big screen that is the host may do: run the table, never play in it. */
const TV_CAN = ['addBot', 'kick', 'private', 'listed', 'level', 'quick', 'timer', 'hints', 'skin', 'switch', 'night', 'next', 'start', 'rematch', 'close'];

/* ---------------- helpers ---------------- */
/** A private table's invite key: 6 letters and digits, in the invite link after the code (#ABCD-K3X9Q2). */
const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
function allowedOrigin(req, env) {
  const o = req.headers.get('Origin');
  if (!o) return null;
  try {
    const u = new URL(o);
    if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') return o;
  } catch { return null; }
  const list = String(env.ALLOWED_ORIGINS || '').split(',').map(x => x.trim()).filter(Boolean);
  return list.includes(o) ? o : null;
}
function json(data, status, origin) {
  const h = { 'Content-Type': 'application/json' };
  if (origin) { h['Access-Control-Allow-Origin'] = origin; h['Vary'] = 'Origin'; }
  return new Response(JSON.stringify(data), { status: status || 200, headers: h });
}

/** Durable Object stubs whose calls turn a failure (a throw, or a 5xx reply) into Busy: see busy.js. */
const guarded = stub => ({ fetch: (...a) => viaDO(() => stub.fetch(...a)) });
const statsStub = env => guarded(env.STATS.get(env.STATS.idFromName('main')));
const lobbyStub = env => guarded(env.LOBBY.get(env.LOBBY.idFromName('main')));
const roomStub = (env, code) => guarded(env.ROOMS.get(env.ROOMS.idFromName(code)));
async function sameKey(a, b) {
  const e = new TextEncoder(), x = e.encode(a), y = e.encode(b);
  if (x.byteLength !== y.byteLength) return false;
  return crypto.subtle.timingSafeEqual(x, y);
}

/* ---------------- rate limits ----------------
 * A fixed window per address and kind, kept in this Worker's memory only (addresses are never stored or logged).
 * Each Cloudflare location runs its own copy, so this stops floods and scripts rather than counting exactly.
 * Two windows each: a short one with room for a full hall on one Wi-Fi (300 phones that all lose it and come back; see
 * tools/crowd.mjs), and an hour that keeps one address from using up the free plan's day. */
const HOUR = 3600e3;
const LIMITS = { create: [[300, 600e3], [600, HOUR]], join: [[800, 60e3], [6000, HOUR]], read: [[3000, 60e3], [40000, HOUR]], count: [[1000, 60e3], [6000, HOUR]] };
const windows = new Map();
function overLimit(kind, req, env) {
  const ip = req.headers.get('CF-Connecting-IP') || 'local', now = Date.now(), scale = Number(env.RATE_SCALE) || 1;
  let over = false;
  for (const [max, span] of LIMITS[kind]) {
    const key = `${kind}:${span}:${ip}`; let w = windows.get(key);
    if (!w || now - w.t > span) { if (windows.size > 50000) windows.clear(); w = { t: now, n: 0 }; windows.set(key, w); }
    if (++w.n > max * scale) over = true;
  }
  return over;
}
const tooMany = origin => new Response(JSON.stringify({ error: 'Too many requests from your connection. Please wait a minute and try again.' }),
  { status: 429, headers: { 'Content-Type': 'application/json', 'Retry-After': '60', ...(origin ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {}) } });

/** This week's challenge (local test servers may set WEEKLY_TEST_GAME to a game that is quick to play through). */
const thisWeek = env => { const w = weekOf(); if (env.WEEKLY_TEST_GAME && GAMES[env.WEEKLY_TEST_GAME]) w.game = env.WEEKLY_TEST_GAME; return w; };
/** Today's game (in India's day), never this week's game (DAILY_TEST_GAME does the same for local test servers). */
const thisDay = env => { const d = dayOf(); if (env.DAILY_TEST_GAME && GAMES[env.DAILY_TEST_GAME]) d.game = env.DAILY_TEST_GAME; return d; };

/** The admin key check, with a lockout: 5 wrong keys from one address in 15 minutes lock that address out for an
 *  hour; 100 wrong keys in an hour from anywhere lock the admin API for an hour. Counted in the Lobby, so every
 *  Cloudflare location sees the same count (addresses are kept only as a one-way code, and only for the lockout). */
async function adminCheck(req, env, origin) {
  if (!env.ADMIN_KEY) return json({ error: 'The ADMIN_KEY secret is not set on the server yet.' }, 503, origin);
  const lobby = lobbyStub(env), ip = await who('ip:' + (req.headers.get('CF-Connecting-IP') || 'local'));
  const guard = async op => (await lobby.fetch('https://lobby/adminguard', { method: 'POST', body: JSON.stringify({ op, ip }) })).json();
  const st = await guard('check');
  if (st.locked) return json({ error: `Too many wrong admin keys. Try again in ${Math.ceil(st.locked / 60000)} minutes.` }, 429, origin);
  const auth = req.headers.get('Authorization') || '';
  if (!(await sameKey(auth, 'Bearer ' + env.ADMIN_KEY))) {
    if (!/^Bearer \S/.test(auth)) return json({ error: 'Wrong admin key.' }, 401, origin); // no key given: not a guess
    const f = await guard('fail');
    return json({ error: f.locked ? 'Too many wrong admin keys. The admin page is locked for an hour.' : `Wrong admin key. ${f.left} tries left before a lockout.` }, f.locked ? 429 : 401, origin);
  }
  await guard('ok'); // the right key clears this address's count
  return null;
}

/** Short-lived copies of the open-tables list and the weekly board, per Worker instance. */
let listCache = null, weeklyCache = null;

/* ---------------- worker entry ---------------- */
export default {
  /** Every route; a failed Durable Object call (the free plan's daily limit, most often) becomes a friendly 503. */
  async fetch(req, env) {
    try { return await route(req, env); } catch (e) {
      if (!(e instanceof Busy)) throw e;
      console.error(JSON.stringify({ problem: 'busy', path: new URL(req.url).pathname, msg: e.message })); // Workers logs only: the stats store may be the part that is down
      return busyReply(allowedOrigin(req, env));
    }
  },
};

async function route(req, env) {
    useTestGames(env);
    const url = new URL(req.url);
    const origin = allowedOrigin(req, env);

    if (req.method === 'OPTIONS') {
      if (!origin) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: {
        'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Max-Age': '86400', 'Vary': 'Origin' } });
    }
    // GET /api/health — up? ?deep=1 also asks the open-tables list and the stats store (for the uptime monitor)
    if (url.pathname === '/api/health') {
      if (!url.searchParams.has('deep')) return json({ ok: true, games: Object.keys(GAMES) }, 200, origin);
      const t0 = Date.now(), parts = {};
      for (const [k, f] of [['lobby', () => lobbyStub(env).fetch('https://lobby/list')], ['stats', () => statsStub(env).fetch('https://stats/ping')]]) {
        try { parts[k] = (await f()).status < 500; } catch { parts[k] = false; }
      }
      const ok = Object.values(parts).every(Boolean);
      return json({ ok, ...parts, ...(ok ? {} : { busy: true, retryAt: nextReset() }), games: Object.keys(GAMES).length, ms: Date.now() - t0, week: thisWeek(env).id }, ok ? 200 : 503, origin);
    }
    if (!origin) return json({ error: 'This server only accepts requests from the Open Seat Games website.' }, 403, null);
    { // which allowance this request uses
      const p = url.pathname, kind = (p === '/api/hit' || p === '/api/ev' || p === '/api/err') ? 'count' : (p === '/api/rooms' && req.method === 'POST') ? 'create'
        : /\/ws$/.test(p) ? 'join' : 'read';
      if (overLimit(kind, req, env)) return kind === 'count' ? json({ ok: false }, 202, origin) : tooMany(origin);
    }

    // POST /api/hit — anonymous page visit (see stats.js for exactly what is kept)
    if (url.pathname === '/api/hit' && req.method === 'POST') {
      let b = {};
      try { b = await req.json(); } catch { /* empty */ }
      const ua = parseUA(req.headers.get('User-Agent'), !!b.touch);
      if (!ua || !DID_RE.test(b.did || '')) return json({ ok: false }, 202, origin);
      const cf = req.cf || {};
      let ref = '';
      try { if (b.ref) { const h = new URL(b.ref).hostname; ref = h.endsWith('github.io') && b.ref.includes('/openseatgames') ? '' : h; } } catch { /* not a URL */ }
      await statsStub(env).fetch('https://stats/hit', { method: 'POST', body: JSON.stringify({
        did: b.did, page: String(b.page || '/').slice(0, 40), ref, src: SRC_RE.test(b.src || '') ? b.src : '', screen: b.screen, lang: b.lang, tz: b.tz, ...ua,
        country: cf.country || '', region: cf.region || '', city: cf.city || '' }) });
      return json({ ok: true }, 200, origin);
    }
    // POST /api/forget {did, pid} — "Forget this device" on the privacy page: its visits, sessions and funnel steps,
    // and its scores on the current weekly boards
    if (url.pathname === '/api/forget' && req.method === 'POST') {
      let b = {}; try { b = await req.json(); } catch { /* empty */ }
      if (DID_RE.test(b.did || '')) await statsStub(env).fetch('https://stats/forget', { method: 'POST', body: JSON.stringify({ did: b.did }) });
      if (PID_RE.test(b.pid || '')) { const n = thisWeek(env).n, d = thisDay(env).n; await lobbyStub(env).fetch('https://lobby/weekly/forget', { method: 'POST', body: JSON.stringify({ weeks: ['w' + n, 'w' + (n - 1), dayOf(d * 86400e3).id, dayOf((d - 1) * 86400e3).id], tag: await who(b.pid) }) }); }
      return json({ ok: true }, 200, origin);
    }
    // POST /api/err — a crash in the website (message, file and line only; no device id or names)
    if (url.pathname === '/api/err' && req.method === 'POST') {
      let b = {}; try { b = await req.json(); } catch { /* empty */ }
      if (!parseUA(req.headers.get('User-Agent'))) return json({ ok: false }, 202, origin);
      await statsStub(env).fetch('https://stats/err', { method: 'POST', body: JSON.stringify({ src: 'browser', kind: String(b.kind || 'error').slice(0, 20), game: GAMES[b.game] ? b.game : '', msg: String(b.msg || '').slice(0, 300) }) });
      return json({ ok: true }, 200, origin);
    }
    // POST /api/ev — a funnel step from the website: made a table, sent an invite, shared a result
    if (url.pathname === '/api/ev' && req.method === 'POST') {
      let b = {};
      try { b = await req.json(); } catch { /* empty */ }
      if (!parseUA(req.headers.get('User-Agent')) || !DID_RE.test(b.did || '') || !['create', 'invite', 'resultshare', 'review'].includes(b.ev)) return json({ ok: false }, 202, origin);
      await statsStub(env).fetch('https://stats/ev', { method: 'POST', body: JSON.stringify({ did: b.did, ev: b.ev, game: GAMES[b.game] ? b.game : '', kind: SRC_RE.test(b.kind || '') ? b.kind : '' }) });
      return json({ ok: true }, 200, origin);
    }
    // GET /api/admin/stats — usage report for the admin page (needs the ADMIN_KEY secret)
    if (url.pathname === '/api/admin/stats' && req.method === 'GET') {
      { const no = await adminCheck(req, env, origin); if (no) return no; }
      const r = await statsStub(env).fetch('https://stats/report');
      return json(await r.json(), 200, origin);
    }
    // GET /api/admin/problem?id=N — one reported problem with its copy of the game (admin key)
    if (url.pathname === '/api/admin/problem' && req.method === 'GET') {
      { const no = await adminCheck(req, env, origin); if (no) return no; }
      const r = await statsStub(env).fetch('https://stats/problem/get?id=' + (Number(url.searchParams.get('id')) || 0));
      return json(await r.json(), r.status, origin);
    }
    // GET /api/admin/social, POST /api/admin/social {op, ...} — the admin's posts and what each brought (admin key; social.js)
    if (url.pathname === '/api/admin/social' && (req.method === 'GET' || req.method === 'POST')) {
      { const no = await adminCheck(req, env, origin); if (no) return no; }
      const text = req.method === 'POST' ? await req.text() : undefined;
      if (text && text.length > 40e3) return json({ error: 'That is too long.' }, 413, origin);
      const r = await statsStub(env).fetch('https://stats/social', { method: req.method, body: text });
      return json(await r.json(), r.status, origin);
    }
    // GET /api/admin/backup?part=boards|<table>&after=N and POST /api/admin/backup {part, cols, rows} or {part: 'boards', boards}
    // — the admin's backup and restore (admin key; backup.js). A restore only adds what is missing.
    if (url.pathname === '/api/admin/backup' && (req.method === 'GET' || req.method === 'POST')) {
      { const no = await adminCheck(req, env, origin); if (no) return no; }
      const text = req.method === 'POST' ? await req.text() : '';
      if (text.length > 6e6) return json({ error: 'That is too long.' }, 413, origin);
      let b = {}; if (text) { try { b = JSON.parse(text) || {}; } catch { return json({ error: 'That is not a backup.' }, 400, origin); } }
      const boards = (text ? b.part : url.searchParams.get('part')) === 'boards';
      if (boards && text) { const n = thisWeek(env).n, d = thisDay(env).n; b.weeks = ['w' + n, 'w' + (n - 1), 'w' + (n - 2), dayOf(d * 86400e3).id, dayOf((d - 1) * 86400e3).id]; }
      const stub = boards ? lobbyStub(env) : statsStub(env), at = boards ? 'https://lobby/backup' : 'https://stats/backup' + url.search;
      const r = await stub.fetch(at, req.method === 'POST' ? { method: 'POST', body: JSON.stringify(b) } : undefined);
      return json(await r.json(), r.status, origin);
    }
    // GET /api/games — catalog
    if (url.pathname === '/api/games' && req.method === 'GET') {
      return json({ games: Object.values(GAMES).map(g => g.meta) }, 200, origin);
    }
    // GET /api/weekly — this week's challenge (the game, when it ends, the best scores) and today's game in `daily`
    // (the same, with its own board): one Lobby call for both, kept 20 s
    if (url.pathname === '/api/weekly' && req.method === 'GET') {
      const wk = thisWeek(env), day = thisDay(env), id = wk.id + ':' + day.id;
      if (!weeklyCache || weeklyCache.id !== id || Date.now() - weeklyCache.t > (env.LIST_CACHE_MS !== undefined ? Number(env.LIST_CACHE_MS) : 20000)) weeklyCache = { t: Date.now(), id, body: await (await lobbyStub(env).fetch(`https://lobby/weekly/top?week=${wk.id}&day=${day.id}`)).json() };
      const { daily, ...top } = weeklyCache.body;
      return json({ week: wk.id, game: wk.game, ends: wk.ends, now: Date.now(), ...top, daily: { day: day.id, game: day.game, ends: day.ends, quick: !!GAMES[day.game].meta.quick, ...(daily || { total: 0, top: [] }) } }, 200, origin);
    }
    // POST /api/report {week, id, did} — report a name on the weekly or the daily board (three different reporters hide it)
    if (url.pathname === '/api/report' && req.method === 'POST') {
      let b = {}; try { b = await req.json(); } catch { /* empty */ }
      if (!DID_RE.test(b.did || '') || !/^[0-9a-f]{10}$/.test(b.id || '') || !PERIOD_RE.test(b.week || '')) return json({ ok: false }, 400, origin);
      const r = await lobbyStub(env).fetch('https://lobby/weekly/report', { method: 'POST', body: JSON.stringify({ week: b.week, id: b.id, by: await who('report:' + b.did) }) });
      return json(await r.json(), 200, origin);
    }
    // GET /api/admin/weekly and POST /api/admin/weekly/hide {week, id, hide} — the weekly board with reports, and
    // today's daily board in `daily` (admin key; `week` may be a day's id)
    if (url.pathname.startsWith('/api/admin/weekly')) {
      { const no = await adminCheck(req, env, origin); if (no) return no; }
      const lobby = lobbyStub(env);
      if (req.method === 'POST') { const r = await lobby.fetch('https://lobby/weekly/hide', { method: 'POST', body: await req.text() }); return json(await r.json(), 200, origin); }
      const wk = thisWeek(env), day = thisDay(env), r = await lobby.fetch(`https://lobby/weekly/board?week=${wk.id}&day=${day.id}`), { daily, ...b } = await r.json();
      return json({ week: wk.id, game: wk.game, ...b, daily: { week: day.id, game: day.game, ...daily } }, 200, origin);
    }
    // GET /api/rooms — open tables
    if (url.pathname === '/api/rooms' && req.method === 'GET') {
      // the same answer for a few seconds (each ask of the Lobby counts against the free plan's daily requests)
      if (!listCache || Date.now() - listCache.t > (env.LIST_CACHE_MS !== undefined ? Number(env.LIST_CACHE_MS) : 4000)) listCache = { t: Date.now(), body: await (await lobbyStub(env).fetch('https://lobby/list')).json() };
      return json(listCache.body, 200, origin);
    }
    // POST /api/rooms {game, listed} — create a table
    if (url.pathname === '/api/rooms' && req.method === 'POST') {
      let body = {};
      try { body = await req.json(); } catch { /* empty body */ }
      const wk = body.daily ? thisDay(env) : body.weekly ? thisWeek(env) : null; // the weekly challenge and the daily game pick their own game
      if (wk) body = { game: wk.game, listed: false, hints: false, level: 'hard', quick: !!GAMES[wk.game].meta.quick, skin: body.skin, weekly: wk.id };
      if (!GAMES[body.game]) return json({ error: 'Unknown game.' }, 400, origin);
      for (let i = 0; i < 8; i++) {
        const code = Array.from({ length: 4 }, () => CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]).join('');
        const stub = roomStub(env, code);
        const r = await stub.fetch('https://room/init', { method: 'POST', body: JSON.stringify({ code, game: body.game, listed: body.listed !== false, hints: !!body.hints, skin: typeof body.skin === 'string' ? body.skin : '', level: body.level, quick: !!body.quick, weekly: body.weekly || '', night: !wk && Array.isArray(body.night) ? body.night : null, tvBy: !wk && PID_RE.test(body.tv || '') ? body.tv : '' }) });
        if (r.status === 201) return json({ code }, 201, origin);
      }
      return json({ error: 'Could not find a free table code. Try again.' }, 503, origin);
    }
    // GET /api/rooms/:code/ws — join a table over WebSocket
    const m = url.pathname.match(/^\/api\/rooms\/([A-Z]{4})\/ws$/);
    if (m) {
      if (req.headers.get('Upgrade') !== 'websocket') return json({ error: 'Expected a WebSocket.' }, 426, origin);
      return roomStub(env, m[1]).fetch(req);
    }
    return json({ error: 'Not found.' }, 404, origin);
}

/* ---------------- Room ---------------- */
export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    useTestGames(env);
    this.room = undefined;
    // Keep-alive pings are answered without waking the room.
    try { ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); } catch { /* older runtime */ }
  }
  async load() {
    if (this.room === undefined) this.room = (await this.ctx.storage.get('room')) || null;
    return this.room;
  }
  async save() {
    this.room.updated = Date.now();
    await this.ctx.storage.put('room', this.room);
  }
  lobby() { return this.env.LOBBY.get(this.env.LOBBY.idFromName('main')); }
  /** Best-effort report to the stats store; never blocks or breaks the game. */
  /** The game just ended: mark the table and count a finished game for each player at it (funnel step). */
  /** Something went wrong in the rules or the server: to the Worker's logs and the admin page (a few per table). */
  async logError(kind, detail = {}) {
    const r = this.room || {};
    console.error(JSON.stringify({ problem: kind, game: r.game, code: r.code, ...detail }));
    this.errs = (this.errs || 0) + 1;
    if (this.errs <= 20) await this.stat('err', { src: 'server', kind, game: r.game || '', msg: String(detail.msg || detail.crash || JSON.stringify(detail)).slice(0, 300) });
  }
  /** The game can't go on (the rules keep failing, or it stopped making progress): end it and say so. */
  async stopGame(why) {
    const r = this.room; r.status = 'over'; r.stopped = why; r.undo = [];
    await this.logError('stopped', { msg: why, moves: r.moves || 0 });
    this.note('game', { code: r.code, end: true, moves: r.moves || 0 });
  }
  async ended() {
    const r = this.room; r.status = 'over'; r.undo = [];
    if (r.night) addGame(r.night, r.game, safely(() => this.game().ranking(r.state), null) || [], r.seats);
    if (r.weekly) { // the player's score goes on this week's (or today's) board (worked out here, so it can't be faked)
      try {
        const i = r.seats.findIndex(x => !x.bot), score = i >= 0 ? safely(() => weeklyScore(this.game(), r.state, i), null) : null;
        if (score !== null) {
          const res = await this.lobby().fetch('https://lobby/weekly/score', { method: 'POST', body: JSON.stringify({ week: r.weekly, tag: await who(r.seats[i].pid), name: r.seats[i].name, score }) });
          r.weeklyRes = await res.json();
        }
      } catch { /* the board is best effort */ }
    }
    this.note('game', { code: r.code, end: true, moves: r.moves || 0 });
    for (const ws of this.openSockets()) {
      const a = ws.deserializeAttachment() || {};
      if (a.did && r.seats.some(x => !x.bot && x.pid === a.pid)) this.note('ev', { did: a.did, ev: 'finish', game: r.game });
    }
  }
  /** The stats are written after the players have been answered: a hall full of phones must not queue for them. */
  note(path, body) { this.ctx.waitUntil(this.stat(path, body)); }
  async stat(path, body) { try { await statsStub(this.env).fetch('https://stats/' + path, { method: 'POST', body: JSON.stringify(body) }); } catch { /* stats are optional */ } }
  async endSession(ws) {
    const a = ws.deserializeAttachment() || {};
    if (!a.sid || a.ended) return;
    a.ended = true;
    try { ws.serializeAttachment(a); } catch { /* closed */ }
    const seated = !!(this.room && this.room.seats.some(s => s.pid === a.pid));
    this.note('close', { sid: a.sid, seated, status: this.room ? this.room.status : 'closed' });
  }
  game() { return GAMES[this.room.game]; }

  async fetch(req) {
    const url = new URL(req.url);
    await this.load();
    if (url.pathname === '/init') {
      if (this.room) return new Response('taken', { status: 409 });
      const { code, game, listed, hints, skin, level, quick, weekly, night, tvBy } = await req.json();
      this.room = { code, game, listed: !!listed, hints: !!hints, skin: skinFor(game, skin), level: BOT_LEVELS.includes(level) || level === FIRST ? level : 'medium', timer: 0, quick: !!quick, weekly: weekly || '', private: false, key: newKey(), status: 'lobby', host: null, seats: [], state: null, night: night ? { plan: cleanPlan(night, GAMES), done: [] } : null, tvBy: tvBy || '', created: Date.now(), updated: Date.now() };
      await this.save();
      await this.ctx.storage.setAlarm(Date.now() + ROOM_TTL_MS);
      await this.syncLobby();
      return new Response('ok', { status: 201 });
    }
    // WebSocket join
    const pid = url.searchParams.get('pid') || '';
    if (!PID_RE.test(pid)) return new Response('bad player id', { status: 400 });
    if (this.ctx.getWebSockets().length >= 60) return new Response('This table has too many people connected.', { status: 429 }); // players plus watchers
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    if (!this.room) {
      server.send(JSON.stringify({ t: 'missing' }));
      server.close(4404, 'No such table');
      return new Response(null, { status: 101, webSocket: client });
    }
    // a private table lets in only people with the invite key, and players already seated (coming back)
    // a big screen (a TV or laptop for the room) says which device it is on (`by`, never sent to anybody). It is the host
    // when that device opened the table on it, was given the table by the host, or is the host's own
    const by = url.searchParams.get('tv') === '1' ? url.searchParams.get('by') || '' : '';
    const runs = PID_RE.test(by) && (by === this.room.tvBy || by === this.effectiveHost(this.connectedPids()));
    if (runs && by !== this.room.tvBy) { this.room.tvBy = by; await this.save(); }
    if (this.room.private && !runs && (url.searchParams.get('tv') === '1' || !this.room.seats.some(s => s.pid === pid)) && (url.searchParams.get('key') || '').toUpperCase() !== this.room.key) {
      server.send(JSON.stringify({ t: 'private' }));
      server.close(4403, 'Private table');
      return new Response(null, { status: 101, webSocket: client });
    }
    // a big screen is never sent anybody's hidden cards; one that is the host has the host's buttons, any other only watches
    const tv = url.searchParams.get('tv') === '1';
    const asked = tv ? '' : url.searchParams.get('name') || '', name = cleanName(asked);
    if (badName(asked)) { try { server.send(JSON.stringify({ t: 'error', code: 'name', msg: "That name can't be shown here, so you're playing as Player. You can change it on the home page." })); } catch {} }
    const did = tv ? '' : url.searchParams.get('did') || '';
    const sid = DID_RE.test(did) ? crypto.randomUUID() : null;
    server.serializeAttachment(tv ? { pid: `tv-${crypto.randomUUID()}`, name: '', sid: null, did: '', tv: true, by, host: runs } : { pid, name, sid, did: sid ? did : '' });
    if (sid) this.note('open', { sid, did, game: this.room.game, code: this.room.code, seated: this.room.seats.some(s => s.pid === pid), status: this.room.status });
    const seat = tv ? null : this.room.seats.find(s => s.pid === pid);
    if (seat && seat.name !== name) { seat.name = name; await this.save(); await this.syncLobby(); }
    if (seat && (seat.goneAt || seat.auto)) { // back again: take the seat back from the stand-in bot
      const r = this.room, g = this.game();
      const i = r.seats.indexOf(seat);
      if (r.status === 'playing' && r.state && this.onMove().includes(i)) { // a fresh clock for your move
        if (together(g)) r.at = { ...(r.at || {}), [i]: Date.now() }; else r.moveAt = Date.now();
      }
      seat.goneAt = 0; seat.auto = false; await this.save(); await this.scheduleBots();
    }
    this.broadcast();
    return new Response(null, { status: 101, webSocket: client });
  }

  openSockets() {
    return this.ctx.getWebSockets().filter(ws => ws.readyState === 1);
  }
  connectedPids() {
    return new Set(this.openSockets().map(ws => (ws.deserializeAttachment() || {}).pid));
  }
  /** The big screen that runs the table, when it is connected (its attachment), or null. */
  hostTV() { return this.openSockets().map(ws => ws.deserializeAttachment() || {}).find(a => a.tv && a.host) || null; }
  /** The big screen that runs the table when connected, else the stored host, else the first connected seated human. */
  effectiveHost(conn) {
    const r = this.room, tv = this.hostTV();
    if (tv) return tv.pid;
    if (r.host && conn.has(r.host)) return r.host;
    const s = r.seats.find(x => !x.bot && conn.has(x.pid));
    return s ? s.pid : r.host;
  }
  snapshotFor(pid, conn, runs = false) {
    const r = this.room, g = this.game();
    const you = r.seats.findIndex(s => s.pid === pid);
    const host = this.effectiveHost(conn);
    let hints = null;
    if (r.hints && r.status === 'playing' && r.state && you >= 0 && !r.seats[you].bot && typeof g.suggest === 'function') {
      hints = safely(() => (!g.isOver(r.state) && actorsOf(g, r.state).includes(you) ? g.suggest(r.state, you) : null), null);
    }
    // everyone on move; `actor` is you when you are one of them (several seats pick at once in a `together` game)
    const actors = this.onMove(), actor = actors.includes(you) ? you : actors.length ? actors[0] : null;
    return {
      t: 'state',
      room: {
        code: r.code, game: r.game, status: r.status, listed: r.listed, hints: !!r.hints, skin: r.skin || '', level: r.level || 'hard', timer: r.timer || 0, private: !!r.private, key: r.private ? r.key || '' : '', quick: !!(r.quick && g.meta.quick), weekly: r.weekly ? { week: r.weekly, res: r.weeklyRes || null } : null,
        due: this.humanDue(you), now: Date.now(), actor, actors, together: together(g), undo: r.status === 'playing' && this.canUndo(you), stopped: r.stopped || '', last: r.last || null,
        review: r.status !== 'over' || r.stopped ? '' : r.weekly ? 'shared' : r.rec ? 'yes' : '', // can this game be reviewed? (shared: the deal is still being played by others)
        min: g.meta.minPlayers, max: g.meta.maxPlayers,
        seats: r.seats.map(s => ({ name: s.name, bot: !!s.bot, connected: s.bot ? true : conn.has(s.pid), host: s.pid === host, side: s.side || '', away: !!s.auto })),
        you, isHost: runs || pid === host, tvHost: String(host).startsWith('tv-'),
        spectators: [...conn].filter(p => !String(p).startsWith('tv-') && !r.seats.some(s => s.pid === p)).length,
        tv: [...conn].some(p => String(p).startsWith('tv-')), night: nightView(r),
      },
      view: r.state ? safely(() => g.view(r.state, you >= 0 ? you : null), null, e => this.logError('view', { crash: e })) : null,
      ranking: r.state && (r.status === 'over' || safely(() => g.isOver(r.state), false)) ? safely(() => g.ranking(r.state), null) : null,
      hints,
    };
  }
  broadcast() {
    if (!this.room) return;
    const conn = this.connectedPids();
    for (const ws of this.openSockets()) {
      const a = ws.deserializeAttachment() || {};
      try { ws.send(JSON.stringify(this.snapshotFor(a.pid, conn, !!(a.tv && a.host)))); } catch { /* socket closing */ }
    }
  }
  async syncLobby() {
    const r = this.room;
    try {
      if (r && r.status === 'lobby' && r.listed) {
        const hostSeat = r.seats.find(s => s.pid === r.host);
        await this.lobby().fetch('https://lobby/upsert', { method: 'POST', body: JSON.stringify({
          code: r.code, game: r.game, seats: r.seats.length, max: this.game().meta.maxPlayers,
          hostName: hostSeat ? hostSeat.name : '', hints: !!r.hints, skin: r.skin || '', updated: Date.now() }) });
      } else if (r) {
        await this.lobby().fetch('https://lobby/remove', { method: 'POST', body: JSON.stringify({ code: r.code }) });
      }
    } catch { /* the listing is best effort */ }
  }
  /** Is a person at this table alone with bots? Then a move can be taken back even after the bots have answered it. */
  solo() { return this.room.seats.filter(x => !x.bot).length === 1; }
  canUndo(seat) { const u = this.room.undo; return seat >= 0 && !!(u && u.length) && u[u.length - 1].seat === seat; }
  /** The seats on move now (one, or several in a game whose seats pick at once): none when the game is not in play. */
  onMove() {
    const r = this.room, g = this.game();
    if (r.status !== 'playing' || !r.state || safely(() => g.isOver(r.state), true)) return [];
    return safely(() => actorsOf(g, r.state), []).filter(i => r.seats[i]);
  }
  /** When each seat on move must have moved, as [{ i, due }] (due null: no deadline); see seatDue in turns.js.
   *  Each seat has its own clock in a `together` game (r.at), else the table's one clock (r.moveAt). */
  dues() {
    const r = this.room, conn = this.connectedPids(), now = Date.now();
    const base = r.moveAt || r.updated || now, multi = together(this.game());
    // with friends at the table, a bot waits a little longer after a move that can still be taken back
    const pause = (Number(this.env.BOT_DELAY_MS) || BOT_DELAY_MS) * (r.undo && r.undo.length && !this.solo() ? UNDO_PAUSE : 1);
    const opts = { pause, timerMs: r.timer ? r.timer * (Number(this.env.TIMER_UNIT_MS) || 1000) : 0, awayMs: Number(this.env.AWAY_MS) || AWAY_MS };
    const held = this.reading && this.solo() && conn.has(this.reading.pid) ? this.reading.until : 0; // (kept in memory: if the table is put to sleep, its alarm is already set)
    return this.onMove().map(i => {
      const again = !multi && r.last && r.last.seat === i && !r.last.undo; // the next step of the same turn
      const due = seatDue(r.seats[i], { ...opts, pause: botPause(pause, { again, solo: this.solo() && !multi, run: r.run || 0 }), at: multi && r.at && r.at[i] != null ? r.at[i] : base, connected: conn.has(r.seats[i].pid) });
      return { i, due: due !== null && due < held ? held : due };
    });
  }
  /** The earliest time a seat on move must have moved, or null. */
  dueAt() {
    const d = this.dues().map(x => x.due).filter(x => x !== null);
    return d.length ? Math.min(...d) : null;
  }
  /** The deadline shown to a player: only for a person's move (yours when you are on move, else the first person's). */
  humanDue(you = -1) {
    const r = this.room, d = this.dues().filter(x => !r.seats[x.i].bot && !r.seats[x.i].auto && x.due !== null);
    const mine = d.find(x => x.i === you);
    return mine ? mine.due : d.length ? Math.min(...d.map(x => x.due)) : null;
  }
  async scheduleBots() {
    const due = this.dueAt();
    if (due !== null) { await this.ctx.storage.setAlarm(due); return; }
    // nothing due: only make sure the clean-up alarm exists (each setAlarm is a row written on the free plan); when it
    // fires, alarm() checks the last activity and sets the next one
    if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm((this.room.updated || Date.now()) + ROOM_TTL_MS);
  }
  /** Note who just moved (players see it highlighted) and start the clock for the next move. `before`: the seats that
   *  were on move before it (in a `together` game the others keep their clocks running). */
  moved(seat, auto = false, before = []) {
    const r = this.room, now = Date.now();
    if (together(this.game())) { // each seat's clock: r.at[seat], or the table's clock until a seat has its own
      const was = Object.fromEntries(before.map(i => [i, r.at && r.at[i] != null ? r.at[i] : r.moveAt || now]));
      r.at = nextClocks(before, was, seat, this.onMove(), now);
    }
    r.moveAt = now;
    r.run = r.seats[seat].bot ? (r.run || 0) + 1 : 0; // the bots' moves since a person's
    r.last = { seat, n: ((r.last && r.last.n) || 0) + 1, auto };
  }
  async alarm() {
    try { await this.alarmTurn(); } catch (e) { // never let an alarm throw (Cloudflare would retry it again and again)
      await this.logError('alarm', { crash: String((e && e.stack) || e).slice(0, 400) });
      try { await this.ctx.storage.setAlarm(Date.now() + 30e3); } catch { /* storage gone */ }
    }
  }
  async alarmTurn() {
    await this.load();
    const r = this.room;
    if (!r) return;
    const g = this.game();
    // every seat whose time is up moves (bots, stand-ins, and players whose move timer ran out), one after another:
    // only seats on move when this alarm fired, once each (a seat starting a new round waits for its own clock)
    let played = false;
    const waiting = new Set(r.status === 'playing' && r.state ? this.onMove() : []);
    while (r.status === 'playing' && r.state && waiting.size) {
      const up = this.dues().filter(x => waiting.has(x.i) && x.due !== null && Date.now() >= x.due - 50).sort((x, y) => x.due - y.due)[0];
      if (!up) break;
      played = true; waiting.delete(up.i);
      const a = up.i, before = this.onMove(), seat = r.seats[a], standIn = !seat.bot;
      // a stand-in for a person plays the bot's best move; it keeps playing for them while they're away
      if (standIn) seat.auto = !this.connectedPids().has(seat.pid);
      // an easier bot sometimes picks a weaker move from its own ranking; if that move is refused, play the best one
      // every try runs on a copy (see guard.js): the level's pick, then the bot's best move, then a pass
      const seed = newSeed(), took = Date.now() - ((r.at && r.at[a]) || r.moveAt || Date.now());
      const { state: next, problems, move: did, used } = botTurn(g, r.state, a, () => (standIn ? g.botMove(r.state, a) : levelMove(g, r.state, a, r.level || 'hard')), seed);
      if (problems.length) await this.logError('bot', { seat: a, msg: JSON.stringify(problems).slice(0, 300) });
      r.moves = (r.moves || 0) + 1;
      if (!next || r.moves > MOVE_LIMIT || stalled(this.history || (this.history = []), JSON.stringify(next))) await this.stopGame(!next ? 'rules' : r.moves > MOVE_LIMIT ? 'too-long' : 'stuck');
      else {
        r.state = next; r.rec = record(r.rec, a, did, used ? seed : 0, took, standIn);
        if (standIn || r.weekly || !this.solo()) r.undo = []; // somebody else has moved: what's done is done
        this.moved(a, standIn, before);
        if (safely(() => g.isOver(r.state), false)) { await this.ended(); }
      }
    }
    if (played) {
      await this.save();
      this.broadcast();
      await this.scheduleBots();
      return;
    }
    if (Date.now() - r.updated >= ROOM_TTL_MS - 60e3) {
      for (const ws of this.ctx.getWebSockets()) { await this.endSession(ws); try { ws.send(JSON.stringify({ t: 'closed' })); ws.close(4410, 'Table expired'); } catch {} }
      r.status = 'closed'; await this.syncLobby();
      await this.ctx.storage.deleteAll();
      this.room = null;
      return;
    }
    await this.scheduleBots();
  }

  async webSocketMessage(ws, raw) {
    // at most 40 messages per 10 seconds from one connection (a real player sends a few); a flood is closed
    { const now = Date.now(), m = this.msgRate || (this.msgRate = new WeakMap()); let w = m.get(ws);
      if (!w || now - w.t > 10e3) { w = { t: now, n: 0 }; m.set(ws, w); }
      const done = this.reading && raw === '{"t":"reading","on":false}'; // never lost, or the bots would go on waiting
      if (++w.n > 40 && !done) { if (w.n > 400) { try { ws.close(4429, 'Too many messages'); } catch {} } return; } }
    await this.load();
    const r = this.room;
    if (!r) { try { ws.send(JSON.stringify({ t: 'missing' })); } catch {} return; }
    let msg;
    try { msg = JSON.parse(typeof raw === 'string' ? raw : new TextDecoder().decode(raw)); } catch { return; }
    if (!msg || typeof msg !== 'object') return;
    const { pid, name, tv, host: runs } = ws.deserializeAttachment() || {};
    if (tv && !(runs && TV_CAN.includes(msg.t))) return; // a big screen only watches, unless it is the host
    const g = this.game();
    const conn = this.connectedPids();
    const isHost = !!(tv && runs) || pid === this.effectiveHost(conn);
    const seatIdx = r.seats.findIndex(s => s.pid === pid);
    const fail = text => { try { ws.send(JSON.stringify({ t: 'error', msg: text })); } catch {} };
    /** A refusal the table page has its own words for, in every look (`code`). */
    const failAs = (code, text) => { try { ws.send(JSON.stringify({ t: 'error', code, msg: text })); } catch {} };
    let changed = false, lobbyChanged = false;

    switch (msg.t) {
      case 'ping': return;
      case 'react': { // a quick emoji for everyone at the table; a fixed set, so nothing to moderate
        const e = Number(msg.e);
        if (seatIdx < 0 || !Number.isInteger(e) || e < 0 || e >= REACTIONS) return;
        const now = Date.now(); this.lastReact = this.lastReact || new Map();
        if (now - (this.lastReact.get(pid) || 0) < 1500) return;
        this.lastReact.set(pid, now);
        const out = JSON.stringify({ t: 'react', seat: seatIdx, e });
        for (const s of this.openSockets()) { try { s.send(out); } catch { /* closing */ } }
        return;
      }
      case 'sit':
        if (r.weekly && r.seats.some(x => !x.bot)) return fail(`${r.weekly[0] === 'd' ? 'Today’s deal' : 'The weekly challenge'} is one player against one bot. You can watch this one.`);
        if (r.status !== 'lobby') return fail('This game has already started. You can watch it.');
        if (seatIdx >= 0) return;
        if (r.seats.length >= g.meta.maxPlayers) return fail('This table is full.');
        r.seats.push({ pid, name, bot: false });
        if (!r.host || !r.seats.some(s => s.pid === r.host)) r.host = pid;
        changed = lobbyChanged = true; break;
      case 'leave':
        if (r.status !== 'lobby' || seatIdx < 0) return;
        r.seats.splice(seatIdx, 1);
        if (r.host === pid) { const h = r.seats.find(s => !s.bot); r.host = h ? h.pid : null; }
        changed = lobbyChanged = true; break;
      case 'addBot': {
        if (!isHost || r.status !== 'lobby') return;
        if (!g.meta.bots) return fail("This game doesn't have bots.");
        if (r.seats.length >= g.meta.maxPlayers || (r.weekly && r.seats.length >= 2)) return fail('This table is full.');
        r.seats.push({ pid: 'bot-' + crypto.randomUUID(), name: botName(r), bot: true });
        changed = lobbyChanged = true; break;
      }
      case 'kick': {
        if (!isHost || r.status !== 'lobby') return;
        const s = r.seats[msg.i];
        if (!s || s.pid === pid) return;
        r.seats.splice(msg.i, 1);
        changed = lobbyChanged = true; break;
      }
      case 'private': // only people with the invite link can join or watch; a private table is never listed
        if (!isHost || r.weekly) return;
        r.private = !!msg.on; if (!r.key) r.key = newKey(); if (r.private) r.listed = false;
        changed = lobbyChanged = true; break;
      case 'listed':
        if (!isHost || (r.private && msg.on)) return;
        r.listed = !!msg.on; changed = lobbyChanged = true; break;
      case 'side': // the side a player would like in a game with roles (Fogbound): '', 'smuggler' or 'patrol'
        if (r.status !== 'lobby' || seatIdx < 0 || !['', 'smuggler', 'patrol'].includes(msg.side)) return;
        r.seats[seatIdx].side = msg.side; changed = true; break;
      case 'tvhost': { // the host lets the big screen in the room run the table (the newest one, if there are several)
        const to = isHost && !tv && this.openSockets().filter(s => { const a = s.deserializeAttachment() || {}; return a.tv && PID_RE.test(a.by || ''); }).pop();
        if (!to) return;
        const a = to.deserializeAttachment(); to.serializeAttachment({ ...a, host: true }); r.tvBy = a.by;
        changed = true; break;
      }
      case 'level': // how well the bots play: 'easy', 'medium', 'hard' or 'first' (the host can change it any time)
        if (r.weekly) return; // the weekly challenge is always against a Hard bot
        if (!isHost || !(BOT_LEVELS.includes(msg.level) || msg.level === FIRST)) return;
        r.level = msg.level; changed = true; break;
      case 'preview': { // "confirm each move": check a move on a copy and describe it, without playing it
        if (r.status !== 'playing' || !r.state || seatIdx < 0) return;
        const pv = tryMove(g, r.state, seatIdx, msg.move);
        if (pv.err) return fail(pv.crash ? "That move can't be checked right now." : pv.err);
        let text = ''; try { text = typeof g.describe === 'function' ? String(g.describe(r.state, seatIdx, msg.move) || '') : ''; } catch { text = ''; }
        try { ws.send(JSON.stringify({ t: 'preview', move: msg.move, text })); } catch {}
        return;
      }
      case 'quick': // a shorter version of a long game (games with meta.quick)
        if (r.weekly) return;
        if (!isHost || r.status !== 'lobby') return;
        r.quick = !!msg.on; changed = true; break;
      case 'timer': // seconds per move, or 0 for no timer
        if (!isHost || !TIMERS.includes(msg.sec)) return;
        r.timer = msg.sec; if (r.status === 'playing') { r.moveAt = Date.now(); r.at = null; } changed = true; break;
      case 'hints':
        if (r.weekly) return; // suggested moves would play the challenge for you
        if (!isHost) return;
        r.hints = !!msg.on; changed = true; break;
      case 'skin': // look and story only (e.g. 'desi'); the rules never change
        if (!isHost || r.status !== 'lobby') return;
        r.skin = skinFor(r.game, msg.skin);
        { const bots = r.seats.filter(x => x.bot); bots.forEach(b => { b.name = ''; }); bots.forEach(b => { b.name = botName(r); }); } // bots take names to match
        changed = lobbyChanged = true; break;
      case 'switch': { // same friends, another game: back to the lobby with everyone still seated
        if (r.weekly) return;
        if (!isHost || (r.status !== 'over' && r.status !== 'lobby')) return;
        const ng = GAMES[msg.game];
        if (!ng) return fail('Unknown game.');
        if (r.seats.length > ng.meta.maxPlayers) return fail(`${ng.meta.name} takes at most ${ng.meta.maxPlayers} players.`);
        if (!ng.meta.bots && r.seats.some(x => x.bot)) return fail(`${ng.meta.name} doesn't have bots.`);
        r.game = msg.game; r.skin = skinFor(msg.game, r.skin); r.state = null; r.rec = null; r.undo = []; r.status = 'lobby';
        changed = lobbyChanged = true; break;
      }
      case 'night': { // a game night: the games still to come (the host changes them any time), or on: false to end it
        if (!isHost || r.weekly) return;
        if (msg.on === false) { if (r.night && r.night.done.length) return; r.night = null; } else r.night = { done: [], ...(r.night || {}), plan: cleanPlan(msg.plan, GAMES) };
        changed = true; break;
      }
      case 'next': { // the evening's next game: back to the lobby with everyone still seated (extra bots make room)
        if (!isHost || !r.night || !r.night.plan.length || (r.status !== 'over' && r.status !== 'lobby')) return;
        const id = r.night.plan[0], max = GAMES[id].meta.maxPlayers;
        if (r.seats.filter(x => !x.bot).length > max) return failAs('nightfull', `${GAMES[id].meta.name} takes at most ${max} players.`);
        while (r.seats.length > max) r.seats.splice(r.seats.findLastIndex(x => x.bot), 1);
        r.night.plan = r.night.plan.slice(1);
        r.game = id; r.skin = skinFor(id, r.skin); r.state = null; r.rec = null; r.undo = []; r.status = 'lobby';
        changed = lobbyChanged = true; break;
      }
      case 'start':
      case 'rematch':
        if (!isHost && !(msg.t === 'rematch' && seatIdx >= 0)) return; // anyone seated may call a rematch
        if (msg.t === 'start' && r.status !== 'lobby') return;
        if (msg.t === 'rematch' && r.status !== 'over') return;
        if (r.seats.length < g.meta.minPlayers) return fail(`You need at least ${g.meta.minPlayers} players.`);
        if (r.weekly && (r.seats.length !== 2 || r.seats.filter(x => x.bot).length !== 1)) return fail(`${r.weekly[0] === 'd' ? 'Today’s deal' : 'The weekly challenge'} is one player against one bot.`);
        // you won your first game: from now on the bots play a little better
        if (msg.t === 'rematch' && r.level === FIRST && safely(() => { const k = g.ranking(r.state), won = k.some(x => x.won !== undefined) ? k.filter(x => x.won) : [k[0]]; return won.some(x => !r.seats[x.seat].bot); }, false)) r.level = g.meta.coop ? 'medium' : 'easy';
        // the weekly challenge deals the same cards to everyone this week (a rematch replays the same deal)
        try { r.state = g.setup(r.seats.map(s => ({ bot: s.bot, side: s.side || '' })), r.weekly ? seeded(`${r.weekly}:${r.game}`) : undefined, { quick: !!(r.quick && g.meta.quick) }); } catch (e) { await this.logError('setup', { crash: String((e && e.stack) || e).slice(0, 400) }); return fail('This game could not start. Please try again.'); }
        r.rec = startRecord(r.state);
        r.stopped = ''; r.moves = 0; r.undo = []; r.reports = {}; this.history = [];
        r.weeklyRes = null;
        r.status = 'playing'; r.moveAt = Date.now(); r.at = null; r.last = null; r.run = 0;
        r.seats.forEach(x => { x.auto = false; });
        this.note('game', { code: r.code, game: r.game, humans: r.seats.filter(s => !s.bot).length, bots: r.seats.filter(s => s.bot).length });
        changed = lobbyChanged = true; break;
      case 'move': {
        if (r.status !== 'playing' || !r.state) return fail('The game is not in play.');
        if (seatIdx < 0) return fail("You're watching this game.");
        const before = this.onMove();
        if (together(g) && !before.includes(seatIdx)) { try { ws.send(JSON.stringify({ t: 'error', code: 'turn', msg: "It isn't your turn." })); } catch {} return; }
        const seed = newSeed(), res = tryMove(g, r.state, seatIdx, msg.move, seed), chance = res.used, took = Date.now() - ((r.at && r.at[seatIdx]) || r.moveAt || Date.now());
        if (res.crash) { await this.logError('move', { seat: seatIdx, crash: res.crash, msg: JSON.stringify(msg.move).slice(0, 200) }); return fail("Something went wrong with that move, so it wasn't played. Please try another move."); }
        if (res.err) return fail(res.err);
        { // a move that showed nobody anything new can be taken back, until somebody else moves (see undo.js)
          const mine = (r.undo || []).filter(x => x.seat === seatIdx);
          r.undo = !chance && quiet(g, r.state, res.state, seatIdx, msg.move) ? keep(mine, { seat: seatIdx, state: r.state, moveAt: r.moveAt || 0, n: r.rec ? r.rec.moves.length : undefined }) : [];
        }
        r.rec = record(r.rec, seatIdx, msg.move, chance ? seed : 0, took);
        r.state = res.state; r.moves = (r.moves || 0) + 1; this.history = [];
        r.seats[seatIdx].auto = false; this.moved(seatIdx, false, before);
        { const at = ws.deserializeAttachment() || {}; if (at.did && !at.moved) { at.moved = true; try { ws.serializeAttachment(at); } catch {} this.note('ev', { did: at.did, ev: 'move', game: r.game }); } } // funnel: first move this visit
        if (safely(() => g.isOver(r.state), false)) { await this.ended(); }
        changed = true; break;
      }
      case 'reading': { // the one person at a table of bots is reading: nobody else moves meanwhile
        if (r.status !== 'playing' || seatIdx < 0 || !this.solo()) return;
        this.reading = msg.on ? { pid, until: Date.now() + READ_MS } : null;
        if (!msg.on && r.timer) { r.moveAt = Date.now(); r.at = {}; await this.save(); this.broadcast(); } // their move clock starts after the reading
        await this.scheduleBots();
        return;
      }
      case 'review': { // the record of the finished game, for anyone at the table (the analysis runs in their browser)
        if (r.status !== 'over' || r.stopped || r.weekly || !r.rec) return failAs('review', "This game can't be reviewed.");
        const now = Date.now(); this.lastReview = this.lastReview || new WeakMap();
        if (now - (this.lastReview.get(ws) || 0) < 1500) return;
        this.lastReview.set(ws, now);
        try { ws.send(JSON.stringify({ t: 'review', game: r.game, first: r.rec.first, moves: r.rec.moves })); } catch {}
        return;
      }
      case 'undo': { // take back your last move
        if (r.status !== 'playing' || !r.state || !this.canUndo(seatIdx)) return failAs('undo', "That move can't be taken back any more.");
        const back = r.undo.pop(), now = Date.now(), left = r.timer * (Number(this.env.TIMER_UNIT_MS) || 1000);
        r.rec = unrecord(r.rec, back.n);
        r.state = back.state; r.moves = (r.moves || 0) + 1; this.history = [];
        r.at = null; r.moveAt = r.timer ? Math.max(back.moveAt, now - left * 2 / 3) : now; // the move clock isn't refilled, but leaves time to choose
        r.last = { seat: seatIdx, n: ((r.last && r.last.n) || 0) + 1, auto: false, undo: true };
        changed = true; break;
      }
      case 'report': { // "Report a problem": the player's note with a copy of the game, for the admin page (no names, no ids)
        if (seatIdx < 0 || !r.state) return;
        const text = String(msg.text || '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ').trim().slice(0, REPORT_CHARS);
        if (!text) return;
        const sent = r.reports || (r.reports = {}); // per seat, so one player can't fill the list
        if ((sent[seatIdx] || 0) >= REPORTS_MAX) return failAs('report', 'You have already sent three reports from this game.');
        sent[seatIdx] = (sent[seatIdx] || 0) + 1; // counted before the wait below, so several at once can't slip past the limit
        const info = { look: r.skin || 'classic', quick: !!r.quick, level: r.level || '', status: r.status, moves: r.moves || 0, weekly: r.weekly || '', seat: seatIdx, seats: r.seats.map(x => (x.bot ? 'bot' : 'player')), last: r.last || null };
        let state = JSON.stringify(r.state); if (state.length > REPORT_STATE) state = '';
        let ok = false; try { ok = (await statsStub(this.env).fetch('https://stats/problem', { method: 'POST', body: JSON.stringify({ game: r.game, text, info: JSON.stringify(info), state }) })).ok; } catch { /* said below */ }
        if (!ok) { sent[seatIdx]--; return failAs('reportfail', "Your report couldn't be sent. Please try again."); }
        await this.save();
        try { ws.send(JSON.stringify({ t: 'reported' })); } catch {}
        return;
      }
      case 'close':
        if (!isHost) return;
        for (const s of this.ctx.getWebSockets()) { await this.endSession(s); try { s.send(JSON.stringify({ t: 'closed' })); s.close(4410, 'Table closed'); } catch {} }
        r.status = 'closed';
        await this.syncLobby();
        await this.ctx.storage.deleteAll();
        this.room = null;
        return;
      default: return;
    }
    if (changed) {
      await this.save();
      this.broadcast();
      if (lobbyChanged) await this.syncLobby();
      await this.scheduleBots();
    }
  }
  async webSocketClose(ws, code) {
    try { ws.close(code === 1005 || code === 1006 ? 1000 : code, 'bye'); } catch {}
    await this.load();
    await this.endSession(ws);
    await this.noteGone();
    if (this.reading) { this.reading = null; if (this.room) await this.scheduleBots(); }
    this.broadcast();
  }
  async webSocketError(ws) {
    await this.load();
    await this.endSession(ws);
    await this.noteGone();
    this.broadcast();
  }
  /** Mark seated players who no longer have a connection, so a bot can stand in on their move after a while. */
  async noteGone() {
    const r = this.room; if (!r || r.status !== 'playing') return;
    const conn = this.connectedPids(); let any = false;
    for (const s of r.seats) if (!s.bot && !conn.has(s.pid) && !s.goneAt) { s.goneAt = Date.now(); any = true; }
    if (any) { await this.save(); await this.scheduleBots(); }
  }
}

/* ---------------- Lobby ---------------- */
export class Lobby extends DurableObject {
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === '/upsert') {
      const e = await req.json();
      await this.ctx.storage.put('r:' + e.code, e);
      return new Response('ok');
    }
    if (url.pathname === '/remove') {
      const { code } = await req.json();
      await this.ctx.storage.delete('r:' + code);
      return new Response('ok');
    }
    if (url.pathname === '/adminguard') { // wrong admin keys: per address and in total (see lockout.js)
      const { op, ip } = await req.json(), r = lockout(await this.ctx.storage.get('adminguard'), op, ip, Date.now());
      await this.ctx.storage.put('adminguard', r.g);
      return Response.json({ locked: r.locked, left: r.left });
    }
    if (url.pathname === '/weekly/score') return Response.json(await saveScore(this.ctx.storage, await req.json()));
    if (url.pathname === '/weekly/top') { const q = url.searchParams, day = q.get('day'); return Response.json({ ...(await topScores(this.ctx.storage, q.get('week') || '')), ...(day ? { daily: await topScores(this.ctx.storage, day) } : {}) }); }
    if (url.pathname === '/weekly/forget') { const b = await req.json(); for (const w of b.weeks || []) { const all = (await this.ctx.storage.get('wk:' + w)) || {}; if (all[b.tag]) { delete all[b.tag]; await this.ctx.storage.put('wk:' + w, all); } } return Response.json({ ok: true }); }
    if (url.pathname === '/weekly/report') return Response.json(await reportScore(this.ctx.storage, await req.json()));
    if (url.pathname === '/weekly/board') { const q = url.searchParams, day = q.get('day'); return Response.json({ ...(await boardFor(this.ctx.storage, q.get('week') || '')), ...(day ? { daily: await boardFor(this.ctx.storage, day) } : {}) }); }
    if (url.pathname === '/weekly/hide') return Response.json(await hideScore(this.ctx.storage, await req.json()));
    if (url.pathname === '/backup') { // the boards, for the admin's backup (backup.js)
      if (req.method !== 'POST') return Response.json({ boards: await readBoards(this.ctx.storage) });
      const b = await req.json(), r = await putBoards(this.ctx.storage, b.boards, b.weeks); return Response.json(r, { status: r.error ? 400 : 200 });
    }
    if (url.pathname === '/list') {
      const all = await this.ctx.storage.list({ prefix: 'r:' });
      const now = Date.now(), rooms = [], stale = [];
      for (const [k, v] of all) {
        if (now - v.updated > LOBBY_TTL_MS) stale.push(k); else if (v.seats < v.max) rooms.push(v);
      }
      if (stale.length) await this.ctx.storage.delete(stale);
      rooms.sort((a, b) => b.updated - a.updated);
      return Response.json({ rooms: rooms.slice(0, 30) });
    }
    return new Response('not found', { status: 404 });
  }
}
