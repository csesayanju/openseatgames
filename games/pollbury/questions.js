// Pollbury's town questions in English, and what each stand gives. The Desi and Bangla looks have their own questions in
// desi.js and bangla.js, in the same order, so the same number always pits the same two styles against each other.
// Small-town life only: no real politics, places or people, and both stands are always reasonable.

/** Every two styles meet six times, in this order: the first stand is the first style's. */
export const PAIRS = [['host', 'tinker'], ['host', 'gardener'], ['host', 'clipboard'], ['host', 'story'], ['tinker', 'gardener'], ['tinker', 'clipboard'], ['tinker', 'story'], ['gardener', 'clipboard'], ['gardener', 'story'], ['clipboard', 'story']];

const TEXT = [
  // Host or Tinker
  ['The market clock has been seven minutes fast since spring. What now?', 'Serve lunch seven minutes early', 'Give me a ladder and a spanner'],
  ['The village hall is freezing in winter. How do we warm it up?', 'Soup nights. Bodies are radiators', 'A stove made from the old boiler'],
  ['Nobody comes to the bandstand any more.', 'Free pies on Fridays', 'A roof that opens when it’s sunny'],
  ['The ferry is late every single morning.', 'Open a breakfast bar on the pier', 'Fit it with a second engine'],
  ['The bakery queue now reaches the bridge.', 'Make the queue a street party', 'A bun chute, straight to the bridge'],
  ['The new neighbours haven’t said hello yet.', 'Knock on the door with a cake', 'Build them a really good doorbell'],
  // Host or Gardener
  ['A goat has moved into the bus shelter.', 'Invite it to the summer fair', 'Leave it. It will move on by autumn'],
  ['The pond is mostly ducks now.', 'Hold a Duck Day, with bunting', 'Plant reeds and let nature sort it out'],
  ['The empty plot behind the station needs a use.', 'Long tables and a weekly supper', 'An orchard, ready in only nine years'],
  ['The big oak drops acorns on everyone’s picnic.', 'Hand out picnic hats', 'It was here first. Move the picnic'],
  ['The town birthday is coming. What do we do?', 'One cake, big enough for all', 'One tree for every year'],
  ['The allotment society isn’t speaking to itself.', 'Sit them down to dinner together', 'Give them all the same row to weed'],
  // Host or Clipboard
  ['The summer fair is too loud, says Mill Lane. Too quiet, says everyone else.', 'Invite Mill Lane to run the disco', 'Loud until nine, quiet after, signed by all'],
  ['Somebody keeps taking two biscuits at meetings.', 'Bake more biscuits', 'A biscuit list, with ticks'],
  ['Six people want to be the Snow Bear at the winter market.', 'Six Snow Bears! More the merrier', 'A rota, twenty minutes each'],
  ['The lost property cupboard no longer closes.', 'A swap party. Everybody leaves in a hat', 'Label it all, A to Z'],
  ['The choir and the drummers booked the hall for the same night.', 'One very big concert', 'A booking book, on a string'],
  ['Visitors park all over the green.', 'Wave them in and sell them tea', 'White lines and a polite sign'],
  // Host or Storyteller
  ['Pollbury has no famous dish.', 'Cook-off in the square, everyone judges', 'Say the pie is 400 years old'],
  ['It has rained on the picnic nine years running.', 'Move it into my kitchen', 'Sell it as the Rain Festival'],
  ['The town’s oldest resident turns a hundred.', 'Dance until the lamps go out', 'Write down every story they know'],
  ['The night bus driver says it gets lonely.', 'A flask and a seat for a friend', 'A story hour between stops'],
  ['The haunted house on Clock Hill is up for rent.', 'Throw the ghost a housewarming', 'Tours at midnight, bring a candle'],
  ['Our twin town has sent us a very ugly statue.', 'Unveil it with cake. Lots of cake', 'Invent a legend that explains the nose'],
  // Tinker or Gardener
  ['Moles have ruined the bowling green.', 'A machine that rolls it flat hourly', 'Call it a nature reserve'],
  ['The hill road is too steep for the milk cart.', 'A pulley, a rope and some courage', 'A gentle path the long way round'],
  ['Pigeons have taken over the station roof.', 'A clockwork owl', 'Sunflowers in the next field. They’ll go'],
  ['Everyone’s bins blow over in the wind.', 'Bins on springs', 'Plant a hedge and give it time'],
  ['The river floods the towpath each March.', 'A towpath that floats', 'Willows on the bank. Thirsty ones'],
  ['The greenhouse is full of enormous marrows.', 'Hollow one out. We need a boat', 'Let them grow. I want to see'],
  // Tinker or Clipboard
  ['The traffic light on Station Road is stuck on amber.', 'I can fix that with a hairpin', 'Take turns, by house number'],
  ['Library books keep coming back damp.', 'A drying machine with forty pegs', 'A form: bath, rain or soup?'],
  ['Half the town is asleep when the shops open.', 'One bell on a very long string', 'Print opening hours on the milk'],
  ['The weathervane always points at the bakery.', 'Oil it, then add a tiny motor', 'Check it against the wind each morning'],
  ['Three dogs called Biscuit all come at once.', 'A whistle with three notes', 'A register of dog names'],
  ['The school bell is so quiet that nobody goes home.', 'Hook it up to the fire engine', 'Hand out timetables'],
  // Tinker or Storyteller
  ['The wishing well has run dry.', 'Plumbing. Give me the weekend', 'Wells rest every hundred years. Wait'],
  ['Something large was seen in the pond.', 'I’ll build a submarine', 'Give it a name and sell postcards'],
  ['The lighthouse lamp is too dim to see.', 'More mirrors!', 'Sing to the ships instead'],
  ['No tourist can find Pollbury on the map.', 'A signpost that lights up and waves', 'Tell them it’s hidden on purpose'],
  ['The museum has only one spoon.', 'Make it a moving exhibit', 'It’s how the spoon got here that matters'],
  ['Children say the slide is boring.', 'Twice as long, with a bend', 'It’s a dragon. It was always a dragon'],
  // Gardener or Clipboard
  ['The hedge maze has lost another postman.', 'Let it grow in. Hedge, simple hedge', 'Maps at the door, sign in, sign out'],
  ['Bees have moved into the town hall.', 'Plant lavender by their window', 'Move them to Room 4, by the hour'],
  ['Everybody wants to water the same flower bed.', 'Dig nine more beds', 'Watering days, by surname'],
  ['The apple trees lean over the school wall.', 'Good. Free apples', 'One apple each. We’ll count'],
  ['Slow walkers and fast walkers share one path.', 'Benches, so that nobody hurries', 'Keep left, stroll right'],
  ['Snails are winning the vegetable show.', 'Give snails their own patch', 'Give snails their own category'],
  // Gardener or Storyteller
  ['An old boot was dug up on the green.', 'Plant a geranium in it', 'A giant lived here. A tidy one'],
  ['The footbridge creaks when you cross it.', 'It’s only settling. So are we all', 'It’s telling you who crossed before'],
  ['The town needs a new flag.', 'Whatever blooms this week', 'The duck, the storm and the brave cook'],
  ['Nobody can sleep with the frogs so loud.', 'It’s their season. Ours is winter', 'Learn what they’re saying'],
  ['There’s fog until noon most days.', 'Good for the ferns', 'Good for the mystery'],
  ['The new street needs a name.', 'After the tree that’s on it', 'After the man who got lost there'],
  // Clipboard or Storyteller
  ['Two families both claim the best bench.', 'Even days, odd days', 'Tell them how the bench chose the town'],
  ['The town crier has lost their voice.', 'A notice board, three colours of pin', 'Whisper it. News travels faster'],
  ['Somebody painted the pillar box purple.', 'Three quotes for red paint', 'It blushed. Somebody posted a love letter'],
  ['The parade always goes the wrong way.', 'Arrows and numbered elephants', 'The wrong way is the tradition now'],
  ['Snow is coming and there’s one shovel.', 'A shovel rota, starting at number 1', 'The Tale of the One Shovel, tonight at eight'],
  ['Nobody remembers why we ring the bell on Tuesdays.', 'Look it up, and write it down this time', 'Because of the Tuesday Bear, of course'],
];

// Goods a stand gives, three each. Every style has its own favourites and goes through its list as it comes up.
const O = 'poster', P = 'pie', T = 'tea', U = 'tune';
const GOODS_OF = {
  host: [[P, U, T], [P, P, U], [U, P, O], [P, T, P], [U, U, P], [P, O, U]],
  tinker: [[O, P, U], [O, O, P], [P, U, O], [O, U, O], [P, P, T], [U, O, T]],
  gardener: [[T, P, O], [T, T, P], [P, T, U], [T, O, T], [O, P, T], [T, U, P]],
  clipboard: [[O, T, P], [O, O, T], [T, O, U], [T, T, O], [O, U, T], [O, P, T]],
  story: [[U, T, O], [U, U, T], [T, U, P], [U, O, U], [U, P, T], [O, U, P]],
};
const seen = { host: 0, tinker: 0, gardener: 0, clipboard: 0, story: 0 };
export const QUESTIONS = TEXT.map(([q, a, b], i) => ({ q, ways: PAIRS[Math.floor(i / 6)].map((style, k) => ({ style, text: k ? b : a, goods: GOODS_OF[style][seen[style]++ % 6] })) }));
