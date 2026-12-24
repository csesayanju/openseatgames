# Words: the style guide for the Desi and Bangla looks

Every visible word in Open Seat Games exists three times: Classic (English), Desi Tadka (Hinglish, Roman script) and
বাংলা. The looks were first made by translating English line by line, and it shows. This guide is how we write them
from now on. The writer role (`.claude/agents/writer.md`) follows it; `docs/samples/glasshouse-words.md` shows it applied.
Bangla has its own writer (`.claude/agents/bangla-writer.md`), whose settled points are in section 9.

The one rule above all: **write what a player would say out loud at the table**, then check it says the same thing as the
English. Never start from the English word order.

## 1. Rules for every look

1. Same meaning, own words. A line may be shorter, reordered or split; it may not add or drop a rule.
2. One idea per sentence. Most lines under 15 words; buttons 1 to 3 words.
3. The player is spoken to directly, as a friend (তুমি, tum).
4. One word per idea, everywhere (see the glossaries). If the rules card says রসদ, the log, the tooltip and the
   screen-reader label say রসদ too.
5. No English glosses in brackets (`দান (turn)`). If a word needs a gloss, it is the wrong word.
6. Playful, never silly. At most one joke or flourish per screen, and never in an error message or a rule.
7. Facts in stories stay true. Reword them; do not invent new ones.
8. Screen-reader labels are full, plain sentences in the look's language, the same words as the visible text.
9. Text must fit at phone width (375 px). Tier names, token labels and buttons especially: test it in the browser.

## 2. Bangla (বাংলা)

**Voice:** চলিত বাংলা as people speak it in Kolkata today, warm and playful, like a good Bengali board-game box or a
well-made Bengali app. Not সাধু, not a textbook, not a government notice.

Rules
1. **তুমি** for the player (করো, নাও, দাও, ছোঁও). Grown-up story characters (the visitors) get respect: এলেন, চান, বলেন.
   Other players and bots are friends: রিয়া চাল দিল, বট বাগানে জল দিচ্ছে.
2. **Everyday words over Sanskrit ones.** পুরো not সম্পূর্ণ; চাষ not উৎপাদন; নিজে থেকে not প্রাকৃতিকভাবে / স্বয়ংক্রিয়ভাবে;
   তোলা / জমানো not সংগ্রহ; কয়েকটা not নির্দিষ্ট সংখ্যক; লোকে বলে / শোনা যায় not মনে করা হয় / বলে ধরা হয়.
3. **Active, not passive.** "প্রতিটা গাছ 1টা রসদ দেয়", not "1টি উপাদান হিসেবে গোনা হয়". Avoid হিসেবে when you can.
4. **Counting words:** spoken classifiers টা / টো / টে (দুটো, তিনটে, একটা), not the bookish টি. After a digit write টা
   ("10টা", "3টা কলম"). With a unit noun no classifier is needed ("3 পাপড়ি", "2 রোদ").
5. **Digits: 0-9, everywhere.** Decided once: numbers that the game engine writes (scores, counts, rounds) arrive as
   0-9 and the reworder cannot turn them into ০-৯ without a code change, and a screen that mixes "10টি" with "৩টি" is
   the worst outcome. Most phone UIs in Kolkata show 0-9 anyway. *Open question for the owner:* if you prefer ০-৯, a
   builder can add one digit-swap step to `reword.js` and every Bangla string then switches at once.
6. **Loanwords** only where Bengalis actually say them. Allowed: টেবিল, বট, কোড, লিংক, রাউন্ড, পয়েন্ট, হোস্ট, লবি,
   অনলাইন, অফলাইন, শেয়ার, কপি, সেটিংস, অ্যাপ, ফোন, নার্সারি, সিট, নেট, সেকেন্ড. Not allowed (a Bengali word is what people
   say): টার্ন → দান, প্লেয়ার → খেলোয়াড়, উইন → জেতা, মুভ → চাল, স্কিপ → ছেড়ে দেওয়া, গেম → খেলা (but "বোর্ড গেম" is fine).
