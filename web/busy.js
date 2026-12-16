// "Busy today": the game server answers 503 {busy, retryAt} when the free plan's daily limit is used up
// (it resets at 00:00 UTC = 05:30 IST). Pure helpers, with no page code, so tests/busy.test.mjs can run them in Node.

/** India's time zone names: only players there see "IST" after the time. */
const IST_ZONES = ['Asia/Kolkata', 'Asia/Calcutta'];

/** When the server opens again, as a time in the player's own zone: "05:30 am IST" in India, "07:00 PM" in New York.
 *  The Bangla look writes the digits in Bengali. */
export function busyTime(retryAt, { look = '', tz, lang } = {}) {
  let zone = tz, locale = look === 'bangla' ? 'bn-IN' : (lang || 'en-IN');
  try { if (!zone) zone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { /* old browser */ }
  let t;
  try { t = new Date(retryAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', timeZone: zone }); }
  catch { t = new Date(retryAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }); } // unknown zone or locale
  return IST_ZONES.includes(zone) ? `${t} IST` : t;
}

/** A busy reply's retry time, or 0: reads {busy, retryAt} from a 503 response (or from its parsed body). */
export async function busyAt(r, body) {
  if (!r || r.status !== 503) return 0;
  try { const b = body || await r.clone().json(); return b && b.busy && +b.retryAt > 0 ? +b.retryAt : 0; } catch { return 0; }
}

/** How long to wait before checking again while busy: every 10 minutes, and never past the reset. */
export const busyRecheck = (retryAt, now = Date.now()) => Math.max(30e3, Math.min(10 * 60e3, retryAt - now + 5e3));
