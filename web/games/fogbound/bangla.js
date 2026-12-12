// Bangla look for Fogbound: "Sundarban" (সুন্দরবন), the mangrove islands of the Bengal delta. Same map, rules and
// numbers; only words, stories and colours change. view.js rewords the board with ../reword.js.
import { NAMES } from './engine.js?v=mxk73rdq';
import { ROLE_LORE, ISLE_LORE } from './lore.js?v=mxk73rdq';

// Same order as NAMES in engine.js. Ghats (harbours): 0, 3, 6, 13, 19, 26, 29, 32. Patrol camps: 9, 15, 16, 22.
const ISLES = [
  ['Gosaba', 'In the early 1900s Sir Daniel Hamilton bought land here and set up a village cooperative, with its own bank and rice mill. The ghat is busy from first light.'],
  ['Kumirmari', 'Kumir means crocodile. Estuarine crocodiles still bask on the mudbanks of these creeks at low tide.'],
  ['Chhoto Mollakhali', 'A village of shrimp ponds and paddy, kept from the tide by mud embankments that are mended every year.'],
  ['Basanti', 'A busy market ghat where boats from a dozen islands tie up to sell fish, crabs and honey.'],
  ['Jharkhali', 'Mangrove saplings are raised in a nursery here, to replant banks that the river has eaten away.'],
  ['Pirkhali', 'A creek so narrow that the mangrove branches meet overhead and the water stays dark at noon.'],
  ['Hingalganj', 'A ghat on the Ichamati river, which forms part of the border with Bangladesh.'],
  ['Rangabelia', 'Village women here weave mats and run a school, a long boat ride from the nearest town.'],
  ['Pakhiralay', 'Pakhiralay means home of the birds. Kingfishers, egrets and herons fill the trees along its banks.'],
  ['Sajnekhali', 'A forest camp with a tall watchtower. The patrol keeps a boat here day and night.'],
  ['Dayapur', 'A quiet village where honey collectors pray to Bonbibi, the forest goddess, before going into the jungle.'],
  ['Satjelia', 'Embankments of mud and bamboo hold back the tide. When a big storm breaks them, salt water ruins the fields for years.'],
  ['Kalash', 'A wide, windy island near the sea, where olive ridley turtles have been seen coming ashore.'],
  ['Canning', 'Port Canning was built in the 1860s to rival Calcutta, but the Matla river silted up and the great port never came. Its ghat is still busy.'],
  ['Bali', 'Bali island is known for its village eco-camps, where former poachers now work as forest guides.'],
  ['Sudhanyakhali', 'A forest camp and watchtower beside a sweet-water pond. Animals come to drink, and the patrol watches the creek.'],
  ['Dobanki', 'Dobanki has a raised canopy walk through the mangroves, fenced in steel mesh, and a patrol post on the bank.'],
  ['Burirdabri', 'A camp far out in the forest. From here you can see across the Raimangal river into Bangladesh.'],
  ['Chamta', 'Deep in the core of the tiger reserve. Few boats come here, and none of them by choice.'],
  ['Kultali', 'A mainland ghat at the forest\'s edge. Its fishers set out before dawn, so the quay is empty just before first light.'],
  ['Bonnie Camp', 'One of the tallest watchtowers in the Sundarbans. On a clear day the guards can see for miles. Tonight is not clear.'],
  ['Mayadwip', 'Mayadwip means island of illusion. The channels around it shift with every tide, and the charts are never quite right.'],
  ['Netidhopani', 'Legend says Behula met Neti the washerwoman here on her way to bring her husband back to life. The ruins of an old temple stand in the forest. The patrol watches this crossing.'],
  ['Haldibari', 'Haldi means turmeric. The mud here is yellow-brown, and so is the water at low tide.'],
  ['Jhingakhali', 'Mud crabs scuttle into their holes at the splash of an oar. Crab catchers check their lines at every low tide.'],
  ['Lothian Island', 'A wildlife sanctuary of mangrove and mudflat, with no village at all.'],
  ['Namkhana', 'A fishing harbour where trawlers unload ilish in the monsoon. In the crowd, no one notices one more boat.'],
  ['Patharpratima', 'A cluster of islands at the river mouth, with ghats on every side.'],
  ['Mousuni', 'An island the sea is slowly eating. Each year the high tide reaches a few more homes.'],
  ['Frasergunj', 'Named after Andrew Fraser, a governor of Bengal who liked the place and built a house here. The sea has since taken it.'],
  ['Henry Island', 'A long, empty beach backed by mangroves, where red crabs cover the sand.'],
  ['Jambudwip', 'In winter, fishers camp here to dry their catch on long bamboo racks.'],
  ['Sagar', 'Where the Ganga meets the sea. Every January, at Gangasagar Mela, pilgrims crowd onto the island to bathe. Goods landed here go on to ships bound across the bay.'],
];
export const BANGLA = {
  title: 'Sundarban', bn: 'সুন্দরবন',
  exact: [
    ...ISLE_LORE.map((t, i) => [t, ISLES[i][1]]),
    ['The night', 'রাত · The night'], // labels in Bengali script
    [ROLE_LORE.smuggler, 'You are a dakat, a river pirate. Your nouka runs without a lantern through the mangrove creeks, and at every ghat someone waits for what you carry. The moment you land, the whole forest patrol will know where you are.'],
    [ROLE_LORE.patrol, 'The Forest Patrol rows the creeks in pairs and listens more than it looks. In kuasha this thick, the splash of an oar carries farther than any torch, and there are tigers on the banks.'],
  ],
  words: [
    ['Fogbound', 'Sundarban'], ['Harbour Patrol', 'Forest Patrol'], ["Ship's log", 'বনের খাতা · Forest diary'],
    ['Smuggler', 'Dakat'], ['smuggler', 'dakat'],
    ['Harbours', 'Ghats'], ['harbours', 'ghats'], ['Harbour', 'Ghat'], ['harbour', 'ghat'],
    ['Boat', 'Nouka'], ['boats', 'noukas'], ['boat', 'nouka'],
    ['fog', 'kuasha'], ['Fog', 'Kuasha'],
    ...NAMES.map((n, i) => [n, ISLES[i][0]]),
  ],
};
