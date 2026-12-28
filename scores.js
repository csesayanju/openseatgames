// The score sheet at the end of a game: where every player's points came from, row by row.
//
// SHEETS[game](v, E) gets the finished game (any seat's view of it) and the game's rules, and returns rows
// [key, [points for seat 0, seat 1, ...], n?]; WORDS[game][key] names the row in the three looks (n fills "#" in it).
// The rows must add up to the score in ranking(): tests/scores.test.mjs plays games to check it, and scoreSheet()
// returns null when they don't (a table started before a rules change, say), so a wrong sheet is never shown.
// A team game (floodward) has one column.

const sum = a => a.reduce((x, y) => x + y, 0);
const each = (v, f) => v.players.map(f);

export const SHEETS = {
  glasshouse: (v, E) => [['plants', each(v, p => sum(p.cards.map(id => E.CAT[id].pts)))], ['guests', each(v, p => E.points(p) - sum(p.cards.map(id => E.CAT[id].pts)))]],
  tidemark: (v, E) => {
    const orders = each(v, p => sum(p.orders.map(id => E.ORDERS[id].value)));
    return [['orders', orders], ['trade', each(v, (p, i) => p.coins - orders[i] - p.leftover)], ['left', each(v, p => p.leftover)]];
  },
  emberdeep: v => [['best', each(v, p => p.best)], ['rest', each(v, p => p.banked - p.best)]],
  kitefall: v => v.players[0].history.map((_, r) => ['round', each(v, p => p.history[r].pts), r + 1]),
  ironvale: v => [
    ...['canal', 'rail'].flatMap((era, k) => [[`${era}Links`, each(v, p => p.scored[k][0])], [`${era}Works`, each(v, p => p.scored[k][1])]]),
    ['debt', each(v, p => p.vp - sum(p.scored.flat()))]],
  steamreach: (v, E) => [['income', each(v, p => p.income * E.INCOME_POINTS)], ['links', each(v, p => p.links)], ['shares', each(v, p => -p.shares * E.SHARE_POINTS)]],
  nightfeast: (v, E) => [['platters', each(v, p => sum(p.platters.map(x => x.pts)))], ['cravings', each(v, p => p.won.length * E.CRAVING_PTS)], ['left', each(v, p => -p.leftover)]],
  loomhall: (v, E) => {
    const s = each(v, (p, i) => E.scoreOf(v, i));
    return [['colour', s.map(x => x.colour)], ['motif', s.map(x => x.motif)], ['pairs', s.map(x => x.pairs)], ['patterns', s.map(x => x.patterns)], ['silk', s.map(x => x.silk)], ['scraps', s.map(x => -x.discards * E.DISCARD)]];
  },
  footlight: (v, E) => {
    const plays = each(v, p => sum(p.shows.map(id => E.SHOWS[id].fame)));
    return [['plays', plays], ['stars', each(v, (p, i) => p.fame - plays[i])]];
  },
  dawnchalk: (v, E) => { const s = each(v, (p, i) => E.scoreOf(v, i)); return [['shapes', s.map(x => x.shapes)], ['smudges', s.map(x => x.total - x.shapes)]]; },
  floodward: (v, E) => { const dry = v.villages.filter(x => x.dry).length; return [['dry', [dry * E.DRY_POINTS]], ['stored', [v.granary.length]]]; },
  glimpse: (v, E) => { const s = Array.from({ length: v.n }, (_, i) => E.scoreOf(v, i)); return [['coins', s.map(x => x.coins)], ['items', s.map(x => x.items)], ['sets', s.map(x => x.sets)]]; },
  hopnight: (v, E) => {
    const share = v.players.map(() => 0), lone = share.slice(), first = share.slice(), seen = share.map(() => new Set());
    for (const h of v.history) h.picks.forEach((n, i) => {
      const crowd = h.picks.filter(x => x === n).length;
      share[i] += Math.floor(h.val[n] / crowd); if (crowd === 1) lone[i] += E.LONE; if (!seen[i].has(n)) { seen[i].add(n); first[i] += E.FIRST; }
    });
    return [['share', share], ['lone', lone], ['first', first]];
  },
  shoalhold: v => v.players[0].gains.map((_, k) => ['count', each(v, p => p.gains[k]), k + 1]),
  masterhall: (v, E) => {
    const seats = each(v, p => sum(p.masters.map(m => m.pts)));
    return [['orders', each(v, (p, i) => p.points - seats[i])], ['seats', seats], ['halls', each(v, p => sum(Object.values(p.bonus)))], ['coins', each(v, p => Math.floor(p.coins / E.COINS_PER))], ['open', each(v, p => -E.UNFINISHED * p.orders.length)]];
  },
  farholm: (v, E) => [['villages', each(v, (p, i) => E.count(v, i, 1))], ['towns', each(v, (p, i) => 2 * E.count(v, i, 2))], ['road', each(v, (p, i) => (v.longest === i ? E.TITLE_POINTS : 0))],
    ['guard', each(v, (p, i) => (v.guard === i ? E.TITLE_POINTS : 0))], ['marks', each(v, p => p.marks)]],
  railspan: v => [['routes', each(v, p => p.res.routes)], ['joined', each(v, p => p.res.plus)], ['missed', each(v, p => -p.res.minus)], ['longest', each(v, p => p.res.bonus)]],
  tilewick: v => [['roads', each(v, p => p.by.r)], ['towns', each(v, p => p.by.t)], ['shrines', each(v, p => p.by.s)], ['fields', each(v, p => p.by.f)]],
  marchmoor: v => [['land', each(v, p => p.from[0])], ['provinces', each(v, p => p.from[1])]],
  deedham: (v, E) => {
    const floors = each(v, (p, i) => sum(v.owner.map((o, d) => (o === i ? v.floors[d] * E.GROUPS[E.DEEDS[d].g].floor : 0)))), loans = each(v, p => -p.loans * E.LOAN);
    return [['coins', each(v, p => p.coins)], ['deeds', each(v, (p, i) => E.worth(v, i) - p.coins - floors[i] - loans[i])], ['floors', floors], ['loans', loans]];
  },
  pollbury: (v, E) => { const t = each(v, (p, i) => E.tally(v, i)); return [['districts', t.map(x => x.votes)], ['voters', t.map(x => x.loose)]]; },
};

