// Desi Tadka look for Ironvale: "Karkhana", India's age of mills, mines and steel. Same map, rules and numbers;
// ../reword.js re-themes the English board. The towns are real industrial towns from across India (the map is a
// game map, not a geographic one); the three ports are Bombay, Calcutta and Madras. Money is shown in rupees.
// Labour history is told plainly: the mills and mines were built by workers as much as by owners.
import { NODES } from './engine.js?v=mxqdwxud';
import { PROLOGUE, TYPE_LORE, ERA_LORE, NODE_LORE } from './lore.js?v=mxqdwxud';

// Same order as NODES in engine.js: 15 towns, then the ports (15 west, 16 north, 17 south-east).
const TOWNS = [ // matched to each town's industry slots
  ['Nagpur', 'Jamsetji Tata opened the Empress Mills here on 1 January 1877, the day Queen Victoria was proclaimed Empress of India. Coal was dug nearby at Kamptee.'],
  ['Jamshedpur', 'Once the village of Sakchi, chosen for India\'s first big steel works because ore, coal, water and the railway were all close by. Jamsetji Tata had planned a town of wide streets and shade trees, though he did not live to see it.'],
  ['Ghatsila', 'Copper has been dug in the hills around Ghatsila since ancient times. In the 1930s the Indian Copper Corporation began smelting it at Maubhandar.'],
  ['Ahmedabad', 'Ranchhodlal Chhotalal opened Ahmedabad\'s first cotton mill in 1861. Within fifty years the city had dozens, and in 1918 Gandhi led its mill workers in their fight for better pay.'],
  ['Singareni', 'The geologist William King found coal near Yellandu in 1871. Singareni Collieries still runs mines across Telangana.'],
  ['Bhadravati', 'On the Bhadra river, Sir M. Visvesvaraya set up the Mysore Iron Works in 1923, burning charcoal from the forests around it.'],
  ['Sholapur', 'Sholapur\'s mills made its cotton chaddars, the bedsheets, famous across India. Solapur chaddar has a GI tag.'],
  ['Jabalpur', 'A crossroads town on the Narmada. The Gun Carriage Factory opened here in 1904, and its potteries made pipes and jars from the local fire-clay.'],
  ['Dhanbad', 'The heart of the Jharia coalfield. The Indian School of Mines opened here in 1926 to train mining engineers.'],
  ['Raniganj', 'Commercial coal mining in India began here in 1774. The town also made fire-bricks and pottery from the clay that lay above the coal.'],
  ['Coimbatore', 'Robert Stanes opened Coimbatore\'s first cotton mill in 1888. The city grew into the Manchester of South India.'],
  ['Margherita', 'In Assam\'s far east, coal was mined at Margherita and Ledo from the 1880s. Italian engineers building the railway named the town after Queen Margherita of Italy.'],
  ['Kanpur', 'Kanpur\'s Elgin Mills opened in 1864, and its tanneries made boots and saddles for the army. The city became the great mill town of the north.'],
  ['Kulti', 'At Kulti the Bengal Iron Works began making pig iron in 1875, the start of modern iron making in India, using coal from the fields nearby.'],
  ['Khurja', 'A potters\' town in western Uttar Pradesh, famous for its blue-glazed crockery. Khurja pottery has a GI tag.'],
  ['Bombay', 'Cotton came down from the Deccan to Bombay\'s docks, and Girangaon, the mill village, sent cloth out across the Arabian Sea. Its mill workers\' strike of 1982 lasted well over a year.'],
  ['Calcutta', 'Capital of British India until 1911. Jute, tea and coal went out through the Kidderpore docks, opened in 1892.'],
  ['Madras', 'Fort St George, begun in 1644, was the East India Company\'s first fortress in India. Ships loaded off an open beach until a harbour was built in the late 1800s.'],
];

export const DESI = {
  title: 'Karkhana',
  wordmark: 'कारख़ाना',
  exact: [
    [PROLOGUE, 'In a single lifetime India\'s countryside of looms, wells and weekly haats gained chimneys. Coal was dug at Raniganj, cotton mills rose in Bombay, Ahmedabad and Coimbatore, and in 1907 the Tatas began a steel town in the forests of Jharkhand. Canals came first, then the railways. The business houses who built it all, and the workers who ran it, are still argued about over chai.'],
    [TYPE_LORE.coal[0], 'Collieries sink shafts into the coal seams. Coal fires every other industry, and it can only travel along canals and railways.'],
    [TYPE_LORE.coal[1], 'Fires have burned underground in the Jharia coalfield for more than a hundred years; the first was recorded in 1916.'],
    [TYPE_LORE.iron[0], 'Ironworks burn coal to smelt the ore from the hills. Iron is light work for a bullock cart, so it can be used anywhere.'],
    [TYPE_LORE.iron[1], 'The Tata Iron and Steel Company was founded in 1907 and rolled its first steel in 1912. In 1919 the town of Sakchi was renamed Jamshedpur after Jamsetji Tata.'],
    [TYPE_LORE.mill[0], 'Cotton mills spin and weave in shifts, day and night. Their cloth is worth nothing until a canal or railway carries it to a port.'],
    [TYPE_LORE.mill[1], 'Cowasji Nanabhai Davar founded Bombay\'s first cotton mill in 1854. By 1900 the mills of Girangaon employed tens of thousands of workers.'],
    [TYPE_LORE.pottery[0], 'Potteries need iron for their kilns and coal to fire them. Fine crockery sells in ports across the world.'],
    [TYPE_LORE.pottery[1], 'India\'s potters are among the oldest in the world: glazed pottery has been made here for centuries, and towns like Khurja still fire it in their kilns.'],
    [ERA_LORE[1][1], 'The Ganges Canal, opened in 1854 after Proby Cautley\'s survey, was then the largest canal in the world. Along the coast, the Buckingham Canal carried salt and goods by boat.'],
    [ERA_LORE[2][1], 'In 1863 the Great Indian Peninsula Railway climbed the Western Ghats up the Bhor Ghat, with a reversing station and dozens of tunnels. Many workers died building it.'],
    ...NODE_LORE.map((t, i) => [t, TOWNS[i][1]]),
    ['The Vale gazette', 'Karkhana Samachar'], ['Map of the Vale', 'Map of the mill towns'],
    ['You built the greatest empire', 'You built the biggest business house'],
  ],
  patterns: [
    ['£', '₹'],
    ['^(.+) built the greatest empire$', '$1 built the biggest business house'],
    ['^(.+) is scheming…$', '$1 is doing the hisaab…'],
  ],
  words: [
    ['Ironvale', 'Karkhana'],
    ['china', 'crockery'],
    ...NODES.map((N, i) => [N.name, TOWNS[i][0]]),
  ],
};
