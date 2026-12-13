// Loomhall stories: shown when a player taps a thread tile or a pattern card. Flavour only; no rules here.
// The guild hall and its town are invented; the facts about dyes are true.

export const PROLOGUE = 'Every spring the weavers of the river town bring their looms to the guild hall. The dyers have been at the vats since the thaw, and the thread comes off the drying racks onto a great wheel by the door. A shuttle goes round the wheel, each weaver takes what it stops on, and nothing woven can be unpicked. At midsummer the guild hangs the cloths in the hall and pays out for the best of them.';

/** Colour → [where the dye comes from, a true fact]. */
export const COLOUR_LORE = {
  indigo: ['The indigo vats at the back of the hall, where the thread goes in yellow-green and comes out blue.', 'Indigo dye is not blue in the vat. Thread dipped in it comes out greenish and turns blue in the air as the dye meets oxygen, so a deep blue needs many dips.'],
  madder: ['The madder fields across the river, dug for their roots in the third year.', 'Madder red comes from the roots of the madder plant. Its colouring, alizarin, was the first natural dye to be made in a laboratory, in 1868, and the madder fields of Europe were soon ploughed under.'],
  saffron: ['The dye-master\'s locked cupboard, a pinch at a time.', 'Saffron is the dried threads of the crocus flower, three to a bloom and picked by hand. It takes well over a hundred thousand flowers to make a kilogram, which is why it has long been worth more than its weight in silver.'],
  green: ['Two vats, not one: yellow first, then a quick dip in the indigo.', 'There is almost no lasting green dye in nature. For centuries dyers made green by dyeing cloth yellow first, then dipping it in indigo.'],
  ivory: ['The bleaching meadow by the weir, where new cloth is laid out on the grass.', 'Before chemical bleach, linen was whitened by soaking it and spreading it on grass in the sun for weeks. Towns kept whole fields for it, called bleachfields or bleaching greens.'],
};

/** Motif → what the guild says it means. */
export const MOTIF_LORE = {
  leaf: 'The willow leaf, for the trees that line the river. Apprentices learn it first, because a leaf forgives a crooked stitch.',
  star: 'The eight-point star, for the lamps of the night barges. The guild says a star in the corner keeps a cloth from fading.',
  wave: 'The river wave, the town\'s own mark. Old weavers can tell whose hand wove a wave by how far it leans.',
  diamond: 'The diamond, for the bargain struck at the hall door. Two diamonds side by side mean a cloth was woven for a wedding.',
};

/** Pattern card name → the story behind the guild's prize. */
export const PATTERN_LORE = {
  'Corner Knots': 'The guild\'s oldest prize, from the days when a weaver tied off the four corners of a cloth with the same thread to prove it was finished.',
  'Dye Pool': 'Named for the puddle of colour that spreads under the drying racks. The prize goes to a cloth with a square of one dye.',
  'Rainbow Thread': 'A diagonal of four dyes, said to have been woven first by a girl who had only scraps left over from four other cloths.',
  'Heart of the Cloth': 'Buyers fold a cloth in four and look at the middle first. The guild rewards a centre with four different motifs.',
  'Warp of Many Dyes': 'The warp is the thread strung lengthwise on the loom. A column of four dyes shows a weaver who could keep four vats going at once.',
  'Weft of Many Dyes': 'The weft is the thread the shuttle carries across. A row of four dyes was once the river traders\' favourite.',
  'Four Winds': 'Four corners, four different motifs: the guild\'s sign for a cloth meant to travel far.',
  'Ladder Stitch': 'One motif climbing corner to corner, like the rope ladder on the hall\'s old dye tower.',
  'Border Band': 'A band of one motif across the cloth, like the borders the hall\'s weavers are known for downriver.',
  'Pillar': 'A column of one motif, for the four carved pillars that hold up the guild hall roof.',
};
