// Masterhall stories and names: an old guild town of bell, glass and wood makers. Shown when a player taps a
// workshop, a commission or a hall. Flavour only; the rules are in engine.js and view.js.

export const PROLOGUE = 'The town has three smells: hot metal from the bell foundry, wood shavings from the joiners, and the sharp, clean smell of the glass furnace. Every door on the hill has an apprentice behind it, sweeping, watching and learning. They arrive knowing nothing. A few seasons later their hands know more than they can say, and one morning they hang up the apron and take a chair in one of the five halls. You run one of the craft houses. Your best worker is always about to leave you. Make their last job count, and choose their chair well.';

/** Workers' names, 36 of them (see nameIndex in view.js). */
export const WORKERS = ['Wren', 'Tobias', 'Maud', 'Alder', 'Isolde', 'Piers', 'Nell', 'Osric', 'Greta', 'Hugh', 'Linnet', 'Bram', 'Cecily', 'Rafe', 'Ottilie', 'Jory', 'Agnes', 'Fenn',
  'Marta', 'Silas', 'Ida', 'Corin', 'Beatrix', 'Emrys', 'Tilda', 'Lucas', 'Odette', 'Ned', 'Sabine', 'Walter', 'Petra', 'Gil', 'Rosalind', 'Anton', 'Hazel', 'Edmund'];

export const SHOP_LORE = {
  clay: 'Bell founders need clay before they need metal. A bell is cast in the gap between two shapes of clay, and one damp patch can crack a month of work.',
  wood: 'Planks are stacked with thin sticks between them so the air can reach every side. A joiner\'s rule of thumb: a year of drying for each inch of thickness.',
  pig: 'Coloured glass gets its colour from metals. Cobalt makes it blue, copper can make it green, and a tiny amount of gold makes it ruby red.',
  craft: 'One long bench, forty feet of elm, and everybody\'s elbows. The new ones watch the old ones\' hands and pretend not to.',
  take: 'The clerk reads each request aloud, once. Whoever says "ours" first has it, and has to live with it.',
  deliver: 'Carts are loaded before dawn, while the streets are empty. Straw, more straw, and somebody walking beside the glass all the way.',
  market: 'Spoons, stools, buttons, bottles. Nobody becomes famous on Market Row, but nobody there goes home without supper either.',
  hire: 'On hiring mornings the gate is full of parents giving last-minute advice. The good houses ask one question: "Show me your hands."',
};

export const HALL_LORE = {
  stores: 'The oldest hall smells of dust and linseed oil. Its masters know which cart holds the good clay before the cover comes off.',
  school: 'Here the masters teach. A child who has spent a winter in this hall walks into a workshop already knowing how to hold a chisel.',
  purse: 'Every guild kept a chest with several locks, and the keys were held by different masters, so that no one could open it alone.',
  makers: 'No speeches in this hall, only tools on the walls, each worn to the shape of one hand. Its masters still turn up at the bench "just to look".',
  patrons: 'Portraits, good chairs and very small glasses. Its masters know every mayor, bishop and theatre owner for three valleys around.',
};

export const ORDER_LORE = {
  doorbell: 'A row of small bells on springs, one for each shop door in the lane. The baker wants his to sound the cheerfullest.',
  tiles: 'Blue birds, white ground, and one bird facing the wrong way. The customer asked for that one.',
  toys: 'A bear, a goose and something that was going to be a horse. The children say it is a dog, and they are pleased with it.',
  oven: 'A brick-and-clay oven with a wooden door and a long peel to match. It has to be ready before the feast days.',
  fiddle: 'Curved at the ends, light in the hand, lined in green. The fiddle inside is worth less than the case, and the fiddler knows it.',
  jars: 'Forty jars with tight lids. The apothecary will paint the names on herself, because nobody else can spell them.',
  lantern: 'It hangs at the end of the harbour wall. Sailors do not care how it looks, only that it is lit.',
  mirror: 'The frame has more leaves than the garden outside. The glass was the easy part.',
  clock: 'It ticks softly by request. The last one could be heard in the next house.',
  fountain: 'Three basins, one stone fish, and a promise to the council that this one will not leak.',
  stagefront: 'Painted columns, painted curtains, painted clouds. From the tenth row nobody can tell which parts are wood.',
  puppets: 'A king, two clowns, a wolf and a grandmother. The strings are the puppeteer\'s business.',
  chandelier: 'Two hundred drops of glass, and every one has to be hung by hand while someone holds the ladder.',
  organ: 'A small organ, for a small chapel with a big choir. The pipes are wood, and the village sheds a tear at every low note.',
  window: 'A round window, taller than two people, held together with thin strips of lead. It looks dull from outside. Then you go in.',
  carousel: 'Eight horses, all galloping, all with different faces. The fair owner has already named them.',
  belltower: 'A set of bells tuned to one another. If one is wrong the whole town will hear about it, every hour, for a hundred years.',
  greatclock: 'Little figures come out at noon: a knight, a baker and a skeleton with a bell. Only a worker at the height of their skill dares set it going.',
};
