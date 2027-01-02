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

const THEME = { '': '#0E4A38', desi: '#8E0F45', bangla: '#97201A' };
const THEME_DARK = { '': '#0C3226', desi: '#5E0A2E', bangla: '#631511' };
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
  howtoFail: "Couldn't load How to play. Check your connection.", tourFail: "Couldn't load the tour. Check your connection.",
  brandSub: '',
  lookBtn: 'Look', lookTitle: 'Site look: colours, words and music', lookHead: 'Pick a look for the whole site',
  lookNote: 'Tables you start use this look. In a game, the host picks the look in the lobby.',
  lookClassic: 'Classic', lookClassicSub: 'Every game in its English setting',
  lookDesiSub: 'Indian stories, colours and music', lookBanglaSub: 'বাংলায় পুরো সাইট আর খেলা',
  h1: 'Free online board games with friends, right in your browser.',
  hero: 'Start a table, send the 4-letter code, and everyone plays from their own phone or computer. No accounts, no downloads.',
  nameLabel: 'Your name at the table', namePh: 'e.g. Priya', codeLabel: 'Got a code from a friend?', codePh: 'CODE', codeAria: 'Table code',
  join: 'Join', codeBad: 'Table codes are 4 letters.', createFail: "Couldn't start a table. Check your connection and try again.",
  howMany: 'How many players?', any: 'Any', games: 'Games', gamesFor: (n, p) => `${n} game${s(n)} for ${p} players`,
  waiting: 'Waiting for players', players: (a, b) => `${a}–${b} players`, levels: ['Gateway', 'Midweight', 'Heavyweight'], levelTips: ['Gateway: quick to learn, good for new players', 'Midweight: some planning, a few more rules', 'Heavyweight: long plans, for people who love thinking'],
  start: 'Start a table', howto: 'How to play', board: 'The board, partway through a game', boardBig: 'See the board bigger',
  someone: 'Someone', seatedOf: (n, m) => `${n}/${m} seated`, hintsOn: 'suggested moves on',
  askH: 'What should we call you?', askP: 'This is the name other players see at the table.', cont: 'Continue', cancel: 'Cancel', whoQ: 'Who can join?', who: { private: 'Private', public: 'Public' }, whoSub: { private: 'Only people with your code or link.', public: 'Anyone can find this table and take a seat.' }, linkOnly: 'Invite link only: the code alone won’t work', hintsT: 'Suggested moves', hintsSub: 'Everyone sees 3 good moves on their turn.', moreOpts: 'More options', linkOnlyH: 'Invite link only',
  helpQ: 'Help while you play', help: { off: 'Off', moves: 'Suggested moves', coach: 'Coach' }, helpSub: { off: 'You’re on your own.', moves: 'See 3 good moves on your turn.', coach: 'Learn step by step, with good moves to try.' },
  share: 'Share invite', copy: 'Copy invite link', allGames: 'All games', joining: c => `Joining table ${c}…`,
  noTable: c => `There's no table with the code ${c}.`, typo: 'It may have been closed, or the code has a typo.', back: 'Back to games',
  closed: c => `Table ${c} was closed.`, offline: "You're offline. Reconnecting…", reconnecting: 'Reconnecting…',
  watching: "You're watching this game.", suggested: 'Suggested moves', play: 'Play',
  tableCode: 'Table code', friends: 'Friends open this site and enter the code, or use your invite link.',
  playersN: (n, m) => `Players · ${n}/${m}`, nWatching: n => `${n} watching`,
  startGame: 'Start the game', addBot: 'Add a bot', needMore: (min, bots) => `You need at least ${min} players. Send the code to a friend${bots ? ' or add a bot' : ''}.`,
  nSeated: n => `${n} players seated. Start when everyone's here.`,
  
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
  whatsapp: 'WhatsApp', sendLink: 'Send the link', sendDare: 'Challenge a friend', scan: 'Scan to join',
  quick: 'Quick (under 25 min)', install: 'Install the app', iosInstall: 'To add it to your home screen, tap Share, then “Add to Home Screen”.', timeWith: (t, n) => `With ${n} players, a game takes about ${t}.`, levelQ: 'How well should the bots play?', lv: { first: 'Newcomer', easy: 'Casual', medium: 'Gamer', hard: 'Alpha Gamer' }, levelIs: l => `Bots play at ${l} level.`, privateTable: c => `Table ${c} is private. Ask the host for the invite link; the code alone isn't enough.`, privateNote: "Private table: send the invite link (WhatsApp, QR code or Copy). The code alone won't let anyone in.", stoppedH: 'This game had to stop', stoppedText: 'Something went wrong in the game, so it stopped here. Sorry! Start a rematch, or go back and pick another game.', nameHidden: "That name can't be shown here, so you're playing as Player. You can change it on the home page.", reportName: n => `Report the name ${n}`, reported: 'Thanks. Names reported by several players are hidden until we check them.', tooMany: 'Too many tables from your connection just now. Please wait a minute and try again.', weeklyH: 'Weekly challenge', weeklyWhat: (game, left) => `This week: ${game}. Everyone gets the same deal against one Alpha Gamer bot, and your best score counts. Ends in ${left}.`, weeklyLeft: d => (d < 1 ? 'less than a day' : d === 1 ? '1 day' : `${d} days`), weeklyPlay: 'Play this week’s challenge', weeklyTop: 'Best this week', weeklyNone: 'No scores yet. Be the first!', weeklyYours: s => `Your best: ${s}`, weeklyTag: 'Weekly challenge', weeklyRes: (s, rank, total, best) => `Weekly challenge: you scored ${s}. You're #${rank} of ${total} this week (your best: ${best}).`, weeklyOnline: 'Scores are shown with the name you play under.', dailyH: 'Today’s deal', dailyWhat: g => `${g} vs one Alpha Gamer bot. The same deal for everyone, new each day at midnight (India time).`, dailyPlay: 'Play today’s deal', dailyTop: n => `Best today (${n})`, dailyTag: 'Today’s deal', dailyRes: (s, rank, total, best) => `Today’s deal: you scored ${s}. You’re #${rank} of ${total} today (your best: ${best}).`, weeklyHow: { fogbound: 'Challenge score: a win is 100, plus 1 for each move left before dawn. A loss scores 1 for each move you lasted, plus 10 for each cargo you landed.' }, challengeText: (who, game, p) => `${who} scored ${p} in ${game} on Open Seat Games. Can you beat it?`, chBeat: p => `Challenge: beat ${p}`, chWon: (p, mine) => `You scored ${mine} and beat the challenge of ${p}!`, chLost: (p, mine) => `You scored ${mine}. The challenge is ${p}: play again?`, crewsH: 'Your crews', crewNew: 'New table', crewBack: c => `Back to ${c}`, crewForget: n => `Forget the crew with ${n}`, crewWhen: (game, d) => `${game} · ${d === 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`}`, crewHint: 'People you played with on this device. Start a table, then send them the invite.', confirmOpt: 'Ask me to confirm each move before it is sent (on this device)', confirmQ: 'Send this move?', sendMove: 'Send', changeMove: 'Change', stopAsking: 'Stop asking', quickQ: 'Quick game', quickTag: 'Quick game', quickWhat: { glasshouse: 'First to 8 bloom, and everyone starts with one of each element.', footlight: 'The festival ends when someone reaches 16 fame.', ironvale: 'Fewer rounds in each age: 5, or 4 with 4 players.', steamreach: 'Fewer rounds: 5, or 4 with 4 players.', floodward: '6 tides instead of 10, and the crew must keep 6 villages dry.', glimpse: '5 trunks instead of 8.' }, teamWon: 'Your team won!', teamLost: 'Your team lost this time', teamText: (game, p, won) => `Our team ${won ? 'won' : 'played'} ${game} with ${p} points on Open Seat Games. Can your team do better?`, timerQ: 'Time for each move', tOff: 'No timer', tSec: n => (n < 60 ? `${n} sec` : `${n / 60} min`), timerIs: t => `Each move: ${t}.`, yourClock: t => `Your move · ${t} left`, waitingFor: n => (n === 1 ? "Waiting for 1 player…" : `Waiting for ${n} players…`), pickedBy: n => `Picked: ${n}`, pickClock: t => `${t} left to pick`, notYourTurn: "It isn't your turn.", theirClock: (n, t) => `${n}'s move · ${t} left`, standIn: n => `${n} dropped out, so a bot is playing their moves until they're back.`, botFor: n => `(a bot moved for ${n})`, lastMove: 'Last move', sideQ: 'Your side', sideAny: 'Random', sides: { smuggler: 'Smuggler', patrol: 'Harbour patrol' }, wants: s => `wants ${s}`, serverDown: "The game server isn't answering right now. We'll keep trying, so you can stay on this page.", busyH: 'Busy today', busyText: t => `Lots of games today! Back after ${t}.`, busyWhy: "The free game server has used up today's allowance. It resets every night, and your tables are kept until then.", newTable: 'Start a new table', tryCode: 'Try another code', noServer: 'The games are taking a short break. Please try again in a few minutes.', botsH: g => `Play ${g} vs bots`, botsQ: 'How many bots?', botsOpt: (b, p) => `${b} bot${s(b)} · ${p} players`, recommended: 'Recommended', aboutTime: t => `A game takes about ${t}.`, play: 'Play', easy: 'Gateway games', groupPopular: 'Popular board games', groupLight: 'Quick & light', groupDeep: 'Strategy nights',
  playingAs: n => `Playing as <b>${n}</b>`, editName: 'Change your name', fillBots: 'Fill with bots', 
  goOn: 'Continue', undo: 'Take back', happened: 'What happened', moreMoves: 'More', undone: 'Move taken back.', undoneBy: n => `${n} took back a move.`, undoNo: "That move can't be taken back any more.",
  sheet: 'Where the points came from', total: 'Total', team: 'Team',
  reportBtn: 'Report a problem', reportH: 'What went wrong?', reportP: 'Your note goes to the maker of the site with a copy of this game: the board, the hands and the last moves. Player names are left out, so please don’t write any.',
  reportPh: 'For example: I built a road but got no point for it', reportSend: 'Send', reportOk: 'Thank you! Your report is in.', reportMax: 'You have already sent three reports from this game. Thank you!', reportFail: 'Your report couldn’t be sent. Please try again.',
  react: 'Send a reaction', reactNames: ['Laughing', 'Wow', 'Applause', 'Grr', 'On fire'], menu: 'Settings', menuTitle: 'Look, sound and music',
  tryHi: 'Try the Desi Tadka look?', tryBn: 'Try the বাংলা look?', tryAny: 'New: Desi Tadka and বাংলা looks', tryIt: 'Show me', noThanks: 'No thanks',
  tourLookH: 'Change the look', tourLookP: 'Every game also comes in a Desi Tadka and a বাংলা look: new colours, story, music and words, same rules. Try one here.', inviteFrom: (n, g, c) => `${n} invited you to ${g} on Open Seat Games. Code: ${c}`,
  defaultName: n => `Player ${n}`, quickStart: 'Quick start', quickStartWhat: (g, b, l) => `${g} vs ${b} ${l.toLowerCase()} bot${s(b)}, in one tap`,
};

// Desi Tadka: the same English site with a Hinglish tadka, the way friends actually talk.
const DESI = {
  ...EN,
  soundOn: 'Awaaz on', howtoFail: 'Khelne ka tareeka load nahi hua. Net check karo.', tourFail: 'Tour load nahi hua. Net check karo.',
  foot: { about: 'Open Seat Games pe dosto ke saath online board games khelo, bilkul free: kuch hamare apne, kuch jaane-pehchaane. Table banao, 4 letter ka code bhejo, aur sab apne phone ya computer se jud jaate hain. Na kuch download karna, na account banana, aur khaali seat pe bot baith jaate hain.', games: 'Games:', newHere: 'Pehli baar aaye ho?', tour: 'Site ka tour lo', privH: 'Privacy:', priv: 'Na account, na naam save hota hai. Games behtar banane ke liye hum visits bina naam ke ginte hain (browser mein ek random ID, device ka type, mota-mota location, shared link kaise bheja gaya, aur game shuru aur khatam hua ya nahi). Jo browser track na karne ko kehte hain, unhe chhod dete hain.', privLink: 'Privacy ki poori jaankari aur choices', made: 'Banane wala:', bug: 'Bug batao ya naya game suggest karo' },
  brandSub: 'खेल अड्डा', lookBtn: 'Look', lookTitle: 'Site ka look: rang, bhasha aur music', lookHead: 'Poori site ka look chuno',
  lookNote: 'Tum jo table khologe, woh isi look mein khulega. Game ka look lobby mein host ke haath mein hai.',
  lookClassic: 'Classic', lookClassicSub: 'Asli games, English mein', lookDesiSub: 'Desi kahaniyan, rang aur music',
  h1: 'Doston ke saath free board games, seedha browser mein.',
  hero: 'Table lagao, 4-letter code bhejo, aur sab apne phone ya computer se khelo. Na account, na download. Bas chai le aao.',
  nameLabel: 'Table pe tumhara naam', namePh: 'jaise Priya', codeLabel: 'Dost ne code bheja?', codeAria: 'Table code', join: 'Join karo',
  codeBad: 'Table code 4 letters ka hota hai.', createFail: 'Table nahi khul paaya. Net check karo aur phir try karo.',
  howMany: 'Kitne khiladi?', any: 'Koi bhi', games: 'Khel', gamesFor: (n, p) => `${p} khiladiyon ke liye ${n} games`,
  waiting: 'Khiladiyon ka intezaar', players: (a, b) => `${a}–${b} khiladi`, levels: ['Gateway', 'Midweight', 'Heavyweight'], levelTips: ['Gateway: jhat se seekho, naye logon ke liye badhiya', 'Midweight: thodi planning, thode zyada rules', 'Heavyweight: lambi planning, dimaag ka poora dahi'],
  start: 'Table lagao', howto: 'Kaise khelte hain', board: 'Board, game ke beech mein', boardBig: 'Board bada karke dekho', someone: 'Koi', seatedOf: (n, m) => `${n}/${m} baithe`, hintsOn: 'salah chalu',
  askH: 'Tumhe kya bulayein?', askP: 'Table pe sab yahi naam dekhenge.', cont: 'Chalo', cancel: 'Rehne do', whoQ: 'Kaun aa sakta hai?', who: { private: 'Private', public: 'Public' }, whoSub: { private: 'Sirf woh jinke paas tumhara code ya link hai.', public: 'Koi bhi yeh table dhoondh ke baith sakta hai.' }, linkOnly: 'Sirf invite link se: akele code se koi andar nahi aayega', hintsT: 'Chaal ki salah', hintsSub: 'Sabko apni baari pe 3 achhi chaalein dikhengi.', moreOpts: 'Aur options', linkOnlyH: 'Sirf invite link se',
  helpQ: 'Khelte waqt madad', help: { off: 'Nahi chahiye', moves: 'Chaal ki salah', coach: 'Ustaad ji' }, helpSub: { off: 'Apne dum pe khelo.', moves: 'Apni baari pe 3 achhi chaalein dekho.', coach: 'Ustaad ji ek-ek karke sikhayenge, achhi chaalein bhi batayenge.' },
  share: 'Invite bhejo', copy: 'Invite link copy karo', allGames: 'Saare games', joining: c => `Table ${c} mein ja rahe hain…`,
  noTable: c => `${c} code ka koi table nahi hai.`, typo: 'Shayad table band ho gaya, ya code mein typo hai.', back: 'Games ki list pe chalo',
  closed: c => `Table ${c} band ho gaya.`, offline: 'Net chala gaya. Phir se jod rahe hain…', reconnecting: 'Phir se jod rahe hain…',
  watching: 'Tum yeh game dekh rahe ho.', suggested: 'Salah: achhi chaalein', tableCode: 'Table code',
  friends: 'Dost yeh site kholke code daal dein, ya tumhara invite link khol lein.', playersN: (n, m) => `Khiladi · ${n}/${m}`, nWatching: n => `${n} dekh rahe hain`,
  startGame: 'Game shuru karo', addBot: 'Bot bulao',
  needMore: (min, bots) => `Kam se kam ${min} khiladi chahiye. Code kisi dost ko bhejo${bots ? ', ya bot bulao' : ''}.`,
  nSeated: n => `${n} khiladi baith gaye. Sab aa jaayein toh shuru karo.`, 
  
  closeAsk: c => `Table ${c} band karna hai? Yahan sab log games ki list pe wapas chale jaayenge.`, closeYes: 'Haan, band karo', keepOpen: 'Nahi, chalne do',
  closeTable: 'Table band karo', seatedWait: 'Tum baith gaye. Host ke shuru karne ka intezaar.', hintsAre: on => `Is table pe salah ${on ? 'chalu' : 'band'} hai.`,
  lookIs: (label, name) => `Look: ${label} (${name}).`, leave: 'Seat chhodo', yourName: 'Tumhara naam', sit: 'Seat lo',
  full: 'Table full hai. Game shuru hone pe dekh sakte ho.', addName: 'Pehle apna naam likho.', openSeat: 'Khaali seat',
  you: 'Tum', remove: 'Hatao', look: 'Look',
  lookSame: (what, name) => `Rules wahi, bas kahani, rang aur music naye: ${name}.`, lookOffer: labels => `${labels} chuno: wahi game, nayi kahani, naye rang aur music.`,
  or: ' ya ', muted: 'Mute', soundTitle: 'Sound aur music', tourAria: 'Site ka tour lo', howAria: 'Yeh game kaise khelte hain',
  copied: 'Invite link copy ho gaya.', joinMy: g => `Mere ${g} table pe aao`, joinMyText: (g, c) => `Open Seat Games pe mere ${g} table pe aao. Code: ${c}`, aGame: 'game',
  docHome: 'Open Seat Games: doston ke saath free online board games', playBots: 'Bots ke saath khelo',
  loadFail: 'Is game ka board load nahi hua.', retry: 'Phir try karo', yourTurn: 'Tumhari baari', continueH: 'Jahan chhoda tha, wahin se',
  status: { lobby: 'lobby mein', playing: 'chal raha hai', over: 'khatam' }, gameOver: 'Khel khatam',
  wins: n => `${n} ki jeet!`, youWin: 'Tum jeet gaye!', tie: names => `Barabari: ${names}`, pts: p => `${p} points`, won: 'jeet', lost: 'haar',
  rematch: 'Ek aur baazi', another: 'Wahi dost, naya game', pick: 'Game chuno', go: 'Chalo', shareResult: 'Result bhejo', copyResult: 'Result copy karo',
  resultText: (who, game, p) => `${who} ne Open Seat Games pe ${game} ${p} points se jeeta!`, resultCopied: 'Result copy ho gaya.', scan: 'Scan karke judo',
  quick: 'Jhatpat (25 min se kam)', install: 'App install karo', iosInstall: 'Home screen pe lagane ke liye Share dabao, phir “Add to Home Screen”.',
  timeWith: (t, n) => `${n} khiladi hon toh ek game lagbhag ${t}.`, levelQ: 'Bots kitna achha khelein?', lv: { first: 'Naya Khiladi', easy: 'Casual', medium: 'Pakka Gamer', hard: 'Alpha Gamer' },
  levelIs: l => `Bots ka level: ${l}.`, 
  privateTable: c => `Table ${c} private hai. Host se invite link maango; sirf code kaafi nahi.`,
  sendLink: 'Link bhejo', sendDare: 'Dost ko challenge karo',
  privateNote: 'Private table: dost ko invite link ya QR code bhejo. Sirf code se koi andar nahi aa sakta.',
  stoppedH: 'Yeh game rokna pada', stoppedText: 'Game mein kuch gadbad ho gayi, isliye yahin rok diya. Sorry! Ek aur baazi shuru karo, ya wapas jaake koi aur game chuno.',
  nameHidden: 'Yeh naam yahan dikha nahi sakte, isliye tum Player naam se khel rahe ho. Naam home page pe badal sakte ho.',
  reportName: n => `${n} naam report karo`, reported: 'Shukriya. Jis naam ki kai log shikayat karein, use hum check karne tak chhupa dete hain.',
  tooMany: 'Tumhare connection se abhi bahut saare table khul gaye. Ek minute ruko, phir try karo.',
  weeklyH: 'Hafte ka challenge', weeklyWhat: (game, left) => `Is hafte: ${game}. Sabki shuruaat ek jaisi, saamne ek Alpha Gamer bot, aur tumhara best score ginta hai. ${left} mein khatam.`,
  weeklyLeft: d => (d < 1 ? 'ek din se kam' : `${d} din`), weeklyPlay: 'Is hafte ka challenge khelo', weeklyTop: 'Is hafte ke best',
  weeklyNone: 'Abhi koi score nahi. Pehla score tumhara ho!', weeklyYours: s => `Tumhara best: ${s}`, weeklyTag: 'Hafte ka challenge',
  weeklyRes: (s, rank, total, best) => `Hafte ka challenge: tumhara score ${s}. Is hafte ${total} mein se #${rank} (tumhara best: ${best}).`,
  weeklyOnline: 'Score ke saath wahi naam dikhta hai jis naam se tum khelte ho.', dailyH: 'Aaj ki baazi',
  dailyWhat: g => `${g}, ek Alpha Gamer bot ke khilaaf. Sabki shuruaat ek jaisi, aur har raat 12 baje (India time) nayi baazi.`,
  dailyPlay: 'Aaj ki baazi khelo', dailyTop: n => `Aaj ke best (${n})`, dailyTag: 'Aaj ki baazi',
  dailyRes: (s, rank, total, best) => `Aaj ki baazi: tumhara score ${s}. Aaj ${total} mein se #${rank} (tumhara best: ${best}).`,
  weeklyHow: { fogbound: 'Challenge ka score: jeet pe 100, aur subah se pehle bachi har chaal ka +1. Haar pe jitni chaalein tike, utne points, aur utaare gaye har maal ke +10.' },
  challengeText: (who, game, p) => `${who} ne Open Seat Games pe ${game} mein ${p} score kiya. Tum isse aage ja sakte ho?`,
  chBeat: p => `Challenge: ${p} se upar jao`, chWon: (p, mine) => `Tumhara score ${mine}, aur ${p} ka challenge paar!`, chLost: (p, mine) => `Tumhara score ${mine}. Challenge ${p} ka hai: ek baar aur?`,
  crewsH: 'Tumhari mandli', crewNew: 'Naya table', crewBack: c => `${c} pe wapas`, crewForget: n => `${n} wali mandli hatao`,
  crewWhen: (game, d) => `${game} · ${d === 0 ? 'aaj' : d === 1 ? 'kal' : `${d} din pehle`}`, crewHint: 'Jinke saath is device pe khele ho. Table kholo, phir unhe invite bhejo.',
  confirmOpt: 'Har chaal bhejne se pehle mujhse poochho (is device pe)', confirmQ: 'Yeh chaal bhej doon?', sendMove: 'Bhejo', changeMove: 'Badlo', stopAsking: 'Mat poochho',
  quickQ: 'Jhatpat game', quickTag: 'Jhatpat game',
  quickWhat: { glasshouse: '8 pankhudi pe jeet, aur shuru mein sabko har saamaan ek-ek.', footlight: 'Kisi ki 16 fame hote hi mela khatam.', ironvale: 'Har daur mein kam rounds: 5, ya 4 khiladi hon toh 4.', steamreach: 'Kam rounds: 5, ya 4 khiladi hon toh 4.', floodward: '10 ki jagah 6 lehar, aur 6 gaon sookhe rakhne hain.', glimpse: '8 ki jagah 5 petiyan.', hopnight: 'Mela 8 ki jagah 5 ghante.' },
  teamWon: 'Tumhari toli jeet gayi!', teamLost: 'Is baar toli haar gayi',
  teamText: (game, p, won) => `Hamari toli ne Open Seat Games pe ${game} mein ${p} points banaye${won ? ' aur jeet gayi' : ''}. Tumhari toli isse aage jaa sakti hai?`,
  timerQ: 'Har chaal ka time', tOff: 'Koi timer nahi', timerIs: t => `Har chaal: ${t}.`, yourClock: t => `Tumhari baari · ${t} baaki`,
  waitingFor: n => (n === 1 ? 'Bas ek khiladi ka intezaar…' : `${n} khiladiyon ka intezaar…`), pickedBy: n => `Chun liya: ${n}`, pickClock: t => `Chunne ke liye ${t} baaki`,
  notYourTurn: 'Abhi tumhari baari nahi hai.', theirClock: (n, t) => `${n} ki baari · ${t} baaki`,
  standIn: n => `${n} ka net chala gaya, toh unke wapas aane tak ek bot unki chaalein chal raha hai.`, botFor: n => `(${n} ki jagah bot ne chaal chali)`,
  lastMove: 'Pichhli chaal', sideQ: 'Tumhari side', sideAny: 'Kuch bhi', sides: { smuggler: 'Smuggler', patrol: 'Coast Guard' }, wants: s => `${s} banna hai`,
  serverDown: 'Game server abhi jawab nahi de raha. Hum koshish karte rahenge, tum isi page pe raho.',
  busyH: 'Aaj full house hai', busyText: t => `Aaj bahut games hue! ${t} ke baad wapas aana.`,
  busyWhy: 'Free game server ka aaj ka quota khatam ho gaya. Yeh har raat reset hota hai, aur tab tak tumhare table bache rahenge.',
  newTable: 'Naya table kholo', tryCode: 'Doosra code try karo', noServer: 'Games thodi der ke break pe hain. Kuch minute baad phir try karo.',
  botsH: g => `${g}: bots ke saath`, botsQ: 'Kitne bots?', botsOpt: (b, p) => `${b} bot · ${p} khiladi`, recommended: 'Sabse badhiya',
  aboutTime: t => `Ek game lagbhag ${t}.`, play: 'Khelo', easy: 'Gateway games', groupPopular: 'Sabke pasandeeda board games', groupLight: 'Jhatpat aur halke', groupDeep: 'Dimaag wali raatein',
  playingAs: n => `<b>${n}</b> ban ke khel rahe ho`, editName: 'Naam badlo', fillBots: 'Baaki seats pe bots', 
  goOn: 'Aage badho', undo: 'Chaal wapas lo', happened: 'Kya hua?', moreMoves: 'Aur', undone: 'Chaal wapas ho gayi.', undoneBy: n => `${n} ne chaal wapas li.`, undoNo: 'Ab yeh chaal wapas nahi ho sakti.',
  sheet: 'Points kahan se aaye', total: 'Total', team: 'Toli',
  reportBtn: 'Kuch gadbad hai? Batao', reportH: 'Kya gadbad hui?', reportP: 'Tumhari baat site banane wale tak jaayegi, is game ki copy ke saath: board, sabke haath aur aakhri chaalein. Kisi ka naam nahi jaata, toh tum bhi mat likhna.',
  reportPh: 'Jaise: raasta banaya par point nahi mila', reportSend: 'Bhejo', reportOk: 'Shukriya! Baat pahunch gayi.', reportMax: 'Is game se tum teen baar bata chuke ho. Shukriya!', reportFail: 'Bhej nahi paaye. Phir se try karo.',
  react: 'Reaction bhejo', reactNames: ['Haha', 'Wah', 'Taaliyan', 'Grr', 'Aag'], menuTitle: 'Look, sound aur music',
  tourLookH: 'Look badlo', tourLookP: 'Har game ka ek Desi Tadka aur ek বাংলা look bhi hai: naye rang, kahani, music aur bhasha, rules wahi. Yahan se chuno.',
  inviteFrom: (n, g, c) => `${n} ne tumhe Open Seat Games pe ${g} khelne bulaya hai. Code: ${c}`,
  defaultName: n => `Khiladi ${n}`, quickStart: 'Jhatpat shuru', quickStartWhat: (g, b, l) => `${g}, ${b} bot ke saath (${l}), bas ek tap`,
};

