// Anonymous visit counting for the admin page. Sends only what the browser shares without asking:
// a random device id kept in this browser, screen size, language, time zone and the page visited.
// Nothing is sent when the browser asks not to be tracked (Do Not Track / Global Privacy Control),
// or on a device the site owner has excluded from the admin page.
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const API = LOCAL ? `http://${location.hostname}:8787` : ((window.OSG_CONFIG && window.OSG_CONFIG.api) || '').replace(/\/$/, '');

function get(k) { try { return localStorage.getItem(k) || ''; } catch { return ''; } }
function set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } }

export function optedOut() {
  return navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1' || get('osg-noanalytics') === '1';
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
  let tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* old browser */ }
  const body = JSON.stringify({
    did, page, ref: document.referrer || '', screen: `${screen.width}x${screen.height}`,
    lang: navigator.language || '', tz, touch: navigator.maxTouchPoints > 1,
  });
  try { fetch(`${API}/api/hit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {}); } catch { /* offline */ }
}
