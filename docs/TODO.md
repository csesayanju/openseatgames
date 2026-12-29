# Open Seat Games: next ToDo (December 2026)

From a read-only review with three lenses: growth, the play experience and the platform. Evidence was spot-checked against the code.
Most valuable first. Size: S = under a day for one builder, M = a few days, L = a week or more.
**Files** shows what each item touches. Items whose files don't overlap can run in parallel.
`web/looks.js` is shared: when two parallel items both add words there, add them in separate blocks and merge them one after the other.
🟡 = the owner needs to decide before or during the build.

| # | What | Why (evidence) | Size | Files |
|---|---|---|---|---|
| 1 | **Faster first game.** Give a default name ("Player 7"), skip the name pop-up when a player taps Play vs bots, and add a one-tap Quick start that reuses the last bots, level and side. | A new visitor sees two pop-ups before the first move: a name pop-up whose name is `required` (`web/home.js:90-111`), then `askBots` (`home.js:44-88`). The funnel tracking can measure the change. | S | `web/home.js`, `web/looks.js` |
| 2 | **Friendly "busy today" screen.** Turn failed Durable Object calls into a 503 with Retry-After, and show "busy today, back after 05:30 IST" in all three looks. | `docs/SCALING.md` says only that joins fail when a limit is hit. The calls to Room and Lobby in `server/src/index.js` have no catch around them, so players see a broken table. | S | `server/src/index.js`, `web/room.js`, `web/home.js`, `web/looks.js` |
| 3 | **WhatsApp button on the results panel**, with the challenge link. | The results panel shares only through `navigator.share` with `.catch(() => {})` (`web/room.js:300`), so on desktop and in-app browsers sharing fails silently. WhatsApp sits only in the lobby (`room.js:380`). | S | `web/room.js` |
| 4 | **Play the weekly Loomhall game to the end in a browser.** Add `check.mjs --weekly` (seeded deal, score saved, board shown), then do one hand-played run on a phone. | This known loose end is the main return loop (`server/src/weekly.js`), and the path has never been verified end to end. | S | `tools/check.mjs` |
| 5 | **Stats cut back on their own near the limit.** Once the estimate passes about 60%, `this.stat` records only 1 in N events. | Rows written run out first, and stats rows compete with table saves. The estimate (`server/src/stats.js:133-141`) only feeds the admin page. | S | `server/src/stats.js` (needs `release --server`) |
| 6 | **Fix the service-worker cache and pre-cache the app shell.** Store pages without their query, limit the number of cached entries, and add core JS and CSS to the install list. | `page()` (`web/sw.js:15-24`) stores every `?s=`, `?create=` and `?beat=` URL as a separate entry, and `CACHE = 'osg-1'` is never cleared. Only 3 files are pre-cached (`sw.js:6`), which slows repeat visits on weak networks. | S | `web/sw.js` |
| 7 | **Make Glasshouse Medium weaker than Hard.** Use a per-game slip, or have Medium pick from the top 4–5 moves, and add a Medium-vs-Hard win-rate test. | A known loose end: one `SLIP = {easy:.6, medium:.25, hard:0}` covers all games (`web/games/levels.js:4`), and Glasshouse's move scores are bunched close together. | S | `web/games/levels.js`, `tests/levels.test.mjs` |
| 8 | **Screen-reader labels in the player's look.** Pass the board's aria-labels through the look words. | All 10 views hard-code English aria-labels (52 in total), for example `glasshouse/view.js:72,127`. Bangla and Desi players hear English. | M | `web/games/*/view.js`, `desi.js`, `bangla.js` |
| 9 | **Announce moves and support keyboard play.** "Your turn", the opponent's move and score changes go to the live region, and every board can be played with Tab and Enter. | Only Nightfeast sets `aria-live` (`nightfeast/view.js:126`). There are few tabindex or keydown handlers in the boards. | M | `web/room.js`, `web/games/*/view.js` (do after #8) |
| 10 | **Phone pass on the boards** at 360 px wide, portrait and landscape: 44 px hit areas, text at least 12 px, reduced motion in each game's CSS. | The 44 px minimum covers only site buttons (`platform.css:484-489`). Game CSS uses small fixed cells and 9–11 px text, mostly in glasshouse, kitefall and loomhall. | M | `web/games/*/*.css` |
| 11 | **All 10 games in the weekly rotation.** Keep the seeded random state inside the game state for emberdeep, kitefall, steamreach and footlight. | A known loose end: `WEEKLY_GAMES` lists 5 games (`server/src/weekly.js:4`), and `seeded()` applies only at setup (`index.js:589`). This doubles the weekly variety. | M | 4 `engine.js`, `server/src/weekly.js`, their tests |
| 12 | 🟡 **A daily return hook**: a "today's deal" or "beat your best" card at the top of the home page, using `seeded()`. Also a "Rematch the crew on WhatsApp" nudge. | There is no daily reason to come back: no streak, no daily game, no notifications (the reviewer found no push code). **Decide:** a daily game next to the weekly one, or streaks? | M | `web/home.js`, `server/src/weekly.js`, `server/src/index.js` (after #1, #2, #11) |
| 13 | ✅ (December 2026: by hand, from the admin page) **Back up Stats and the weekly board.** An export route that needs the admin key, plus a weekly GitHub Action that keeps the export as a private artifact. | These live only in Durable Objects. The uptime and test workflows check only that the server is up, so one bad change could wipe them. **Owner:** set the repo secret yourself and choose how long artifacts are kept. | M | `server/src/index.js`, `.github/workflows/backup.yml` (after #2) |
| 14 | 🟡 **A Hindi (Devanagari) look**, a fourth look next to EN, Desi and BN. | A known loose end: the `web/hi/` search pages open the Hinglish look, so Hindi searchers get only half a match. **Decide:** is a fourth look worth it, and who checks the Hindi? | L | `web/looks.js`, new `web/games/*/hindi.js`, `tools/langpages.mjs` |
| 15 | 🟡 **Workers Paid ($5/month)** when the admin estimate passes about 60% on busy days. | This is in `docs/SCALING.md`, and no code change is needed. Do this before trimming further. **Owner:** watch the estimate, then upgrade in the Cloudflare dashboard. | S | none |

## Watch, don't build yet
- **Rate limits per isolate.** The `overLimit` windows are per isolate (`server/src/index.js:68`), and over-cap WebSocket messages are still billed (`index.js:477-479`). If Workers Logs show abuse, move the create limit into the Lobby, next to the admin lockout.
- **Bot games without a connection.** The engines are pure code, so they could run in the browser with no server. Bot games would then work offline and use none of the free plan. Size L. Reconsider after #6, and if #5 or #15 shows the limits are tight.

## Suggested first batch (parallel, no shared files)
- **#1 Faster first game**: `web/home.js`, `web/looks.js`
- **#4 Weekly Loomhall browser check**: `tools/check.mjs`
- **#5 Stats cut back near the limit**: `server/src/stats.js`
- **#7 Glasshouse Medium**: `web/games/levels.js`, `tests/levels.test.mjs`

Next: #3 and #6 (in `room.js` and `sw.js`, so they are free once #1 lands), then #2 (shares `home.js` and `looks.js` with #1).
Release the batch together: `qa` first, then `node tools/release.mjs "..." --server`, because #5 changes the Worker.