// বাংলা: the whole site in Bengali (চলিত), following docs/WORDS.md: তুমি, 0-9 digits, দান for a turn, চাল for a move.
const BN = {
  ...EN,
  howtoFail: 'কীভাবে খেলবে, সেটা আনা গেল না। নেট ঠিক আছে কি না দেখো।', tourFail: 'সাইট ঘোরানোর পাতাটা আনা গেল না। নেট ঠিক আছে কি না দেখো।',
  foot: { about: 'Open Seat Games-এ বন্ধুদের সঙ্গে অনলাইনে বোর্ড গেম খেলো, একদম বিনা পয়সায়: কিছু আমাদের নিজেদের বানানো, কিছু সবার চেনা। টেবিল খোলো, 4 অক্ষরের কোডটা পাঠাও, সবাই নিজের ফোন বা কম্পিউটার থেকে যোগ দেবে। কিছু ডাউনলোড করতে হবে না, অ্যাকাউন্টও লাগবে না, আর ফাঁকা সিটে বট বসে যায়।', games: 'খেলাগুলো:', newHere: 'প্রথমবার এলে?', tour: 'সাইটটা ঘুরে দেখো', privH: 'গোপনীয়তা:', priv: 'কোনো অ্যাকাউন্ট নেই, নামও রাখা হয় না। খেলা আরও ভালো করতে আমরা নাম ছাড়াই ভিজিট গুনি (ব্রাউজারে একটা এলোমেলো আইডি, কোন ধরনের যন্ত্র, মোটামুটি কোন এলাকা, শেয়ার করা লিংক কীভাবে পাঠানো হয়েছিল, আর খেলা শুরু ও শেষ হল কি না)। যে ব্রাউজার ট্র্যাক না করতে বলে, তাদের বাদ দিই।', privLink: 'গোপনীয়তার খুঁটিনাটি আর বাছাই', made: 'বানিয়েছে:', bug: 'ভুল চোখে পড়লে জানাও, বা নতুন খেলার কথা বলো' },
  brandSub: 'খেলার আড্ডা', lookBtn: 'রূপ', lookTitle: 'সাইটের রূপ: রং, ভাষা আর গান', lookHead: 'পুরো সাইটের রূপ বেছে নাও',
  lookNote: 'তুমি যে টেবিল খুলবে, সেটা এই রূপেই খুলবে। খেলার রূপ লবিতে হোস্ট ঠিক করে।',
  lookClassic: 'ক্লাসিক', lookClassicSub: 'আসল খেলা, ইংরেজিতে', lookDesiSub: 'ভারতের গল্প, রং আর গান',
  h1: 'বন্ধুদের সঙ্গে বোর্ড গেম, সোজা ব্রাউজারে, একদম বিনা পয়সায়।',
  hero: 'একটা টেবিল খোলো, চার অক্ষরের কোডটা পাঠাও, ব্যস। সবাই যে যার ফোন বা কম্পিউটার থেকে খেলবে। অ্যাকাউন্ট লাগে না, কিছু নামাতেও হয় না।',
  nameLabel: 'টেবিলে তোমার নাম', namePh: 'যেমন, মৌ', codeLabel: 'বন্ধু কোড পাঠিয়েছে?', codePh: 'কোড', codeAria: 'টেবিলের কোড', join: 'যোগ দাও',
  codeBad: 'টেবিলের কোড চার অক্ষরের হয়।', createFail: 'টেবিল খোলা গেল না। নেট ঠিক আছে কি না দেখে আবার চেষ্টা করো।',
  howMany: 'কজন খেলবে?', any: 'যতজন খুশি', games: 'খেলা', gamesFor: (n, p) => `${p} জনের ${n}টা খেলা`,
  waiting: 'লোক জুটলেই শুরু', players: (a, b) => `${a}–${b} জন`, levels: ['হাতেখড়ি', 'জমাটি', 'মগজমারি'], levelTips: ['হাতেখড়ি: চট করে শেখা যায়, নতুনদের জন্য দারুণ', 'জমাটি: একটু ভেবেচিন্তে খেলতে হয়', 'মগজমারি: লম্বা প্ল্যান, যারা মাথা খাটাতে ভালোবাসে'],
  start: 'টেবিল খোলো', howto: 'কীভাবে খেলবে', board: 'খেলার মাঝপথে বোর্ডটা', boardBig: 'বোর্ডটা বড় করে দেখো', someone: 'কেউ একজন', seatedOf: (n, m) => `${m} জনের ${n} জন বসেছে`, hintsOn: 'চালের পরামর্শ চালু',
  askH: 'তোমাকে কী নামে ডাকব?', askP: 'টেবিলে সবাই এই নামটাই দেখবে।', cont: 'এগোও', cancel: 'থাক', whoQ: 'কে কে আসতে পারবে?', who: { private: 'প্রাইভেট', public: 'সবার জন্য' }, whoSub: { private: 'যার কাছে তোমার কোড বা লিংক আছে, শুধু সে-ই।', public: 'যে কেউ টেবিলটা খুঁজে নিয়ে বসে পড়তে পারে।' }, linkOnly: 'শুধু লিংকে ঢোকা যাবে: খালি কোডে কাজ হবে না', hintsT: 'চালের পরামর্শ', hintsSub: 'নিজের দানে সবাই 3টে ভালো চাল দেখতে পাবে।', moreOpts: 'আরও সেটিংস', linkOnlyH: 'শুধু লিংকে',
  helpQ: 'খেলার সময় সাহায্য', help: { off: 'লাগবে না', moves: 'চালের পরামর্শ', coach: 'মাস্টারমশাই' }, helpSub: { off: 'নিজের বুদ্ধিতেই খেলো।', moves: 'নিজের দানে 3টে ভালো চাল দেখতে পাবে।', coach: 'মাস্টারমশাই ধাপে ধাপে শেখাবেন, ভালো চালও বলে দেবেন।' },
  share: 'বন্ধুদের ডাকো', copy: 'লিংক কপি করো', allGames: 'সব খেলা', joining: c => `${c} টেবিলে ঢুকছি…`,
  noTable: c => `${c} কোডে কোনো টেবিল নেই।`, typo: 'হয়তো টেবিলটা বন্ধ হয়ে গেছে, নয়তো কোডে ভুল আছে।', back: 'খেলার তালিকায় ফেরো',
  closed: c => `${c} টেবিলটা বন্ধ হয়ে গেল।`, offline: 'নেট গেল! আবার জুড়ছি…', reconnecting: 'আবার জুড়ছি…',
  watching: 'তুমি খেলাটা দেখছ।', suggested: 'চালের পরামর্শ', play: 'এটাই খেলো', tableCode: 'টেবিলের কোড',
  friends: 'বন্ধুরা এই সাইটে এসে কোডটা দিলেই হবে, নয়তো লিংকটা পাঠিয়ে দাও।', playersN: (n, m) => `খেলোয়াড় · ${n}/${m}`, nWatching: n => `${n} জন দেখছে`,
  startGame: 'খেলা শুরু করো', addBot: 'বট ডাকো',
  needMore: (min, bots) => `অন্তত ${min} জন লাগবে। কোডটা কোনো বন্ধুকে পাঠাও${bots ? ', নয়তো একটা বট ডাকো' : ''}।`,
  nSeated: n => `${n} জন বসে গেছে। সবাই এলে শুরু করো।`, 
  
  closeAsk: c => `${c} টেবিলটা বন্ধ করবে? যারা আছে, সবাই খেলার তালিকায় ফিরে যাবে।`, closeYes: 'হ্যাঁ, বন্ধ করো', keepOpen: 'না, থাক',
  closeTable: 'টেবিল বন্ধ করো', seatedWait: 'তুমি বসে গেছ। হোস্ট শুরু করলেই খেলা।', hintsAre: on => `এই টেবিলে চালের পরামর্শ ${on ? 'চালু' : 'বন্ধ'}।`,
  lookIs: (label, name) => `রূপ: ${label} (${name})।`, leave: 'সিট ছাড়ো', yourName: 'তোমার নাম', sit: 'সিটে বসো',
  full: 'টেবিল ভর্তি। খেলা শুরু হলে দেখতে পারবে।', addName: 'আগে তোমার নামটা লেখো।', openSeat: 'খালি সিট',
  you: 'তুমি', host: 'হোস্ট', bot: 'বট', remove: 'সরাও', online: 'অনলাইন', offlineT: 'অফলাইন', look: 'রূপ', classic: 'ক্লাসিক',
  lookSame: (what, name) => `নিয়ম একই, শুধু গল্প, রং আর গান অন্য: ${name}।`, lookOffer: labels => `${labels} বাছলে একই খেলা অন্য গল্পে, অন্য রঙে, অন্য গানে।`,
  or: ' বা ', soundOn: 'শব্দ চালু', muted: 'শব্দ বন্ধ', sfx: 'খেলার শব্দ', music: 'গান', volume: 'আওয়াজ', soundTitle: 'শব্দ আর গান',
  tour: 'ঘুরে দেখো', tourAria: 'সাইটটা ঘুরে দেখো', howAria: 'এই খেলা কীভাবে খেলবে', copied: 'লিংক কপি হয়েছে।', inviteIs: l => `ডাকার লিংক: ${l}`,
  joinMy: g => `আমার ${g} টেবিলে এসো`, joinMyText: (g, c) => `Open Seat Games-এ আমার ${g} টেবিলে এসো। কোড: ${c}`, aGame: 'খেলার',
  docHome: 'Open Seat Games: বন্ধুদের সঙ্গে অনলাইন বোর্ড গেম', docTable: c => `টেবিল ${c} · Open Seat Games`,
  playBots: 'বটের সঙ্গে খেলো', loadFail: 'খেলার বোর্ডটা আনা গেল না।', retry: 'আবার চেষ্টা করো', yourTurn: 'তোমার দান', continueH: 'যেখানে ছেড়েছিলে',
  status: { lobby: 'লবিতে', playing: 'খেলা চলছে', over: 'খেলা শেষ' }, gameOver: 'খেলা শেষ',
  wins: n => `${n} জিতেছে!`, youWin: 'বাজিমাত! তুমি জিতেছ', tie: names => `সমান সমান: ${names}`, pts: p => `${p} পয়েন্ট`, won: 'জিতেছে', lost: 'হেরেছে',
  rematch: 'আরেকবার হোক', another: 'একই বন্ধুরা, অন্য খেলা', pick: 'খেলা বাছো', go: 'চলো', shareResult: 'ফল জানাও', copyResult: 'ফলটা কপি করো',
  resultText: (who, game, p) => `Open Seat Games-এ ${game} খেলায় ${p} পয়েন্ট নিয়ে জিতেছে ${who}!`, resultCopied: 'ফলটা কপি হয়েছে।',
  whatsapp: 'হোয়াটসঅ্যাপ', sendLink: 'লিংক পাঠাও', sendDare: 'বন্ধুকে চ্যালেঞ্জ', scan: 'স্ক্যান করে যোগ দাও',
  quick: 'ঝটপট (25 মিনিটের কম)', install: 'অ্যাপটা ইনস্টল করো', iosInstall: 'হোম স্ক্রিনে রাখতে Share ছোঁও, তারপর “Add to Home Screen”।',
  timeWith: (t, n) => `${n} জনে খেললে মোটামুটি ${t}।`, levelQ: 'বট কতটা ভালো খেলবে?', lv: { first: 'নতুন খেলুড়ে', easy: 'শখের খেলুড়ে', medium: 'পাকা খেলুড়ে', hard: 'ঘুঘু' },
  levelIs: l => `বট খেলবে: ${l}।`, 
  privateTable: c => `${c} টেবিলটা প্রাইভেট। হোস্টের কাছে লিংকটা চেয়ে নাও; শুধু কোডে হবে না।`,
  privateNote: 'প্রাইভেট টেবিল: লিংক বা QR কোডটা পাঠাও। শুধু কোড দিয়ে কেউ ঢুকতে পারবে না।',
  stoppedH: 'খেলাটা থামাতে হল', stoppedText: 'খেলায় একটা গোলমাল হয়েছে, তাই এখানেই থামল। দুঃখিত! আরেকবার খেলো, নয়তো ফিরে গিয়ে অন্য খেলা বেছে নাও।',
  nameHidden: 'এই নামটা এখানে দেখানো যাবে না, তাই তুমি Player নামে খেলছ। হোম পেজে নাম বদলাতে পারো।',
  reportName: n => `${n} নামটায় আপত্তি জানাও`, reported: 'ধন্যবাদ। একই নামে কয়েকজন আপত্তি জানালে, আমরা দেখে না নেওয়া পর্যন্ত নামটা লুকোনো থাকে।',
  tooMany: 'তোমার নেট থেকে এইমাত্র অনেকগুলো টেবিল খোলা হয়েছে। এক মিনিট পরে আবার চেষ্টা করো।',
  weeklyH: 'এই সপ্তাহের চ্যালেঞ্জ', weeklyWhat: (game, left) => `এই সপ্তাহে: ${game}। সবার শুরু একই রকম, সামনে একটা ঘুঘু বট, আর তোমার সেরা স্কোরটাই ধরা হবে। শেষ হবে ${left} পরে।`,
  weeklyLeft: d => (d < 1 ? 'এক দিনেরও কম' : `${d} দিন`), weeklyPlay: 'এই সপ্তাহের চ্যালেঞ্জ খেলো', weeklyTop: 'এই সপ্তাহের সেরা',
  weeklyNone: 'এখনও কোনো স্কোর নেই। প্রথম স্কোরটা তোমার হোক!', weeklyYours: s => `তোমার সেরা: ${s}`, weeklyTag: 'সপ্তাহের চ্যালেঞ্জ',
  weeklyRes: (s, rank, total, best) => `সপ্তাহের চ্যালেঞ্জ: তুমি পেলে ${s}। এই সপ্তাহে ${total} জনের মধ্যে #${rank} (তোমার সেরা: ${best})।`,
  weeklyOnline: 'স্কোরের পাশে তোমার খেলার নামটাই দেখা যাবে।', dailyH: 'আজকের খেলা',
  dailyWhat: g => `${g}, সামনে একটা ঘুঘু বট। সবার শুরু একই রকম, আর রোজ রাত 12টায় (ভারতের সময়) নতুন খেলা।`,
  dailyPlay: 'আজকের খেলা খেলো', dailyTop: n => `আজকের সেরা (${n})`, dailyTag: 'আজকের খেলা',
  dailyRes: (s, rank, total, best) => `আজকের খেলা: তুমি পেলে ${s}। আজ ${total} জনের মধ্যে #${rank} (তোমার সেরা: ${best})।`,
  weeklyHow: { fogbound: 'চ্যালেঞ্জের স্কোর: জিতলে 100, সঙ্গে ভোরের আগে যতগুলো চাল বাকি ছিল, প্রতিটায় 1 করে। হারলে যতগুলো চাল টিকে ছিলে, প্রতিটায় 1, আর যতগুলো মাল নামাতে পেরেছ, প্রতিটায় 10।' },
  challengeText: (who, game, p) => `${who} Open Seat Games-এ ${game} খেলে ${p} পেয়েছে। তুমি টপকাতে পারবে?`,
  chBeat: p => `চ্যালেঞ্জ: ${p} টপকাও`, chWon: (p, mine) => `তুমি পেলে ${mine}, ${p}-এর চ্যালেঞ্জ টপকে গেছ!`, chLost: (p, mine) => `তুমি পেলে ${mine}। চ্যালেঞ্জ ${p}-এর: আরেকবার হবে?`,
  crewsH: 'তোমার দলবল', crewNew: 'নতুন টেবিল', crewBack: c => `${c}-এ ফেরো`, crewForget: n => `${n}-দের দলটা মুছে দাও`,
  crewWhen: (game, d) => `${game} · ${d === 0 ? 'আজ' : d === 1 ? 'কাল' : `${d} দিন আগে`}`, crewHint: 'এই ফোনে বা কম্পিউটারে যাদের সঙ্গে খেলেছ। টেবিল খোলো, তারপর লিংক পাঠিয়ে ওদের ডাকো।',
  confirmOpt: 'প্রতিটা চাল পাঠানোর আগে আমাকে জিজ্ঞেস করো (এই ফোনে বা কম্পিউটারে)', confirmQ: 'এই চালটা পাঠাবে?', sendMove: 'পাঠাও', changeMove: 'বদলাও', stopAsking: 'আর জিজ্ঞেস কোরো না',
  quickQ: 'ঝটপট খেলা', quickTag: 'ঝটপট খেলা',
  quickWhat: { glasshouse: '8 পাপড়িতে জিত, আর শুরুতেই সবাই প্রতিটা রসদ একটা করে পায়।', footlight: 'কারও খ্যাতি 16 ছুঁলেই উৎসব শেষ।', ironvale: 'প্রতি যুগে রাউন্ড কম: 5টা, 4 জনে খেললে 4টে।', steamreach: 'রাউন্ড কম: 5টা, 4 জনে খেললে 4টে।', floodward: '10-এর বদলে 6টা জোয়ার, আর 6টা গ্রাম শুকনো রাখতে হবে।', glimpse: '8টার বদলে 5টা তোরঙ্গ।', hopnight: '8 ঘণ্টার বদলে 5 ঘণ্টার রাত।' },
  teamWon: 'সাবাশ! তোমাদের দল জিতে গেল', teamLost: 'ইস, এবার দল হেরে গেল',
  teamText: (game, p, won) => `আমাদের দল Open Seat Games-এ ${game} খেলে ${p} পয়েন্ট পেয়েছে${won ? ', জিতেও গেছে' : ''}। তোমাদের দল পারবে এর বেশি?`,
  timerQ: 'প্রতি চালের সময়', tOff: 'টাইমার নেই', tSec: n => (n < 60 ? `${n} সেকেন্ড` : `${n / 60} মিনিট`), timerIs: t => `প্রতি চাল: ${t}।`,
  yourClock: t => `তোমার দান · আর ${t}`, waitingFor: n => (n === 1 ? 'আর একজনের অপেক্ষা…' : `আর ${n} জনের অপেক্ষা…`),
  pickedBy: n => `বেছে ফেলেছে: ${n}`, pickClock: t => `বাছতে আর ${t}`, notYourTurn: 'এখন তোমার দান নয়।', theirClock: (n, t) => `${n}-এর দান · আর ${t}`,
  standIn: n => `${n}-এর নেট গেছে, তাই ও না ফেরা পর্যন্ত একটা বট ওর হয়ে খেলছে।`, botFor: n => `(${n}-এর হয়ে বট চাল দিল)`,
  lastMove: 'শেষ চাল', sideQ: 'তোমার দল', sideAny: 'যা খুশি', sides: { smuggler: 'চোরাকারবারি', patrol: 'বনরক্ষী' }, wants: s => `${s} হতে চায়`,
  serverDown: 'খেলার সার্ভার এখন সাড়া দিচ্ছে না। আমরা চেষ্টা করে যাচ্ছি, তুমি এই পাতাতেই থাকো।',
  busyH: 'আজ খুব ভিড়', busyText: t => `আজ প্রচুর খেলা হয়েছে! ${t}-এর পরে আবার এসো।`,
  busyWhy: 'খেলার সার্ভারটা বিনা পয়সার, আর আজকের কোটা ফুরিয়ে গেছে। রোজ রাতে আবার ভরে যায়, ততক্ষণ তোমার টেবিলগুলো রাখা থাকবে।',
  newTable: 'নতুন টেবিল খোলো', tryCode: 'অন্য কোড দিয়ে দেখো', noServer: 'খেলাগুলো একটু জিরোচ্ছে। কয়েক মিনিট পরে আবার এসো।',
  botsH: g => `${g}: বটের সঙ্গে`, botsQ: 'কটা বট?', botsOpt: (b, p) => `${b}টা বট · ${p} জন`, recommended: 'এটাই ভালো জমবে',
  aboutTime: t => `একবার খেলতে মোটামুটি ${t}।`, easy: 'হাতেখড়ির খেলা', groupPopular: 'সবার চেনা বোর্ড গেম', groupLight: 'ঝটপট আর হালকা', groupDeep: 'জমাটি বুদ্ধির খেলা',
  playingAs: n => `খেলছ <b>${n}</b> নামে`, editName: 'নাম বদলাও', fillBots: 'বাকি সিটে বট বসাও', 
  goOn: 'এগিয়ে চলো', undo: 'চাল ফেরাও', happened: 'কী হলো?', moreMoves: 'আরও', undone: 'চাল ফিরিয়ে নিলে।', undoneBy: n => `${n} চাল ফিরিয়ে নিয়েছে।`, undoNo: 'এই চাল আর ফেরানো যাবে না।',
  sheet: 'কোথা থেকে কত পয়েন্ট', total: 'মোট', team: 'দল',
  reportBtn: 'গোলমাল দেখলে জানাও', reportH: 'কী গোলমাল হলো?', reportP: 'তোমার কথাটা যাবে এই সাইট যে বানিয়েছে তার কাছে, সঙ্গে এই খেলার একটা নকল: বোর্ড, সবার হাত আর শেষ কটা চাল। কারও নাম যায় না, তুমিও লিখো না।',
  reportPh: 'যেমন: রাস্তা বানালাম, কিন্তু পয়েন্ট পেলাম না', reportSend: 'পাঠাও', reportOk: 'ধন্যবাদ! তোমার কথা পৌঁছে গেছে।', reportMax: 'এই খেলা থেকে তিনবার জানানো হয়ে গেছে। ধন্যবাদ!', reportFail: 'পাঠানো গেল না। আরেকবার চেষ্টা করো।',
  react: 'একটা ইমোজি পাঠাও', reactNames: ['হাসি', 'দারুণ', 'হাততালি', 'রাগ', 'আগুন'], menu: 'সেটিংস', menuTitle: 'রূপ, শব্দ আর গান',
  tourLookH: 'রূপ বদলাও', tourLookP: 'প্রতিটা খেলার দেসি তড়কা আর বাংলা রূপও আছে: নতুন রং, গল্প, গান আর ভাষা, নিয়ম একই। এখান থেকে বেছে নাও।',
  inviteFrom: (n, g, c) => `${n} তোমাকে Open Seat Games-এ ${g} খেলতে ডেকেছে। কোড: ${c}`,
  defaultName: n => `খেলোয়াড় ${n}`, quickStart: 'এক ছোঁয়ায় শুরু', quickStartWhat: (g, b, l) => `${g}, ${b}টা ${l} বটের সঙ্গে, এক ছোঁয়াতেই`,
};

