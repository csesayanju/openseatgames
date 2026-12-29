// Backups for the admin page: every kept stats row, the admin's posts and the weekly and daily boards, read a page at a
// time, and put back without ever overwriting or deleting. A restore only adds what is missing, so doing it twice, or
// on a store that is still fine, changes nothing. Tables being played are not in it (they live two days).
const PAGE = 2000, PAGE_CHARS = 4e6;
export const RESTORE_MAX = 500; // rows in one restore call

/** Each table's columns, and the ones that say "this is the same row". A table made with its own number (`id`) gets a new one. */
export const TABLES = {
  posts: { cols: ['tag', 'created', 'place', 'game', 'lang', 'title', 'text', 'plan', 'posted', 'url', 'checked'], same: ['tag'] },
  problems: { cols: ['ts', 'game', 'text', 'info', 'state'], same: ['ts', 'text'] },
  games: { cols: ['code', 'game', 'start', 'end', 'humans', 'bots', 'moves'], same: ['start', 'code'] },
  devices: { cols: ['did', 'first', 'last', 'browser', 'os', 'kind', 'screen', 'lang', 'tz', 'country', 'region', 'city', 'ref', 'visits', 'sessions', 'play_ms', 'src'], same: ['did'] },
  sessions: { cols: ['sid', 'did', 'game', 'code', 'start', 'end', 'ms', 'seated', 'status'], same: ['sid'] },
  events: { cols: ['ts', 'did', 'ev', 'game', 'kind'], same: ['ts', 'did', 'ev'] },
  errors: { cols: ['ts', 'src', 'kind', 'game', 'msg'], same: ['ts', 'kind', 'msg'] },
  hits: { cols: ['ts', 'did', 'page', 'ref', 'src'], same: ['ts', 'did', 'page'] },
};
const has = t => Object.prototype.hasOwnProperty.call(TABLES, t);
const plain = v => v === undefined || v === null ? null : typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' ? v.slice(0, 200e3) : null;

/** One page of a table: { cols, rows, next } (next: where the following page starts, or null at the end). */
export function readPage(q, table, after = 0) {
  if (!has(table)) return { error: 'Unknown part.' };
  const { cols } = TABLES[table], found = q(`SELECT rowid AS _r, ${cols.map(c => `"${c}"`).join(', ')} FROM ${table} WHERE rowid > ? ORDER BY rowid LIMIT ${PAGE}`, Number(after) || 0);
  const rows = []; let size = 0, last = 0;
  for (const x of found) { const r = cols.map(c => x[c]); size += JSON.stringify(r).length; if (rows.length && size > PAGE_CHARS) break; rows.push(r); last = x._r; }
  return { cols, rows, next: rows.length < found.length || found.length === PAGE ? last : null };
}
/** Put rows back where they are missing: { added, same }. */
export function putBack(q, table, cols, rows) {
  if (!has(table) || !Array.isArray(rows) || rows.length > RESTORE_MAX) return { error: 'That is not a backup.' };
  const T = TABLES[table];
  if (!Array.isArray(cols) || !T.same.every(c => cols.includes(c))) return { error: 'That is not a backup.' };
  const use = T.cols.filter(c => cols.includes(c)), names = use.map(c => `"${c}"`).join(', ');
  let added = 0, same = 0;
  for (const row of rows) {
    if (!Array.isArray(row)) return { error: 'That is not a backup.', added, same };
    const at = c => plain(row[cols.indexOf(c)]);
    if (T.same.some(c => at(c) === null)) { same++; continue; }
    if (q(`SELECT 1 x FROM ${table} WHERE ${T.same.map(c => `"${c}" = ?`).join(' AND ')} LIMIT 1`, ...T.same.map(at)).length) { same++; continue; }
    q(`INSERT INTO ${table}(${names}) VALUES(${use.map(() => '?').join(', ')})`, ...use.map(at)); added++;
  }
  return { added, same };
}

/** All weekly and daily boards (from the Lobby's storage). */
export async function readBoards(storage) {
  return Object.fromEntries([...(await storage.list({ prefix: 'wk:' }))].map(([k, v]) => [k.slice(3), v]));
}
/** Put board entries back: only boards still kept (`weeks`), a missing player is added, and a better score wins. */
export async function putBoards(storage, boards, weeks) {
  if (!boards || typeof boards !== 'object') return { error: 'That is not a backup.' };
  let added = 0, same = 0;
  for (const w of weeks) {
    const old = Object.prototype.hasOwnProperty.call(boards, w) ? boards[w] : null; if (!old || typeof old !== 'object') continue;
    const all = (await storage.get('wk:' + w)) || {}; let changed = false;
    for (const [tag, x] of Object.entries(old).slice(0, 3000)) {
      if (!/^[0-9a-f]{10,64}$/.test(tag) || !x || !Number.isFinite(x.score) || typeof x.name !== 'string') continue;
      if (all[tag] && all[tag].score >= x.score) { same++; continue; }
      const now = all[tag] || {};
      all[tag] = { name: now.name || x.name.slice(0, 40), score: x.score, ts: Number(x.ts) || Date.now() };
      const reports = now.reports || x.reports, hidden = now.hidden !== undefined ? now.hidden : x.hidden;
      if (Array.isArray(reports)) all[tag].reports = reports.slice(0, 50);
      if (typeof hidden === 'boolean') all[tag].hidden = hidden;
      added++; changed = true;
    }
    if (changed) await storage.put('wk:' + w, all);
  }
  return { added, same };
}
