// End-to-end protocol test against a running server (npx wrangler dev on :8787).
// Two human clients + one bot play a full game of Glasshouse; checks turn order,
// refusals, hidden information, reconnects and the open-tables list.
import * as G from '../web/games/glasshouse/engine.js';

const BASE = process.env.CT_BASE || 'http://127.0.0.1:8787';
const ORIGIN = 'http://localhost:8000';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(18)), b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
let failures = 0;
const check = (ok, what) => { if (!ok) { failures++; console.log('FAIL', what); } else console.log('ok  ', what); };

async function api(path, opts = {}) {
  const r = await fetch(BASE + path, { ...opts, headers: { 'Content-Type': 'application/json', Origin: ORIGIN } });
  return { status: r.status, body: await r.json().catch(() => null) };
}
function client(code, name, pid = rid(), did = '', extra = '') {
  const c = { name, pid, last: null, errors: [], waiters: [], reacts: [] };
  c.open = () => new Promise((res, rej) => {
    const ws = new WebSocket(`${BASE.replace('http', 'ws')}/api/rooms/${code}/ws?pid=${pid}&name=${encodeURIComponent(name)}${did ? `&did=${did}` : ''}${extra}`, { headers: { Origin: ORIGIN } });
    c.ws = ws;
    ws.onopen = () => res(c);
    ws.onerror = e => rej(e);
    ws.onmessage = ev => {
      const m = JSON.parse(ev.data);
      if (m.t === 'state') { c.last = m; c.waiters.splice(0).forEach(f => f()); }
      if (m.t === 'review') c.record = m;
      if (m.t === 'error') c.errors.push(m.msg);
      if (m.t === 'react') c.reacts.push(m);
      if (m.t === 'reported') c.reported = (c.reported || 0) + 1;
    };
  });
  c.send = o => c.ws.send(JSON.stringify(o));
  c.until = async (pred, ms = 8000) => { const t0 = Date.now(); while (!(c.last && pred(c.last))) { if (Date.now() - t0 > ms) throw new Error(`${name}: timed out`); await sleep(40); } return c.last; };
  return c;
}

const created = await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'glasshouse' }) });
check(created.status === 201 && /^[A-Z]{4}$/.test(created.body.code), 'create table returns a code');
const code = created.body.code;
check((await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'nope' }) })).status === 400, 'unknown game refused');
const bad = await fetch(BASE + '/api/rooms', { headers: { Origin: 'https://evil.example' } });
check(bad.status === 403, 'requests from other websites refused');

const alice = await client(code, 'Alice').open();
const bob = await client(code, 'Bob').open();
await alice.until(s => s.room.code === code);
alice.send({ t: 'sit' });
await alice.until(s => s.room.you === 0 && s.room.isHost);
check(true, 'first to sit becomes host');
let list = (await api('/api/rooms')).body.rooms;
check(list.some(r => r.code === code && r.seats === 1), 'table appears in open-tables list');
bob.send({ t: 'sit' });
await bob.until(s => s.room.you === 1);
bob.send({ t: 'start' });
await sleep(300);
check(alice.last.room.status === 'lobby', 'non-host cannot start');
alice.send({ t: 'addBot' });
await alice.until(s => s.room.seats.length === 3);
alice.send({ t: 'start' });
await bob.until(s => s.room.status === 'playing');
list = (await api('/api/rooms')).body.rooms;
check(!list.some(r => r.code === code), 'started table leaves the open list');
check(!('decks' in bob.last.view), 'deck order is never sent to players');

