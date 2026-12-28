// The admin's social page (server/src/social.js, web/admin/social/drafts.js): posts are saved as written, only safe
// addresses are kept, each post's link counts its own people, and every draft works for every game and language.
import { DatabaseSync } from 'node:sqlite';
import { POSTS_TABLE, TAG_RE, listPosts, changePost } from '../server/src/social.js';
import { PLACES, KINDS, LANGS, DRAFTS, timeIn, postLink, nextCheck } from '../web/admin/social/drafts.js';
import { META } from '../web/games/meta.js';
import { ART } from '../web/art.js';
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', what); };
const db = new DatabaseSync(':memory:');
db.exec(`${POSTS_TABLE} CREATE TABLE hits(ts INTEGER, did TEXT, page TEXT, ref TEXT, src TEXT); CREATE TABLE sessions(sid TEXT, did TEXT, start INTEGER, seated INTEGER); CREATE TABLE events(ts INTEGER, did TEXT, ev TEXT);`);
const q = (sql, ...a) => { const st = db.prepare(sql); return /^\s*(SELECT|WITH)/i.test(sql) ? st.all(...a) : (st.run(...a), []); };
const save = o => changePost(q, { op: 'save', place: 'webgames', game: 'dawnchalk', lang: 'en', title: 'T', text: 'one\ntwo <b> {link}', plan: '2027-01-02', ...o }, 1000);

const a = save({}), b = save({ title: 'Other' }); let [p2, p1] = listPosts(q).sort((x, y) => y.id - x.id);
check(a.ok && p1.text === 'one\ntwo <b> {link}' && p1.plan === '2027-01-02', 'a post is kept as written');
check(TAG_RE.test(p1.tag) && /^[a-z]{2,8}$/.test(p1.tag) && p1.tag !== p2.tag, 'every post gets its own link tag, one the visit counter takes');
check(save({ text: ' ' }).error && changePost(q, { op: 'checked', id: 99 }, 1).error && changePost(q, { op: 'nope', id: a.id }, 1).error, 'empty posts, unknown posts and unknown changes are refused');
check(changePost(q, { op: 'posted', id: a.id, url: 'javascript:alert(1)' }, 2000).error && !listPosts(q).find(x => x.id === a.id).posted, 'only an https address is kept');
check(changePost(q, { op: 'posted', id: a.id, url: 'https://example.com/x' }, 2000).ok, 'a post is marked as posted');
const hit = (did, src, ts) => q('INSERT INTO hits VALUES(?, ?, ?, ?, ?)', ts, did, '/', '', src);
hit('d1', p1.tag, 3000); hit('d1', p1.tag, 3500); hit('d2', p1.tag, 3000); hit('d3', p1.tag, 3000); hit('d4', p2.tag, 3000); hit('d5', 'wa', 3000);
q('INSERT INTO sessions VALUES(?, ?, ?, ?)', 's1', 'd1', 3100, 1); q('INSERT INTO sessions VALUES(?, ?, ?, ?)', 's2', 'd2', 3100, 0); q('INSERT INTO sessions VALUES(?, ?, ?, ?)', 's3', 'd3', 100, 1);
q('INSERT INTO events VALUES(?, ?, ?)', 3900, 'd1', 'finish'); q('INSERT INTO events VALUES(?, ?, ?)', 3900, 'd2', 'move');
p1 = listPosts(q).find(x => x.id === a.id); p2 = listPosts(q).find(x => x.id === b.id);
check(p1.people === 3 && p1.seated === 1 && p1.finished === 1 && p2.people === 1 && p2.seated === 0, 'each post counts its own people, and only what they did after it');
changePost(q, { op: 'delete', id: b.id }, 1); check(listPosts(q).length === 1, 'a post can be deleted');
const D = 86400e3, live = { posted: 0 + D, checked: D };
check(nextCheck({ posted: null }, D) === null && nextCheck(live, D + 1) === D + 3600e3 && nextCheck({ posted: D, checked: 4 * D }, 4 * D) === 5 * D && nextCheck(live, 40 * D) === null, 'reply reminders: hourly at first, then daily, then none');

let poor = [];
for (const [id, m] of Object.entries(META)) for (const lang of Object.keys(LANGS)) for (const kind of Object.keys(KINDS)) {
  const g = { name: 'NAME', blurb: 'BLURB', min: m.minPlayers, max: m.maxPlayers, time: timeIn(m.time, lang) }, [title, text] = DRAFTS[kind][lang](g), all = title + text;
  if (!text.includes('{link}') || !all.includes('NAME') || /undefined|NaN|\$\{/.test(all) || (kind !== 'friends' && !title) || title.length > 300) poor.push(`${id} ${lang} ${kind}`);
  if (lang === 'bn' && /min\b|\bto\b/.test(all)) poor.push(`${id} English left in Bangla ${kind}`);
}
check(!poor.length, `drafts for every game, language and kind ${poor.slice(0, 5)}`);
const maker = { en: /I made|I’m the developer|I’ve made/, desi: /[Mm]aine|[Mm]eri banayi/, bn: /আমিই বানি|আমার(ই)? বানানো|সাইট করেছি/ };
check(Object.values(DRAFTS).every(k => Object.entries(maker).every(([l, re]) => re.test(k[l]({ name: 'N', blurb: 'B', min: 2, max: 4, time: '5' }).join(' ')))), 'every draft says the writer made the site');
check(Object.values(PLACES).every(p => p.name && KINDS[p.kind]), 'every place has a name and a kind of post');
check(postLink('https://x/', 'dawnchalk', 'bn', 'xabcde') === 'https://x/bn/dawnchalk/?s=xabcde' && postLink('https://x/', 'dawnchalk', 'en', 'xabcde') === 'https://x/dawnchalk/?s=xabcde', 'links open the game in the post’s language');
check(Object.keys(META).every(id => /<svg [\s\S]*<\/svg>/.test(ART[id] || '')), `every game has a drawing for its picture ${Object.keys(META).filter(id => !ART[id])}`);
console.log(bad ? `${bad} failed` : 'social page fine'); process.exit(bad ? 1 : 0);
