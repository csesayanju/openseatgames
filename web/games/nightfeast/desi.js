// Desi Tadka look for Nightfeast: "Khau Galli", the late-night food lanes of Old Delhi's Chandni Chowk and
// Mumbai's khau gallis. Same rules and numbers; ../reword.js re-themes the English board (dishes, stories,
// cravings and a few labels). Every story is true; money is shown in rupees.
import { PROLOGUE, DISH_LORE, CRAVING_LORE } from './lore.js?v=mxq69p8b';
import { CRAVINGS } from './engine.js?v=mxq69p8b';

const DISH = { // classic → [Desi name, where from, a true fact]
  Churros: ['Jalebi', 'A kadhai of hot ghee on the corner of Dariba Kalan.', 'Jalebi batter is piped in spirals straight into hot ghee, then dunked in sugar syrup. The Old Famous Jalebi Wala in Chandni Chowk has been frying them since 1884.'],
  Mochi: ['Gulab Jamun', 'A halwai\'s brass tray, swimming in syrup.', 'The name joins the Persian gul, rose, and ab, water, for the rose syrup, with jamun, the dark purple fruit the fried balls look like.'],
  Baklava: ['Kulfi Falooda', 'A matka of kulfi packed in ice and salt.', 'Kulfi is milk boiled down for hours and frozen in cone-shaped moulds. It isn\'t churned like ice cream, so it is dense and melts slowly. Falooda adds rose syrup, basil seeds and thin vermicelli.'],
  Kulfi: ['Daulat ki Chaat', 'A thela in the Old Delhi lanes, only on winter mornings.', 'Daulat ki chaat is milk froth, whisked for hours and left out under the winter dew. It melts on the tongue, so it is only made in the cold months. In Lucknow it is called malai makhan.'],
  'Chilli Corn': ['Mirchi Pakoda', 'A thela by the station with a mountain of green chillies.', 'Fat green chillies are stuffed with spiced potato, dipped in gram flour batter and fried. In Jodhpur the mirchi bada is a breakfast institution.'],
  Tteokbokki: ['Vada Pav', 'A stall outside Dadar station, the queue running into the road.', 'Mumbai\'s favourite snack is a spiced potato vada in a soft pav with garlic chutney. Ashok Vaidya is credited with selling the first one outside Dadar station in 1966.'],
  'Mapo Tofu': ['Pav Bhaji', 'A huge flat tava on Juhu beach, hissing with butter.', 'Pav bhaji began in the 1850s as a quick, cheap late meal for Mumbai\'s textile mill workers: mashed vegetables cooked in butter with buttered pav.'],
  'Jerk Chicken': ['Chole Bhature', 'A Paharganj dhaba, open before office hours.', 'Spicy chickpeas with puffed fried bread are a Punjabi favourite. Delhi took them to heart after Partition in 1947, when Punjabi families brought their kitchens with them.'],
  Dumplings: ['Samosa', 'A halwai\'s giant kadhai, frying since dawn.', 'The samosa came to India with traders from Central Asia. The traveller Ibn Battuta described them at the court of Muhammad bin Tughlaq in the 1300s, filled with minced meat. Potatoes came much later.'],
  Empanadas: ['Aloo Tikki', 'A wide iron tava crusted with years of ghee.', 'Potatoes reached India with the Portuguese around the 1600s, and today India grows more of them than almost any other country.'],
  Takoyaki: ['Paratha', 'Parathe Wali Gali, Chandni Chowk.', 'The paratha shops of Parathe Wali Gali have been frying stuffed parathas in ghee since the 1870s, and families there have run the same shops for generations.'],
  Shawarma: ['Seekh Kebab', 'The lanes outside Jama Masjid, smoky with charcoal.', 'Karim\'s, near Jama Masjid, opened in 1913. Its founders say their family once cooked for the Mughal court.'],
  Pickles: ['Bhel Puri', 'A cart on Chowpatty beach, with a lamp hung on a pole.', 'Bhel is puffed rice tossed with sev, onion, potato, tamarind and green chutneys. Mumbai\'s Girgaon Chowpatty beach is its home.'],
  'Green Mango': ['Pani Puri', 'A bhaiya with a matka of spiced water and a basket of puris.', 'One snack, many names: golgappa in Delhi, pani puri in Mumbai, puchka in Kolkata, pani ke batashe in Lucknow. The vendor fills them one by one, as fast as you can eat.'],
  Ceviche: ['Dahi Bhalla', 'A shop by the old police station in Chandni Chowk.', 'Lentil dumplings soaked soft and drowned in cool curd, sweet tamarind and green chutney. Natraj Dahi Bhalla in Chandni Chowk has served them since 1940.'],
  'Tom Yum': ['Raj Kachori', 'A chaat counter with a queue at the steel railing.', 'Raj means royal: a kachori the size of a small bowl, cracked open and filled with potato, sprouts, curd and three chutneys.'],
  'Mint Tea': ['Cutting Chai', 'A tapri at the bus stop, the kettle never off the stove.', 'A cutting is half a glass of strong sweet chai. Mumbai\'s tapris sell it cut in half so the money goes further.'],
  'Ginger Beer': ['Banta', 'A cart of thick green bottles with a glass marble in the neck.', 'Banta is lemon soda in a Codd-neck bottle, invented in England by Hiram Codd in 1872. The gas pushes a glass marble up to seal the bottle, and you pop it open with a thump.'],
  Horchata: ['Lassi', 'A dairy in Amritsar, glasses as tall as your forearm.', 'Punjabi lassi is curd churned with sugar, served in a tall steel glass and topped with a thick layer of malai.'],
  'Bubble Tea': ['Thandai', 'A big copper pot by the temple at Holi.', 'Thandai is cold milk ground with almonds, fennel, black pepper, rose petals and saffron. It is the drink of Holi and Mahashivratri.'],
};
const CUISINE = { Sweet: 'Meetha', Spicy: 'Teekha', Savoury: 'Namkeen', Sour: 'Khatta', Drinks: 'Sharbat' };
const CRAVE = { // id → [Desi patron, the story]
  hot: ['Mirchi Seth', 'A spice trader from Khari Baoli who chews bhut jolokia for fun. That chilli from Northeast India was named the world\'s hottest by Guinness World Records in 2007.'],
  sugar: ['The Bachcha Party', 'A gang of kids from the colony with ten rupees each, out after the Ramlila. They want sweets, all the same kind, so nobody fights.'],
  all5: ['The Food Blogger', 'She has one night, one phone and forty thousand followers waiting. One bite of everything, please, and good light.'],
  wide: ['The Dabbawalas', 'Mumbai\'s dabbawalas carry home-cooked lunches across the city by train and bicycle, around 200,000 tiffins a day. After work, everyone in the team wants something different.'],
  big: ['Pehlwan ji', 'A wrestler from the akhara with a bout tomorrow. The Great Gama, the most famous pehlwan of all, was said to drink litres of milk and eat a mountain of almonds every day.'],
  twin3: ['Nawab Sahab', 'An old nawab in a sherwani who only eats the best, and says so loudly. Two of the finest dishes on one plate will keep him quiet.'],
  ones: ['The Hostel Boys', 'North Campus students at the end of the month, pooling their last coins. Cheap, simple and plenty of it.'],
  feast5: ['The Baraat', 'A baraat has danced its way out of the shaadi and into the galli. One cuisine, lots of it, right now.'],
};

