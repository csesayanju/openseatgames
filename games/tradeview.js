// The trade panel for games where players trade live (rules in trade.js; see docs/MAP.md, "Trading between players").
// It draws two things as HTML and turns their taps into moves; the board decides where they go and sends the moves.
//   const desk = tradeDesk({ kinds: [{ id, name, icon }], words });   // words: see TRADE_WORDS
//   desk.composer({ have, rates, offersLeft, bankWhy, busy })        // pick what to give and what to get
//   desk.offerBox({ offer, you, name, token, have, busy })           // the offer on the table, for every seat
//   desk.tap(dataset)  →  null (not ours), { redraw: true } or { move: {...} } with k 'offer', 'bank', 'answer', 'deal', 'close'
// Things there is only one of (a deed) and sums of money: a kind with `one: true` is a tile to tap on or off, shown only
// when it can change hands (`have` on the giving side, `ask` on the wanting side); a kind with `money: true` is a row of
// steps (MONEY_STEPS). For these also pass composer/offerBox `ask` ({ id: count }: what the others could give) and `notes`
// ({ id: { html, text } }: whose it is), and to tradeDesk `same: true` when a counter-offer should start from the whole
// offer. Their words are ONE_WORDS. A game without such kinds is drawn exactly as before.
// Styles: put `<style>${TRADE_CSS}</style>` in the board. They use the board's colours (--panel, --ink, --muted, --line,
// --accent, --accent-ink, --good, --bad) under the class `.td`.
import { toAnswer, deals, covers, sizeOf, badOffer } from './trade.js?v=my0g8dt7';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Every word the panel says, in English. A look passes its own set with the same keys. */
export const TRADE_WORDS = {
  give: 'You give', get: 'You want', offer: 'Offer to everyone', bank: 'Trade with the bank', clear: 'Clear', cancel: 'Back',
  hint: 'Tap goods to add them to a side, then offer the trade to everyone or take it to the bank.',
  left: n => (n ? `${n} offer${n === 1 ? '' : 's'} left this turn.` : 'No offers left this turn.'),
  add: (side, name, n) => `${side}: add 1 ${name}, now ${n}`, less: (side, name, n) => `${side}: take away 1 ${name}, now ${n}`,
  rate: n => `bank ${n}:1`, list: xs => xs.join(', '), some: (n, name) => `${n} ${name}`, nothing: 'nothing yet',
  offerFrom: name => `${name} offers a trade`, yours: 'Your offer', between: 'A trade is on offer',
  youGet: 'You get', youGive: 'You give', theyGive: 'Gives', theyGet: 'Wants',
  yes: 'Accept', no: 'No thanks', counter: 'Counter', sendCounter: 'Send counter-offer', counterHint: 'Say what you would trade instead.',
  cant: 'You don’t have what they want.', waiting: 'thinking…', saidYes: 'agrees', saidNo: 'says no', saidCounter: 'would rather:',
  deal: name => `Trade with ${name}`, close: 'Call it off', nobody: 'Nobody wants this trade.', wait: 'Waiting for the others to answer.', cantPay: 'You don’t have the goods for this one.',
};

/** Words only games with single things or money need (see `one` and `money` above). */
export const ONE_WORDS = {
  step: (side, name, by, n) => `${side}: ${by > 0 ? 'add' : 'take away'} ${Math.abs(by)} ${name}, now ${n}`, pick: (side, name, note) => `${side}: ${name}${note ? `, ${note}` : ''}`,
  noneGive: 'You have nothing else to trade.', noneGet: 'Nobody else has anything to trade.',
};
export const MONEY_STEPS = [-10, -1, 1, 10];

