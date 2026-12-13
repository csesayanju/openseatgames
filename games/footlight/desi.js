// Desi Tadka look for Footlight: "Natak Company", a Parsi theatre company of the 1890s touring the towns of
// north and west India with painted curtains, harmoniums and a nagara drum. Same rules and numbers;
// ../reword.js re-themes the English board (names, stories and a few labels). Facts are true; money is in rupees.
import { CARD_LORE, TOWN_LORE, PLAY_LORE } from './lore.js?v=mxlyq7lr';
import { CARDS as KINDS } from './engine.js?v=mxlyq7lr';

const TOWNS = { // classic → [real town, a true line about it]
  Ashcombe: ['Bombay', 'In 1853 the Parsi Natak Mandali staged Rustam and Sohrab at the Grant Road Theatre, Bombay: the start of Parsi theatre.'],
  Pellbury: ['Surat', 'Surat was where the English East India Company set up its first trading post in India, in 1613.'],
  Saltmere: ['Ahmedabad', 'In 2017 the walled city of Ahmedabad became India\'s first UNESCO World Heritage City.'],
  'Wexley Cross': ['Jaipur', 'Jaipur was painted pink to welcome the Prince of Wales in 1876, and has stayed pink ever since.'],
  Thornhallow: ['Agra', 'Agra was the Mughal capital for much of the 1500s and 1600s. The Taj Mahal took about twenty years to build.'],
  Marrowdene: ['Kanpur', 'Kanpur gave its name to one of the two great styles of Nautanki, the Kanpuri; the other is the Hathrasi.'],
  Gullwater: ['Lucknow', 'Inder Sabha, written by Agha Hasan Amanat in Lucknow in 1853, is often called the first Urdu stage play.'],
  'Brindle Hill': ['Indore', 'Indore was the seat of the Holkar rulers. Their seven-storey Rajwada palace still stands in the old city.'],
};
const PLAYS = { // classic → [Desi play, a true line]
  'Box and Cox': ['Gul Bakavali', 'A fairy tale of a magic flower that cures blindness, a favourite of the Parsi stage and filmed many times.'],
  'Black-Eyed Susan': ['Laila Majnu', 'The lovers\' story came to India from Persian poetry. Nizami wrote his famous version in 1188.'],
  'Trial by Jury': ['Inder Sabha', 'Amanat\'s 1853 musical play from the Lucknow court, about the fairy Sabz Pari and a prince, is sung almost all the way through.'],
  'Maria Marten': ['Sultana Daku', 'A Nautanki favourite about Sultana, a real dacoit of the United Provinces who was hanged in 1924.'],
  Cinderella: ['Alibaba Chalis Chor', 'Alibaba was added to the Arabian Nights by the French translator Antoine Galland in the early 1700s.'],
  'East Lynne': ['Shirin Farhad', 'In the Persian legend Farhad cuts a road through a mountain for love of Shirin.'],
  "Uncle Tom's Cabin": ['Satya Harishchandra', 'The king who would not tell a lie. Raja Harishchandra (1913), India\'s first full-length feature film, told his story.'],
  'HMS Pinafore': ['Heer Ranjha', 'Waris Shah wrote the Punjabi poem of Heer in 1766, and it is still sung today.'],
  'Our American Cousin': ['Amar Singh Rathore', 'A Nautanki favourite about the Rathore noble who drew his sword in Shah Jahan\'s court in 1644.'],
  Giselle: ['Shakuntala', 'Kalidasa\'s Shakuntala was translated into English by William Jones in 1789 and astonished Europe.'],
  'The Pirates of Penzance': ['Hatim Tai', 'The tale of Hatim Tai, a real Arab chief famous for his generosity, was a Parsi theatre staple.'],
  'The Lady of Lyons': ['Nal Damayanti', 'From the Mahabharata: Princess Damayanti picks King Nala out from among gods who have taken his shape.'],
  'The Corsican Brothers': ['Raja Bharthari', 'The king who gave up his throne for the life of a yogi. The verses of Bhartrihari are classics of Sanskrit poetry.'],
  "Lady Audley's Secret": ['Yahudi ki Ladki', 'Agha Hashr Kashmiri\'s play The Jew\'s Daughter (1915) was filmed in 1933.'],
  'The Black Crook': ['Chandrakanta', 'Devaki Nandan Khatri\'s 1888 tale of magic mazes, tilism, was so popular that people are said to have learnt Hindi to read it.'],
  'Sweeney Todd': ['Jahangir ka Insaaf', 'The emperor Jahangir hung a golden chain of justice with sixty bells, so anyone could ring it to be heard.'],
  'The Mikado': ['Rustam Sohrab', 'From Firdausi\'s Shahnameh: the great warrior Rustam fights a young champion without knowing he is his own son.'],
  Aladdin: ['Aladdin aur Jadui Chirag', 'Galland heard the tale of Aladdin from a Syrian storyteller, Hanna Diyab, in Paris in 1709.'],
  'The Bells': ['Veer Abhimanyu', 'The Mahabharata says Abhimanyu learnt how to break into the chakravyuh while still in his mother\'s womb.'],
  'Coppélia': ['Sohni Mahiwal', 'Sohni swam the Chenab each night on a clay pot to meet Mahiwal, until someone swapped it for an unbaked one.'],
  'The Octoroon': ['Anarkali', 'Imtiaz Ali Taj wrote his play Anarkali, about the dancer loved by Prince Salim, in 1922.'],
  Hamlet: ['Khoon ka Khoon', 'Mehdi Hasan Ahsan\'s Urdu Hamlet of 1898 for the Parsi stage. Sohrab Modi filmed it in 1935.'],
};
const CARDS = { // classic name → [Desi name, who, a true fact]
  Hopeful: ['Shagird', 'A young shagird who sweeps the stage, sells paan between acts and knows every song by heart.', 'In early Parsi theatre women rarely went on stage, so young men played the heroines.'],
  'Jobbing Actor': ['Abhineta', 'Plays a king on Monday and a munshi on Tuesday, and knows forty parts by heart.', 'Jayshankar Bhojak of Gujarati theatre was so famous in women\'s roles that the name of his 1901 role, Sundari, stuck to him for life.'],
  Fiddler: ['Harmonium Master', 'Squeezes out the overture, the storm and the villain\'s entry, all on one harmonium.', 'In 1875 Dwarkanath Ghose of Calcutta made a hand-pumped harmonium that Indian musicians could play sitting on the floor.'],
  Stagehand: ['Parde-wala', 'Rolls down the painted curtains, palace, jungle, heaven, in the right order, most nights.', 'Parsi theatre was famous for painted drop curtains and stage tricks: flying fairies, burning palaces and floods.'],
  'Old Trouper': ['Ustad-ji', 'Forty years on the boards, and he knows which of the young ones will never make it.', 'Nautanki has two great styles, the Hathrasi and the Kanpuri, named after the towns that made them famous.'],
  Tragedian: ['Khalnayak', 'Twirls his moustache, roars his lines and gets booed every night, exactly as planned.', 'The roaring villain of the Parsi stage walked straight into Hindi films.'],
  'Cornet Player': ['Nagara-wala', 'Beats the nagara before the show until the whole town knows the company has come.', 'A Nautanki show opens with the nagara, a pair of kettle drums whose beat carries far across the fields.'],
  Manager: ['Seth-ji', 'Keeps the hisaab, haggles with the hall owners and somehow pays everyone on Saturday.', 'Parsi theatre companies toured all over India, and some went as far as Rangoon and Singapore.'],
  'Costume Maker': ['Darzi Master', 'Sews zari by lantern light in the bullock cart, and turns one lehenga into three.', 'Surat has been a centre of zari for centuries: fine metal thread drawn, flattened and wound by hand.'],
  'Advance Agent': ['Munadi-wala', 'Rides a day ahead, beating his drum through the bazaar and pasting up posters.', 'A munadi was a public announcement: the crier beat a drum through the streets and called out the news.'],
  Acrobat: ['Nat', 'Walks a rope between two bamboo poles and does it again with a pot on her head.', 'The Nat communities of north India have been rope-walkers and acrobats for generations.'],
  Dancer: ['Nartaki', 'Her ghungroo can be heard from the back row, and her chakkars never stop.', 'Kathak takes its name from katha, story: its first artists were storytellers.'],
  Prompter: ['Prompter Babu', 'Sits behind the curtain with the script and whispers the line before anyone knows it was forgotten.', 'Agha Hashr Kashmiri, who wrote for the Parsi companies, was called the Shakespeare of India.'],
  Understudy: ['Badli Kalakar', 'Knows every part, and waits for the night the hero loses his voice.', 'In Raja Harishchandra (1913) no woman would play the queen, so the role went to a young man, Anna Salunke.'],
  'Leading Lady': ['Heroine', 'Her name goes at the top of the poster in letters a foot high.', 'In 1913 Durgabai Kamat and her daughter Kamlabai Gokhale became the first women to act in an Indian film, Mohini Bhasmasur.'],
  Soprano: ['Gayika', 'A voice that fills a tent of two thousand without a microphone.', 'Gauhar Jaan made some of India\'s first gramophone records, in Calcutta in 1902.'],
  Bandmaster: ['Band Master', 'Waves his baton at six men and makes them sound like a wedding baraat.', 'India\'s wedding brass bands grew out of the military bands of the British era.'],
  'Matinee Idol': ['Superstar', 'Half the town comes for the play and the other half comes to see him.', 'Bal Gandharva of the Marathi stage was so admired in women\'s roles that women copied the way he draped his sari.'],
};
const hasLore = (x, y) => [x, y];