export const DESI = {
  title: 'Khau Galli',
  wordmark: 'खाऊ गली',
  exact: [
    [PROLOGUE, 'When the shutters come down on the cloth shops, the khau galli wakes up. Kadhais hiss, tavas smoke, and the halwais shout their prices down the lane. From Chandni Chowk to Mumbai\'s food streets, the best dishes go fast, and anything that sits too long goes cold. Fill your hands, serve the best thalis, and keep the hungry happy.'],
    ...Object.keys(DISH).flatMap(d => [[DISH_LORE[d][0], DISH[d][1]], [DISH_LORE[d][1], DISH[d][2]]]),
    ...Object.keys(CRAVE).map(id => [CRAVING_LORE[id], CRAVE[id][1]]),
    ['Market log', 'Galli ki khabar'], ['Market closed', 'Galli band'], ['Diners', 'Khane wale'],
    ['The lanterns are lit.', 'The galli lights up.'], ['The lanterns are out. The night market has closed.', 'The shutters are down. The khau galli has closed.'],
    ['The kitchens are empty. This is the last round.', 'The halwais have run out. This is the last round.'],
  ],
  patterns: [
    ['(\\d+(?:, \\d+)+) lanterns\\b', '₹$1'],
    ['(\\d+) lanterns?\\b', '₹$1'],
    ['^(.+) is choosing…$', '$1 is deciding, bhai…'],
  ],
  words: [
    ['Nightfeast', 'Khau Galli'],
    ...Object.entries(DISH).map(([k, [d]]) => [k, d]),
    ...Object.entries(CUISINE),
    ...Object.entries(CRAVE).map(([id, [who]]) => [CRAVINGS[id][0], who]),
    ['the night market', 'the khau galli'], ['night market', 'khau galli'], ['The market', 'The galli'], ['the market', 'the galli'],
    ['the kitchens', 'the halwais\' kitchens'],
    ['lanterns', 'rupees'], ['lantern', 'rupee'], ['Lanterns', 'Rupees'],
  ],
};
