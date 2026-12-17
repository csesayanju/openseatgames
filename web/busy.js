// "Busy today": the game server answers 503 {busy, retryAt} when the free plan's daily limit is used up
// (it resets at 00:00 UTC = 05:30 IST). Pure helpers, with no page code, so tests/busy.test.mjs can run them in Node.

/** India's time zone names: only players there see "IST" after the time. */
const IST_ZONES = ['Asia/Kolkata', 'Asia/Calcutta'];

/** Bengali says the part of the day before the time, not AM/PM: ভোর (dawn), সকাল, দুপুর, বিকেল, সন্ধ্যা, রাত. */
const BN_DIGITS = '০১২৩৪৫৬৭৮৯', bnNum = n => String(n).replace(/\d/g, d => BN_DIGITS[d]);
function bnTime(retryAt, zone) {
  let h, m;
  try { const p = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: 'numeric', hourCycle: 'h23', timeZone: zone }).formatToParts(new Date(retryAt)); h = +p.find(x => x.type === 'hour').value; m = +p.find(x => x.type === 'minute').value; }
  catch { const d = new Date(retryAt); h = d.getHours(); m = d.getMinutes(); } // unknown zone: the device's own time
  const part = h >= 4 && h < 6 ? 'ভোর' : h >= 6 && h < 12 ? 'সকাল' : h >= 12 && h < 16 ? 'দুপুর' : h >= 16 && h < 18 ? 'বিকেল' : h >= 18 && h < 20 ? 'সন্ধ্যা' : 'রাত';
  return `${part} ${bnNum(h % 12 || 12)}:${bnNum(String(m).padStart(2, '0'))}`;
}

/** When the server opens again, as a time in the player's own zone: "05:30 am IST" in India, "07:00 PM" in New York.
 *  The Bangla look says it the Bengali way, with Bengali digits: "ভারতীয় সময় ভোর ৫:৩০" in India, "সকাল ৬:০০" in Dhaka. */
export function busyTime(retryAt, { look = '', tz, lang } = {}) {
  let zone = tz, locale = lang || 'en-IN';
  try { if (!zone) zone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { /* old browser */ }
  if (look === 'bangla') { const t = bnTime(retryAt, zone); return IST_ZONES.includes(zone) ? `ভারতীয় সময় ${t}` : t; }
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