/** Row names: [English, Desi, Bangla]. The looks use each game's own words (its desi.js and bangla.js). */
export const WORDS = {
  glasshouse: { plants: ['Plants', 'Paudhe', 'গাছ'], guests: ['Visitors', 'Mehmaan', 'অতিথি'] },
  tidemark: { orders: ['Orders filled', 'Order poore', 'মেটানো ফরমাশ'], trade: ['Trading, wages and starting coins', 'Vyapaar, mazdoori, shuru ke sikke', 'কেনাবেচা, মজুরি আর শুরুর টাকা'], left: ['Unsold goods', 'Bacha hua maal', 'না-বিকোনো মাল'] },
  emberdeep: { best: ['Best haul', 'Sabse badi tokri', 'সেরা ঝুড়ি'], rest: ['Other hauls', 'Baaki tokriyan', 'বাকি সব ঝুড়ি'] },
  kitefall: { round: ['Round #', 'Round #', 'রাউন্ড #'] },
  ironvale: { canalLinks: ['Canals', 'Nahar ke raaste', 'খালের পথ'], canalWorks: ['Industries, canal age', 'Karkhane, nahar ka daur', 'কারখানা, খালের যুগ'], railLinks: ['Railways', 'Rail ke raaste', 'রেলের পথ'], railWorks: ['Industries, rail age', 'Karkhane, rail ka daur', 'কারখানা, রেলের যুগ'], debt: ['Unpaid debts', 'Udhaar baaki', 'বকেয়া দেনা'] },
  steamreach: { income: ['Income', 'Kamai', 'আয়'], links: ['Track laid', 'Bichhayi lines', 'পাতা লাইন'], shares: ['Shares', 'Shares', 'শেয়ার'] },
  nightfeast: { platters: ['Platters', 'Thaliyan', 'থালা'], cravings: ['Cravings', 'Farmaishein', 'আবদার'], left: ['Left in hand', 'Haath mein bacha', 'হাতে বাকি'] },
  loomhall: { colour: ['One-colour lines', 'Ek rang ki lines', 'একরঙা সারি'], motif: ['Four-motif lines', 'Chaar buti wali lines', 'চার নকশার সারি'], pairs: ['Matching pairs', 'Jodiyan', 'মিলের জোড়া'], patterns: ['Patterns', 'Namoone', 'বুনন'], silk: ['Silk left', 'Bacha resham', 'বাকি রেশম'], scraps: ['Tiles cut', 'Kate tukde', 'বাদ পড়া টুকরো'] },
  footlight: { plays: ['Plays staged', 'Natak khele', 'নামানো পালা'], stars: ['Star performers', 'Bade kalakaar', 'তারকার বাড়তি'] },
  dawnchalk: { shapes: ['Shapes', 'Design', 'নকশা'], smudges: ['Smudges', 'Dhabbe', 'ধ্যাবড়া'] },
  floodward: { dry: ['Dry villages', 'Sookhe gaon', 'শুকনো গ্রাম'], stored: ['Granary', 'Kothi', 'গোলা'] },
  glimpse: { coins: ['Coins left', 'Bache sikke', 'হাতের টাকা'], items: ['Things bought', 'Khareeda maal', 'কেনা জিনিস'], sets: ['Sets', 'Set bonus', 'সেট'] },
  hopnight: { share: ['Shared points', 'Bante hue points', 'ভাগের পয়েন্ট'], lone: ['Alone at a stall', 'Akele pahunche', 'একা গেলে'], first: ['First visits', 'Pehli baar', 'প্রথম দর্শন'] },
  shoalhold: { count: ['Count #', 'Ginti #', 'গোনা #'] },
  masterhall: { orders: ['Commissions', 'Farmaishein', 'বায়না'], seats: ['Hall seats', 'Gaddiyan', 'দালানের আসন'], halls: ['Hall bonuses', 'Gharana bonus', 'দালানের বোনাস'], coins: ['Coins', 'Sikke', 'টাকা'], open: ['Unfinished', 'Adhoori farmaishein', 'বাকি বায়না'] },
  farholm: { villages: ['Villages', 'Gaon', 'গ্রাম'], towns: ['Towns', 'Shehar', 'গঞ্জ'], road: ['Long Road', 'Lambi Sadak', 'লম্বা রাস্তা'], guard: ['Great Watch', 'Bada Pehra', 'বড় পাহারা'], marks: ['Landmarks', 'Purana Qila', 'বাতিঘর'] },
  railspan: { routes: ['Routes', 'Lines', 'পাতা লাইন'], joined: ['Tickets joined', 'Jude tickets', 'জোড়া টিকিট'], missed: ['Tickets missed', 'Reh gaye tickets', 'না-জোড়া টিকিট'], longest: ['Longest line', 'Sabse lambi line', 'সবচেয়ে লম্বা লাইন'] },
  tilewick: { roads: ['Roads', 'Raaste', 'পথ'], towns: ['Towns', 'Kasbe', 'গঞ্জ'], shrines: ['Shrines', 'Chabutre', 'থান'], fields: ['Fields', 'Khet', 'মাঠ'] },
  marchmoor: { land: ['Regions held', 'Ilaake', 'এলাকা'], provinces: ['Provinces', 'Pargane', 'মহল'] },
  deedham: { coins: ['Coins', 'Sikke', 'মোহর'], deeds: ['Deeds', 'Kaagaz', 'দলিল'], floors: ['Floors built', 'Manzilein', 'তলা'], loans: ['Fresh starts', 'Nayi shuruaat', 'নতুন শুরু'] },
  pollbury: { districts: ['Districts held', 'Jeete hue ilaake', 'দখল করা এলাকা'], voters: ['Voters elsewhere', 'Baaki jagah ke voter', 'বাকি জায়গার ভোটার'] },
};

/** The finished game's score sheet, or null: { rows: [{ key, n, cells }], total } with one cell per seat (one in all in a
 *  team game). Rows with nothing in them for anyone are left out. */
export function scoreSheet(game, v, E, ranking) {
  try {
    if (!SHEETS[game] || !ranking || !ranking.length) return null;
    const rows = SHEETS[game](v, E).map(([key, cells, n]) => ({ key, n: n || 0, cells }));
    const total = rows[0].cells.map((_, i) => sum(rows.map(r => r.cells[i])));
    const want = ranking.every(x => x.team) ? [ranking[0].points] : ranking.slice().sort((a, b) => a.seat - b.seat).map(x => x.points);
    if (total.length !== want.length || total.some((x, i) => x !== want[i])) return null;
    return { rows: rows.filter(r => r.cells.some(Boolean)), total };
  } catch { return null; }
}
/** A row's name in a look ('' / 'desi' / 'bangla'). */
export const rowName = (game, key, n, look) => WORDS[game][key][look === 'bangla' ? 2 : look === 'desi' ? 1 : 0].replace('#', n);
