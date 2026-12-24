// Desi Tadka look for Dawnchalk: "Rangoli", Diwali morning in a mohalla, where every house makes a rangoli in its
// aangan before sunrise and the whole lane walks round to see whose is best. Same rules and numbers; ../reword.js
// re-themes the English board (whole texts, then sentence patterns, then words). Every fact in a story is true.
import { PROLOGUE, COLOUR_LORE, MIRROR_LORE } from './lore.js?v=my17vzbl';
import { SIZE, SMUDGE, MIN_SHAPE, BIG_SHAPE } from './engine.js?v=my17vzbl';

const COLOUR = { // classic → [name, where from, a true fact]
  white: ['Safed', 'Chawal ka aata, chutki bhar-bhar ke ungliyon se giraya hua.', 'South India mein kolam aksar chawal ke aate se banta hai. Kehte hain isse cheentiyon aur chidiyon ka bhi pet bharta hai, aur din ki shuruaat daan se hoti hai.'],
  rose: ['Kumkum', 'Pooja ki thaali wala kumkum, rangoli ke kinaare ke liye.', 'Kumkum haldi aur chune se banta hai. Peeli haldi chune se milte hi laal ho jaati hai.'],
  ochre: ['Haldi', 'Rasoi ke dibbe se, ek-do chammach.', 'Haldi ka peela rang curcumin naam ke ek tatva se aata hai. Isi wajah se haldi ka daag kapde se jaldi nahi jaata.'],
  blue: ['Neel', 'Bazaar se laaya rangoli ka neela rang, sirf khaas dino ke liye.', 'Neel ka rang indigo ke paudhe ki pattiyon se banta hai. Angrezi naam "indigo" Greek ke "indikon" se aaya hai, jiska matlab hai "India ka".'],
};
const MIRROR = { // classic → [name, story]
  lr: ['Daayein-baayein', 'Aaina seedha gali ki taraf ho toh daayein ko baayein bana deta hai, jaise tum khud ko aaine mein dekhte ho. Bacche ise imaandaar aaina kehte hain.'],
  tb: ['Upar-neeche', 'Hawa aaine ko peeche jhuka de toh aasmaan zameen ke neeche dikhta hai, aur lakeer upar se neeche chhapti hai. Puraane log kehte hain yeh sabse mushkil hai.'],
  diag: ['Tirchha', 'Kabhi aaina keel pe tedha latak jaata hai, aur lakeer aangan ke ek kone se doosre kone tak tirchhi chhapti hai. Line column ban jaati hai.'],
  turn: ['Aadha chakkar', 'Aaina poora ghoom jaaye toh sab kuch ulta aur peeche se aage ho jaata hai, jaise aangan aadha ghoom gaya ho. Halwai kehte hain yeh shubh hai.'],
};

