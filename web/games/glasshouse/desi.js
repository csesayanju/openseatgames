// Desi Tadka look for Glasshouse: "Lalbagh", the botanical garden of Bengaluru and its 1889 Glass House, home of
// India's best-loved flower shows. Same rules and numbers; ../reword.js re-themes the English board (stories,
// names and a few labels). Every plant is a real plant grown somewhere in India, matched to the same element and
// tier; every visitor is a fictional guest from a different corner of the country. Every story is true.
import { PROLOGUE, TIER_LORE, PLANT_LORE, NAT_LORE } from './lore.js?v=mxm0p9uf';

const EL = { Sun: 'Dhoop', Rain: 'Baarish', Soil: 'Mitti', Wind: 'Hawa', Moonlight: 'Chandni', Moon: 'Chandni', Honey: 'Shahad', honey: 'shahad' };
const TIERS = { Seedling: 'Paudha', Shrub: 'Jhaadi', 'Rare bloom': 'Anmol phool', Seedlings: 'Paudhe', Shrubs: 'Jhaadiyan', 'Rare blooms': 'Anmol phool',
  seedling: 'paudha', shrub: 'jhaadi', 'rare bloom': 'anmol phool' };

/** Classic plant → [Desi name, where it grows, a true fact]. Same element and tier as the classic card. */
const PLANTS = {
  // Dhoop · Paudha
  Marigold: ['Kanakambaram', 'Gardens of Tamil Nadu and Karnataka.', 'Its orange flowers are strung into hair garlands with jasmine. Unlike jasmine, they stay fresh for days.'],
  Zinnia: ['Jeera', 'Dry fields of Gujarat and Rajasthan.', 'Unjha in Gujarat has one of the biggest cumin markets in the world. No dal tadka is complete without it.'],
  Poppy: ['Bajra', 'Sandy fields of Rajasthan.', 'India grows more pearl millet than any other country. In Rajasthan winters, bajra rotis come with ghee and gur.'],
  Calendula: ['Til', 'Fields of the Deccan and Gujarat.', 'At Makar Sankranti in Maharashtra, people swap til-gul, sesame and jaggery sweets, and say "eat sweet, speak sweet".'],
  Cosmos: ['Guntur mirchi', 'Red chilli fields of Andhra Pradesh.', 'The Guntur chilli yard is one of the biggest chilli markets in Asia. In season the whole town smells of it.'],
  Lantana: ['Jowar', 'Dry fields of Maharashtra and north Karnataka.', 'Jowar bhakri, a flatbread of sorghum, is the everyday bread of rural Maharashtra.'],
  Portulaca: ['Ragi', 'Red-earth farms of Karnataka.', 'Ragi mudde, balls of finger millet, are a staple of rural Karnataka, swallowed with saaru rather than chewed.'],
  Gazania: ['Thechi', 'Courtyards and temple gardens of Kerala.', 'This red ixora is a favourite flower for temple pooja in Kerala, and goes into many an Onam pookalam.'],
  // Dhoop · Jhaadi
  Sunflower: ['Amaltas', 'Roadsides all over India, golden in April.', 'As kanikonna it is Kerala\'s state flower. Its hanging yellow clusters are laid out for Vishu kani.'],
  Agave: ['Khejri', 'The Thar desert of Rajasthan.', 'In 1730 at Khejarli, Amrita Devi Bishnoi and 362 others gave their lives to stop the king\'s men felling their khejri trees.'],
  'Bird of Paradise': ['Kachnar', 'Foothills of the Himalayas and gardens of Lucknow.', 'Its buds are cooked as a sabzi and pickled in Himachal and Awadh. The leaves are shaped like a camel\'s footprint.'],
  Hibiscus: ['Mehndi', 'Hedges and farms of Rajasthan.', 'Sojat in Rajasthan grows so much henna that Sojat mehndi has its own GI tag. No shaadi happens without it.'],
  Bougainvillea: ['Kagaz phool', 'Walls and traffic islands of every Indian city.', 'The bright "petals" are papery bracts. The real flowers are tiny and white, tucked inside.'],
  'King Protea': ['Buransh', 'Hill forests of Uttarakhand, red in spring.', 'The rhododendron is Uttarakhand\'s state tree. Its petals are made into a sweet red sherbet.'],
  // Dhoop · Anmol phool
  Saguaro: ['Talipot palm', 'Coastal Kerala and Karnataka.', 'It flowers only once, after decades, with one of the biggest flower clusters of any plant, and then dies. Its leaves were once used for palm-leaf manuscripts.'],
  Welwitschia: ['Rohida', 'The Thar desert.', 'Rajasthan\'s state flower. Its orange blooms light up the desert in spring, and its tough wood is called Marwar teak.'],
  'Dragon Blood Tree': ['Thimmamma banyan', 'Anantapur district, Andhra Pradesh.', 'Thimmamma Marrimanu, a single banyan, made the Guinness Book in 1989 for the widest tree canopy in the world.'],
  Baobab: ['Khorasani imli', 'Mandu in Madhya Pradesh, among the ruined palaces.', 'These African baobabs are thought to have come to Mandu with traders centuries ago. Their sour fruit is sold by the roadside.'],
  // Baarish · Paudha
  'Maidenhair Fern': ['Lingru', 'Stream banks of Himachal Pradesh.', 'The curled tips of this fern are picked in the monsoon and made into lingru ka achaar.'],
  Watercress: ['Brahmi', 'Marshy ground all over India.', 'Ayurveda has prized brahmi for memory for centuries, and it is still in every herbal shop.'],
  Spearmint: ['Pudina', 'Every kitchen garden.', 'Pudina chutney, ground with green chilli and lemon, goes with every samosa in India.'],
  'Blue Flag Iris': ['Kashmiri iris', 'Kashmir valley.', 'In Kashmir, irises are planted over graves and bloom purple across old Muslim graveyards in spring.'],
  Horsetail: ['Singhara', 'Ponds and lakes of Uttar Pradesh, Bihar and Kashmir.', 'The water chestnut is ground into flour that many Hindus eat during the Navratri fast.'],
  Duckweed: ['Azolla', 'Rice paddies across India.', 'This tiny floating fern pulls nitrogen from the air, so farmers grow it in their paddies as free fertiliser.'],
  Sedge: ['Korai', 'Riverbanks of Tamil Nadu.', 'Woven into the fine mats of Pattamadai, so smooth they feel like silk. Pattamadai pai has a GI tag.'],
  'Marsh Violet': ['Ponnanganni', 'Wet field edges of South India.', 'A favourite keerai, leafy green, in Tamil kitchens, where grandmothers say it is good for the eyes.'],
  // Baarish · Jhaadi
  'Water Lily': ['Ambal', 'Temple tanks and village ponds.', 'This water lily is the national flower of both Bangladesh and Sri Lanka.'],
  'Sacred Lotus': ['Nadru', 'Dal lake, Srinagar.', 'Lotus stem, nadru, is a Kashmiri favourite, cooked in yakhni or fried as nadru monje. The lotus itself is India\'s national flower.'],
  Papyrus: ['Assam cane', 'Wet forests of Assam and Tripura.', 'Cane and bamboo furniture from the Northeast is woven without a single nail.'],
  'Pitcher Plant': ['Khasi pitcher plant', 'Wet hills of Meghalaya.', 'India\'s only native pitcher plant. It traps and digests insects that slip into its pitchers.'],
  'Tree Fern': ['Rudraksha', 'Rainy foothills of the Himalayas and the Northeast.', 'Its blue fruit hides the wrinkled seed that is strung into rudraksha malas.'],
  Taro: ['Arbi', 'Wet fields everywhere.', 'In Gujarat its big leaves are rolled with besan and steamed into patra. In Maharashtra the same dish is alu vadi.'],
  // Baarish · Anmol phool
  'Giant Water Lily': ['Kopou orchid', 'Forests of Assam.', 'The foxtail orchid is Assam\'s state flower. Bihu dancers tuck its pink sprays into their hair.'],
  Rafflesia: ['Sapria', 'Rainforests of Arunachal Pradesh.', 'A rare red parasitic flower, a cousin of Rafflesia. It has no leaves at all and lives off the roots of a vine.'],
  'Red Mangrove': ['Kandal', 'Kerala\'s backwaters and Odisha\'s Bhitarkanika.', 'Kallen Pokkudan of Kannur planted tens of thousands of mangroves along Kerala\'s rivers, almost single-handed.'],
  'Corpse Flower': ['Siroi lily', 'The Siroi hills of Manipur, and nowhere else.', 'Manipur\'s state flower blooms pale pink in the monsoon. Attempts to grow it elsewhere have failed.'],
  // Mitti · Paudha
  Radish: ['Gajar', 'Winter fields of Punjab and Delhi.', 'North India\'s red winter carrots are grated and slow-cooked in milk for gajar ka halwa.'],
  'Wild Garlic': ['Hing', 'Lahaul and Spiti, Himachal Pradesh.', 'India uses a huge share of the world\'s asafoetida but grew none until 2020, when the first hing seedlings were planted in Lahaul.'],
  Beetroot: ['Shakarkand', 'Sandy fields of the plains.', 'In North Indian winters, sweet potatoes are roasted on coals by the roadside and sold with lemon and chaat masala.'],
  Turnip: ['Shalgam', 'Winter fields of Punjab and Kashmir.', 'Punjab pickles turnip with mustard seed, and Kashmir cooks it with mutton.'],
  Crocus: ['Rajma', 'Hill fields of Jammu and Himachal.', 'Kidney beans came from the Americas, but rajma chawal is now a Sunday lunch across North India.'],
  Tulip: ['Chana', 'Dry fields of Madhya Pradesh and Rajasthan.', 'India grows most of the world\'s chickpeas, roasted, ground into besan or cooked as chole.'],
  Shallot: ['Sambar onion', 'Fields of Tamil Nadu.', 'These small onions, chinna vengayam, are what give sambar its sweetness.'],
  'Red Clover': ['Urad', 'Fields of the Deccan.', 'Idli and dosa batter is rice and urad dal, soaked, ground and left to ferment overnight.'],
  // Mitti · Jhaadi
  Ginseng: ['Elaichi', 'Cardamom Hills, Idukki, Kerala.', 'Called the queen of spices. Green cardamom grows under the shade of forest trees in the Western Ghats.'],
  'Saffron Crocus': ['Kesar', 'Karewa fields of Pampore, Kashmir.', 'Each flower gives only three red threads, picked by hand. Kashmir saffron has a GI tag.'],
  Wasabi: ['Bhut jolokia', 'Gardens of Nagaland and Assam.', 'The ghost pepper was named the hottest chilli in the world in 2007.'],
  Ginger: ['Adrak', 'Hill farms of Kerala and the Northeast.', 'India is among the world\'s biggest growers of ginger, and adrak chai is a cure for every cold.'],
  Turmeric: ['Lakadong haldi', 'Jaintia hills, Meghalaya.', 'This turmeric is famous for its very high curcumin, which makes it a deep golden yellow.'],
  'Tree Peony': ['Kali mirch', 'Spice gardens of the Malabar coast.', 'Black pepper was once called black gold. It was spices that brought Vasco da Gama to Calicut in 1498.'],
  // Mitti · Anmol phool
  'Truffle Oak': ['Gucchi', 'Forests of Himachal and Kashmir, after the snow melts.', 'These wild morel mushrooms are very hard to farm and are picked by hand in the forest, which makes them some of the costliest food in India.'],
  'Ancient Ginkgo': ['Agar', 'Forests of Assam.', 'When agarwood is infected by a mould, it makes a dark resin. Distilled, it becomes oud, and Hojai in Assam is famous for it.'],
  'Wollemi Pine': ['Beddome\'s cycad', 'Seshachalam hills, Andhra Pradesh, and nowhere else.', 'Cycads are older than the dinosaurs. This one grows wild only in a small patch of the Eastern Ghats.'],
  Mandrake: ['Sanjeevani booti', 'Rocky hills of central and southern India.', 'Some botanists suggest a resurrection plant, Selaginella bryopteris, as the Sanjeevani of the Ramayana: it curls up brown when dry and turns green again with water.'],
  // Hawa · Paudha
  Dandelion: ['Gehun', 'Fields of Punjab and Haryana.', 'Wheat is pollinated by the wind. In April, Baisakhi celebrates the wheat harvest with bhangra in the fields.'],
  Thistle: ['Saunf', 'Fields around Unjha, Gujarat.', 'Fennel seeds come round after every restaurant meal in India, often with sugar-coated mishri.'],
  Foxtail: ['Kangni', 'Dry hills of Andhra and Karnataka.', 'Foxtail millet, called korra in Telugu, is one of the oldest grains farmed in India.'],
  Milkweed: ['Aak', 'Wasteland and roadsides everywhere.', 'A true milkweed. Its flowers are offered to Lord Shiva and its leaves to Hanuman.'],
  Lavender: ['Bhaderwah lavender', 'The hills of Bhaderwah, Jammu.', 'In recent years farmers here have swapped maize for lavender, in what is called India\'s purple revolution.'],
  Yarrow: ['Sarson', 'Winter fields of Punjab.', 'Yellow mustard flowers carpet Punjab in winter, and sarson da saag with makki di roti is the dish of the season.'],
  'Blue Fescue': ['Munj', 'Riverbanks of the Ganga plains.', 'Twisted into rope for charpais and into the sacred thread. Munj baskets are a craft of Uttar Pradesh.'],
  Clematis: ['Giloy', 'Climbing over hedges and neem trees.', 'This vine has heart-shaped leaves and is a famous Ayurvedic medicine, often grown up a neem.'],
  // Hawa · Jhaadi
  'Giant Bamboo': ['Mautam bamboo', 'Hills of Mizoram.', 'This bamboo flowers all at once about every fifty years. The seeds feed a plague of rats, and the mautam of 1959 brought famine to Mizoram.'],
  'Pampas Grass': ['Sarkanda', 'Riverbanks of Punjab and Haryana.', 'Its tall stems are woven into moodhas, the round stools found in every Indian verandah.'],
  'Sugar Maple': ['Mahua', 'Forests of central India.', 'Its sweet flowers fall at night and are gathered at dawn by Adivasi families, to eat or brew into mahua.'],
  Wisteria: ['Neeli gulmohar', 'Avenues of Bengaluru, purple in spring.', 'The jacaranda turns Bengaluru\'s streets purple every March and April.'],
  Cotton: ['Kapas', 'Black-soil fields of Gujarat and Maharashtra.', 'Cotton cloth has been found at Mohenjo-daro, so India has spun cotton for over four thousand years.'],
  Olive: ['Supari', 'Areca gardens of the Malnad, Karnataka.', 'Karnataka grows more areca nut than any other state. Every paan needs a little supari.'],
  // Hawa · Anmol phool
  'Giant Sequoia': ['Chilgoza', 'High forests of Kinnaur, Himachal Pradesh.', 'These pine nuts are gathered from cones high in the Himalayas and are among the costliest dry fruits in India.'],
  'Bristlecone Pine': ['Shukpa', 'High valleys of Ladakh.', 'The Himalayan juniper is sacred in Ladakh. Its leaves are burned as incense in monasteries and homes.'],
  'Kapok Tree': ['Semal', 'Forests and roadsides across India.', 'Bare red flowers in spring, then pods of silky fluff that drift on the wind and stuff pillows and razais.'],
  'Cedar of Lebanon': ['Deodar', 'Hills of Himachal, Uttarakhand and Kashmir.', 'Its name means wood of the gods, and old Himalayan temples are built of it.'],
  // Chandni · Paudha
  'Evening Primrose': ['Madurai malli', 'Jasmine fields around Madurai.', 'Picked in the evening, about to open, and sold in the market by weight. Madurai malli has a GI tag.'],
  "Four O'Clock": ['Gulabbas', 'Village courtyards everywhere.', 'It opens in the late afternoon, and one plant can bear flowers of several colours.'],
  Nicotiana: ['Tambaku', 'Fields of Guntur and Prakasam, Andhra Pradesh.', 'Its flowers open and smell sweetest in the evening. Andhra grows most of India\'s Virginia tobacco.'],
  Moonwort: ['Kewda', 'Coastal Ganjam, Odisha.', 'Most of India\'s kewda water, which perfumes biryani and sweets, is distilled from screwpine flowers in Ganjam.'],
  'Night Phlox': ['Juhi', 'Gardens of Uttar Pradesh.', 'A small white jasmine whose scent comes out at dusk, and whose oil goes into Kannauj attar.'],
  'Night Stock': ['Chameli', 'Every Indian garden.', 'The Spanish jasmine, strung into gajras and sold at every railway station and temple gate.'],
  "Dame's Rocket": ['Lajwanti', 'Wasteland and lawns.', 'The touch-me-not folds its leaves when touched, and at nightfall.'],
  'Silver Sage': ['Tulsi', 'Every Hindu courtyard, in a tulsi chaura.', 'In the month of Kartik, families hold Tulsi Vivah, the wedding of the tulsi plant.'],
  // Chandni · Jhaadi
  Moonflower: ['Raat ki rani', 'Gardens of North India.', 'The queen of the night smells so strong after dark that some people will not plant it by their windows.'],
  'Night Jasmine': ['Harsingar', 'Gardens and temple yards everywhere.', 'It flowers at night and drops its white and orange flowers before dawn. The orange tubes were once used as a dye.'],
  Datura: ['Dhatura', 'Roadsides and temple yards.', 'Poisonous, yet its flowers and fruit are offered to Lord Shiva on Mahashivratri.'],
  Tuberose: ['Rajnigandha', 'Flower farms of Karnataka and West Bengal.', 'Its name means fragrance of the night. A 1974 Hindi film was named after it.'],
  "Angel's Trumpet": ['Champa', 'Temples, churches and graveyards across India.', 'The frangipani smells strongest at night, when it calls the moths that pollinate it.'],
  'Night Gladiolus': ['Maulsari', 'Old avenues and temple gardens.', 'Its small starry flowers keep their scent long after they dry, so they were threaded into garlands to keep.'],
  // Chandni · Anmol phool
  'Ghost Orchid': ['Nobile orchid', 'Forests of Sikkim.', 'Sikkim\'s state flower. Sikkim alone has hundreds of kinds of orchid.'],
  'Night-blooming Cereus': ['Nishagandhi', 'Pots on Kerala verandahs.', 'This cactus flower opens for a single night. Families stay up to watch it open around midnight.'],
  Kadupul: ['Neelakurinji', 'The Nilgiris and the hills of Munnar.', 'It blooms once every twelve years, turning whole hillsides blue. The Nilgiri hills are said to be named after it.'],
  'Black Bat Flower': ['Ghost pipe', 'Deep shady forests of the Himalayas and the Nilgiris.', 'A waxy white plant with no green at all. It feeds through fungi in the soil, so it can grow in near darkness.'],
};

