// Dawnchalk stories: shown when a player taps a chalk colour, a mirror or "The story". Flavour only; no rules here.
// The street and its custom are invented; the facts about chalk and pigments are true.

export const PROLOGUE = 'On Lantern Street every household draws on its doorstep before sunrise. Nobody knows who began it. The rule is old and simple: the night watchman calls out the same strokes to every house, one at a time, and each house draws them where it likes. But the old mirror on the corner turns in the wind, and every stroke is drawn a second time, the way the mirror shows it. When the sun clears the rooftops, the street walks from door to door to see whose doorstep came out finest.';

/** Colour → [where the chalk comes from, a true fact]. */
export const COLOUR_LORE = {
  white: ['A white stick from the cliffs by the sea, soft enough to leave a line on stone.', 'Chalk is made of the tiny shells of sea plankton called coccolithophores, laid down over millions of years. The White Cliffs of Dover are almost all chalk.'],
  rose: ['Red earth ground fine and mixed with a little white.', 'Red ochre, earth coloured by iron oxide, is one of the oldest paints people have used. It is found on cave walls that are tens of thousands of years old.'],
  ochre: ['Yellow clay from the riverbank, dried in the sun and crushed.', 'Yellow ochre gets its colour from an iron mineral called goethite. Heat it and it turns red, so painters could make red ochre from yellow.'],
  blue: ['A precious pinch, kept in a twist of paper for special mornings.', 'For centuries the finest blue paint, ultramarine, was ground from lapis lazuli mined in the mountains of Badakhshan in Afghanistan. It cost more than gold.'],
};

/** Mirror → what the street says about it. */
export const MIRROR_LORE = {
  lr: 'When the mirror faces the street, it copies left to right, the way you see yourself in it. The children call this the honest mirror.',
  tb: 'When the wind tips the mirror back, it shows the sky below the ground and copies top to bottom. Old drawers say this is the hardest one to plan for.',
  diag: 'Sometimes the mirror hangs sideways on its nail and copies across the diagonal, from one corner of the doorstep to the other. Rows become columns.',
  turn: 'When the mirror spins all the way round, everything comes out upside down and back to front, as if the doorstep had been turned halfway. The baker swears this one brings luck.',
};
