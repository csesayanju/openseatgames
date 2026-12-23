// Desi Tadka look for Hopnight: "Dussehra Mela", a night of mela-hopping with friends in Navratri and Dussehra
// week. Same rules and numbers; only names, words, stories and colours change (see view.js). Hinglish in Roman
// script with a Hindi sentence flow (docs/WORDS.md): tum for the player, no gender guesses for other players.
import { FIRST, LONE, STALL_NAME } from './engine.js?v=my0fr5jo';

const hour = h => (h >= 19 ? `shaam ${h - 12} baje` : h >= 12 ? `raat ${h % 12 || 12} baje` : `raat ${h || 12} baje`).replace(/^shaam (9|10|11) /, 'raat $1 ');
const STALL = ['Garba Ground', 'Ravan Maidan', 'Bada Jhoola', 'Chaat Gali', 'Ramleela Manch', 'Chudi Bazaar'];

export const DESI = {
  title: 'Dussehra Mela', stall: STALL, icon: ['dandiya', 'fireworks', 'wheel', 'food', 'stage', 'bangles'],
  hour, hourOf: (r, n) => `Ghanta ${r}/${n}`, lastHour: 'Aakhri ghanta',
  fairH: 'Is ghante khula hai', closedNow: names => `Abhi band: ${names}`, stampsH: 'Tumhari mela diary', loreTip: '· dabao, kahani padho',
  visitors: 'Toli', logH: 'Mela ki khabar', lastH: h => `${h}: kaun kahan gaya`,
  points: 'points', close: 'Band karo', first: `+${FIRST} pehli baar`, yourPick: 'Tumhara stop', yourSign: 'Tumhara message',
  here: 'Yahan pehle se:', signsHere: 'Messages:', nobody: 'Koi nahi aaya',
  pick: 'Kahan chaloge?', pickHint: `Jitne log, utne hisse: points sabmein barabar bantenge. Akele pahunche? +${LONE}.`,
  waiting: n => `Abhi ${n} aur chun rahe hain…`, waitingHint: 'Tumhara stop pakka. Jab tak sab na chun lein, kisi ko nahi dikhega.',
  onShortcut: 'Tumne shortcut liya', onShortcutHint: 'Sabke stop dikhne ke baad tum chunoge.',
  shortcutNow: 'Shortcut: ab chuno', shortcutNowHint: 'Sab kahan gaye, stalls pe dikh raha hai. Jahan fayda ho, wahan jao.',
  othersShortcut: names => `${names} ne shortcut liya`, othersShortcutHint: 'Sabke stop dekh ke, sabse aakhir mein chunenge.',
  watching: 'Tum yeh game dekh rahe ho.', sending: 'Bhej rahe hain…', closedTitle: 'Mela khatam',
  signBtn: 'Group pe message', signCancel: 'Rehne do', signHint: 'Jis stall ka message bhejna hai, use dabao. Sab dekhenge, aur jhooth bhi chalega.',
  signDone: stall => `Tumhara message: "${stall} chalo!"`,
  shortcutBtn: 'Shortcut lo', shortcutUsed: 'Shortcut le liya', shortcutHint: 'Poore game mein ek baar: sab kahan gaye, dekh ke chuno.',
  picked: 'chun liya', picking: 'soch rahe hain…', signTo: stall => `"${stall} chalo!"`, shortcutReady: 'shortcut baaki',
  stamps: n => `${n} stamp`, you: 'Tum', bot: 'Bot', offline: 'Offline',
  each: (n, k) => (k > 1 ? `+${n} har ek` : `+${n}`), lone: 'akele', firstMark: 'pehli baar',
  stallLabel: (name, v, first, mode) => `${name}, ${v} points${first ? `, pehli baar +${FIRST}` : ''}. ${mode === 'sign' ? 'Iska message bhejo.' : 'Yahan chalo.'}`,
  stallShut: (name, v) => `${name}, ${v} points`,
  stampLabel: (name, got) => `${name}: ${got ? 'stamp mil gaya' : 'abhi nahi gaye'}. Iski kahani.`,
  seatLabel: name => name,
  open: h => `Mela ${h} khul gaya.`, sign: (name, stall) => `${name} ka group pe message: "${stall} chalo!"`,
  shortcutLog: names => `${names} ne shortcut liya, sabse aakhir mein chunenge.`, hourLog: (h, parts) => `${h}: ${parts}.`,
  hourPart: (stall, names, pts) => `${stall} pe ${names} (+${pts})`, closed: 'Mela khatam.', and: 'aur',
  note: n => `${n} ghante ke baad points.`, detail: n => `${n} stamp`,
  prologue: 'Navratri ki nau raatein aur phir Dussehra: poore Bharat mein mele lagte hain. Kahin garba ke gol ghere, kahin Ramleela ka manch, kahin Ravan ka putla jo Dussehra ki shaam jalta hai. Tumhari toli ke paas ek raat hai aur ek hi plan: sab kuch dekhna, aur kisi lambi line mein na phasna. Har ghante kuch stall khulte hain, kuch band hote hain. Wahan jao jahan bheed na ho.',
  lore: [
    ['Garba Ground', 'Garba Gujarat ka lok nritya hai. Navratri ki raaton mein log ek diye ke chaaron taraf gol ghere mein naachte hain. Naam "garbha deep" se aaya, yaani mitti ke ghade ke andar jalta diya. 2023 mein UNESCO ne Gujarat ke garba ko apni intangible heritage list mein jagah di.', 'Chhe stalls mein se ek. Yahan pehli baar aane pe +2.'],
    ['Ravan Maidan', 'Dussehra ki shaam Ravan, Kumbhkaran aur Meghnad ke bade putle jalaye jaate hain, jo burai pe achhai ki jeet ka nishaan hai. Kai shehron mein putle banane wale kaarigar mahino pehle se kaam shuru kar dete hain.', 'Chhe stalls mein se ek. Yahan pehli baar aane pe +2.'],
    ['Bada Jhoola', 'Mele ka giant wheel door se dikh jaata hai, aur upar se poora mela. Bachpan ka sabse bada sawaal: upar pahunch ke ruk gaya toh?', 'Chhe stalls mein se ek. Yahan pehli baar aane pe +2.'],
    ['Chaat Gali', 'Chaat ka naam "chaatna" se aaya hai, yaani ungliyan chaat lo. Golgappe ko Delhi mein golgappe, Mumbai mein paani puri aur Kolkata mein phuchka kehte hain.', 'Chhe stalls mein se ek. Yahan pehli baar aane pe +2.'],
    ['Ramleela Manch', 'Ramleela, Ramayan ka manch pe khela jaane wala natak, Navratri aur Dussehra ke dino mein jagah jagah hota hai. 2008 mein UNESCO ne ise apni intangible heritage list mein shaamil kiya.', 'Chhe stalls mein se ek. Yahan pehli baar aane pe +2.'],
    ['Chudi Bazaar', 'Uttar Pradesh ka Firozabad "suhaag nagri" kehlata hai: Bharat ki zyadatar kaanch ki chudiyan wahin banti hain. Mele mein chudi wale kalaai dekh ke hi naap bata dete hain.', 'Chhe stalls mein se ek. Yahan pehli baar aane pe +2.'],
  ],
  rules: `<details class="rules" data-keep><summary>Dussehra Mela kaise khelte hain</summary><ul>
  <li><b>Jeet:</b> mela band hone tak sabse zyada points. Raat mein har ghante ek round. Har ghante chhe mein se chaar stall khulte hain, har ek pe uske points likhe hote hain.</li>
  <li>Sab ek saath, chupke se, ek khula stall chunte hain. Phir sabke stop ek saath dikhte hain.</li>
  <li>Stall ke points wahan pahunche sab logon mein <b>barabar bantte hain</b>; jo bach jaaye, woh chhod do. Akele pahunche toh <b>+${LONE}</b>.</li>
  <li>Kisi stall pe <b>pehli baar</b> jaane pe <b>+${FIRST}</b>, aur diary mein ek stamp.</li>
  <li><b>Group pe message:</b> har ghante ek baar, chunne se pehle, sabko batao kahan ja rahe ho. Jhooth bhi chalega.</li>
  <li><b>Shortcut:</b> poore game mein ek baar, sabke stop dikhne ke baad chuno.</li>
  <li>Mela khatam hone pe jiske sabse zyada points, jeet uski. Barabari ho toh jiske stamp zyada.</li></ul></details>`,
  // the app's pop-ups (server errors) and suggested moves
  exact: [
    ['The night is over.', 'Mela khatam ho gaya.'], ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'], ['Unknown move.', 'Yeh chaal nahi chalti.'],
    ['Signs go up before the picks are shown.', 'Message stop khulne se pehle hi bhej sakte ho.'], ['You have already put up a sign this hour.', 'Is ghante ka message bhej chuke ho.'],
    ['That stall is closed this hour.', 'Woh stall abhi band hai.'], ['You are already on the shortcut.', 'Tum pehle se shortcut pe ho.'], ['You have used your shortcut.', 'Tumhara shortcut ho chuka hai.'],
    ['Take the shortcut', 'Shortcut lo'],
  ],
  patterns: [
    ['^(.+): (\\d+) points?, about (\\d+) for you$', '$1: $2 points, tumhe lagbhag $3'],
    ['^Put up a sign for (.+)$', 'Group pe message: "$1 chalo!"'],
  ],
  words: STALL_NAME.map((n, i) => [n, STALL[i]]),
};
