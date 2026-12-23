// Desi Tadka look for Loomhall: "Banarasi", a weavers' lane in Varanasi where thread arrives from all over India,
// with Patola from Patan and Kanchipuram silk for company. Same rules and numbers; ../reword.js rewords the
// English board into Hinglish (Roman script, Hindi sentence flow; see docs/WORDS.md). Every story is true.
// Words: baari = a turn, chaal = a move, charkha = the wheel, khaana = a space on the wheel or a cell of the cloth,
// tukda = a thread tile, rang = a colour, buti = a motif, Resham = silk, saree = a cloth, bunkar = a weaver,
// gaddidar = the guild (the merchant who judges), naksha = a guild pattern.
import { PROLOGUE, COLOUR_LORE, MOTIF_LORE, PATTERN_LORE } from './lore.js?v=mxzq9ngd';
import { PATTERNS, FREE_STEPS, START_SILK, COLOUR_LINE, MOTIF_LINE, PAIR, FIRST, LATER, DISCARD, REFILL_AT, SPACES } from './engine.js?v=mxzq9ngd';

const COLOUR = { // classic → [name, where from, a true fact]
  indigo: ['Neel', 'Bihar ke neel godown se, jahan rang ki tikiyan dabaakar sukhaayi jaati hain.', '1917 mein Gandhi Bihar ke Champaran gaye, jahan Angrez planter kisaanon se zabardasti unki zameen ke ek hisse pe neel ugwaate the. India mein yeh unka pehla satyagraha tha.'],
  madder: ['Manjistha', 'Manjistha ki jadon se, jo pahaadon mein khodi jaati hain aur kund ke liye kooti jaati hain.', 'Manjistha desi madder hai. Kutch ke Ajrakh chhaapne wale aaj bhi laal ke liye manjistha aur neele ke liye neel lagaate hain, aur kapda lakdi ke nakkaashidaar thappon se chhaapte hain.'],
  saffron: ['Kesar', 'Kashmir ke Pampore ke kesar kheton se, der patjhad mein subah-subah tode hue.', 'Kashmiri kesar ko 2020 mein GI tag mila. Har phool se sirf teen laal dhaage nikalte hain, aur har ek haath se toda jaata hai.'],
  green: ['Mehndi', 'Ek nahi, do kund se: pehle haldi ka peela, phir neel mein ek jhatpat dubki.', 'Kudrat mein pakka hara rang lagbhag milta hi nahi. Isliye desi rangrez pehle dhaaga peela rangte the, phir neel mein dubokar hara banaate the.'],
  ivory: ['Kora', 'Varanasi ke handloom ki kachchi resham ki lachchhiyon se, na ubli, na rangi.', 'Kora yaani kachcha. Kora resham us dhaage se bunta hai jismein abhi apna kudrati gond hota hai, isliye kapda kadak rehta hai.'],
};
const MOTIF = { // classic → [name, story]
  leaf: ['Paan', 'Patan ke patola bunkaron ka ek design hai "paan bhat": chhote-chhote paan ke patton se bhara poora khet.'],
  star: ['Sitara', 'Sitara yaani taara. Banarasi bunkar saree ke badan pe chhoti-chhoti butiyan bikherte hain, aur sitara unmein sabse seedhi-saadi hai.'],
  wave: ['Lehar', 'Rajasthan ki leheriya sarees tirchhi dhaariyon mein baandhkar rangi jaati hain, bilkul lehron jaisi. Inhe monsoon mein pehnte hain, khaaskar Teej pe.'],
  diamond: ['Heera', 'Patan ka patola double ikat hai: bunne se pehle tana aur bana dono mein design baandhkar range jaata hai. Isliye heera wahin banta hai jahan dono bilkul theek milte hain.'],
};
const PATTERN = { // classic name → [Desi name, rule text, story]
  'Corner Knots': ['Konia', 'Chaaron kone ek rang ke', 'Banarasi bunkar saree ke pallu ke kone mein buni buti ko "konia" kehte hain.'],
  'Dye Pool': ['Rangrez ka Kund', 'Ek rang ka 2×2 block', 'Rangrez yaani rangne wala. Gali mein sukhte dhaagon ke neeche rang ka jo chaukor kund ban jaata hai, yeh naam usi se aaya.'],
  'Rainbow Thread': ['Satrangi', 'Tirchhi line mein chaar alag rang', 'Satrangi yaani saat rang wala: indradhanush ka purana naam, aur rang-birangi saree ka bhi.'],
  'Heart of the Cloth': ['Beech ka Buta', 'Beech ke 2×2 mein chaar alag butiyan', 'Badi buti ko buta kehte hain aur chhoti ko buti. Gaddidar saree mein sabse pehle beech ka hissa dekhta hai.'],
  'Warp of Many Dyes': ['Rangeen Tana', 'Ek column mein chaar alag rang', 'Tana yaani lambaai wala dhaaga, bana yaani chaudaai wala. Hindi mein "tana-bana" kisi bhi cheez ki bunaavat ko kehte hain, kahaani ki bhi.'],
  'Weft of Many Dyes': ['Rangeen Bana', 'Ek row mein chaar alag rang', 'Bana woh dhaaga hai jise shuttle aar-paar le jaata hai. Ek row mein chaar rang matlab bunkar ka haath tez hai.'],
  'Four Winds': ['Chaar Disha', 'Chaaron kono pe chaar alag butiyan', 'Chaar kone, chaar butiyan: aisi saree jo chaaron dishaon mein jaayegi.'],
  'Ladder Stitch': ['Seedhi', 'Tirchhi line mein ek hi buti', 'Jaise Varanasi mein ghaaton ki seedhiyan Ganga tak utarti hain, waise hi yeh buti kone se kone tak chadhti hai.'],
  'Border Band': ['Kinari', 'Ek row mein ek hi buti', 'Kinari yaani border. Kanchipuram saree mein border aksar alag se bunkar badan se joda jaata hai; is jod ko korvai kehte hain.'],
  'Pillar': ['Khamba', 'Ek column mein ek hi buti', 'Khamba yaani pillar, jaise purani bunkar haveliyon ke nakkaashidaar pathar ke khambe.'],
};
const PT = Object.values(PATTERNS);
const ptD = name => PATTERN[name];

