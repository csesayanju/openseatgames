// The admin's social page: write a post from a draft, copy it, post it yourself, and see how many people it brought.
// It never posts, votes or comments anywhere, and signs in to nothing but our own game server.
import { GAMES, LOOKS, BLURB_BN, BLURB_DESI } from '../../core.js?v=my8of0dn';
import { ART } from '../../art.js?v=my8of0dn';
import { PLACES, KINDS, LANGS, DRAFTS, timeIn, postLink, nextCheck } from './drafts.js?v=my8of0dn';

const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const API = LOCAL ? `http://${location.hostname}:8787` : ((window.OSG_CONFIG && window.OSG_CONFIG.api) || '').replace(/\/$/, '');
const SITE = new URL('../../', location.href).href.replace(/[?#].*$/, '');
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const stored = k => { try { return localStorage.getItem(k) || sessionStorage.getItem(k) || ''; } catch { return ''; } };
const fmt = n => Number(n || 0).toLocaleString('en');
const H = 3600e3, day = t => new Date(t).toLocaleDateString('en', { day: 'numeric', month: 'short' });
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
let KEY = stored('osg-admin-key'), posts = [], saving = false, now = Date.now(), editing = 0, form = null, asking = 0, filled = '';

let toastTimer = 0;
function toast(t) { const el = $('toast'); el.innerHTML = `<div>${esc(t)}</div>`; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.innerHTML = ''; }, 3500); }
async function copy(text, said) { try { await navigator.clipboard.writeText(text); toast(said); } catch { toast('Could not copy. Select the text and copy it by hand.'); } }

/** A game in a language: its name, blurb, players and time. */
function gameIn(id, lang) {
  const m = GAMES[id].meta, look = lang === 'bn' ? 'bangla' : lang === 'desi' ? 'desi' : '';
  return { name: ((look && LOOKS[look].games[id]) || m.name).replace(/ \(.*\)$/, ''), blurb: (lang === 'bn' && BLURB_BN[id]) || (lang === 'desi' && BLURB_DESI[id]) || m.blurb, min: m.minPlayers, max: m.maxPlayers, time: timeIn(m.time, lang) };
}
let dailyGame = ''; // today's game, for "Today's deal" posts: those have no game of their own and open the home page, where the deal is
const linkOf = p => postLink(SITE, p.game, p.lang, p.tag);
/** A post's text as it goes out: its own link in place of {link}, or at the end when the writer took that out. */
const textOf = p => (p.text.includes('{link}') ? p.text.replaceAll('{link}', linkOf(p)) : `${p.text}\n\n${linkOf(p)}`);

