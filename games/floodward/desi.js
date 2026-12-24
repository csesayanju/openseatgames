// Desi Tadka look for Floodward: "Baandh", the embankments of the Kosi in north Bihar. Same rules and cards;
// only names, words, stories and colours change (see view.js CLASSIC for every key). Hinglish in Roman script,
// tum for the player (see docs/WORDS.md). exact/patterns/words reword the server's messages and suggested picks.
import { HIGH, DRY_POINTS, VILLAGES as NV } from './engine.js?v=my15j0yv';

const PROLOGUE = 'Nepal ke pahadon se utarti Kosi ko log "Bihar ka shok" kehte hain, kyunki har barsaat yeh apna raasta badal leti hai. Pichhle do sau saalon mein yeh sau kilometre se zyada pashchim khisak chuki hai. Agast 2008 mein Kusaha ke paas iska baandh toota aur nadi ek purane raaste pe beh nikli; lakhon log ghar chhodne pe majboor hue. Aaj bhi baandh ke gaon raat bhar pehra dete hain. Baarish mein awaaz nahi pahunchti, toh toli laltain se baat karti hai: laltain uthao aur batao ki tumhare paas kya hai.';

const LORE = {
  sand: ['Bori', 'Baandh pe balu ki bori aadhi ya do-tihai hi bhari jaati hai, taaki woh chapti lete aur agli bori uske upar eent ki tarah chadhe. Thasthas bhari gol bori ke beech jagah reh jaati hai, aur paani wahi dhoondh leta hai.', 'Jahan nadi ko bori chahiye, wahan poori. Baaki jagah aadhi.'],
  boat: ['Naav', 'Kosi ke gaon mein baadh aate hi mallah apni naav lekar nikal padte hain. 2018 ki Kerala baadh mein bhi machhuaron ne apni naavein andar tak laakar hazaaron logon ko bachaya tha.', 'Jahan nadi ko naav chahiye, wahan poori. Baaki jagah aadhi.'],
  medic: ['Dawai', 'Baadh ke baad ganda paani baadh se bhi zyada bimaar karta hai. 1971 mein sharanarthi shivir mein doctoron ne dikhaya ki saaf paani, namak aur cheeni ka ghol, yaani ORS, haize ke zyadatar mareezon ki jaan bacha leta hai.', 'Jahan nadi ko dawai chahiye, wahan poori. Baaki jagah aadhi.'],
  grain: ['Anaaj', 'Baadh ke dinon mein sattu aur chooda sabse kaam aate hain: na aag chahiye, na chulha. Paani mein ghol ke ya dahi-gud ke saath kha lo, aur din nikal jaata hai.', 'Jahan nadi ko anaaj chahiye, wahan poora. Baaki jagah aadha.'],
  lamp: ['Laltain', 'Laltain ka sheesha hawa aur baarish mein bhi lau ko bujhne nahi deta. Bijli aane se pehle gaon ke har ghar, har naav aur har railway crossing pe yahi jalti thi.', `Laltain tumhare ek patte ki cheez batati hai, aur lau: ${HIGH} ya 4 pe tez, 1 ya 2 pe dheemi. Jhooth nahi bolti, par tumhe baandhti bhi nahi.`],
  granary: ['Kothi', 'Mithila aur Kosi ke gaon mein anaaj mitti ki kothi mein rakha jaata hai: aurtein ise haath se banaati hain, upar se daalo aur neeche ke chhed se nikaalo. Chuhe aur seelan dono door rehte hain.', 'Jo patta abhi kaam ka nahi, kothi mein daalo. Aakhir mein har ek ka 1 point.'],
};

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export const DESI = {
  title: 'Baandh',
  kinds: { sand: 'Bori', boat: 'Naav', medic: 'Dawai', grain: 'Anaaj' },
  villages: ['Balua Tola', 'Pipra Ghat', 'Machhua', 'Bansbari', 'Naya Tola', 'Semra', 'Kamla Ghat', 'Daha Dih'],
  river: 'Kosi', upstream: 'Upar pahad', downstream: 'Neeche Ganga ki taraf',
  hand: 'Tumhare patte', crew: 'Baandh ki toli', log: 'Nadi ki khabar', granary: 'Kothi', lastTide: 'Pichhli lehar',
  high: 'Tez lau', low: 'Dheemi lau', dark: 'Bujhi laltain',
  tideOf: (t, n) => `Lehar ${t} / ${n}`,
  dryOf: (d, k) => `${d} gaon sookhe · ${k} bachane hain`,
  phaseLamp: 'Laltain jalao', phaseHelp: 'Madad bhejo',
  hintLamp: `Pehle ek patta dabao, phir woh gaon jahan paani chadh raha hai. Laltain us patte ki cheez dikhati hai, aur lau: ${HIGH} ya zyada pe tez, usse kam pe dheemi.`,
  hintHelp: 'Ek patta dabao, phir koi gaon ya kothi. Sabke patte ek saath khulenge.',
  waitLamp: 'Tumhari laltain jal gayi. Baaki toli ka intezaar hai.', waitHelp: 'Tumhara patta chala gaya. Baaki toli ka intezaar hai.',
  watching: 'Tum yeh game dekh rahe ho.',
  lightBtn: 'Laltain jalao', darkBtn: 'Bujhi rakho', sendBtn: 'Bhejo', storeBtn: 'Kothi mein',
  pickCard: 'Pehle ek patta dabao.', pickVillage: 'Ab ek gaon dabao.',
  needs: n => `${n} chahiye`, spill: 'Upar ka paani', flooded: 'Doob gaya', calm: 'Shaant', heldN: n => (n ? `${n} baar bacha` : ''),
  cardLabel: (k, v) => `${k} ${v}`,
  lampLabel: (who, k, high) => `${who ? who + ': ' : ''}${k}, ${high ? 'tez lau' : 'dheemi lau'}`,
  villageLabel: (name, state) => `${name}, ${state}`,
  threatState: (k, n, spill) => `nadi ko ${k} ${n} chahiye${spill ? ', upar se paani aaya hai' : ''}`,
  lampsHere: n => `${n} laltain`,
  cards: n => plural(n, 'patta', 'patte'),
  picked: 'Chun liya', choosing: 'Soch rahe hain…', you: 'Tum', bot: 'Bot', offline: 'Offline',
  yourLamp: 'Tumhari laltain', yourCard: 'Tumhara patta',
  stored: n => `Kothi mein ${n}`,
  total: (got, need) => `${got} / ${need}`,
  held: 'Bach gaya', flood: 'Doob gaya', spillTo: (n, v) => `${n} paani aage ${v} ki taraf`, toSea: 'Paani Ganga mein utar gaya',
  logTide: (t, list) => `Lehar ${t}: ${list} mein paani chadh raha hai.`,
  logLamps: n => (n ? `${n} laltain jali.` : 'Saari laltain bujhi rahi.'),
  logHeld: (v, got, need) => `${v} bach gaya (${got} / ${need}).`,
  logFlood: (v, got, need) => `${v} doob gaya (${got} / ${need}).`,
  logSpill: (v, n) => `Paani aage ${v} ki taraf badha (+${n}).`,
  logStore: n => `${plural(n, 'patta', 'patte')} kothi mein gaye.`,
  logShuffle: 'Chale hue patte phir se phete gaye.',
  wonTitle: 'Baandh tika raha', lostTitle: 'Kosi jeet gayi',
  won: d => `Barsaat khatam, aur ${d} gaon sookhe hain.`,
  lost: (d, k) => `Sirf ${d} gaon sookhe bache; ${k} chahiye the.`,
  note: (d, g) => `${d} sookhe gaon × ${DRY_POINTS} + kothi mein ${g}.`,
  detail: r => `${r.dry} gaon sookhe · kothi mein ${r.stored}`,
  close: 'Band karo',
  rules: k => `<details class="rules" data-keep><summary>Baandh kaise khelte hain</summary><ul>
  <li><b>Jeet:</b> tum sab ek hi toli ho. Aakhri lehar tak ${NV} mein se kam se kam <b>${k}</b> gaon sookhe rakho, toh sab saath mein jeetoge.</li>
  <li>Har lehar mein Kosi kuch gaon pe chadhti hai. Har gaon ko ek cheez chahiye (bori, naav, dawai ya anaaj), aur utni taakat.</li>
  <li><b>Pehle laltain.</b> Sab ek saath ek gaon pe laltain jalate hain, apne kisi patte ki cheez dikha ke: ${HIGH} ya 4 pe tez lau, 1 ya 2 pe dheemi lau. Ya bujhi rakho. Laltain jhooth nahi bolti, par tumhe baandhti bhi nahi.</li>
  <li><b>Phir madad.</b> Sab chupke se ek patta kisi gaon ko bhejte hain, ya kothi mein daalte hain. Saare patte ek saath khulte hain.</li>
  <li>Madad zaroorat tak pahunchi toh gaon bach gaya. Galat cheez ka patta aadha ginta hai, aur aadhe ko poora maano: 3 ka aadha 2.</li>
  <li>Jo gaon nahi bacha, woh hamesha ke liye doob gaya, aur jitna paani kam pada, woh agli lehar mein neeche ke agle sookhe gaon pe chadhta hai.</li>
  <li>Toli ka score: har sookhe gaon ke ${DRY_POINTS}, kothi ke har patte ka 1.</li></ul></details>`,
  prologue: PROLOGUE, lore: LORE,
  // the server's messages and the suggested picks (engine.js describe), in Hinglish
  exact: [
    ['The river has gone down. The game is over.', 'Paani utar gaya. Game khatam.'],
    ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'], ['Unknown move.', 'Yeh chaal nahi chalti.'],
    ['Light your lamp on a village the river is rising at.', 'Laltain usi gaon pe jalao jahan paani chadh raha hai.'],
    ['A lamp must match a card in your hand.', 'Laltain tumhare kisi patte se milni chahiye.'],
    ['First light a lamp, or keep it dark.', 'Pehle laltain jalao, ya bujhi rakho.'],
    ['Send a card, or put one in the granary.', 'Ek patta bhejo, ya kothi mein daalo.'],
    ["That card isn't in your hand.", 'Yeh patta tumhare haath mein nahi hai.'],
    ['Send help to a village the river is rising at.', 'Madad usi gaon ko bhejo jahan paani chadh raha hai.'],
    ['Keep your lamp dark', 'Laltain bujhi rakho'],
  ],
  patterns: [
    ['^Light a high (.+) lamp at (.+)$', '$2 pe $1 ki laltain jalao, tez lau'],
    ['^Light a low (.+) lamp at (.+)$', '$2 pe $1 ki laltain jalao, dheemi lau'],
    ['^Put (.+) (\\d+) in the granary$', '$1 $2 kothi mein daalo'],
    ['^Send (.+) (\\d+) to (.+) \\(\\+(\\d+) of (\\d+)\\)$', '$1 $2 $3 bhejo (+$4, chahiye $5)'],
  ],
  words: [
    ['Sandbags', 'Bori'], ['Boats', 'Naav'], ['Medicine', 'Dawai'], ['Grain', 'Anaaj'],
    ['Reedmouth', 'Balua Tola'], ['Willowford', 'Pipra Ghat'], ['Heronby', 'Machhua'], ['Kingfisher Bend', 'Bansbari'],
    ['Mudlark', 'Naya Tola'], ['Saltmarsh', 'Semra'], ['Ferrygate', 'Kamla Ghat'], ['Lowtide', 'Daha Dih'],
  ],
};
