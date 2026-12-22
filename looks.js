// The site's look ("flavour"): Classic, Desi Tadka or বাংলা. It colours and words the whole site, not just a board.
// A player picks one for the site in the header; at a table the host's choice for that table wins.
// Bangla text can be switched back to English per player (localStorage 'osg.lookText' = 'en').

export const SITE_LOOKS = ['', 'desi', 'bangla'];
const KEY = 'osg.look';
const get = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };

/** The look this player chose for the site ('' is Classic). */
export const siteLook = () => (SITE_LOOKS.includes(get(KEY)) ? get(KEY) : '');
export function setSiteLook(look) { try { localStorage.setItem(KEY, look); } catch { /* private mode */ } }
/** Bangla text shown in English for this player. */
export const englishText = () => get('osg.lookText') === 'en';

const THEME = { '': '#3B47B8', desi: '#B0124F', bangla: '#B3261E' };
const THEME_DARK = { '': '#0F131B', desi: '#1B0F09', bangla: '#1A0E0B' };
/** Colour and word the page in a look, right now (also used by the game landing pages). */
const INDIC_FONTS = 'https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@500;600;700&family=Tiro+Bangla&family=Tiro+Devanagari+Hindi&display=swap';
/** The Bengali and Hindi fonts, fetched only once a page needs them (a Desi or বাংলা look, or the look menu). */
export function ensureIndicFonts() {
  if (document.getElementById('osg-indic')) return;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.id = 'osg-indic'; l.href = INDIC_FONTS;
  document.head.appendChild(l);
}
export function applyLook(look) {
  const r = document.documentElement;
  if (look) ensureIndicFonts();
  if (look) r.dataset.look = look; else delete r.dataset.look;
  r.lang = look === 'bangla' && !englishText() ? 'bn' : 'en';
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => { m.content = /dark/.test(m.media) ? THEME_DARK[look] || THEME_DARK[''] : THEME[look] || THEME['']; });
}