/** Visitors, in the engine's order (n0…n9): classic [name, role] → Desi name, role, story. Each likes the same elements. */
const NATS = [
  ['Amara Osei', 'fern hunter', 'Gurpreet Kaur', 'seed saver', 'Gurpreet farms ten acres outside Ludhiana and keeps old desi wheat and dal seeds in steel dabbas. She judges a garden by how much of it you could eat.'],
  ['Lucien Thorne', 'seed collector', 'Joseph Mathew', 'monsoon watcher', 'Joseph has logged the day the monsoon reaches Kochi every year since he was a boy. He visits gardens to see what the rain has done.'],
  ['Mira Halvorsen', 'alpine botanist', 'Lalrinpuii', 'bamboo weaver', 'Lalrinpuii weaves baskets and mats in Aizawl and sings in her church choir. She will walk a long way for a good stand of bamboo.'],
  ['Tomás Iturbe', 'orchid smuggler', 'Rukhsana Begum', 'Unani hakim', 'Rukhsana runs her grandfather\'s Unani dawakhana in Hyderabad\'s old city. She knows every root and leaf in it by smell.'],
  ['Yuki Asahara', 'moss cartographer', 'Meenakshi Sundaram', 'jasmine farmer', 'Meenakshi grows malli outside Madurai and is at the flower market before dawn. Her garden is all scent and soil.'],
  ['Petra Vlk', 'root physician', 'Tenzing Dorje', 'amchi', 'Tenzing is a Sowa-Rigpa healer in Leh, as his father was. He gathers herbs on high passes and is curious about everything that grows below them.'],
  ['Hamid Sadeghi', 'saffron trader', 'Bhanwar Lal Bishnoi', 'desert tree guardian', 'Bhanwar Lal\'s village near Jodhpur has not cut a green tree in living memory. He looks for plants tough enough for the Thar.'],
  ['Odile Marchetti', 'herbarium keeper', 'Purabi Gogoi', 'Bihu singer', 'Purabi sings at every Bihu in her village near Jorhat. She knows a song for every flower that blooms in Rongali Bihu.'],
  ['Rafael Quispe', 'cloud-forest guide', 'Lydia D\'Souza', 'garland maker', 'Lydia strings jasmine garlands in Mangaluru for weddings, churches and temples alike. She buys her flowers fresh with the dew still on.'],
  ['Agnes Llewelyn', 'night gardener', 'Imran Qureshi', 'attar maker', 'Imran distils attar in Kannauj in copper degs, as his family has for generations. His favourite is mitti attar, the smell of the first rain, made from baked earth.'],
];

