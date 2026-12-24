// Desi Tadka look for Tilewick: "Pagdandi", the footpaths and walled kasbas of a dry, golden country. Same rules and
// numbers; only names, words, stories and colours change (see view.js). Hinglish in Roman script with a Hindi sentence
// flow (docs/WORDS.md): tum for the player, no gender guesses.
// baari = a turn, chaal = a move, saathi = a helper, raasta = a road, kasba = a town, chabutra = a shrine (a platform under
// a neem tree where every traveller stops), khet = a field, mandi = a market, thaili = the bag.
import { HELPERS, ROAD, TOWN, TOWN_OPEN, MARKET, MARKET_OPEN, SHRINE, FIELD, drawsFor } from './engine.js?v=my18135g';

const KIND = { r: 'raasta', t: 'kasba', s: 'chabutra', f: 'khet' }, CAP = { r: 'Raasta', t: 'Kasba', s: 'Chabutra', f: 'Khet' };
const ON = { r: 'raaste pe', t: 'kasbe mein', s: 'chabutre pe', f: 'khet mein' };
const pt = n => `${n} point${n === 1 ? '' : 's'}`;
const where = (x, y) => { const h = x ? `${Math.abs(x)} ${x > 0 ? 'daayein' : 'baayein'}` : '', v = y ? `${Math.abs(y)} ${y > 0 ? 'neeche' : 'upar'}` : ''; return h && v ? `${h}, ${v}` : h || v || 'pehli tile'; };

