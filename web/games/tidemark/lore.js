// Tidemark stories: shown when a player taps a good or an order. Flavour only; no rules here.

export const PROLOGUE = 'Before the sun clears the palms, the canal at Tidemark fills with boats. Farmers paddle down from the paddies and orchards, fishers row in from the reef, and the pier merchants shout prices across the water. By the time the river runs dry, one trader will have made the most of the morning.';

/** Good → [where it comes from, a true fact]. */
export const GOOD_LORE = {
  rice: ['The paddies upriver, flooded every monsoon.', 'People have farmed rice for around 9,000 years, and today it feeds more than half the world.'],
  mango: ['Orchards along the sunny riverbanks.', 'Mangoes have been grown in South Asia for over 4,000 years, and some mango trees still bear fruit at 300 years old.'],
  fish: ['The reef beyond the river mouth, caught by lamplight.', 'Fish sauce, made by packing fish in salt for months, has seasoned Southeast Asian food for centuries. The ancient Romans made a similar sauce called garum.'],
  tea: ['Hill gardens far upstream, picked two leaves and a bud at a time.', 'All true tea comes from one plant, Camellia sinensis. Green, black and oolong are the same leaves, treated differently.'],
  silk: ['Weaving villages, where silkworms feed on mulberry leaves.', 'Each silk cocoon is a single thread that can be close to a kilometre long. For centuries China kept the secret of how silk was made.'],
};

/** Order name → who is buying, and why. */
export const ORDER_LORE = {
  'Harvest Feast': 'The rice farmers of the upper paddies feast when the last sheaf is in, and there is never enough fish to go round.',
  'Temple Offering': 'Pyramids of mangoes and cups of tea, set out at dawn for the river spirits.',
  "Tailor's Bolt": 'Old Madam Kwan is sewing a wedding coat and wants her silk before the tide turns.',
  "Fisher's Supper": 'After a night on the reef, the fishing crews eat their own catch with a mountain of rice.',
  "Monk's Pantry": 'The monks of the hill monastery fill their bowls with rice each morning and brew tea through the night.',
  'Village Wedding': 'A little of everything: rice for luck, mangoes for sweetness, fish for plenty, tea for the elders and silk for the bride.',
  "Merchant's Chest": 'A trader bound for the coast packs tea and a length of silk to sell in foreign ports.',
  'River Picnic': 'On children\'s festival day, families eat sweet mango and grilled fish on the riverbank.',
  "Governor's Banquet": 'The governor\'s cooks want the best of the reef, fine tea, and silk to drape the hall.',
  'Lantern Festival': 'Silk lanterns float down the river while families share mango and tea on the banks.',
  "Sailor's Rations": 'Salt fish and sacks of rice for a ship\'s crew about to cross the bay.',
  'Tea Caravan': 'Mule drivers heading over the mountains pack bricks of tea, and dried mango for the road.',
  'Dowry Gift': 'Two bolts of silk and a basket of the year\'s best mangoes, carried to the groom\'s family.',
  'Night Kitchen': 'The noodle boats that feed the market before dawn need a little of everything.',
  'Rice Barge': 'A barge captain is buying rice by the sack to sell in the drought-struck south.',
  'Pearl Diver Party': 'The pearl divers have found a fortune and are throwing a feast for the whole village.',
};
