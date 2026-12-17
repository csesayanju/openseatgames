// "Busy today": the server's 503 reply when a Durable Object call fails (server/src/busy.js), and the site's
// retry-time maths (web/busy.js). Both are pure code, so they run here in Node with fake stubs.
import { nextReset, Busy, viaDO, busyReply } from '../server/src/busy.js';
import { busyTime, busyAt, busyRecheck } from '../web/busy.js';
let bad = 0;
const eq = (got, want, what) => { if (got !== want) { bad++; console.log(`FAIL ${what}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); } };

// the daily reset is the next 00:00 UTC (05:30 IST)
eq(nextReset(Date.UTC(2026, 11, 16, 13, 45)), Date.UTC(2026, 11, 17), 'reset later the same UTC day');
eq(nextReset(Date.UTC(2026, 11, 16, 0, 0, 0)), Date.UTC(2026, 11, 17), 'exactly midnight: the next one');
eq(nextReset(Date.UTC(2026, 11, 31, 23, 59)), Date.UTC(2027, 0, 1), 'across the new year');
eq(nextReset(Date.UTC(2028, 1, 28, 12)), Date.UTC(2028, 1, 29), 'leap day');

// a failing stub (throws, or answers 5xx) becomes Busy; a good or 4xx reply passes through
const stub = (how) => ({ fetch: async () => { if (how === 'throw') throw new Error('Exceeded allowed requests'); return new Response('x', { status: how }); } });
for (const how of ['throw', 500, 503]) {
  let err = null; try { await viaDO(() => stub(how).fetch('https://room/init')); } catch (e) { err = e; }
  eq(err instanceof Busy, true, `stub that ${how === 'throw' ? 'throws' : 'answers ' + how} is busy`);
}
for (const st of [201, 409, 429]) eq((await viaDO(() => stub(st).fetch('https://room/init'))).status, st, `status ${st} passes through`);

// the reply: 503, Retry-After in seconds until the reset, {busy, retryAt}, and CORS like other API replies
const now = Date.UTC(2026, 11, 16, 22, 0); // 03:30 IST: two hours to go
const r = busyReply('https://csesayanju.github.io', now), b = await r.json();
eq(r.status, 503, 'busy status');
eq(r.headers.get('Retry-After'), String(2 * 3600), 'Retry-After seconds');
eq(r.headers.get('Access-Control-Allow-Origin'), 'https://csesayanju.github.io', 'CORS origin');
eq(r.headers.get('Content-Type'), 'application/json', 'JSON reply');
eq(b.busy, true, 'body.busy'); eq(b.retryAt, Date.UTC(2026, 11, 17), 'body.retryAt');
eq(busyReply(null, now).headers.get('Access-Control-Allow-Origin'), null, 'no CORS header without an allowed origin');
eq(busyReply(null, Date.UTC(2026, 11, 16, 23, 59, 59, 900)).headers.get('Retry-After'), '1', 'Retry-After at least 1');

// the site reads it back
eq(await busyAt(busyReply('x', now)), Date.UTC(2026, 11, 17), 'site reads retryAt from a busy reply');
eq(await busyAt(new Response('{}', { status: 503 })), 0, 'a 503 without busy is not busy');
eq(await busyAt(new Response('{"busy":true,"retryAt":5}', { status: 200 })), 0, 'only a 503 is busy');
eq(await busyAt(new Response('not json', { status: 503 })), 0, 'a 503 page that is not JSON');
eq(await busyAt({ status: 503 }, { busy: true, retryAt: 42 }), 42, 'an already-read body');

// the time, in the player's own zone; "IST" only in India; Bengali digits in the Bangla look
const at = Date.UTC(2026, 11, 17);
eq(busyTime(at, { tz: 'Asia/Kolkata', lang: 'en-IN' }), '05:30 am IST', 'India, English');
eq(busyTime(at, { tz: 'Asia/Calcutta', lang: 'en-IN' }), '05:30 am IST', 'India, old zone name');
eq(busyTime(at, { tz: 'Asia/Kolkata', look: 'bangla' }), 'ভারতীয় সময় ভোর ৫:৩০', 'India, Bangla look: the Bengali way, no AM');
eq(busyTime(at, { tz: 'America/New_York', lang: 'en-US' }), '07:00 PM', 'New York: own time, no IST');
eq(busyTime(at, { tz: 'Europe/London', lang: 'en-GB' }), '00:00', 'London');
eq(busyTime(at, { tz: 'Asia/Dhaka', look: 'bangla' }), 'সকাল ৬:০০', 'Dhaka, Bangla look: no IST');
eq(busyTime(at, { tz: 'America/New_York', look: 'bangla' }), 'সন্ধ্যা ৭:০০', 'New York, Bangla look: evening');
eq(busyTime(at, { tz: 'Europe/London', look: 'bangla' }), 'রাত ১২:০০', 'London, Bangla look: midnight is রাত ১২টা');
eq(busyTime(at, { tz: 'Asia/Tokyo', look: 'bangla' }), 'সকাল ৯:০০', 'Tokyo, Bangla look: morning');
eq(busyTime(at, { tz: 'Australia/Sydney', look: 'bangla' }), 'সকাল ১১:০০', 'Sydney, Bangla look');
eq(busyTime(Date.UTC(2026, 11, 17, 8, 5), { tz: 'Asia/Kolkata', look: 'bangla' }), 'ভারতীয় সময় দুপুর ১:৩৫', 'afternoon: দুপুর');
eq(busyTime(Date.UTC(2026, 11, 17, 11, 0), { tz: 'Asia/Kolkata', look: 'bangla' }), 'ভারতীয় সময় বিকেল ৪:৩০', 'late afternoon: বিকেল');
eq(typeof busyTime(at, { tz: 'Not/AZone', look: 'bangla' }), 'string', 'an unknown zone still gives a Bangla time');
eq(typeof busyTime(at, { tz: 'Not/AZone', lang: 'en-IN' }), 'string', 'an unknown zone still gives a time');

// while busy the page checks again rarely: every 10 minutes, never sooner than 30 s
eq(busyRecheck(at, at - 5 * 3600e3), 10 * 60e3, 'hours to go: every 10 minutes');
eq(busyRecheck(at, at - 60e3), 65e3, 'a minute to go: just after the reset');
eq(busyRecheck(at, at + 60e3), 30e3, 'past the reset: soon, not at once');

if (bad) { console.log(`${bad} busy check(s) failed`); process.exit(1); }
console.log('ok   busy reply, retry time and recheck maths');