// out of turn
bob.send({ t: 'move', move: { k: 'take', els: ['sun', 'rain', 'soil'] } });
await sleep(250);
check(bob.errors.some(e => /isn't your turn/.test(e)), 'out-of-turn move refused');

// Alice takes a blind cutting: Bob must not see which card it is
alice.send({ t: 'move', move: { k: 'reserve', from: { type: 'deck', tier: 2 } } });
await bob.until(s => s.view.players[0].reserved.length === 1);
check(bob.last.view.players[0].reserved[0].hidden === true, 'opponent sees a blind cutting face down');
await alice.until(s => s.view.players[0].reserved.length === 1);
check(!!alice.last.view.players[0].reserved[0].id, 'owner sees their own blind cutting');

// reconnect: Bob drops and comes back with the same id
const bobPid = bob.pid;
bob.ws.close();
await alice.until(s => s.room.seats[1].connected === false);
check(true, 'others see a dropped player as disconnected');
const bob2 = await client(code, 'Bob', bobPid).open();
await bob2.until(s => s.room.you === 1);
check(true, 'reconnecting player gets their seat back');

// play to the end: each human plays bot-quality moves through the protocol
const players = [alice, bob2];
let moves = 0;
const t0 = Date.now();
while (Date.now() - t0 < 180000) {
  const s = alice.last;
  if (s.room.status === 'over') break;
  const v = s.view, a = v.turn;
  const me = players[a];
  if (me && !s.room.seats[a].bot) {
    const st = me.last.view;
    // botMove needs decks only for nothing; give it the view
    const mv = G.botMove({ ...st, decks: [[], [], []] }, a);
    const before = me.last.view.log.length + ':' + me.last.view.turn + ':' + me.last.view.phase + ':' + JSON.stringify(me.last.view.players[a].tokens);
    me.send({ t: 'move', move: mv.k === 'take' && !mv.els.length ? { k: 'take', els: G.EL.filter(e => st.bank[e] > 0).slice(0, 1) } : mv });
    moves++;
    await me.until(x => (x.view.log.length + ':' + x.view.turn + ':' + x.view.phase + ':' + JSON.stringify(x.view.players[a].tokens)) !== before || x.room.status === 'over', 8000).catch(() => {});
  } else {
    await sleep(100);
  }
}
check(alice.last.room.status === 'over', `game finished (${moves} human moves, ${alice.last.view.round} rounds)`);
check(Array.isArray(alice.last.ranking) && alice.last.ranking.length === 3, 'final ranking sent');
await bob2.until(s => s.room.status === 'over');
check(true, 'every player sees the game end');

// the game review: the record is kept back until the game is over, and replays to the very same result
{
  const { replay } = await import('../web/analyse.js'); check(alice.last.room.review === 'yes' && !('rec' in alice.last.room), 'a finished game can be reviewed');
  alice.send({ t: 'review' }); for (let i = 0; i < 50 && !alice.record; i++) await sleep(100);
  const m = alice.record, st = replay(G, { first: m.first, moves: m.moves }), end = st[st.length - 1];
  check(m.game === 'glasshouse' && G.isOver(end) && JSON.stringify(G.ranking(end)) === JSON.stringify(alice.last.ranking), `its record (${m.moves.length} moves) replays to the same result`);
}

bob2.send({ t: 'rematch' });
await alice.until(s => s.room.status === 'playing' && s.view.round === 1);
check(true, 'any seated player can call a rematch for everyone');
{ const k = bob2.errors.length; bob2.send({ t: 'review' }); await sleep(300); check(bob2.errors.length === k + 1 && !bob2.last.room.review, 'nobody can ask for the record while the game is on'); }

alice.send({ t: 'close' });
await sleep(400);
const ghost = client(code, 'Late');
await ghost.open().catch(() => {});
await sleep(400);
check(!ghost.last, 'closed table can no longer be joined');
for (const c of [alice, bob2, ghost]) { try { c.ws.close(); } catch {} }

// Desi Tadka: a per-table look. Only games that list it accept it; only the host can change it, in the lobby.
const sk = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'kitefall', skin: 'desi' }) })).body.code;
const host = client(sk, 'Host'); await host.open(); host.send({ t: 'sit' });
await host.until(s => s.room.isHost);
check(host.last.room.skin === 'desi', 'table created with the Desi Tadka look');
const guest = client(sk, 'Guest'); await guest.open(); guest.send({ t: 'sit' });
await guest.until(s => s.room.you === 1);
guest.send({ t: 'skin', skin: '' }); await sleep(300);
check(host.last.room.skin === 'desi', 'only the host can change the look');
host.send({ t: 'skin', skin: 'bogus' }); await host.until(s => s.room.skin === '');
check(true, 'unknown looks fall back to classic');
host.send({ t: 'skin', skin: 'desi' }); await guest.until(s => s.room.skin === 'desi');
check(true, 'everyone at the table sees the new look');
const gh = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'kitefall', skin: 'martian' }) })).body.code;
const g1 = client(gh, 'Gh'); await g1.open(); await g1.until(s => s.room.code === gh);
check(g1.last.room.skin === '', 'an unknown look falls back to classic');
const gb = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'glasshouse', skin: 'bangla' }) })).body.code;
const g2 = client(gb, 'Gb'); await g2.open(); await g2.until(s => s.room.code === gb);
check(g2.last.room.skin === 'bangla', 'Glasshouse takes the Bangla look');
for (const game of ['kitefall', 'emberdeep', 'steamreach', 'ironvale', 'nightfeast', 'loomhall', 'footlight', 'dawnchalk', 'floodward', 'glimpse', 'hopnight',
  'shoalhold',
  'masterhall',
  'farholm',
  'railspan',
  'tilewick',
  'marchmoor',
  'deedham',
  'pollbury']) {
  const c = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game, skin: 'bangla' }) })).body.code;
  const w = client(c, 'Bn'); await w.open(); await w.until(s => s.room.code === c);
  check(w.last.room.skin === 'bangla', `${game} takes the Bangla look`); try { w.ws.close(); } catch {}
}
const bt = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'tidemark', skin: 'bangla' }) })).body.code;
const b1 = client(bt, 'Bt'); await b1.open(); await b1.until(s => s.room.code === bt);
check(b1.last.room.skin === 'bangla', 'Tidemark takes the Bangla look');
b1.send({ t: 'sit' }); await b1.until(s => s.room.isHost); b1.send({ t: 'skin', skin: 'desi' }); await b1.until(s => s.room.skin === 'desi');
check(true, 'Tidemark also takes the Desi look');
// bots are named for the look, and renamed when it changes
const dk = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'kitefall', skin: 'desi' }) })).body.code;
const d1 = client(dk, 'Dk'); await d1.open(); d1.send({ t: 'sit' }); await d1.until(s => s.room.isHost);
d1.send({ t: 'addBot' }); await d1.until(s => s.room.seats.length === 2);
check(d1.last.room.seats[1].name === 'Robo Raja', 'a Desi table gets Desi robot names');
d1.send({ t: 'skin', skin: '' }); await d1.until(s => s.room.skin === '');
check(d1.last.room.seats[1].name === 'Bolt', 'bots are renamed when the look changes');
d1.send({ t: 'close' }); try { d1.ws.close(); } catch {}
b1.send({ t: 'skin', skin: 'bangla' }); await b1.until(s => s.room.skin === 'bangla');
b1.send({ t: 'addBot' }); await b1.until(s => s.room.seats.length === 2);
check(b1.last.room.seats[1].name === 'যন্ত্রদাদা', 'a Bangla table gets Bengali robot names');
b1.send({ t: 'close' }); try { b1.ws.close(); } catch {}
host.send({ t: 'close' }); g1.send({ t: 'sit' }); await sleep(200); g1.send({ t: 'close' });
for (const c of [host, guest, g1]) { try { c.ws.close(); } catch {} }
// Same friends, another game: back to the lobby with the seats kept
const sw = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'tidemark', skin: 'bangla' }) })).body.code;
const s1 = await client(sw, 'Sam').open(); s1.send({ t: 'sit' }); await s1.until(s => s.room.isHost);
s1.send({ t: 'addBot' }); await s1.until(s => s.room.seats.length === 2);
s1.send({ t: 'switch', game: 'nightfeast' });
await s1.until(s => s.room.game === 'nightfeast');
check(s1.last.room.seats.length === 2 && s1.last.room.status === 'lobby' && s1.last.room.skin === 'bangla', 'switching games keeps the seats and the look');
s1.send({ t: 'switch', game: 'nope' }); await sleep(300);
check(s1.last.room.game === 'nightfeast', 'an unknown game is refused');
s1.send({ t: 'react', e: 2 }); s1.send({ t: 'react', e: 9 }); s1.send({ t: 'react', e: 1 }); await sleep(400);
check(s1.reacts.length === 1 && s1.reacts[0].e === 2 && s1.reacts[0].seat === 0, 'a reaction reaches the table; bad or too-quick ones are dropped');
s1.send({ t: 'close' }); await sleep(200);
// Move timer, stand-in bots and the last move (the local test server runs timers at 50 ms per "second"
// and gives a dropped player 2 s)
{
  const code2 = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'tidemark' }) })).body.code;
  const tim = await client(code2, 'Tim').open(); tim.send({ t: 'sit' }); await tim.until(s => s.room.isHost);
  tim.send({ t: 'timer', sec: 45 }); await sleep(200);
  check((tim.last.room.timer || 0) === 0, 'an odd timer value is refused');
  tim.send({ t: 'timer', sec: 30 }); await tim.until(s => s.room.timer === 30);
  tim.send({ t: 'addBot' }); await tim.until(s => s.room.seats.length === 2);
  tim.send({ t: 'start' });
  await tim.until(s => s.room.status === 'playing' && s.room.actor === 0, 8000);
  check(tim.last.room.due > tim.last.room.now, 'your move shows a deadline');
  const n0 = tim.last.room.last ? tim.last.room.last.n : 0;
  await tim.until(s => s.room.last && s.room.last.n > n0 && s.room.last.seat === 0, 6000);
  check(tim.last.room.last.auto === true && !tim.last.room.seats[0].away, 'when time runs out a bot makes that one move, and you keep your seat');
  tim.send({ t: 'close' }); try { tim.ws.close(); } catch {}

  const code3 = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'tidemark' }) })).body.code;
  const ann = await client(code3, 'Ann').open(); ann.send({ t: 'sit' }); await ann.until(s => s.room.isHost);
  const benPid = rid(); let ben = await client(code3, 'Ben', benPid).open(); ben.send({ t: 'sit' }); await ann.until(s => s.room.seats.length === 2);
  ann.send({ t: 'start' }); await ann.until(s => s.room.status === 'playing');
  check(!ann.last.room.due, 'no timer: no deadline while everyone is here');
  if (ann.last.room.actor === 0) { // Ann moves first: make one move so it is Ben's turn
    ann.send({ t: 'move', move: { k: 'work' } });
    await ann.until(s => s.room.actor === 1);
    check(ann.last.room.last && ann.last.room.last.seat === 0 && !ann.last.room.last.auto, 'the last move names who made it');
  }
  ben.ws.close();
  await ann.until(s => s.room.last && s.room.last.seat === 1 && s.room.last.auto, 8000);
  check(ann.last.room.seats[1].away, 'a bot stands in for a player who dropped out');
  ben = await client(code3, 'Ben', benPid).open();
  await ann.until(s => !s.room.seats[1].away, 4000);
  check(true, 'the player gets their seat back when they return');
  ann.send({ t: 'close' }); for (const c of [ann, ben]) { try { c.ws.close(); } catch {} }
}
// Quick game and "confirm each move"
{
  const code4 = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'glasshouse', quick: true }) })).body.code;
  const qa = await client(code4, 'Quinn').open(); qa.send({ t: 'sit' }); await qa.until(s => s.room.isHost);
  check(qa.last.room.quick === true, 'a table can be created as a quick game');
  qa.send({ t: 'quick', on: false }); await qa.until(s => s.room.quick === false);
  qa.send({ t: 'quick', on: true }); await qa.until(s => s.room.quick === true);
  qa.send({ t: 'addBot' }); await qa.until(s => s.room.seats.length === 2);
  qa.send({ t: 'start' }); await qa.until(s => s.room.status === 'playing' && s.room.actor === 0, 8000);
  check(qa.last.view.win === 8 && qa.last.view.players[0].tokens.sun === 1, 'a quick Glasshouse plays to 8 bloom with a head start');
  const before = JSON.stringify(qa.last.view.players[0].tokens);
  let pv = null; const onMsg = qa.ws.onmessage; qa.ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.t === 'preview') pv = m; onMsg(ev); };
  qa.send({ t: 'preview', move: { k: 'take', els: ['sun', 'rain', 'soil'] } }); await sleep(400);
  check(pv && /sun|rain|soil/i.test(pv.text) && JSON.stringify(qa.last.view.players[0].tokens) === before, 'a move preview describes the move without playing it');
  qa.errors.length = 0; qa.send({ t: 'preview', move: { k: 'take', els: ['sun', 'sun', 'sun'] } }); await sleep(400);
  check(qa.errors.length === 1, 'a preview of an illegal move gets the reason');
  qa.send({ t: 'close' }); try { qa.ws.close(); } catch {}
}
// Funnel and link sources: a visit by a WhatsApp link, a table made, a first move and a finished game all
// reach the admin report (the local test server's admin key is a throwaway value, not the real one)
{
  const did = rid().slice(0, 24), post = (p, b) => api(p, { method: 'POST', body: JSON.stringify(b) });
  check((await post('/api/hit', { did, page: '/', src: 'wa' })).status === 200, 'a visit carries the link tag');
  check((await post('/api/ev', { did, ev: 'create', game: 'emberdeep', kind: 'bots' })).status === 200, 'the website can count a table made');
  check((await post('/api/ev', { did, ev: 'finish', game: 'emberdeep' })).status === 202, 'the website cannot claim a finished game');
  const code5 = (await post('/api/rooms', { game: 'emberdeep' })).body.code;
  const fu = await client(code5, 'Funnel', rid(), did).open(); fu.send({ t: 'sit' }); await fu.until(s => s.room.isHost);
  fu.send({ t: 'addBot' }); await fu.until(s => s.room.seats.length === 2);
  fu.send({ t: 'start' }); await fu.until(s => s.room.status === 'playing');
  const t0 = Date.now(); let digs = 0;
  while (fu.last.room.status !== 'over' && Date.now() - t0 < 30000) { // dig once, then haul, until someone wins
    if (fu.last.room.actor === 0) { const n = fu.last.room.last ? fu.last.room.last.n : 0; fu.send({ t: 'move', move: { k: digs++ % 2 ? 'haul' : 'dig' } }); await fu.until(s => s.status !== 'x' && (!s.room.last || s.room.last.n > n || s.room.status === 'over'), 4000).catch(() => {}); }
    await sleep(30);
  }
  check(fu.last.room.status === 'over', 'the funnel test game finished');
  await sleep(300);
  const rep = await fetch(BASE + '/api/admin/stats', { headers: { Origin: ORIGIN, Authorization: 'Bearer local-test-only' } }).then(r => r.json());
  const step = k => (rep.funnel30 || []).find(x => x.k === k);
  check(step('Made a move') && step('Made a move').n >= 1 && step('Finished a game') && step('Finished a game').n >= 1, 'the funnel counts first moves and finished games');
  check((rep.arrivals || []).some(x => x.k === 'wa') && (rep.created || []).some(x => x.k === 'bots'), 'the report shows link sources and tables made');
  check((rep.bySource || []).some(x => x.k === 'wa' && x.finished >= 1), 'a device that came by WhatsApp and finished a game is counted under WhatsApp');
  try { fu.ws.close(); } catch {}
}
// Weekly challenge: this week's game, the same deal on every weekly table, and its house rules
{
  const wk = (await api('/api/weekly')).body;
  check(wk && /^w\d+$/.test(wk.week) && wk.ends > wk.now && Array.isArray(wk.top), 'the weekly challenge says its game, end and board');
  const open = async name => {
    const code = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ weekly: true, game: 'fogbound' }) })).body.code;
    const c = await client(code, name).open(); c.send({ t: 'sit' }); await c.until(s => s.room.isHost);
    const on = c.ws.onmessage; c.ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.t === 'state' && m.room.status === 'playing' && !c.firstView) c.firstView = JSON.stringify(m.view); on(ev); };
    return c;
  };
  const w1 = await open('Wren'), w2 = await open('Wade');
  check(w1.last.room.game === wk.game && w1.last.room.weekly && w1.last.room.weekly.week === wk.week, "a weekly table plays this week's game, whatever was asked for");
  w1.send({ t: 'start' }); await sleep(300);
  check(w1.last.room.status === 'lobby', 'a weekly game needs its bot');
  for (const c of [w1, w2]) { c.send({ t: 'hints', on: true }); c.send({ t: 'addBot' }); c.send({ t: 'addBot' }); }
  await w1.until(s => s.room.seats.length === 2); await sleep(300);
  check(w1.last.room.seats.length === 2 && !w1.last.room.hints, 'one bot only, and no suggested moves');
  const peer = await client(w1.last.room.code, 'Pat').open(); peer.errors.length = 0; peer.send({ t: 'sit' }); await sleep(300);
  check(peer.errors.length === 1 && w1.last.room.seats.length === 2, 'nobody else can sit at a weekly table');
  w1.send({ t: 'start' }); w2.send({ t: 'start' });
  await w1.until(s => s.room.status === 'playing'); await w2.until(s => s.room.status === 'playing');
  check(w1.firstView && w1.firstView === w2.firstView, 'two weekly tables get the same deal (their first views match exactly)');
  for (const c of [w1, w2, peer]) { try { c.send({ t: 'close' }); c.ws.close(); } catch {} }
  // play one weekly game to the end (the test server's weekly game is Emberdeep): the score lands on the board
  if (wk.game === 'emberdeep') {
    const wp = await open('Winnie'); wp.send({ t: 'addBot' }); await wp.until(s => s.room.seats.length === 2);
    wp.send({ t: 'start' }); await wp.until(s => s.room.status === 'playing');
    const t0 = Date.now(); let k = 0;
    while (wp.last.room.status !== 'over' && Date.now() - t0 < 30000) {
      if (wp.last.room.actor === 0) { const n = wp.last.room.last ? wp.last.room.last.n : 0; wp.send({ t: 'move', move: { k: k++ % 2 ? 'haul' : 'dig' } }); await wp.until(s => !s.room.last || s.room.last.n > n || s.room.status === 'over', 4000).catch(() => {}); }
      await sleep(30);
    }
    const res = wp.last.room.weekly && wp.last.room.weekly.res;
    check(res && res.rank >= 1 && res.total >= 1 && res.best >= res.score, `a finished weekly game goes on the board (scored ${res && res.score}, #${res && res.rank} of ${res && res.total})`);
    check(wp.last.room.review === 'shared', 'a weekly game keeps its deal to itself: no review');
    const board = (await api('/api/weekly')).body;
    check(board.top.some(x => x.name === 'Winnie' && x.score === res.best), 'the board lists the player and their best');
    try { wp.send({ t: 'close' }); wp.ws.close(); } catch {}
  }
}
// Today's deal: the daily game rides on the weekly reply, has its own seeded deal and its own board
{
  const wk = (await api('/api/weekly')).body, d = wk && wk.daily;
  check(d && /^d\d{4}-\d\d-\d\d$/.test(d.day) && d.ends > wk.now && d.ends - wk.now <= 86400e3 && Array.isArray(d.top) && typeof d.total === 'number', "the weekly reply carries today's deal: its day, game, end and board");
  check(d && new Date(d.ends).getUTCHours() === 18 && new Date(d.ends).getUTCMinutes() === 30, 'the day ends at 18:30 UTC (midnight in India)');
  const open = async name => {
    const code = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ daily: true, game: 'fogbound' }) })).body.code;
    const c = await client(code, name).open(); c.send({ t: 'sit' }); await c.until(s => s.room.isHost);
    const on = c.ws.onmessage; c.ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.t === 'state' && m.room.status === 'playing' && !c.firstView) c.firstView = JSON.stringify(m.view); on(ev); };
    return c;
  };
  const d1 = await open('Dina'), d2 = await open('Dev');
  const room = d1.last.room;
  check(room.game === d.game && room.weekly && room.weekly.week === d.day && !room.listed && !room.hints && room.level === 'hard' && room.quick === !!d.quick, "a daily table plays today's game against a Hard bot, unlisted, no suggested moves, quick when the game has it");
  for (const c of [d1, d2]) { c.send({ t: 'hints', on: true }); c.send({ t: 'addBot' }); c.send({ t: 'addBot' }); }
  await d1.until(s => s.room.seats.length === 2); await sleep(300);
  check(d1.last.room.seats.length === 2 && !d1.last.room.hints, 'one bot only on a daily table');
  const peer = await client(room.code, 'Pia').open(); peer.errors.length = 0; peer.send({ t: 'sit' }); await sleep(300);
  check(peer.errors.length === 1 && /Today/.test(peer.errors[0]) && d1.last.room.seats.length === 2, 'nobody else can sit at a daily table');
  d1.send({ t: 'start' }); d2.send({ t: 'start' });
  await d1.until(s => s.room.status === 'playing'); await d2.until(s => s.room.status === 'playing');
  check(d1.firstView && d1.firstView === d2.firstView, "two daily tables get the same deal");
  for (const c of [d1, d2, peer]) { try { c.send({ t: 'close' }); c.ws.close(); } catch {} }
  if (d.game === 'emberdeep') { // the test server's daily game: play it to the end, the score lands on today's board
    const dp = await open('Daisy'); dp.send({ t: 'addBot' }); await dp.until(s => s.room.seats.length === 2);
    dp.send({ t: 'start' }); await dp.until(s => s.room.status === 'playing');
    const t0 = Date.now(); let k = 0;
    while (dp.last.room.status !== 'over' && Date.now() - t0 < 30000) {
      if (dp.last.room.actor === 0) { const n = dp.last.room.last ? dp.last.room.last.n : 0; dp.send({ t: 'move', move: { k: k++ % 2 ? 'haul' : 'dig' } }); await dp.until(s => !s.room.last || s.room.last.n > n || s.room.status === 'over', 4000).catch(() => {}); }
      await sleep(30);
    }
    const res = dp.last.room.weekly && dp.last.room.weekly.res;
    check(res && res.rank >= 1 && res.best >= res.score, `a finished daily game goes on today's board (scored ${res && res.score}, #${res && res.rank} of ${res && res.total})`);
    const after = (await api('/api/weekly')).body;
    check(after.daily.top.some(x => x.name === 'Daisy' && x.score === res.best) && !after.top.some(x => x.name === 'Daisy'), "today's board lists the player, and the weekly board does not");
    try { dp.send({ t: 'close' }); dp.ws.close(); } catch {}
  } else console.log('note: this server\'s daily game is not Emberdeep (start it with DAILY_TEST_GAME:emberdeep to play one through)');
}
// Names, reports, problems and health
{
  const admin = (p, o = {}) => fetch(BASE + p, { ...o, headers: { Origin: ORIGIN, Authorization: 'Bearer local-test-only', 'Content-Type': 'application/json' } }).then(r => r.json());
  const code7 = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'tidemark', listed: false }) })).body.code;
  const rude = await client(code7, 'Chutiya123').open(); rude.send({ t: 'sit' }); await rude.until(s => s.room.seats.length === 1);
  check(rude.last.room.seats[0].name === 'Player', 'an abusive name is replaced at the table');
  try { rude.send({ t: 'close' }); rude.ws.close(); } catch {}
  const deep = (await fetch(BASE + '/api/health?deep=1').then(r => r.json()));
  check(deep.ok && deep.lobby && deep.stats, 'the deep health check asks the open-tables list and the stats store');
  check((await api('/api/err', { method: 'POST', body: JSON.stringify({ kind: 'error', msg: 'test crash @ /room.js:1' }) })).status === 200, 'the website can report a crash');
  const rep = await admin('/api/admin/stats');
  check((rep.problems || []).some(x => x.src === 'browser' && /test crash/.test(x.msg)), 'crashes show on the admin page');
  const board = await admin('/api/admin/weekly'), row = (board.rows || []).find(x => x.name === 'Winnie' && !x.reports); // one nobody has reported (an admin's Show sticks)
  if (row) {
    for (const k of [1, 2, 3]) await api('/api/report', { method: 'POST', body: JSON.stringify({ week: board.week, id: row.id, did: 'reporter' + k + 'abcdefghijkl' }) });
    let top = (await api('/api/weekly')).body.top;
    check(top.some(x => x.id === row.id && x.name === 'Player') || !top.some(x => x.id === row.id), 'three reports hide a name on the weekly board');
    await admin('/api/admin/weekly/hide', { method: 'POST', body: JSON.stringify({ week: board.week, id: row.id, hide: false }) });
    top = (await api('/api/weekly')).body.top;
    check(!top.some(x => x.id === row.id) || top.some(x => x.id === row.id && x.name === 'Winnie'), 'the admin can show it again');
  }
  const drow = board.daily && (board.daily.rows || []).find(x => x.name === 'Daisy' && !x.reports);
  check(board.daily && /^d\d{4}-/.test(board.daily.week) && Array.isArray(board.daily.rows), "the admin board also has today's daily board");
  if (drow) {
    for (const k of [1, 2, 3]) await api('/api/report', { method: 'POST', body: JSON.stringify({ week: board.daily.week, id: drow.id, did: 'dreporter' + k + 'abcdefghijk' }) });
    let top = (await api('/api/weekly')).body.daily.top;
    check(top.some(x => x.id === drow.id && x.name === 'Player'), "three reports hide a name on today's board");
    await admin('/api/admin/weekly/hide', { method: 'POST', body: JSON.stringify({ week: board.daily.week, id: drow.id, hide: false }) });
    top = (await api('/api/weekly')).body.daily.top;
    check(top.some(x => x.id === drow.id && x.name === 'Daisy'), "the admin can show it again on today's board");
  }
  check((await api('/api/report', { method: 'POST', body: JSON.stringify({ week: 'd2026-12', id: '0123456789', did: 'reporterXabcdefghijkl' }) })).status === 400, 'a report needs a real week or day');
  check((await fetch(BASE + '/api/admin/weekly', { headers: { Origin: ORIGIN } })).status === 401, 'the weekly board admin needs the admin key');
}
// Private tables, forgetting a device, and what the admin page gets
{
  const code8 = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'tidemark' }) })).body.code;
  const host = await client(code8, 'Hana').open(); host.send({ t: 'sit' }); await host.until(s => s.room.isHost);
  host.send({ t: 'private', on: true }); await host.until(s => s.room.private && s.room.key);
  check(/^[A-Z0-9]{6}$/.test(host.last.room.key) && !host.last.room.listed, 'a private table has an invite key and is not listed');
  const knock = key => new Promise(res => {
    const ws = new WebSocket(`${BASE.replace('http', 'ws')}/api/rooms/${code8}/ws?pid=${rid()}&name=Guest${key ? '&key=' + key : ''}`, { headers: { Origin: ORIGIN } });
    ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.t === 'private' || m.t === 'state') { res(m.t); try { ws.close(); } catch {} } };
    setTimeout(() => res('timeout'), 4000);
  });
  check(await knock('') === 'private', 'the code alone does not open a private table');
  check(await knock('WRONG1') === 'private', 'nor does a wrong key');
  check(await knock(host.last.room.key) === 'state', 'the invite key does');
  host.ws.close(); await sleep(200);
  const back = await client(code8, 'Hana', host.pid).open(); await back.until(s => s.room.you === 0);
  check(back.last.room.you === 0, 'a seated player gets back in without the key');
  try { back.send({ t: 'close' }); back.ws.close(); } catch {}

  const did = rid().slice(0, 24);
  await api('/api/hit', { method: 'POST', body: JSON.stringify({ did, page: '/forget-test' }) });
  const admin = p => fetch(BASE + p, { headers: { Origin: ORIGIN, Authorization: 'Bearer local-test-only' } }).then(r => r.json());
  let rep = await admin('/api/admin/stats');
  check(rep.devices.every(d => d.did.length <= 8) && rep.devices.some(d => did.startsWith(d.did)), 'the admin page gets short device ids only');
  check(rep.usage && rep.usage.rows >= 0 && rep.usage.requestsPct >= 0, 'the admin page gets a free-plan usage estimate');
  check((await api('/api/forget', { method: 'POST', body: JSON.stringify({ did }) })).status === 200, 'a device can ask to be forgotten');
  rep = await admin('/api/admin/stats');
  check(!rep.devices.some(d => did.startsWith(d.did)) && !rep.pages.some(p => p.k === '/forget-test'), 'and then nothing is kept under its id');
}
// Picks at the same time: the test game Highpick (tests/engines/highpick.js; the server needs TEST_GAMES=1)
{
  const hc = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'highpick', listed: false }) })).body.code;
  const [pia, raj, sen] = await Promise.all(['Pia', 'Raj', 'Sen'].map(n => client(hc, n).open()));
  for (const [i, c] of [pia, raj, sen].entries()) { c.send({ t: 'sit' }); await c.until(s => s.room.you === i); }
  pia.send({ t: 'addBot' }); await pia.until(s => s.room.seats.length === 4);
  const eye = await client(hc, 'Eye').open(); await eye.until(s => s.room.seats.length === 4);
  pia.send({ t: 'start' });
  // the bot picks within a moment; the three people are all on move at once
  await pia.until(s => s.room.status === 'playing' && s.room.together && s.room.actors.join() === '0,1,2');
  check(raj.last.room.actor === 1 && sen.last.room.actor === 2 && pia.last.room.actor === 0, 'every seat that may pick is on move at the same time');
  check(pia.last.view.picks[3] === true && pia.last.room.last.seat === 3, 'the bot picked once, and others see only that it picked');
  sen.send({ t: 'move', move: { n: 5 } }); // any order: the third seat first
  await pia.until(s => s.room.actors.join() === '0,1');
  await eye.until(s => s.room.actors.join() === '0,1');
  check(JSON.stringify(pia.last.view.picks) === '[null,null,true,true]' && JSON.stringify(eye.last.view.picks) === '[null,null,true,true]', 'a pick is hidden from the other players and from watchers');
  check(sen.last.view.picks[2] === 5 && pia.last.room.last.seat === 2, 'the picker sees their own pick, and the last move names them');
  sen.send({ t: 'move', move: { n: 3 } }); await sleep(250);
  check(sen.errors.includes("It isn't your turn.") && sen.last.view.picks[2] === 5, 'a seat that is not on move is refused (it already picked)');
  eye.send({ t: 'move', move: { n: 3 } }); await sleep(200);
  check(eye.errors.some(e => /watching/.test(e)), 'a watcher cannot pick');
  pia.send({ t: 'move', move: { n: 4 } }); raj.send({ t: 'move', move: { n: 4 } });
  await pia.until(s => s.view.round === 1);
  const sh = pia.last.view.shown;
  check(sh.picks[0] === 4 && sh.picks[1] === 4 && sh.picks[2] === 5 && sh.picks[3] >= 1, 'when the last pick is in, all picks are shown together');
  check(/^0,1,2(,3)?$/.test(pia.last.room.actors.join()), 'the next round: everyone on move again');
  // round 2, move timer of 30 "seconds" (1.5 s on a test server): two pick, the third runs out of time alone
  const lasts = []; pia.ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.t === 'state' && m.room.last) lasts.push(m.room.last); });
  pia.send({ t: 'timer', sec: 30 }); await pia.until(s => s.room.timer === 30);
  pia.send({ t: 'move', move: { n: 2 } }); raj.send({ t: 'move', move: { n: 1 } });
  await sen.until(s => s.room.actors.join() === '2');
  check(sen.last.room.due && pia.last.room.due === sen.last.room.due, 'the clock runs on for the seat still to pick');
  await pia.until(s => s.view.round === 2, 6000);
  check(pia.last.view.shown.picks[0] === 2 && pia.last.view.shown.picks[1] === 1 && lasts.some(L => L.seat === 2 && L.auto) && !lasts.some(L => L.auto && L.seat !== 2), 'the timer ran out for one seat only: a stand-in picked for it, the others kept their picks');
  check(!pia.last.room.seats[2].away, 'the player whose time ran out is still in their seat');
  // round 3: a player drops out; a stand-in picks for them after a while, and the game ends
  pia.send({ t: 'timer', sec: 0 }); await pia.until(s => s.room.timer === 0);
  raj.ws.close(); await pia.until(s => s.room.seats[1].connected === false);
  pia.send({ t: 'move', move: { n: 3 } }); sen.send({ t: 'move', move: { n: 3 } });
  await pia.until(s => s.room.status === 'over', 8000);
  check(pia.last.room.seats[1].away && pia.last.view.shown.picks[1] >= 1 && pia.last.ranking.length === 4, 'a stand-in picks for a dropped player, and the game ends');
  for (const c of [pia, sen, eye]) { try { c.ws.close(); } catch {} }
}
// The admin's social page: posts, only with the admin key (the local server's key is a throwaway value)
{
  check((await api('/api/admin/social')).status === 401, 'social: needs the admin key');
  check((await api('/api/admin/backup?part=hits')).status === 401 && (await api('/api/admin/backup', { method: 'POST', body: '{}' })).status === 401, 'backup: needs the admin key, to read and to restore');
  const adm = async body => { const r = await fetch(BASE + '/api/admin/social', { method: body ? 'POST' : 'GET', headers: { Origin: ORIGIN, Authorization: 'Bearer local-test-only', 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, body: await r.json() }; };
  const s = await adm({ op: 'save', place: 'webgames', game: 'dawnchalk', lang: 'bn', title: 'Try it', text: 'আলপনা {link}' }), p = s.body.posts.find(x => x.id === s.body.id);
  check(s.status === 200 && p.text === 'আলপনা {link}' && /^x[a-z]{5}$/.test(p.tag), 'social: a post is saved with its own link tag');
  const did = rid(); await fetch(BASE + '/api/hit', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0) Chrome/130.0 Safari/537.36' }, body: JSON.stringify({ did, page: '/', src: p.tag }) });
  await sleep(200); check((await adm()).body.posts.find(x => x.id === p.id).people === 1, 'social: a visit by its link counts for the post');
  check((await adm({ op: 'posted', id: p.id, url: 'http://x' })).status === 400 && (await adm({ op: 'delete', id: p.id })).body.posts.every(x => x.id !== p.id), 'social: bad addresses refused, posts can be deleted');
}
// Bots wait while the one person at their table reads the guide, and only then; friends are never held up
{
  const { code } = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'hopnight', listed: false }) })).body;
  const a = await client(code, 'Reader').open(); a.send({ t: 'sit' }); await a.until(s => s.room.isHost);
  a.send({ t: 'addBot' }); a.send({ t: 'addBot' }); await a.until(s => s.room.seats.length === 3);
  a.send({ t: 'start' }); a.send({ t: 'reading', on: true }); await a.until(s => s.room.status === 'playing');
  await sleep(1800); check(a.last.room.actors.length === 3, 'reading: the bots wait');
  a.send({ t: 'reading', on: false }); await a.until(s => s.room.actors.length === 1, 5000);
  check(a.last.room.actors[0] === a.last.room.you, 'reading: they play on once it is done');
  // the reader leaves without a word: the bots go on by themselves
  a.send({ t: 'move', move: { k: 'pick', n: a.last.view.night[a.last.view.round].open[0] } }); a.send({ t: 'reading', on: true }); await sleep(150);
  const b = await client(code, 'Watcher').open(); await b.until(s => s.view); a.ws.close();
  await b.until(s => s.room.actors.length === 1, 6000); check(true, 'reading: a closed page frees the bots');
  try { b.ws.close(); } catch {}
}
{
  const { code } = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'hopnight', listed: false }) })).body;
  const a = await client(code, 'Friend A').open(); a.send({ t: 'sit' }); await a.until(s => s.room.isHost);
  const b = await client(code, 'Friend B').open(); b.send({ t: 'sit' }); await b.until(s => s.room.seats.length === 2);
  a.send({ t: 'addBot' }); await a.until(s => s.room.seats.length === 3); a.send({ t: 'start' }); await a.until(s => s.room.status === 'playing');
  a.send({ t: 'reading', on: true }); await a.until(s => s.room.actors.length === 2, 6000);
  check(!a.last.room.actors.includes(2), 'reading: with friends at the table nobody is held up');
  for (const c of [a, b]) { try { c.ws.close(); } catch {} }
}
{ // very quick tapping: other messages may be dropped, but never the end of the reading
  const { code } = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'hopnight', listed: false }) })).body;
  const a = await client(code, 'Tapper').open(); a.send({ t: 'sit' }); await a.until(s => s.room.isHost);
  a.send({ t: 'addBot' }); a.send({ t: 'addBot' }); await a.until(s => s.room.seats.length === 3);
  a.send({ t: 'start' }); a.send({ t: 'reading', on: true }); await a.until(s => s.room.status === 'playing');
  for (let i = 0; i < 50; i++) a.send({ t: 'nothing' });
  a.send({ t: 'reading', on: false }); await a.until(s => s.room.actors.length === 1, 4000);
  check(true, 'reading: its end is never dropped'); try { a.ws.close(); } catch {}
}
// Taking back a move, and reporting a problem from a table
{
  const make = async game => (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game, listed: false }) })).body.code;
  // two friends: the first may take a move back until the second has moved
  const M = await import('../web/games/ironvale/engine.js'), code = await make('ironvale');
  const a = await client(code, 'Undo A').open(); a.send({ t: 'sit' }); await a.until(s => s.room.isHost);
  const b = await client(code, 'Undo B').open(); b.send({ t: 'sit' }); await b.until(s => s.room.seats.length === 2);
  a.send({ t: 'start' }); await a.until(s => s.room.status === 'playing' && s.view); await b.until(s => s.room.status === 'playing' && s.view);
  const on = a.last.room.actor === a.last.room.you ? a : b, off = on === a ? b : a, was = JSON.stringify(on.last.view), n0 = (on.last.room.last || { n: 0 }).n;
  check(!on.last.room.undo && !off.last.room.undo, 'undo: nothing to take back before the first move');
  on.send({ t: 'move', move: M.botMove(on.last.view, on.last.room.you) });
  await on.until(s => s.room.last && s.room.last.n > n0); await off.until(s => s.room.last && s.room.last.n > n0);
  check(on.last.room.undo === true && off.last.room.undo === false, 'undo: only the player who moved can take it back');
  off.send({ t: 'undo' }); await sleep(200);
  check(off.errors.some(e => /taken back/.test(e)) && on.last.room.last.n === n0 + 1, 'undo: nobody else can');
  on.send({ t: 'undo' }); await on.until(s => s.room.last.n > n0 + 1); await off.until(s => s.room.last.n > n0 + 1);
  check(JSON.stringify(on.last.view) === was && on.last.room.last.undo && off.last.room.last.undo && !on.last.room.undo, 'undo: the game is exactly as it was, and both are told');
  check(!('state' in on.last.room) && !JSON.stringify(on.last.room).includes('moveAt'), 'undo: earlier positions stay on the server');
  // a move that can be undone, then the other player's move settles it
  let k = 0;
  while (k++ < 12) { const p = a.last.room.actor === a.last.room.you ? a : b, n = p.last.room.last.n; p.send({ t: 'move', move: M.botMove(p.last.view, p.last.room.you) }); await a.until(s => s.room.last.n > n); await b.until(s => s.room.last.n > n); if (p === off) break; }
  check(!on.last.room.undo, 'undo: too late once the other player has moved');
  // report a problem
  off.send({ t: 'report', text: '  ' }); off.send({ t: 'report', text: 'The <b>mine</b> gave no points' });
  for (let i = 0; i < 40 && !off.reported; i++) await sleep(50);
  check(off.reported === 1, 'report: an empty note is ignored, a real one is taken');
  off.send({ t: 'report', text: 'two' }); off.send({ t: 'report', text: 'three' }); off.send({ t: 'report', text: 'four' }); await sleep(500);
  check(off.reported === 3 && off.errors.some(e => /three reports/.test(e)), 'report: three from one player per game');
  const no = await api('/api/admin/problem?id=1'); check(no.status === 401 || no.status === 403 || no.status === 503, `report: only the admin can read them (${no.status})`);
  if (process.env.CT_ADMIN) { // the local test server's own made-up key
    const adm = async p => { const r = await fetch(BASE + p, { headers: { Origin: ORIGIN, Authorization: 'Bearer ' + process.env.CT_ADMIN } }); return r.json(); };
    const list = (await adm('/api/admin/stats')).reports, mine = list.find(x => /mine/.test(x.text)), full = await adm('/api/admin/problem?id=' + mine.id);
    check(mine.game === 'ironvale' && !mine.state && JSON.parse(full.state).players.length === 2, 'report: the admin page lists it, with the game to copy');
    check(!/Undo [AB]/.test(JSON.stringify(full)) && !JSON.stringify(full).includes(off.pid) && !JSON.stringify(full).includes(code), 'report: no names, player ids or table code in it');
  }
  for (const c of [a, b]) try { c.ws.close(); } catch {}
}
// Game night (one table, several games, one score) and the big screen
{
  const made = await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'loomhall', night: ['nightfeast', 'nope'], hints: true, listed: false }) }), cn = made.body.code;
  const a = await client(cn, 'NightA').open(), b = await client(cn, 'NightB').open();
  a.send({ t: 'sit' }); await a.until(s => s.room.you === 0 && s.room.isHost); b.send({ t: 'sit' }); await b.until(s => s.room.you === 1);
  check(JSON.stringify(a.last.room.night) === JSON.stringify({ plan: ['nightfeast'], done: [], rows: [] }), 'night: the table knows the games to come (unknown ones are dropped)');
  b.send({ t: 'night', plan: [] }); b.send({ t: 'next' }); await sleep(250);
  check(a.last.room.night.plan.length === 1 && a.last.room.game === 'loomhall', 'night: only the host changes the evening');
  for (let k = 0; k < 2; k++) a.send({ t: 'addBot' });
  await a.until(s => s.room.seats.length === 4);

  const tv = await client(cn, 'Sneaky', a.pid, '', '&tv=1').open(); await tv.until(s => s.room.tv);
  check(tv.last.room.you === -1 && !tv.last.room.isHost && tv.last.room.spectators === 0, 'tv: with a player\'s own id it is still only a watcher, and not counted as one');
  a.send({ t: 'start' }); await a.until(s => s.room.status === 'playing'); await tv.until(s => s.room.status === 'playing');
  a.send({ t: 'next' }); tv.send({ t: 'rematch' }); tv.send({ t: 'close' }); await sleep(250);
  check(a.last.room.status === 'playing' && a.last.room.game === 'loomhall', 'night: no skipping in the middle of a game; the big screen can\'t do anything');

  const play = async ms => { // both people play the first suggestion
    const t0 = Date.now(); let seen = [null, null];
    while (a.last.room.status === 'playing' && Date.now() - t0 < ms) {
      [a, b].forEach((c, i) => { if (c.last !== seen[i] && c.last.hints && c.last.hints[0]) { seen[i] = c.last; c.send({ t: 'move', move: c.last.hints[0].move }); } });
      await sleep(40);
    }
    return a.last.room.status === 'over';
  };
  check(await play(45000), 'night: the first game is played out');
  const n1 = a.last.room.night;
  check(n1.done.join() === 'loomhall' && n1.rows.length === 4 && n1.rows.map(x => x.total).join() === '5,3,2,1', 'night: everybody has points for it');
  check(!JSON.stringify(b.last.room).includes(a.pid), 'night: no player ids are sent');

  const late = await client(cn, 'NightC').open(); a.send({ t: 'night', plan: ['nightfeast', 'kitefall'] }); await a.until(s => s.room.night.plan.length === 2);
  a.send({ t: 'night', on: false }); await sleep(200); check(!!a.last.room.night, 'night: an evening with a score is not thrown away');
  a.send({ t: 'next' }); await a.until(s => s.room.game === 'nightfeast' && s.room.status === 'lobby');
  check(a.last.room.seats.length === 4 && a.last.room.you === 0 && a.last.room.night.plan.join() === 'kitefall', 'night: the next game, with everybody still in their seats');
  late.send({ t: 'sit' }); await late.until(s => s.room.you >= 0);
  a.send({ t: 'next' }); await a.until(s => s.room.game === 'kitefall');
  check(a.last.room.seats.length === 4 && a.last.room.seats.filter(s => s.bot).length === 1 && late.last.room.you >= 0, 'night: five at a table for four: a bot makes room, never a person');

  a.send({ t: 'start' }); await tv.until(s => s.room.status === 'playing' && s.view); const w = await client(cn, 'Watcher').open(); await w.until(s => s.view);
  await sleep(200);
  const cards = v => JSON.stringify(v.players.map(p => p.hand || null));
  check(cards(tv.last.view) === cards(w.last.view) && cards(tv.last.view) !== cards(a.last.view), 'tv: it is sent what any watcher is sent, never a hand');

  const big = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'nightfeast', night: ['kitefall'], listed: false }) })).body.code, five = [];
  for (let k = 0; k < 5; k++) { const c = await client(big, 'Five' + k).open(); c.send({ t: 'sit' }); await c.until(s => s.room.you >= 0); five.push(c); }
  five[0].send({ t: 'next' }); await sleep(300);
  check(five[0].last.room.game === 'nightfeast' && five[0].errors.some(e => /at most 4/.test(e)), 'night: too many people for the next game: it says so and nothing changes');
  five[0].send({ t: 'private', on: true }); await five[0].until(s => s.room.private && s.room.key);
  const tvKnock = extra => new Promise(res => {
    const ws = new WebSocket(`${BASE.replace('http', 'ws')}/api/rooms/${big}/ws?pid=${five[0].pid}&name=x&tv=1${extra}`, { headers: { Origin: ORIGIN } });
    ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.t === 'private' || m.t === 'state') { res(m.t); try { ws.close(); } catch {} } }; setTimeout(() => res('timeout'), 4000);
  });
  check(await tvKnock('') === 'private' && await tvKnock('&key=' + five[0].last.room.key) === 'state', 'tv: a private table needs its key on the big screen too');
  for (const c of [a, b, tv, late, w, ...five]) try { c.ws.close(); } catch {}
}
// A big screen that runs the table: it opens the table and starts it, everybody else joins with the link
{
  const box = rid(), made = await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'nightfeast', tv: box, listed: false }) }), cn = made.body.code;
  const tv = await client(cn, '', rid(), '', `&tv=1&by=${box}`).open(); await tv.until(s => s.room.tvHost);
  check(tv.last.room.isHost && tv.last.room.you === -1 && !tv.last.room.seats.length, 'tv host: the screen that opened the table is the host, without a seat');
  const a = await client(cn, 'PhoneA').open(), b = await client(cn, 'PhoneB').open();
  a.send({ t: 'sit' }); await a.until(s => s.room.you === 0); b.send({ t: 'sit' }); await b.until(s => s.room.you === 1);
  check(!a.last.room.isHost && a.last.room.tvHost && !a.last.room.seats.some(s => s.host), 'tv host: people who join are players, not the host');
  a.send({ t: 'start' }); a.send({ t: 'addBot' }); a.send({ t: 'kick', i: 1 }); a.send({ t: 'close' }); await sleep(250);
  check(a.last.room.status === 'lobby' && a.last.room.seats.length === 2, 'tv host: a phone can\'t start, change or close the table');
  const other = await client(cn, '', rid(), '', `&tv=1&by=${rid()}`).open(), copy = await client(cn, '', rid(), '', `&tv=1&by=${a.pid}`).open(); await other.until(s => s.room.tv); await copy.until(s => s.room.tv);
  other.send({ t: 'start' }); copy.send({ t: 'start' }); await sleep(250);
  check(!other.last.room.isHost && !copy.last.room.isHost && a.last.room.status === 'lobby', 'tv host: another screen with the code only watches');
  other.ws.close(); copy.ws.close();
  tv.send({ t: 'sit' }); tv.send({ t: 'addBot' }); await tv.until(s => s.room.seats.length === 3); tv.send({ t: 'kick', i: 2 }); await tv.until(s => s.room.seats.length === 2);
  tv.send({ t: 'private', on: true }); await tv.until(s => s.room.private);
  tv.send({ t: 'start' }); await a.until(s => s.room.status === 'playing' && s.view); await tv.until(s => s.view);
  const hands = JSON.stringify(tv.last.view.players.map(p => p.hand || null)), w = await client(cn, 'W', rid(), '', `&key=${tv.last.room.key}`).open(); await w.until(s => s.view);
  check(hands === JSON.stringify(w.last.view.players.map(p => p.hand || null)) && !JSON.stringify([a.last, tv.last]).includes(box), 'tv host: it starts the game, sees no hand, and its id is not sent to anybody');
  tv.send({ t: 'move', move: a.last.view }); tv.send({ t: 'undo' }); await sleep(150); check(a.last.room.status === 'playing', 'tv host: it can\'t play for anybody');
  tv.ws.close(); await a.until(s => !s.room.tvHost);
  check(a.last.room.isHost && a.last.room.seats[0].host, 'tv host: when the screen goes, the first player runs the table');
  const back = await client(cn, '', rid(), '', `&tv=1&by=${box}`).open(); await back.until(s => s.room.isHost); await a.until(s => s.room.tvHost);
  check(!a.last.room.isHost, 'tv host: the screen comes back (a private table too) and runs it again');
  for (const c of [a, b, back, w]) try { c.ws.close(); } catch {}

  const m2 = await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'nightfeast', listed: false }) }), c2 = m2.body.code, h = await client(c2, 'Host').open(), g = await client(c2, 'Guest').open();
  h.send({ t: 'sit' }); await h.until(s => s.room.isHost && s.room.you === 0); g.send({ t: 'sit' }); await g.until(s => s.room.you === 1);
  const t2 = await client(c2, '', rid(), '', `&tv=1&by=${rid()}`).open(); await h.until(s => s.room.tv);
  g.send({ t: 'tvhost' }); t2.send({ t: 'tvhost' }); await sleep(200); check(!t2.last.room.isHost && h.last.room.isHost, 'tv host: only the host can hand the table over');
  h.send({ t: 'tvhost' }); await t2.until(s => s.room.isHost); await h.until(s => s.room.tvHost); check(!h.last.room.isHost, 'tv host: the host hands the table to the screen');
  t2.ws.close(); await h.until(s => s.room.isHost);
  const own = await client(c2, '', rid(), '', `&tv=1&by=${h.pid}`).open(); await own.until(s => s.room.isHost); check(true, 'tv host: opened on the host\'s own device, it runs the table at once');
  own.send({ t: 'close' }); for (const c of [h, g]) try { c.ws.close(); } catch {}
}
// Rate limits (last: this uses up this address's allowance for making tables)
{
  const code6 = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'tidemark', listed: false }) })).body.code;
  const spam = await client(code6, 'Spam').open(); await spam.until(s => s.room.code === code6);
  for (let k = 0; k < 60; k++) spam.send({ t: 'ping' });
  spam.send({ t: 'sit' }); await sleep(400);
  check(spam.ws.readyState === 1 && spam.last.room.seats.length === 0, 'a burst of messages is dropped (the connection stays, the extra messages do nothing)');
  try { spam.ws.close(); } catch {}
  let status = 0, n = 0;
  while (n++ < 330 && status !== 429) status = (await api('/api/rooms', { method: 'POST', body: JSON.stringify({ game: 'tidemark', listed: false }) })).status;
  check(status === 429 && n > 150, `one address can make many tables, but not without end (after ${n})`);
}
console.log(failures ? `\n${failures} check(s) failed` : '\nAll server checks passed');
process.exit(failures ? 1 : 0);
