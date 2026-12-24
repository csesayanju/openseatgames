import * as glasshouse from '../../web/games/glasshouse/engine.js';
import * as tidemark from '../../web/games/tidemark/engine.js';
import * as fogbound from '../../web/games/fogbound/engine.js';
import * as emberdeep from '../../web/games/emberdeep/engine.js';
import * as kitefall from '../../web/games/kitefall/engine.js';
import * as ironvale from '../../web/games/ironvale/engine.js';
import * as nightfeast from '../../web/games/nightfeast/engine.js';
import * as loomhall from '../../web/games/loomhall/engine.js';
import * as footlight from '../../web/games/footlight/engine.js';
import * as steamreach from '../../web/games/steamreach/engine.js';
import * as dawnchalk from '../../web/games/dawnchalk/engine.js';
import * as floodward from '../../web/games/floodward/engine.js';
import * as glimpse from '../../web/games/glimpse/engine.js';
import * as hopnight from '../../web/games/hopnight/engine.js';
import * as shoalhold from '../../web/games/shoalhold/engine.js';
import * as masterhall from '../../web/games/masterhall/engine.js';
import * as farholm from '../../web/games/farholm/engine.js';
import * as railspan from '../../web/games/railspan/engine.js';
import * as tilewick from '../../web/games/tilewick/engine.js';
import * as marchmoor from '../../web/games/marchmoor/engine.js';
import * as deedham from '../../web/games/deedham/engine.js';
import * as pollbury from '../../web/games/pollbury/engine.js';

export const GAMES = { glasshouse, tidemark, fogbound, emberdeep, kitefall, ironvale, steamreach, nightfeast, loomhall, footlight, dawnchalk, floodward, glimpse, hopnight,
  shoalhold, masterhall,
  farholm,
  railspan,
  tilewick,
  marchmoor,
  deedham,
  pollbury };

// A test-only game (tests/engines/highpick.js: picks at the same time). Tables can use it only on a server started
// with TEST_GAMES=1 (tools/devserver.mjs does); it is never listed on the site.
import * as highpick from '../../tests/engines/highpick.js';
export function useTestGames(env) { if (env && env.TEST_GAMES === '1' && !GAMES.highpick) GAMES.highpick = highpick; }