/* ---------- words ---------- */
const s = n => (n === 1 ? '' : 's');
const EN = {
  brandSub: '',
  lookBtn: 'Look', lookTitle: 'Site look: colours, words and music', lookHead: 'Pick a look for the whole site',
  lookNote: 'Tables you start use this look. In a game, the host picks the look in the lobby.',
  lookClassic: 'Classic', lookClassicSub: 'The original games',
  lookDesiSub: 'Indian stories, colours and music', lookBanglaSub: 'বাংলায় পুরো সাইট আর খেলা',
  h1: 'Free online board games with friends, right in your browser.',
  hero: 'Start a table, send the 4-letter code, and everyone plays from their own phone or computer. No accounts, no downloads.',
  nameLabel: 'Your name at the table', namePh: 'e.g. Priya', codeLabel: 'Got a code from a friend?', codePh: 'CODE', codeAria: 'Table code',
  join: 'Join', codeBad: 'Table codes are 4 letters.', createFail: "Couldn't start a table. Check your connection and try again.",
  howMany: 'How many players?', any: 'Any', games: 'Games', gamesFor: (n, p) => `${n} game${s(n)} for ${p} players`,
  waiting: 'Waiting for players', players: (a, b) => `${a}–${b} players`, levels: ['Easy', 'Medium', 'Hard'],
  start: 'Start a table', howto: 'How to play',
  someone: 'Someone', seatedOf: (n, m) => `${n}/${m} seated`, hintsOn: 'suggested moves on',
  askH: 'What should we call you?', askP: 'This is the name other players see at the table.', cont: 'Continue', cancel: 'Cancel',
  share: 'Share invite', copy: 'Copy invite link', allGames: 'All games', joining: c => `Joining table ${c}…`,
  noTable: c => `There's no table with the code ${c}.`, typo: 'It may have been closed, or the code has a typo.', back: 'Back to games',
  closed: c => `Table ${c} was closed.`, offline: "You're offline. Reconnecting…", reconnecting: 'Reconnecting…',
  watching: "You're watching this game.", suggested: 'Suggested moves', play: 'Play',
  tableCode: 'Table code', friends: 'Friends open this site and enter the code, or use your invite link.',
  playersN: (n, m) => `Players · ${n}/${m}`, nWatching: n => `${n} watching`,
  startGame: 'Start the game', addBot: 'Add a bot', needMore: (min, bots) => `You need at least ${min} players. Send the code to a friend${bots ? ' or add a bot' : ''}.`,
  nSeated: n => `${n} players seated. Start when everyone's here.`,
  listed: 'Show this table in the open tables list', hintsOpt: 'Suggested moves: show each player the 3 best moves on their turn',
  closeAsk: c => `Close table ${c}? Everyone here is sent back to the games list.`, closeYes: 'Close table', keepOpen: 'Keep it open', closeTable: 'Close table',
  seatedWait: "You're seated. Waiting for the host to start.", hintsAre: on => `Suggested moves are ${on ? 'on' : 'off'} at this table.`,
  lookIs: (label, name) => `Look: ${label} (${name}).`, leave: 'Leave seat', yourName: 'Your name', sit: 'Take a seat', full: 'This table is full. You can watch once the game starts.',
  addName: 'Add your name first.', openSeat: 'Open seat', you: 'You', host: 'Host', bot: 'Bot', remove: 'Remove', online: 'Online', offlineT: 'Offline',
  look: 'Look', classic: 'Classic', lookSame: (what, name) => `Same rules, ${what} story, colours and music: ${name}.`, lookOffer: (labels, what) => `${labels} gives the same game ${what} story, colours and music.`,
  or: ' or ', soundOn: 'Sound on', muted: 'Muted', sfx: 'Sound effects', music: 'Music', volume: 'Volume', soundTitle: 'Sound and music settings',
  tour: 'Tour', tourAria: 'Take the site tour', howAria: 'How to play this game', copied: 'Invite link copied.', inviteIs: l => `Invite link: ${l}`,
  joinMy: g => `Join my ${g} table`, joinMyText: (g, c) => `Join my ${g} table on Open Seat Games. Code: ${c}`, aGame: 'a game',
  docHome: 'Open Seat Games: Free Online Board Games with Friends', docTable: c => `Table ${c} · Open Seat Games`,
  playBots: 'Play vs bots', loadFail: "Couldn't load this game's board.", retry: 'Try again', yourTurn: 'Your turn',
  continueH: 'Continue where you left off', status: { lobby: 'in the lobby', playing: 'playing', over: 'finished' },
  gameOver: 'Game over', wins: n => `${n} wins!`, youWin: 'You win!', tie: names => `A tie: ${names}`, pts: p => `${p} pts`, won: 'won', lost: 'lost',
  rematch: 'Rematch', another: 'Another game, same friends', pick: 'Pick a game', go: 'Go', shareResult: 'Share result', copyResult: 'Copy result',
  resultText: (who, game, p) => `${who} won ${game} with ${p} points on Open Seat Games!`, resultCopied: 'Result copied.',
  whatsapp: 'WhatsApp', scan: 'Scan to join',
  quick: 'Quick (under 25 min)', install: 'Install the app', iosInstall: 'To add it to your home screen, tap Share, then “Add to Home Screen”.', timeWith: (t, n) => `With ${n} players, a game takes about ${t}.`, levelQ: 'How well should the bots play?', lv: { easy: 'Easy', medium: 'Medium', hard: 'Hard' }, levelIs: l => `Bots play at ${l} level.`, privateOpt: 'Private table: only people with the invite link can join or watch', privateTable: c => `Table ${c} is private. Ask the host for the invite link; the code alone isn't enough.`, privateNote: "Private table: send the invite link (WhatsApp, QR code or Copy). The code alone won't let anyone in.", stoppedH: 'This game had to stop', stoppedText: 'Something went wrong in the game, so it stopped here. Sorry! Start a rematch, or go back and pick another game.', nameHidden: "That name can't be shown here, so you're playing as Player. You can change it on the home page.", reportName: n => `Report the name ${n}`, reported: 'Thanks. Names reported by several players are hidden until we check them.', tooMany: 'Too many tables from your connection just now. Please wait a minute and try again.', weeklyH: 'Weekly challenge', weeklyWhat: (game, left) => `This week: ${game}. Everyone gets the same deal against one Hard bot, and your best score counts. Ends in ${left}.`, weeklyLeft: d => (d < 1 ? 'less than a day' : d === 1 ? '1 day' : `${d} days`), weeklyPlay: 'Play this week’s challenge', weeklyTop: 'Best this week', weeklyNone: 'No scores yet. Be the first!', weeklyYours: s => `Your best: ${s}`, weeklyTag: 'Weekly challenge', weeklyRes: (s, rank, total, best) => `Weekly challenge: you scored ${s}. You're #${rank} of ${total} this week (your best: ${best}).`, weeklyOnline: 'Scores are shown with the name you play under.', dailyH: 'Today’s deal', dailyWhat: g => `${g} vs one Hard bot. The same deal for everyone, new each day at midnight (India time).`, dailyPlay: 'Play today’s deal', dailyTop: n => `Best today (${n})`, dailyTag: 'Today’s deal', dailyRes: (s, rank, total, best) => `Today’s deal: you scored ${s}. You’re #${rank} of ${total} today (your best: ${best}).`, weeklyHow: { fogbound: 'Challenge score: a win is 100, plus 1 for each move left before dawn. A loss scores 1 for each move you lasted, plus 10 for each cargo you landed.' }, challengeText: (who, game, p) => `${who} scored ${p} in ${game} on Open Seat Games. Can you beat it?`, chBeat: p => `Challenge: beat ${p}`, chWon: (p, mine) => `You scored ${mine} and beat the challenge of ${p}!`, chLost: (p, mine) => `You scored ${mine}. The challenge is ${p}: play again?`, crewsH: 'Your crews', crewNew: 'New table', crewBack: c => `Back to ${c}`, crewForget: n => `Forget the crew with ${n}`, crewWhen: (game, d) => `${game} · ${d === 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`}`, crewHint: 'People you played with on this device. Start a table, then send them the invite.', confirmOpt: 'Ask me to confirm each move before it is sent (on this device)', confirmQ: 'Send this move?', sendMove: 'Send', changeMove: 'Change', stopAsking: 'Stop asking', quickQ: 'Quick game', quickTag: 'Quick game', quickWhat: { glasshouse: 'First to 8 bloom, and everyone starts with one of each element.', footlight: 'The festival ends when someone reaches 16 fame.', ironvale: 'Fewer rounds in each age: 5, or 4 with 4 players.', steamreach: 'Fewer rounds: 5, or 4 with 4 players.', floodward: '6 tides instead of 10, and the crew must keep 6 villages dry.', glimpse: '5 trunks instead of 8.' }, teamWon: 'Your team won!', teamLost: 'Your team lost this time', teamText: (game, p, won) => `Our team ${won ? 'won' : 'played'} ${game} with ${p} points on Open Seat Games. Can your team do better?`, timerQ: 'Time for each move', tOff: 'No timer', tSec: n => (n < 60 ? `${n} sec` : `${n / 60} min`), timerIs: t => `Each move: ${t}.`, yourClock: t => `Your move · ${t} left`, waitingFor: n => (n === 1 ? "Waiting for 1 player…" : `Waiting for ${n} players…`), pickedBy: n => `Picked: ${n}`, pickClock: t => `${t} left to pick`, notYourTurn: "It isn't your turn.", theirClock: (n, t) => `${n}'s move · ${t} left`, standIn: n => `${n} dropped out, so a bot is playing their moves until they're back.`, botFor: n => `(a bot moved for ${n})`, lastMove: 'Last move', sideQ: 'Your side', sideAny: 'Random', sides: { smuggler: 'Smuggler', patrol: 'Harbour patrol' }, wants: s => `wants ${s}`, serverDown: "The game server isn't answering right now. We'll keep trying, so you can stay on this page.", busyH: 'Busy today', busyText: t => `Lots of games today! Back after ${t}.`, busyWhy: "The free game server has used up today's allowance. It resets every night, and your tables are kept until then.", newTable: 'Start a new table', tryCode: 'Try another code', noServer: 'The games are taking a short break. Please try again in a few minutes.', botsH: g => `Play ${g} vs bots`, botsQ: 'How many bots?', botsOpt: (b, p) => `${b} bot${s(b)} · ${p} players`, recommended: 'Recommended', aboutTime: t => `A game takes about ${t}.`, play: 'Play', easy: 'Easy to learn', groupLight: 'Quick & light', groupDeep: 'Strategy nights',
  playingAs: n => `Playing as <b>${n}</b>`, editName: 'Change your name', fillBots: 'Fill with bots', settings: 'Table settings',
  react: 'Send a reaction', reactNames: ['Laughing', 'Wow', 'Applause', 'Grr', 'On fire'], menu: 'Settings', menuTitle: 'Look, sound and music',
  tryHi: 'Try the Desi Tadka look?', tryBn: 'Try the বাংলা look?', tryAny: 'New: Desi Tadka and বাংলা looks', tryIt: 'Show me', noThanks: 'No thanks',
  tourLookH: 'Change the look', tourLookP: 'Every game also comes in a Desi Tadka and a বাংলা look: new colours, story, music and words, same rules. Try one here.', inviteFrom: (n, g, c) => `${n} invited you to ${g} on Open Seat Games. Code: ${c}`,
  defaultName: n => `Player ${n}`, quickStart: 'Quick start', quickStartWhat: (g, b, l) => `${g} vs ${b} ${l.toLowerCase()} bot${s(b)}, in one tap`,
};

// Desi Tadka: the same English site with a Hinglish tadka, the way friends actually talk.
const DESI = {
  ...EN,
  brandSub: 'खेल अड्डा', playBots: 'Bots ke saath khelo', yourTurn: 'Tumhari baari', continueH: 'Jahan chhoda tha, wahin se', gameOver: 'Khel khatam',
  wins: n => `${n} jeet gaye!`, youWin: 'Tum jeet gaye!', rematch: 'Ek aur baazi', won: 'jeete', lost: 'haare', another: 'Wahi dost, naya khel', pick: 'Khel chuno', go: 'Chalo',
  shareResult: 'Result bhejo', copyResult: 'Result copy karo', scan: 'Scan karke judo',
  quick: 'Jhatpat (25 min se kam)', install: 'App install karo', iosInstall: 'Home screen par lagane ke liye Share dabao, phir “Add to Home Screen”.', timeWith: (t, n) => `${n} players ke saath lagbhag ${t}.`, levelQ: 'Bots kitna achha khelein?', lv: { easy: 'Aasaan', medium: 'Theek-thaak', hard: 'Mushkil' }, levelIs: l => `Bots ka level: ${l}.`, privateOpt: 'Private table: sirf invite link wale hi jud ya dekh sakte hain', privateTable: c => `Table ${c} private hai. Host se invite link maango; sirf code kaafi nahi.`, privateNote: 'Private table: invite link bhejo (WhatsApp, QR code ya Copy). Sirf code se koi nahi aa sakta.', stoppedH: 'Yeh game rokna pada', stoppedText: 'Game mein kuch gadbad ho gayi, isliye yahin rok diya. Maaf kijiye! Rematch shuru karo, ya wapas jaakar koi aur game chuno.', nameHidden: 'Yeh naam yahan dikhaya nahi ja sakta, isliye aap Player naam se khel rahe ho. Home page par naam badal sakte ho.', reportName: n => `${n} naam ki shikayat karo`, reported: 'Shukriya. Kai logon ki shikayat wale naam hum dekhne tak chhupa dete hain.', tooMany: 'Aapke connection se abhi bahut saare table ban gaye. Ek minute ruk kar phir koshish karein.', weeklyH: 'Hafte ka challenge', weeklyWhat: (game, left) => `Is hafte: ${game}. Sabko same patte, ek Hard bot ke khilaaf, aur aapka best score ginta hai. ${left} mein khatam.`, weeklyLeft: d => (d < 1 ? 'ek din se kam' : d === 1 ? '1 din' : `${d} din`), weeklyPlay: 'Is hafte ka challenge khelo', weeklyTop: 'Is hafte ke best', weeklyNone: 'Abhi koi score nahi. Pehle aap!', weeklyYours: s => `Aapka best: ${s}`, weeklyTag: 'Hafte ka challenge', weeklyRes: (s, rank, total, best) => `Hafte ka challenge: aapne ${s} kiya. Is hafte ${total} mein se #${rank} (aapka best: ${best}).`, weeklyOnline: 'Score aapke khelne wale naam ke saath dikhta hai.', dailyH: 'Aaj ki baazi', dailyWhat: g => `${g}, ek Hard bot ke khilaaf. Sabko same patte, har raat 12 baje (India time) nayi baazi.`, dailyPlay: 'Aaj ki baazi khelo', dailyTop: n => `Aaj ke best (${n})`, dailyTag: 'Aaj ki baazi', dailyRes: (s, rank, total, best) => `Aaj ki baazi: aapne ${s} kiya. Aaj ${total} mein se #${rank} (aapka best: ${best}).`, weeklyHow: { fogbound: 'Challenge ka score: jeet pe 100, aur subah se pehle bachi har chaal ka +1. Haar mein jitni chaalein tike utne point, aur aapka utara har maal +10.' }, challengeText: (who, game, p) => `${who} ne Open Seat Games par ${game} mein ${p} score kiya. Kya aap hara sakte ho?`, chBeat: p => `Challenge: ${p} se upar jao`, chWon: (p, mine) => `Aapne ${mine} kiya aur ${p} ka challenge jeet liya!`, chLost: (p, mine) => `Aapne ${mine} kiya. Challenge ${p} ka hai, phir se khelein?`, crewsH: 'Aapki mandli', crewNew: 'Naya table', crewBack: c => `${c} par wapas`, crewForget: n => `${n} wali mandli hatao`, crewWhen: (game, d) => `${game} · ${d === 0 ? 'aaj' : d === 1 ? 'kal' : `${d} din pehle`}`, crewHint: 'Jinke saath is device par khele. Table kholo, phir unhe invite bhejo.', confirmOpt: 'Har chaal bhejne se pehle mujhse poochho (is device par)', confirmQ: 'Yeh chaal bhejein?', sendMove: 'Bhejo', changeMove: 'Badlo', stopAsking: 'Mat poochho', quickQ: 'Jhatpat game', quickTag: 'Jhatpat game', quickWhat: { glasshouse: '8 pankhudi pe jeet, aur shuru mein sabko har saamaan ek-ek.', footlight: 'Kisi ki 16 fame hote hi mela khatam.', ironvale: 'Har daur mein kam rounds: 5, ya 4 players mein 4.', steamreach: 'Kam rounds: 5, ya 4 players mein 4.', floodward: '10 ki jagah 6 lehar, aur 6 gaon sookhe rakhne hain.', glimpse: '8 ki jagah 5 petiyan.' }, teamWon: 'Tumhari toli jeet gayi!', teamLost: 'Is baar toli haar gayi', teamText: (game, p, won) => `Hamari toli ne Open Seat Games pe ${game} mein ${p} points banaye${won ? ' aur jeet gayi' : ''}. Kya tumhari toli isse aage jaa sakti hai?`, timerQ: 'Har chaal ke liye time', tOff: 'Koi timer nahi', tSec: n => (n < 60 ? `${n} sec` : `${n / 60} min`), timerIs: t => `Har chaal: ${t}.`, yourClock: t => `Tumhari chaal · ${t} baaki`, waitingFor: n => (n === 1 ? "Bas ek player ka intezaar…" : `${n} players ka intezaar…`), pickedBy: n => `Chun liya: ${n}`, pickClock: t => `Chunne ke liye ${t} baaki`, notYourTurn: "Abhi tumhari baari nahi hai.", theirClock: (n, t) => `${n} ki chaal · ${t} baaki`, standIn: n => `${n} chale gaye, toh jab tak woh wapas nahi aate, ek bot unki chaal chal raha hai.`, botFor: n => `(${n} ke liye bot ne chaal chali)`, lastMove: 'Pichhli chaal', sideQ: 'Aapki side', sideAny: 'Kuch bhi', sides: { smuggler: 'Smuggler', patrol: 'Coast Guard' }, wants: s => `${s} banna hai`, serverDown: 'Game server abhi jawab nahi de raha. Hum koshish karte rahenge, aap isi page par rahiye.', busyH: 'Aaj full house hai', busyText: t => `Aaj bahut khel hue! ${t} ke baad wapas aana.`, busyWhy: 'Free game server ka aaj ka quota khatam ho gaya. Yeh har raat reset hota hai, aur tab tak aapke table bache rahenge.', newTable: 'Naya table kholo', tryCode: 'Doosra code try karo', botsH: g => `${g}: bots ke saath`, botsQ: 'Kitne bots?', botsOpt: (b, p) => `${b} bot · ${p} khiladi`, recommended: 'Sabse badhiya', aboutTime: t => `Ek khel lagbhag ${t}.`, play: 'Khelo', easy: 'Seekhna aasaan', groupLight: 'Jhatpat aur halka', groupDeep: 'Dimaag wali raatein',
  playingAs: n => `<b>${n}</b> ban ke khel rahe ho`, fillBots: 'Bots se bhar do', react: 'Reaction bhejo',
  h1: 'Board games with your yaar-dost, seedha browser mein.',
  hero: 'Table lagao, 4-letter code bhejo, aur sab apne phone ya computer se khelo. Na account, na download. Bas chai lao.',
  nameLabel: 'Table pe aapka naam', codeLabel: 'Dost ne code bheja?', join: 'Join karo', start: 'Table lagao', howto: 'Kaise khelein',
  howMany: 'Kitne khiladi?', any: 'Koi bhi', games: 'Khel', gamesFor: (n, p) => `${p} khiladiyon ke liye ${n} khel`,
  waiting: 'Khiladiyon ka intezaar', levels: ['Aasaan', 'Theek-thaak', 'Mushkil'],
  askH: 'Aapko kya bulayein?', askP: 'Table pe sab yahi naam dekhenge.', cont: 'Chalo', cancel: 'Rehne do',
  allGames: 'Saare khel', share: 'Invite bhejo', copy: 'Invite link copy karo', watching: 'Tum yeh game dekh rahe ho.',
  suggested: 'Salah: achhi chaalein', play: 'Khelo', tableCode: 'Table code', startGame: 'Khel shuru!', addBot: 'Bot bulao',
  seatedWait: 'Tum baith gaye. Host ke shuru karne ka intezaar.', leave: 'Seat chhodo', sit: 'Baitho', openSeat: 'Khaali seat',
  closeTable: 'Table band karo', closeYes: 'Haan, band karo', keepOpen: 'Nahi, chalne do', back: 'Khel ki list pe chalo',
  copied: 'Invite link copy ho gaya.', addName: 'Pehle apna naam likho.', tour: 'Ghoomo', reconnecting: 'Phir se jod rahe hain…',
  defaultName: n => `Khiladi ${n}`, quickStart: 'Jhatpat shuru', quickStartWhat: (g, b, l) => `${g}, ${b} bot ke saath (${l}), bas ek tap`,
};

