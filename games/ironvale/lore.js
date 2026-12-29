// Sootwater stories: shown when a player taps a town, a port or an industry. Flavour only; no rules here.

export const PROLOGUE = 'For a thousand years this vale was sheep, mills on a clear stream and a market every Thursday. Then someone found coal under Lowmoor and iron in the hills above Brindle, and everything changed in a single lifetime. Canals came first, then the railways. The stream ran black, people began to call the place Sootwater, and the families who built its industries are still argued about in its pubs.';

/** Industry → [story, a true fact from the age of industry]. */
export const TYPE_LORE = {
  coal: ['Collieries sink shafts into the seams under the Vale. Coal fires every other industry, and it can only travel along canals and railways.', 'Early coal mines were drained by Thomas Newcomen\'s steam engine, first set to work in 1712 near Dudley.'],
  iron: ['Ironworks burn coal to smelt the ore from the hills. Iron is light work for a cart, so it can be used anywhere in the Vale.', 'In 1709 Abraham Darby smelted iron with coke instead of charcoal at Coalbrookdale, which made cheap iron possible. His grandson built the first iron bridge nearby in 1779.'],
  mill: ['Cotton mills spin and weave day and night. Their cloth is worth nothing until a canal or railway carries it to a port.', 'Richard Arkwright\'s mill at Cromford, opened in 1771, ran its water-powered spinning machines around the clock in shifts.'],
  pottery: ['Potteries need iron for their kilns and coal to fire them. Fine Vale china sells in ports across the world.', 'Josiah Wedgwood opened his Etruria works in 1769, one of the first factories to split a craft into many specialised jobs.'],
};
export const ERA_LORE = {
  1: ['The canal age', 'The Bridgewater Canal, opened in 1761, is said to have halved the price of coal in Manchester. A canal boat pulled by one horse could carry as much as dozens of packhorses.'],
  2: ['The rail age', 'The Liverpool and Manchester Railway, opened in 1830, was the first line to carry passengers and goods on a timetable using steam alone.'],
};

/** Town and port stories, in the same order as NODES in engine.js. */
export const NODE_LORE = [
  'A sleepy market town whose stream once turned twelve water wheels. Its first colliery was dug by a vicar.',
  'Brindle sits on the iron hills. The night sky over its furnaces glows orange, and travellers think the town is on fire.',
  'Copper was mined here once, and the town kept the name long after the copper ran out.',
  'A wool town on the old drovers\' road, proud of its stone bridge and its three rival brass bands.',
  'Elmbridge lost its elms to make lock gates for the canal. Its potters say the clay here is the finest in the Vale.',
  'A quiet farming village that woke up one morning to find a railway surveyor in every field.',
  'Granby\'s weavers worked at home for generations, and they marched in protest the day the first mill opened.',
  'A crossroads town with a coaching inn, a smithy, and a lot of opinions about who should build what.',
  'The heart of the Vale. Ivyhill\'s Thursday market has run since before anyone wrote things down.',
  'Named after the family who owned every house here. They still own most of them.',
  'Kestle\'s millpond freezes every winter, and the whole town skates on it by lantern light.',
  'Lowmoor is where coal was first found in the Vale, in a ditch dug by a farmer looking for water.',
  'A busy weaving town. Marrow cloth was famous for its blue dye, made from woad grown on the hillsides.',
  'Netherby sits low on the river, where barges once waited for the tide. Its ironmasters are the richest people in the Vale.',
  'A village of orchards and kilns. Oakhurst cider and Oakhurst plates are both sent down to Saltquay.',
  'The old western harbour, where cotton bales come in from overseas and Vale cloth goes out.',
  'A northern port of grey stone wharves. Its merchants buy china by the crate for the great houses of the capital.',
  'The newest and busiest port, at the river mouth. Ships wait three deep to load.',
];