export const DESI = {
  title: 'Natak Company',
  wordmark: 'नाटक कंपनी',
  exact: [
    ...Object.entries(TOWNS).map(([k, [, line]]) => hasLore(TOWN_LORE[k], line)),
    ...Object.entries(PLAYS).map(([k, [, line]]) => hasLore(PLAY_LORE[k], line)),
    ...Object.entries(CARDS).flatMap(([name, [, who, fact]]) => {
      const kind = Object.keys(KINDS).find(k => KINDS[k].name === name);
      return kind ? [[CARD_LORE[kind][0], who], [CARD_LORE[kind][1], fact]] : [];
    }),
    ['The touring season opens.', 'The touring season opens. Nagara bajao!'],
    ['Playbill', 'Ishtihaar'], ['Troupes', 'Natak Mandalis'], ['The circuit', 'The tour'],
    ['Curtain', 'Parda girta hai'], ['The festival is over.', 'The mela is over.'],
  ],
  patterns: [
    ['(\\d+) coins', '₹$1'],
    ['(\\d+) coin\\b', '₹$1'],
    ['^(.+) is rehearsing…$', '$1 is doing riyaaz…'],
    ['^(.+) won the festival$', '$1 won the mela'],
    ['^You won the festival$', 'You won the mela'],
  ],
  words: [
    ['Footlight', 'Natak Company'],
    ...Object.entries(TOWNS).map(([k, [v]]) => [k, v]),
    ...Object.entries(PLAYS).map(([k, [v]]) => [k, v]),
    ...Object.entries(CARDS).map(([k, [v]]) => [k, v]),
    ['more in the troupe deck', 'kalakars waiting for work'], ['Market', 'Kalakar Bazaar'], ['market', 'bazaar'], ['festival', 'mela'],
    ['Coins', 'Rupees'], ['coins', 'rupees'], ['coin', 'rupee'],
  ],
};