// বাংলা: the whole site in Bengali (চলিত). Game names are the Bangla look's names where a game has one.
const BN = {
  ...EN,
  brandSub: 'খেলার আড্ডা',
  lookBtn: 'রূপ', lookTitle: 'সাইটের রূপ: রং, ভাষা আর গান', lookHead: 'পুরো সাইটের রূপ বেছে নাও',
  lookNote: 'তুমি যে টেবিল খুলবে তা এই রূপেই খুলবে। খেলার রূপ লবিতে হোস্ট ঠিক করেন।',
  lookClassic: 'ক্লাসিক', lookClassicSub: 'মূল খেলা, ইংরেজিতে', lookDesiSub: 'ভারতের গল্প, রং আর গান',
  h1: 'বন্ধুদের সঙ্গে বোর্ড গেম, সোজা ব্রাউজারে, একদম বিনা পয়সায়।',
  hero: 'একটা টেবিল খোলো, চার অক্ষরের কোডটা পাঠাও, আর সবাই যে যার ফোন বা কম্পিউটার থেকে খেলো। অ্যাকাউন্ট লাগে না, কিছু নামাতেও হয় না।',
  nameLabel: 'টেবিলে তোমার নাম', namePh: 'যেমন, মৌ', codeLabel: 'বন্ধু কোড পাঠিয়েছে?', codePh: 'কোড', codeAria: 'টেবিলের কোড',
  join: 'যোগ দাও', codeBad: 'টেবিলের কোড চার অক্ষরের হয়।', createFail: 'টেবিল খোলা গেল না। নেট-সংযোগ দেখে আবার চেষ্টা করো।',
  howMany: 'কজন খেলবে?', any: 'যতজন', games: 'খেলা', gamesFor: (n, p) => `${p} জনের ${n}টি খেলা`,
  waiting: 'খেলোয়াড়ের অপেক্ষায়', players: (a, b) => `${a}–${b} জন`, levels: ['সহজ', 'মাঝারি', 'কঠিন'],
  start: 'টেবিল খোলো', howto: 'কীভাবে খেলবে',
  someone: 'কেউ একজন', seatedOf: (n, m) => `${m} জনের মধ্যে ${n} জন বসেছে`, hintsOn: 'চালের পরামর্শ চালু',
  askH: 'তোমাকে কী নামে ডাকব?', askP: 'টেবিলে সবাই এই নামটাই দেখবে।', cont: 'এগোও', cancel: 'থাক',
  share: 'নিমন্ত্রণ পাঠাও', copy: 'নিমন্ত্রণের লিংক কপি করো', allGames: 'সব খেলা', joining: c => `${c} টেবিলে ঢুকছি…`,
  noTable: c => `${c} কোডে কোনো টেবিল নেই।`, typo: 'হয়তো টেবিলটা বন্ধ হয়ে গেছে, নয়তো কোডে বানান ভুল।', back: 'খেলার তালিকায় ফেরো',
  closed: c => `${c} টেবিলটা বন্ধ হয়ে গেল।`, offline: 'নেট-সংযোগ নেই। আবার জোড়া লাগাচ্ছি…', reconnecting: 'আবার জোড়া লাগাচ্ছি…',
  watching: 'তুমি খেলাটা দেখছ।', suggested: 'চালের পরামর্শ', play: 'এটাই খেলো',
  tableCode: 'টেবিলের কোড', friends: 'বন্ধুরা এই সাইটে এসে কোডটা দিলেই হবে, নয়তো নিমন্ত্রণের লিংকটা পাঠাও।',
  playersN: (n, m) => `খেলোয়াড় · ${n}/${m}`, nWatching: n => `${n} জন দেখছে`,
  startGame: 'খেলা শুরু করো', addBot: 'বট যোগ করো', needMore: (min, bots) => `অন্তত ${min} জন খেলোয়াড় লাগবে। কোডটা বন্ধুকে পাঠাও${bots ? ', নয়তো একটা বট যোগ করো' : ''}।`,
  nSeated: n => `${n} জন বসে গেছে। সবাই এলে শুরু করো।`,
  listed: 'খোলা টেবিলের তালিকায় এই টেবিলটা দেখাও', hintsOpt: 'চালের পরামর্শ: প্রত্যেকের দানে সেরা 3টা চাল দেখাও',
  closeAsk: c => `${c} টেবিলটা বন্ধ করবে? যারা আছে সবাই খেলার তালিকায় ফিরে যাবে।`, closeYes: 'হ্যাঁ, বন্ধ করো', keepOpen: 'না, থাক', closeTable: 'টেবিল বন্ধ করো',
  seatedWait: 'তুমি বসে গেছ। হোস্ট শুরু করার অপেক্ষা।', hintsAre: on => `এই টেবিলে চালের পরামর্শ ${on ? 'চালু' : 'বন্ধ'}।`,
  lookIs: (label, name) => `রূপ: ${label} (${name})।`, leave: 'আসন ছাড়ো', yourName: 'তোমার নাম', sit: 'আসনে বসো', full: 'টেবিল ভর্তি। খেলা শুরু হলে দেখতে পারবে।',
  addName: 'আগে তোমার নামটা লেখো।', openSeat: 'খালি আসন', you: 'তুমি', host: 'হোস্ট', bot: 'বট', remove: 'সরাও', online: 'অনলাইন', offlineT: 'অফলাইন',
  look: 'রূপ', classic: 'ক্লাসিক', lookSame: (what, name) => `নিয়ম একই, শুধু গল্প, রং আর গান অন্য: ${name}।`, lookOffer: labels => `${labels} বাছলে একই খেলা অন্য গল্পে, অন্য রঙে, অন্য গানে।`,
  or: ' বা ', soundOn: 'শব্দ চালু', muted: 'শব্দ বন্ধ', sfx: 'খেলার শব্দ', music: 'গান', volume: 'আওয়াজ', soundTitle: 'শব্দ আর গানের সেটিং',
  tour: 'ঘুরে দেখো', tourAria: 'সাইটটা ঘুরে দেখো', howAria: 'এই খেলা কীভাবে খেলবে', copied: 'নিমন্ত্রণের লিংক কপি হয়েছে।', inviteIs: l => `নিমন্ত্রণের লিংক: ${l}`,
  joinMy: g => `আমার ${g} টেবিলে এসো`, joinMyText: (g, c) => `Open Seat Games-এ আমার ${g} টেবিলে এসো। কোড: ${c}`, aGame: 'খেলা',
  docHome: 'Open Seat Games: বন্ধুদের সঙ্গে অনলাইন বোর্ড গেম', docTable: c => `টেবিল ${c} · Open Seat Games`,
  playBots: 'বটের সঙ্গে খেলো', loadFail: 'খেলার বোর্ডটা আনা গেল না।', retry: 'আবার চেষ্টা করো', yourTurn: 'তোমার দান',
  continueH: 'যেখানে ছেড়েছিলে', status: { lobby: 'লবিতে', playing: 'খেলা চলছে', over: 'খেলা শেষ' },
  gameOver: 'খেলা শেষ', wins: n => `${n} জিতেছে!`, youWin: 'তুমি জিতেছ!', tie: names => `সমান সমান: ${names}`, pts: p => `${p} পয়েন্ট`, won: 'জিতেছে', lost: 'হেরেছে',
  rematch: 'আরেকবার হোক', another: 'একই বন্ধুরা, অন্য খেলা', pick: 'খেলা বাছো', go: 'চলো', shareResult: 'ফল জানাও', copyResult: 'ফলটা কপি করো',
  resultText: (who, game, p) => `Open Seat Games-এ ${game} খেলায় ${p} পয়েন্ট নিয়ে জিতেছে ${who}!`, resultCopied: 'ফলটা কপি হয়েছে।',
  whatsapp: 'হোয়াটসঅ্যাপ',
  quick: 'ঝটপট (২৫ মিনিটের কম)', install: 'অ্যাপটা ইনস্টল করো', iosInstall: 'হোম স্ক্রিনে রাখতে Share ছোঁও, তারপর “Add to Home Screen”।', timeWith: (t, n) => `${n} জনে খেললে মোটামুটি ${t}।`, levelQ: 'বট কতটা ভালো খেলবে?', lv: { easy: 'সহজ', medium: 'মাঝারি', hard: 'কঠিন' }, levelIs: l => `বটদের মান: ${l}।`, privateOpt: 'ব্যক্তিগত টেবিল: শুধু আমন্ত্রণ-লিংক যাদের আছে তারাই যোগ দিতে বা দেখতে পারবে', privateTable: c => `${c} টেবিলটা ব্যক্তিগত। হোস্টের কাছ থেকে আমন্ত্রণ-লিংক চাও; শুধু কোডে হবে না।`, privateNote: 'ব্যক্তিগত টেবিল: আমন্ত্রণ-লিংক পাঠাও (WhatsApp, QR কোড বা কপি)। শুধু কোড দিয়ে কেউ ঢুকতে পারবে না।', stoppedH: 'খেলাটা থামাতে হলো', stoppedText: 'খেলায় একটা গোলমাল হয়েছে, তাই এখানেই থামল। দুঃখিত! আবার খেলো, নয়তো ফিরে গিয়ে অন্য খেলা বেছে নাও।', nameHidden: 'এই নামটা এখানে দেখানো যায় না, তাই তুমি Player নামে খেলছ। হোম পেজে নাম বদলাতে পারো।', reportName: n => `${n} নামটা নিয়ে অভিযোগ করো`, reported: 'ধন্যবাদ। কয়েকজন অভিযোগ করলে নামটা আমরা দেখে নেওয়া পর্যন্ত লুকিয়ে রাখা হয়।', tooMany: 'তোমার সংযোগ থেকে এইমাত্র অনেক টেবিল খোলা হয়েছে। এক মিনিট অপেক্ষা করে আবার চেষ্টা করো।', weeklyH: 'সাপ্তাহিক চ্যালেঞ্জ', weeklyWhat: (game, left) => `এই সপ্তাহে: ${game}। সবাই একই তাস পায়, একটা কঠিন বটের বিরুদ্ধে, আর তোমার সেরা স্কোরটাই ধরা হয়। শেষ হবে ${left} পরে।`, weeklyLeft: d => (d < 1 ? 'এক দিনের কম' : `${d} দিন`), weeklyPlay: 'এই সপ্তাহের চ্যালেঞ্জ খেলো', weeklyTop: 'এই সপ্তাহের সেরা', weeklyNone: 'এখনও কোনো স্কোর নেই। তুমিই প্রথম হও!', weeklyYours: s => `তোমার সেরা: ${s}`, weeklyTag: 'সাপ্তাহিক চ্যালেঞ্জ', weeklyRes: (s, rank, total, best) => `সাপ্তাহিক চ্যালেঞ্জ: তুমি পেলে ${s}। এই সপ্তাহে ${total} জনের মধ্যে #${rank} (তোমার সেরা: ${best})।`, weeklyOnline: 'স্কোরের পাশে তোমার খেলার নামটা দেখা যায়।', dailyH: 'আজকের খেলা', dailyWhat: g => `${g}, একটা কঠিন বটের বিরুদ্ধে। সবাই একই তাস পায়, প্রতি রাত ১২টায় (ভারতের সময়) নতুন খেলা।`, dailyPlay: 'আজকের খেলা খেলো', dailyTop: n => `আজকের সেরা (${n})`, dailyTag: 'আজকের খেলা', dailyRes: (s, rank, total, best) => `আজকের খেলা: তুমি পেলে ${s}। আজ ${total} জনের মধ্যে #${rank} (তোমার সেরা: ${best})।`, weeklyHow: { fogbound: 'চ্যালেঞ্জের স্কোর: জিতলে ১০০, আর ভোরের আগে যত দান বাকি ছিল তার প্রতিটায় ১ করে বেশি। হারলে যত দান টিকে ছিলে তত পয়েন্ট, আর তোমার নামানো প্রতিটা মালে ১০।' }, challengeText: (who, game, p) => `${who} Open Seat Games-এ ${game}-এ ${p} পেয়েছে। তুমি কি হারাতে পারবে?`, chBeat: p => `চ্যালেঞ্জ: ${p}-এর বেশি`, chWon: (p, mine) => `তুমি ${mine} পেয়ে ${p}-এর চ্যালেঞ্জ জিতে গেছ!`, chLost: (p, mine) => `তুমি পেলে ${mine}। চ্যালেঞ্জ ${p}-এর: আবার খেলবে?`, crewsH: 'তোমার দলবল', crewNew: 'নতুন টেবিল', crewBack: c => `${c}-এ ফেরো`, crewForget: n => `${n}-দের দলটা মুছে দাও`, crewWhen: (game, d) => `${game} · ${d === 0 ? 'আজ' : d === 1 ? 'গতকাল' : `${d} দিন আগে`}`, crewHint: 'এই ডিভাইসে যাদের সঙ্গে খেলেছ। টেবিল খোলো, তারপর তাদের আমন্ত্রণ পাঠাও।', confirmOpt: 'প্রতিটা দান পাঠানোর আগে আমাকে জিজ্ঞেস করো (এই ডিভাইসে)', confirmQ: 'এই দানটা পাঠাবে?', sendMove: 'পাঠাও', changeMove: 'বদলাও', stopAsking: 'আর জিজ্ঞেস কোরো না', quickQ: 'ঝটপট খেলা', quickTag: 'ঝটপট খেলা', quickWhat: { glasshouse: '8 পাপড়িতে জিত, আর শুরুতেই সবাই প্রতিটা রসদ একটা করে পায়।', footlight: 'কারও খ্যাতি ১৬ ছুঁলেই উৎসব শেষ।', ironvale: 'প্রতি যুগে কম দফা: ৫টা, ৪ জনে খেললে ৪টা।', steamreach: 'কম দফা: ৫টা, ৪ জনে খেললে ৪টা।', floodward: '10-এর বদলে 6টা জোয়ার, আর 6টা গ্রাম শুকনো রাখতে হবে।', glimpse: '8টার বদলে 5টা তোরঙ্গ।' }, teamWon: 'তোমাদের দল জিতে গেল!', teamLost: 'এবার দল হেরে গেল', teamText: (game, p, won) => `আমাদের দল Open Seat Games-এ ${game}-এ ${p} পয়েন্ট পেয়েছে${won ? ', জিতেও গেছে' : ''}। তোমাদের দল পারবে এর বেশি?`, timerQ: 'প্রতি দানের সময়', tOff: 'টাইমার নেই', tSec: n => (n < 60 ? `${n} সেকেন্ড` : `${n / 60} মিনিট`), timerIs: t => `প্রতি দান: ${t}।`, yourClock: t => `তোমার দান · আর ${t}`, waitingFor: n => (n === 1 ? "আর একজনের অপেক্ষা…" : `আর ${n} জনের অপেক্ষা…`), pickedBy: n => `বেছে ফেলেছে: ${n}`, pickClock: t => `বাছতে আর ${t}`, notYourTurn: "এখন তোমার দান নয়।", theirClock: (n, t) => `${n}-এর দান · আর ${t}`, standIn: n => `${n} বেরিয়ে গেছে, তাই ফিরে না আসা পর্যন্ত একটা বট তার হয়ে খেলছে।`, botFor: n => `(${n}-এর হয়ে বট দান দিল)`, lastMove: 'শেষ দান', sideQ: 'তোমার দল', sideAny: 'যা খুশি', sides: { smuggler: 'চোরাকারবারি', patrol: 'বনরক্ষী' }, wants: s => `${s} হতে চায়`, serverDown: 'খেলার সার্ভার এই মুহূর্তে সাড়া দিচ্ছে না। আমরা চেষ্টা চালিয়ে যাচ্ছি, এই পাতাতেই থাকো।', busyH: 'আজ খুব ভিড়', busyText: t => `আজ প্রচুর খেলা হয়েছে! ${t}-এর পরে আবার এসো।`, busyWhy: 'বিনা খরচের গেম সার্ভারের আজকের বরাদ্দ ফুরিয়ে গেছে। রোজ রাতে আবার নতুন করে শুরু হয়, আর ততক্ষণ তোমার টেবিলগুলো রাখা থাকবে।', newTable: 'নতুন টেবিল খোলো', tryCode: 'অন্য কোড দিয়ে দেখো', noServer: 'খেলাগুলো একটু বিরতিতে আছে। কয়েক মিনিট পরে আবার চেষ্টা করো।', botsH: g => `${g}: বটের সঙ্গে`, botsQ: 'কটা বট?', botsOpt: (b, p) => `${b}টা বট · ${p} জন`, recommended: 'সেরা', aboutTime: t => `এক দান মোটামুটি ${t}।`, play: 'খেলো', easy: 'সহজ নিয়ম', groupLight: 'ঝটপট আর হালকা', groupDeep: 'জমাটি বুদ্ধির খেলা',
  playingAs: n => `খেলছ <b>${n}</b> নামে`, editName: 'নাম বদলাও', fillBots: 'বাকি আসনে বট বসাও', settings: 'টেবিলের সেটিংস',
  react: 'একটা প্রতিক্রিয়া পাঠাও', reactNames: ['হাসি', 'দারুণ', 'হাততালি', 'রাগ', 'আগুন'], menu: 'সেটিংস', menuTitle: 'রূপ, শব্দ আর গান',
  tourLookH: 'রূপ বদলাও', tourLookP: 'প্রতিটা খেলার দেসি তড়কা আর বাংলা রূপও আছে: নতুন রং, গল্প, গান আর ভাষা, নিয়ম একই। এখান থেকে বেছে নাও।', scan: 'স্ক্যান করে যোগ দাও', inviteFrom: (n, g, c) => `${n} তোমাকে Open Seat Games-এ ${g} খেলতে ডেকেছে। কোড: ${c}`,
  defaultName: n => `খেলোয়াড় ${n}`, quickStart: 'এক ছোঁয়ায় শুরু', quickStartWhat: (g, b, l) => `${g}, ${b}টা ${l} বটের সঙ্গে, এক ছোঁয়াতেই`,
};

