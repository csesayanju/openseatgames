// Scene illustrations for each game, drawn as SVG: shown on the game's home page card and in the
// banner of its How to play page. Each sits at the right of a coloured gradient, under the title.
// Games without one yet just show their gradient.

const glass = 'fill="rgb(255 255 255 / .13)" stroke="rgb(255 255 255 / .8)" stroke-width="1.6" stroke-linejoin="round"';
const rib = 'stroke="rgb(255 255 255 / .55)" stroke-width="1.1" fill="none"';

export const ART = {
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
};
