// Games whose page address isn't their id: the id stays for good (saved scores, stats and tables use it), the name and
// the page can change. The old address (web/<id>/) sends people on; tools/langpages.mjs writes those pages.
export const PAGE = { ironvale: 'sootwater' }; // renamed December 2026: another game already had the first name
export const pageOf = id => PAGE[id] || id;