7. **Short sentences, a little colour.** Idioms are welcome where they are natural: "জলের দরে", "চাই-ই", "দিব্যি",
   "ভাবাই যায় না?". Rhetorical questions and exclamations: sparingly.
8. Names after `-এর` / `-এ`: write `$1-এর` in a pattern; `reword.js` joins it in Bengali script (গোসাবার, সৌরভের).

Before and after (from the old files)

| Before | After | Why |
|---|---|---|
| তারপর থেকে তোমার প্রতিটি গাছ নিজের রঙের একটা করে বিনা পয়সার উপাদান হিসেবে গোনা হয়। | তারপর থেকে সারা খেলা ধরে প্রতিটা গাছ নিজের রঙের 1টা রসদ বিনা পয়সায় দেয়। | active voice; টা not টি; রসদ not উপাদান |
| নিজের দানে (turn) একটা কাজ করো: **উপাদান জোগাড়** (collect), **গাছ লাগানো** (cultivate)… | নিজের দানে একটাই কাজ: **রসদ তোলো**, **গাছ লাগাও**, নয়তো **কলম নাও**। | no English glosses; imperatives like a real rules sheet |
| মনে হচ্ছে উনি অফলাইন। ফিরে না আসা পর্যন্ত খেলা থেমে থাকবে। | মনে হচ্ছে ওর নেট গেছে। ও ফিরলে আবার খেলা চলবে। | how a friend says it |
| দানের পরামর্শ: প্রত্যেকের দানে সেরা ৩টি দান দেখাও | চালের পরামর্শ: প্রত্যেকের দানে সেরা 3টা চাল দেখাও | turn (দান) and move (চাল) were one word; digits |
| মনে করা হয়, পর্তুগিজরা ষোড়শ শতকে এ দেশে এনেছিল। | শোনা যায়, ষোলো শতকে পর্তুগিজরা এ দেশে এনেছিল। | spoken, not textbook |
| কাঁটাভরা পাতা… মিথিলার মাখনা ভৌগোলিক স্বীকৃতি (জিআই) পেয়েছে। | …মিথিলার মাখনা জিআই তকমা পেয়েছে। | the phrase Bengali news actually uses |

## 3. Desi Tadka (Hinglish)

**Voice:** the way young Indian friends text and talk: a natural Hindi–English mix in Roman script, with **Hindi sentence
flow**. English nouns go where people use them (game, round, points, bot, table, link, score); the verbs, the glue and
the word order are Hindi. Light and funny, never cringe.

Rules
1. **Hindi skeleton, English bricks.** "Pehle saamaan uthao, phir paudha lagao." Not "Collect elements, phir plant lagao".
   Test: read it aloud; if it sounds like an English sentence with one Hindi noun dropped in, rewrite it.
2. **tum** for the player (uthao, lagao, dabao, tumhari baari). Not aap (too formal for friends), not tu (too rough for
   strangers at a public table). *Open question:* the rest of the Desi site still says aap; see section 6.
3. **Dodge gender where you can't know it.** Player names can be anyone. Use ne-constructions ("Riya ne Dhoop uthaya"),
   ki/ka with a noun ("Riya ki baari", "Riya ki jeet"), or a neutral noun ("ab Riya ke garden mein mehmaan"). Never
   "Riya jeet gaya". Bots may be masculine.
4. **One spelling per word**, the common texting spelling: hai, hain, mein, nahi, kya, kaise, aur, pe (not par), toh,
   ho gaya, baari, saamaan, paudha / paudhe, pankhudi, zyada, abhi, sirf, bas. Double vowels only where people type them
   (aa, ee, oo in baari, saamaan, cheez).
5. **No Devanagari** except the game's wordmark. **No shudh Hindi:** "shuru" not "prarambh", "intezaar" not "pratiksha",
   "jeet" not "vijay".