export const TRADE_CSS = `
.td{display:flex;flex-direction:column;gap:10px}
.td p{margin:0}
.td-side{border:1px solid var(--line);border-radius:10px;padding:8px;background:var(--panel)}
.td-side h3{margin:0 0 6px;font-size:13px;font-weight:700;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
.td-side h3 span{font-weight:600;color:var(--muted)}
.td-grid{display:grid;grid-template-columns:repeat(var(--n,5),minmax(0,1fr));gap:6px}
.td-cell{display:flex;flex-direction:column;gap:4px;min-width:0}
.td button{font:inherit;color:inherit;cursor:pointer;border:1px solid var(--line);background:var(--panel);border-radius:10px;min-height:44px;min-width:44px;font-weight:700}
.td .td-add{width:100%;padding:5px 1px;display:flex;flex-direction:column;align-items:center;gap:1px;font-size:12px;line-height:1.2;overflow-wrap:anywhere}
.td .td-add .ico{font-size:26px}
.td .td-add b{font-size:15px;line-height:1.1}
.td .td-add.on{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}
.td .td-less{width:100%;font-size:20px;line-height:1}
.td .td-less:disabled{visibility:hidden}
.td button:disabled{opacity:.5;cursor:default}
.td-side.long h3{display:block;min-height:2.9em;line-height:1.35} .td-side.long h3 span{display:block}
.td-money{display:grid;grid-template-columns:repeat(2,minmax(44px,1fr)) minmax(64px,1.5fr) repeat(2,minmax(44px,1fr));gap:6px;align-items:center;max-width:360px}
.td-money .sum{display:flex;align-items:center;justify-content:center;gap:4px;font-weight:800;font-size:18px} .td-money .sum .ico{font-size:22px}
.td-ones{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:6px;margin-top:8px}
.td .td-one{display:flex;align-items:center;gap:6px;text-align:left;padding:5px 7px;font-size:13px;line-height:1.15;min-width:0;overflow-wrap:anywhere} .td-one .ico{font-size:22px} .td-one .nt{margin-left:auto;flex:none}
.td .td-one.on{border-color:var(--accent);box-shadow:inset 0 0 0 2px var(--accent)}
.td-row{display:flex;flex-wrap:wrap;gap:8px}
.td .td-go{flex:1 1 130px;padding:8px 12px;line-height:1.15}
.td .td-go.main:not(:disabled){background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}
.td-note{font-size:13px;color:var(--muted)}
.td-h{font-weight:700;font-size:16px}
.td-swap{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center}
.td-swap>span{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}
.td-swap small{font-size:12.5px;color:var(--muted);font-weight:700}
.td-b{display:inline-flex;align-items:center;gap:3px;font-weight:700;border:1px solid var(--line);border-radius:999px;padding:2px 9px 2px 5px;background:var(--panel);white-space:nowrap}
.td-b .ico{font-size:20px}
.td-who{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.td-who li{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;min-height:32px}
.td-who .st{color:var(--muted);font-size:13.5px}
.td-who .yes{color:var(--good);font-weight:700}
.td-who button{margin-left:auto;padding:6px 12px}
.td-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}`;

