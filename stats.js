// Anonymous visit counting for the admin page. Sends only what the browser shares without asking:
// a random device id kept in this browser, screen size, language, time zone, the page visited, the short
// tag on a link the site made (?s=wa for WhatsApp, qr, copy, share, result) and a few funnel steps.
// Nothing is sent when the browser asks not to be tracked (Do Not Track / Global Privacy Control),
// or on a device the site owner has excluded from the admin page.
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const API = LOCAL ? `http://${location.hostname}:8787` : ((window.OSG_CONFIG && window.OSG_CONFIG.api) || '').replace(/\/$/, '');

/** The ?s= tag this page was opened with (then removed from the address, so it isn't shared on). */
let SRC = (() => {
  try {
    const u = new URL(location.href), s = u.searchParams.get('s') || '';
    if (!s) return '';
    u.searchParams.delete('s'); history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    return /^[a-z]{2,8}$/.test(s) ? s : '';
  } catch { return ''; }
})();

function get(k) { try { return localStorage.getItem(k) || ''; } catch { return ''; } }
function set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } }

export function optedOut() {
  return !!(window.OSG_CONFIG && window.OSG_CONFIG.preview) || navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1' || get('osg-noanalytics') === '1';
}

/** This browser's anonymous device id, or '' when not counting. */
export function deviceId() {
  if (optedOut()) return '';
  let id = get('osg-did');
  if (!/^[a-z0-9]{16,40}$/.test(id)) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(20)), b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
    set('osg-did', id);
  }
  return id;
}

/** Count one page visit. `page` is a short label such as "/", "/kitefall/" or "table". */
export function trackVisit(page) {
  const did = deviceId();
  if (!did || !API) return;
  // the same page again within 30 minutes isn't counted again (each count is a write on the free game server)
  if (!SRC) { try { const seen = JSON.parse(sessionStorage.getItem('osg-seen') || '{}'); if (Date.now() - (seen[page] || 0) < 30 * 60e3) return; seen[page] = Date.now(); sessionStorage.setItem('osg-seen', JSON.stringify(seen)); } catch { /* private mode */ } }
  let tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* old browser */ }
  const body = JSON.stringify({
    did, page, ref: document.referrer || '', src: SRC, // the tag goes with the first visit only
    screen: `${screen.width}x${screen.height}`,
    lang: navigator.language || '', tz, touch: navigator.maxTouchPoints > 1,
  });
  SRC = '';
  try { fetch(`${API}/api/hit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {}); } catch { /* offline */ }
}

/** Count one funnel step from the website: 'create' (kind: bots or friends), 'invite' (kind: how it was sent),
 *  'resultshare'. The game server counts first moves and finished games itself. */
export function track(ev, game = '', kind = '') {
  const did = deviceId();
  if (!did || !API) return;
  try { fetch(`${API}/api/ev`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ did, ev, game, kind }), keepalive: true }).catch(() => {}); } catch { /* offline */ }
}

/* Crashes in the site's own scripts go to the admin page's Problems list: the message, file and line only
   (no device id, no names), at most three per page, and none from browser extensions or other sites. */
{
  let sent = 0;
  const report = (kind, msg, file, line) => {
    if (!API || sent >= 3) return;
    const f = String(file || '');
    if (f && !f.startsWith(location.origin)) return; // an extension or another site's script
    sent++;
    const where = f ? ` @ ${f.slice(location.origin.length).split('?')[0]}:${line || 0}` : '';
    try { fetch(`${API}/api/err`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, msg: String(msg || '').slice(0, 200) + where }), keepalive: true }).catch(() => {}); } catch { /* offline */ }
  };
  addEventListener('error', e => { if (e.message) report('error', e.message, e.filename, e.lineno); });
  addEventListener('unhandledrejection', e => {
    const r = e.reason, m = (r && (r.message || r)) || 'rejected';
    if (/Failed to fetch|NetworkError|Load failed|AbortError/i.test(String(m))) return; // just offline
    const at = r && r.stack && String(r.stack).match(/(https?:\/\/[^\s)]+):(\d+):\d+/);
    report('promise', m, at ? at[1] : '', at ? at[2] : 0);
  });
}