6. **No cringe, no stereotypes.** No "yaar" or "bhai" as filler, no "jugaad", no aunty jokes, no fake accents, no
   filmi-dialogue parodies. Regional names and foods are facts with respect, not punchlines. One flourish per screen.
7. Errors are calm and short: "Abhi tumhari baari nahi hai." not "Arre ruko!"
8. Plain English is fine where Hinglish speakers would use it unchanged: "Last round!", "Max 3 cuttings", "Result dekho".

Before and after

| Before | After | Why |
|---|---|---|
| Tap elements to collect, or tap a plant to grow or reserve it. Outlined plants are affordable. | Saamaan dabao aur uthao, ya paudha dabao: lagao ya cutting rakho. Border wale paudhe abhi lag sakte hain. | the board was still English |
| Aapki baari | Tumhari baari | friends, not a bank |
| 8 bloom pe jeet, aur sabko shuru mein har element ka ek token. | 8 pankhudi pe jeet, aur shuru mein sabko har saamaan ek-ek. | game words in the look's own terms |
| **Gurpreet Kaur**, seed saver, visited **Riya**'s glasshouse (+3 bloom). | **Gurpreet Kaur**, desi beej wali, ab **Riya** ke garden mein mehmaan (+3 pankhudi). | Hindi flow, no gender guess |
| Wheat is pollinated by the wind. In April, Baisakhi celebrates the wheat harvest with bhangra in the fields. | Gehun ka pollen hawa udaati hai. April mein Baisakhi pe gehun ki fasal ka jashn khet mein bhangra ke saath hota hai. | stories were English too |
| Salah: achhe daav | Salah: achhi chaalein | one word for "move" (chaal) everywhere |

## 4. Names

Each look gets names **invented for its culture**: evocative, easy to say, not translated literally.

