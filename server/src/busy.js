// "Busy today": when a call to a Durable Object fails (most often the free plan's daily limit, which resets at
// 00:00 UTC = 05:30 IST), the API answers 503 with Retry-After and {busy, retryAt} instead of a broken table.
// Pure code with no Cloudflare imports, so tests/busy.test.mjs can run it in Node.

/** The next daily reset of the free plan: 00:00 UTC after `now` (ms). */
export const nextReset = (now = Date.now()) => { const d = new Date(now); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1); };

/** A failed Durable Object call. */
export class Busy extends Error {}

/** Wait for a Durable Object call; a throw or a 5xx reply becomes Busy. */
export async function viaDO(call) {
  let r;
  try { r = await call(); } catch (e) { throw new Busy(String((e && e.message) || e).slice(0, 200)); }
  if (r && r.status >= 500) throw new Busy('status ' + r.status);
  return r;
}

/** The 503 reply: retry after the next reset, with the same CORS headers as other API replies. */
export function busyReply(origin, now = Date.now()) {
  const retryAt = nextReset(now);
  const h = { 'Content-Type': 'application/json', 'Retry-After': String(Math.max(1, Math.ceil((retryAt - now) / 1000))), 'Cache-Control': 'no-store' };
  if (origin) { h['Access-Control-Allow-Origin'] = origin; h['Vary'] = 'Origin'; }
  return new Response(JSON.stringify({ busy: true, retryAt, error: 'The game server is busy today. Please come back after the daily reset.' }), { status: 503, headers: h });
}
