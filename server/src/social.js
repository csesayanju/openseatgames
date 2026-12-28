// The admin's social page (web/admin/social/): posts planned and made by hand, and how many people each one brought.
// Every post gets its own link tag (x + 5 letters, sent as ?s=), so the anonymous visit counts can tell posts apart.
// Nothing here posts anywhere: the admin copies the text and posts it themselves. Runs on the Stats object's SQL.
export const POSTS_MAX = 300, TAG_RE = /^x[a-z]{5}$/;
export const POSTS_TABLE = `CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY, tag TEXT UNIQUE, created INTEGER, place TEXT, game TEXT, lang TEXT,
  title TEXT, text TEXT, plan TEXT, posted INTEGER, url TEXT, checked INTEGER);`;

const text = (s, n) => String(s == null ? '' : s).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').slice(0, n);
const word = s => (/^[a-z]{0,20}$/.test(s || '') ? s || '' : '');
const link = s => { try { const u = new URL(String(s || '')); return u.protocol === 'https:' ? u.href.slice(0, 500) : ''; } catch { return ''; } };
const newTag = () => 'x' + Array.from(crypto.getRandomValues(new Uint8Array(5)), b => 'abcdefghijklmnopqrstuvwxyz'[b % 26]).join('');

/** People per post, from the visit counts (kept 90 days): arrived by its link, then took a seat, then finished a game. */
function results(q) {
  return q(`WITH a AS (SELECT src tag, did, MIN(ts) t FROM hits WHERE src GLOB 'x[a-z][a-z][a-z][a-z][a-z]' GROUP BY src, did),
      s AS (SELECT did, MAX(start) t FROM sessions WHERE seated = 1 GROUP BY did), f AS (SELECT did, MAX(ts) t FROM events WHERE ev = 'finish' GROUP BY did)
    SELECT a.tag, COUNT(*) people, COALESCE(SUM(s.t >= a.t), 0) seated, COALESCE(SUM(f.t >= a.t), 0) finished
    FROM a LEFT JOIN s ON s.did = a.did LEFT JOIN f ON f.did = a.did GROUP BY a.tag`);
}
export function listPosts(q) {
  const by = Object.fromEntries(results(q).map(r => [r.tag, r]));
  return q('SELECT * FROM posts ORDER BY COALESCE(posted, created) DESC').map(p => { const r = by[p.tag] || {}; return { ...p, people: r.people || 0, seated: r.seated || 0, finished: r.finished || 0 }; });
}
/** One change: save (new or edited), posted (with the post's address), checked (replies answered), unpost, delete. */
export function changePost(q, b, now) {
  if (b.op === 'save') {
    const v = [word(b.place), word(b.game), word(b.lang), text(b.title, 300).trim(), text(b.text, 5000).trim(), /^\d{4}-\d\d-\d\d$/.test(b.plan || '') ? b.plan : ''];
    if (!v[4]) return { error: 'Write the post first.' };
    if (b.id) {
      if (!q('SELECT id FROM posts WHERE id = ?', Number(b.id) || 0).length) return { error: 'That post is gone.' };
      q('UPDATE posts SET place = ?, game = ?, lang = ?, title = ?, text = ?, plan = ? WHERE id = ?', ...v, Number(b.id) || 0); return { ok: true, id: Number(b.id) };
    }
    if (q('SELECT COUNT(*) n FROM posts')[0].n >= POSTS_MAX) return { error: `The list holds ${POSTS_MAX} posts. Delete some old ones first.` };
    const tag = newTag();
    q('INSERT INTO posts(tag, created, place, game, lang, title, text, plan) VALUES(?, ?, ?, ?, ?, ?, ?, ?)', tag, now, ...v);
    return { ok: true, id: q('SELECT id FROM posts WHERE tag = ?', tag)[0].id };
  }
  const id = Number(b.id) || 0;
  if (!q('SELECT id FROM posts WHERE id = ?', id).length) return { error: 'That post is gone.' };
  if (b.op === 'posted') { if (b.url && !link(b.url)) return { error: 'The address should start with https://' }; q('UPDATE posts SET posted = COALESCE(posted, ?), checked = COALESCE(checked, ?), url = ? WHERE id = ?', now, now, link(b.url), id); }
  else if (b.op === 'checked') q('UPDATE posts SET checked = ? WHERE id = ?', now, id);
  else if (b.op === 'unpost') q('UPDATE posts SET posted = NULL, checked = NULL, url = NULL WHERE id = ?', id);
  else if (b.op === 'delete') q('DELETE FROM posts WHERE id = ?', id);
  else return { error: 'Unknown change.' };
  return { ok: true, id };
}