1. **Game name:** a place or idea players of that look know and like. Glasshouse is বাগানবাড়ি (an old garden house on the
   Ganga) and Lalbagh (Bengaluru's garden and its 1889 Glass House). Not "কাচঘর", not "Sheesha Ghar".
2. **Pieces and resources:** everyday words with a little charm: রসদ (provisions), কলম (a gardener's cutting), পাপড়ি for
   points; saamaan, cutting (as in "money plant ki cutting"), pankhudi.
3. **Tiers or ranks:** short (they sit on a 10 px chip), and they climb: চারা → বাহার → রত্ন; Ankur → Bahaar → Nageena.
4. **Characters:** fictional people with real-sounding names from different regions, faiths and walks of life in that
   look's world (both Bengals for Bangla; all of India for Desi). Roles are short and specific: সুন্দরবনের মৌলে,
   gajra wali. Never a real living person.
5. **Real things** (plants, places, foods) keep their real local names.

## 5. How to play

1. **Goal first.** The first line or slide says how you win.
2. **Short numbered steps, one idea each.** The board's rules card is a list in this order: goal, what a turn is, each
   action, limits, how ties break.
3. **Examples over abstractions.** "তিনটে আলাদা রসদ, নয়তো একই রসদ দুটো" beats "যে-কোনো তিন ধরনের উপাদান".
4. Slide titles are 2 to 4 words and fun where it is natural ("15 পাপড়ির দৌড়", "Paudhe se paudha sasta").
5. Same numbers as the English, from the engine's constants (`WIN`, `HAND_LIMIT`), never typed in by hand.

## 6. Glossaries

Shared site words

| English | বাংলা | Desi |
|---|---|---|
| game | খেলা ("বোর্ড গেম" as a compound) | game (khel in short headings) |
| turn | দান (তোমার দান) | baari (tumhari baari) |
| move | চাল | chaal |
| round | রাউন্ড | round |
| score, points | পয়েন্ট (a game's own unit where it has one) | points / score |
| bot | বট | bot |
| table | টেবিল | table |
| seat | সিট | seat |
| invite | ডাকো (verb); লিংক (the link) | invite (bhejo) |
| host | হোস্ট | host |
| player | খেলোয়াড় | player / khiladi |
| win / you win | জেতা / তুমি জিতলে! | jeet / Tum jeet gaye! |
| lose | হারা | haar |
| rematch | আরেকবার হোক | Ek aur baazi |
| watching | দেখছ | dekh rahe ho |
| tap | ছোঁও / ছুঁলেই | dabao |
| rules / how to play | নিয়ম / কীভাবে খেলবে | rules / kaise khelte hain |
| result | ফল | result |
| offline | অফলাইন / নেট গেছে | offline / net chala gaya |

Glasshouse

| English | বাংলা | Desi |
|---|---|---|
| Glasshouse (game) | বাগানবাড়ি | Lalbagh |
| element(s) | রসদ | saamaan |
| Sun, Rain, Soil, Wind, Moonlight | রোদ, বৃষ্টি, মাটি, হাওয়া, জ্যোৎস্না | Dhoop, Baarish, Mitti, Hawa, Chandni |
| Honey | মধু | Shahad |
| supply | ভাঁড়ার | bhandaar |
| collect | তোলো | uthao |
| plant / cultivate | গাছ / লাগাও | paudha / lagao |
| Seedling, Shrub, Rare bloom | চারা, বাহার, রত্ন | Ankur, Bahaar, Nageena |
| bloom (points) | পাপড়ি | pankhudi |
| cutting / blind cutting | কলম / না-দেখা কলম | cutting / surprise cutting |
| tray | ঝুড়ি | tokri |
| nursery | নার্সারি | nursery |
| naturalist (visitor) | অতিথি | mehmaan |
| grower | মালি | maali |
| journal | বাগানের খাতা | garden diary |
| season | মরসুম | flower show |

## 7. The site words: done (2026-12-22)

The site-wide words were rewritten under this guide; `docs/samples/site-words.md` shows 27 lines before and after.

Done
- **Bangla digits:** 0-9 everywhere in `web/looks.js`, `BLURB_BN` in `web/core.js` and the Bengali search pages
  (`tools/langpages.mjs`).
- **Bangla seat, invite, react:** আসন → সিট; নিমন্ত্রণ → ডাকো / লিংক; "একটা ইমোজি পাঠাও". দফা → রাউন্ড, নম্বর → পয়েন্ট.
- **Bangla turn and move:** দান only for a turn (তোমার দান), চাল for a move (clock, confirm bar, last move, the bot that
  plays for someone who dropped). "এক দান মোটামুটি 30 মিনিট" (wrong: it meant a whole game) → "একবার খেলতে মোটামুটি".
- **Desi aap → tum, par → pe:** every site line, including the weekly and daily cards, challenges, crews and errors.
- **Desi still English:** every lobby, table, results and invite line is now Hinglish; the site tour has Hinglish steps;
  the how-to frame ("1/7", "Chhodo", "Peeche", "Aage") follows the look in the tour, on game pages and in a game.
- **Desi home blurbs:** `BLURB_DESI` in `web/core.js`, shown on the home cards and in the lobby through `blurbFor(id)`.
- **Search pages:** Bengali descriptions and intros rewritten to read naturally (no "খেলার … খেলা", no কাচঘর); Hindi pages
  lightly fixed (no English gloss in brackets, सामान and पंखुड़ी to match the Desi Glasshouse).

Still open
- **Other games' boards:** `web/games/*/bangla.js` and `desi.js` are being rewritten game by game (দফা, উপাদান-style words,
  English glosses in rules cards, English Desi sentences). Site lines that name a game's own terms (quick-game notes,
  Bengali blurbs) use the terms those boards use today: রসদ, পাপড়ি, খ্যাতি, জোয়ার, তোরঙ্গ, প্যাঁচ, বনরক্ষী; fame, lehar,
  petiyan. Check them again when a game's words change.
- **Still English in every look:** the toast "Couldn't load How to play" in `web/room.js`, and the English-only text on the
  English game pages around the walkthrough (by design: those pages are the English versions).
- **Privacy and admin pages** stay English.

## 8. Decided by the owner (approved with the Glasshouse sample, 2026-12-22)

The owner approved the Glasshouse sample as written, so every choice below is now the rule for all games and the site. Use them; do not reopen them.

### Previously open

- **রসদ** for elements (was উপাদান). It is everyday Bengali ("রসদ জোগাড়"), but it means provisions; if it reads odd
  for sun and moonlight, the fallback is জিনিস.
- **ছোঁও** for tap. Warm and Bengali, but many Kolkata players say "ট্যাপ করো".
- **বাহার / রত্ন** for the middle and top tiers (was ঝোপ / দুর্লভ ফুল). ঝোপ means bush, which a lotus is not.
- **রাউন্ড** for round (was দফা, which reads more Bangladeshi or newspaper).
- **0-9 digits** in Bangla (see 2.5).
- **ও** for an absent player ("মনে হচ্ছে ওর নেট গেছে"): friendly, but some may prefer উনি.
- **tum** in Desi (see 3.2), and **pankhudi** for bloom (clear, but a little poetic for texting; "points" is the plain
  alternative).
- **"surprise cutting"** for a blind cutting: playful and clear to us; could read as too English.

## 9. Bangla: more points settled (2026-12-24)

From the pass that made all 22 games more Bengali. `docs/samples/bangla-pass.md` shows lines before and after.

**Spelling, one way everywhere:** পুরোনো (not পুরনো) · নিচে, নিচু (not নীচে) · পৌঁছোয়, পৌঁছোতে, পৌঁছোলে (not পৌঁছায়, পৌঁছতে) · হল
(not হলো) · যেকোনো · কুমারটুলি · রানিগঞ্জ.

**Lines after a bold name** must join into one sentence.
- "had no move and passed" is "চাল দেওয়ার মতো কিছু পেল না, দান ছেড়ে দিল।", never "কোনো চাল নেই" (**রিয়া** কোনো চাল নেই is broken).
- "One moment." is "একটু দাঁড়াও।", not "এক সেকেন্ড।"
- Endings are joined, never hyphenated: বাগবাজারে, কুমারটুলিতে, একডালিয়ায়.

**Waiting lines say something alive**, in the game's own scene, instead of "ও চাল দিলেই এখানে দেখতে পাবে": "কনসার্ট বাজছে, ওর
পালা উঠল বলে।" The offline line stays plain, because it is information the player needs.

**Idioms with one job each**

| Idea | Say |
|---|---|
| win outright | বাজিমাত; কেল্লা ফতে (an area is yours for good) |
| fight to a finish | এসপার-ওসপার |
| go bankrupt | লালবাতি জ্বালা |
| send to auction / counter-offer | নিলামে তোলা / দরাদরি করা |
| win a voter / take a rival's voter | ভোটার টানা / ভোটার ভাঙানো |
| the supply has run out | বাড়ন্ত |
| move troops at the end of a turn | রদবদল (never শেষ যাত্রা, which means a funeral) |

**Made-up places** get endings real places have: -ডাঙা, -তলা, -ঘাটা, -পুকুর, -বিল, -চর. Check each name before using it: no
place known for a crime or a tragedy.

**Blurbs and search pages** (`BLURB_BN`, `tools/langpages.mjs`) use the words the board uses. When a game's words change, change
these too: Nightfeast's still said রান্নার ভোজ and চাখনা long after the board said ভোজ and পাঁচমিশালি.

**Approved by the owner (2026-12-24), do not reopen:** the Marchmoor region names, and রদবদল, এসপার-ওসপার, বাজিমাত, মজুরের দল,
দরাদরি করো and ভোটার টানো.
