// Emberdeep stories: shown when a player taps a cave card. Flavour only; no rules here.

export const PROLOGUE = 'Emberdeep is an old mine that runs so far under the hills that the rock is warm to the touch. The miners say the gems shine brighter the deeper you go, and they are right. They also say the mountain only lets you take so much before it shrugs. Each miner takes a turn down the tunnel with a cart and a lantern.';

/** Cave card id → [title, true fact or story, what it does in the game]. */
export const CARD_LORE = {
  g1: ['Quartz', 'Quartz is one of the most common minerals in the Earth\'s crust. Squeeze a quartz crystal and it makes a tiny electric charge, which is how it keeps time in watches.', 'Worth 1.'],
  g2: ['Amber', 'Amber isn\'t a stone at all but tree resin, hardened over millions of years. Some pieces hold insects, feathers, and once even the tail of a small dinosaur.', 'Worth 2.'],
  g3: ['Jade', 'Two different minerals, jadeite and nephrite, are both called jade. It is so tough that people in ancient China and New Zealand made axes and blades from it.', 'Worth 3.'],
  g4: ['Sapphire', 'Sapphire is corundum turned blue by traces of iron and titanium. Of the common gems, only diamond is harder.', 'Worth 4.'],
  g5: ['Ruby', 'Ruby is the same mineral as sapphire, turned red by chromium. The finest come from the Mogok valley in Myanmar, mined for centuries.', 'Worth 5, and there are only two in the cave.'],
  crack: ['Cracks', 'Old miners listened for the rock "talking": ticks and creaks in the roof before a fall. A good miner knew when to stop listening and run.', 'Four cracks in one dig and the tunnel caves in.'],
  timber: ['Timber', 'Miners liked pine pit props because they groan loudly before they break, giving everyone a warning.', 'Shores up the tunnel and removes 2 cracks.'],
  lantern: ['Lantern', 'Before electric lamps, miners carried flame safety lamps. When dangerous gas was near, the flame grew a pale blue cap.', 'Peek at the next card. You have 3 a game.'],
};
