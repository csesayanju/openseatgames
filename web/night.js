// Game night: one table for a whole evening. The server keeps the games to come and the running score (server/src/night.js);
// here are the words, the picker for the games (home page, waiting room, results) and the score as a table. The words of
// the big screen (tv.js) are here too, since the home page and the waiting room offer both.
import { GAMES, W, pageLook, bnOn, lookName, bare, langHTML, esc, $ } from './core.js?v=mycy11ya';

const WORDS = {
  '': {
    h: 'Game night', sub: 'Pick a few games for the evening. One link for everybody, and one score that runs all night.', plan: 'Plan a game night',
    howMany: 'How many of you?', tap: 'Tap the games in the order you want to play them.', time: (h, m) => `About ${[h && `${h} h`, m && `${m} min`].filter(Boolean).join(' ')} in all.`, open: 'Open the table',
    tonight: 'Tonight', gameOf: (a, b) => `Game ${a} of ${b}`, now: 'Now', score: "Tonight's score", rule: 'Every game gives 5, 3 and 2 points to the first three, and 1 to everybody else.', total: 'Total',
    next: g => `Next game: ${g}`, waitNext: g => `Next: ${g}. The host opens it.`, again: 'Play this one again', edit: "Change tonight's games", add: 'Add another game', done: 'Done', skip: g => `Skip to ${g}`,
    make: 'Make this a game night', stop: 'Not a game night after all', full: 'You are too many for the next game. Pick another one.',
    champ: n => `${n} wins the evening!`, share: n => `The evening goes to ${n}!`, and: ' and ', invite: (n, c) => `${n} invited you to a game night on Open Seat Games. Code: ${c}`,
    tv: 'Big screen', tvSub: 'Show the table on a TV or a laptop for the whole room. Your cards stay on your phones.', tvHow: c => `On the TV or laptop, open this site, press <b>Host on this screen</b>, then <b>Show a table that is already open</b>, and type <b>${c}</b>.`, tvHere: 'Open it on this device', tvGo: 'Show the table',
    join: 'Play from your phone', joinHow: 'Scan the code, or open the site and type these letters.', turn: n => `${n}'s turn`, all: 'Everybody is choosing', still: l => `Still choosing: ${l}`, news: 'Just now', wait: 'Waiting for the host to start', whole: 'Full screen', leave: 'Close the big screen',
    host: 'Host on this screen', hostSub: 'This TV or laptop runs the table. Everybody joins from their own phone with a link.', hostTap: 'Tap a game. Tap more to play them one after another.', shown: 'Show a table that is already open', hostPhone: 'Open this site on the TV or laptop and press <b>Host on this screen</b>. Then join from your phone.',
    tools: 'Host controls', starts: "You're in! The game starts from the big screen.", runs: 'The big screen runs this table.', seen: 'A big screen is showing this table.', give: 'Let the big screen run the game', nobody: 'Nobody has joined yet. Scan the code or send the link.',
  },
  desi: {
    h: 'Game night', sub: 'Aaj shaam ke liye kuch games chuno. Sabke liye ek hi link, aur poori shaam ka ek hi score.', plan: 'Game night plan karo',
    howMany: 'Kitne log khelenge?', tap: 'Jis order mein khelna hai, usi order mein games dabao.', time: (h, m) => `Kul mila ke lagbhag ${[h && `${h} ghante`, m && `${m} min`].filter(Boolean).join(' ')}.`, open: 'Table lagao',
    tonight: 'Aaj ki shaam', gameOf: (a, b) => `Game ${a}/${b}`, now: 'Abhi', score: 'Shaam ka score', rule: 'Har game mein pehle teen ko 5, 3 aur 2 points, baaki sabko 1.', total: 'Total',
    next: g => `Agla game: ${g}`, waitNext: g => `Ab ${g} ki baari. Host kholenge.`, again: 'Yahi ek baar aur', edit: 'Aaj ke games badlo', add: 'Ek game aur jodo', done: 'Ho gaya', skip: g => `Isse chhodo, seedha ${g}`,
    make: 'Isse game night bana do', stop: 'Game night rehne do', full: 'Agle game ke liye log zyada hain. Koi aur game chuno.',
    champ: n => `Aaj ki shaam ${n} ke naam!`, share: n => `Aaj ki shaam ${n} ke naam!`, and: ' aur ', invite: (n, c) => `${n} ne tumhe Open Seat Games pe game night mein bulaya hai. Code: ${c}`,
    tv: 'Badi screen', tvSub: 'Table ko TV ya laptop pe dikhao, sab saath mein dekhein. Patte apne-apne phone pe hi rahenge.', tvHow: c => `TV ya laptop pe yeh site kholo, <b>Isi screen se host karo</b> dabao, phir <b>Khula hua table dikhao</b>, aur <b>${c}</b> likho.`, tvHere: 'Isi pe kholo', tvGo: 'Table dikhao',
    join: 'Apne phone se khelo', joinHow: 'Code scan karo, ya site kholke yeh letters likho.', turn: n => `${n} ki baari`, all: 'Sab chun rahe hain', still: l => `Abhi chunna baaki: ${l}`, news: 'Abhi abhi', wait: 'Host ke shuru karne ka intezaar', whole: 'Full screen', leave: 'Badi screen band karo',
    host: 'Isi screen se host karo', hostSub: 'Table yahi TV ya laptop chalayega. Baaki sab link se apne phone pe judenge.', hostTap: 'Game dabao. Ek ke baad ek khelne hain toh aur bhi dabao.', shown: 'Khula hua table dikhao', hostPhone: 'TV ya laptop pe yeh site kholo aur <b>Isi screen se host karo</b> dabao. Phir apne phone se judo.',
    tools: 'Host ke controls', starts: 'Tum aa gaye! Game badi screen se shuru hoga.', runs: 'Yeh table badi screen chala rahi hai.', seen: 'Yeh table ek badi screen pe dikh raha hai.', give: 'Game badi screen ko chalane do', nobody: 'Abhi koi nahi aaya. Code scan karo ya link bhejo.',
  },
  bangla: {
    h: 'খেলার আসর', sub: 'আজ সন্ধের জন্য কয়েকটা খেলা বেছে নাও। সবার একটাই লিংক, আর পয়েন্ট জমবে গোটা আসর জুড়ে।', plan: 'আসর সাজাও',
    howMany: 'কজন মিলে খেলবে?', tap: 'যেটার পরে যেটা খেলবে, পরপর ছুঁয়ে যাও।', time: (h, m) => `সব মিলিয়ে ${[h && `${h} ঘণ্টা`, m && `${m} মিনিট`].filter(Boolean).join(' ')} মতো।`, open: 'টেবিল পাতো',
    tonight: 'আজকের আসর', gameOf: (a, b) => `খেলা ${a}/${b}`, now: 'এখন', score: 'আসরের পয়েন্ট', rule: 'প্রতিটা খেলায় প্রথম তিনজন পায় 5, 3 আর 2 পয়েন্ট, বাকিরা 1।', total: 'মোট',
    next: g => `এবার ${g}`, waitNext: g => `এরপর ${g}। হোস্ট খুললেই শুরু।`, again: 'এটাই আরেকবার', edit: 'আজকের খেলা বদলাও', add: 'আরও একটা খেলা', done: 'হয়ে গেছে', skip: g => `এটা থাক, ${g} হোক`,
    make: 'এই টেবিলেই আসর বসাও', stop: 'আসর আজ থাক', full: 'পরের খেলায় এতজন ধরবে না। অন্য একটা বেছে নাও।',
    champ: n => `আজকের আসর মাত করল ${n}!`, share: n => `আজকের আসর মাত করল ${n}!`, and: ' আর ', invite: (n, c) => `${n} তোমাকে Open Seat Games-এ খেলার আসরে ডাকছে। কোড: ${c}`,
    tv: 'বড় পর্দা', tvSub: 'টিভি বা ল্যাপটপে টেবিলটা খোলো, ঘরসুদ্ধ সবাই দেখবে। হাতের তাস থাকবে যার যার ফোনে।', tvHow: c => `টিভি বা ল্যাপটপে এই সাইট খুলে <b>এই পর্দা থেকেই চালাও</b> ছোঁও, তারপর <b>খোলা টেবিল দেখাও</b>, আর লেখো <b>${c}</b>।`, tvHere: 'এখানেই খোলো', tvGo: 'টেবিল দেখাও',
    join: 'নিজের ফোন থেকে খেলো', joinHow: 'কোডটা স্ক্যান করো, নয়তো সাইট খুলে এই অক্ষরগুলো লেখো।', turn: n => `${n}, তোমার দান`, all: 'সবাই বাছছে', still: l => `এখনও বাছছে: ${l}`, news: 'এইমাত্র', wait: 'হোস্ট শুরু করলেই খেলা', whole: 'পুরো পর্দা', leave: 'বড় পর্দা বন্ধ করো',
    host: 'এই পর্দা থেকেই চালাও', hostSub: 'টেবিল চালাবে এই টিভি বা ল্যাপটপ। বাকিরা লিংক খুলে যার যার ফোন থেকে খেলবে।', hostTap: 'একটা খেলা ছোঁও। পরপর কয়েকটা খেলতে চাইলে আরও ছোঁও।', shown: 'খোলা টেবিল দেখাও', hostPhone: 'টিভি বা ল্যাপটপে এই সাইট খুলে <b>এই পর্দা থেকেই চালাও</b> ছোঁও। তারপর ফোন থেকে যোগ দাও।',
    tools: 'হোস্টের বোতাম', starts: 'তুমি এসে গেছ! খেলা শুরু হবে বড় পর্দা থেকে।', runs: 'এই টেবিল চালাচ্ছে বড় পর্দা।', seen: 'একটা বড় পর্দায় এই টেবিল দেখা যাচ্ছে।', give: 'বড় পর্দাকেই খেলা চালাতে দাও', nobody: 'এখনও কেউ আসেনি। কোড স্ক্যান করো, নয়তো লিংক পাঠাও।',
  },
};
/** The words in the page's look (Bangla shown in English for a player who asked for that). */
export const nightWords = () => WORDS[pageLook === 'bangla' && !bnOn() ? '' : pageLook] || WORDS[''];
export const nightLooks = Object.keys(WORDS), nightKeys = l => Object.keys(WORDS[l]);
export const PLAN_MAX = 8;
const gname = (id, skin = pageLook) => bare(lookName(id, skin) || GAMES[id].meta.name);
const minutes = (id, n) => { const m = GAMES[id].meta, t = String((m.times && m.times[n]) || m.time).match(/\d+/g) || [30]; return t.reduce((a, b) => a + +b, 0) / t.length; };
/** How long these games take with n players, in the look's words, to the nearest quarter of an hour. */
export function timeLine(plan, n) {
  const q = Math.round(plan.reduce((a, id) => a + minutes(id, n), 0) / 15) * 15; return plan.length ? nightWords().time(Math.floor(q / 60), q % 60) : '';
}
/** The games as buttons: chosen ones carry their place in the evening; ones that don't fit n players are off. */
export function planChips(plan, n) {
  return `<div class="pf-planchips" role="group" aria-label="${nightWords().tap}">${Object.entries(GAMES).map(([id, g]) => {
    const k = plan.indexOf(id), fits = n >= g.meta.minPlayers && n <= g.meta.maxPlayers;
    return `<button type="button" class="pf-chip" data-plan="${id}" aria-pressed="${k >= 0}" ${fits || k >= 0 ? '' : 'disabled'}>${k >= 0 ? `<b class="n">${k + 1}</b>` : ''}<span>${langHTML(gname(id))}</span><small>${g.meta.minPlayers}–${g.meta.maxPlayers}</small></button>`;
  }).join('')}</div>`;
}
export const togglePlan = (plan, id) => (plan.includes(id) ? plan.filter(x => x !== id) : plan.length < PLAN_MAX ? [...plan, id] : plan);
/** Three games to begin with: short and easy ones that fit, a different kind each time. */
const LIGHT = ['tilewick', 'hopnight', 'nightfeast', 'emberdeep', 'kitefall', 'dawnchalk', 'glimpse', 'tidemark', 'railspan', 'farholm'];
const firstPlan = n => LIGHT.filter(id => GAMES[id] && n >= GAMES[id].meta.minPlayers && n <= GAMES[id].meta.maxPlayers).slice(0, 3);

