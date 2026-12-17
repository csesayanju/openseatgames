// Desi Tadka look for Loomhall: "Banarasi", a weavers' lane in Varanasi where thread arrives from all over India,
// with Patola from Patan and Kanchipuram silk for company. Same rules and numbers; ../reword.js re-themes the
// English board (stories, names and a few labels). Every story is true.
import { PROLOGUE, COLOUR_LORE, MOTIF_LORE, PATTERN_LORE } from './lore.js?v=mxr9iqsj';

const COLOUR = { // classic → [name, where from, a true fact]
  indigo: ['Neel', 'The neel godowns of Bihar, where the dye cakes are pressed and dried.', 'In 1917 Gandhi went to Champaran in Bihar, where British planters made farmers grow indigo on part of their land. It was his first satyagraha in India.'],
  madder: ['Manjistha', 'The roots of manjistha, the Indian madder, dug in the hills and pounded for the vat.', 'Manjistha is the Indian madder. Ajrakh printers in Kutch still use madder for red and indigo for blue, printing the cloth with carved wooden blocks.'],
  saffron: ['Kesar', 'The kesar fields of Pampore in Kashmir, picked at dawn in late autumn.', 'Kashmir saffron got a GI tag in 2020. Each crocus flower gives only three red threads, and every one is picked by hand.'],
  green: ['Mehndi', 'Two vats, not one: haldi yellow first, then a quick dip in neel.', 'There is almost no lasting green dye in nature, so Indian dyers made green by dyeing yellow first and then dipping the thread in indigo.'],
  ivory: ['Kora', 'The raw silk skeins of the Varanasi looms, not yet boiled or dyed.', 'Kora means raw. Kora silk is woven from thread that still carries its natural gum, which keeps the cloth crisp.'],
};
const MOTIF = { // classic → [name, story]
  leaf: ['Paan', 'Paan is the betel leaf. The patola weavers of Patan have a design called paan bhat, a field of little betel leaves.'],
  star: ['Sitara', 'Sitara means star. Banarasi weavers scatter small butis, little motifs, across the body of a sari; a star is one of the simplest.'],
  wave: ['Lehar', 'Lehar means wave. Rajasthan\'s leheriya saris are tie-dyed in slanting stripes like waves, and are worn in the monsoon, especially at Teej.'],
  diamond: ['Heera', 'Heera means diamond. A Patan patola is double ikat: the pattern is tied and dyed into both the warp and the weft before weaving, so a diamond only appears where the two meet exactly.'],
};
const PATTERN = { // classic name → [Desi name, story]
  'Corner Knots': ['Konia', 'Konia is the Banarasi weavers\' name for the motif woven into the corner of a sari\'s pallu.'],
  'Dye Pool': ['Rangrez ka Kund', 'A rangrez is a dyer. The square of colour is named for the dye that pools under the drying lines in the lane.'],
  'Rainbow Thread': ['Satrangi', 'Satrangi means seven-coloured, the old word for a rainbow and for a sari of many colours.'],
  'Heart of the Cloth': ['Beech ka Buta', 'A buta is a big motif and a buti a small one. The gaddidar looks at the middle of a sari first.'],
  'Warp of Many Dyes': ['Rangeen Tana', 'Tana is the warp and bana the weft. "Tana-bana" in Hindi means the weave of anything, even a story.'],
  'Weft of Many Dyes': ['Rangeen Bana', 'The bana, the weft, is the thread the shuttle carries across. Four dyes in one row show a bunkar with a quick hand.'],
  'Four Winds': ['Chaar Disha', 'Four corners, four motifs, for a sari that will travel to the four directions.'],
  'Ladder Stitch': ['Seedhi', 'Seedhi means ladder, like the steps of the ghats going down to the Ganga at Varanasi.'],
  'Border Band': ['Kinari', 'Kinari means border. In a Kanchipuram sari the border is often woven separately and interlocked with the body, a join called korvai.'],
  'Pillar': ['Khamba', 'Khamba means pillar, like the carved stone pillars of the old weavers\' havelis.'],
};

export const DESI = {
  title: 'Banarasi',
  wordmark: 'बनारसी',
  exact: [
    [PROLOGUE, 'In the weavers\' lanes of Madanpura in Varanasi, the handlooms clack from dawn. The gaddidar has brought thread from everywhere: kesar from Kashmir, neel from Bihar, and a bundle of tied and dyed yarn from the patola weavers of Patan. It waits in pairs on a great charkha by the door. The shuttle goes round, each bunkar takes what it stops on, and nothing woven can be unpicked. Before Diwali the gaddidar buys the best sarees.'],
    ...Object.keys(COLOUR).flatMap(c => [[COLOUR_LORE[c][0], COLOUR[c][1]], [COLOUR_LORE[c][1], COLOUR[c][2]]]),
    ...Object.keys(MOTIF).map(m => [MOTIF_LORE[m], MOTIF[m][1]]),
    ...Object.keys(PATTERN).map(k => [PATTERN_LORE[k], PATTERN[k][1]]),
    ['Hall log', 'Karkhane ki khabar'], ['Weavers', 'Bunkars'], ['Cloths judged', 'Sarees judged'],
    ['The guild hall opens.', 'The karkhana opens.'], ['The guild has judged the cloths.', 'The gaddidar has judged the sarees.'],
  ],
  patterns: [
    ['^(.+) is weaving…$', '$1 is at the handloom…'],
    ['^(.+)\'s cloth wins the guild prize$', '$1\'s saree wins the gaddidar\'s prize'],
    ['^Your cloth wins the guild prize$', 'Your saree wins the gaddidar\'s prize'],
  ],
  words: [
    ['Loomhall', 'Banarasi'],
    ...Object.keys(COLOUR).map(c => [c[0].toUpperCase() + c.slice(1), COLOUR[c][0]]),
    ...Object.keys(MOTIF).map(m => [m[0].toUpperCase() + m.slice(1), MOTIF[m][0]]),
    ...Object.entries(PATTERN).map(([k, [b]]) => [k, b]),
    ['Guild patterns', 'Gaddidar\'s nakshas'], ['guild patterns', 'gaddidar\'s nakshas'], ['The guild', 'The gaddidar'], ['the guild', 'the gaddidar'], ['guild', 'gaddidar'],
    ['The wheel', 'The charkha'], ['the wheel', 'the charkha'], ['wheel', 'charkha'],
    ['cloths', 'sarees'], ['cloth', 'saree'], ['Cloth', 'Saree'], ['weavers', 'bunkars'], ['weaver', 'bunkar'],
    ['Silk', 'Resham'], ['silk', 'resham'],
    ['leaves', 'paans'], ['leaf', 'paan'], ['stars', 'sitaras'], ['star', 'sitara'], ['waves', 'lehars'], ['wave', 'lehar'], ['diamonds', 'heeras'], ['diamond', 'heera'],
  ],
};
