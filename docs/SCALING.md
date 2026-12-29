# Running on Cloudflare's free plan

The game server is one Cloudflare Worker with three kinds of Durable Object: a **Room** per table, one **Lobby**
(open tables, weekly and daily boards, admin lockout) and one **Stats** store. The free plan's daily limits that matter
(checked December 2026; they reset at 00:00 UTC, and past a limit further operations of that kind fail):

| Limit (free plan, per day) | Amount | What uses it here |
|---|---|---|
| Worker requests | 100,000 | every API call and table join |
| Durable Object requests | 100,000 | every call into a Room, the Lobby or Stats; each alarm (bot move, timer); incoming WebSocket messages count 1 per 20 |
| Durable Object rows written | 100,000 | each table save (one per move), each `setAlarm`, each stats row and its index rows |
| Durable Object storage | 5 GB total | tables (deleted 2 days after the last move), stats (90 / 180 days), weekly boards (3 weeks), daily boards (today's and yesterday's) |

Sources: [Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/),
[Durable Objects limits](https://developers.cloudflare.com/durable-objects/platform/limits/),
[Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/).

Each table is its own object and only wakes for a move, so tables don't slow each other down. Duration (13,000 GB-s a
day) is hardly used, because sleeping tables aren't billed. **Once the rows-written limit is passed, objects can't even
start until the reset, so tables being played stop too.**

## How many phones at once (measured December 2026 with `tools/crowd.mjs`)

| | Free plan | Paid plan ($5 a month) |
|---|---|---|
| One evening of 3 hours, comfortable | **80 phones** | 300 on one Wi-Fi (tested), more over several |
| Most, with nothing else happening that day | about 100-140 | limited by the venue's Wi-Fi, not by the plan |

- A phone at a table uses about **230-360 rows an hour**: its share of the moves (a save per move, 2 when a bot or a move
  clock waits), and about 9 each time it sleeps or loses the Wi-Fi and comes back. 100,000 / 360 = 277 phone-hours a day.
- On one Wi-Fi all phones share one address, so the rate limits count them together. They have room for 300 phones
  that all lose the Wi-Fi and return within two seconds. (Before December 2026 it was about 60.)
- 300 phones at 75 tables played on one ordinary PC; the real server was tried with 50 (seats and emojis only).
- Cloudflare's guide figure for the shared Lobby and Stats objects is 1,000 requests a second each. Tables don't wait for Stats.

## What things cost (counted on a test server)

| Activity | DO requests | Rows written |
|---|---|---|
| A move | 1/20, or ~1.3 for a bot (its alarm) | 1, or 2 when a bot or a move clock waits for it |
| A game vs bots, ~60 moves | ~80 | ~130 |
| A game started and finished, besides its moves | ~4 | ~8 |
| Joining and leaving a table | ~3 | 6, and 3 more in the middle of a game |
| Someone opening the site (counted once per page per 30 min) | ~1 | 4 |
| Home page open, refreshing open tables | 1 per 15 s, 1 per minute after 3 idle minutes, none after 15 | 0 |

So the free plan holds very roughly **600-700 finished games against bots a day** plus a few thousand visits. Rows
written run out first. The admin page shows an estimate ("Free plan · today") from the site's own counts; it can't see
everything, so treat it as a guide.

## Already done to stretch it

- Home page refreshes the open-tables list every 15 s (was 5 s), slows down when idle, stops after 15 minutes.
- The Worker reuses the open-tables list for 4 s and the weekly board for 20 s. Today's deal (the daily game) rides on
  the same `/api/weekly` answer and the same Lobby call, so the home page makes no extra Durable Object call for it.
  A finished daily game writes its board once, like a weekly one; a day's first score also lists the daily boards
  and deletes all but today's and yesterday's.
- An idle table no longer rewrites its clean-up alarm on every move.
- A page view is counted once per page per 30 minutes per browser.
- Rate limits (see `overLimit` in `server/src/index.js`) stop scripts from burning the daily allowance.

## When the estimate passes ~60% on busy days

1. **Upgrade to Workers Paid ($5/month)**: far larger allowances (and pay-as-you-go beyond), no code change.
   Cloudflare dashboard → Workers & Pages → Plans.
2. Or trim further: count fewer visits (stats are optional: `this.stat` can be sampled), refresh the open-tables
   list less often (`nextIn` in `web/home.js`), or slow bots slightly (`BOT_DELAY_MS`) — fewer alarms per minute
   doesn't change alarms per game, so this only helps peak load, not daily totals.
3. Watch the uptime issue: when a limit is hit, the deep health check (`/api/health?deep=1`) answers 503 with
   `busy: true` and the uptime check opens an issue.

## What players see when a limit is hit

Every call from the Worker to a Room, the Lobby or Stats goes through `viaDO` (`server/src/busy.js`). If the call
throws or answers 5xx, the API answers **503** with `Retry-After` (seconds until 00:00 UTC) and
`{busy: true, retryAt}`, with the usual CORS headers. The failure goes to the Workers logs only (`problem: "busy"`),
not to the Stats store, which may be the part that is down. No extra Durable Object calls are made.

- **Starting a table** (with friends, vs bots, Quick start, weekly): a "Busy today" panel on the home page says when the
  server opens again, in the player's own time (`05:30 am IST` for players in India), in all three looks.
- **Home page**: the same panel replaces the open-tables list; the list is asked again only every 10 minutes.
- **Joining or rejoining a table**: a browser can't see why a WebSocket failed, so after a failed connect the room
  asks `GET /api/rooms` (at most every 20 s). If that says busy, the table is replaced by the panel with
  Try again and All games; it reconnects quietly every 10 minutes (or just after the reset), with no fast loop.
- There is no offline vs-bots mode yet (bot games run on the server), so the panel doesn't offer one.

## Backups

- **By hand:** the admin page's Backup card saves everything kept (stats, reports from tables, boards, social posts) in one
  file, and puts back whatever is missing from such a file (`server/src/backup.js`). It never overwrites or deletes, and
  stops after 15,000 rows a day so it can't use up the games' allowance.
- **Cloudflare's own:** SQLite objects can be taken back to any moment of the last 30 days (point-in-time recovery).
  Nothing here calls it yet: it needs a small change to the server when it is ever needed.
- Never put a backup in this repository or in a GitHub Action's files: the repository is public.