function dialog(html, label) {
  const box = document.createElement('div'), back = document.activeElement;
  box.id = 'pf-ask'; box.className = 'pf-ask';
  box.innerHTML = `<form class="pf-ask-card pf-nightask" role="dialog" aria-modal="true" aria-labelledby="pf-ask-h"><h2 id="pf-ask-h">${label}</h2>${html}</form>`;
  const close = () => { box.remove(); document.removeEventListener('keydown', onKey); if (back && back.focus) back.focus(); };
  const onKey = e => {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    const f = [...box.querySelectorAll('button:not([disabled]),input,a[href]')], i = f.indexOf(document.activeElement);
    if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
  };
  document.addEventListener('keydown', onKey);
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-ask="cancel"]')) close(); });
  document.body.appendChild(box);
  return { box, close };
}
/** Plan a game night: how many people, which games. Calls done(plan). `tv`: this screen will host the table (one game is
 *  enough); shown() is for a table that is open already. */
export function askNight(done, tv = false, shown = null) {
  if ($('pf-ask')) return;
  const L = nightWords(); let n = 4, plan = tv ? [] : firstPlan(n), touched = tv;
  const body = () => `<p class="pf-note" style="margin:0">${tv ? L.hostSub : L.sub}</p>
    <div class="pf-botchips" role="group" aria-label="${L.howMany}"><span class="pf-note" style="width:100%;max-width:none">${L.howMany}</span>${[2, 3, 4, 5, 6].map(k => `<button type="button" class="pf-chip" data-n="${k}" aria-pressed="${k === n}">${k}</button>`).join('')}</div>
    <p class="pf-note" style="margin:0">${tv ? L.hostTap : L.tap}</p>${planChips(plan, n)}<p class="pf-nighttime" aria-live="polite">${timeLine(plan, n)}</p>`;
  const { box, close } = dialog(`<div class="pf-nightin">${body()}</div><div class="pf-row"><button class="pf-btn primary" type="submit" ${plan.length ? '' : 'disabled'}>${L.open}</button><button class="pf-btn" type="button" data-ask="cancel">${W.cancel}</button>${tv ? `<button class="pf-linkbtn" type="button" data-shown>${L.shown}</button>` : ''}</div>`, tv ? L.host : L.h);
  box.addEventListener('click', e => {
    if (e.target.closest('[data-shown]')) { close(); shown(); return; }
    const b = e.target.closest('[data-n],[data-plan]'); if (!b) return;
    if (b.dataset.n) {
      n = +b.dataset.n; plan = plan.filter(id => n >= GAMES[id].meta.minPlayers && n <= GAMES[id].meta.maxPlayers); if (!tv && (!touched || !plan.length)) plan = firstPlan(n);
    } else { touched = true; plan = togglePlan(plan, b.dataset.plan); }
    const top = box.querySelector('.pf-planchips').scrollTop, sel = b.dataset.n ? `[data-n="${b.dataset.n}"]` : `[data-plan="${b.dataset.plan}"]`;
    box.querySelector('.pf-nightin').innerHTML = body(); box.querySelector('.pf-planchips').scrollTop = top; box.querySelector(sel).focus({ preventScroll: true });
    box.querySelector('[type="submit"]').disabled = !plan.length;
  });
  box.querySelector('form').addEventListener('submit', e => { e.preventDefault(); if (plan.length) { close(); done(plan); } });
  setTimeout(() => box.querySelector('[data-n="4"]').focus(), 30);
}
/** The big screen: type a table's code (home page, on the TV), or be told how (at a table: `code` given). */
export function askTV(code, go) {
  if ($('pf-ask')) return;
  const L = nightWords();
  const { box, close } = dialog(`<p class="pf-note" style="margin:0">${L.tvSub}</p>${code ? `<p style="margin:0">${L.tvHow(esc(code))}</p>`
    : `<input class="pf-input code" id="pf-tvcode" maxlength="11" autocomplete="off" placeholder="${W.codePh}" aria-label="${W.codeAria}">`}
    <div class="pf-row">${code && innerWidth < 800 ? '' : `<button class="pf-btn primary" type="submit">${code ? L.tvHere : L.tvGo}</button>`}<button class="pf-btn" type="button" data-ask="cancel">${code ? L.done : W.cancel}</button></div>`, L.tv);
  box.querySelector('form').addEventListener('submit', e => { e.preventDefault(); if (code && innerWidth < 800) return; const c = (code || $('pf-tvcode').value).trim().toUpperCase(); if (go(c)) close(); });
  setTimeout(() => (box.querySelector('input') || box.querySelector('button')).focus(), 30);
}

