// Helpers for games where several seats pick in secret at the same time and the picks are shown together
// (the `actors(state)` contract: see docs/MAP.md, "Picks at the same time"). Pure code, shared by server and browser.

/** The seats still to pick: every seat whose pick is null or missing. Use it as the game's `actors(state)` list. */
export const stillToPick = picks => picks.flatMap((p, i) => (p === null || p === undefined ? [i] : []));

/** The picks as one seat may see them before they are shown: its own pick, `true` for a seat that has picked
 *  (but never what), null for a seat still to pick. `you` is null for a watcher, who sees no pick at all. */
export const hidePicks = (picks, you) => picks.map((p, i) => (p === null || p === undefined ? null : i === you ? p : true));
