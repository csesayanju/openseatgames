// Steamreach stories: shown when a player taps a town, a city or a goods cube. Flavour only; no rules here.

export const PROLOGUE = 'The Reach was hill country: sheep, stone walls and rivers too fast for barges. Then the first locomotive came over the pass, and every town that could raise the money wanted a line. The companies that laid the track first set the rates for everyone who came after.';

/** Goods colour → [name, story, a true fact from the railway age]. */
export const GOOD_LORE = {
  r: ['Bricks', 'Brickworks fire clay day and night, and every growing town in the Reach wants more of them.', 'A loaded brick wagon of the 1850s carried around 3,000 bricks, more than a canal boat could take in a week of carting to the wharf.'],
  b: ['Cloth', 'Bolts of woollen cloth from the hill-town looms, bound for tailors and warehouses.', 'The railways let mills sell cloth in towns hundreds of miles away within a day of it leaving the loom.'],
  y: ['Grain', 'Sacks of wheat and barley from the valley farms, heading for the mills and bakeries of the cities.', 'Before railways, grain prices could double between neighbouring counties after a bad harvest. Rail freight evened them out.'],
  p: ['Dye', 'Casks of bright new dyes from the chemical works, wanted by every mill in the Reach.', 'In 1856 a teenage chemist, William Perkin, made the first synthetic dye, mauveine, by accident while trying to make quinine.'],
  k: ['Coal', 'Coal from the pits, to fire the cities\' furnaces, kitchens and, of course, locomotives.', 'Coal was by far the biggest freight on Victorian railways; whole lines were built just to carry it.'],
};
export const LOCO_LORE = 'Bigger locomotives can haul a load further in one run, but they cost more to keep in steam. Early freight engines worked at walking pace, and a long run meant stopping to take on water every few miles.';
export const SHARE_LORE = 'Every railway was built with borrowed money. Shares bring in cash today, but shareholders expect a dividend every year, and they want their stake back at the end.';

/** Town and city stories, in the same order as NODES in engine.js. */
export const NODE_LORE = [
  'A city of brickworks and chimneys. Harrowgate red is the colour of half the walls in the Reach.',
  'Pellham has the largest cloth hall in the hills, with a market under its arches every Saturday.',
  'Named after its stone quarries, Quarrybank grew rich on grain mills along its fast river.',
  'Redfern\'s dye works stain the river a different colour every day of the week.',
  'A grey stone city on the coalfield, where the pit wheels turn day and night.',
  'Tamsworth\'s great corn exchange is the busiest building in the Reach on market days.',
  'Upton Vale builds with its own red brick, and its brickmasters are proud of it.',
  'Vossberg\'s weavers were famous for their blue cloth long before the railway came.',
  'The dye merchants of Wexley trade in colours from all over the world.',
  'Yarrowby sits on the richest coal seam in the hills. Its miners say they can hear the trains underground.',
  'A small junction town with a water tower and a station far too big for it.',
  'Gilsby was a sheep fair once. Now it is a railway junction with a sheep fair.',
  'A coaching town that lost its coaches to the railway and built a goods yard instead.',
  'A moorland halt where the trains stop for water. The station master keeps bees.',
  'Jarrow Cross grew up where four lines met. Everyone in the town works for one railway or another.',
  'Kilnsey\'s lime kilns glow on the hillside at night, a landmark for engine drivers.',
  'A village of orchards and a single, very busy, level crossing.',
];
