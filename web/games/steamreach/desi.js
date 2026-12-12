// Desi Tadka look for Steamreach: "Rail Gaadi", the first railways across India. Same map, rules and numbers;
// only names, stories and colours change (see view.js). Facts are true history, told simply.

export const DESI = {
  title: 'Rail Gaadi', cur: '₹', companies: 'Railway companies', log: 'Rail Samachar', goods: 'Maal (goods)',
  cn: { r: 'Laal', b: 'Neela', y: 'Peela', p: 'Baingani', k: 'Kaala' },
  good: { r: 'spices', b: 'indigo', y: 'jute', p: 'tea', k: 'coal' },
  // same order and positions as NODES in engine.js: 10 cities, then 7 towns
  towns: ['Amritsar', 'Delhi', 'Patna', 'Guwahati', 'Ahmedabad', 'Kanpur', 'Varanasi', 'Kolkata', 'Nagpur', 'Mumbai',
    'Jaipur', 'Lucknow', 'Asansol', 'Vadodara', 'Jabalpur', 'Ranchi', 'Indore'],
  prologue: 'On 16 April 1853 the first passenger train in India steamed out of Bori Bunder in Bombay (now Mumbai) for Thane, 34 km away, pulled by three locomotives named Sahib, Sindh and Sultan. Within a few years every trading city wanted a line. You run one of the new railway companies: lay track across the country, haul the maal, and keep your shareholders happy.',
  goodLore: {
    r: ['Masala (spices)', 'Sacks of pepper, cardamom, turmeric and dried red chillies for the bazaars.', 'Chillies are not native to India: Portuguese traders brought them from the Americas in the 1500s. Today India grows more chillies than any other country.'],
    b: ['Neel (indigo)', 'Cakes of neel, the deep blue dye, pressed from the indigo plant.', 'The word indigo comes from the Greek for "from India". In 1917 Gandhi\'s first satyagraha in India was for the indigo farmers of Champaran in Bihar.'],
    y: ['Patsan (jute)', 'Bales of jute, the "golden fibre", for sacks, ropes and mats.', 'India\'s first jute mill opened at Rishra, near Kolkata, in 1855. Bengal went on to make most of the world\'s jute sacks.'],
    p: ['Chai (tea)', 'Chests of Assam tea, bound for the cities and the ports.', 'Tea plants were found growing wild in Assam in the 1820s, where the Singpho people already brewed them. Assam now grows about half of India\'s tea.'],
    k: ['Koyla (coal)', 'Coal from the pits of Bengal and Bihar, to fire the mills and the locomotives.', 'Commercial coal mining in India began at Raniganj in Bengal in 1774. Indian Railways ran its last regular broad gauge steam train in 1995.'],
  },
  locoLore: 'Bigger engines can haul a load further, but they eat more coal. The Fairy Queen, built in 1855 for the East Indian Railway, is one of the oldest working steam locomotives in the world; in 1998 Guinness named it the oldest in regular service.',
  shareLore: 'India\'s first railways were built by private companies with money raised from shareholders, who were promised a fixed return every year. Shares bring in cash today, but the dividend is due every round.',
  townLore: [
    'Amritsar\'s Golden Temple runs a langar, a free community kitchen, that serves tens of thousands of meals every day.',
    'Old Delhi\'s Khari Baoli is said to be the biggest wholesale spice market in Asia.',
    'Patna was Pataliputra, capital of the Maurya empire more than 2,000 years ago.',
    'Guwahati sits on the Brahmaputra, the gateway to the tea gardens of Assam.',
    'Ahmedabad\'s cotton mills earned it the name "Manchester of the East". Gandhi\'s Sabarmati Ashram is here.',
    'Kanpur on the Ganga became one of India\'s great centres for leather and textiles.',
    'Varanasi is one of the oldest living cities in the world, with stone ghats stepping down to the Ganga.',
    'The first train in eastern India ran from Howrah, across the river from Kolkata, on 15 August 1854.',
    'Nagpur is famous for its oranges, and its Zero Mile Stone marks the old centre of British India\'s survey.',
    'India\'s first passenger train left from Bori Bunder in Bombay, where Chhatrapati Shivaji Maharaj Terminus, once Victoria Terminus, now stands.',
    'Jaipur, the Pink City, was painted pink to welcome the Prince of Wales in 1876.',
    'Lucknow\'s Charbagh station looks like a palace, with domes and little towers.',
    'Asansol is a railway town on the edge of the Raniganj coalfield.',
    'Vadodara\'s Laxmi Vilas Palace is often said to be four times the size of Buckingham Palace.',
    'Near Jabalpur, the Narmada flows through gorges of white marble at Bhedaghat.',
    'Ranchi is called the city of waterfalls. Hundru Falls drops nearly 100 metres.',
    'Indore\'s Sarafa Bazaar is a jewellers\' street by day and a food market by night.',
  ],
};