async function call(body) {
  const r = await fetch(`${API}/api/admin/social`, { method: body ? 'POST' : 'GET', cache: 'no-store', headers: { Authorization: 'Bearer ' + KEY, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const b = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(b.error || `Server error ${r.status}`), { status: r.status });
  return b;
}
async function change(body, said) {
  try { const b = await call(body); posts = b.posts; if (said) toast(said); render(); return b; } catch (e) { toast(e.message); return null; }
}
function signOut() { try { localStorage.removeItem('osg-admin-key'); sessionStorage.removeItem('osg-admin-key'); } catch {} KEY = ''; $('out').hidden = true; $('login').hidden = false; $('bar').innerHTML = ''; }
async function load() {
  try {
    if (!dailyGame) try { const w = await (await fetch(`${API}/api/weekly`)).json(); if (GAMES[w.daily.game]) dailyGame = w.daily.game; } catch { /* the drafts can do without */ }
    const b = await call(); posts = b.posts; saving = b.saving; now = b.now;
    $('login').hidden = true; $('out').hidden = false;
    $('bar').innerHTML = '<a class="pf-btn" href="../">Players</a><button class="pf-btn" type="button" data-do="refresh">Refresh</button><button class="pf-btn" type="button" data-do="signout">Sign out</button>';
    render();
  } catch (e) {
    if (e.status === 401 && /Wrong admin key/.test(e.message)) signOut();
    if ($('out').hidden) { $('login').hidden = false; $('msg').innerHTML = `<span class="err">${esc(e.message)}</span>`; } else toast(e.message);
  }
}
$('f').onsubmit = e => {
  e.preventDefault(); KEY = $('key').value.trim(); if (!KEY) return;
  try { ($('remember').checked ? localStorage : sessionStorage).setItem('osg-admin-key', KEY); } catch {}
  $('key').value = ''; load();
};

/* ---------- writing a post ---------- */
const blank = () => ({ place: 'rbangalore', kind: PLACES.rbangalore.kind, game: 'dawnchalk', lang: 'en', plan: '', title: '', text: '' });
function draft() {
  const deal = form.kind === 'daily'; if (deal && dailyGame) form.game = dailyGame;
  const g = gameIn(form.game, form.lang), m = GAMES[form.game].meta; if (deal) g.time = timeIn((m.quick || m.times || {})[2] || m.time, form.lang); // the deal is you against one bot
  const [title, text] = DRAFTS[form.kind][form.lang](g); form.title = title; form.text = text; filled = title + text; }
function readForm() { for (const k of ['place', 'kind', 'game', 'lang', 'plan', 'title', 'text']) { const el = $('w-' + k); if (el) form[k] = el.value; } }
const options = (o, on, name = x => x) => Object.entries(o).map(([k, v]) => `<option value="${k}" ${k === on ? 'selected' : ''}>${esc(name(v))}</option>`).join('');
const rulesOf = pl => (pl.reddit ? `<a href="https://www.reddit.com/r/${pl.reddit}/about/rules" target="_blank" rel="noopener">Read its rules first</a>.` : '');
function writer() {
  const pl = PLACES[form.place];
  return `<section class="card" id="writer"><h2>${editing ? 'Change the post' : 'Write a post'}</h2>
    <div class="fields">
      <label>Where<select id="w-place">${options(PLACES, form.place, p => p.name)}</select></label>
      <label>What<select id="w-kind">${options(KINDS, form.kind)}</select></label>
      <label>Game<select id="w-game" ${form.kind === 'daily' ? 'disabled title="Today’s deal picks the game"' : ''}>${options(GAMES, form.game, g => g.meta.name)}</select></label>
      <label>Language<select id="w-lang">${options(LANGS, form.lang)}</select></label>
      <label>Post on (optional)<input type="date" id="w-plan" value="${esc(form.plan)}"></label>
    </div>
    <p class="muted" style="margin:10px 0 0">${esc(pl.tip)} ${rulesOf(pl)}</p>
    <label class="wide">Title<input id="w-title" maxlength="300" value="${esc(form.title)}"></label>
    <label class="wide">Text<textarea id="w-text" rows="11" maxlength="5000">${esc(form.text)}</textarea></label>
    <p class="muted" style="margin:8px 0">{link} turns into this post’s own link when you copy it. Fill in every ___ first.</p>
    <div class="row"><button class="pf-btn primary" type="button" data-do="save">${editing ? 'Save changes' : 'Save'}</button>
      <button class="pf-btn" type="button" data-do="redraft">Start the text again</button><button class="pf-btn" type="button" data-do="picture">Download a picture</button>${editing ? '<button class="pf-btn" type="button" data-do="cancel">Cancel</button>' : ''}</div></section>`;
}
/* ---------- the list ---------- */
const due = p => { const t = nextCheck(p, now); return t !== null && t <= now; };
/** A nudge not to flood: the same words on another page in the last three days. */
function tooSoon(p) {
  const same = posts.find(o => o.id !== p.id && o.posted && p.game && now - o.posted < 72 * H && o.game === p.game);
  return same ? `You posted this game in ${PLACES[same.place] ? PLACES[same.place].name : 'another place'} on ${day(same.posted)}. Wait a few days, and change the words.` : '';
}
function card(p) {
  const pl = PLACES[p.place] || PLACES.other, g = GAMES[p.game], holes = /___/.test(p.title + p.text), soon = p.posted ? '' : tooSoon(p);
  const status = p.posted ? `Posted ${day(p.posted)}` : p.plan ? (p.plan <= today() ? 'Planned for today or earlier' : `Planned for ${day(p.plan + 'T12:00')}`) : 'Draft';
  return `<article class="card post ${due(p) || (!p.posted && p.plan && p.plan <= today()) ? 'due' : ''}"><div class="row"><span class="tag">${esc(status)}</span><span class="tag">${esc(pl.name)}</span>${g ? `<span class="tag">${esc(g.meta.name)}</span>` : ''}<span class="tag">${esc(LANGS[p.lang] || '')}</span>${due(p) ? '<span class="tag warn">Check for replies</span>' : ''}</div>
    ${p.title || p.posted ? `<h3 style="margin-top:10px">${esc(p.title || p.text.split('\n')[0].replace('{link}', '').slice(0, 90))}</h3>` : ''}
    ${p.posted ? `<div class="nums"><span><b>${fmt(p.people)}</b> came</span><span><b>${fmt(p.seated)}</b> took a seat</span><span><b>${fmt(p.finished)}</b> finished a game</span></div>` : `<pre tabindex="0">${esc(textOf(p))}</pre>`}
    ${holes && !p.posted ? '<p class="err" style="margin:0 0 8px">Fill in the ___ before you post.</p>' : ''}${soon ? `<p class="muted" style="margin:0 0 8px">${esc(soon)}</p>` : ''}
    ${asking === p.id ? `<form class="row" data-posted="${p.id}"><input name="url" type="url" placeholder="https://… (the post’s address, optional)" aria-label="The post’s address" style="flex:1 1 240px;width:auto"><button class="pf-btn primary" type="submit">Mark as posted</button><button class="pf-btn" type="button" data-do="noask">Cancel</button></form>`
    : `<div class="row">${p.posted ? `${/^https:\/\//.test(p.url || '') ? `<a class="pf-btn" href="${esc(p.url)}" target="_blank" rel="noopener">Open the post</a>` : ''}<button class="pf-btn ${due(p) ? 'primary' : ''}" type="button" data-do="checked" data-id="${p.id}">Replies answered</button><button class="pf-btn" type="button" data-do="link" data-id="${p.id}">Copy link</button><button class="pf-btn" type="button" data-do="unpost" data-id="${p.id}">Not posted after all</button>`
      : `${p.title ? `<button class="pf-btn" type="button" data-do="title" data-id="${p.id}">Copy title</button>` : ''}<button class="pf-btn primary" type="button" data-do="text" data-id="${p.id}">Copy text</button>${pl.reddit ? `<a class="pf-btn" href="https://www.reddit.com/r/${pl.reddit}/submit" target="_blank" rel="noopener">Open ${esc(pl.name)}</a>` : ''}
        <button class="pf-btn" type="button" data-do="ask" data-id="${p.id}">I posted it</button><button class="pf-btn" type="button" data-do="edit" data-id="${p.id}">Change</button>`}
      <button class="pf-btn" type="button" data-do="delete" data-id="${p.id}">Delete</button></div>`}</article>`;
}
const tile = (k, v) => `<div class="card tile"><div class="k">${k}</div><div class="v">${v}</div></div>`;
function render() {
  const live = posts.filter(p => p.posted), sum = k => live.reduce((a, p) => a + p[k], 0), open = posts.filter(p => !p.posted).sort((a, b) => (a.plan || '9').localeCompare(b.plan || '9') || b.id - a.id);
  live.sort((a, b) => due(b) - due(a) || b.posted - a.posted);
  $('out').innerHTML = `<div class="list" style="gap:16px">
    <div class="grid">${tile('Posts out', fmt(live.length))}${tile('People they brought', fmt(sum('people')))}${tile('Took a seat', fmt(sum('seated')))}${tile('Finished a game', fmt(sum('finished')))}</div>
    ${saving ? '<p class="err" style="margin:0">The site is close to today’s free limit, so new visits aren’t being counted. Today’s numbers here are too low.</p>' : ''}
    ${writer()}
    <section><h2>To post (${open.length})</h2><div class="list">${open.map(card).join('') || '<p class="muted" style="margin:0">Nothing waiting. Save a post above and it shows up here, ready to copy.</p>'}</div></section>
    <section><h2>Posted (${live.length})</h2><div class="list">${live.map(card).join('') || '<p class="muted" style="margin:0">Nothing posted yet.</p>'}</div></section>
    <p class="muted" style="margin:0">Each post has its own link, and the numbers count browsers that opened it in the last 90 days. People who switched counting off aren’t in them. This page never posts for you: write as yourself, say you made the site, and don’t ask for votes.</p></div>`;
}
/* ---------- a picture to post with it ---------- */
async function picture() {
  readForm();
  const g = GAMES[form.game], t = gameIn(form.game, form.lang), W = 1200, HT = 630, c = document.createElement('canvas'); c.width = W; c.height = HT;
  const x = c.getContext('2d'), stops = [...g.art.matchAll(/(#[0-9A-Fa-f]{6})(?:\s+(\d+)%)?/g)], gr = x.createLinearGradient(0, 0, W, HT);
  stops.forEach((s, i) => gr.addColorStop(s[2] ? s[2] / 100 : i / Math.max(1, stops.length - 1), s[1])); x.fillStyle = gr; x.fillRect(0, 0, W, HT);
  if (ART[form.game]) {
    const el = new DOMParser().parseFromString(ART[form.game], 'text/html').querySelector('svg'); el.setAttribute('width', 1150); el.setAttribute('height', 500);
    const svg = new XMLSerializer().serializeToString(el); // strict enough for a picture, whatever the drawing's source looks like
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })), im = new Image();
    try { await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = url; }); x.drawImage(im, W - 1150, 0, 1150, 500); } catch { /* the colours alone */ }
    URL.revokeObjectURL(url);
  }
  const shade = x.createLinearGradient(0, 260, 0, HT); shade.addColorStop(0, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(0,0,0,.78)'); x.fillStyle = shade; x.fillRect(0, 0, W, HT);
  const font = '"Bricolage Grotesque","Hind Siliguri","Segoe UI",system-ui,sans-serif';
  x.fillStyle = '#fff'; x.font = `800 104px ${font}`; x.fillText(t.name, 60, 500, W - 120);
  x.font = `600 38px ${font}`; x.fillText(`${{ en: 'Free, in your browser', desi: 'Free, seedha browser mein', bn: 'ফ্রি, ব্রাউজারেই' }[form.lang]} · Open Seat Games`, 62, 566, W - 120);
  const a = document.createElement('a'); a.download = `${form.game}-${form.lang}.png`; a.href = c.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove();
  return c;
}
/* ---------- events ---------- */
document.addEventListener('change', e => {
  if (!/^w-(place|kind|game|lang)$/.test(e.target.id || '')) return;
  const was = form.place; readForm();
  if (e.target.id === 'w-place' && form.place !== was) form.kind = PLACES[form.place].kind;
  if (form.title + form.text === filled) draft(); // untouched so far: follow the choices; never overwrite what was typed
  render(); const el = $(e.target.id); if (el) el.focus();
});
document.addEventListener('submit', async e => {
  const id = e.target.dataset && e.target.dataset.posted; if (!id) return;
  e.preventDefault(); const url = e.target.url.value.trim(); keep();
  if (await change({ op: 'posted', id: +id, url }, 'Marked as posted. Read the replies in the first hours.')) { asking = 0; render(); }
});
const keep = () => { if ($('writer')) readForm(); };
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-do]'); if (!b) return;
  const id = +b.dataset.id, p = posts.find(x => x.id === id), d = b.dataset.do; keep();
  if (d === 'refresh') load();
  else if (d === 'signout') signOut();
  else if (d === 'redraft') { if (form.title + form.text === filled || !(form.title + form.text).trim() || confirm('Replace the text with a fresh draft?')) { draft(); render(); } }
  else if (d === 'picture') picture();
  else if (d === 'save') {
    if (!form.text.trim()) { toast('Write the post first.'); return; }
    b.disabled = true; const sent = { op: 'save', ...form, game: form.kind === 'daily' ? '' : form.game, id: editing || undefined }, r = await change(sent);
    if (r) { editing = 0; form = blank(); draft(); toast('Saved.'); render(); } else b.disabled = false;
  }
  else if (d === 'cancel') { editing = 0; form = blank(); draft(); render(); }
  else if (d === 'edit') { editing = id; form = { ...blank(), ...p, plan: p.plan || '' }; if (!p.game) form.game = dailyGame || 'dawnchalk'; const usual = (PLACES[p.place] || PLACES.other).kind; form.kind = p.game ? (usual === 'daily' ? 'feedback' : usual) : 'daily'; filled = ''; render(); $('writer').scrollIntoView({ behavior: 'smooth' }); $('w-text').focus({ preventScroll: true }); }
  else if (d === 'title') copy(p.title, 'Title copied.');
  else if (d === 'text') copy(textOf(p), 'Text copied, with its own link.');
  else if (d === 'link') copy(linkOf(p), 'Link copied.');
  else if (d === 'ask') { asking = id; render(); const f = document.querySelector(`[data-posted="${id}"] input`); if (f) f.focus(); }
  else if (d === 'noask') { asking = 0; render(); }
  else if (d === 'checked') change({ op: 'checked', id }, 'Good. We’ll remind you again later.');
  else if (d === 'unpost') change({ op: 'unpost', id }, 'Moved back to drafts.');
  else if (d === 'delete') { if (confirm(p.posted ? 'Delete it from this list? Its numbers go too. The post itself stays where it is.' : 'Delete this draft?')) change({ op: 'delete', id }, 'Deleted.'); }
});
form = blank(); draft();
if (KEY) load();
export { picture };