// The board splits some long names with soft hyphens (view.js `shy`); the same split names must be reworded too.
const SHY = { Bougainvillea: 'Bougain|villea', Welwitschia: 'Welwit|schia', Moonflower: 'Moon|flower', Watercress: 'Water|cress', Spearmint: 'Spear|mint', Horsetail: 'Horse|tail',
  Portulaca: 'Portu|laca', Calendula: 'Calen|dula', Nicotiana: 'Nicoti|ana', Primrose: 'Prim|rose', Maidenhair: 'Maiden|hair', Gladiolus: 'Gladi|olus', Bristlecone: 'Bristle|cone',
  Duckweed: 'Duck|weed', Milkweed: 'Milk|weed', Beetroot: 'Beet|root', Tuberose: 'Tube|rose', Lavender: 'Laven|der', Sequoia: 'Se|quoia', Mangrove: 'Man|grove', Turmeric: 'Tur|meric',
  Marigold: 'Mari|gold', Sunflower: 'Sun|flower', Dandelion: 'Dande|lion', Moonwort: 'Moon|wort', Rafflesia: 'Raffle|sia', Ginseng: 'Gin|seng', Clematis: 'Clema|tis',
  Paradise: 'Para|dise', Hibiscus: 'Hibis|cus', Saguaro: 'Sagu|aro', Foxtail: 'Fox|tail', Gazania: 'Gaza|nia', Lantana: 'Lan|tana', Papyrus: 'Papy|rus', Ginkgo: 'Gink|go',
  Wollemi: 'Wolle|mi', Wisteria: 'Wiste|ria', Trumpet: 'Trum|pet', Jasmine: 'Jas|mine', Kadupul: 'Kadu|pul' };
