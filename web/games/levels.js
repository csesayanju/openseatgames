// Bot levels. Hard plays the bot's best move every time. Medium sometimes (slip) takes one of the next few
// moves (span) in the bot's own ranking; Easy often takes any move from it. Used by the game server and tests.
export const BOT_LEVELS = ['easy', 'medium', 'hard'];
/** Your first game of each title: gentler than Easy, so that somebody who has just read the rules has an even chance or
 *  better (tests/first.test.mjs). In a team game it is the other way round: your teammates play their best. A share of
 *  the bots' moves (FIRST_SLIP, by game id) is any move of their ranking, the others are Easy's. */
export const FIRST = 'first';
const FIRST_SLIP = { '*': 0.7, emberdeep: 0, hopnight: 0, tilewick: 0.45, shoalhold: 0.5, railspan: 0.5, masterhall: 0.5, dawnchalk: 0.5, farholm: 0.55, tidemark: 0.55, pollbury: 0.55 };
const BASE = { easy: { slip: 0.6, span: Infinity }, medium: { slip: 0.25, span: 3 }, hard: { slip: 0, span: 1 } };
// Per-game changes to BASE, by game id, so Hard beats Medium in about 60-70% of two-player games (tests/levels.test.mjs
// checks the gaps). Close move scores need more slips; a clear ranking needs fewer, or Medium is far weaker than Hard.
export const LEVEL_TUNE = {
  dawnchalk: { easy: { slip: 0.6, span: 12 }, medium: { slip: 0.4 } }, // a puzzle on one shared deal: Easy slips among the top dozen, not anywhere
  emberdeep: { medium: { slip: 0.08 } }, // a clear ranking: one slip in 12 already costs Medium most games
  floodward: { easy: { slip: 0.4, span: 4 } }, // a team game: Easy teammates still win now and then
  fogbound: { medium: { slip: 0.3 } }, // roles are lopsided: Hard beats Easy only ~75%, so Medium sits halfway
  footlight: { medium: { slip: 0.13 } },
  glasshouse: { medium: { slip: 0.4 } },
  ironvale: { medium: { slip: 0.4 } },
  kitefall: { medium: { slip: 0.5, span: 5 } }, // mostly luck: Hard beats Easy only ~72%, so Medium sits halfway
  loomhall: { medium: { slip: 0.35 } },
  nightfeast: { medium: { slip: 0.35 } },
  steamreach: { medium: { slip: 0.3 } },
  glimpse: { easy: { slip: 0 }, medium: { slip: 0 } }, // each level is its own bidder (botMove reads the level)

  masterhall: { easy: { slip: 0.4, span: 8 }, medium: { slip: 0.2 } }, // Easy also plans one move, not the round (botMove reads the level)

  farholm: { easy: { slip: 0.42, span: 8 }, medium: { slip: 0.28, span: 4 } }, // many small moves a turn: a few slips cost a lot. Easy also never offers a trade
  railspan: { easy: { slip: 0.5, span: 8 }, medium: { slip: 0.03 } }, // Medium doesn't see rivals coming, Easy joins its tickets one by one (botMove reads the level)
  tilewick: { easy: { slip: 0.4, span: 20 }, medium: { slip: 0.25, span: 6 } }, // a long list of close moves: slips reach further; only Hard looks a turn ahead (botMove reads the level)
  marchmoor: { easy: { slip: 0.45, span: 8 }, medium: { slip: 0.25, span: 3 } }, // Hard looks three conquests ahead, Medium two, Easy one (botMove reads the level)

  pollbury: { easy: { slip: 0.3, span: 8 }, medium: { slip: 0.04 } }, // several steps a turn, so slips add up; only Hard plays its whole turn out first (rankMoves reads the level)
};

/** How often a level slips and how far down the ranking it may go, for this game. */
export function levelTune(g, level) {
  const t = LEVEL_TUNE[g.meta && g.meta.id];
  return { ...(BASE[level] || BASE.hard), ...(t && t[level]) };
}

/** The move a bot of this level makes. Falls back to the best move when a game has no ranking. */
export function levelMove(g, s, seat, level = 'hard', rnd = Math.random) {
  if (level === FIRST) {
    if (g.meta.coop) return levelMove(g, s, seat, 'hard', rnd);
    const id = g.meta.id, slip = id in FIRST_SLIP ? FIRST_SLIP[id] : FIRST_SLIP['*'];
    if (rnd() < slip && typeof g.rankMoves === 'function') { const r = g.rankMoves(s, seat, rnd, 'easy'); if (r && r.length > 1) return r[Math.floor(rnd() * r.length)].m; }
    return levelMove(g, s, seat, 'easy', rnd);
  }
  // a game may play each level its own way instead (Hopnight: Easy goes biggest, Medium reads the crowd, Hard each seat)
  if (typeof g.levelMove === 'function') return g.levelMove(s, seat, level, rnd);
  const { slip, span: reach } = levelTune(g, level);
  if (!slip || typeof g.rankMoves !== 'function' || rnd() >= slip) return g.botMove(s, seat, rnd, level);
  const r = g.rankMoves(s, seat, rnd, level);
  if (!r || r.length < 2) return g.botMove(s, seat, rnd, level);
  const span = Math.min(reach, r.length);
  return r[1 + Math.floor(rnd() * (span - 1))].m;
}
