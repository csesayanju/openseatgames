// Anonymous usage stats for the admin page. One Durable Object ("main") with a small SQLite database.
//
// What is stored, and only this: a random device id made by the website (not the player id, not a name),
// browser / OS / device type worked out from the User-Agent, screen size, language and time zone the
// browser reports without asking, and the rough location Cloudflare derives from the connection
// (country, region, city), where a shared link came from (a short tag like "wa" in ?s=), and funnel steps
// (created a table, sent an invite, made a first move, finished a game). IP addresses are never stored.
// Raw events are deleted after RETAIN_DAYS.
import { DurableObject } from 'cloudflare:workers';
import { POSTS_TABLE, listPosts, changePost } from './social.js';
import { readPage, putBack } from './backup.js';

const DAY = 86400e3;
// How long things are kept (also on the privacy page, web/privacy/): visits, table sessions, games and funnel steps
// 90 days; a device's summary row 180 days after it was last seen; problems 30 days.
export const RETAIN_DAYS = 90, DEVICE_DAYS = 180, ERROR_DAYS = 30;
const PROBLEMS_KEPT = 300; // reports from tables: at most this many, each with a copy of its game
const LIVE_WINDOW = 6 * 3600e3;          // an open session older than this is treated as abandoned
export const DID_RE = /^[a-z0-9]{16,40}$/;
/** Where a shared link was sent from: ?s= on links the site makes (WhatsApp, QR code, copy, share menu, result). */
export const SRC_RE = /^[a-z]{2,8}$/;
/** Funnel steps: the first three come from the website, the rest from the game server. */
export const EVENTS = ['create', 'invite', 'resultshare', 'review', 'move', 'finish'];

/** Saving mode: stats must never cost the games their daily allowance. When today's estimate (usage()) passes
 *  SAVE_AT % of the rows-written or requests limit, page visits stop being recorded; at a third more (80%) funnel
 *  steps stop too. Table sessions (play time), games and problems are always kept. Off again at 00:00 UTC.
 *  STATS_SAVE_AT (a Worker var) lowers the threshold for tests. The estimate is re-read at most every CHECK_MS. */
export const SAVE_AT = 60, CHECK_MS = 5 * 60e3;
export const SKIPS = [[], ['visits'], ['visits', 'funnel steps']];

const clip = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, '').slice(0, n);

/** Rough browser / OS / device type from a User-Agent. Returns null for crawlers. */
export function parseUA(ua, touch) {
  ua = String(ua || '');
  if (/bot|crawl|spider|slurp|facebookexternalhit|preview|lighthouse/i.test(ua)) return null;
  const browser = /Edg(A|iOS)?\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet'
    : /Firefox\/|FxiOS/.test(ua) ? 'Firefox' : /Chrome\/|CriOS/.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Other';
  const os = /iPhone|iPod/.test(ua) ? 'iOS' : /iPad/.test(ua) ? 'iPadOS' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows'
    : /CrOS/.test(ua) ? 'ChromeOS' : /Mac OS X|Macintosh/.test(ua) ? (touch ? 'iPadOS' : 'macOS') : /Linux/.test(ua) ? 'Linux' : 'Other';
  const kind = /iPad/.test(ua) || (os === 'iPadOS') || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'Tablet'
    : /Mobi|iPhone|iPod|Android/.test(ua) ? 'Phone' : 'Computer';
  return { browser, os, kind };
}

