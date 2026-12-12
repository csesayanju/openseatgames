// Bangla look for Tidemark: "Nodir Haat" (নদীর হাট), a river market at dawn in Bengal. Same rules and numbers;
// only words, stories and colours change. view.js rewords the board with ../reword.js.
import { GOOD_LORE, ORDER_LORE } from './lore.js?v=mxk73rdq';

const GOOD = { // classic → [name, plural/label, where from, a true fact]
  rice: ['chaal', 'Chaal', 'The paddies of Burdwan, where fragrant Gobindobhog rice is grown.', 'Gobindobhog is a small, sweet-smelling rice from Bengal. It is the rice cooked for bhog, the offering, in many temples and at Durga Pujo.'],
  mango: ['aam', 'Aam', 'The orchards of Malda and Murshidabad.', 'Malda is famous for its Himsagar, Langra and Fazli mangoes. Some old Bengal mango trees are well over 100 years old and still fruit.'],
  fish: ['ilish', 'Ilish', 'Boats on the Padma and the Hooghly, out in the monsoon rain.', 'Ilish, the hilsa, lives in the sea but swims up the rivers to lay its eggs. It is the national fish of Bangladesh, and Bengalis argue happily over which river\'s ilish tastes best.'],
  tea: ['cha', 'Cha', 'The hill gardens of Darjeeling, picked two leaves and a bud at a time.', 'Darjeeling tea is sometimes called the champagne of teas. The first flush, picked in spring, is the most prized.'],
  silk: ['resham', 'Resham', 'The looms of Murshidabad and Bishnupur.', 'Baluchari saris, woven in Bishnupur, show whole scenes from the Ramayana and Mahabharata in silk along their borders.'],
};
const ORDERS = { // classic name → [Bengali name, who is buying]
  'Harvest Feast': ['Nabanna', 'Nabanna is the Bengali festival of new rice, when the first grain of the harvest is cooked into sweets and shared.'],
  'Temple Offering': ['Pujor Bhog', 'Mangoes and cups of cha laid out at dawn as bhog, an offering at the village temple.'],
  "Tailor's Bolt": ['Darjir Thaan', 'The darji at the corner is stitching a wedding panjabi and needs his thaan of silk before evening.'],
  "Fisher's Supper": ['Jeler Bhaat', 'After a night on the river, the jele, the fishermen, eat their own catch with a mountain of rice.'],
  "Monk's Pantry": ['Ashramer Bhandar', 'The ashram by the river feeds everyone who comes to its door, and brews cha all night for its kirtan singers.'],
  'Village Wedding': ['Biye Bari', 'A Bengali wedding house needs a little of everything: rice for luck, mangoes, fish, cha for the elders and silk for the bride.'],
  "Merchant's Chest": ['Saudagarer Sinduk', 'A saudagar, a merchant, bound down the river to Kolkata packs cha and a length of silk to sell.'],
  'River Picnic': ['Choruibhati', 'A choruibhati is a winter picnic by the river: sweet mango and fried fish on banana leaves.'],
  "Governor's Banquet": ['Zamindar Barir Bhoj', 'The zamindar\'s cooks want the best ilish, fine cha and silk to drape the thakur dalan.'],
  'Lantern Festival': ['Akash Prodip', 'In the month of Kartik, families hang akash prodip, sky lamps, on tall bamboo poles to light the way for their ancestors.'],
  "Sailor's Rations": ['Majhir Rasad', 'Rice and dried fish for a majhi, a boatman, setting out on a long trip down the river.'],
  'Tea Caravan': ['Cha-er Chalan', 'A load of Darjeeling cha heading down to the auction houses of Kolkata, with dried mango for the road.'],
  'Dowry Gift': ['Tattwa', 'Tattwa are the beautifully wrapped gifts the two families send each other at a Bengali wedding: silk, sweets and the year\'s best mangoes.'],
  'Night Kitchen': ['Pice Hotel', 'Kolkata\'s pice hotels have served cheap, home-style rice and fish meals for over a hundred years.'],
  'Rice Barge': ['Dhaner Nouka', 'A big wooden nouka is buying rice by the sack to carry to the towns downriver.'],
  'Pearl Diver Party': ['Jamai Shashthi', 'On Jamai Shashthi, mothers-in-law feast their sons-in-law: plenty of fish, and mangoes, because it falls in mango season.'],
};
const NEWS = {
  'Monsoon floods the paddies': 'The barsha floods the paddies',
  'A royal wedding is announced': 'A zamindar\'s wedding is announced',
  'Blight in the upriver orchards': 'A kalboishakhi storm hits the Malda orchards',
  'Record catch at the reef': 'Record ilish catch at Diamond Harbour',
  'Tea clippers held up by storms': 'Landslides stop the Darjeeling toy train',
  'The silk road reopens': 'The Murshidabad looms are busy again',
  'Temple festival week': 'Durga Pujo week',
  'Drought in the lowlands': 'The rains fail in Bankura',
  'Fishing ban for the spawning season': 'Ilish fishing ban for the spawning season',
  'Bumper tea harvest': 'Bumper first flush in Darjeeling',
  'A merchant fleet drops anchor': 'Merchant ships tie up at Kolkata port',
  'Mango season peaks': 'Himsagar season peaks',
  'Calm waters, a quiet market': 'Calm waters, a quiet haat',
  'Spice traders buy up the tea': 'Burrabazar traders buy up the cha',
};
const from = s => 'From ' + s.charAt(0).toLowerCase() + s.slice(1);

export const BANGLA = {
  title: 'Nodir Haat', bn: 'নদীর হাট',
  prologue: 'Before the sun is up, the ghat at Nodir Haat fills with boats. Farmers row down from the paddies and orchards, fishers come in from the river with their ilish, and the merchants on the ghat shout prices across the water. By the time the tide turns, one trader will have made the most of the morning.',
  exact: [
    ...Object.keys(GOOD).flatMap(g => [[from(GOOD_LORE[g][0]), from(GOOD[g][2])], [GOOD_LORE[g][1], GOOD[g][3]]]),
    ...Object.keys(ORDERS).map(k => [ORDER_LORE[k], ORDERS[k][1]]),
    ['Orders', 'ফরমাশ · Orders'], ['Traders', 'ব্যাপারী · Traders'], // labels in Bengali script
  ],
  words: [
    ['Tidemark', 'Nodir Haat'],
    ...Object.entries({ rice: 0, mango: 0, fish: 0, tea: 0, silk: 0 }).flatMap(([g]) => [[g, GOOD[g][0]], [g[0].toUpperCase() + g.slice(1), GOOD[g][1]]]),
    ['Mangoes', 'Aam'], ['mangoes', 'aam'],
    ...Object.entries(ORDERS).map(([k, [b]]) => [k, b]),
    ...Object.entries(NEWS),
    ['Pier prices', 'ঘাটের দর · Ghat prices'], ['the pier', 'the ghat'], ['pier', 'ghat'], ['Market log', 'হাটের খবর · Haat khobor'], ['Market closed', 'Haat closed'],
    ['coins', 'taka'], ['coin', 'taka'],
  ],
};