const BOARD = [ // whole text nodes
  ['The wheel', 'Charkha'], ['Your cloth', 'Tumhari saree'], ['Guild patterns', 'Gaddidar ke naksha'], ['· tap one for its story', '· dabao, kahaani padho'], ['Weavers', 'Bunkar'], ['Hall log', 'Karkhane ki khabar'],
  ['in the bag', 'thaili mein'], ['Dyes and motifs, tap for a story:', 'Rang aur butiyan, dabao aur kahaani padho:'], ['The story', 'Kahaani'], ['free', 'free'],
  ['Weave', 'Buno'], ['Undo', 'Wapas'], ['Pick another space', 'Doosra khaana chuno'],
  [`Tap a space on the wheel. Up to ${FREE_STEPS} steps is free; each step beyond costs 1 silk.`, `Charkhe ka ek khaana dabao. ${FREE_STEPS} khaane tak free, usse aage har khaane ka 1 Resham.`],
  ['Last round', 'Last round'], ['Last round.', 'Last round!'], ['Cloths judged', 'Sarees ka faisla'], ['Your turn', 'Tumhari baari'],
  ['Your cloth wins the guild prize', 'Gaddidar ka inaam tumhari saree ko!'],
  ['Start a rematch with the same players, or close the table.', 'Wahi players, ek aur baazi? Ya table band karo.'],
  ['Waiting for the host to start a rematch.', 'Host ke rematch shuru karne ka intezaar.'],
  ['Sending your weave…', 'Tumhari bunaai ja rahi hai…'], ['One moment.', 'Bas ek second.'],
  ['Weave each tile into an empty cell, then press Weave.', 'Har tukda ek khaali khaane mein rakho, phir Buno dabao.'],
  ['Move the shuttle: tap a space with tiles on the wheel.', 'Shuttle chalao: charkhe ka koi bhara khaana dabao.'],
  ['You are watching this game.', 'Tum yeh game dekh rahe ho.'],
  ['They seem to be offline. The game waits for them to come back.', 'Lagta hai unka net chala gaya. Wapas aane tak game ruka hai.'],
  ['Their weave appears as soon as they make it.', 'Unki bunaai aate hi yahan dikhegi.'],
  ['You', 'Tum'], ['Bot', 'Bot'], ['Offline', 'Offline'], ['See results', 'Result dekho'], ['Rematch', 'Ek aur baazi'], ['Close', 'Band karo'],
  ['Rows and columns of one colour', 'Ek rang ki row aur column'], ['Rows and columns of four motifs', 'Chaar butiyon ki row aur column'],
  ['Matching side-by-side pairs', 'Agal-bagal ki jodiyan'], ['Silk left', 'Bacha Resham'], ['Tiles cut away', 'Kate tukde'], ['Total', 'Total'],
  ['Your score:', 'Tumhara score:'],
  ['The guild hall opens.', 'Karkhana khul gaya!'], ['weaves first.', 'ki baari pehle.'], ['The guild has judged the cloths.', 'Gaddidar ne sarees ka faisla suna diya.'],
  ['had no move and passed.', 'ke paas koi chaal nahi thi, baari skip.'],
  ['Finished a line: +1 silk.', 'Ek line poori: +1 Resham.'],
  [`No room for 1 tile: −${DISCARD}.`, `1 tukde ki jagah nahi: −${DISCARD}.`],
  ["'s cloth is full. This is the last round.", ' ki saree bhar gayi. Yeh last round hai.'],
  ['Silk', 'Resham'],
  // errors from the server
  ['The weaving is over.', 'Bunaai khatam ho chuki hai.'], ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'], ['Unknown move.', 'Yeh chaal nahi chalegi.'],
  ['Pick a space on the wheel.', 'Charkhe ka ek khaana chuno.'], ['The shuttle has to move at least one space.', 'Shuttle ko kam se kam ek khaana aage jaana hoga.'],
  ['That space is empty.', 'Woh khaana khaali hai.'], ['Choose 1 empty cell for the tile.', 'Tukde ke liye 1 khaali khaana chuno.'],
  ['Tiles can only go into empty cells of your cloth.', 'Tukde sirf tumhari saree ke khaali khaanon mein jaate hain.'], ['Each tile needs its own cell.', 'Har tukde ko apna khaana chahiye.'],
];