export class Stats extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS devices(did TEXT PRIMARY KEY, first INTEGER, last INTEGER, browser TEXT, os TEXT, kind TEXT,
        screen TEXT, lang TEXT, tz TEXT, country TEXT, region TEXT, city TEXT, ref TEXT,
        visits INTEGER DEFAULT 0, sessions INTEGER DEFAULT 0, play_ms INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS hits(ts INTEGER, did TEXT, page TEXT, ref TEXT);
      CREATE INDEX IF NOT EXISTS hits_ts ON hits(ts);
      CREATE TABLE IF NOT EXISTS sessions(sid TEXT PRIMARY KEY, did TEXT, game TEXT, code TEXT, start INTEGER, end INTEGER, ms INTEGER, seated INTEGER, status TEXT);
      CREATE INDEX IF NOT EXISTS sessions_start ON sessions(start);
      CREATE TABLE IF NOT EXISTS games(code TEXT, game TEXT, start INTEGER, end INTEGER, humans INTEGER, bots INTEGER);
      CREATE INDEX IF NOT EXISTS games_start ON games(start);
      CREATE TABLE IF NOT EXISTS errors(ts INTEGER, src TEXT, kind TEXT, game TEXT, msg TEXT);
      CREATE INDEX IF NOT EXISTS errors_ts ON errors(ts);
      ${POSTS_TABLE}
      CREATE TABLE IF NOT EXISTS problems(id INTEGER PRIMARY KEY, ts INTEGER, game TEXT, text TEXT, info TEXT, state TEXT);
      CREATE TABLE IF NOT EXISTS events(ts INTEGER, did TEXT, ev TEXT, game TEXT, kind TEXT);
      CREATE INDEX IF NOT EXISTS events_ts ON events(ts);`);
    // columns added after launch (ALTER fails harmlessly once they exist)
    for (const sql of ['ALTER TABLE devices ADD COLUMN src TEXT', 'ALTER TABLE hits ADD COLUMN src TEXT', 'ALTER TABLE games ADD COLUMN moves INTEGER']) { try { this.sql.exec(sql); } catch { /* already there */ } }
    const at = Number(env && env.STATS_SAVE_AT);
    this.saveAt = env && env.STATS_SAVE_AT != null && env.STATS_SAVE_AT !== '' && at >= 0 ? at : SAVE_AT;
    this.save = { day: -1, at: 0, level: 0, since: 0, skipped: { visits: 0, steps: 0 } };
  }
  /** Today's saving level (0 none, 1 skip visits, 2 also skip funnel steps). Kept in memory and re-checked at most
   *  every CHECK_MS; it only goes up during a UTC day, so skipped writes can't switch it off again. */
  saving(now) {
    const day = Math.floor(now / DAY), s = this.save;
    if (s.day !== day) Object.assign(s, { day, at: 0, level: 0, since: 0, skipped: { visits: 0, steps: 0 } });
    if (s.level < 2 && now - s.at >= CHECK_MS) {
      s.at = now;
      const u = this.usage(now), pct = Math.max(u.rows, u.requests) / 1000;
      const level = pct >= this.saveAt * 4 / 3 ? 2 : pct >= this.saveAt ? 1 : 0;
      if (level > s.level) { if (!s.level) s.since = now; s.level = level; }
    }
    return s.level;
  }
  q(sql, ...args) { return this.sql.exec(sql, ...args).toArray(); }
  one(sql, ...args) { return this.q(sql, ...args)[0] || {}; }

  touchDevice(did, now) {
    this.sql.exec('INSERT INTO devices(did, first, last) VALUES(?, ?, ?) ON CONFLICT(did) DO UPDATE SET last = excluded.last', did, now, now);
  }
  prune(now) {
    if (Math.random() > 0.02) return;
    const cut = now - RETAIN_DAYS * DAY;
    this.sql.exec('DELETE FROM hits WHERE ts < ?', cut);
    this.sql.exec('DELETE FROM sessions WHERE start < ?', cut);
    this.sql.exec('DELETE FROM games WHERE start < ?', cut);
    this.sql.exec('DELETE FROM events WHERE ts < ?', cut);
    this.sql.exec('DELETE FROM errors WHERE ts < ?', now - ERROR_DAYS * DAY);
    this.sql.exec('DELETE FROM problems WHERE ts < ?', now - ERROR_DAYS * DAY);
    this.sql.exec('DELETE FROM devices WHERE last < ?', now - DEVICE_DAYS * DAY);
  }

  async fetch(req) {
    const url = new URL(req.url), now = Date.now();
    const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
    switch (url.pathname) {
      case '/hit': {
        const d = body;
        if (!DID_RE.test(d.did || '')) return new Response('bad', { status: 400 });
        if (this.saving(now) >= 1) { this.save.skipped.visits++; return new Response('ok'); }
        const src = SRC_RE.test(d.src || '') ? d.src : '';
        this.touchDevice(d.did, now);
        this.sql.exec(`UPDATE devices SET visits = visits + 1, browser = ?, os = ?, kind = ?, screen = ?, lang = ?, tz = ?,
            country = ?, region = ?, city = ?, ref = COALESCE(ref, NULLIF(?, '')), src = COALESCE(src, NULLIF(?, '')) WHERE did = ?`,
          d.browser, d.os, d.kind, clip(d.screen, 15), clip(d.lang, 20), clip(d.tz, 40), clip(d.country, 4), clip(d.region, 60), clip(d.city, 60), clip(d.ref, 80), src, d.did);
        this.sql.exec('INSERT INTO hits(ts, did, page, ref, src) VALUES(?, ?, ?, ?, ?)', now, d.did, clip(d.page, 40), clip(d.ref, 80), src);
        this.prune(now);
        return new Response('ok');
      }
      case '/open': {
        if (!DID_RE.test(body.did || '')) return new Response('bad', { status: 400 });
        this.touchDevice(body.did, now);
        this.sql.exec('INSERT OR IGNORE INTO sessions(sid, did, game, code, start, seated, status) VALUES(?, ?, ?, ?, ?, ?, ?)',
          clip(body.sid, 40), body.did, clip(body.game, 20), clip(body.code, 4), now, body.seated ? 1 : 0, clip(body.status, 10));
        return new Response('ok');
      }
      case '/close': {
        const s = this.one('SELECT did, start, end FROM sessions WHERE sid = ?', clip(body.sid, 40));
        if (!s.did || s.end) return new Response('ok');
        const ms = Math.max(0, now - s.start);
        this.sql.exec('UPDATE sessions SET end = ?, ms = ?, seated = MAX(seated, ?), status = ? WHERE sid = ?', now, ms, body.seated ? 1 : 0, clip(body.status, 10), clip(body.sid, 40));
        this.sql.exec('UPDATE devices SET sessions = sessions + 1, play_ms = play_ms + ?, last = MAX(last, ?) WHERE did = ?', ms, now, s.did);
        return new Response('ok');
      }
      case '/game': {
        if (body.end) this.sql.exec('UPDATE games SET end = ?, moves = ? WHERE code = ? AND end IS NULL', now, body.moves | 0, clip(body.code, 4));
        else this.sql.exec('INSERT INTO games(code, game, start, humans, bots) VALUES(?, ?, ?, ?, ?)', clip(body.code, 4), clip(body.game, 20), now, body.humans | 0, body.bots | 0);
        return new Response('ok');
      }
      case '/ev': {
        if (!DID_RE.test(body.did || '') || !EVENTS.includes(body.ev)) return new Response('bad', { status: 400 });
        if (this.saving(now) >= 2) { this.save.skipped.steps++; return new Response('ok'); }
        this.touchDevice(body.did, now);
        this.sql.exec('INSERT INTO events(ts, did, ev, game, kind) VALUES(?, ?, ?, ?, ?)', now, body.did, body.ev, clip(body.game, 20), clip(body.kind, 12));
        return new Response('ok');
      }
      case '/err': { // a problem on the game server or in a browser (no device id, no names)
        this.sql.exec('INSERT INTO errors(ts, src, kind, game, msg) VALUES(?, ?, ?, ?, ?)', now, clip(body.src, 10), clip(body.kind, 20), clip(body.game, 20), clip(body.msg, 300));
        this.prune(now);
        return new Response('ok');
      }
      case '/problem': { // "Report a problem" at a table: the player's note, the table's settings and a copy of the game (no names or ids)
        if (typeof body.text !== 'string' || !body.text) return new Response('bad', { status: 400 });
        this.sql.exec('INSERT INTO problems(ts, game, text, info, state) VALUES(?, ?, ?, ?, ?)', now, clip(body.game, 20), clip(body.text, 500), clip(body.info, 2000), clip(body.state, 150e3));
        this.sql.exec('DELETE FROM problems WHERE ts < ? OR id <= (SELECT MAX(id) FROM problems) - ?', now - ERROR_DAYS * DAY, PROBLEMS_KEPT);
        return new Response('ok');
      }
      case '/problem/get': { const x = this.one('SELECT * FROM problems WHERE id = ?', Number(url.searchParams.get('id')) || 0); return Response.json(x.id ? x : { error: 'No such report.' }, { status: x.id ? 200 : 404 }); }
      case '/social': { // the admin's social page: posts and what each brought (social.js)
        const q = (sql, ...a) => this.q(sql, ...a);
        if (req.method === 'POST') { const r = changePost(q, body, now); if (r.error) return Response.json(r, { status: 400 }); return Response.json({ ...r, posts: listPosts(q) }); }
        return Response.json({ now, posts: listPosts(q), saving: this.saving(now) > 0 });
      }
      case '/backup': { // the admin's backup (backup.js): GET one page of a table, POST rows to put back
        const q = (sql, ...a) => this.q(sql, ...a), r = req.method === 'POST' ? putBack(q, body.part, body.cols, body.rows) : readPage(q, url.searchParams.get('part'), url.searchParams.get('after'));
        return Response.json(r, { status: r.error ? 400 : 200 });
      }
      case '/ping': return new Response('ok');
      case '/forget': { // "Forget this device": everything kept under its id goes
        if (!DID_RE.test(body.did || '')) return new Response('bad', { status: 400 });
        for (const t of ['devices', 'hits', 'sessions', 'events']) this.sql.exec(`DELETE FROM ${t} WHERE did = ?`, body.did);
        return new Response('ok');
      }
      case '/report': return Response.json(this.report(now));
    }
    return new Response('not found', { status: 404 });
  }

  /** A rough estimate of today's use of the free plan's daily limits (100,000 Durable Object requests and 100,000
   *  rows written; reset at 00:00 UTC). From the site's own counts: page views, table sessions, games, moves and
   *  events. It can't see everything (open-table refreshes, watchers), so it is a guide, not a meter. */
  usage(now) {
    const day0 = Math.floor(now / DAY) * DAY, n = sql => this.one(sql, day0).n || 0;
    const hits = n('SELECT COUNT(*) n FROM hits WHERE ts >= ?'), sessions = n('SELECT COUNT(*) n FROM sessions WHERE start >= ?');
    const games = n('SELECT COUNT(*) n FROM games WHERE start >= ?'), events = n('SELECT COUNT(*) n FROM events WHERE ts >= ?');
    const errors = n('SELECT COUNT(*) n FROM errors WHERE ts >= ?'), moves = n('SELECT COALESCE(SUM(moves), 0) n FROM games WHERE end >= ?');
    // counted on a test server (December 2026): a visit 4 rows; joining and leaving a table 6, and 3 more when it is mid-game;
    // a game 8 besides its moves; a move 1, or 2 when a bot or a move clock is waiting for it
    const rows = hits * 4 + sessions * 9 + games * 8 + events * 3 + errors * 2 + moves * 2;
    const requests = hits + events + errors + sessions * 2 + games * 3 + Math.round(moves * 1.3); // bot alarms, messages (1/20 each), lobby syncs
    return { hits, sessions, games, moves, rows, requests, rowsPct: Math.round(rows / 1000), requestsPct: Math.round(requests / 1000) };
  }
  report(now) {
    const r = this.fullReport(now), cut = x => ({ ...x, did: String(x.did || '').slice(0, 8) }); // the admin page only needs a short id
    return { ...r, live: r.live.map(cut), devices: r.devices.map(cut), sessions: r.sessions.map(cut) };
  }
  fullReport(now) {
    const d1 = now - DAY, d7 = now - 7 * DAY, d30 = now - 30 * DAY, live = now - LIVE_WINDOW;
    const active = since => this.one(`SELECT COUNT(*) n FROM (SELECT did FROM hits WHERE ts >= ? UNION SELECT did FROM sessions WHERE start >= ?)`, since, since).n;
    const liveRows = this.q(`SELECT s.did, s.game, s.code, s.start, s.seated, d.browser, d.os, d.kind, d.country, d.city FROM sessions s LEFT JOIN devices d ON d.did = s.did
      WHERE s.end IS NULL AND s.start >= ? ORDER BY s.start`, live);
    const summary = {
      devices: this.one('SELECT COUNT(*) n FROM devices').n,
      active1: active(d1), active7: active(d7), active30: active(d30),
      liveDevices: new Set(liveRows.map(r => r.did)).size,
      liveTables: new Set(liveRows.map(r => r.code)).size,
      playMs: this.one('SELECT COALESCE(SUM(play_ms), 0) n FROM devices').n,
      playMs7: this.one('SELECT COALESCE(SUM(ms), 0) n FROM sessions WHERE end >= ?', d7).n,
      avgSessionMs: Math.round(this.one('SELECT COALESCE(AVG(ms), 0) n FROM sessions WHERE end >= ? AND ms > 5000', d30).n),
      games7: this.one('SELECT COUNT(*) n FROM games WHERE start >= ?', d7).n,
      finished7: this.one('SELECT COUNT(*) n FROM games WHERE start >= ? AND end IS NOT NULL', d7).n,
      visits7: this.one('SELECT COUNT(*) n FROM hits WHERE ts >= ?', d7).n,
    };
    // last 30 days, by UTC day
    const day0 = Math.floor(now / DAY) - 29;
    const byDay = {};
    for (let i = 0; i < 30; i++) byDay[day0 + i] = { day: new Date((day0 + i) * DAY).toISOString().slice(0, 10), devices: 0, visits: 0, playMin: 0, games: 0 };
    for (const r of this.q('SELECT CAST(ts / 86400000 AS INTEGER) d, COUNT(*) v, COUNT(DISTINCT did) n FROM hits WHERE ts >= ? GROUP BY d', day0 * DAY)) if (byDay[r.d]) { byDay[r.d].visits = r.v; byDay[r.d].devices = r.n; }
    for (const r of this.q('SELECT CAST(start / 86400000 AS INTEGER) d, SUM(ms) m FROM sessions WHERE start >= ? AND ms IS NOT NULL GROUP BY d', day0 * DAY)) if (byDay[r.d]) byDay[r.d].playMin = Math.round(r.m / 6000) / 10;
    for (const r of this.q('SELECT CAST(start / 86400000 AS INTEGER) d, COUNT(*) n FROM games WHERE start >= ? GROUP BY d', day0 * DAY)) if (byDay[r.d]) byDay[r.d].games = r.n;
    const breakdown = col => this.q(`SELECT COALESCE(NULLIF(${col}, ''), 'Unknown') k, COUNT(*) n FROM devices WHERE last >= ? GROUP BY k ORDER BY n DESC LIMIT 12`, d30);
    const byGame = this.q(`SELECT g.game, COUNT(*) games, SUM(g.end IS NOT NULL) finished, SUM(g.humans) humans, SUM(g.bots) bots,
        (SELECT COALESCE(SUM(ms), 0) FROM sessions s WHERE s.game = g.game AND s.start >= ?) ms,
        (SELECT COUNT(DISTINCT did) FROM sessions s WHERE s.game = g.game AND s.start >= ?) devices
      FROM games g WHERE g.start >= ? GROUP BY g.game ORDER BY games DESC`, d30, d30, d30);
    // Funnel: devices that reached each step in the window (each step counts any device that did it)
    const funnel = since => {
      const n = sql => this.one(sql, since).n;
      const ev = e => this.one('SELECT COUNT(DISTINCT did) n FROM events WHERE ev = ? AND ts >= ?', e, since).n;
      return [
        { k: 'Visited the site', n: n('SELECT COUNT(DISTINCT did) n FROM hits WHERE ts >= ?') },
        { k: 'Opened a table', n: n('SELECT COUNT(DISTINCT did) n FROM sessions WHERE start >= ?') },
        { k: 'Took a seat', n: n('SELECT COUNT(DISTINCT did) n FROM sessions WHERE start >= ? AND seated = 1') },
        { k: 'Made a move', n: ev('move') },
        { k: 'Finished a game', n: ev('finish') },
        { k: 'Played on 2+ days', n: n("SELECT COUNT(*) n FROM (SELECT did FROM sessions WHERE start >= ? AND seated = 1 GROUP BY did HAVING COUNT(DISTINCT CAST(start / 86400000 AS INTEGER)) >= 2)") },
      ];
    };
    // the same steps per first-touch source (the ?s= tag of the first shared link a device arrived by; none = came directly)
    const bySource = this.q(`SELECT COALESCE(NULLIF(d.src, ''), 'direct') k, COUNT(DISTINCT d.did) visited,
        COUNT(DISTINCT CASE WHEN s.seated = 1 THEN s.did END) seated,
        (SELECT COUNT(DISTINCT e.did) FROM events e JOIN devices d2 ON d2.did = e.did WHERE e.ev = 'finish' AND e.ts >= ? AND COALESCE(NULLIF(d2.src, ''), 'direct') = COALESCE(NULLIF(d.src, ''), 'direct')) finished
      FROM devices d LEFT JOIN sessions s ON s.did = d.did AND s.start >= ? WHERE d.last >= ? GROUP BY k ORDER BY visited DESC`, d30, d30, d30);
    const sent = this.q("SELECT COALESCE(NULLIF(kind, ''), 'other') k, COUNT(*) n FROM events WHERE ev = 'invite' AND ts >= ? GROUP BY k ORDER BY n DESC", d30);
    const arrivals = this.q("SELECT src k, COUNT(DISTINCT did) n FROM hits WHERE ts >= ? AND src IS NOT NULL AND src != '' GROUP BY src ORDER BY n DESC", d30);
    const created = this.q("SELECT COALESCE(NULLIF(kind, ''), 'other') k, COUNT(*) n FROM events WHERE ev = 'create' AND ts >= ? GROUP BY k ORDER BY n DESC", d30);
    return {
      now, summary, daily: Object.values(byDay), byGame, live: liveRows,
      usage: (() => { // + saving mode: is it on, what is skipped, since when, how many writes skipped today
        const lv = this.saving(now), s = this.save;
        return { ...this.usage(now), saving: lv > 0, saveAt: this.saveAt, skipping: SKIPS[lv], savingSince: s.since || null, skipped: { ...s.skipped } };
      })(),
      errors7: this.one('SELECT COUNT(*) n FROM errors WHERE ts >= ?', d7).n,
      problems: this.q('SELECT src, kind, game, msg, COUNT(*) n, MAX(ts) last FROM errors WHERE ts >= ? GROUP BY src, kind, game, msg ORDER BY last DESC LIMIT 40', d7),
      reports: this.q('SELECT id, ts, game, text, info FROM problems WHERE ts >= ? ORDER BY id DESC LIMIT 100', d30),
      funnel7: funnel(d7), funnel30: funnel(d30), bySource, invitesSent: sent, arrivals, created,
      browsers: breakdown('browser'), os: breakdown('os'), kinds: breakdown('kind'), countries: breakdown('country'),
      pages: this.q('SELECT page k, COUNT(*) n FROM hits WHERE ts >= ? GROUP BY page ORDER BY n DESC LIMIT 12', d30),
      referrers: this.q(`SELECT ref k, COUNT(*) n FROM hits WHERE ts >= ? AND ref != '' GROUP BY ref ORDER BY n DESC LIMIT 12`, d30),
      devices: this.q('SELECT * FROM devices ORDER BY last DESC LIMIT 200'),
      sessions: this.q(`SELECT s.did, s.game, s.code, s.start, s.end, s.ms, s.seated, s.status, d.browser, d.os, d.kind, d.country, d.city
        FROM sessions s LEFT JOIN devices d ON d.did = s.did ORDER BY s.start DESC LIMIT 200`),
    };
  }
}
