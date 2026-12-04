import * as G from '../web/games/glasshouse/engine.js';
let games=0, turns=0, maxTurns=0;
for (const n of [2,3,4,2,3,4,2,3,4,4]) {
  const s = G.setup(Array.from({length:n},()=>({bot:true})));
  let t=0;
  while (!G.isOver(s) && t < 2000) {
    const seat = G.actor(s); const m = G.botMove(s, seat);
    const err = G.applyMove(s, seat, m);
    if (err) { if (m.k==='take' && !m.els.length) G.pass(s); else throw new Error(`illegal bot move ${JSON.stringify(m)}: ${err}`); }
    t++;
  }
  if (!G.isOver(s)) throw new Error('game did not finish');
  // token conservation
  const per = n===2?4:n===3?5:7;
  for (const e of G.EL) { const tot = s.bank[e] + s.players.reduce((a,p)=>a+p.tokens[e],0); if (tot!==per) throw new Error('token leak '+e); }
  games++; turns+=t; maxTurns=Math.max(maxTurns,t);
}
// hidden info: blind cuttings and decks are hidden from others
const s = G.setup([{bot:false},{bot:false}]);
G.applyMove(s,0,{k:'reserve',from:{type:'deck',tier:2}});
const v1=G.view(s,1), v0=G.view(s,0);
if (!v1.players[0].reserved[0].hidden) throw new Error('blind cutting leaked to opponent');
if (v0.players[0].reserved[0].hidden) throw new Error('owner cannot see own blind cutting');
if ('decks' in v1) throw new Error('deck order leaked');
if (G.applyMove(s,0,{k:'take',els:['sun']})===null) throw new Error('out-of-turn move accepted');
if (G.applyMove(s,1,{k:'take',els:['sun','sun','rain']})===null) throw new Error('illegal take accepted');
console.log(`OK: ${games} bot games finished, avg ${Math.round(turns/games)} moves, max ${maxTurns}; hidden-info and legality checks passed`);