export const DESI = {
  title: 'Rangoli',
  wordmark: 'रंगोली',
  exact: [
    [PROLOGUE, 'Diwali ki subah poora mohalla suraj nikalne se pehle apne aangan mein rangoli banata hai. Gali ke chowkidar kaka har ghar ko ek-ek karke wahi lakeerein bolte hain, aur har ghar khud chunta hai ki lakeer kahan jaaye. Par nukkad ka purana aaina hawa mein ghoomta rehta hai, aur har lakeer dobara banti hai, waise hi jaise aaina dikhaye. Dhoop chhat tak aate hi mohalla ghar-ghar ghoomta hai: sabse sundar aangan kiska hai?'],
    ...Object.keys(COLOUR).flatMap(c => [[COLOUR_LORE[c][0], COLOUR[c][1]], [COLOUR_LORE[c][1], COLOUR[c][2]]]),
    ...Object.keys(MIRROR).map(m => [MIRROR_LORE[m], MIRROR[m][1]]),
    ['This stroke', 'Yeh lakeer'], ['Your doorstep', 'Tumhara aangan'], ['Doorsteps', 'Mohalle ke aangan'], ['Dawn log', 'Subah ki khabar'],
    ['Chalk and mirrors, tap for a story', 'Rang aur aaine: dabao, kahani padho'],
    ['Place the stroke', 'Lakeer lagao'], ['Drawing your stroke…', 'Tumhari lakeer ban rahi hai…'], ['One moment.', 'Ek second.'],
    ['Tap an empty cell for the stroke, then one next to it.', 'Ek khaali khana dabao, phir uske bagal wala.'],
    ['Now tap a cell next to it.', 'Ab bagal wala khana dabao.'], ['Check where the copy lands, then press Draw.', 'Dekho chhaap kahan girti hai, phir Banao dabao.'],
    ['Your stroke is in', 'Tumhari lakeer lag gayi'], ['Waiting for 1 more doorstep.', 'Bas ek aangan baaki hai.'], ['Close', 'Band karo'], ['You', 'Tum'], ['Bot', 'Bot'], ['Offline', 'Offline'], ['Total', 'Kul'], ['Unknown move.', 'Yeh chaal nahi chalti.'],
    ['Start a rematch with the same players, or close the table.', 'Inhi players ke saath ek aur baazi, ya table band karo.'], ['Waiting for the host to start a rematch.', 'Host ek aur baazi shuru karega, tab tak ruko.'],
    ['See results', 'Result dekho'], ['Rematch', 'Ek aur baazi'],
    ['The street is drawing', 'Mohalla rangoli bana raha hai'], ['You are watching this game.', 'Tum yeh game dekh rahe ho.'],
    ['Your doorstep is the finest on the street', 'Mohalle ka sabse sundar aangan tumhara hai'], ['Sunrise', 'Suraj nikal aaya'], ['Last stroke.', 'Last lakeer!'],
    ['No two empty cells side by side are left.', 'Bagal-bagal do khaali khane nahi bache.'],
    ['The street is still dark. The first stroke is out.', 'Gali mein abhi andhera hai. Pehli lakeer aa gayi.'], ['The sun is up. The doorsteps are done.', 'Suraj nikal aaya. Saare aangan taiyaar.'],
    ['let the stroke go.', 'ne lakeer chhod di.'], ['Let the last stroke go', 'Pichhli lakeer chhod di'], ['Let it go', 'Chhod do'],
    ['Draw', 'Banao'], ['Clear', 'Hatao'], ['⇄ Flip', '⇄ Palto'], ['Flip the stroke: swap its colours', 'Lakeer palto: dono rang badlo'],
    ['Drawn', 'Ban gayi'], ['Placing…', 'Soch rahe hain…'], ['The story', 'Kahani'], ['No shapes yet', 'Abhi koi design nahi'],
    [`a shape of ${MIN_SHAPE}+ ·`, `${MIN_SHAPE}+ ka design ·`], [`a shape of ${BIG_SHAPE}+ (double) · the dashed line is this step's mirror`, `${BIG_SHAPE}+ ka design (double) · dotted line: is lakeer ka aaina`],
    ['Dawn', 'Subah'], ['Now', 'Abhi'], ['Next', 'Agla'], ['Then', 'Phir'],
    ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'], ['The drawing is over.', 'Rangoli ho gayi.'],
    ['There is still room for this stroke.', 'Is lakeer ke liye abhi jagah hai.'], ['The two cells must be side by side.', 'Dono khane bagal-bagal hone chahiye.'],
    ['A stroke only goes on empty cells.', 'Lakeer sirf khaali khanon pe lagti hai.'], ['Choose two cells for the stroke.', 'Lakeer ke liye do khane chuno.'],
  ],
  patterns: [
    ['^Stroke (\\d+) of (\\d+)$', 'Lakeer $1 / $2'],
    ['^Your doorstep · (-?\\d+) points$', 'Tumhara aangan · $1 points'],
    ['^Waiting for (\\d+) more doorsteps\\.$', 'Abhi $1 aangan baaki hain.'],
    ["^(.+)'s doorstep is the finest on the street$", 'Mohalle ka sabse sundar aangan: $1'],
    ["^Look at (.+)'s doorstep$", '$1 ka aangan dekho'], ["^(.+)'s doorstep$", '$1 ka aangan'],
    ['^This stroke: (.+) and (.+)$', 'Yeh lakeer: $1 aur $2'],
    ['^Mirror now: (.+)\\. Read its story$', 'Abhi ka aaina: $1. Dabao, kahani padho'],
    ['^Mirror next: (.+)\\. Read its story$', 'Agla aaina: $1. Dabao, kahani padho'],
    ['^Mirror then: (.+)\\. Read its story$', 'Uske baad ka aaina: $1. Dabao, kahani padho'],
    ['^(.+): read its story$', '$1: dabao, kahani padho'],
    ['^Row (\\d), column (\\d): ', 'Line $1, column $2: '],
    ['^(\\d+) smudges$', '$1 dhabbe'], ['^1 smudge$', 'ek dhabba'],
    ['^This stroke: ([+−]\\d+) now\\.$', 'Is lakeer se: abhi $1.'],
    ['^This stroke: ([+−]\\d+) now, with 1 smudge\\.$', 'Is lakeer se: abhi $1, ek dhabba.'],
    ['^This stroke: ([+−]\\d+) now, with (\\d+) smudges\\.$', 'Is lakeer se: abhi $1, $2 dhabbe.'],
    ['^Your stroke: ([+−]\\d+) once everyone has drawn\\.$', 'Tumhari lakeer: $1, jab sab bana lein.'],
    ['^Stroke (\\d+): (.+) and (.+), mirror (.+)\\.$', 'Lakeer $1: $2 aur $3, aaina $4.'],
    ['^scored ([+−]\\d+)\\.$', 'ko $1.'], ['^scored ([+−]\\d+) with 1 smudge\\.$', 'ko $1, ek dhabba.'], ['^scored ([+−]\\d+) with (\\d+) smudges\\.$', 'ko $1, $2 dhabbe.'],
    ['^Last stroke ([+−]\\d+)$', 'Pichhli lakeer $1'],
    ['^(\\w+) shape of (\\d+)$', '$1 design, $2 khane'],
    ['^The doorsteps after (\\d+) strokes\\.$', '$1 lakeeron ke baad ke aangan.'],
    ['^(.+) at row (\\d), column (\\d), (.+) at row (\\d), column (\\d): ([+−]\\d+) now$', '$1 line $2 column $3 pe, $4 line $5 column $6 pe: abhi $7'],
    ['^No room: let this stroke go$', 'Jagah nahi: yeh lakeer chhod do'],
  ],
  words: [
    ['Dawnchalk', 'Rangoli'],
    ...Object.keys(COLOUR).map(c => [c[0].toUpperCase() + c.slice(1), COLOUR[c][0]]),
    ...Object.keys(MIRROR).map(m => [{ lr: 'Left–right', tb: 'Top–bottom', diag: 'Diagonal', turn: 'Half turn' }[m], MIRROR[m][0]]),
    ['empty, tap to start the stroke here instead', 'khaali, dabao toh lakeer yahan se nayi shuru'],
    ['empty, tap to start the stroke here', 'khaali, dabao toh lakeer yahan se shuru'],
    ['empty, the stroke starts here', 'khaali, lakeer yahan se shuru'],
    ['empty, tap to end the stroke here', 'khaali, dabao toh lakeer yahan khatam'],
    ['the stroke starts here, tap to take it back', 'lakeer yahan se shuru, dabao toh wapas'],
    ['this stroke, tap to take it back', 'yeh lakeer, dabao toh wapas'],
    ['chalk, smudged by the copy', 'rang, chhaap se dhabba'],
    ['this stroke', 'yeh lakeer'], ['mirror copy', 'aaine ki chhaap'], ['empty', 'khaali'],
    ['smudges', 'dhabbe'], ['smudge', 'dhabba'], ['strokes let go', 'lakeerein chhodi'], ['stroke let go', 'lakeer chhodi'],
    ['doorsteps', 'aangan'], ['doorstep', 'aangan'], ['stroke', 'lakeer'], ['Stroke', 'Lakeer'], ['mirror', 'aaina'], ['Mirror', 'Aaina'], ['chalk', 'rang'],
  ],
  rules: `<details class="rules" data-keep><summary>Rangoli kaise khelte hain</summary><ul>
  <li><b>Jeet:</b> aakhri lakeer ke baad mohalle ka sabse sundar aangan. Jiske sabse zyada points, jeet uski; barabari ho toh jiske dhabbe kam.</li>
  <li>Sabka apna ${SIZE}×${SIZE} aangan hai, aur sabko <b>wahi lakeerein</b> usi order mein milti hain. Sab ek saath lagaate hain, koi kisi ka intezaar nahi karta.</li>
  <li><b>Lakeer</b> matlab bagal-bagal do rangeen khane. Ise kisi bhi do khaali, bagal-bagal khanon pe lagao. Palto toh dono rang jagah badal lete hain.</li>
  <li>Phir <b>aaina</b> dono khanon ki chhaap banata hai: daayein-baayein, upar-neeche, tirchha ya aadha chakkar. Is baari ka aaina aur agle do dikhte hain.</li>
  <li>Chhaap khaali khane pe gire toh wahan rang lag jaata hai. Usi rang pe gire toh kuch nahi. Doosre rang pe gire toh <b>dhabba: −${SMUDGE}</b>.</li>
  <li><b>Design:</b> ek rang ke khane jo bagal-bagal jude hain. ${MIN_SHAPE} ya zyada khane: har khana 1 point. ${BIG_SHAPE} ya zyada: har khana 2.</li>
  <li>Bagal-bagal do khaali khane na bachein toh lakeer chhod do. Us lakeer ka koi point nahi.</li></ul></details>`,
};