/** Hosting from a phone's home page: a TV or laptop does it, so say how. */
export function tellHost() {
  if ($('pf-ask')) return;
  const L = nightWords(), { box } = dialog(`<p style="margin:0">${L.hostPhone}</p><div class="pf-row"><button class="pf-btn primary" type="button" data-ask="cancel">${L.done}</button></div>`, L.tv);
  setTimeout(() => box.querySelector('button').focus(), 30);
}

/** Who has won the evening (or leads it). */
export function champs(night) { return night.rows.filter(x => x.place === 1); }
export const champLine = night => { const L = nightWords(), c = champs(night).map(x => x.name); return c.length > 1 ? L.share(c.slice(0, -1).join(', ') + L.and + c[c.length - 1]) : c.length ? L.champ(c[0]) : ''; };
/** The running score: a row per person, a column per game played. */
export function scoreHTML(night, you, skin = pageLook) {
  if (!night.rows.length) return '';
  const L = nightWords();
  return `<div class="pf-sheet pf-nightscore" tabindex="0" role="region" aria-label="${L.score}"><table><caption>${L.score}</caption>
    <thead><tr><td></td>${night.done.map((g, i) => `<th scope="col" title="${esc(gname(g, skin))}"><span aria-hidden="true">${i + 1}</span><span class="pf-sr">${esc(gname(g, skin))}</span></th>`).join('')}<th scope="col">${L.total}</th></tr></thead>
    <tbody>${night.rows.map(x => `<tr class="${x.place === 1 ? 'top' : ''}"><th scope="row"><i>${x.place}</i> ${esc(x.name)}${x.seat >= 0 && x.seat === you ? ` <span class="pf-tag you">${W.you}</span>` : ''}</th>${x.got.map(p => (p === null ? '<td class="nil">·</td>' : `<td>${p}</td>`)).join('')}<td class="sum">${x.total}</td></tr>`).join('')}</tbody></table></div>
    <p class="pf-note">${L.rule}</p>`;
}
/** The evening's games in order: played, the one on the table, and the ones to come. */
export function listHTML(night, game, over, skin = pageLook) {
  const L = nightWords(), it = (id, cls, mark) => `<li class="${cls}"><i aria-hidden="true">${mark}</i><span>${langHTML(gname(id, skin))}</span>${cls === 'now' ? `<b>${L.now}</b>` : ''}</li>`;
  return `<ol class="pf-tonight">${night.done.map(g => it(g, 'done', '✓')).join('')}${over ? '' : it(game, 'now', '▶')}${night.plan.map((g, i) => it(g, '', night.done.length + (over ? 1 : 2) + i)).join('')}</ol>`;
}
export const gameNo = (night, over) => nightWords().gameOf(night.done.length + (over ? 0 : 1), night.done.length + (over ? 0 : 1) + night.plan.length);
export const nextName = (night, skin) => (night.plan.length ? gname(night.plan[0], skin) : '');
