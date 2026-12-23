# Open Seat Games: notes for Claude

Browser board games with friends or bots: mostly original, plus a "Popular board games" section with familiar rules. Live: https://csesayanju.github.io/openseatgames/
Read `docs/MAP.md` before searching the code: it says which file does what.

## Rules
- The owner sets secrets (ADMIN_KEY) themselves. Never read, ask for or handle secrets.
- Give the owner commands in **PowerShell**.
- Commit as the noreply author, with the message ending in the Co-Authored-By line:
  `git -c user.name=csesayanju -c user.email=30983416+csesayanju@users.noreply.github.com commit -F <msgfile>`
- Do not `npm install` new packages; there are no build tools. Plain ES modules, no framework.
- Games are original, except in the Popular section (`popular: true` in `FIND`, `web/core.js`), where familiar rules are
  allowed. A commercial game's name, art or rules text never is, there or anywhere else (page text, metadata, search words).
- Keep line endings as they are (some files are CRLF). Edit with exact anchors; check syntax with `node tests/syntax.test.mjs` (plain `node --check` misses errors in these module files).
- Every visible word lives in three looks: English, Desi (Hinglish) and Bangla.
  Site words: `web/looks.js` (EN, DESI, BN). Game words: `web/games/<id>/desi.js` and `bangla.js`.

## Commands (run from D:\OpenSeatGames)
- `node tools/test.mjs` : all tests. Starts and stops a local game server for the server test.
- `node tools/check.mjs [--look bangla] [--game id]` : plays every game to the end with bots through
  the local server, checks the results and lists leftover English for that look.
- `node tools/release.mjs "message"` : tests, stamps, commits, pushes, publishes the site and waits
  until it is live. Add `--server` to deploy the game server too.
- Local site: preview "openseat-web" (port 8000). Local server: `npx wrangler dev --port 8787` in server/.

## Habits that save time and tokens
- Use the scripts above instead of driving the browser. Use the browser only for how something looks.
- Read only the files the map points to; the big ones are split by area.
- After changing a game's `meta`, the stamp step regenerates `web/games/meta.js`.