// Hopnight's quick game: 5 hours instead of 8
EN.quickWhat.hopnight = 'The fair runs 5 hours instead of 8.'; DESI.quickWhat.hopnight = 'Mela 8 ki jagah 5 ghante.'; BN.quickWhat.hopnight = '8 ঘণ্টার বদলে 5 ঘণ্টার রাত।';
const WORDS = { '': EN, desi: DESI, bangla: BN };
/** The app's words for a look (Bangla falls back to English when this player asked for English). */
export const wordsFor = look => (look === 'bangla' && englishText() ? EN : WORDS[look] || EN);

/* ---------- the header picker ---------- */
export const SWATCH = { '': ['#3B47B8', '#EDEFF4'], desi: ['#B0124F', '#F59F00'], bangla: ['#B3261E', '#FBF6EE'] };
/**
 * Put the look picker in the header (before the Tour button). onPick(look) runs when the player picks one;
 * current() says which look is on screen; onText() runs when the Bangla-in-English box changes.
 */
const seen = k => { try { return !!localStorage.getItem(k); } catch { return true; } };
const mark = k => { try { localStorage.setItem(k, '1'); } catch { /* private mode */ } };
/** Which look to suggest to a first-time visitor, from their browser language or time zone (null: none). */
function lookToSuggest() {
  if (siteLook() || seen('osg.lookHint') || seen('osg.lookSeen')) return null;
  const langs = (navigator.languages || [navigator.language || '']).map(l => String(l).toLowerCase());
  if (langs.some(l => l.startsWith('bn'))) return 'bangla';
  if (langs.some(l => l.startsWith('hi'))) return 'desi';
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* old browser */ }
  return /^Asia\/(Kolkata|Calcutta|Dhaka)$/.test(tz) ? 'any' : null;
}
const narrow = () => matchMedia('(max-width: 560px)').matches;

