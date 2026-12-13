// Desi Tadka look for Tidemark: "Kochi Bazaar", the tidal backwater market of Kochi, where boats from all over
// India tie up at the jetties of Mattancherry. Same rules and numbers; ../reword.js re-themes the English board
// (stories, names and a few labels). Every story is true; prices are shown in rupees.
import { PROLOGUE, GOOD_LORE, ORDER_LORE } from './lore.js?v=mxli4pvh';

const GOOD = { // classic → [name in sentences, name on labels, where from, a true fact]
  rice: ['Matta', 'Matta', 'The paddy fields of Palakkad, the rice bowl of Kerala.', 'Palakkadan Matta is a red-brown rice with a GI tag. Kerala eats it par-boiled, with fish curry, morning, noon and night.'],
  mango: ['Alphonso', 'Alphonso', 'The orchards of Ratnagiri and Devgad, shipped down the Konkan coast.', 'Hapus, the Alphonso, is said to be named after the Portuguese general Afonso de Albuquerque. Ratnagiri Alphonso has a GI tag.'],
  fish: ['karimeen', 'Karimeen', 'The Vembanad backwaters, caught from canoes at dawn.', 'Karimeen, the pearl spot, is Kerala\'s state fish. Karimeen pollichathu is the fish wrapped in banana leaf and roasted.'],
  tea: ['chai', 'Chai', 'The estates of Munnar, high in the Western Ghats.', 'A monorail and then a little railway once carried Munnar\'s tea down the hills, until the great flood of 1924 washed the line away.'],
  silk: ['Kanjeevaram', 'Kanjeevaram', 'The looms of Kanchipuram in Tamil Nadu.', 'A Kanjeevaram sari\'s border is often woven separately and interlocked with the body so firmly that the sari tears before the join does.'],
};
const ORDERS = { // classic name → [Desi name, who is buying]
  'Harvest Feast': ['Bihu Uruka', 'On Uruka night, before Magh Bihu, Assamese villages feast together in bamboo huts by the fields: fish, rice and plenty of it.'],
  'Temple Offering': ['Vishu Kani', 'On Vishu morning in Kerala, the first sight is the kani: golden fruit, mangoes among them, laid out before the lamp. Chai for the relatives comes after.'],
  "Tailor's Bolt": ['Darzi ka Order', 'The darzi in Chandni Chowk is stitching a wedding sherwani and needs his silk today, plus a cutting chai to keep going.'],
  "Fisher's Supper": ['Toddy Shop Thali', 'Kerala\'s roadside toddy shops are famous for their fiery fish curry served with a mound of rice.'],
  "Monk's Pantry": ['Golden Temple Langar', 'The langar at Amritsar\'s Golden Temple feeds tens of thousands every day, free, sitting together on the floor. Rice by the sack, and chai on the boil all day.'],
  'Village Wedding': ['Shaadi ki Daawat', 'A wedding needs a little of everything: rice for luck, mangoes, fish, chai for the elders and silk for the bride.'],
  "Merchant's Chest": ['Seth ki Tijori', 'A Marwari seth bound for Calcutta packs chai and a length of silk in his tin trunk to sell along the way.'],
  'River Picnic': ['Picnic on the Kayal', 'A day on a houseboat on the backwaters: fried karimeen and sliced mango on the deck.'],
  "Governor's Banquet": ['Maharaja ki Daawat', 'Mattancherry Palace, built by the Portuguese and given to the Raja of Kochi in 1555, still has its murals. The royal kitchen wants the best fish, fine chai and silk.'],
  'Lantern Festival': ['Diwali Gifts', 'Diwali boxes go out to every relative: a silk sari, a tin of good chai and a packet of aam papad.'],
  "Sailor's Rations": ['Khalasi ka Rashan', 'Rice and dried fish for the khalasis, the sailors, of a dhow about to cross the Arabian Sea.'],
  'Tea Caravan': ['Highway Dhaba', 'A truckers\' dhaba on the highway needs strong chai by the bucket and mango lassi for the afternoon.'],
  'Dowry Gift': ['Godh Bharai', 'At a godh bharai, the baby shower, the mother-to-be is given silk saris and a lap full of fruit.'],
  'Night Kitchen': ['Thattukada', 'Kerala\'s thattukadas, the night street stalls, fry fish and serve rice till late.'],
  'Rice Barge': ['Kettuvallam', 'Long before tourists, Kerala\'s kettuvallams were rice barges, their hulls tied together with coir rope, not a single nail.'],
  'Pearl Diver Party': ['Pearl Fishers\' Feast', 'For centuries divers off Thoothukudi brought up pearls from the Gulf of Mannar. A good season meant a fish feast for the whole village.'],
};
const NEWS = {
  'Monsoon floods the paddies': 'The monsoon floods Kuttanad',
  'A royal wedding is announced': 'A big fat Indian wedding is announced',
  'Blight in the upriver orchards': 'Unseasonal hail hits Ratnagiri\'s orchards',
  'Record catch at the reef': 'Record catch in Fort Kochi\'s Chinese nets',
  'Tea clippers held up by storms': 'Landslide blocks the Munnar ghat road',
  'The silk road reopens': 'Kanchipuram\'s looms are humming again',
  'Temple festival week': 'Thrissur Pooram week',
  'Drought in the lowlands': 'The monsoon is late this year',
  'Fishing ban for the spawning season': 'Monsoon trawling ban on the Kerala coast',
  'Bumper tea harvest': 'Bumper first flush in Assam',
  'A merchant fleet drops anchor': 'Cargo ships berth at Willingdon Island',
  'Mango season peaks': 'Hapus season peaks',
  'Calm waters, a quiet market': 'Calm kayal, slow bazaar',
  'Spice traders buy up the tea': 'Mattancherry spice traders buy up the chai',
};
const from = s => 'From ' + s.charAt(0).toLowerCase() + s.slice(1);

