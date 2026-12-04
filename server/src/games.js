// Registry of playable games. Each module is a pure rules engine exporting:
// meta, setup(seats), actor(state), isOver(state), view(state, seat), applyMove(state, seat, move),
// botMove(state, seat), ranking(state), and optionally pass(state).
import * as glasshouse from '../../web/games/glasshouse/engine.js';

export const GAMES = { glasshouse };