// Hopnight's quick game: 5 hours instead of 8
EN.quickWhat.hopnight = 'The fair runs 5 hours instead of 8.';
// Shoalhold's quick game: 6 rounds instead of 9
EN.quickWhat.shoalhold = '6 rounds instead of 9; the islands score every second round.';
DESI.quickWhat.shoalhold = '9 ki jagah 6 round, aur har doosre round ke baad taapuon ka hisaab.';
BN.quickWhat.shoalhold = '9 রাউন্ডের বদলে 6, আর প্রতি দু-রাউন্ডে চরের হিসেব।';
// Masterhall's quick game: 5 rounds instead of 8
EN.quickWhat.masterhall = '5 rounds instead of 8.';
DESI.quickWhat.masterhall = '8 ki jagah 5 round.';
BN.quickWhat.masterhall = '8-এর জায়গায় 5 রাউন্ড।';
// Farholm's quick game: a shorter race
EN.quickWhat.farholm = 'First to 7 points instead of 10.';
DESI.quickWhat.farholm = '10 ki jagah 7 points tak.';
BN.quickWhat.farholm = '10-এর জায়গায় 7 পয়েন্টে জিত।';
// Railspan's quick game: fewer trains and tickets
EN.quickWhat.railspan = '18 trains instead of 30, and fewer tickets.';
DESI.quickWhat.railspan = '30 ki jagah 18 dibbe, aur kam tickets.';
BN.quickWhat.railspan = '30-এর জায়গায় 18টা বগি, টিকিটও কম।';
// Tilewick's quick game: fewer tiles, no field helpers
EN.quickWhat.tilewick = '36 tiles instead of 60, and no helpers on fields.';
DESI.quickWhat.tilewick = '60 ki jagah 36 tile, aur khet pe saathi nahi.';
BN.quickWhat.tilewick = '60টার বদলে 36টা টালি, আর মাঠে লোক রাখা যায় না।';
// Marchmoor's quick game: fewer rounds
EN.quickWhat.marchmoor = '4 to 6 rounds instead of 7 to 10.';
DESI.quickWhat.marchmoor = '7 se 10 ki jagah 4 se 6 round.';
BN.quickWhat.marchmoor = '7 থেকে 10 রাউন্ডের বদলে 4 থেকে 6।';
// Deedham's quick game: about half the rounds
EN.quickWhat.deedham = 'About half the rounds: 9 instead of 17 with four players.';
DESI.quickWhat.deedham = 'Lagbhag aadhe round: chaar players mein 17 ki jagah 9.';
BN.quickWhat.deedham = 'মোটামুটি অর্ধেক রাউন্ড: চারজনে 17-র বদলে 9।';
// Pollbury's quick game: fewer days and doors, and skills come sooner
EN.quickWhat.pollbury = 'Smaller districts, fewer days, and skills come sooner.';
DESI.quickWhat.pollbury = 'Chhote ilaake, kam din, aur hunar jaldi.';
BN.quickWhat.pollbury = 'এলাকা ছোট, দিন কম, আর গুণ মেলে তাড়াতাড়ি।';
const WORDS = { '': EN, desi: DESI, bangla: BN };
/** The app's words for a look (Bangla falls back to English when this player asked for English). */
export const wordsFor = look => (look === 'bangla' && englishText() ? EN : WORDS[look] || EN);

/* ---------- the header picker ---------- */
export const SWATCH = { '': ['#0E4A38', '#FFC93C'], desi: ['#B0124F', '#F59F00'], bangla: ['#B3261E', '#FBF6EE'] };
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
    if (current() || seen('osg.lookHint') || location.hash.length > 4) return; // not at a table: a friend's first screen is for sitting down
    addEventListener('hashchange', () => { if (hint) { hint.remove(); hint = null; } }, { once: true });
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
