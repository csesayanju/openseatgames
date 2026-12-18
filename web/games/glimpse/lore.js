// Glimpse stories (Classic look): shown when a player taps an item, the trunk or the gavel. Flavour only; no rules
// here except the last line of each entry. The auction house is made up; the facts about the things are true.

export const PROLOGUE = 'The Lamplight Rooms is an old auction house by the docks, where trunks from closed houses, sold ships and shut theatres come up for sale every Sunday. The rule of the house is that nobody opens a trunk before it is sold. But the porters talk, a lid lifts an inch when a trunk is carried in, and every bidder in the room has seen one corner of every trunk. Nobody has seen it all. Everyone watches everyone else\'s bids.';

/** id → [title, true fact or story, what it does in the game]. */
export const LORE = {
  c: ['Clock', 'In 1656 the Dutch scientist Christiaan Huygens built the first pendulum clock. Before it, a good clock could drift by a quarter of an hour a day; his lost less than a minute.', 'Worth 2 to 7. Clocks are a collection: hold several for a bonus.'],
  l: ['Lamp', 'Around 1780 the Swiss chemist Aimé Argand put a hollow wick inside a glass chimney. Air flowed up through the middle of the flame, and one oil lamp gave the light of many candles.', 'Worth 2 to 7. Lamps are a collection: hold several for a bonus.'],
  r: ['Record', 'Old 78 rpm records were pressed from shellac, a resin left on trees by the tiny lac insect. Much of the world\'s shellac came from the forests of India.', 'Worth 2 to 7. Records are a collection: hold several for a bonus.'],
  s: ['Trinket', 'Auction houses call the boxes of china dogs, tin soldiers and seaside souvenirs "smalls". A whole box often sells for less than one good clock.', 'Worth 1.'],
  j: ['Junk', 'Junk was first a sailors\' word for old, worn-out rope. Only later did it come to mean any old thing nobody wants.', 'Worth nothing.'],
  x: ['Cursed mirror', 'An old superstition says a broken mirror brings seven years of bad luck. Nobody in the auction room believes it, and nobody wants to be the one who buys it.', 'Costs its buyer 5.'],
  g: ['Ruby ring', 'A ruby is the mineral corundum turned red by a trace of chromium. The same mineral turned blue is a sapphire.', 'Worth 9. There are only two.'],
  trunk: ['The trunk', 'Steamer trunks were built to ride in a ship\'s hold for weeks: wood and canvas, brass corners and a heavy lock. Many outlived their owners and turned up, still locked, in auction rooms.', 'Every trunk holds 4 items. You have glimpsed one of them.'],
  gavel: ['The gavel', 'The word auction comes from the Latin augere, to increase: the price goes up until one bidder is left.', 'Whoever holds the gavel wins a tie that the first calls cannot settle. It moves on after every trunk.'],
};
