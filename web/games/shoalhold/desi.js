// Desi Tadka look for Shoalhold: "Majuli", kisaan parivaar on the river islands of the Brahmaputra in Assam. Same
// rules and numbers; only names, words, stories and colours change (see view.js). Hinglish in Roman script with a
// Hindi sentence flow (docs/WORDS.md): tum for the player, no gender guesses for other players.
// settler = kisaan, hut = chang ghar, reeds = kaans, firm ground = pakki zameen, island = taapu, current = bahaav, push = zor.
import { STEPS, CROWD, HUT_WORTH, STEADY, STRONG, SETTLERS, HUTS, RIVER_PUSH, DIR_NAME } from './engine.js?v=my15km15';

const DIR = ['East', 'South-East', 'South-West', 'West', 'North-West', 'North-East'];
const both = xs => xs.filter(Boolean).join(' aur ');

export const DESI = {
  title: 'Majuli', dir: DIR, strength: ['', 'halka', 'medium', 'tez'], and: 'aur',
  roundOf: (r, n) => `Round ${r}/${n}`, scoresIn: k => (k === 0 ? 'is round ke baad points milenge' : `${k + 1} round baad points milenge`),
  yourTurn: n => `Tumhari baari: ${n} kaam baaki`, turnOf: name => `Ab ${name} ki baari`, turnOfHint: 'Tab tak neeche forecast dekh lo.',
  tideYou: 'Ek bahaav card khelo', tideYouHint: 'Sab chupke se ek card khelte hain. Card dabao, dikhega usse kya hoga.',
  tideWait: n => `Abhi ${n} aur soch rahe hain…`, tideWaitHint: 'Tumhara card pakka. Sabke card ek saath khulenge.',
  watching: 'Tum yeh game dekh rahe ho.', sending: 'Bhej rahe hain…', over: 'Nadi shaant ho gayi',
  points: 'points', supply: n => `naav mein ${n} kisaan`, hutsLeft: n => `${n} chang ghar baaki`,
  act: { land: 'Utaaro', move: 'Chalo', reeds: 'Kaans', hut: 'Ghar' }, end: 'Baari khatam',
  hint: {
    land: 'Kinare ka koi tile dabao, naav se ek kisaan wahan utrega.', move: 'Pehle apne kisaan dabao, phir woh tile jahan jaana hai.',
    reeds: 'Jis ret pe tumhara kisaan khada hai, use dabao. Kaans lagte hi zameen pakki, ek kataav aur jhel legi.',
    hut: `Jis pakki zameen pe tumhara kisaan khada hai, use dabao. Ek chang ghar ${HUT_WORTH} logon ke barabar.`,
    to: (n, name) => `${name} se ${n} kisaan chalenge. Kahan jaana hai, woh tile dabao.`,
  },
  noGo: { land: 'Utaarne ko kisaan nahi, ya jagah nahi.', move: 'Abhi tumhara koi kisaan kahin nahi ja sakta.', reeds: 'Tumhara koi kisaan ret pe nahi khada.', hut: 'Pakki zameen pe ek kisaan chahiye, aur ek chang ghar baaki.' },
  howMany: 'Kitne kisaan chalenge', cancel: 'Rehne do',
  boardH: 'Brahmaputra', river: 'Nadi', riverPush: d => `Nadi ka apna zor: ${d} ki taraf, ${RIVER_PUSH}`,
  landName: ['paani', 'ret', 'pakki zameen'],
  hexLabel: (name, land, who, mode) => `${name}, ${land}${who ? `: ${who}` : ''}.${mode ? ` ${mode}` : ''}`,
  doHere: { land: 'Yahan utaaro.', move: 'Yahan aa jao.', from: 'Yahan se chalo.', reeds: 'Yahan kaans lagao.', hut: 'Yahan chang ghar banao.' },
  whoMen: (name, n) => `${name} ${n}`, whoHut: name => `${name} ka chang ghar`, nobody: 'yahan koi nahi',
  hexInfo: (name, land, size, who) => `<b>${name}</b>: ${land}, ${size} tile ka taapu. ${who}.`,
  fcH: 'Forecast', fcHint: 'Disha aur zor chuno, dikhega ki aisa bahaav kya karega.',
  fcDir: d => `Bahaav ${d} ki taraf`, fcOff: 'Hatao', fcTitle: (d, s) => `${d}, ${s}`,
  fcText: (washed, worn, men, huts) => `${washed ? `${washed} tile kat ke ${washed === 1 ? 'behega aur taapu ke us paar jamega' : 'behenge aur taapu ke us paar jamenge'}.` : 'Koi zameen nahi kategi.'}${worn ? ` ${worn === 1 ? '1 pakka tile phir ret ho jaayega' : `${worn} pakke tile phir ret ho jaayenge`}.` : ''}${men || huts ? ` Tumhara nuksaan: ${both([men ? `${men} kisaan` : '', huts ? `${huts} chang ghar` : ''])}.` : ''}`,
  still: 'Thehra paani: kuch nahi hilega.', keyWash: 'kat jaayega', keyWorn: 'ret ban jaayega', keyGrown: 'nayi ret',
  handH: 'Tumhare bahaav card', cardLabel: (d, s) => `${d}, zor ${s}`, cardSolo: t => `Sirf nadi ka zor jude toh: ${t}.`,
  play: 'Yeh card khelo', handHint: 'Sabki baari ke baad ek card khelna hai. Card dabao, dikhega usse kya hoga.',
  tideH: r => `Round ${r} ka bahaav`, riverRow: 'Nadi', ran: (d, s) => `Bahaav ${d} ki taraf: ${s}`, ranStill: 'Sab zor kat gaye: thehra paani',
  lost: (name, men, huts) => `${name} ka nuksaan: ${both([men ? `${men} kisaan` : '', huts ? `${huts} chang ghar` : ''])}`, noLoss: 'Kisi ka kuch nahi gaya.',
  scored: n => `Points ka hisaab ${n}/3`,
  players: 'Parivaar', islesH: 'Abhi hisaab ho toh', isle: (name, n) => `${name} · ${n} tile`, empty: 'abhi koi nahi',
  you: 'Tum', bot: 'Bot', offline: 'Offline', acting: 'baari chal rahi hai', picked: 'card khel diya', picking: 'card chun rahe hain…', stock: (m, h) => `naav mein ${m} · chang ghar ${h}`,
  storiesH: 'Majuli ki kahaniyan', logH: 'Nadi ki khabar', close: 'Band karo',
  logRound: (r, d) => `Round ${r}: nadi ka zor ${d} ki taraf.`, logLand: (n, h) => `${n} ne ${h} pe ek kisaan utaara.`,
  logMove: (n, k, a, b) => `${n} ne ${k} kisaan ${a} se ${b} bheje.`, logReeds: (n, h) => `${n} ne ${h} pe kaans lagaya.`, logHut: (n, h) => `${n} ne ${h} pe chang ghar banaya.`,
  logRest: n => `${n} ne baari jaldi khatam ki.`, logTide: (d, s, w) => `Bahaav ${d} ki taraf, ${s}: ${w ? `${w} tile kat gaye` : 'zameen tiki rahi'}.`,
  logStill: 'Thehra paani: kuch nahi hila.', logScore: (n, parts) => `Hisaab ${n}: ${parts}.`, logEnd: 'Nadi shaant. Game khatam.',
  note: n => `${n} round ke baad points.`, detail: n => `aakhir mein taapuon pe ${n} log`,
  prologue: 'Assam mein Brahmaputra ke beech Majuli hai, duniya ka sabse bada nadi ka taapu. Yahan zameen kabhi pakki nahi hoti: har barsaat mein nadi ek kinaara kaat leti hai aur kahin aur nayi ret bichha deti hai. Kisaan parivaar naav mein beej, baans aur kaans leke nikalte hain, jahan sookhi zameen dikhe wahan bas jaate hain, aur ek aankh hamesha paani pe rakhte hain. Zameen toh khiskegi. Hunar yeh jaanne mein hai ki kidhar.',
  stories: [
    ['Khiskati ret', 'Majuli duniya ka sabse bada nadi ka taapu maana jaata hai. Purane survey mein yeh 1,200 square kilometre se bada tha. Nadi ke kataav se ab aadhe se bhi kam bacha hai.'],
    ['Ret pe jungle', 'Majuli ke paas, 1979 mein, ek ladke ne khaali ret pe ped lagana shuru kiya. Barson mein woh ret Molai jungle ban gayi, jahan ab haathi aur hiran bhi aate hain. Jadein ret ko pakad leti hain.'],
    ['Paani ke upar ghar', 'Mising log baans ke khambon pe chang ghar banate hain. Baadh aaye toh paani neeche se nikal jaata hai, aur parivaar upar sookha rehta hai.'],
    ['Nadi jo uth gayi', '1950 mein Assam mein bahut bada bhookamp aaya. Pahadon se itni mitti aur ret Brahmaputra mein aayi ki nadi ka tal hi upar uth gaya, aur uske baad kinaare aur tezi se katne lage.'],
  ],
  rules: `<details class="rules" data-keep><summary>Majuli kaise khelte hain</summary><ul>
  <li><b>Jeet:</b> taapuon pe sabse zyada log rakho aur sabse zyada points jodo. Poore game mein teen baar hisaab hota hai, barabar faasle pe.</li>
  <li><b>Tumhari baari: ${STEPS} kaam</b>, jo chaaho. Kisi bhi kinare pe naav se ek kisaan <b>utaaro</b>. Usi taapu pe apne kisaan ek tile se doosre pe <b>le jao</b>. Apne kisaan ke neeche ki ret pe <b>kaans</b> lagao. Apne kisaan ke neeche ki pakki zameen pe <b>chang ghar</b> banao.</li>
  <li>Ek tile pe sabke milake ${CROWD} kisaan, aur ek ghar. Tumhare paas ${SETTLERS} kisaan aur ${HUTS} chang ghar hain. Ek chang ghar ${HUT_WORTH} logon ke barabar hai, aur hilta nahi.</li>
  <li><b>Bahaav:</b> sabki baari ke baad sab chupke se ek card khelte hain: ek disha aur 1 se 3 tak zor. Nadi apna zor ${RIVER_PUSH} jodti hai, jo round ke shuru se dikhta hai.</li>
  <li>Ulte zor ek doosre ko kaat dete hain. Jo sabse bada zor bacha, wahi bahaav: ${STEADY - 1} tak <b>halka</b>, ${STEADY} ya ${STRONG - 1} <b>medium</b>, ${STRONG} ya zyada <b>tez</b>. Barabari ho toh nadi ki disha ke sabse paas wala, pehle clockwise.</li>
  <li>Zameen tab katti hai jab bahaav ki taraf wale tile pe paani ho. Tez bahaav ko itna kaafi hai. Medium ko uske bagal mein ek taraf aur paani chahiye, halke ko dono taraf.</li>
  <li>Kati hui ret behke taapu ke paar jaati hai aur wahan pehle paani pe jam jaati hai. Board ke bahar nikli toh usi line ke doosre sire se laut aati hai. Pakki zameen kate toh ret ban jaati hai.</li>
  <li>Kati zameen ke kisaan wapas apni naav mein. Wahan ka chang ghar gaya.</li>
  <li><b>Hisaab:</b> taapu pe jiske sabse zyada log, use taapu ke jitne tile utne points. Doosre number ko aadhe (neeche round). Pehle number pe barabari ho toh sabko aadhe, aur doosra number koi nahi. Doosre pe barabari ho toh sabko aadhe.</li>
  <li>Pehle round ke baad jiske sabse zyada points, uski baari pehle. Aakhir mein barabari ho toh jeet uski jiske taapuon pe zyada log.</li></ul></details>`,
  // the app's pop-ups (server errors) and suggested moves
  exact: [
    ['The game is over.', 'Game khatam ho gaya.'], ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'], ['Unknown move.', 'Yeh chaal nahi chalti.'],
    ['Settlers need land under their feet.', 'Kisaan ko khade hone ke liye zameen chahiye.'], ['Boats land on a shore: pick a hex with water beside it.', 'Naav kinare pe hi lagti hai: aisa tile chuno jiske bagal mein paani ho.'],
    ['All your settlers are on the islands already.', 'Tumhare saare kisaan pehle se taapuon pe hain.'], [`That hex is full: ${CROWD} settlers at most.`, `Yeh tile bhar gaya: zyada se zyada ${CROWD} kisaan.`],
    ['You have no settlers there to move.', 'Wahan tumhara koi kisaan nahi hai.'], ['Settlers walk on land: stay on the same island.', 'Kisaan paidal chalte hain: usi taapu pe raho.'],
    ['Reeds are planted on sand.', 'Kaans sirf ret pe lagta hai.'], ['You need a settler there to do that.', 'Uske liye wahan tumhara ek kisaan chahiye.'],
    ['A hut needs firm ground: plant reeds first.', 'Chang ghar ke liye pakki zameen chahiye: pehle kaans lagao.'], ['There is a hut there already.', 'Wahan pehle se ek chang ghar hai.'], ['You have no huts left to build.', 'Tumhare saare chang ghar ban chuke.'],
    ['The turns are done: play a current card.', 'Sabki baari ho gayi: ab bahaav card khelo.'], ['That card is not in your hand.', 'Yeh card tumhare haath mein nahi hai.'], ['Current cards are played after everyone has had a turn.', 'Bahaav card sabki baari ke baad khelte hain.'],
    ['End the turn', 'Baari khatam karo'],
  ],
  patterns: [
    ['^Land a settler on (\\w+) \\(island of (\\d+)\\)$', '$1 pe ek kisaan utaaro ($2 tile ka taapu)'],
    ['^Move (\\d+) from (\\w+) to (\\w+)$', '$2 se $1 kisaan $3 bhejo'],
    ['^Plant reeds on (\\w+)$', '$1 pe kaans lagao'], ['^Build a hut on (\\w+)$', '$1 pe chang ghar banao'],
    ['^Play the current card (.+) (\\d)$', 'Bahaav card khelo: $1, zor $2'],
  ],
  words: DIR_NAME.map((n, i) => [n, DIR[i]]),
};
