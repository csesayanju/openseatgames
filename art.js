// Scene illustrations for each game, drawn as SVG: shown on the game's home page card and in the
// banner of its How to play page. Each sits at the right of a coloured gradient, under the title.
// Games without one yet just show their gradient.

const glass = 'fill="rgb(255 255 255 / .13)" stroke="rgb(255 255 255 / .8)" stroke-width="1.6" stroke-linejoin="round"';
const rib = 'stroke="rgb(255 255 255 / .55)" stroke-width="1.1" fill="none"';

export const ART = {
  // A night market: three lit stalls under a string of lanterns, and the moon.
  hopnight: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <circle cx="206" cy="20" r="9" fill="#FFF1C9"/><circle cx="202" cy="17" r="8" fill="#141228" opacity=".55"/>
    <path d="M58 14Q100 34 142 16T226 40" fill="none" stroke="rgb(255 255 255 / .6)" stroke-width="1.1"/>
    ${[[74, 21, '#FFB347'], [96, 25, '#FF7A6B'], [120, 23, '#FFD86B'], [146, 15, '#7FD8C4'], [172, 17, '#FF7A6B'], [198, 27, '#FFB347']].map(([x, y, c]) => `<circle cx="${x}" cy="${y + 7}" r="9" fill="${c}" opacity=".22"/><rect x="${x - 4}" y="${y + 2}" width="8" height="10" rx="3.5" fill="${c}"/>`).join('')}
    ${[[70, '#FF7A6B'], [122, '#FFD86B'], [174, '#7FD8C4']].map(([x, c]) => `<rect x="${x + 3}" y="58" width="38" height="28" fill="#FFE3A6" opacity=".9"/><path d="M${x + 3} 58v30M${x + 41} 58v30" stroke="#3A2A4A" stroke-width="2"/><path d="M${x} 58l5-13h34l5 13z" fill="${c}"/><path d="M${x + 11} 58l3-13h7l-1 13zM${x + 27} 58l-1-13h7l3 13z" fill="#fff" opacity=".75"/><rect x="${x + 1}" y="74" width="42" height="14" rx="1.5" fill="#5A3A5E"/><circle cx="${x + 13}" cy="71" r="3.4" fill="#C9502E"/><circle cx="${x + 21}" cy="71" r="3.4" fill="#E39A2D"/><circle cx="${x + 29}" cy="71" r="3.4" fill="#6FA86A"/>`).join('')}
    <path d="M56 88.5h170" stroke="rgb(255 255 255 / .35)" stroke-width="1.4"/></svg>`,
  // A Victorian glasshouse full of plants, the sun overhead.
  glasshouse: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <g transform="translate(36 22)"><circle r="10" fill="#FFD86B"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 -14v-5" stroke="#FFD86B" stroke-width="2.4" stroke-linecap="round" transform="rotate(${i * 45})"/>`).join('')}</g>
    <!-- plants inside, drawn first so the glass sits over them -->
    <g>
      <path d="M112 98c-2-18 0-30 6-40" stroke="#2F6B45" stroke-width="2.4" fill="none"/>
      ${[[-50, 14], [-20, 16], [10, 15], [40, 13], [70, 12]].map(([a, l]) => `<path d="M118 58q${Math.sin(a * Math.PI / 180) * l} ${-Math.cos(a * Math.PI / 180) * l * .6} ${Math.sin(a * Math.PI / 180) * l * 1.6} ${-Math.cos(a * Math.PI / 180) * l * .2 + 6}" stroke="#7FD49A" stroke-width="4.5" fill="none" stroke-linecap="round"/>`).join('')}
      <rect x="150" y="60" width="9" height="38" rx="4.5" fill="#5DBB7C"/><path d="M150 76h-5a3 3 0 0 1-3-3v-7a2.6 2.6 0 0 1 5.2 0v5h2.8zM159 70h4a3 3 0 0 0 3-3v-6a2.6 2.6 0 0 0-5.2 0v4h-1.8z" fill="#5DBB7C"/><circle cx="154.5" cy="59" r="3" fill="#FF8A6B"/>
      <path d="M180 98V64" stroke="#2F6B45" stroke-width="2"/>${Array.from({ length: 10 }, (_, i) => `<ellipse cx="180" cy="${57 - 6}" rx="2.2" ry="6" fill="#FFC542" transform="rotate(${i * 36} 180 57)"/>`).join('')}<circle cx="180" cy="57" r="3.6" fill="#B5651D"/>
      <path d="M180 84q-8-2-10-7 7 0 10 7zM180 78q8-2 10-7-7 0-10 7z" fill="#7FD49A"/>
      <path d="M92 98c0-10 2-16 6-20" stroke="#2F6B45" stroke-width="1.8" fill="none"/>${[[98, 76], [93, 82], [101, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#C9A7FF"/>`).join('')}
      <path d="M200 98c-1-12 1-20 5-26M204 98c1-10 4-16 8-19" stroke="#7FD49A" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M134 98c0-6-3-10-8-12M134 98c0-6 3-10 8-12M134 98v-15" stroke="#7FD49A" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="134" cy="80" r="4" fill="#FF8A6B"/>
    </g>
    <!-- the glasshouse -->
    <path d="M78 99V52Q78 14 148 12Q218 14 218 52V99z" ${glass}/>
    <path d="M78 52H218M101 99V52M124 99V52M148 99V12M172 99V52M195 99V52" ${rib}/>
    <path d="M148 12Q104 18 92 52M148 12Q126 22 120 52M148 12Q170 22 176 52M148 12Q192 18 204 52" ${rib}/>
    <path d="M140 12h16v-6h-16z" fill="rgb(255 255 255 / .85)"/><path d="M148 6V1" stroke="rgb(255 255 255 / .85)" stroke-width="1.6"/>
    <path d="M86 60l8-6M107 66l10-9M184 62l7-6" stroke="rgb(255 255 255 / .5)" stroke-width="2" stroke-linecap="round"/>
  </svg>`,

  // A river market at sunset: a laden sailing boat pulls in to a pier stacked with crates.
  tidemark: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <circle cx="186" cy="44" r="17" fill="#FFD27A"/><circle cx="186" cy="44" r="24" fill="#FFD27A" opacity=".18"/>
    ${[[24, 3], [34, 4]].map(([x, y]) => `<path d="M${x + 80} ${y + 10}l4 3 4-3M${x + 92} ${y + 16}l3 2.4 3-2.4" stroke="rgb(255 255 255 / .75)" stroke-width="1.3" fill="none" stroke-linecap="round"/>`).join('')}
    <path d="${Array.from({length:14},(_,i)=>i).reduce((d,i)=>d+`q4.5 -3 9 0t9 0`,`M0 74`)}V100H0z" fill="rgb(12 40 70 / .5)"/>
    <path d="${Array.from({length:14},(_,i)=>i).reduce((d,i)=>d+`q4.5 -3 9 0t9 0`,`M0 82`)}V100H0z" fill="rgb(12 40 70 / .45)"/>
    <path d="M172 78h28M176 85h20M180 92h12" stroke="#FFD27A" stroke-width="2" stroke-linecap="round" opacity=".55"/>
    <rect x="156" y="64" width="76" height="4" rx="1" fill="#5A3A22"/>${[160, 180, 200, 220].map(x => `<rect x="${x}" y="67" width="4" height="30" fill="#3E2716"/>`).join('')}
    <rect x="170" y="50" width="14" height="14" fill="#C98B4A" stroke="#7A4E25" stroke-width="1.2"/><path d="M170 50l14 14M184 50l-14 14" stroke="#7A4E25" stroke-width="1"/>
    <rect x="186" y="55" width="11" height="9" fill="#D9A35E" stroke="#7A4E25" stroke-width="1.2"/>
    <path d="M202 64c-1-8 2-12 6-12s7 4 6 12z" fill="#E8D7A8" stroke="#A88A52" stroke-width="1"/><path d="M205 53l3-3 3 3" stroke="#A88A52" stroke-width="1" fill="none"/>
    <path d="M110 22v48" stroke="#4A2A14" stroke-width="2.2"/>
    <path d="M112 24c14 10 24 26 26 42h-26z" fill="#F6EBD2"/><path d="M108 30c-10 9-18 22-20 36h20z" fill="#E9C98C"/>
    <path d="M74 68h76l-9 12H86z" fill="#8A4422"/><path d="M76 72h72" stroke="#B8642E" stroke-width="1.4"/>
    ${[[90, 65, '#F2A03A'], [96, 64, '#E8B53B'], [126, 65, '#7FC25A'], [132, 64, '#F2A03A']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${c}"/>`).join('')}
    <rect x="102" y="60" width="10" height="8" rx="1" fill="#C25A7A"/><rect x="114" y="61" width="8" height="7" rx="1" fill="#E7E2CF"/>
  </svg>`,

  // A smuggler's boat slipping between foggy islands under the moon, past a lighthouse.
  fogbound: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <circle cx="96" cy="20" r="9" fill="#F4F1DE"/><circle cx="99" cy="17" r="9" fill="#173548" opacity=".0"/>
    ${[[70, 12], [128, 8], [150, 26], [118, 34], [78, 40], [214, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#fff" opacity=".8"/>`).join('')}
    <path d="M196 46L230 34v26z" fill="#FFE9A8" opacity=".22"/><path d="M188 46L120 30v24z" fill="#FFE9A8" opacity=".16"/>
    <path d="M150 100q8-22 30-22 6-10 18-8 14 2 20 12 8 2 12 18z" fill="#0A1822"/>
    <path d="M186 80l2-32h8l2 32z" fill="#E8EEF2"/><path d="M187 66h10M187 57h9" stroke="#C2412D" stroke-width="4"/>
    <rect x="185" y="42" width="14" height="7" rx="1" fill="#FFE08A"/><path d="M183 42h18l-9-6z" fill="#2B3A44"/>
    <path d="M56 100q10-18 26-18 10-12 24-6 14 4 16 24z" fill="#0F2230"/>
    <path d="M60 74c30-6 60 4 90-1s50-4 74 0" stroke="rgb(230 240 245 / .45)" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M84 90c24-5 52 3 80-1" stroke="rgb(230 240 245 / .35)" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M124 86h30l-5 7h-21z" fill="#3A2A1E"/><path d="M138 86V64" stroke="#3A2A1E" stroke-width="1.6"/><path d="M139 66l11 18h-11z" fill="#B9C6CF"/>
    <circle cx="128" cy="82" r="7" fill="#FFB347" opacity=".25"/><circle cx="128" cy="82" r="2.4" fill="#FFC870"/>
    <path d="M60 60c24-4 44 2 66-2" stroke="rgb(230 240 245 / .28)" stroke-width="9" fill="none" stroke-linecap="round"/>
  </svg>`,

  // A timbered mine mouth with a hanging lantern, and a cart heaped with gems on the rails.
  emberdeep: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true"><g transform="translate(22 0)">
    <path d="M100 100l14-50 22-20 30 4 24 18 16 22 4 26z" fill="#2A1A12" opacity=".75"/>
    <path d="M128 100V60q0-20 26-20t26 20v40z" fill="#120A06"/>
    <rect x="124" y="50" width="7" height="50" fill="#8A5A32"/><rect x="177" y="50" width="7" height="50" fill="#8A5A32"/><rect x="118" y="44" width="72" height="8" rx="1" fill="#A06A3A"/>
    <path d="M124 60h7M177 70h7M124 80h7" stroke="#5E3A1E" stroke-width="1.2"/>
    <circle cx="154" cy="66" r="16" fill="#FFB347" opacity=".22"/><path d="M154 52v6" stroke="#3A2A1E" stroke-width="1.2"/>
    <rect x="149" y="58" width="10" height="13" rx="2" fill="#3A2A1E"/><rect x="151" y="60" width="6" height="9" rx="1" fill="#FFD27A"/>
    <path d="M60 96l70-14M66 100l74-15" stroke="#B98A5A" stroke-width="1.6"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${72 + i * 14} ${95 - i * 2.8}l2 4" stroke="#6E4A2A" stroke-width="2"/>`).join('')}
    <path d="M70 74h44l-5 14H75z" fill="#5A4636" stroke="#2A1E14" stroke-width="1.2"/>
    <circle cx="80" cy="89" r="4" fill="#2A1E14"/><circle cx="104" cy="89" r="4" fill="#2A1E14"/>
    ${[[78, 70, '#4FC3F7'], [88, 66, '#E0457B'], [98, 69, '#7CD67C'], [106, 71, '#FFD54F'], [92, 72, '#B388FF']].map(([x, y, c]) => `<path d="M${x - 5} ${y}l5-6 5 6-5 6z" fill="${c}" stroke="rgb(255 255 255 / .6)" stroke-width=".8"/>`).join('')}
    ${[[200, 30], [92, 50], [216, 64], [116, 26]].map(([x, y]) => `<path d="M${x} ${y - 5}l1.3 3.7 3.7 1.3-3.7 1.3-1.3 3.7-1.3-3.7-3.7-1.3 3.7-1.3z" fill="#FFE08A"/>`).join('')}</g>
  </svg>`,

  // Kites riding the wind above a green hill, tails streaming.
  kitefall: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <path d="M150 24a9 9 0 0 1 17-3 7 7 0 0 1 12 4 6 6 0 0 1-2 11h-26a6 6 0 0 1-1-12z" fill="#fff" opacity=".85"/>
    <path d="M76 44a7 7 0 0 1 13-2 5 5 0 0 1 9 3 4 4 0 0 1-2 8H77a5 5 0 0 1-1-9z" fill="#fff" opacity=".7"/>
    <path d="M60 70c20-6 40 2 58-2M150 54c18-5 34 2 52-1" stroke="rgb(255 255 255 / .7)" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M40 100q60-34 120-26t90 6v20z" fill="#3E8E5A"/><path d="M110 100q40-18 80-14t50 4v10z" fill="#5BAE6E"/>
    ${[[118, 18, '#F0566A', 1], [196, 40, '#FFD04A', .85], [92, 34, '#4CC9A2', .75]].map(([x, y, c, s]) => `
      <path d="M${x} ${y + 21 * s}C${x - 6} ${y + 34 * s} ${x + 8} ${y + 40 * s} ${x - 2} ${y + 52 * s}" stroke="${c}" stroke-width="1.4" fill="none"/>
      ${[0.7, 0.85, 1].map(t => `<path d="M${x - 3 + (t - .7) * 6} ${y + 21 * s + 31 * s * t - 3}l3 3-3 3M${x + 3 + (t - .7) * 6} ${y + 21 * s + 31 * s * t - 3}l-3 3 3 3" stroke="${c}" stroke-width="2" fill="none"/>`).join('')}
      <path d="M${x} ${y}l${11 * s} ${9 * s}-${11 * s} ${12 * s}-${11 * s}-${12 * s}z" fill="${c}"/><path d="M${x} ${y}v${21 * s}M${x - 11 * s} ${y + 9 * s}h${22 * s}" stroke="rgb(255 255 255 / .75)" stroke-width="1"/>
      <path d="M${x} ${y + 21 * s}L160 80" stroke="rgb(255 255 255 / .5)" stroke-width=".7"/>`).join('')}
    <circle cx="160" cy="74" r="3" fill="#2B1B12"/><path d="M160 77v8M156 81h8M160 85l-3 6M160 85l3 6" stroke="#2B1B12" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  ironvale: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <circle cx="186" cy="26" r="13" fill="#FFD27A" opacity=".85"/>
    ${[[96, 12], [130, 22], [158, 30]].map(([x, h]) => `<path d="M${x + 3} ${30 - h / 3}q-8-8 2-14t-4-14" stroke="rgb(255 255 255 / .55)" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('')}
    <path d="M92 70V28h10v42zM126 70V36h9v34zM155 70V42h8v28z" fill="#2B1C16"/>
    <path d="M70 70V52l14 8v-8l14 8v-8l14 8V44h40v26z" fill="#3B2A22"/>
    ${[78, 92, 106, 120, 134, 146].map(x => `<rect x="${x}" y="62" width="5" height="5" rx="1" fill="#FFB547"/>`).join('')}
    <path d="M0 100V78h230v22z" fill="#2E5D7A"/><path d="M0 82q20-3 40 0t40 0 40 0 40 0 40 0 30 0" stroke="#7FB3D5" stroke-width="1.5" fill="none" opacity=".7"/>
    <path d="M10 78q30-30 60 0" stroke="#8B5A3C" stroke-width="7" fill="none"/><path d="M4 78h72" stroke="#8B5A3C" stroke-width="4"/>
    <path d="M150 88h44l-6 8h-34z" fill="#5A3A28"/><rect x="158" y="80" width="10" height="8" fill="#2B1C16"/><rect x="172" y="80" width="10" height="8" fill="#2B1C16"/>
  </svg>`,
  steamreach: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <path d="M0 64q40-36 90-14t80-8 60 6v52H0z" fill="#2F6F5E" opacity=".75"/><path d="M0 80q60-22 120-6t110-4v30H0z" fill="#1F3A2E"/>
    <path d="M10 88h214" stroke="#C9A227" stroke-width="2.5"/>${Array.from({ length: 22 }, (_, i) => `<path d="M${14 + i * 10} 85v6" stroke="#8B6B3A" stroke-width="2.5"/>`).join('')}
    <path d="M70 46q-6-10 6-14 4-12 18-6 12-6 18 4 12 2 8 12" fill="rgb(255 255 255 / .75)"/><path d="M110 30q2-10 14-8 8-8 18 0 10 0 8 9" fill="rgb(255 255 255 / .5)"/>
    <g fill="#16241C"><rect x="88" y="58" width="44" height="22" rx="3"/><rect x="124" y="48" width="22" height="32" rx="2"/><rect x="94" y="46" width="8" height="14"/><path d="M86 80h8l-8 6z"/></g>
    <rect x="128" y="53" width="14" height="10" rx="1" fill="#FFD27A"/><circle cx="86" cy="68" r="3" fill="#FFD27A"/>
    ${[100, 116, 134].map(x => `<circle cx="${x}" cy="82" r="6" fill="#C9A227"/><circle cx="${x}" cy="82" r="2" fill="#16241C"/>`).join('')}
    ${[[150, '#C8432B'], [176, '#2F6FD0'], [202, '#E0A800']].map(([x, c]) => `<rect x="${x}" y="64" width="22" height="16" rx="2" fill="#16241C"/><rect x="${x + 4}" y="58" width="8" height="7" rx="1" fill="${c}"/><rect x="${x + 12}" y="59" width="7" height="6" rx="1" fill="${c}" opacity=".85"/><circle cx="${x + 5}" cy="82" r="3.5" fill="#C9A227"/><circle cx="${x + 17}" cy="82" r="3.5" fill="#C9A227"/>`).join('')}
  </svg>`,
  // A string of paper lanterns over two night-market stalls, a wok steaming and a skewer on the grill.
  nightfeast: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    ${[[96, 8], [140, 5], [222, 34], [118, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#fff" opacity=".8"/>`).join('')}
    <path d="M70 14Q145 40 230 16" stroke="rgb(255 255 255 / .7)" stroke-width="1.2" fill="none"/>
    ${[[84, 20, '#FF7A59'], [104, 26, '#FFC24A'], [124, 30, '#FF7A59'], [144, 31, '#FFC24A'], [164, 30, '#FF7A59'], [184, 27, '#FFC24A'], [204, 22, '#FF7A59']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><path d="M0 0v3" stroke="rgb(255 255 255 / .7)" stroke-width="1"/><ellipse cx="0" cy="10" rx="6" ry="7.5" fill="${c}"/><ellipse cx="0" cy="10" rx="9" ry="10" fill="${c}" opacity=".22"/><path d="M-3.5 3.5h7M-3.5 16.5h7" stroke="#5A2A1A" stroke-width="1.4" stroke-linecap="round"/></g>`).join('')}
    <path d="M86 58h62l-6-12H92z" fill="rgb(255 255 255 / .92)"/><path d="M92 46l-2.5 12M104 46l-1 12M117 46v12M130 46l1 12M142 46l2.5 12" stroke="#E0533A" stroke-width="3"/>
    <rect x="90" y="58" width="54" height="40" fill="rgb(255 255 255 / .14)" stroke="rgb(255 255 255 / .75)" stroke-width="1.4"/><path d="M90 74h54" stroke="rgb(255 255 255 / .75)" stroke-width="1.4"/>
    <path d="M100 66q8 6 16 0z" fill="#3A2A2A"/><path d="M104 62q-3-5 1-9M110 61q3-5-1-10" stroke="rgb(255 255 255 / .7)" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    ${[[124, 64, '#FFC24A'], [131, 64, '#FF7A59'], [138, 64, '#9BE07A']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3" fill="${c}"/>`).join('')}
    <path d="M158 58h60l-5-10h-50z" fill="#FFC24A"/><path d="M163 48v10M176 48v10M189 48v10M202 48v10" stroke="#B8432A" stroke-width="3"/>
    <rect x="161" y="58" width="54" height="40" fill="rgb(255 255 255 / .14)" stroke="rgb(255 255 255 / .75)" stroke-width="1.4"/>
    <path d="M166 70h44" stroke="#3A2A2A" stroke-width="3" stroke-linecap="round"/>${[171, 180, 189, 198].map(x => `<rect x="${x - 3}" y="66" width="6" height="8" rx="2" fill="#E0533A"/>`).join('')}
    <path d="M170 66q-2-6 2-11M186 65q2-6-2-11M200 66q-2-6 2-10" stroke="rgb(255 255 255 / .6)" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <path d="M166 84h44M166 92h44" stroke="rgb(255 255 255 / .45)" stroke-width="1.2"/>
  </svg>`,
  // A thread wheel beside a loom with a half-woven cloth.
  loomhall: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <!-- the thread wheel, two tiles on each of eight spaces -->
    <g transform="translate(70 54)">
      <circle r="30" fill="rgb(255 255 255 / .1)" stroke="rgb(255 255 255 / .75)" stroke-width="1.6"/>
      <circle r="9" fill="rgb(255 255 255 / .18)" stroke="rgb(255 255 255 / .7)" stroke-width="1.2"/>
      <path d="M0-9V-30M6.4-6.4 21.2-21.2M9 0H30M6.4 6.4 21.2 21.2M0 9V30M-6.4 6.4-21.2 21.2M-9 0H-30M-6.4-6.4-21.2-21.2" stroke="rgb(255 255 255 / .35)" stroke-width="1"/>
      <g fill="#F4C34B"><rect x="-4" y="-27" width="6" height="6" rx="1"/><rect x="15" y="-19" width="6" height="6" rx="1" fill="#F2EBDD"/><rect x="21" y="-3" width="6" height="6" rx="1" fill="#E8665E"/><rect x="15" y="13" width="6" height="6" rx="1" fill="#8FB8F0"/></g>
      <g><rect x="-3" y="21" width="6" height="6" rx="1" fill="#93C97A"/><rect x="-21" y="13" width="6" height="6" rx="1" fill="#F4C34B"/><rect x="-27" y="-3" width="6" height="6" rx="1" fill="#F2EBDD"/><rect x="-21" y="-19" width="6" height="6" rx="1" fill="#E8665E"/></g>
      <path d="M-2-36c3-2 6-2 9 0-3 2-6 2-9 0z" fill="#FFF" opacity=".9"/>
    </g>
    <!-- the loom with a half-woven 4×4 cloth -->
    <path d="M132 18v80M222 18v80M128 20h98M128 92h98" stroke="rgb(255 255 255 / .85)" stroke-width="3" stroke-linecap="round"/>
    <path d="M142 22v20M152 22v20M162 22v20M172 22v20M182 22v20M192 22v20M202 22v20M212 22v20" stroke="rgb(255 255 255 / .45)" stroke-width="1"/>
    <rect x="140" y="42" width="74" height="46" rx="2" fill="rgb(255 255 255 / .12)" stroke="rgb(255 255 255 / .6)" stroke-width="1"/>
    <g>
      <rect x="143" y="45" width="16" height="9" rx="1.5" fill="#8FB8F0"/><rect x="161" y="45" width="16" height="9" rx="1.5" fill="#8FB8F0"/><rect x="179" y="45" width="16" height="9" rx="1.5" fill="#8FB8F0"/><rect x="197" y="45" width="15" height="9" rx="1.5" fill="#8FB8F0"/>
      <rect x="143" y="56" width="16" height="9" rx="1.5" fill="#E8665E"/><rect x="161" y="56" width="16" height="9" rx="1.5" fill="#F4C34B"/><rect x="179" y="56" width="16" height="9" rx="1.5" fill="#93C97A"/><rect x="197" y="56" width="15" height="9" rx="1.5" fill="#F2EBDD"/>
      <rect x="143" y="67" width="16" height="9" rx="1.5" fill="#F4C34B"/><rect x="161" y="67" width="16" height="9" rx="1.5" fill="#F2EBDD"/>
    </g>
    <g fill="#FFF" opacity=".85"><path d="M151 47.5l1.6 2-1.6 2-1.6-2z"/><circle cx="169" cy="49.5" r="1.6"/><path d="M184 49.5q1.5-2 3 0t3 0" stroke="#FFF" stroke-width="1" fill="none"/><path d="M204.5 47.5c1.6 1 1.6 3 0 4-1.6-1-1.6-3 0-4z"/></g>
    <path d="M140 80h74" stroke="rgb(255 255 255 / .35)" stroke-width="1" stroke-dasharray="2 2"/>
    <path d="M150 78c6-3 12-3 18 0-6 3-12 3-18 0z" fill="#FFF"/><path d="M168 78h22" stroke="#F4C34B" stroke-width="1.2"/>
  </svg>`,
  footlight: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <!-- a travelling stage: proscenium arch, drawn curtains, a spotlight and a row of footlights -->
    <path d="M70 18h150v76H70z" fill="rgb(255 255 255 / .1)" stroke="rgb(255 255 255 / .8)" stroke-width="1.6"/>
    <path d="M70 18q75-14 150 0" fill="none" stroke="rgb(255 255 255 / .8)" stroke-width="1.6"/>
    <path d="M145 30l-30 58h60z" fill="rgb(255 240 200 / .22)"/>
    <path d="M70 18h34c-4 18 2 40 10 60l-44 4z" fill="rgb(255 255 255 / .82)"/><path d="M220 18h-34c4 18-2 40-10 60l44 4z" fill="rgb(255 255 255 / .82)"/>
    <path d="M80 26q4 24 14 48M92 22q2 26 12 52M210 26q-4 24-14 48M198 22q-2 26-12 52" stroke="#A3242F" stroke-width="1.2" fill="none" opacity=".45"/>
    <circle cx="104" cy="80" r="2.6" fill="#A3242F"/><circle cx="186" cy="80" r="2.6" fill="#A3242F"/>
    <path d="M131 58c4-6 4-12 0-16 6 0 10 4 10 9-2 0-3 2-3 4 4 0 6 4 6 8h-14z" fill="#FFFFFF"/><circle cx="141" cy="40" r="4" fill="#FFFFFF"/>
    <path d="M150 64c2-7 6-10 10-10s7 4 8 10z" fill="rgb(255 255 255 / .9)"/><circle cx="159" cy="48" r="4" fill="rgb(255 255 255 / .9)"/>
    <path d="M66 90h158" stroke="rgb(255 255 255 / .85)" stroke-width="3"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<ellipse cx="${82 + i * 16}" cy="87" rx="4" ry="2.4" fill="#FFE08A"/>`).join('')}
    <!-- the company wagon waiting in the wings -->
    <g transform="translate(8 60)"><path d="M0 4q0-4 4-4h40q4 0 4 4v18H0z" fill="rgb(255 255 255 / .85)"/><path d="M6 6h14v10H6z" fill="#A3242F" opacity=".7"/><path d="M26 6h16v10H26z" fill="#E0A23A" opacity=".8"/>
      <circle cx="10" cy="26" r="6" fill="none" stroke="#FFFFFF" stroke-width="2.2"/><circle cx="38" cy="26" r="6" fill="none" stroke="#FFFFFF" stroke-width="2.2"/></g>
    <g fill="#FFE08A"><path d="m34 18 2 4.4 4.8.5-3.6 3.2 1 4.7-4.2-2.4-4.2 2.4 1-4.7-3.6-3.2 4.8-.5z"/><path d="m52 34 1.4 3 3.2.3-2.4 2.2.7 3.2-2.9-1.7-2.9 1.7.7-3.2-2.4-2.2 3.2-.3z" opacity=".8"/></g>
  </svg>`,
  dawnchalk: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <!-- a doorstep grid in chalk, a stroke and its mirror copy across a dashed fold, and the sun coming up -->
    <circle cx="196" cy="96" r="30" fill="#F6C25B" opacity=".9"/><circle cx="196" cy="96" r="42" fill="#F6C25B" opacity=".18"/>
    <g transform="translate(64 8)">
      <rect x="0" y="0" width="84" height="84" rx="8" fill="rgb(20 26 40 / .55)"/>
      ${[0, 1, 2, 3, 4, 5].flatMap(r => [0, 1, 2, 3, 4, 5].map(c => `<rect x="${4 + c * 13}" y="${4 + r * 13}" width="11" height="11" rx="2" fill="rgb(255 255 255 / .08)"/>`)).join('')}
      ${[[1, 1, '#F4F0E6'], [1, 2, '#EE8FA7'], [1, 4, '#F4F0E6'], [1, 3, '#EE8FA7'], [3, 0, '#E6AE45'], [4, 0, '#E6AE45'], [3, 5, '#E6AE45'], [4, 5, '#E6AE45'], [5, 2, '#79B9E8'], [5, 3, '#79B9E8']].map(([r, c, f]) => `<rect x="${4 + c * 13}" y="${4 + r * 13}" width="11" height="11" rx="2" fill="${f}"/>`).join('')}
      <path d="M42 0v84" stroke="#F6C25B" stroke-width="2" stroke-dasharray="4 3"/>
    </g>
    <g transform="translate(14 30)"><rect width="16" height="16" rx="3" fill="#F4F0E6"/><rect x="18" width="16" height="16" rx="3" fill="#EE8FA7"/></g>
    <path d="M22 54q20 16 44-4" stroke="rgb(255 255 255 / .7)" stroke-width="1.6" fill="none" stroke-dasharray="3 3"/>
  </svg>`,
  // Floodward: an embankment at night in the rain, huts behind it, lamps held up along the top, the river rising in front.
  floodward: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <g stroke="rgb(255 255 255 / .35)" stroke-width="1">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => `<path d="M${40 + i * 18} ${6 + (i % 3) * 5}l-4 10"/>`).join('')}</g>
    ${[[78, 40], [112, 36], [150, 40], [188, 37]].map(([x, y]) => `<path d="M${x} ${y}l14-11 14 11v14h-28z" fill="rgb(255 255 255 / .85)"/><path d="M${x + 11} ${y + 14}v-7h6v7" fill="#2C6E96" opacity=".6"/>`).join('')}
    <path d="M56 54q30-6 60-2t60 0t52-2v10H56z" fill="#C9973F"/><path d="M56 60h172" stroke="rgb(255 255 255 / .5)" stroke-width="1"/>
    ${[[92, 44, 1], [132, 42, 0], [172, 43, 1]].map(([x, y, hi]) => `<path d="M${x} ${y}v10" stroke="#FFFFFF" stroke-width="1.6"/><rect x="${x - 4}" y="${y - 9}" width="8" height="9" rx="2" fill="rgb(255 255 255 / .9)"/><ellipse cx="${x}" cy="${y - 5}" rx="2" ry="${hi ? 3.4 : 2}" fill="#FFB43A"/><circle cx="${x}" cy="${y - 5}" r="${hi ? 9 : 6}" fill="#FFB43A" opacity=".22"/>`).join('')}
    <path d="M40 72q12-6 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0V100H40z" fill="rgb(255 255 255 / .28)"/>
    <path d="M40 84q12-6 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0V100H40z" fill="rgb(255 255 255 / .45)"/>
    <path d="M70 78l12-4 12 4-3 4H73z" fill="#FFFFFF"/><path d="M82 66v8" stroke="#FFFFFF" stroke-width="1.4"/>
  </svg>`,
  // A locked trunk on the auction block, its lid lifted a crack with a lamp glow inside, an eye peeking, and a gavel.
  glimpse: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <path d="M56 92h118" stroke="rgb(255 255 255 / .85)" stroke-width="3"/>
    <path d="M70 60h90v30H70z" fill="rgb(255 255 255 / .16)" stroke="rgb(255 255 255 / .85)" stroke-width="1.6"/>
    <path d="M70 60l4-14h82l4 14" fill="rgb(255 240 200 / .35)"/>
    <path d="M68 46q47-22 94 0v-6q-47-20-94 0z" fill="rgb(255 255 255 / .85)" transform="rotate(-6 68 46)"/>
    <path d="M84 60v30M146 60v30" stroke="rgb(255 255 255 / .55)" stroke-width="1.2"/>
    <rect x="108" y="66" width="14" height="14" rx="2" fill="#F4C34B"/><circle cx="115" cy="72" r="2.2" fill="#6B3F1F"/>
    <g transform="translate(96 32)"><path d="M0 8s8-8 20-8 20 8 20 8-8 8-20 8S0 8 0 8z" fill="#FFFFFF"/><circle cx="20" cy="8" r="5" fill="#6B3F1F"/><circle cx="20" cy="8" r="2" fill="#2A1D14"/></g>
    <g transform="translate(178 40) rotate(-30)"><rect x="-4" y="0" width="8" height="40" rx="3" fill="rgb(255 255 255 / .85)"/><rect x="-14" y="-10" width="28" height="12" rx="3" fill="#F4C34B"/></g>
    <g fill="#F4C34B"><circle cx="30" cy="84" r="6"/><circle cx="42" cy="80" r="6" opacity=".85"/><circle cx="36" cy="72" r="6" opacity=".7"/></g>
  </svg>`,
  shoalhold: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <g fill="none" stroke="#DDF0F3" stroke-width="2.5" stroke-linecap="round" opacity=".6"><path d="M4 22c8 0 8-5 16-5s8 5 16 5M160 14c8 0 8-5 16-5s8 5 16 5 8-5 16-5M10 88c8 0 8-5 16-5s8 5 16 5M176 90c8 0 8-5 16-5s8 5 16 5"/></g>
    <g stroke="#F6EFD9" stroke-width="3" stroke-linejoin="round"><path d="M84 26l17 10v20L84 66 67 56V36z" fill="#E9D7A5"/><path d="M118 26l17 10v20l-17 10-17-10V36z" fill="#9DB36B"/><path d="M101 56l17 10v20l-17 10-17-10V66z" fill="#E9D7A5"/><path d="M152 26l17 10v20l-17 10-17-10V36z" fill="#E9D7A5"/></g>
    <path d="M50 26l17 10v20L50 66 33 56V36z" fill="none" stroke="#F6EFD9" stroke-width="2.5" stroke-dasharray="6 5" opacity=".8"/>
    <path d="M118 33l-13 11h4v11h18V44h4z" fill="#C8372D" stroke="#fff" stroke-width="2"/>
    <circle cx="84" cy="47" r="7.5" fill="#2356C5" stroke="#fff" stroke-width="2"/><circle cx="101" cy="77" r="7.5" fill="#C8372D" stroke="#fff" stroke-width="2"/><circle cx="152" cy="47" r="7.5" fill="#F0B400" stroke="#fff" stroke-width="2"/>
    <path d="M180 42h20v-9l18 14-18 14v-9h-20z" fill="#fff" opacity=".9"/>
  </svg>`,
  // A guild hall's round glass window between two hanging bells, a workbench below with an apprentice's tools and a wooden horse.
  masterhall: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <path d="M123 74V34q0-24 32-28 32 4 32 28v40" fill="rgb(255 255 255 / .14)" stroke="rgb(255 255 255 / .8)" stroke-width="1.6"/>
    <circle cx="155" cy="40" r="22" fill="rgb(255 255 255 / .2)" stroke="#FFFFFF" stroke-width="2"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M155 40L${(155 + 22 * Math.cos(i * Math.PI / 4)).toFixed(1)} ${(40 + 22 * Math.sin(i * Math.PI / 4)).toFixed(1)}A22 22 0 0 1 ${(155 + 22 * Math.cos((i + 1) * Math.PI / 4)).toFixed(1)} ${(40 + 22 * Math.sin((i + 1) * Math.PI / 4)).toFixed(1)}z" fill="${['#7CC4E8', '#F4C34B', '#E8705A', '#8FCB8B'][i % 4]}" opacity=".85" stroke="#FFFFFF" stroke-width="1.2"/>`).join('')}
    <circle cx="155" cy="40" r="6" fill="#FFFFFF"/>
    ${[[96, 18], [208, 18]].map(([x, y]) => `<path d="M${x} 2v${y - 8}" stroke="rgb(255 255 255 / .7)" stroke-width="1.6"/><path d="M${x - 14} ${y + 24}q5-5 5-14 0-14 9-14t9 14q0 9 5 14z" fill="#F4C34B"/><circle cx="${x}" cy="${y + 27}" r="3.4" fill="#F4C34B"/>`).join('')}
    <path d="M112 74h114v6H112z" fill="rgb(255 255 255 / .9)"/><path d="M120 80h7v18h-7zM211 80h7v18h-7z" fill="rgb(255 255 255 / .6)"/>
    <path d="M118 74v-6h13v-4h6v10zM186 74l2-12-5-3 6-6 6 4 14 1 3 16h-4l-3-9h-9l-3 9z" fill="#FFFFFF"/>
  </svg>`,
  // A headland of six-sided fields in a cold sea, a village and a town joined by a road, and the wind over all of it.
  farholm: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <path d="M101 18l21 12v24l-21 12-21-12v-24z" fill="#5F8F86" stroke="#F6F3EA" stroke-width="2.5"/><path d="M143 18l21 12v24l-21 12-21-12v-24z" fill="#EBD084" stroke="#F6F3EA" stroke-width="2.5"/><path d="M185 18l21 12v24l-21 12-21-12v-24z" fill="#AEB5C2" stroke="#F6F3EA" stroke-width="2.5"/>
    <path d="M122 54l21 12v24l-21 12-21-12v-24z" fill="#9CC7E4" stroke="#F6F3EA" stroke-width="2.5"/><path d="M164 54l21 12v24l-21 12-21-12v-24z" fill="#A98467" stroke="#F6F3EA" stroke-width="2.5"/>
    <path d="M122 54l21 12 21-12" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M122 54l21 12 21-12" fill="none" stroke="#5B3E86" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M122 38l-13 11h3v12h20V49h3z" fill="#5B3E86" stroke="#fff" stroke-width="2.5"/><path d="M148 62V47h13V38l8-8 9 8v9h5v15z" fill="#5B3E86" stroke="#fff" stroke-width="2.5"/>
    <path d="M52 20h64a7 7 0 1 0-7-9M66 30h118a7 7 0 1 1-6 10M150 14h44a5 5 0 1 0-5-6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
  </svg>`,
  // A folded map: coloured track pieces between town dots, two punched tickets and a small train on its way.
  railspan: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <path d="M92 14l34-8 34 8 34-8 30 8v78l-30-8-34 8-34-8-34 8z" fill="rgb(255 255 255 / .16)"/><path d="M126 6v78M160 14v78M194 6v78" stroke="rgb(255 255 255 / .3)" stroke-width="1.4"/>
    ${[[106, 66, -38, 3, '#E2584E'], [146, 34, 24, 3, '#F4C93E'], [150, 40, 70, 2, '#6FA8E0'], [168, 78, -34, 3, '#7CC58F']].map(([x, y, a, n, c]) => `<g transform="translate(${x} ${y}) rotate(${a})">${Array.from({ length: n }, (_, i) => `<rect x="${6 + i * 15}" y="-3.6" width="13" height="7.2" rx="1.8" fill="${c}" stroke="#0E2F3C" stroke-width="1"/>`).join('')}</g>`).join('')}
    ${[[104, 68], [146, 34], [196, 57], [165, 80], [214, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#FFFFFF" stroke="#0E2F3C" stroke-width="2.4"/>`).join('')}
    <g transform="translate(12 -44) rotate(-9 60 70)"><path d="M40 58h50v9a4 4 0 0 0 0 8v9H40v-9a4 4 0 0 0 0-8z" fill="#F7E3A6" stroke="#0E2F3C" stroke-width="1.6"/><path d="M50 66h30M50 72h20" stroke="#0E2F3C" stroke-width="2.4" stroke-linecap="round"/><circle cx="80" cy="76" r="3" fill="#0B6E69"/></g>
  </svg>`,
  // Four map tiles coming together: a walled town, a lane over the hills, a shrine lantern, and one tile still in the air.
  tilewick: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    ${[[104, 8], [146, 8], [104, 50], [146, 50]].map(([x, y]) => `<rect x="${x}" y="${y}" width="41" height="41" rx="2" fill="#E7D9A8"/><path d="M${x + 1} ${y + 13}q12-6 20-1t19-2M${x + 1} ${y + 31}q12-6 20-1t19-2" stroke="#CDB97C" stroke-width="1.2" fill="none"/>`).join('')}
    <path d="M104 8h83v12q-20 6-24 22-2 5-17 5-22-2-42 2z" fill="#C9BFD6"/><path d="M187 20q-20 6-24 22-2 5-17 5-22-2-42 2" stroke="#40365A" stroke-width="3.4" fill="none"/>
    ${[[114, 24], [130, 17], [144, 30], [160, 18], [124, 36]].map(([x, y]) => `<path d="M${x - 5} ${y + 6}v-6l5-5 5 5v6z" fill="#FFFFFF"/><path d="M${x - 7} ${y + 1}l7-7 7 7z" fill="#8E4A6B"/>`).join('')}
    <path d="M125 47v14q0 12 14 12t24 2 24-2" stroke="#8C5A3C" stroke-width="7" fill="none"/><path d="M125 47v14q0 12 14 12t24 2 24-2" stroke="#FFF9EA" stroke-width="4.6" fill="none"/>
    <g transform="translate(168 62)"><path d="M-9 4h18l2 4h-22zM-10-6Q-4-8 0-15 4-8 10-6z" fill="#3E6F73"/><path d="M-6-6H6V4H-6z" fill="#FFFFFF"/><circle cy="-1" r="3" fill="#FFB531"/></g>
    <g transform="translate(206 44) rotate(14)"><rect x="-19" y="-19" width="38" height="38" rx="2" fill="#F3E9C4" stroke="#FFFFFF" stroke-width="1.5"/><path d="M-19-2Q0 8 19-2" stroke="#8C5A3C" stroke-width="6.4" fill="none"/><path d="M-19-2Q0 8 19-2" stroke="#FFF9EA" stroke-width="4" fill="none"/><path d="M-19-19h38l-12 8q-7 4-14 0z" fill="#C9BFD6" stroke="#40365A" stroke-width="1.6"/></g>
    ${[[139, 72, '#B3261E'], [136, 38, '#1F5FA8']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6.4" fill="${c}" stroke="#FFFFFF" stroke-width="1.4"/><path d="M${x - 8} ${y - 4}q8-3 16 0-3-2-4-3-1-4-4-4t-4 4q-1 1-4 3z" fill="#1E2730" stroke="#FFFFFF" stroke-width=".8"/>`).join('')}
  </svg>`,
  // Purple hills cut into fields, three banners planted on them, a drum, and a goose that has seen it all.
  marchmoor: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <path d="M70 100q18-46 52-44t46-22 62-8v74z" fill="#A66BB0"/><path d="M96 100q20-34 52-28t82-26v54z" fill="#6E3A7C"/><path d="M122 57l14 43M168 34l-6 66M150 72l80-8" stroke="#F3E2C2" stroke-width="2.4" fill="none" stroke-dasharray="2 5" stroke-linecap="round"/>
    ${[[124, 14, '#E9604C'], [168, 2, '#F4C43C'], [206, 10, '#6FA3EE']].map(([x, y, c]) => `<path d="M${x} ${y}v48" stroke="#F9EBD0" stroke-width="3.2" stroke-linecap="round"/><path d="M${x + 1.500} ${y + 1}h27l-7 8 7 8h-27z" fill="${c}" stroke="#2E1736" stroke-width="1.4"/>`).join('')}
    <path d="M150 74v14c0 4 7 7 15 7s15-3 15-7V74z" fill="#C24A33" stroke="#2E1736" stroke-width="1.6"/><ellipse cx="165" cy="74" rx="15" ry="6" fill="#F9EBD0" stroke="#2E1736" stroke-width="1.6"/><path d="M151 79l7 14 7-13 7 13 7-14" stroke="#F9EBD0" stroke-width="1.8" fill="none"/>
    <path d="M98 90q5 1 9-2l2-13q1-7 7-7 4 0 5 4l5 2-5 2q-1 4-2 6 7 2 7 8 0 8-12 8-13 0-16-8z" fill="#fff" stroke="#2E1736" stroke-width="1.4"/><path d="M121 72l5 2-5 2z" fill="#F0932B"/><circle cx="117" cy="72" r="1.300" fill="#2E1736"/>
  </svg>`,
  deedham: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <path d="M60 94h170" stroke="#5A231B" stroke-width="3"/>
    ${[[66, 48, '#1F7A7D'], [98, 30, '#FBF3DF'], [130, 14, '#8F2338'], [162, 38, '#E3B53C']].map(([x, y, c]) => `<path d="M${x} ${y + 10}h28V94h-28z" fill="${c}" stroke="#5A231B" stroke-width="1.5"/><path d="M${x - 3} ${y + 11}L${x + 14} ${y - 4}l17 15z" fill="#4A2A20"/>${Array.from({ length: Math.floor((70 - y) / 16) }, (_, k) => `<path d="M${x + 5} ${y + 17 + k * 16}h7v8h-7zM${x + 16} ${y + 17 + k * 16}h7v8h-7z" fill="#FFF3C4" stroke="#5A231B" stroke-width=".9"/>`).join('')}<path d="M${x + 10} 94V81q4-5 8 0v13z" fill="#5A231B"/>`).join('')}
    <g transform="translate(212 70) rotate(12)"><rect x="-14" y="-14" width="28" height="28" rx="5" fill="#FFFFFF" stroke="#5A231B" stroke-width="1.6"/><path d="M-7-7h.1M7 7h.1M0 0h.1M-7 7h.1M7-7h.1" stroke="#5A231B" stroke-width="5" stroke-linecap="round"/></g>
    <g transform="translate(212 28) rotate(-9)"><path d="M-14-18h28v34q-14 5-28 0z" fill="#FFF9EA" stroke="#5A231B" stroke-width="1.6"/><path d="M-8-10H8M-8-4H8M-8 2H3" stroke="#8C6A54" stroke-width="1.8"/><circle cx="6" cy="10" r="4.5" fill="#B3261E"/></g>
    ${[[42, 84], [42, 78], [42, 72], [28, 84], [28, 78]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="4" fill="#F2C24B" stroke="#7A4B12" stroke-width="1.3"/>`).join('')}
  </svg>`,
  // Election day: a row of town houses under bunting, voters of three shapes on the doorsteps, a ballot box and a duck.
  pollbury: `<svg class="pf-art" width="230" height="100" viewBox="0 0 230 100" aria-hidden="true">
    <path d="M84 12q36 16 72 4t70-2" fill="none" stroke="#FFFFFF" stroke-width="1.6"/>${[[96, 16, '#F4C93E'], [114, 21, '#6FD3D3'], [133, 21, '#F28DB0'], [152, 17, '#FFFFFF'], [171, 13, '#F4C93E'], [190, 12, '#6FD3D3'], [209, 13, '#F28DB0']].map(([x, y, c]) => `<path d="M${x - 5} ${y}h10l-5 10z" fill="${c}"/>`).join('')}
    ${[[88, '#F7E3C4', '#8E3B2E'], [122, '#E3D3EE', '#3A2147'], [156, '#D4E8DD', '#2F6B57']].map(([x, w, r]) => `<path d="M${x} 86V50h30v36z" fill="${w}"/><path d="M${x - 3} 51l18-17 18 17z" fill="${r}"/><path d="M${x + 10} 86V73a5 5 0 0 1 10 0v13z" fill="${r}"/><rect x="${x + 4}" y="56" width="8" height="8" fill="${r}" opacity=".55"/><rect x="${x + 18}" y="56" width="8" height="8" fill="${r}" opacity=".55"/>`).join('')}
    <g stroke="#FFFFFF" stroke-width="1.6"><circle cx="103" cy="88" r="5.5" fill="#0A7F8C"/><path d="M137 81l6.5 12h-13z" fill="#C8541A"/><path d="M171 81l6 6.5-6 6.5-6-6.5z" fill="#3B47B8"/></g>
    <g transform="translate(207 72)"><path d="M-15-8h30v26h-30z" fill="#FFF9EA"/><path d="M-18-12h36v6h-36z" fill="#F4C93E"/><path d="M-7-9h14" stroke="#3A2147" stroke-width="2.4"/><path d="M-6-27h13v18H-6z" fill="#FFFFFF" transform="rotate(-8)"/><path d="m-3-19 3 3 5-6" fill="none" stroke="#7A3E8E" stroke-width="2.4" stroke-linecap="round" transform="rotate(-8)"/><path d="m-6 5 4 4 8-9" fill="none" stroke="#7A3E8E" stroke-width="3" stroke-linecap="round"/></g>
    <path d="M52 88q-2-9 7-10 0-9 8-9 7 0 7 7l5 2-5 2q0 9-9 9z" fill="#FFFFFF"/><circle cx="68" cy="74" r="1.3" fill="#3A2147"/><path d="M74 76l5 2-5 2z" fill="#E8A33D"/>
  </svg>`,
};