export const DESI = {
  title: 'Pagdandi', kind: KIND, Kind: CAP, market: 'mandi',
  mapH: 'Naksha', bag: n => `thaili mein ${n} tile baaki`, lastTile: 'Aakhri tile', overH: 'Naksha poora',
  playersH: 'Khiladi', holdsH: 'Kahan kiska saathi', logH: 'Raaste ki khabar', storiesH: 'Kahaniyan',
  yourTurn: 'Tumhari baari', theirTurn: n => `${n} ki baari`, thinking: n => `${n} soch mein hai…`, sending: 'Chaal bhej rahe hain…', watching: 'Tum yeh game dekh rahe ho.',
  waitHint: 'Tile lagte hi yahan dikhegi.', offlineHint: 'Lagta hai net chala gaya. Wapas aate hi game chalega.',
  pickHint: n => (n === 1 ? 'Tile ek hi jagah lagti hai. Naksha pe nishaan dabao.' : `Tile ${n} jagah lag sakti hai. Naksha pe koi nishaan dabao.`), turnHint: 'Ghumane ke liye tile phir dabao.',
  prev: 'Pichhli jagah', next: 'Agli jagah', placeOf: (i, n) => `Jagah ${i}/${n}`, choose: n => `${n} jagah hain`,
  turnBtn: 'Tile ghumao', oneWay: 'Yahan aise hi lagti hai', ways: n => `${n} tarah se lagti hai`,
  helperQ: 'Is tile pe saathi?', noHelper: 'Saathi nahi', noneHome: 'Tumhare saare saathi naksha pe hain.', nowhere: 'Is tile pe har jagah kisi aur ki hai.',
  put: 'Yahin lagao', back: 'Wapas lo',
  part: (kind, pos) => (pos ? `${CAP[kind]}, ${pos}` : CAP[kind]),
  partNow: n => `abhi ${pt(n)}`, partSize: (kind, tiles, n) => (kind === 'f' ? `ab tak ${pt(n)}` : kind === 's' ? `${SHRINE} mein se ${n}` : `ab tak ${tiles} tile`),
  pos: { t: 'upar', r: 'daayein', b: 'neeche', l: 'baayein', tr: 'upar daayein', br: 'neeche daayein', bl: 'neeche baayein', tl: 'upar baayein', m: 'beech mein' },
  done: (kind, n, who) => `Isse ${KIND[kind]} poora: ${who ? `${pt(n)}, milenge ${who} ko` : `${pt(n)}, par wahan kisi ka saathi nahi`}.`, youTok: 'tum', and: 'aur',
  tileLabel: (top, right, bottom, left, extra) => `Tile: upar ${top}, daayein ${right}, neeche ${bottom}, baayein ${left}${extra ? `, beech mein ${extra}` : ''}.`,
  where,
  spotLabel: (w, ways) => `Pehli tile se ${w}: yahan lagao. ${ways === 1 ? 'Ek hi tarah se lagti hai.' : `${ways} tarah se lagti hai.`}`, spotOn: w => `Chuni hui jagah: pehli tile se ${w}. Dabao toh tile ghoomegi.`,
  mapLabel: n => `Naksha, ${n} tile. Arrow keys se khiskao, plus aur minus se zoom, zero se poora naksha.`,
  zoomIn: 'Paas se dekho', zoomOut: 'Door se dekho', fit: 'Poora naksha dikhao',
  points: 'points', you: 'Tum', bot: 'Bot', offline: 'Offline', home: n => `${n} saathi ghar pe`, sure: n => `abhi khatam ho toh ${n}`,
  by: { r: 'raaste', t: 'kasbe', s: 'chabutre', f: 'khet' }, byLabel: (r, t, s, f) => `Points: raaste ${r}, kasbe ${t}, chabutre ${s}${f === null ? '' : `, khet ${f}`}`,
  hold: (kind, tiles, open) => (kind === 'f' ? 'Khet' : kind === 's' ? `Chabutra, aas paas ${open} jagah khaali` : `${CAP[kind]}, ${tiles} tile, ${open} taraf khula`), holdNow: n => `abhi ${pt(n)}`,
  holdShow: text => `Naksha pe dikhao: ${text}`, nobody: 'Abhi naksha pe koi saathi nahi.',
  close: 'Band karo',
  log: {
    start: n => `Khaali mez, ek tile. Pehli baari ${n} ki.`, put: (n, w, kind) => `${n} ne tile lagayi: ${w}${kind ? `. Saathi ${ON[kind]}` : ''}.`,
    done: (kind, who, n) => `${CAP[kind]} poora: ${who} ko ${pt(n)}.`, swap: n => `${n} ki tile kahin nahi lagi. Thaili mein sabse neeche gayi, nayi mili.`,
    end: (n, k) => `End mein ${n} ko ${pt(k)} aur mile.`, over: n => `Naksha poora. ${n} ki jeet!`,
  },
  note: 'Raaste, kasbe, chabutre aur khet, sab jod ke.', detail: (r, t, s, f) => `raaste ${r} · kasbe ${t} · chabutre ${s}${f === null ? '' : ` · khet ${f}`}`,
  prologue: 'Is ilaake ka naksha kisi ke paas nahi. Daakiya raaste jaanta hai, raajmistri kasbon ki deewarein, aur neem ke neeche diya jalane wale log har mod. Ek shaam sab ek hi chatai pe baith gaye, beech mein tilon ki thaili rakhi, aur bole: jisko jo yaad hai, woh lagaye. Subah tak poora ilaaka saamne tha. Bas ek baat pe behas baaki thi: sabse achha hissa kisne banaya?',
  stories: [
    ['Pagdandi kaise banti hai', 'Pagdandi koi banata nahi. Log roz wahi chhota raasta lete hain, ghaas dabti jaati hai, aur ek din wahan lakeer ban jaati hai. Nayi sadkein bhi kai baar unhi lakeeron pe bani hain.'],
    ['Rangeen deewaron wale kasbe', 'Rajasthan ke Shekhawati mein vyapaariyon ki haveliyon ki deewarein chitron se bhari hain. Haathi aur raaja ke saath wahan rail gaadi aur motor car bhi mil jaati hai.'],
    ['Ped ke neeche ka chabutra', 'Bahut se gaanv mein bade ped ke neeche ek chabutra hota hai. Koi diya rakh jaata hai, koi matka bhar jaata hai, aur thaka hua musafir kisi ka bhi ho, baith jaata hai.'],
    ['Sarson ka peela mausam', 'Sardiyon mein Rajasthan, Haryana aur Punjab ke khet sarson se peele ho jaate hain. Rajasthan desh mein sabse zyada sarson ugata hai.'],
  ],
  rules: `<details class="rules" data-keep><summary>Pagdandi kaise khelte hain</summary><ul>
  <li><b>Jeet:</b> thaili khaali hone tak jiske sabse zyada points. Naksha sabka ek hi hai, aur sabko barabar tile milti hain: kul ${drawsFor(2)}, quick game mein ${drawsFor(2, true)} (5 khiladi ho toh 35).</li>
  <li><b>Tumhari baari:</b> jo tile mili, use naksha se sata ke lagao. Har kinara mile: raaste se raasta, kasbe se kasba, khet se khet. Jo tile kahin na lage, woh thaili mein sabse neeche jaati hai aur doosri milti hai.</li>
  <li><b>Saathi:</b> tumhare paas ${HELPERS} hain. Tile lagane ke baad ek ko usi tile pe khada kar sakte ho: raaste, kasbe, chabutre ya khet pe. Bas us poore raaste, kasbe ya khet mein pehle se kisi ka saathi na ho.</li>
  <li><b>Raasta:</b> har tile ka ${pt(ROAD)}. Dono sire chauraahe, kasbe, chabutre ya kuen pe ruk jaayein, ya raasta gol ghoom ke mil jaaye, toh poora. Pul pe do raaste upar neeche se nikalte hain, judte nahi.</li>
  <li><b>Kasba:</b> deewar chaaron taraf se band hote hi har tile ke ${TOWN} points, aur har mandi ke ${MARKET} extra. End tak adhoora raha toh har tile ka ${TOWN_OPEN} aur har mandi ka ${MARKET_OPEN}.</li>
  <li><b>Chabutra:</b> aas paas ki 8 jagah bhar jaayein toh ${SHRINE} points. End tak adhoora raha toh apni tile ka 1 aur har padosi tile ka 1.</li>
  <li><b>Ghar wapsi:</b> raasta, kasba ya chabutra poora hote hi points milte hain aur saathi ghar laut aate hain. Kabhi do jagah jud jaati hain aur dono mein saathi hote hain. Tab jiske zyada saathi, saare points uske. Barabar hon toh sabko poore points.</li>
  <li><b>Khet:</b> yahan ka saathi game ke end tak rukta hai. Phir us khet se sate har poore kasbe ke ${FIELD} points. Raaste aur kasbe khet ko baant dete hain. Quick game mein khet pe saathi nahi khade hote.</li>
  <li><b>End mein barabari:</b> jeet uski, jise kasbon se zyada points mile.</li></ul></details>`,
  // the app's pop-ups (server errors) and suggested moves
  exact: [
    ['The game is over.', 'Game khatam ho gaya.'], ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'], ['Unknown move.', 'Yeh chaal nahi chalti.'],
    ['There is already a tile there.', 'Wahan pehle se ek tile hai.'], ['A tile has to touch the map.', 'Tile ko naksha se sata ke lagao.'], ["The sides don't match there.", 'Wahan kinare nahi milte.'],
    ['There is no such place on this tile.', 'Is tile pe aisi jagah nahi hai.'], ['There are no field helpers in a quick game.', 'Quick game mein khet pe saathi nahi khade hote.'], ['All your helpers are on the map.', 'Tumhare saare saathi naksha pe hain.'],
    ['Someone is already on that road.', 'Us raaste pe pehle se kisi ka saathi hai.'], ['Someone is already on that town.', 'Us kasbe mein pehle se kisi ka saathi hai.'], ['Someone is already on that shrine.', 'Us chabutre pe pehle se kisi ka saathi hai.'], ['Someone is already on that field.', 'Us khet mein pehle se kisi ka saathi hai.'],
  ],
  patterns: [
    ['(\\d+) right', '$1 daayein'], ['(\\d+) left', '$1 baayein'], ['(\\d+) up\\b', '$1 upar'], ['(\\d+) down', '$1 neeche'],
    [': no helper', ': saathi nahi'], [': helper on the road', ': saathi raaste pe'], [': helper on the town', ': saathi kasbe mein'], [': helper on the shrine', ': saathi chabutre pe'], [': helper on the field', ': saathi khet mein'],
    [', (\\d+) (points?) now$', ', abhi $1 $2'],
  ],
  words: [],
};