export const DESI = {
  title: 'Kochi Bazaar',
  wordmark: 'कोच्चि बाज़ार',
  exact: [
    [PROLOGUE, 'Before the sun clears the coconut palms, the backwaters of Kochi fill with boats. Farmers paddle down from the paddies, fishers lift the great Chinese nets, and the traders of Mattancherry shout prices across the water. By the time the tide turns, one trader will have made the most of the morning.'],
    ...Object.keys(GOOD).flatMap(g => [[from(GOOD_LORE[g][0]), from(GOOD[g][2])], [GOOD_LORE[g][1], GOOD[g][3]]]),
    ...Object.keys(ORDERS).map(k => [ORDER_LORE[k], ORDERS[k][1]]),
    ['Market log', 'Bazaar ki khabar'], ['Market closed', 'Bazaar band'], ['The market has closed.', 'The bazaar has shut for the day.'],
    ['The market opens at dawn.', 'The bazaar opens at dawn.'], ['Traders', 'Vyapari'],
  ],
  patterns: [
    ['(\\d+) coins', '₹$1'],
    ['(\\d+) coin\\b', '₹$1'],
    ['^(.+) is haggling…$', '$1 is doing mol-bhav…'],
  ],
  words: [
    ['Tidemark', 'Kochi Bazaar'],
    ...Object.keys(GOOD).flatMap(g => [[g, GOOD[g][0]], [g[0].toUpperCase() + g.slice(1), GOOD[g][1]]]),
    ['Mangoes', 'Alphonso'], ['mangoes', 'Alphonso'],
    ...Object.entries(ORDERS).map(([k, [b]]) => [k, b]),
    ...Object.entries(NEWS),
    ['Pier prices', 'Jetty prices'], ['the pier', 'the jetty'], ['pier', 'jetty'],
    ['coins', 'money'], ['coin', 'rupee'],
  ],
};