export function tradeDesk({ kinds, words = TRADE_WORDS, same = false }) {
  const D = { ...ONE_WORDS, ...words }, many = kinds.filter(k => !k.one && !k.money), special = many.length < kinds.length, byId = Object.fromEntries(kinds.map(k => [k.id, k]));
  let open = null, give = {}, get = {}, asked = {}, given = {}; // open: null, 'make' (your own offer or a bank trade) or 'counter'
  const clear = () => { give = {}; get = {}; };
  const plain = b => Object.fromEntries(Object.entries(b).filter(([, n]) => n));
  /** A bundle as chips with a picture each, and as words for a screen reader. */
  const chips = b => Object.keys(b).map(k => `<span class="td-b"><span aria-hidden="true">${byId[k].icon}</span><span aria-hidden="true">${byId[k].one ? esc(byId[k].name) : b[k]}</span><span class="td-vh">${esc(some(b[k], k))}</span></span>`).join('');
  const some = (n, k) => (byId[k].one ? byId[k].name : D.some(n, byId[k].name));
  const say = b => (sizeOf(b) ? D.list(Object.keys(b).filter(k => b[k]).map(k => some(b[k], k))) : D.nothing);

  /** A side with money and single things: steps for the sum, a tile for each thing that can change hands. */
  function ones(key, title, b, stock, notes) {
    const other = key === 'give' ? get : give;
    const money = kinds.filter(k => k.money).map(k => {
      const n = b[k.id] || 0, max = stock[k.id] || 0;
      const step = by => `<button type="button" class="td-step" data-t="${key}${by > 0 ? '+' : '-'}${k.id}*${Math.abs(by)}" aria-label="${esc(D.step(title, k.name, by, n))}" ${other[k.id] || (by > 0 ? n >= max : !n) ? 'disabled' : ''}>${by > 0 ? '+' : '−'}${Math.abs(by)}</button>`;
      return `<div class="td-money">${MONEY_STEPS.filter(x => x < 0).map(step).join('')}<span class="sum">${k.icon}${n}</span>${MONEY_STEPS.filter(x => x > 0).map(step).join('')}</div>`; }).join('');
    const tiles = kinds.filter(k => k.one && stock[k.id]).map(k => {
      const x = notes[k.id], on = !!b[k.id];
      return `<button type="button" class="td-one ${on ? 'on' : ''}" data-t="${key}^${k.id}" aria-pressed="${on}" aria-label="${esc(D.pick(title, k.name, x ? x.text : ''))}">${k.icon}<span>${esc(k.name)}</span>${x ? `<span class="nt">${x.html}</span>` : ''}</button>`; }).join('');
    return `<div class="td-side long" role="group" aria-label="${esc(title)}"><h3>${title} <span>${esc(say(b))}</span></h3>${money}${tiles ? `<div class="td-ones">${tiles}</div>` : `<p class="td-note">${key === 'give' ? D.noneGive : D.noneGet}</p>`}</div>`;
  }
  function side(key, title, b, have, rates, ask, notes) {
    if (special) return ones(key, title, b, key === 'give' ? have : ask, notes);
    return `<div class="td-side" role="group" aria-label="${esc(title)}"><h3>${title} <span>${esc(say(b))}</span></h3><div class="td-grid ${sizeOf(b) ? '' : 'none'}" style="--n:${kinds.length}">${kinds.map(k => {
      const n = b[k.id] || 0, max = key === 'give' ? have[k.id] || 0 : 99, other = (key === 'give' ? get : give)[k.id];
      return `<div class="td-cell"><button type="button" class="td-add ${n ? 'on' : ''}" data-t="${key}+${k.id}" aria-label="${esc(D.add(title, k.name, n))}" ${n >= max || other ? 'disabled' : ''}>${k.icon}<span>${esc(k.name)}</span><b>${key === 'give' ? `${n}/${max}` : n}</b>${rates && key === 'give' ? `<span class="td-note">${D.rate(rates[k.id])}</span>` : ''}</button>
        <button type="button" class="td-less" data-t="${key}-${k.id}" aria-label="${esc(D.less(title, k.name, n))}" ${n ? '' : 'disabled'}>−</button></div>`; }).join('')}</div></div>`;
  }
  /** Pick both sides. `bankWhy(give, get)`: why the bank won't take it (text) or null; leave it out when there is no bank. */
  function composer({ have, rates, offersLeft = 0, canOffer = true, bankWhy, busy, ask = {}, notes = {} }) {
    for (const k in give) give[k] = Math.min(give[k], have[k] || 0); // goods spent since they were picked
    if (special) for (const k in get) get[k] = Math.min(get[k], ask[k] || 0);
    const g = plain(give), w = plain(get), bad = !!badOffer(sizeOf(g) ? g : null, sizeOf(w) ? w : null), counter = open === 'counter';
    const why = !bad && bankWhy && !counter ? bankWhy(g, w) : null;
    return `<div class="td"><p class="td-note">${counter ? D.counterHint : D.hint}</p>${side('give', D.give, give, have, counter ? null : rates, ask, notes)}${side('get', D.get, get, have, null, ask, notes)}
      <div class="td-row">${counter ? `<button type="button" class="td-go main" data-t="sendcounter" ${bad || busy ? 'disabled' : ''}>${D.sendCounter}</button><button type="button" class="td-go" data-t="cancel">${D.cancel}</button>`
    : `${canOffer ? `<button type="button" class="td-go main" data-t="offer" ${bad || busy || !offersLeft ? 'disabled' : ''}>${D.offer}</button>` : ''}
        ${bankWhy ? `<button type="button" class="td-go ${canOffer ? '' : 'main'}" data-t="bank" ${bad || busy || why ? 'disabled' : ''}>${D.bank}</button>` : ''}<button type="button" class="td-go" data-t="clear" ${sizeOf(g) + sizeOf(w) ? '' : 'disabled'}>${D.clear}</button>`}</div>
      ${counter ? '' : `<p class="td-note" aria-live="polite">${why ? `${esc(why)} ` : ''}${canOffer ? D.left(offersLeft) : ''}</p>`}</div>`;
  }
  /** The offer on the table: buttons to answer it, or (for its owner) everyone's answers and whom to trade with. */
  function offerBox({ offer: o, you, name, token, have, busy, ask, notes, skip }) { // skip(seat): leave out a seat that was never asked
    if (!o) return '';
    const mine = you === o.from, mustAnswer = you >= 0 && o.answers[you] === null, off = busy ? 'disabled' : '', out = deals(o), left = toAnswer(o).length;
    if (mine && open) { open = null; clear(); }
    asked = o.get; given = o.give;
    if (!mustAnswer && open === 'counter') { open = null; clear(); }
    const swap = (a, x, b, y) => `<p class="td-swap"><span><small>${a}</small>${chips(x)}</span><span><small>${b}</small>${chips(y)}</span></p>`;
    const head = `<p class="td-h">${mine ? D.yours : you >= 0 ? esc(D.offerFrom(name(o.from))) : D.between}</p>`;
    const terms = mine ? swap(D.youGive, o.give, D.youGet, o.get) : mustAnswer ? swap(D.youGet, o.give, D.youGive, o.get) : swap(D.theyGive, o.give, D.theyGet, o.get);
    let act = '';
    if (mustAnswer && open === 'counter') act = composer({ have, busy, ask, notes });
    else if (mustAnswer) {
      const can = covers(have, o.get);
      act = `<div class="td-row"><button type="button" class="td-go main" data-t="yes" ${off || (can ? '' : 'disabled')}>${D.yes}</button><button type="button" class="td-go" data-t="no" ${off}>${D.no}</button><button type="button" class="td-go" data-t="counter" ${off}>${D.counter}</button></div>${can ? '' : `<p class="td-note">${D.cant}</p>`}`;
    }
    const rows = o.answers.map((a, i) => {
      if (i === o.from || (mustAnswer && i === you) || (skip && skip(i))) return '';
      const d = out.find(x => x.seat === i), st = a === null ? D.waiting : a === 'yes' ? D.saidYes : a === 'no' ? D.saidNo : D.saidCounter;
      const can = mine && d && covers(have, d.give);
      return `<li>${token(i)}<span>${esc(name(i))}</span> <span class="st ${a === 'yes' ? 'yes' : ''}">${st}</span>${d && d.counter ? swap(mine ? D.youGive : D.theyGive, d.give, mine ? D.youGet : D.theyGet, d.get) : ''}
        ${mine && d ? `<button type="button" class="td-go main" style="flex:none" data-t="deal:${i}" ${off || (can ? '' : 'disabled')}>${esc(D.deal(name(i)))}</button>${can ? '' : `<span class="td-note">${D.cantPay}</span>`}` : ''}</li>`;
    }).join('');
    return `<div class="td" role="group" aria-label="${esc(mine ? D.yours : D.offerFrom(name(o.from)))}">${head}${terms}${act}${rows ? `<ul class="td-who">${rows}</ul>` : ''}
      ${mine ? `<p class="td-note" aria-live="polite">${left ? D.wait : out.length ? '' : D.nobody}</p><div class="td-row"><button type="button" class="td-go" data-t="close" ${off}>${D.close}</button></div>` : ''}</div>`;
  }
  function tap(d) {
    const t = d && d.t; if (!t) return null;
    const one = /^(give|get)\^(.+)$/.exec(t), m = /^(give|get)([+-])([^*]+)(?:\*(\d+))?$/.exec(t);
    if (one) { const b = one[1] === 'give' ? give : get; b[one[2]] = b[one[2]] ? 0 : 1; return { redraw: true }; }
    if (m) { const b = m[1] === 'give' ? give : get; b[m[3]] = Math.max(0, (b[m[3]] || 0) + (m[2] === '+' ? 1 : -1) * (m[4] ? +m[4] : 1)); return { redraw: true }; }
    const g = plain(give), w = plain(get);
    if (t.startsWith('deal:')) return { move: { k: 'deal', q: +t.slice(5) } };
    switch (t) {
      case 'clear': clear(); return { redraw: true };
      case 'cancel': open = null; clear(); return { redraw: true };
      case 'counter': open = 'counter'; clear(); give = { ...asked }; if (same) get = { ...given }; return { redraw: true };
      case 'offer': return { move: { k: t, give: g, get: w } }; // the picks stay until the offer is on the table (it may be refused)
      case 'bank': clear(); return { move: { k: t, give: g, get: w } };
      case 'sendcounter': return { move: { k: 'answer', a: 'counter', give: g, get: w } };
      case 'yes': case 'no': return { move: { k: 'answer', a: t } };
      case 'close': return { move: { k: 'close' } };
    }
    return null;
  }
  return { composer, offerBox, tap, chips, say, get open() { return open; }, set open(x) { if (x !== open) { open = x; clear(); } }, pick(g, w) { give = { ...g }; get = { ...w }; } };
}