export const DESI = {
  title: 'Banarasi',
  wordmark: 'बनारसी',
  rules: `<details class="rules" data-keep><summary>Banarasi kaise khelte hain</summary><ul>
  <li><b>Goal:</b> sabse badhiya saree, yaani sabse zyada points. Sabki apni 4×4 saree hai. Charkhe pe ${SPACES} khaane, har khaane mein dhaage ke do tukde, aur ek shuttle.</li>
  <li><b>Apni baari mein</b> shuttle ghadi ki sui ki disha mein chalao. ${FREE_STEPS} khaane tak free, usse aage har khaane ka 1 Resham. Shuttle jahan ruke, wahan ke <b>dono tukde</b> lo aur saree ke khaali khaanon mein buno. Buna hua tukda phir nahi hilta.</li>
  <li>Aage ke ${FREE_STEPS} khaane khaali hon toh pehle bhare khaane tak jaana free hai. Saree mein jagah na ho toh tukda kat jaata hai: har tukde pe −${DISCARD} point.</li>
  <li>${REFILL_AT} ya zyada khaane khaali hon toh har khaali khaane mein thaili se do naye tukde aate hain.</li>
  <li><b>Resham:</b> pehla bunkar ${START_SILK} Resham se shuru karta hai, har agli seat ko 1 zyada (do players mein 2 zyada). Row ya column poora karo toh 1 Resham. Aakhir mein har bacha Resham 1 point.</li>
  <li><b>Points:</b> ek rang ki poori row ya column ${COLOUR_LINE}; chaar alag butiyon wali poori row ya column ${MOTIF_LINE}; ek jaisi buti ki har agal-bagal jodi ${PAIR}.</li>
  <li><b>Gaddidar ke naksha:</b> teen khule rehte hain. Jo pehle koi poora kare use ${FIRST}, baad walon ko ${LATER}.</li>
  <li>Kisi ki saree bhar gayi toh woh round poora hota hai, phir faisla. Sabse zyada points, jeet uski. Barabar? Toh jiska shuttle kam chala, phir jiske paas zyada Resham.</li></ul></details>`,
  exact: [
    [PROLOGUE, 'Varanasi ke Madanpura ki bunkar galiyon mein subah se handloom khat-khat karte hain. Gaddidar har jagah se dhaaga laaya hai: Kashmir se kesar, Bihar se neel, aur Patan ke patola bunkaron se baandhkar range dhaagon ki ek gaddi. Darwaaze ke paas bade charkhe pe dhaage jodi mein rakhe hain. Shuttle ghoomta hai, jahan rukta hai wahan ke dhaage us bunkar ke, aur buna hua kabhi udheda nahi jaata. Diwali se pehle gaddidar sabse badhiya sarees khareedta hai.'],
    ...Object.keys(COLOUR).flatMap(c => [[COLOUR_LORE[c][0], COLOUR[c][1]], [COLOUR_LORE[c][1], COLOUR[c][2]]]),
    ...Object.keys(MOTIF).map(m => [MOTIF_LORE[m], MOTIF[m][1]]),
    ...Object.keys(PATTERN).map(k => [PATTERN_LORE[k], PATTERN[k][2]]),
    // pattern rule texts, as the cards and the story sheet show them
    ...PT.flatMap(p => [[`${p.text}, anywhere`, `${ptD(p.name)[1]}, kahin bhi`], [`${p.text}, anywhere in the cloth.`, `${ptD(p.name)[1]}, saree mein kahin bhi.`], [`${p.text}.`, `${ptD(p.name)[1]}.`]]),
    ...BOARD,
  ],
  patterns: [
    // score lines in the shared results panel
    ['^1 step$', 'Shuttle 1 khaana chala'],
    ['^(\\d+) steps?$', 'Shuttle $1 khaane chala'],
    // error pop-ups and suggested moves (shown outside the board)
    ['^That costs (\\d+) silk and you have (\\d+)\\.$', 'Daam $1 Resham, tumhare paas $2.'],
    ['^Choose (\\d+) empty cells, one for each tile\\.$', 'Har tukde ke liye ek, kul $1 khaali khaane chuno.'],
    ['^Take (.+) from space (\\d+) \\(free\\), weave at (.+)$', 'Khaana $2 se $1 lo (free), yahan buno: $3'],
    ['^Take (.+) from space (\\d+) \\((\\d+) silk\\), weave at (.+)$', 'Khaana $2 se $1 lo ($3 Resham), yahan buno: $4'],
    // the wheel
    ['^The wheel · (\\d+) tiles in the bag$', 'Charkha · thaili mein $1 tukde aur'],
    ['^Space (\\d+): ', 'Khaana $1: '],
    [', the shuttle is here', ', shuttle yahin hai'],
    [', 1 step\\b', ', 1 khaana door'],
    [', (\\d+) steps?', ', $1 khaane door'],
    [", you can't afford it", ', Resham kam hai'],
    [', chosen', ', chuna hua'],
    ['^(\\w+): read its story$', '$1: kahaani padho'],
    // the tray and the cloth
    [', woven at ', ', yahan buna: '],
    [', no room: cut away', ', jagah nahi: kat jaayega'],
    [', weaving next', ', agla yahi'],
    [', placed this turn', ', is baari rakha'],
    [', tap to weave here', ', dabao aur yahan buno'],
    [': empty', ': khaali'],
    ['^This weave: ([+−-]?\\d+) points now, after (\\d+) silk\\.$', 'Is bunaai se abhi $1 points, $2 Resham kharch karke.'],
    ['^This weave: ([+−-]?\\d+) points now\\.$', 'Is bunaai se abhi $1 points.'],
    ['^Tap an empty cell of your cloth for the (.+)\\.$', 'Saree ka ek khaali khaana dabao, wahan $1 jaayega.'],
    ['^Your cloth · (-?\\d+) points$', 'Tumhari saree · $1 points'],
    [': scores nothing$', ': koi point nahi'],
    [': scores (\\d+)$', ': $1 points'],
    ['one colour so far', 'abhi tak ek rang'],
    ['all different motifs so far', 'abhi tak saari butiyan alag'],
    ["\\+N a finished line's points", '+N = poori line ke points'],
    // patterns
    ['^Open · first \\+(\\d+), later \\+(\\d+)$', 'Khula · pehle +$1, baad mein +$2'],
    ['\\. Read its story$', '. Kahaani padho'],
    ['^(\\d+) points for every full row or column of this one colour\\.$', 'Sirf is rang ki har poori row ya column pe $1 points.'],
    ['^(\\d+) point for every pair of side-by-side tiles with the same motif\\.$', 'Ek jaisi buti wale har agal-bagal jode pe $1 point.'],
    ['^First completed by (.+) for (\\d+)\\. Anyone else who completes it scores (\\d+)\\.$', 'Sabse pehle $1 ne poora kiya, $2 points mile. Ab jo bhi poora kare, use $3.'],
    ['^Not yet completed\\. The first weaver to complete it scores (\\d+), anyone later (\\d+)\\.$', 'Abhi kisi ne poora nahi kiya. Pehle bunkar ko $1, baad walon ko $2.'],
    // status and weavers
    ["^(.+)'s cloth wins the guild prize$", 'Gaddidar ka inaam $1 ki saree ko!'],
    ['^(.+) is weaving…$', '$1 handloom pe busy hai…'],
    ["^(.+)'s turn$", '$1 ki baari'],
    ["^Look at (.+)'s cloth$", '$1 ki saree dekho'],
    ["^(.+)'s cloth$", '$1 ki saree'],
    ['^(\\d+) tiles? woven$', '$1 tukde bune'],
    ['^(\\d+) steps? of shuttle$', 'Shuttle $1 khaane chala'],
    // results
    ['^(.+) wins$', '$1 ki jeet'],
    ["^The guild's judging after (\\d+) rounds\\.$", '$1 round ke baad gaddidar ka faisla.'],
    ['^(-?\\d+) points · (\\d+) steps?$', '$1 points · shuttle $2 khaane'],
    // log lines (the part after the bold name)
    ['^moved the shuttle (\\d+) spaces? and wove nothing\\.$', 'ne shuttle $1 khaane chalaya, kuch nahi buna.'],
    ['^moved the shuttle (\\d+) spaces? for (\\d+) silk and wove (.+) and (.+)\\.$', 'ne $2 Resham dekar shuttle $1 khaane chalaya, aur $3 aur $4 bune.'],
    ['^moved the shuttle (\\d+) spaces? for (\\d+) silk and wove (.+)\\.$', 'ne $2 Resham dekar shuttle $1 khaane chalaya, aur $3 buna.'],
    ['^moved the shuttle (\\d+) spaces? and wove (.+) and (.+)\\.$', 'ne shuttle $1 khaane chalaya, aur $2 aur $3 bune.'],
    ['^moved the shuttle (\\d+) spaces? and wove (.+)\\.$', 'ne shuttle $1 khaane chalaya, aur $2 buna.'],
    ['^Finished (\\d+) lines: \\+(\\d+) silk\\.$', '$1 line poori: +$2 Resham.'],
    ['^Completed (.+) first: \\+(\\d+)\\.$', 'Sabse pehle $1 poora: +$2.'],
    ['^Completed (.+): \\+(\\d+)\\.$', '$1 poora: +$2.'],
    ['^No room for (\\d+) tiles: −(\\d+)\\.$', '$1 tukdon ki jagah nahi: −$2.'],
    ['^The wheel is refilled with (\\d+) new tiles\\.$', 'Charkhe pe $1 naye tukde aaye.'],
  ],
  words: [
    ['Loomhall', 'Banarasi'],
    ...Object.keys(COLOUR).map(c => [c[0].toUpperCase() + c.slice(1), COLOUR[c][0]]),
    ...Object.keys(MOTIF).map(m => [m[0].toUpperCase() + m.slice(1), MOTIF[m][0]]),
    ...Object.entries(PATTERN).map(([k, [d]]) => [k, d]),
    ...PT.map(p => [p.text, ptD(p.name)[1]]),
    ['silk', 'Resham'], ['Silk', 'Resham'], ['and', 'aur'], ['empty', 'khaali'],
  ],
};

