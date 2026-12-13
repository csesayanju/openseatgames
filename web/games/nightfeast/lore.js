// Nightfeast stories: shown when a player taps a dish or a craving. Flavour only; no rules here.
// The market is invented; the dishes are real, and every fact about them is true.

export const PROLOGUE = 'When the sun goes down over the harbour, the fish sheds empty and the lanterns go up. By nine the quay is a night market: cooks from a dozen shores, a hundred stalls, steam and smoke and music. The dishes go fast, the good ones faster, and anything that sits too long goes cold. Fill your hands, serve the best platters, and keep the hungry happy.';

/** Dish name → [the stall it comes from, a true fact]. */
export const DISH_LORE = {
  Churros: ['The churro cart by the fountain, frying since dusk.', 'Churros are fried ridged dough from Spain and Portugal. In Spain they are dunked in a cup of hot chocolate thick enough to stand a spoon in.'],
  Mochi: ['A stall where two cooks take turns with a big wooden mallet.', 'Mochi is made by pounding steamed sticky rice into a smooth dough. In Japan families pound it together at New Year, a custom called mochitsuki.'],
  Baklava: ['A copper tray as big as a cartwheel, cut into diamonds.', 'Baklava is thin layers of pastry, chopped nuts and syrup. In Ottoman Istanbul the sultan sent trays of it to his soldiers in the middle of Ramadan, in a parade called the Baklava Procession.'],
  Kulfi: ['A clay pot packed with ice and salt, full of little cone-shaped moulds.', 'Kulfi is a South Asian frozen dessert of milk cooked down for hours. It isn\'t churned like ice cream, so it is denser and melts more slowly.'],
  'Chilli Corn': ['A charcoal grill at the corner, fanned with a palm leaf.', 'Grilled corn rubbed with chilli and lime is street food on two continents: elote in Mexico and bhutta in India. Corn itself was first grown in Mexico about 9,000 years ago.'],
  Tteokbokki: ['A wide iron pan of something bright red and bubbling.', 'Tteokbokki is chewy Korean rice cakes in a sauce of gochujang, a fermented chilli paste. The first version was a mild palace dish cooked with soy sauce; the red, fiery one came later.'],
  'Mapo Tofu': ['A wok stall where the air makes you sneeze.', 'Mapo tofu comes from Chengdu in Sichuan, China. The name is said to come from the pockmarked old woman who cooked it there in the 1800s. Sichuan pepper makes your lips tingle and go numb.'],
  'Jerk Chicken': ['A steel drum cut in half and turned into a smoker.', 'Jamaican jerk is meat rubbed with Scotch bonnet chillies and allspice, then smoked slowly. Allspice is a Jamaican berry, and the best jerk is smoked over its wood.'],
  Dumplings: ['A tower of bamboo steamers, ten baskets high.', 'Almost every kitchen in the world wraps something in dough. In northern China families fold jiaozi together for Lunar New Year, shaped like old silver ingots for luck.'],
  Empanadas: ['A cart with a clay oven and a queue that never ends.', 'Empanadas are folded pastries filled with meat, cheese or vegetables, eaten from Spain to Argentina. The name comes from the Spanish empanar, to wrap in bread.'],
  Takoyaki: ['A griddle full of little round hollows, turned with a pick.', 'Takoyaki are batter balls with a piece of octopus inside. They were first sold in Osaka in 1935, and they are still the city\'s favourite street snack.'],
  Shawarma: ['A spinning tower of meat, shaved off with a long knife.', 'Shawarma meat is stacked on a slowly turning upright spit and roasted as it spins. The name comes from the Turkish word çevirme, which means turning.'],
  Pickles: ['Jars of every colour, stacked to the canvas roof.', 'People have pickled food in salt water and vinegar for thousands of years to keep it through the winter. The sourness comes from friendly bacteria that turn sugar into acid.'],
  'Green Mango': ['A fruit seller who slices with one hand and sprinkles with the other.', 'Unripe mango is sour and crunchy, and across South and Southeast Asia it is sold sliced with salt and chilli. Mangoes have been grown in South Asia for over 4,000 years.'],
  Ceviche: ['A cold counter of fresh fish and a mountain of limes.', 'Ceviche is raw fish soaked in lime juice; the acid firms the fish as if it were cooked. It is Peru\'s national dish, and the country celebrates it every year on 28 June.'],
  'Tom Yum': ['A soup stall where the pot never stops steaming.', 'Tom yum is a hot and sour Thai soup flavoured with lemongrass, galangal, lime leaves and chilli. The sour comes from lime juice, added at the very end.'],
  'Mint Tea': ['A silver teapot poured from as high as the cook can reach.', 'In Morocco green tea is brewed with fresh mint and sugar and poured from a height so it foams in the glass. Offering it is the first thing a host does.'],
  'Ginger Beer': ['Stone bottles in a barrel of cold water.', 'Ginger beer was first brewed in England in the 1700s, fermented with a living jelly of yeast and bacteria called the ginger beer plant.'],
  Horchata: ['A tall glass jar with a ladle and a block of ice.', 'In Valencia, Spain, horchata is made from tiger nuts, the small tubers of a sedge. In Mexico it is made from rice and cinnamon instead.'],
  'Bubble Tea': ['A bright stall with a machine that seals the cups.', 'Bubble tea was invented in Taiwan in the 1980s: sweet milk tea with chewy balls of tapioca, drunk through an extra-wide straw.'],
};

/** Craving id → who wants it, and why. */
export const CRAVING_LORE = {
  hot: 'A sword-swallower from the travelling circus. He says nothing tastes of anything after twenty years of eating fire, so tonight he wants the hottest food on the quay.',
  sugar: 'A gang of children with paper lanterns and one coin each. They have pooled their money, and they want sweets, all of the same kind, so nobody can complain.',
  all5: 'A food writer from the capital who must review the whole market in one night. One bite of everything, please, and quickly.',
  wide: 'The night ferry is about to leave, and the crew have time for one quick meal. Everyone wants something different.',
  big: 'The harbour\'s wrestling champion has a fight tomorrow. He wants the biggest, richest plate on the quay.',
  twin3: 'The Night Mayor walks the market every evening and only eats the best. Two of the finest dishes on one plate will win her vote.',
  ones: 'Students from the harbour college, counting their coins. Simple, cheap and plenty of it.',
  feast5: 'A wedding party has spilled out of the hall and onto the quay. They want one cuisine, and lots of it.',
};