/** The header look button and its menu. extra(): more controls for the menu on phones (sound and music), where the header has room for one button. */
export function mountLookPicker({ onPick, current, onText, extra }) {
  const top = document.querySelector('.pf-top-in'); if (!top || document.getElementById('pf-look')) return null;
  const wrap = document.createElement('span'); wrap.className = 'pf-soundwrap pf-lookwrap';
  wrap.innerHTML = `<button class="pf-btn pf-iconbtn pf-lookbtn" id="pf-look" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="pf-lookpop"></button>
    <div class="pf-soundpop pf-lookpop" id="pf-lookpop" role="dialog" hidden></div>`;
  const before = document.getElementById('pf-tour') || top.querySelector('.pf-soundwrap');
  if (before) top.insertBefore(wrap, before); else top.appendChild(wrap);
  const btn = wrap.querySelector('#pf-look'), pop = wrap.querySelector('#pf-lookpop');
  if (!seen('osg.lookSeen')) btn.classList.add('pf-pulse'); // a soft one-time glow until the menu is first opened
  const draw = () => {
    const look = current(), W = wordsFor(look);
    btn.innerHTML = `<i class="pf-swatch" style="--a:${SWATCH[look][0]};--b:${SWATCH[look][1]}"></i><span class="pf-sndtxt">${look === 'desi' ? 'Desi' : look === 'bangla' ? 'বাংলা' : W.lookBtn}</span>`;
    const menu = extra && narrow(); wrap.classList.toggle('menu', !!menu);
    btn.title = menu ? W.menuTitle : W.lookTitle; btn.setAttribute('aria-label', menu ? W.menuTitle : W.lookTitle);
    pop.setAttribute('aria-label', W.lookHead);
    const opt = (k, name, sub) => `<button type="button" class="pf-lookopt" data-look="${k}" aria-pressed="${look === k}">
      <i class="pf-swatch" style="--a:${SWATCH[k][0]};--b:${SWATCH[k][1]}"></i><span><b>${name}</b><small>${sub}</small></span></button>`;
    pop.innerHTML = `<p class="pf-lookhead">${W.lookHead}</p>
      ${opt('', W.lookClassic, W.lookClassicSub)}${opt('desi', 'Desi Tadka <span lang="hi">देसी तड़का</span>', W.lookDesiSub)}${opt('bangla', '<span lang="bn">বাংলা</span> (Bangla)', W.lookBanglaSub)}
      ${look === 'bangla' ? `<label class="pf-check"><input type="checkbox" data-looktext ${englishText() ? 'checked' : ''}> Show the text in English</label>` : ''}
      <p class="pf-note">${W.lookNote}</p>${menu ? `<div class="pf-menusound">${extra()}</div>` : ''}`;
  };
  const close = () => { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  const open = () => { ensureIndicFonts(); draw(); pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); const p = pop.querySelector('[aria-pressed="true"]'); if (p) p.focus(); };
  btn.addEventListener('click', () => { ensureIndicFonts(); mark('osg.lookSeen'); btn.classList.remove('pf-pulse'); hideHint(); if (!pop.hidden) { close(); return; } draw(); pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); const p = pop.querySelector('[aria-pressed="true"]'); if (p) p.focus(); });
  pop.addEventListener('click', e => { const b = e.target.closest('[data-look]'); if (!b) return; close(); onPick(b.dataset.look); draw(); btn.focus(); });
  pop.addEventListener('change', e => {
    if (!e.target.matches('[data-looktext]')) return;
    try { localStorage.setItem('osg.lookText', e.target.checked ? 'en' : ''); } catch {}
    if (onText) onText(); draw();
  });
  document.addEventListener('pointerdown', e => { if (!pop.hidden && !wrap.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { close(); btn.focus(); } });
  // A first-time visitor whose browser speaks Bengali or Hindi (or is set to Indian time) gets one gentle suggestion.
  let hint = null;
  function hideHint() { if (hint) { hint.remove(); hint = null; mark('osg.lookHint'); } }
  const want = lookToSuggest();
  if (want) setTimeout(() => {
    if (current() || seen('osg.lookHint')) return;
    const W = wordsFor('');
    hint = document.createElement('div'); hint.className = 'pf-lookhint'; hint.setAttribute('role', 'status');
    hint.innerHTML = `<span>${want === 'bangla' ? W.tryBn : want === 'desi' ? W.tryHi : W.tryAny}</span><span class="pf-row"><button type="button" class="pf-btn primary" data-h="try">${W.tryIt}</button><button type="button" class="pf-btn" data-h="no">${W.noThanks}</button></span>`;
    wrap.appendChild(hint);
    hint.addEventListener('click', e => {
      const b = e.target.closest('[data-h]'); if (!b) return;
      if (b.dataset.h === 'no') { hideHint(); return; }
      hideHint(); mark('osg.lookSeen'); btn.classList.remove('pf-pulse');
      if (want === 'any') open(); else { onPick(want); draw(); }
    });
  }, 1500);
  draw();
  return { draw, open };
}
