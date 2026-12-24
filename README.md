# Open Seat Games

[![tests](https://github.com/csesayanju/openseatgames/actions/workflows/tests.yml/badge.svg)](https://github.com/csesayanju/openseatgames/actions/workflows/tests.yml) [![uptime](https://github.com/csesayanju/openseatgames/actions/workflows/uptime.yml/badge.svg)](https://github.com/csesayanju/openseatgames/actions/workflows/uptime.yml)

Board games with friends, in the browser: many of our own design, and a Popular section with familiar rules in our own words, worlds and art. Start a table, share the 4-letter code, and everyone plays from their own phone or computer. No accounts.

**Play:** https://csesayanju.github.io/openseatgames/

Games so far:

- **Glasshouse**: botanical engine-building for 2–4 players, with bots.
- **Tidemark**: market trading for 2–4 players, with bots. Every sale sinks that good's price and lifts the others.
- **Fogbound**: hidden movement for 2–5 players, with bots. One smuggler in the fog against the harbour patrol.
- **Emberdeep**: push-your-luck mining for 2–5 players, with bots. Dig for gems one card at a time; four cracks and the tunnel caves in.
- **Kitefall**: trick-taking for 2–4 players, with bots. Sealed bids, a gust colour that beats the rest, and points only for hitting your bid exactly.
- **Farholm** (Popular section): island trading and building for 2–4 players, with bots. Roll for goods, trade with everyone at once, and keep an eye on the gale.
- **Marchmoor** (Popular section): conquest with dice for 2–5 players, with bots. Place troops, march on your neighbours, hold whole provinces, and never sit out: a beaten player comes back.
- **Deedham** (Popular section): buying, building and trading streets in a market town for 2–6 players, with bots. Secret auctions, open trades, and nobody is ever knocked out.
- **Pollbury** (Popular section): a small-town election for 2–5 players, with bots. Answer the town's silly questions, win voters door by door, and hold districts for their votes.

New visitors get a short **site tour** (7 slides, numbered, with Skip) the first time they open the home page on a device. The **Tour** button in the header, or "Take the site tour" in the footer, replays it. During a game the header button reads **How to play** and opens illustrated rule slides for that game (7 each, drawn in the game's own colours). Each slide lights up the part of the real board it's about (the river, the map, the supply…) with the picture beside it. They open by themselves the first time a device plays that game. Each game's slides (picture, text and board location) live in `web/games/<id>/howto.js`; `web/tour.js` shows them. The "How to play" pages show the same picture slides (`web/pagetour.js`), each one beside the rule on the page that it pictures; it opens on a device's first visit to any of them and the page's Tour button replays it. The tour engine lives in `web/tour.js`.

Games have **sound effects** (`web/sfx.js`), made on the fly with the Web Audio API, so there are no sound files. Each game's `view.js` exports `sfx(entry)` to pick a sound for each new log entry; the site adds your-turn, start, win/lose, button and error sounds. Each game also has its own **background music** (`web/music.js`), composed live the same way: a calm C major greenhouse for Glasshouse, a bouncy market tune for Tidemark, a slow, misty D minor night for Fogbound, a dripping A minor mine for Emberdeep and a breezy G major hillside for Kitefall. Each loops a chord progression with an improvised tune on top, and plays only while a game is on screen. The "Sound on / Muted" button in the header opens a small panel with a tick box and a Volume slider for sound effects (default 70%) and for music (default 40%); the same controls sit on the home page and in the lobby, all kept in sync and remembered per device.

Any table can turn on **suggested moves** (a tick box when you start a table, or the host's switch in the lobby). Each player then sees the 3 best moves the bot would consider on their turn, with a Play button. Suggestions only use what that player can see.

## How it fits together

```
web/                    static website (GitHub Pages)
  index.html, app.js    start-up; core.js, home.js, room.js hold the site (see docs/MAP.md)
  platform.css          site styles
  config.js             address of the game server
  games/<id>/engine.js  the game's rules: pure code, also run by the server
  games/<id>/view.js    the game's board in the browser
server/                 game server (Cloudflare Worker + Durable Objects)
  src/index.js          one Room per table code, plus a Lobby of open tables
  src/games.js          which games the server can run
tests/                  rules test and an end-to-end multiplayer test
```

The server is the referee. It keeps the real game state, checks every move, plays the bots, and sends each player only what they're allowed to see (hidden cards stay hidden). Players keep a random id in their browser, so a dropped connection or a page reload puts them back in their seat.

### Adding a game

1. Write `web/games/<id>/engine.js` exporting `meta`, `setup(seats)`, `actor(state)`, `isOver(state)`, `view(state, seat)`, `applyMove(state, seat, move)`, `botMove(state, seat)` and `ranking(state)`. Optionally export `suggest(state, seat)` returning up to 3 `{move, text}` for the suggested-moves panel.
2. Write `web/games/<id>/view.js` exporting `mount(element, ctx)` that returns `{update(snapshot), error(), destroy()}`.
3. Register it in `server/src/games.js` and in `GAMES` near the top of `web/core.js` (see `docs/MAP.md`).

## Run it locally

```
cd server
npm install
npx wrangler dev --port 8787
```

In another terminal, serve the website and open http://localhost:8000:

```
python -m http.server 8000 --directory web
```

Add `?profile=alice` / `?profile=bob` to the address to play as different people in one browser.

Tests and checks (they start a local game server themselves):

```
node tools/test.mjs                 # all tests
node tools/check.mjs --look bangla  # play every game to the end in a hidden browser
node tools/release.mjs "Summary"     # test, stamp, commit, publish, wait until live (--server: deploy the Worker too)
```

## Deploy

1. `cd server`, then `npx wrangler login` and `npx wrangler deploy`. Note the `https://open-seat-games.<subdomain>.workers.dev` address it prints.
2. Put that address in `web/config.js`.
3. Check `ALLOWED_ORIGINS` in `server/wrangler.jsonc` matches the website's address.
4. Publish the site: `node tools/stamp.mjs`, commit, then `git subtree push --prefix web origin gh-pages`. GitHub Pages serves the `gh-pages` branch. The stamp adds a fresh `?v=` to every script and stylesheet link so browsers load the new files together (otherwise a browser can mix new scripts with old cached styles).

Live now: site at https://csesayanju.github.io/openseatgames/, game server at https://open-seat-games.open-seat-games-server.workers.dev. Server changes need `npx wrangler deploy` again; site changes go live on push.
