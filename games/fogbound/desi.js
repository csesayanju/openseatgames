// Desi Tadka look for Fogbound: "Andaman", a monsoon night among the Andaman islands. Same map, rules and numbers;
// ../reword.js re-themes the English board. A smuggler's dinghy runs between the islands; the Coast Guard hunts it.
// Places are real islands, jetties and bays of the Andaman and Nicobar Islands; every story is true.
import { NAMES } from './engine.js?v=mxlzdm6s';
import { PROLOGUE, ROLE_LORE, ISLE_LORE } from './lore.js?v=mxlzdm6s';

// Same order as NAMES in engine.js. Jetties (harbours): 0, 3, 6, 13, 19, 26, 29, 32. Coast Guard posts: 9, 15, 16, 22.
const ISLES = [
  ['Sri Vijaya Puram', 'The islands\' capital, called Port Blair until 2024. Above the harbour stands the Cellular Jail, finished in 1906, where freedom fighters were sent to Kaala Paani.'],
  ['Chatham Island', 'A bridge away from the capital, Chatham\'s saw mill, opened in 1883, is one of the oldest in Asia. Its saws still whine all day.'],
  ['Viper Island', 'Named after the ship Viper. The British built the islands\' first jail here, and its gallows still stand among the trees.'],
  ['Swaraj Dweep', 'Once called Havelock. Its Radhanagar beach was named the best in Asia by Time magazine in 2004. The jetty is busy with ferries until dark.'],
  ['Shaheed Dweep', 'Once called Neil Island. At low tide you can walk to a natural rock bridge that the sea has carved through the coral.'],
  ['Ross Island', 'The British headquarters until an earthquake in 1941 and the Japanese occupation. Renamed Netaji Subhas Chandra Bose Dweep in 2018. Deer and peacocks now wander through the ruined ballroom and church.'],
  ['Mayabunder', 'A jetty town in North Andaman. Karen families from Burma were brought here by the British in the 1920s, and their village still keeps its own church and language.'],
  ['Baratang', 'Boats nose through mangrove creeks to limestone caves here, and a small mud volcano bubbles in the forest.'],
  ['Long Island', 'A quiet island of forest. Lalaji Bay, on the far side, can only be reached by boat or a long walk.'],
  ['Rangat', 'A long boardwalk runs through the mangroves at Dhani Nallah, and turtles nest on nearby Cuthbert Bay. The Coast Guard keeps a boat here.'],
  ['Saddle Peak', 'At 732 metres, the highest point in the Andamans. Its forested slopes drop straight to the sea.'],
  ['Smith Island', 'Far to the north, near Diglipur, a sandbar that appears at low tide joins it to its neighbour, another Ross Island.'],
  ['Interview Island', 'A wildlife sanctuary where elephants roam wild, descendants of working elephants left behind when a logging company closed.'],
  ['Hut Bay', 'The jetty of Little Andaman, where every ferry from the capital ties up. Waterfalls named White Surf and Whisper Wave lie in the forest behind it.'],
  ['Rutland Island', 'Quiet coves look across the Macpherson Strait. Few boats stop here at night.'],
  ['Wandoor', 'Headquarters of the Mahatma Gandhi Marine National Park, set up in 1983 to protect the reefs. The Coast Guard watches the park\'s channels from here.'],
  ['Jolly Buoy', 'A marine park island where plastic is banned and glass-bottomed boats float over the coral. A patrol boat is always nearby.'],
  ['Red Skin Island', 'Another island of the marine park, ringed by coral and clear water.'],
  ['Cinque Island', 'Two uninhabited islands joined by a sandbar, far to the south.'],
  ['Aerial Bay', 'The jetty of Diglipur in the far north, where boats leave for Ross and Smith islands. At night, nobody counts the dinghies.'],
  ['Narcondam', 'A lonely volcanic island, the only home in the world of the Narcondam hornbill.'],
  ['Barren Island', 'India\'s only confirmed active volcano. It still puffs smoke and ash from time to time.'],
  ['Chidiya Tapu', 'The southern tip of South Andaman, full of birds and sunset watchers. The Coast Guard watches the strait from here.'],
  ['Mount Harriet', 'Renamed Mount Manipur in 2021, to honour Manipuri prisoners sent here in 1891. Its view of North Bay is said to be the one on the old ₹20 note.'],
  ['North Bay', 'Its red-and-white lighthouse guards the harbour mouth, and snorkellers come for the coral.'],
  ['Corbyn\'s Cove', 'A palm-lined beach near the capital, with Japanese bunkers from the Second World War still in the rocks.'],
  ['Bambooflat', 'The ferry jetty across the harbour from the capital. Boats cross back and forth all day.'],
  ['Middle Button', 'One of three tiny Button islands, each its own national park.'],
  ['South Button', 'One of the smallest national parks in India, only a few hectares of rock and forest.'],
  ['Kadamtala', 'A Middle Andaman jetty where the creek meets the sea. Goods come and go with every tide.'],
  ['Parrot Island', 'Every evening, thousands of parrots fly in to roost in its mangroves, filling the air with noise.'],
  ['Tarmugli', 'An island of the marine park with a quiet beach and deep water close in.'],
  ['Campbell Bay', 'The farthest jetty, on Great Nicobar. Near Indira Point, India\'s southernmost tip, the land sank in the 2004 tsunami and the sea reached the lighthouse.'],
];

export const DESI = {
  title: 'Andaman',
  wordmark: 'अंडमान',
  exact: [
    [PROLOGUE, 'The Andaman islands lie scattered across the Bay of Bengal, hundreds of them, under the monsoon rain. The Indian Coast Guard has watched these waters since 1978, and someone has always tried to slip past. Tonight a smuggler is out on the water, with cargo to land before dawn.'],
    ...ISLE_LORE.map((t, i) => [t, ISLES[i][1]]),
    [ROLE_LORE.smuggler, 'You run a dinghy without lights through the monsoon rain. At every jetty someone waits for what you carry, but the moment you land, the whole Coast Guard will know where you are.'],
    [ROLE_LORE.patrol, 'The Coast Guard works in pairs of boats and listens more than it looks. In rain this heavy, the sound of an engine or an oar carries farther than any searchlight.'],
    ["Ship's log", 'Coast Guard ki logbook'],
  ],
  patterns: [
    ['^Night falls over the islands\\.', 'Raat ho gayi over the islands.'],
    ['^The last cargo is ashore\\. The smuggler wins!$', 'The last cargo is ashore. Maal pahunch gaya: the smuggler wins!'],
    ['heard oars nearby!(?! Kuch)', 'heard oars nearby! Kuch toh gadbad hai.'],
  ],
  words: [
    ['Fogbound', 'Andaman'], ['Harbour Patrol', 'Coast Guard'], ['patrol', 'Coast Guard'], ['Patrol', 'Coast Guard'],
    ['Harbours', 'Jetties'], ['harbours', 'jetties'], ['Harbour', 'Jetty'], ['harbour', 'jetty'],
    ['fog', 'rain'], ['Fog', 'Rain'], ['Archipelago map', 'Map of the Andamans'],
    ...NAMES.map((n, i) => [n, ISLES[i][0]]),
  ],
};
