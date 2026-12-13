// Footlight stories: shown when a player taps a card, a town or a play. Flavour only; no rules here.
// The country is invented; the plays, people and stage facts are real.

export const PROLOGUE = 'It is 1894, and the railway has not yet reached the eight towns of the Vale circuit. Every spring the touring companies set out by wagon with their scenery roped to the roof, racing one another to the best halls. A play staged where the posters went up first is a full house; a play staged a day late is an empty one.';

/** Card kind → [who they are in your company, a true fact]. */
export const CARD_LORE = {
  hopeful: ['A stage-struck youngster who carries the props, sells the programmes and dreams of a speaking part.', 'Victorian companies hired local "supers", supernumeraries, for crowd scenes, often for a shilling a night or less.'],
  actor: ['A jobbing actor who can play a king on Monday and a butler on Tuesday, and knows forty parts by heart.', 'The word "thespian" comes from Thespis of ancient Greece, said to be the first actor to step out of the chorus and speak a part alone.'],
  fiddler: ['The pit fiddler plays the overture, the storm and the villain\'s entrance, all on four strings.', 'Melodrama takes its name from the Greek "melos", song: early melodramas were plays with music running under the action.'],
  stagehand: ['Strong arms on the ropes, and quick with a hammer when the scenery splits on a bumpy road.', 'Many early stagehands were sailors, which is said to be why theatres use ropes, knots and rigging, and why whistling backstage is thought unlucky.'],
  trouper: ['Forty years on the boards, and he knows which of the young ones will never make it.', 'A trouper was first just a member of a troupe. To call someone "a real trouper" came to mean they carry on whatever happens.'],
  tragedian: ['A great voice for the great parts: kings, villains and ghosts.', 'Edmund Kean\'s Shylock at Drury Lane in 1814 was so fierce and new that it made him a star overnight.'],
  cornet: ['The brass that leads the band down the high street before the show.', 'The cornet with valves was invented in France around 1828 and became the star instrument of the brass band.'],
  manager: ['Keeps the books, haggles with hall owners and somehow pays everyone on Saturday.', 'Victorian theatre was run by actor-managers. Henry Irving ran the Lyceum in London and in 1895 became the first actor to be knighted.'],
  costumer: ['Sews by lamplight in the wagon, and can turn one ball gown into three.', 'Greasepaint sticks were made popular by Ludwig Leichner, a German opera singer, in the 1870s, replacing powders that ran under the lights.'],
  agent: ['Rides a day ahead with a paste pot and a stack of posters, booking halls before the rivals can.', 'Touring shows sent an advance agent ahead to book the hall, paste up bills and talk to the local paper.'],
  acrobat: ['Can tumble, juggle and fall down a staircase every night without a bruise.', 'Jules Léotard flew the first trapeze act in Paris in 1859. The tight one-piece costume he wore is named after him.'],
  dancer: ['Light on her feet and lighter on the boards, she steals every scene she enters.', 'The five basic positions of the feet in ballet were set down at the court of Louis XIV in the late 1600s.'],
  prompter: ['Sits in the wings with the book, and whispers the line before anyone knows it was forgotten.', 'In many opera houses the prompter sits in a small hooded box at the front of the stage, facing the singers.'],
  understudy: ['Knows every part in the play, and waits for the night someone loses their voice.', 'In 1954 Shirley MacLaine was an understudy in The Pajama Game when the star broke her ankle. A film producer saw her that night.'],
  leading: ['The company\'s pride: her name goes at the top of the bill in letters a foot high.', 'Sarah Bernhardt toured America nine times, and on her tours she travelled in her own private railway carriage.'],
  soprano: ['A voice that can fill a corn exchange and rattle the windows of the inn next door.', 'Jenny Lind, "the Swedish Nightingale", toured America in 1850–52 for the showman P. T. Barnum, and crowds filled the streets to see her.'],
  bandmaster: ['Waves a baton at a band of six and makes them sound like sixty.', 'John Philip Sousa led the US Marine Band from 1880, then formed his own touring band in 1892.'],
  idol: ['Half the town comes for the play and the other half comes to swoon at him.', 'A matinee is an afternoon show, from the French "matin", morning. Matinee idols drew packed afternoon houses.'],
};