const shy = n => n.split(' ').map(w => (SHY[w] ? SHY[w].replace('|', '­') : w)).join(' ');

export const DESI = {
  title: 'Lalbagh',
  wordmark: 'लालबाग',
  exact: [
    [PROLOGUE, 'Hyder Ali laid out Lalbagh in Bengaluru in 1760 and Tipu Sultan filled it with plants from across the world. In 1889 a Glass House modelled on London\'s Crystal Palace went up in its middle, and every Republic Day and Independence Day it fills with India\'s biggest flower show. Malis from every state compete for space, and plant lovers come from Ladakh to Kanyakumari to see who grew the best.'],
    [TIER_LORE[0], 'Paudhe are the plants of every khet and kitchen garden: millet, chilli, mint and marigold. Cheap to grow and nobody\'s showpiece, but each one makes the next plant cheaper.'],
    [TIER_LORE[1], 'Jhaadiyan are the plants of spice gardens, temple tanks and old havelis: kesar, lotus, mehndi, mahua. They cost more, but they bring bloom and catch a visitor\'s eye.'],
    [TIER_LORE[2], 'Anmol phool are legends: trees older than empires, flowers that wait twelve years to bloom, orchids few people have ever seen. Only the best mali can raise one.'],
    ...Object.entries(PLANTS).flatMap(([en, [, where, fact]]) => (PLANT_LORE[en] ? [[PLANT_LORE[en][0], where], [PLANT_LORE[en][1], fact]] : [])),
    ...NAT_LORE.map((t, i) => [t, NATS[i][4]]),
    ['Visiting naturalists · 3 bloom each', 'Flower show mehmaan · 3 bloom each'],
    ['Growers', 'Mali log'], ['Garden journal', 'Bagh ki diary'],
    ['The glasshouses on Lantern Hill open for the season.', 'The Lalbagh Glass House opens for the flower show.'],
    ['The season is over.', 'The flower show is over.'], ['You win the season', 'You win the flower show'],
    ['Every naturalist has found a host this season.', 'Every mehmaan has found a garden this season.'],
  ],
  patterns: [
    ['^(.+) wins the season$', '$1 wins the flower show'],
  ],
  words: [
    ['Glasshouse', 'Lalbagh'], ['glasshouse', 'garden'], ['glasshouses', 'gardens'],
    ['naturalist', 'mehmaan'], ['Naturalist', 'Mehmaan'],
    ...Object.entries(EL), ...Object.entries(TIERS),
    ...Object.entries(PLANTS).flatMap(([en, [d]]) => (shy(en) === en ? [[en, d]] : [[en, d], [shy(en), d]])),
    ...NATS.flatMap(([n, ep, dn, dep]) => [[n, dn], [ep, dep]]),
  ],
};
