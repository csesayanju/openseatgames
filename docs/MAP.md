# Code map: where things live

Read this first, then open only the file you need.

## Website (`web/`, published to GitHub Pages)

| File | What it holds | Look here for |
|---|---|---|
| `app.js` (~50 lines) | Start-up and routing: home page or a table room (`#CODE`) | page switching, tour button, service-worker registration |
| `core.js` (~240) | Shared data and helpers used by every part | `GAMES` list and `loadGame`, `FIND` filters, `LOOKS`, `BEST_BOTS`, `SIDES` (Fogbound sides), `timeFor` (minutes per player count), storage (`lsGet`/`lsSet`, keys start `osg-`), `toast`, challenges (`setChallenge`, `challengeFor`), crews (`crews`, `rememberCrew`), invite links (`tableLink`, `gameLink`: game page + `?s=` tag), recent tables, your-turn alert, the sound panel, the Install button, `W` (words of the look on screen) and `showLook` |
| `home.js` (~220) | The home page: today's deal card (`#pf-daily`, under Quick start) and the weekly card (`#pf-weekly`), both from one `/api/weekly` call; | game cards and groups (Popular first: `popular: true` in `FIND`, then light and deep), filters (`applyFinder`), Play vs bots picker (`askBots`), name pop-up (`askName`), open tables list, join by code, Continue strip, Your crews (`crewsHTML`), arrivals from game pages (`?create=`, `?bots=`, `?beat=` challenge) |
| `room.js` (~800, loaded when a table opens or the home page is idle) | A table room: one big `roomView(code)` | WebSocket `connect`/reconnect, `onState`, lobby (`renderLobby`, `skinPicker`, `inviteTools`), results panel (`renderResults`, `shareResult`; the weekly or daily line, a daily table's `room.weekly.week` starts with `d`), reactions (`showReaction`), move clock and last-move highlights (`renderTurn`, `markLast`), confirm-each-move bar (`sendMove`, `askConfirm`), sounds and screen-reader announcements (`sounds`, `announce`, `scoreNews`), suggested moves (`renderHints`), wrong-code screen (`showMissing`) |
| `looks.js` | All site words in EN, DESI and BN; look picker; theme colours | any visible site text (add a word to all three) |
| `platform.css` | Site styles (one file, sections by feature) | layout and look styles |
| `tour.js`, `pagetour.js` | Site tour and how-to-play slides engine; game pages' slides | |
| `phone.js` | A table on a phone (560px and less): the board's parts shared out over tabs at the bottom so a move fits on one screen, and the map that gives way (`TABS`; a new game needs a line there, and its small sizes at the end of its stylesheet). `tests/phone.test.mjs` checks both | |
| `core.js`: `seg`, `flip` | One choice out of a few side by side, and an on/off switch: the bots dialog (`askBots` in home.js) and the waiting room (`renderLobby` in room.js) are made of them. Tables start private (`listed: false`); `helpFor` is the help against bots: off, moves or coach |
| `dock.js` | A laptop: when the row with the confirm button (`.primary` or `.go` in an act row) is off the screen, a copy of it floats at the bottom edge and presses the real one |
| `night.js` | Game night: its words (and the big screen's) in three looks, the game picker (`askNight`, `planChips`), the running score (`scoreHTML`). The server keeps the evening: `server/src/night.js` (`room.night`; messages `night`, `next`). `tests/night.test.mjs` | |
| `tv.js` | The big screen (`#CODE~TV`): a watcher (`&tv=1&by=<device>`, never sent a hand, can't move). It is the table's host when that device opened the table on it ("Host on this screen", `tvBy`), was handed it (`tvhost`) or is the host's own: then it has the host's buttons (`tvTools` in room.js, `TV_CAN` on the server) and the phones have none. It that shows the board as large as fits (`fit`), with whose turn, news, score and QR beside it. Parts only a player needs: `OFF` | |
| `replay.js` | "What happened": the others' moves since yours, played again on the real board from the tables this device was sent (`tape`, `playBack`) | |
| `demo.js` | "Watch a round": a game plays itself on its real board (finger, one line a step). Opens on the first game on a device, from How to play, and on the game page. Games that have one: `games/demos.js` | |
| `web/review.js, reviewwords.js, reviewworker.js, analyse.js` | the game review: screen, words, worker, and the analysis (playouts by the game bots). games/redeal.js deals what a player could not see again; a new game needs a rule there |
| `sfx.js`, `music.js` | Sound effects and live music (Web Audio, no files) | |
| `homeart.js` | Home page art: `dailyArt` (sunrise), `weeklyArt` (night arena), `heroArt` (table with an open seat), `GROUP_ART`; ornaments change with the look | |
| `art.js`, `qr.js` | Card art, QR codes | |
| `stats.js` | Anonymous visits (`trackVisit`, with the `?s=` link tag) and funnel steps (`track`: create, invite, resultshare) | |
| `sw.js`, `offline.html`, `manifest.webmanifest`, `icon-*.png` | Installable app and offline page | |
| `<id>/index.html` | Each game's how-to-play page (SEO, share image `og-<id>.png`) | |
| `privacy/` | What is counted, how long it is kept, opt-out, "Forget this device" (`/api/forget`) |
| `bn/`, `hi/` | Bengali and Hindi game pages, made by `tools/langpages.mjs` | never edit by hand |
| `scores.js` | The score sheet in the results: `SHEETS[game]` (rows that must add up to `ranking()`) and `WORDS[game]` (row names in three looks). A new game needs both; `tests/scores.test.mjs` checks them |
| `games/meta.js` | Generated by `tools/meta.mjs` from each engine's `meta` | never edit by hand |
| `games/together.js` | Helpers for games where seats pick at the same time: `stillToPick`, `hidePicks` (see "Picks at the same time") |
| `games/trade.js`, `games/tradeview.js` | Trading between players: offer rules (pure, also run by the server) and the trade panel (see "Trading between players") | |
| `games/levels.js` | Bot levels: `levelMove(game, state, seat, easy/medium/hard)`, used by the server and `tests/levels.test.mjs`. `first` is the gentle level of your first game of a title (`newTo` in core.js; slips by game in `FIRST_SLIP`, checked by `tests/first.test.mjs`); winning it and playing again moves the bots up |
| `games/scenery.js` | Drawn landscape for boards that are maps: `put('house', x, y)` pieces (houses, temples, trees, boats, hills), `curve`, `road`, `river`, `bridges`, `field`, `scatter`. Colours are `--sc-…` variables set in each game's stylesheet, per look and for dark mode. A game's own `map.js` places them (footlight, floodward, hopnight, masterhall, pollbury): a wide and a tall shape of the same map, with HTML signs on top so the print never shrinks | |
| `games/reword.js` | Swaps English board text for a look's words (`reword`, `swapper`) | |
| `games/panes.js` | `const $ = panes(el)`: a board's `[data-r]` parts, redrawn only when their HTML changes. Every `view.js` uses it; set parts with `innerHTML`/`textContent` | |
| `coach.js`, `games/learn.js`, `rules.js`, `rules/` | Learning a game: the short guide (goal, your turn, the end; `CARD`), the coach above the board in a guided first game (`?learn=<id>`; `LESSON` says which How to play slide explains each kind of move) and the rulebooks (`rules/?game=<id>`, rules read off the game's own board). A new game needs a `CARD` and a `LESSON` entry | `tests/learn.test.mjs` |
| `games/pages.js` | Renamed games: the id stays, the name and page address change (Ironvale became Sootwater: id `ironvale`, page `sootwater/`). `pageOf(id)` gives the page; the old addresses send people on | |
| `games/motion.js` | Movement: `fly`, `float`, `bump`, `tumble`. A board calls them in `happened(before, after)`; off with reduced motion | |
| `games/moves.js` | What boards share for movement and your turn: `mover(el, { you, keep, show })` finds the new log lines and calls `show(entry, kit)`; `turnOf(...)` makes the answer of `turn()` | |
| `games/demokit.js` | Helpers for the demo scripts: names, steady chance, `others(...)` | |
| `games/keys.js` | Keyboard play: `keyboard(el, TAPS)` makes a board's tap targets reachable with Tab and played with Enter/Space, and keeps focus on the board across redraws (`data-nokey` leaves one out) | |

### A game: `web/games/<id>/`
| File | What it holds |
|---|---|
| `engine.js` | Rules, pure code also run by the server: `meta` (incl. `times` per player count), `setup(seats, rnd, {quick})` (`meta.quick` times for the 4 long games), `actor`, `isOver`, `view`, `applyMove`, `botMove`, `rankMoves` (all 10; bot levels pick from it), `suggest`, `ranking` |
| `view.js` | The board. `mount(el, ctx)` returns `{update, error, destroy, word, detail(rankRow), note()}`; player rows carry `data-seat` (reactions float there) |
| `view.js` `turn()` | Optional: `{ id, text, el }` while it is your move. room.js then shows the banner, sets `.pf-mine` (what can be tapped glows) and scrolls to `el` |
| `howto.js`, `lore.js` | Rule slides and story text |
| `demo.js` | The script of the self-playing demo (`script(look)`: state and steps), checked by `tests/demo.test.mjs` |
| `desi.js`, `bangla.js` | Look words for the board (exact texts, sentence patterns, single words) |
| `<id>.css` | Board styles |

### Picks at the same time (optional `actors`)
For games where several seats pick in secret and the picks are shown together (one round, nobody waits for a turn).
A game opts in by exporting `actors(state)`; without it the server uses `actor(state)` exactly as before.
- `actors(state)`: every seat that may move **now**, usually the seats still to pick this round. `[]` or `null`: nobody
  (also when the game is over). A seat leaves the list when its pick is in, so a bot or stand-in picks once a round.
- `actor(state)`: still export it, as the first of `actors()` or null, for tools and tests that step one seat at a time.
- `applyMove(state, seat, move)`: store the pick. When the last pick is in, resolve the round right there (show the
  picks, score, start the next round). Refuse a seat not in `actors()` with "It isn't your turn.".
- `view(state, you)`: never send another seat's pick before the round resolves; show only that it is in.
  `you` is null for a watcher. Keep the picks shown after a round in public state (the test game's `shown`).
- `botMove` / `rankMoves` / `suggest` must not read other seats' hidden picks (bots get the full state).
- Helpers in `web/games/together.js`: `stillToPick(picks)` (seats whose pick is null) and `hidePicks(picks, you)`
  (own pick, `true` for "picked", null for "still to pick").
- A game that also has ordinary turns (Shoalhold) returns that one seat from `actors()` and sets `oneByOne: true` in
  its view for that part, so the site shows whose turn it is and not who has picked.

```js
import { stillToPick, hidePicks } from '../together.js';
export const actors = s => (isOver(s) ? [] : stillToPick(s.picks));
export const actor = s => actors(s)[0] ?? null;
export function applyMove(s, seat, m) {
  if (!actors(s).includes(seat)) return "It isn't your turn.";
  s.picks[seat] = m.n;
  if (!stillToPick(s.picks).length) { s.shown = s.picks; s.picks = s.picks.map(() => null); s.round++; /* score it */ }
  return null;
}
export const view = (s, you) => ({ ...s, picks: hidePicks(s.picks, you) });
```
The reveal: a view may return `reveal(): { id, pane, gain }` (round number, its own last-round panel, your points). `room.js` shows a copy of the panel after each round until Continue. While it, or the guide, is open the page sends `{ t: "reading", on }` and the server holds the bots (only when one person sits with bots; at most 3 minutes).

What the platform does for such a game (`server/src/turns.js`, the Room, `web/room.js`): takes a move from any seat in
`actors()` (others get an error with `code: 'turn'`); runs one clock per seat (`r.at`: a seat still picking keeps its
clock when others pick; a new round starts every clock); bots, stand-ins for dropped players and the move timer act per
seat, each only for its own pick; `r.last` names each pick's seat. The snapshot carries `room.together`,
`room.actors` (everyone on move), `room.actor` (you if you are on move, else the first) and `room.due` (your deadline,
or the first person's). The site shows "Waiting for 2 players…" after your pick and who has picked (never what).
A full test game: `tests/engines/highpick.js` (highest unique number wins), run by the server only with `TEST_GAMES=1`.

Games: tidemark, fogbound, emberdeep, kitefall, nightfeast, glasshouse, ironvale, steamreach, loomhall, footlight. Popular section: farholm, railspan, tilewick, marchmoor, deedham, pollbury.

### Trading between players
For games where the player on turn offers goods to the table and everyone answers at once (Farholm, Deedham; made to be reused).
`web/games/trade.js` is the rules part and `web/games/tradeview.js` the panel. Goods are any ids with counts: `{ wood: 2 }`.
- Engine: put `openOffer(from, seats, give, get, out)` in the state as `offer` (first check `badOffer(give, get)` and
  `covers(stock, give)`; `out` lists seats that can't trade, answered "no" for them). While it is open, `actors(state)`
  returns `traders(offer, isBot)`: all who still have to answer, plus the offerer, who may settle or call it off early.
- `answer(offer, seat, move, stock, kinds)` stores `{ a: 'yes' | 'no' }` or `{ a: 'counter', give, get }` and returns an error
  text or null. The move is in the answering seat's words (`give`: what that seat would hand over); it is kept in
  `offer.answers` from the offerer's side, like the offer itself.
- `deals(offer)` lists what the offerer can accept: `[{ seat, give, get, counter }]`. Check both stocks again, then
  `handOver(from, to, bundle)` each way and clear `offer`. Limit offers per turn in the engine.
- Nobody can stall the table: each seat on move has its own clock, and `botMove` must answer "no" (or call the offer off)
  for a person who is away, never trade for them.
- View: `tradeDesk({ kinds: [{ id, name, icon }], words })` keeps what the player is composing. Draw `composer({ have, rates,
  offersLeft, bankWhy })` and `offerBox({ offer, you, name, token, have })`, put `TRADE_CSS` in a `<style>`, and hand taps on
  `data-t` to `tap(dataset)`: it returns null, `{ redraw: true }` or `{ move }`. Moves are `offer`, `answer`, `deal`, `close`
  and `bank`. `TRADE_WORDS` is the English; a look passes the same keys in its own words.
- Deeds and money (Deedham): a kind with `one: true` is a single thing, drawn as a tile to tap on or off, and one with
  `money: true` gets steps of 1 and 10. Such games also need the words in `ONE_WORDS`. Optional: `ask` (what the others
  hold, so only those tiles are offered), `notes` (a mark per tile, such as its owner), `skip(seat)` (leave out seats that
  were never asked) and `tradeDesk({ same: true })` (a counter-offer starts from the whole offer).

## Game server (`server/`, Cloudflare Worker)
| File | What it holds |
|---|---|
| `src/index.js` | HTTP API (`/api/rooms`, `/api/health`, `/api/hit`, admin), the Room (one per table: seats, moves, bots and bot `level`, move `timer`, stand-in bots for dropped players (`dueAt`, `noteGone`), last move, rematch, `switch`, `react`, `side`), the Lobby of open tables |
| `src/games.js` | Which engines the server runs (imports `web/games/<id>/engine.js`); `useTestGames` adds the test game `highpick` when `TEST_GAMES=1` |
| `src/names.js` | Public names: `cleanName` / `badName` (abusive words in English, Hindi, Bengali; whole-word list for short ones) |
| `src/turns.js` | Who is on move and when: `actorsOf` (one seat, or several in a game with `actors`), per-seat clocks (`nextClocks`) and deadlines (`seatDue`) |
| `src/social.js` | The admin's social page (`web/admin/social/`): posts made by hand, each with its own link tag, and how many people it brought. Never posts anywhere |
| `src/backup.js` | The admin's backup and restore (`/api/admin/backup`): every stats table and the boards. A new stats table or column goes in its `TABLES` (checked by `tests/backup.test.mjs`) |
| `src/undo.js` | Taking back a move: `quiet` (the move showed its player nothing hidden), `watchChance`, `keep`. An engine can add `export const undo = { never: [move kinds], ignore: [hidden fields] }`: `never` for a move whose answer tells you something, `ignore` for hidden parts whose change tells nobody anything. Allowed until someone else moves; alone with bots also after their answer (not in the weekly or daily) |
| `server/src/record.js` | the record of a game (first position, moves, seeds of any chance), sent to the table when it is over |
| `src/guard.js` | Game-loop guards: moves tried on a copy (`tryMove`), bot turn with fallbacks (`botTurn`), `safely`, stall detection |
| `src/lockout.js` | Admin key lockout: 5 wrong keys per address in 15 min, or 100 in total in an hour, lock for an hour (state in the Lobby) |
| `src/weekly.js` | Weekly challenge and daily game ("Today's deal"): week and game (`weekOf`), day in India and its game, never the weekly one (`dayOf`, changes 18:30 UTC), board ids `w154` / `d2026-12-17` (`PERIOD_RE`), seeded deal (`seeded`), best scores kept in the Lobby under `wk:<id>` (`saveScore`, `topScores`; only today's and yesterday's daily boards are kept), reports and admin hide (`reportScore`, `boardFor`, `hideScore`) for both boards. In `src/index.js`: `/api/weekly` also carries `daily`; a room made with `daily: true` is a weekly-style room whose `weekly` is the day's id |
| `src/stats.js` | Anonymous visits, play time, link sources and the funnel (`events` table; `report()` feeds `web/admin/`) |
| rate limits | `overLimit` in `src/index.js`: per-address windows in memory, a minute and an hour (make tables, join, read, counts), with room for 300 phones on one Wi-Fi; 40 messages per 10 s per connection |
| `wrangler.jsonc` | Worker settings; `ALLOWED_ORIGINS`. Local tests run with `BOT_DELAY_MS=40`, `AWAY_MS=2000`, `TIMER_UNIT_MS=50`, `TEST_GAMES=1` |

## Tools and tests
| Path | Use |
|---|---|
| `tools/test.mjs` | All tests (starts a local server when needed) |
| `tools/ogimages.mjs` | Share pictures for game pages (`og-<id>.png`); a new game needs a tagline there. `tests/seo.test.mjs` checks every public page: title and description length, links, pictures, structured data, sitemap | |
| `tools/perf.mjs` | Loading and redraw speed on a slowed-down phone: `node tools/perf.mjs --game farholm,glasshouse`. `tools/browser.mjs` is the hidden browser it shares with `check.mjs` | |
| `tools/check.mjs` | Every game played to the end in a hidden Edge/Chrome; results and leftover English. `--weekly [game\|all]` and `--daily [game\|all]` play the weekly challenge or today's deal from its home card on a server of its own |
| `tools/demos.mjs` | Plays "Watch a round" in a hidden browser: `node tools/demos.mjs --game deedham --look bangla --size 1280x800 --theme dark` |
| `tools/crowd.mjs` | Crowd test: many phones on one Wi-Fi sit, play, lose the Wi-Fi and return (`--phones 300`); `--live` tries the real server without starting games |
| `tools/release.mjs` | Test, stamp, commit, push, publish, wait until live (`--server` deploys the Worker too) |
| `tools/langpages.mjs` | Writes the Bengali and Hindi game pages (`web/bn/`, `web/hi/`), hreflang links and sitemap entries; the words live in this file (stamp runs it) |
| `tools/stamp.mjs`, `tools/meta.mjs` | Cache-busting `?v=` stamps; regenerate `games/meta.js` |
| `tools/uptime.mjs` | Live check (site, game page, deep health, a real table); run by `.github/workflows/uptime.yml` every 30 min, which opens/closes an `uptime` issue |
| `tools/devserver.mjs` | Start/stop the local game server for scripts |
| `tests/<id>.test.mjs` | Bot-vs-bot rule tests per game (Glasshouse has two: `engine.test.mjs`, and `glasshouse.test.mjs` for a seat with no move) |
| `tests/fairness.test.mjs` | Every seat wins its fair share (Medium bots), bots never make illegal moves, games never stall (full and quick) |
| `tests/imports.test.mjs` | home/room/app import every core.js name they use |
| `tests/syntax.test.mjs` | Every script parses (pipes each to Node as a module; plain `node --check` misses errors here) |
| `tests/aria.test.mjs`, `tests/keyboard.test.mjs` | Boards drawn in Node on a stand-in page (`tests/board-page.mjs`): labels in the Bangla look, and every tap target reachable by keyboard |
| `tests/server.test.mjs` | End-to-end multiplayer test against the local server (including picks at the same time with `highpick`) |
| `tests/undo.test.mjs`, `tests/scores.test.mjs` | Every game: only quiet moves can be taken back; score sheets add up and have names in all looks |
| `tests/together.test.mjs`, `tests/engines/highpick.js` | Picks at the same time: who is on move, per-seat clocks, hidden picks; the test-only game |
| `.claude/agents/` | The team: builder, reviewer (read-only), qa (runs the checks), ux-designer (how it feels), game-artist (art inside the games), writer, bangla-writer |

See also `docs/SCALING.md` (free-plan limits and what uses them).