/** How to play slides in Hinglish, in the same order as `slides` in howto.js. */
export const SLIDES_DESI = [
  {
    title: 'Sabse badhiya saree',
    text: 'Har bunkar dhaage ke tukdon se apni <b>4×4 saree</b> bharta hai. Har tukde ka ek <b>rang</b> hai aur ek <b>buti</b>. Achhi rows aur columns, milti jodiyon aur gaddidar ke inaami nakshon pe points milte hain.',
  },
  {
    title: 'Shuttle chalao',
    text: `Charkhe pe aath khaane, har khaane mein do tukde. Apni baari mein shuttle ghadi ki sui ki disha mein chalao: <b>${FREE_STEPS} khaane tak free</b>, usse aage har khaane ka <b>1 Resham</b>.`,
  },
  {
    title: 'Dono lo, dono buno',
    text: 'Shuttle jahan ruke, wahan ke <b>dono tukde</b> lo aur saree ke kisi bhi khaali khaane mein buno. Pehle tukda dabao, phir khaana; Buno dabane tak wapas le sakte ho. <b>Buna hua tukda kabhi nahi hilta.</b>',
  },
  {
    title: 'Resham',
    text: `Shuru mein ${START_SILK} Resham; baad wali seats ko thoda zyada. Har poori row ya column pe <b>1 Resham</b>. Achhe khaane tak pahunchne mein kharch karo, ya bachao: aakhir mein har bacha Resham <b>1 point</b>.`,
  },
  {
    title: 'Row aur column',
    text: `<b>Ek rang</b> ki poori row ya column: <b>${COLOUR_LINE}</b>. <b>Chaar alag butiyon</b> wali poori row ya column: <b>${MOTIF_LINE}</b>. Ek hi line dono le sakti hai.`,
  },
  {
    title: 'Milti jodiyan',
    text: `<b>Agal-bagal</b> (aade ya upar-neeche) do tukdon ki <b>buti ek jaisi</b> ho toh ${PAIR} point. Yahan rang se farak nahi padta.`,
  },
  {
    title: 'Gaddidar ke naksha',
    text: `Har game mein gaddidar ke teen naksha khule hote hain. Jo bunkar <b>pehle</b> koi poora kare, use <b>${FIRST}</b>; baad mein poora karne walon ko ${LATER}.`,
  },
  {
    title: 'Sarees ka faisla',
    text: `${REFILL_AT} khaane khaali hote hi charkha phir bhar jaata hai. Kisi ki saree bhar gayi toh woh round poora hota hai, taaki sab barabar tukde bunein; phir faisla. Sabse zyada points, jeet uski.`,
  },
];

export const CAPS_DESI = { // captions inside the slide pictures
  'Thread tiles': 'Dhaage ke tukde', 'Your cloth': 'Tumhari saree', 'From the wheel': 'Charkhe se', 'Into empty cells': 'Khaali khaanon mein',
  '1 silk': '1 Resham', 'A row finished': 'Ek row poori', 'Silk': 'Resham', 'if unspent': 'agar bacha',
  [`One colour ${COLOUR_LINE} + four motifs ${MOTIF_LINE} = ${COLOUR_LINE + MOTIF_LINE}`]: `Ek rang ${COLOUR_LINE} + chaar buti ${MOTIF_LINE} = ${COLOUR_LINE + MOTIF_LINE}`,
  [`Four motifs: ${MOTIF_LINE}`]: `Chaar buti: ${MOTIF_LINE}`, [`Two stars: +${PAIR}`]: `Do sitare: +${PAIR}`, 'Wave and leaf: 0': 'Lehar aur paan: 0',
  'Corner Knots': 'Konia', 'First': 'Pehla', 'Later': 'Baad mein', 'Cloth full': 'Saree bhari', 'Round plays out': 'Round poora', 'Most points wins': 'Zyada points, jeet',
};
