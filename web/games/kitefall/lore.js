// Kitefall stories: shown when a player taps a kite or the gust. Flavour only; no rules here.

export const PROLOGUE = 'Every spring, when the winds come, kite flyers gather on Windmere Hill for the festival. Four clubs fly against each other: Crimson, Azure, Saffron and Jade. Each round the judges call which colour the wind favours, and every flyer makes a sealed promise of how many duels they will win.';

/** Colour → the club's story. */
export const CLUB_LORE = {
  r: 'The Crimson club flies fighting kites on string coated with crushed glass, sharp enough to cut a rival\'s line.',
  b: 'The Azure club comes from the coast, where the sea breeze never stops. They fly so high their kites vanish into the blue.',
  y: 'The Saffron club is the oldest at the festival. Their kites are painted with suns, and their grandmothers flew from the same hilltop.',
  g: 'The Jade club builds every kite by hand from bamboo and paper, and paints carp and dragons on them for luck.',
};

/** Card value → [kite, a true story about it]. */
export const KITE_LORE = {
  1: ['Paper sparrow', 'A child\'s first kite: a sheet of paper, two thin sticks and a tail of rags. Every flyer on the hill started with one.'],
  2: ['Patang', 'A small, tailless fighter kite from India, built to dart and dive. During the Uttarayan festival in Gujarat, whole cities fly them from their rooftops.'],
  3: ['Rokkaku', 'A six-sided fighting kite from Shirone in Japan, where teams on opposite riverbanks try to tangle and bring down each other\'s kites.'],
  4: ['Box kite', 'Invented by Lawrence Hargrave in Australia in the 1890s. In 1894 four of them lifted him off the ground.'],
  5: ['Swallow kite', 'A bird-shaped kite painted in bright patterns. Weifang in China, called the kite capital of the world, has made them for centuries.'],
  6: ['Wau bulan', 'The moon kite of Malaysia, with a crescent-shaped tail. A bow strung across it hums as it flies.'],
  7: ['Barrilete', 'Giant round kites from Guatemala, some wider than a house, flown on the Day of the Dead to send messages to loved ones.'],
  8: ['Tetrahedral kite', 'Alexander Graham Bell built kites from thousands of small triangular cells. In 1907 his biggest, the Cygnet, carried a man into the air.'],
  9: ['Dragon kite', 'A Chinese dragon kite: dozens of small discs strung into a body many metres long, led by a fierce painted head.'],
  10: ['Odako', 'A Japanese giant kite. The biggest are as large as a house and need a team of dozens to launch.'],
};
