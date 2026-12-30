// What stands on each island, so every stop has a face of its own, and what swims between them. Decoration only.
// Classic: a northern sea of old wrecks and bird rocks. Desi: the Andamans. Bangla: the Sundarbans.
/** This game's own pieces, for sceneDefs. The feet are at 0,0. */
export const PIECES_FB = {
  stack: '<path class="s" d="M-13 0l3-20 5-9 6 5 4-6 6 12 3 18z"/><path class="n k2" d="M-5-29-3-12l5-8M7-14 5 0"/><path class="k" d="M-16-27q3-4 5 0 3-4 5 0M8-32q3-4 5 0 3-4 5 0" stroke-width="1.5"/>',
  rocks: '<path class="s" d="M-15 0q-2-9 6-10 6 1 7 10zM-1 0q0-13 8-13 8 2 9 13z"/><path class="n l3" d="M-12-5q1-4 5-4l-1 9zM3-7q1-5 5-5l-1 12z"/>',
  arch: '<path class="s" d="M-19 0l2-20q3-9 12-10H8q9 3 10 12l2 18H9l-2-10q-5-8-12-1L-6 0z"/><path class="l2" d="M-14-26q8-8 24-4l4 4-14-1z"/>',
  ribs: '<path class="d2" d="M-17 0q-4-20 6-27l2 2q-7 8-4 25zM-7 0q-3-24 5-31l2 2Q-5-20-3 0zM5 0q0-22 6-28l2 2Q8-19 9 0zM15 0q-1-16 4-22l2 2q-3 8-2 20z"/>',
  bell: '<path class="s" d="M-10 0v-26h20V0z"/><path class="r" d="M-13-26 0-39l13 13z"/><path class="d" d="M-6-7v-13q6-6 12 0v13z"/><path class="y" d="M-4-10q1-9 4-9t4 9zM-1.5-10h3v3h-3z"/><path class="wt" d="M-20 1q5-5 10 0t10 0 10 0 10 0v4h-40z"/>',
  lamp: '<path class="t" d="M-1.5 0v-28h3V0z"/><path class="t" d="M0-29h11v2H0z"/><path class="g" d="M7-25h8l1 9H6z"/><path class="r2" d="M6-26l5-4 5 4z"/><path class="t" d="M-6 0l5-9 2 1-4 8z"/>',
  mast: '<path class="t" d="M-1.5 0v-38h3V0zM-10-29h20v2h-20z"/><path class="r" d="M1.5-38l13 4-13 5z"/><path class="g" d="M-10-27h7v6h-7zM3-27h7v6H3z"/><path class="k" d="M-10-28-1 0M10-28 1 0"/>',
  wreck: '<path class="t" d="M-20-8l33-9 8 6Q18 0 6 1h-18z"/><path class="n k" d="M-12-5l28-7M-8-1l25-6"/><path class="t" d="M-3-12l-7-24 3-1 7 24zM8-15 5-28l2.5-.600L11-16z"/><path class="w" d="M-9-33l12 7-8 10z"/>',
  crown: '<path class="s" d="M-20 0v-17h5v4h4v-4h4v-9h4v4h6v-4h4v9h5v4h4v-4h4V0z"/><path class="d" d="M-4 0v-8q4-5 8 0v8z"/><path class="l2" d="M-20 0q-3-8 3-9 5 2 4 9zM12 0q0-8 6-8 6 2 4 8z"/><path class="g" d="M-2-19h4v4h-4z"/>',
  tower: '<path class="t" d="M-11 0l4-24h3L-8 0zM11 0 7-24H4L8 0z"/><path class="n k" d="M-9-4 6-16M9-4-6-16"/><path class="w" d="M-10-24h20v-9h-20z"/><path class="r" d="M-14-32 0-43l14 11z"/><path class="g" d="M-5-31h4v5h-4zM2-31h4v5H2z"/>',
  seal: '<path class="s" d="M-19 0q2-7 14-7T17 0z"/><path class="ds" d="M-13-6q0-7 8-8 7 0 10-7 4-5 8-2l3 2-3 2q0 10-8 13zM-15-5l-5-4 1 6z"/><path class="n k" d="M12-21h.1" stroke-width="2.5"/>',
  heron: '<path class="k" d="M-2 0v-12M3 0v-12" stroke-width="1.6"/><path class="s" d="M-12-13q3-9 12-9 3 0 5-9 1-6 6-6l8 3-8 1q-2 14-5 17-6 6-18 3z"/><path class="ds" d="M-12-13q4-6 12-6l-3 6q-5 2-9 0z"/>',
  logs: '<path class="t" d="M-18-2l32-9 2 6-32 9zM-13-12l24 6-1 5-25-6z"/><path class="n k" d="M-10-3l18-5M9-13l5-6"/>',
  barrels: '<path class="t" d="M-15-1q-3-7 0-14h10q3 7 0 14zM1-1q-3-7 0-14h10q3 7 0 14zM-7-15q-3-6 0-13H3q3 7 0 13z"/><path class="n k" d="M-16-5h12M-16-11h12M0-5h12M0-11h12M-8-19H4M-8-25H4"/>',
  anchor2: '<path class="ds" d="M-2-34h4v4a4 4 0 0 1 0 1v3h6v4H2v16q8-1 9-9l-4 1 6-9 6 9-4-1Q13 2 0 3q-13-1-15-18l-4 1 6-9 6 9-4-1q1 8 9 9v-16h-6v-4h6v-3z"/>',
  shell: '<path class="s" d="M-16-3Q-15-17 0-19 15-17 16-3 8 3 0 0-8 3-16-3z"/><path class="n k" d="M-10-5-6-15M-4-4-2-17M4-4 2-17M10-5 6-15"/><circle class="w" cx="0" cy="-2" r="3.5"/>',
  pots: '<path class="t" d="M-17-1v-10q7-8 14 0v10zM1-1v-10q7-8 14 0v10z"/><path class="n k" d="M-17-7h14M-13-1v-12M-7-1v-12M1-7h14M5-1v-12M11-1v-12"/><circle class="r" cx="-2" cy="-17" r="4"/>',
  coral: '<path class="r" d="M-13 0q-1-9-6-12l3-2q3 2 5 7 0-9-3-14h4q3 6 3 14 4-3 4-8h3q1 9-6 13v2zM3 0q2-8-1-13l3-2 3 7q1-9 6-13l2 3q-5 5-5 11l5-3 1 3-8 7z"/>',
  posts: '<path class="t" d="M-15 0v-17h5V0zM-2 0v-21h5V0zM11 0v-15h5V0z"/><path class="n k" d="M-12-13q6 9 12 1 7 8 13 2" stroke-width="2"/><path class="s" d="M-15-17h5v3h-5zM-2-21h5v3h-5zM11-15h5v3h-5z"/>',
  reeds: '<path class="l2" d="M-14 0q0-14-6-20 9 5 9 20zM-6 0q0-20-3-26 7 8 6 26zM3 0q0-17 5-23-1 9-1 23zM10 0q1-12 8-17-4 8-5 17z"/><path class="t" d="M-11-24h3v8h-3zM5-26h3v8H5z"/>',
  mangrove: '<path class="k" d="M-15 0q2-9 9-12M-9 0q2-8 5-12M-1 0v-13M8 0Q7-8 3-12M15 0Q13-9 6-12" stroke-width="2"/><path class="l2" d="M-17-13q-4-9 5-12 3-9 12-7 9-3 11 6 8 3 4 11-6 5-15 2-10 4-17 0z"/><path class="l" d="M-11-18q0-8 8-8 6-4 11 2 3 6-3 7-8 3-16-1z"/>',
  volcano: '<path class="s" d="M-27 0q12-7 18-29h16Q14-8 27 0z"/><path class="r" d="M-9-29H7q0 8-3 9l-2 8-4-9-3 5q-4-6-4-13z"/><path class="n a" d="M-3-31q-10-6 0-13 7-6 1-12 13 2 9 13-3 6 3 9-5 6-13 3z"/>',
  elephant: '<path class="ds" d="M-16 0v-12q0-10 13-11 13 0 14 8 1 9 6 8l1 3q-9 3-10-7l-2 2v9H1v-7h-9v7z"/><path class="s" d="M0-20q8-3 8 5-3 6-8 3z"/>',
  turtle: '<path class="l" d="M-20-3l6-4 3 4-7 4zM9-6l9-3 3 3-4 3-8 0zM4-1l6 4-4 2-6-5z"/><path class="l2" d="M-14-3Q-12-14 0-14T13-3Q0 1-14-3z"/><path class="n k" d="M-7-4l2-8M5-4 3-12M-12-6h23"/>',
  tiger: '<path class="tg" d="M-15 0l1-10q3-5 13-5h6q1-6 7-6 7 0 6 6 0 5-6 5l-2 10H6l-1-6h-11l-3 6zM-15-9q-6-3-4-9l2 1q-1 4 4 5z"/><path class="n k" d="M-9-14l1 6M-4-15l1 6M2-15v6M8-19l2 3M13-20v3" stroke-width="1.8"/>',
  croc: '<path class="l2" d="M-26 0q8-9 18-8l3-3 3 3 3-3 3 3 13 1 11-2q1 4-3 5L8 0l1 2H4L3 0h-12l-1 2h-5l1-2z"/><path class="w" d="M11-4l3 2 2-2 3 1 2-2"/>',
  whale: '<path class="b1" d="M-34 0q2-19 25-20Q12-20 20-6q5 3 6-4-6-3-5-9l7 4 7-5q1 8-5 11Q29 0 24 0z"/><path class="b2" d="M-33-2q14-3 28 2z"/><path class="n k3" d="M-15-22q-1-8-7-9M-15-22q1-9 7-9"/><circle class="b2" cx="-22" cy="-9" r="1.8"/>',
  dolphin: '<path class="b1" d="M-24 0q4-17 20-18l5-6 2 7Q17-14 19-2l7 2-9 3-2 6-2-10Q6-9-6-8-14-8-17-1z"/>',
  tentacle: '<path class="b1" d="M-20 0q-6-16 4-26 8-5 9 2-5-3-7 3-3 9 3 21zM-3 0q-2-24 9-33 9-4 9 4-6-4-9 3Q0-14 6 0zM16 0q1-14 9-17 6 0 4 5-4-2-5 3l1 9z"/>',
  ray: '<path class="b1" d="M-24-4Q-8-6 0-16 8-6 24-4 10 0 3 0q0 9 6 15Q-3 9-3 0-10 0-24-4z"/>',
  shoal: '<path class="b1" d="M-22-4q6-5 12 0l4-3v6l-4-3q-6 5-12 0zM-4 6q6-5 12 0l4-3v6L8 6q-6 5-12 0zM4-10q6-5 12 0l4-3v6l-4-3q-6 5-12 0z"/>',
};
const S = {
  '': 'stack reeds coral light barrels ribs light heron bell lamp stack windmill mast wreck rocks crown tower seal logs church stack anchor2 arch hut shell pine house rocks pots coral flat posts hall',
  desi: 'gate mill crown palm coral crown nouka mangrove hut mangrove peak palm elephant house palm hut turtle coral shell nouka volcano volcano heron peak light palm house turtle coral hut heron mangrove light',
  bangla: 'chala croc hut stall mangrove reeds hall chala heron tower hut banana heron flat palm tiger tower mangrove tiger hut tower mangrove temple nouka reeds turtle boat house palm light mangrove logs temple',
};
/** The landmark of island i, and how big it is drawn. */
const BIG = { church: 0.62, hall: 0.68, peak: 0.6, temple: 0.72, mill: 0.62, gate: 0.72, windmill: 0.72, boat: 0.85, nouka: 0.72, volcano: 0.8, chala: 0.8, croc: 0.8, light: 0.95, house: 0.95, flat: 0.95, hut: 0.95, stall: 0.95 };
export const landmark = (look, i) => { const k = (S[look] || S['']).split(' ')[i]; return [k, BIG[k] || 0.85]; };
/** Who swims by, in the widest open water. */
export const SWIM = { '': ['whale', 'tentacle', 'shoal', 'dolphin', 'shoal', 'dolphin'], desi: ['whale', 'ray', 'shoal', 'dolphin', 'ray', 'shoal'], bangla: ['dolphin', 'croc', 'shoal', 'nouka', 'dolphin', 'shoal'] };
