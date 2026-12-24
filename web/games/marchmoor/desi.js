// Desi Tadka look for Marchmoor: "Nagada", gaon ki toliyan nagada bajaate hue pathaar pe jhande gaadne nikli hain. Same
// rules and numbers; only names, words, stories and colours change (see view.js). Hinglish in Roman script with a Hindi
// sentence flow (docs/WORDS.md): tum for the player, no gender guesses for other players. All places are made up.
// region = ilaaka, province = pargana, troops = saathi, attack = dhaava, moorfolk = gaon wale, last march = aakhri kooch,
// drum = Dhol, pipes = Shehnai, banner = Jhanda, goose = Mor.
import { PROVINCES, REGIONS, ROUNDS, QUICK_ROUNDS, LAND, CROWN, CARDS, SAME, MIXED, HAND_MAX, PER_TROOP, MIN_TROOPS, BACK_TROOPS, FOLK_TROOPS } from './engine.js?v=my15km15';

const aur = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} aur ${xs[xs.length - 1]}`);
const REG = ['Kesarpur', 'Bulbulia', 'Machhera', 'Panchakki', 'Hansgaon', 'Hawadol', 'Tilakpur', 'Kamalsar', 'Bagulia', 'Titarpur', 'Imlikhet', 'Jugnuha', 'Pattharia', 'Baajgarh', 'Kulhadpur', 'Ghasola', 'Silbatta', 'Mukutgarh', 'Garajpur',
  'Dhundhila', 'Kaisara', 'Bakripur', 'Namakpur', 'Patangia', 'Mehndipur', 'Jamunia', 'Lomdia', 'Seepia', 'Kankaria', 'Bajrapur', 'Shahadpur', 'Kantila', 'Bhedola', 'Diyagarh'];
const PROV = ['Kesaria', 'Taalpur', 'Hariyali', 'Patthargarh', 'Namaksar', 'Phoolwari'];
const CARD = { drum: 'Dhol', pipe: 'Shehnai', flag: 'Jhanda', goose: 'Mor' };

export const DESI = {
  title: 'Nagada', region: REG, prov: PROV, folk: 'gaon wale', card: CARD,
  roundOf: (a, b) => `${b} mein se round ${a}`, yourTurn: 'Tumhari baari', turnOf: n => `${n} ki baari`, watching: 'Tum yeh game dekh rahe ho.', waitHint: 'Tab tak map dekh lo, agli chaal soch lo.', sending: 'Bhej rahe hain…', over: n => `Pathaar pe ${n} ki jeet`,
  how: { points: 'Aakhri round khatam, saari zameen gin li gayi.', crown: `Baari shuru hote hi ${CROWN} ya zyada ilaake haath mein the.`, all: 'Baaki kisi ke paas ek bhi ilaaka nahi bacha.' },
  placeYou: n => `${n} saathi utaaro`, placeHint: 'Apna ek ilaaka dabao. Padosi ke bagal wala sabse kaam ka hai.', mustSet: `${HAND_MAX} ya zyada card ho gaye: pehle ek set do.`, setFirst: 'Tumhare paas ek set hai. Saathi utaarne se pehle hi de do.',
  gain: (t, land, extra) => `${t} saathi: ${land} ilaakon ke ${t - extra}${extra ? `, poore pargane ke ${extra}` : ''}.`,
  fightYou: 'Dhaava bolo, ya baari khatam karo', fightHint: 'Padosi ka ilaaka dabao aur dhaava bolo. Is baari ek bhi jeeta toh ek card pakka.', fightTook: 'Ilaaka jeet liya, ab baari ke ant mein ek card tumhara.', noFight: 'Pahunch mein koi nahi. Aakhri kooch karo, ya baari khatam.',
  followYou: r => `${r} ab tumhara`, followHint: r => `${r} se aur kitne saathi aayenge?`, moveYou: 'Ek aakhri kooch', moveHint: 'Pehle woh ilaaka dabao jahan se nikalna hai, phir jahan jaana hai. Raasta tumhari apni zameen se ho, aur iske baad baari khatam.',
  backYou: 'Tum wapas aa gaye!', backHint: n => `Nishaan wala koi ilaaka dabao, ${n} saathi wahin utrenge.`,
  mapH: 'Pathaar ka map', label: (r, p, who, n) => `${r}, pargana ${p}: ${who}, ${n} saathi`, zoom: 'Map bada karo', unzoom: 'Poora map',
  verb: { place: 'Yahan saathi utaaro', back: 'Yahan wapas aao', from: 'Yahan se kooch', to: 'Yahan tak kooch', attack: 'Dhaava bolo', pick: 'Yahan se dhaava' },
  arrow: (a, na, b, nb) => `${a} (${na}) → ${b} (${nb})`, chance: p => `Jeetne ka chance: kareeb ${p}%`, again: 'Ek baar paasa phenkne ke liye wahi ilaaka phir dabao.', confirm: 'Phir se dabao, ya button.', pickTarget: r => `${r} se: ab ek padosi dabao.`, pickMove: r => `${r} se: ab dabao kahan jaana hai.`,
  btn: { place: (n, r) => `${r} mein ${n} utaaro`, back: r => `${r} mein utro`, once: 'Ek baar paasa', all: 'Faisla hone tak', follow: n => (n ? `${n} aur bhejo` : 'Baaki wahin rahein'), move: n => `${n} ko bhejo, baari khatam`, last: 'Aakhri kooch', attack: 'Wapas dhaave pe', end: 'Baari khatam', cancel: 'Rehne do', max: n => `Saare ${n}`, none: 'Koi nahi', less: 'Ek kam', more: 'Ek zyada' },
  troops: n => `${n} saathi`, count: 'Kitne saathi',
  fight: (a, b, r) => `${r} pe ${a} ka dhaava, saamne ${b}`, lost: (n, k) => `${n} ${k} gaye`, held: r => `${r} bach gaya.`, fell: r => `${r} haath se gaya.`, dice: (n, xs) => `${n} ke paase: ${xs.join(', ')}`, rolls: n => (n > 1 ? `${n} mein se aakhri baar` : ''),
  cardsH: n => `Tumhare card: ${n}`, noCards: 'Abhi koi nahi. Baari mein ek bhi ilaaka jeeto, ek card milega.', setsHint: `Teen ek jaise: ${SAME} saathi. Teeno alag: ${MIXED}. Mor kisi ke bhi saath chalta hai.`, setBtn: (xs, w) => `${xs.join(', ')} do, ${w} saathi lo`, setNow: 'Set baari ke shuru mein diya jaata hai.', noSet: 'Abhi set nahi bana.',
  players: 'Players', bot: 'Bot', you: 'Tum', offline: 'Offline', acting: 'baari chal rahi hai', points: 'points', land: n => `${n} ${n === 1 ? 'ilaaka' : 'ilaake'}`, cards: n => `${n} card`, next: n => `agli ginti mein +${n}`,
  provH: 'Pargane', provHint: 'Poora pargana tumhara, toh extra points bhi, extra saathi bhi. Dabao, map pe dikhega.', mine: (a, b) => `${b} mein se ${a} tumhare`, heldBy: n => `poora ${n} ke paas`, open: 'poora kisi ke paas nahi', show: (p, b) => `${p} dikhao, extra ${b}`,
  logH: 'Pathaar ki khabar', storiesH: 'Nagade ke kisse', close: 'Band karo',
  log: {
    begin: n => `Nagade baj uthe! Pehli baari ${n} ki.`, turn: (n, t, p) => `Ab ${n} ki baari: ${p ? `${p} points aur ` : ''}${t} naye saathi.`, landless: n => `${n} ke paas zameen nahi, par isi baari mein wapsi.`, back: (n, r) => `${n} ki wapsi: ${r}.`,
    set: (n, w) => `${n} ne teen card diye, ${w} saathi liye.`, place: (n, k, r) => `${n} ne ${r} mein ${k} saathi utaare.`, won: (n, r, q, la, ld) => `${n} ne ${r} jeeta, pehle ${q} ka tha (${la} gaye, ${ld} hataye).`, held: (n, r, q, la, ld) => `${r} pe ${n} ka dhaava, par ${q} ne bacha liya (${la} gaye, ${ld} hataye).`,
    out: (n, q, k) => `${q} ki zameen khatam. ${k ? `${k} card ab ${n} ke` : 'Card ek bhi nahi tha'}. ${q} ki wapsi agli baari mein.`, move: (n, k, a, b) => `${n} ne ${k} saathi bheje: ${a} se ${b}.`, card: (n, c) => `${n} ko ek card mila${c ? `: ${c}` : ''}.`, count: xs => `Aakhri ginti: ${xs}.`, over: (n, p) => `${p} points ke saath ${n} ki jeet!`,
  },
  detail: (l, p, t, crown) => [`${l} ${l === 1 ? 'ilaaka' : 'ilaake'}`, p ? `${p} ${p === 1 ? 'pargana' : 'pargane'}` : '', `${t} saathi`, crown ? 'seedhe pathaar jeeta' : ''].filter(Boolean).join(' · '), note: n => `${n} round ke baad sabse zyada points wale ki jeet.`,
  prologue: 'Fasal kat gayi, haath khaali hain, aur gaon mein kisi se chup nahi baitha jaata. Bas, nagada nikla, jhanda dhula, aur toli chal padi pathaar pe, padosi ki tekri pe apna jhanda lagaane. Shor bahut hota hai, samajhdaari kam. Jo haarta hai woh ghar jaake kheer khaata hai aur do din mein phir haazir. Aakhri round ke baad zameen gini jaati hai, aur jiski sabse zyada, uska nagada saal bhar bajta hai.',
  stories: [
    ['Nagade ki jodi', 'Nagada aksar jodi mein bajta hai: ek bada, gehri awaaz wala, aur ek chhota, teekhi awaaz wala. Khaal ko aanch dikhaate hain, toh sur chadh jaata hai.'],
    ['Shehnai kyun', 'Shehnai ko shubh maana jaata hai, isliye shaadi ho ya mandir, subah usi se shuru hoti hai. Isme phoonk seedhi patti pe lagti hai, aur sur honthon se sambhalta hai.'],
    ['Mor aur baarish', 'Mor ke lambe pankh har saal jhadte hain, baarish ke mausam ke baad, aur phir naye aate hain. Isliye pankh jama karne ke liye mor ko chhedna nahi padta.'],
    ['Dhol ke do sur', 'Dhol ke dono taraf alag awaaz hoti hai: ek taraf moti lakdi se bhaari thaap, doosri taraf patli chhadi se teekhi. Isi se chalne ki taal banti hai.'],
  ],
  rules: `<details class="rules" data-keep><summary>Nagada kaise khelte hain</summary><ul>
  <li><b>Jeet:</b> aakhri round ke baad jiske sabse zyada points. ${aur(Object.keys(ROUNDS).map(n => `${n} players mein ${ROUNDS[n]} round`))}. Quick game mein ${aur(Object.values(QUICK_ROUNDS).map(String))}.</li>
  <li><b>Points:</b> doosre round se, apni har baari ke shuru mein, har ilaake ka 1 point. Jo pargana poora tumhara, uske extra points bhi. Aakhri round ke baad sabki ek ginti aur hoti hai.</li>
  <li><b>Seedhi jeet:</b> baari shuru hote waqt ${LAND} mein se ${CROWN} ilaake tumhare hon, ya baaki kisi ke paas zameen hi na bache.</li>
  <li><b>Naye saathi:</b> har ${PER_TROOP} ilaakon pe 1, kam se kam ${MIN_TROOPS}, aur poore pargane ka extra. Saare apne hi ilaakon mein utaarne hain.</li>
  <li><b>Dhaava:</b> bagal wale ilaake pe, ya naav ke raaste us paar. Chattaan paar nahi hoti. Tum 3 paase tak phenkte ho, par 1 saathi ghar pe rehta hai. Saamne wala 2 tak. Sabse bade paase milaao, phir agle: chhote wale ka ek saathi gaya, barabari pe bachaane wala jeeta. Dono taraf ke paase server phenkta hai. Jitni baar chaaho dhaava bolo, ek-ek baar ya faisla hone tak.</li>
  <li><b>Ilaaka jeeta:</b> jitne paase phenke, kam se kam utne saathi andar jaate hain. Aur bhejna ho toh bhej do.</li>
  <li><b>Card:</b> baari mein ek bhi ilaaka jeeta toh ant mein ek card. Saathi utaarne se pehle set do: teen ek jaise ke ${SAME} saathi, teeno alag ke ${MIXED}. Mor kisi ke bhi saath chalta hai. ${HAND_MAX} card ho gaye toh set dena hi padega. Gaddi mein har tarah ke ${CARDS.drum} card, aur ${CARDS.goose} Mor.</li>
  <li><b>Aakhri kooch:</b> ant mein ek baar, apni hi zameen se jude ek ilaake se doosre mein saathi bhejo. Phir baari khatam.</li>
  <li><b>Koi baahar nahi hota.</b> Kisi ka aakhri ilaaka jeeta toh uske card tumhare. Agli baari mein woh ${BACK_TROOPS} saathi leke lautta hai, wahan jahan map pe sabse kam saathi hain.</li>
  <li><b>Gaon wale</b> us zameen pe hain jo kisi ko nahi mili, har ilaake mein ${FOLK_TROOPS} saathi. Woh apni zameen bachaate hain, dhaava nahi bolte.</li>
  <li><b>Barabari ho toh</b> pehle zyada ilaake, phir zyada saathi. Kuch jagah se shuruaat mushkil hai, isliye kuch players ko shuru mein thode extra saathi milte hain.</li></ul></details>`,
  // the app's pop-ups (server errors) and suggested moves
  exact: [
    ['The game is over.', 'Game khatam ho gaya.'], ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'], ['Unknown move.', 'Yeh chaal nahi chalti.'], ['You can’t do that now.', 'Yeh abhi nahi ho sakta.'],
    ['Come back where the fewest troops are.', 'Wahin laut sakte ho jahan sabse kam saathi hain.'], ['Cards are traded before you place your troops.', 'Card saathi utaarne se pehle diye jaate hain.'], ['Those three cards don’t make a set.', 'In teen card se set nahi banta.'], ['You don’t have those cards.', 'Yeh card tumhare paas nahi hain.'],
    ['First choose where you come back.', 'Pehle chuno kahan lautoge.'], [`With ${HAND_MAX} cards you must trade a set first.`, `${HAND_MAX} card hain, toh pehle ek set do.`], ['Place troops on your own regions.', 'Saathi apne hi ilaake mein utaaro.'], ['You don’t have that many troops to place.', 'Utaarne ke liye itne saathi nahi hain.'],
    ['First choose how many troops march in.', 'Pehle chuno kitne saathi andar jaayenge.'], ['Place all your troops first.', 'Pehle saare saathi utaaro.'], ['One troop has to stay behind.', 'Ek saathi ko ghar pe rehna hoga.'],
    ['The last march goes between two of your own regions.', 'Aakhri kooch apne hi do ilaakon ke beech hota hai.'], ['Those regions aren’t joined by your own land.', 'Yeh ilaake tumhari zameen se jude nahi hain.'], ['Attack from one of your own regions.', 'Dhaava apne ilaake se bolo.'],
    ['Choose a region that isn’t yours.', 'Aisa ilaaka chuno jo tumhara nahi hai.'], ['Those regions don’t touch.', 'Yeh ilaake aapas mein nahi lagte.'], ['You need at least 2 troops to attack: one stays behind.', 'Dhaave ke liye kam se kam 2 saathi chahiye: ek ghar pe rehta hai.'],
    ['Leave the rest where they are', 'Baaki wahin rahein'], ['End your turn', 'Baari khatam karo'],
  ],
  patterns: [
    ['^Come back at (.+)$', '$1 mein wapas aao'], ['^Trade 3 cards for (\\d+) troops$', '3 card do, $1 saathi lo'], ['^Place (\\d+) on (.+)$', '$2 mein $1 saathi utaaro'], ['^Attack (.+) from (.+) until it is decided$', '$2 se $1 pe dhaava, faisla hone tak'], ['^Attack (.+) from (.+)$', '$2 se $1 pe dhaava'],
    ['^March (\\d+) more into (.+)$', '$2 mein $1 saathi aur bhejo'], ['^March (\\d+) from (.+) to (.+) and end your turn$', '$1 saathi $2 se $3 bhejo, baari khatam'],
  ],
  words: [...REGIONS.map((r, i) => [r.name, REG[i]]), ...PROVINCES.map((p, i) => [p.name, PROV[i]])],
};
