// The kites on the cards of Kitefall, each drawn as cut paper: four for every look, one for each colour, flying over a
// little land with a longer tail of bows the higher the card's number. Colours come from the card (--c in kitefall.css).
const p = (c, d) => `<path class="${c}" d="${d}"/>`;
const DRAW = {
  kite: p('a', 'M31 11 47 32 31 60 15 32z') + p('b', 'M31 11 47 32H31zM31 60 15 32h16z') + p('d', 'M31 26l6 6-6 9-6-9z') + p('s', 'M31 11v49M15 32h32'),
  swallow: p('b', 'M31 33 21 60l-7 3 8-31zM31 33l10 27 7 3-8-31z') + p('a', 'M31 15Q20 13 6 28q12-3 18 6l7 12 7-12q6-9 18-6Q42 13 31 15z') + p('d', 'M31 21q5 5 3 14l-3 7-3-7q-2-9 3-14z') + p('e', 'M27 18.500h.1M35 18.500h.1') + p('s', 'M12 25q7-2 13 4M50 25q-7-2-13 4'),
  box: p('b', 'M17 18l8-6h24l-8 6zM41 18l8-6v14l-8 6zM41 44l8-6v14l-8 6z') + p('a', 'M17 18h24v14H17zM17 44h24v14H17z') + p('d', 'M25 18h8v14h-8zM25 44h8v14h-8z') + p('s', 'M17 32v12M41 32v12M49 26v12'),
  sled: p('a', 'M20 13h22l9 17-8 28H19l-8-28z') + p('b', 'M20 13h7l-3 45h-5l-8-28zM35 13h7l9 17-8 28h-5z') + p('d', 'M27 45h3v8h-3zM33 45h3v8h-3z') + p('d', 'M31.5 21l3 5 5 1-4 4 1 6-5-3-5 3 1-6-4-4 5-1z') + p('s', 'M11 30l20 32 20-32'),
  patang: p('a', 'M31 10 51 34 31 56 11 34z') + p('b', 'M31 10 51 34H11z') + p('d', 'M31 18l9 11H22z') + p('d', 'M31 50l8 14H23z') + p('s', 'M31 10v46M11 34q20-24 40 0'),
  tukkal: p('b', 'M31 28 13 14q-6 18 6 30zM31 28l18-14q6 18-6 30z') + p('a', 'M31 10q9 9 9 22t-9 28q-9-15-9-28t9-22z') + p('d', 'M31 21q5 6 0 13-5-7 0-13z') + p('e', 'M16 24h.1M46 24h.1M17 34h.1M45 34h.1') + p('s', 'M31 10v50'),
  tara: p('b', 'M31 9l21 38H10z') + p('a', 'M31 63 10 24h42z') + p('d', 'M31 23l11 6v13l-11 6-11-6V29z') + p('a', 'M31 29l2.5 4.5 5 1-3.5 4 .5 5-4.5-2-4.5 2 .5-5-3.5-4 5-1z') + p('s', 'M31 9v14M31 48v15M10 24l10 5M52 24l-10 5'),
  cheel: p('a', 'M31 27Q18 10 4 25q10 0 12 7 5-1 7 4 4-1 5 5l3 9 3-9q1-6 5-5 2-5 7-4 2-7 12-7Q44 10 31 27z') + p('b', 'M31 47l10 16-6-2-4 4-4-4-6 2z') + p('d', 'M31 16q5 3 4 9l-4 9-4-9q-1-6 4-9z') + p('e', 'M29.5 21h.1M33 21h.1') + p('s', 'M10 24q8 0 14 7M52 24q-8 0-14 7'),
  petkata: p('a', 'M31 10 50 34 31 60 12 34z') + p('b', 'M31 10 50 34q-19-9-38 0z') + p('d', 'M12 34q19 13 38 0l-6 8q-13 7-26 0z') + p('s', 'M31 10v50') + p('d', 'M31 54l6 10H25z'),
  maach: p('b', 'M31 48l13 17-13-5-13 5zM15 30 6 40l12-1zM47 30l9 10-12-1z') + p('a', 'M31 9q17 9 15 25-2 12-15 19-13-7-15-19Q14 18 31 9z') + p('e', 'M25 21h.1M37 21h.1') + p('d', 'M31 13q5 3 6 5H25q1-2 6-5z') + p('s', 'M20 30q5 5 11 0 6 5 11 0M22 38q4 4 9 0 5 4 9 0M31 27v24'),
  dhaus: p('a', 'M13 14h36l4 20-22 28L9 34z') + p('b', 'M13 14h36l1.5 8h-39zM9 34h44l-6 7H15z') + p('d', 'M31 24l7 5-7 5-7-5z') + p('d', 'M31 45l5 5-5 6-5-6z') + p('s', 'M31 14v48M13 14l18 20 18-20') + p('b', 'M8 34l-4 9 7-3zM54 34l4 9-7-3z'),
};
/** Where the bows sit: down a tail that swings to the left of the lower number. */
const TAIL = Array.from({ length: 7 }, (_, i) => [27 - i - Math.sin(i * 1.5) * 6, 63 + i * 3.8]);
export function kiteArt(kind, v = 0) {
  const n = Math.max(1, Math.min(6, Math.ceil(v / 2)));
  return `<svg class="kf-art" viewBox="0 0 60 85" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="c" d="M-4 24q6-8 13-3 8-6 13 3zM42 13q4-6 10-2 7-4 12 2z"/><path class="g" d="M0 74q16-9 32-3t28-5v20H0z"/><path class="g2" d="M0 80q20-7 34-1t26-2v9H0z"/><path class="t" d="M31 60Q${TAIL.slice(0, n + 1).map(q => q.map(x => x.toFixed(1)).join(' ')).join('L').replace('L', ' ')}"/>${TAIL.slice(0, n).map(([x, y], i) => `<path class="${i % 2 ? 'b' : 'a'}" d="M${x.toFixed(1)} ${y.toFixed(1)}l-4-1.800v3.600zl4-1.800v3.600z"/>`).join('')}<g class="k">${DRAW[kind] || DRAW.kite}</g></svg>`;
}
