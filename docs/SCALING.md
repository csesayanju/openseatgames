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

## What things cost (roughly)

| Activity | DO requests | Rows written |
|---|---|---|
| A move (person or bot) | ~1.3 (an alarm or a message, plus broadcasts) | ~2 (save + alarm) |
| A game vs bots, ~60 moves | ~80 | ~130 |
| Someone opening the site (counted once per page per 30 min) | ~1 | ~3 |
| Home page open, refreshing open tables | 1 per 15 s, 1 per minute after 3 idle minutes, none after 15 | 0 |

So the free plan holds very roughly **600–800 finished games a day** plus a few thousand visits. Rows written run
out first. The admin page shows an estimate ("Free plan · today") from the site's own counts; it can't see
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