/** Town → a line about it. The towns are invented. */
export const TOWN_LORE = {
  Ashcombe: 'A market town whose corn exchange turns into a theatre every Saturday night, straw and all.',
  Pellbury: 'A cathedral town. The bishop disapproves of actors, and the whole town comes anyway.',
  Saltmere: 'A fishing port where the audience smells of herring and cheers the shipwreck scenes loudest.',
  'Wexley Cross': 'A crossroads of three coaching roads, with an inn yard big enough for a stage.',
  Thornhallow: 'A mill town with a new red-brick hall and gaslight, the finest house on the circuit.',
  Marrowdene: 'A spa town where retired colonels take the waters and demand Shakespeare.',
  Gullwater: 'A lakeside town with a pier and a bandstand, busy every summer with day-trippers.',
  'Brindle Hill': 'A hill town at the end of a steep road that has cracked more than one wagon wheel.',
};

/** Play name → a true fact about it. */
export const PLAY_LORE = {
  'Box and Cox': 'John Maddison Morton\'s farce of 1847: a crafty landlord lets the same room to two lodgers, one who works nights and one who works days.',
  'Black-Eyed Susan': 'Douglas Jerrold\'s sailor melodrama of 1829 ran for more than 150 nights at the Surrey Theatre, a huge run for its day.',
  'Trial by Jury': 'Gilbert and Sullivan\'s first hit (1875) is sung all the way through, with not one spoken line.',
  'Maria Marten': 'Based on the real Red Barn murder in Suffolk in 1827, it became one of the most performed melodramas of the century.',
  Cinderella: 'A Christmas pantomime favourite. In Rossini\'s opera of the story, La Cenerentola (1817), the glass slipper becomes a bracelet.',
  'East Lynne': 'Adapted from Ellen Wood\'s 1861 novel. Its famous line, "Dead! and never called me mother!", was written for the stage, not the book.',
  "Uncle Tom's Cabin": 'Harriet Beecher Stowe\'s 1852 novel led to so many touring stage versions that their companies were called "Tom shows".',
  'HMS Pinafore': 'Gilbert and Sullivan\'s 1878 comic opera ran for 571 performances in London, and pirate versions swept America.',
  'Our American Cousin': 'Tom Taylor\'s 1858 comedy. Abraham Lincoln was watching it at Ford\'s Theatre when he was shot in 1865.',
  Giselle: 'The ballet opened in Paris in 1841. In the second act the ghostly Wilis try to dance a man to death.',
  'The Pirates of Penzance': 'Gilbert and Sullivan opened it in New York on 31 December 1879, partly to stop American pirate productions.',
  'The Lady of Lyons': 'Edward Bulwer-Lytton wrote this romantic drama in 1838 for the actor-manager William Macready.',
  'The Corsican Brothers': 'Dion Boucicault\'s 1852 version used a "Corsican trap", a sliding trapdoor that let a ghost glide up through the stage.',
  "Lady Audley's Secret": 'From Mary Elizabeth Braddon\'s 1862 bestseller about a wife with a hidden past, one of the first "sensation novels".',
  'The Black Crook': 'It opened in New York in 1866 with a stranded French ballet troupe added in, and is often called the first American musical.',
  'Sweeney Todd': 'The demon barber first appeared in a penny serial, The String of Pearls (1846–47), and was on stage within months.',
  'The Mikado': 'Gilbert and Sullivan\'s 1885 opera ran for 672 performances at the Savoy, the first public building lit entirely by electricity.',
  Aladdin: 'Aladdin\'s mother, Widow Twankey, is named after a cheap China tea, and is always played by a man: the pantomime dame.',
  'The Bells': 'Henry Irving\'s guilt-haunted innkeeper Mathias, first played in 1871, made him the most famous actor in England.',
  'Coppélia': 'Delibes\'s 1870 ballet is about a life-size dancing doll. Its first Swanilda, Giuseppina Bozzacchi, was just 16.',
  'The Octoroon': 'Dion Boucicault\'s 1859 melodrama turns on a new invention: a camera that catches a murderer in a photograph.',
  Hamlet: 'Shakespeare\'s longest play. Performed uncut, it runs about four hours.',
};
