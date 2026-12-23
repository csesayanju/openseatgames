// Illustrated How to play slides for Tilewick (shown by tour.js beside the part of the board each one is about, `sel`,
// or on the How to play page beside the matching rule, `page`). Each look has its own titles and texts; the pictures
// are drawn from the game's own tiles.
import { HELPERS, ROAD, TOWN, MARKET, SHRINE, FIELD, drawsFor, typeOf } from './engine.js?v=my0g8dt7';
import { tileArt, tileSVG, helperArt, spotOf } from './draw.js?v=my0g8dt7';
import { skinOf } from './view.js?v=my0g8dt7';
import { wantsEnglish } from '../reword.js?v=my0g8dt7';

const row = (inner, gap = 12) => `<div class="ht-row" style="gap:${gap}px">${inner}</div>`;
const col = (inner, cap) => `<div class="ht-col">${inner}<span class="ht-cap">${cap}</span></div>`;
const badge = t => `<span class="ht-badge">${t}</span>`, op = t => `<span class="ht-op">${t}</span>`;
const one = (id, r, look, w = 84) => `<span style="display:block;width:${w}px">${tileSVG(typeOf(id), r, look)}</span>`;
const man = (seat, w = 40) => `<svg class="tw-tok" style="width:${w}px;height:${w}px" viewBox="-15 -20 30 35" aria-hidden="true">${helperArt(seat, 'ABC'[seat])}</svg>`;
/** A small map: tiles [x, y, id, quarter turns] and helpers [index of tile, part, seat]. */
function pic(tiles, men, look, w = 220) {
  const xs = tiles.map(q => q[0]), ys = tiles.map(q => q[1]), x = Math.min(...xs) * 100 - 54, y = Math.min(...ys) * 100 - 54, W = (Math.max(...xs) - Math.min(...xs) + 1) * 100 + 8, H = (Math.max(...ys) - Math.min(...ys) + 1) * 100 + 8;
  return `<svg class="tw-svg" style="width:${w}px;height:${Math.round(w * H / W)}px" viewBox="${x} ${y} ${W} ${H}" aria-hidden="true">${tiles.map(([a, b, id, r]) => `<g transform="translate(${a * 100} ${b * 100})">${tileArt(typeOf(id), r, look)}</g>`).join('')}${men.map(([i, key, seat]) => { const [a, b, id, r] = tiles[i], [u, v] = spotOf(typeOf(id), r, key); return `<g transform="translate(${a * 100 + u} ${b * 100 + v})">${helperArt(seat, 'ABC'[seat])}</g>`; }).join('')}</svg>`;
}

// Titles and texts per look, in the same order as the pictures.
const WORDS = {
  '': [
    ['One map, one winner', `Everyone builds the same map, tile by tile, until ${drawsFor(2)} tiles are down (${drawsFor(2, true)} in a quick game). The most points wins.`],
    ['Make the sides match', 'Tap a marked square to try your tile there, and turn it if it fits in more than one way. Road meets road, town meets town, field meets field.'],
    ['Send a helper', `You have ${HELPERS}. After placing a tile you may stand one on it: on a road, a town, a shrine or a field. The whole of that place must still be free.`],
    ['Finish a road', `A road scores <b>${ROAD} point</b> for each tile once both ends stop somewhere. Then your helper comes home and can go out again.`],
    ['Close a town', `Close the wall all round: <b>${TOWN} points</b> for each tile and ${MARKET} more for each market. An unfinished town scores only half at the end.`],
    ['Surround a shrine', `Fill all 8 places around a shrine for <b>${SHRINE} points</b>. Any player's tiles count.`],
    ['When roads meet', 'Two places with helpers can grow together. Whoever has the most helpers there takes all the points; in a tie, everyone tied gets all of them.'],
    ['Wait in the fields', `A field helper stays to the end, then scores <b>${FIELD} points</b> for each finished town beside the field. Not in a quick game.`],
  ],
  desi: [
    ['Naksha ek, jeet ek ki', `Sab milke ek hi naksha banate hain, ${drawsFor(2)} tile tak (quick game mein ${drawsFor(2, true)}). Jiske sabse zyada points, uski jeet.`],
    ['Kinare milao', 'Nishaan wali jagah dabao, tile wahan dikhegi. Ek se zyada tarah se lagti ho toh ghumao. Raaste se raasta, kasbe se kasba, khet se khet.'],
    ['Saathi bhejo', `Tumhare paas ${HELPERS} saathi hain. Tile lagake ek ko us pe khada karo: raaste, kasbe, chabutre ya khet pe. Bas wahan pehle se koi na ho.`],
    ['Raasta poora karo', `Dono sire kahin ruk jaayein toh har tile ka <b>${ROAD} point</b>. Saathi ghar laut aata hai, phir bhej sakte ho.`],
    ['Kasbe ki deewar jodo', `Deewar chaaron taraf se band: har tile ke <b>${TOWN} points</b>, har mandi ke ${MARKET} extra. Adhoora raha toh end mein aadhe.`],
    ['Chabutra ghero', `Aas paas ki 8 jagah bharo aur <b>${SHRINE} points</b> lo. Tile kisi ki bhi ho, chalegi.`],
    ['Raaste mil gaye toh?', 'Do jagah jud sakti hain, dono mein saathi. Jiske zyada saathi, saare points uske. Barabar hon toh sabko poore.'],
    ['Khet mein sabar', `Khet ka saathi end tak rukta hai. Phir khet se sate har poore kasbe ke <b>${FIELD} points</b>. Quick game mein khet nahi.`],
  ],
  bangla: [
    ['এক মানচিত্র, এক বিজয়ী', `সবাই মিলে একটাই মানচিত্র পাতে, ${drawsFor(2)}টা টালি পর্যন্ত (ঝটপট খেলায় ${drawsFor(2, true)}টা)। যার পয়েন্ট সবচেয়ে বেশি, তার জিত।`],
    ['ধারে ধার মেলাও', 'দাগ দেওয়া ঘর ছুঁলেই টালিটা সেখানে দেখা যাবে। একের বেশি ভাবে বসলে ঘোরাও। পথে পথ, গঞ্জে গঞ্জ, মাঠে মাঠ।'],
    ['লোক পাঠাও', `তোমার ${HELPERS} জন লোক। টালি বসিয়ে একজনকে তার ওপর রাখতে পারো: পথে, গঞ্জে, থানে বা মাঠে। শুধু আগে থেকে কেউ থাকলে চলবে না।`],
    ['পথ শেষ করো', `দু-মাথা কোথাও গিয়ে থামলে টালি পিছু <b>${ROAD} পয়েন্ট</b>। লোকও ঘরে ফেরে, আবার পাঠানো যায়।`],
    ['গঞ্জের দেওয়াল জোড়ো', `চারদিক বন্ধ হলে টালি পিছু <b>${TOWN} পয়েন্ট</b>, হাট পিছু আরও ${MARKET}। শেষ না হলে খেলার শেষে অর্ধেক।`],
    ['থান ঘিরে দাও', `চারপাশের 8টা ঘর ভরলে <b>${SHRINE} পয়েন্ট</b>। কার টালি, তাতে কিছু যায় আসে না।`],
    ['পথে পথে দেখা', 'দুটো জায়গা জুড়ে যেতে পারে, দুটোতেই লোক। যার লোক বেশি, সব পয়েন্ট তার। সমান হলে সবাই পুরো পয়েন্ট পায়।'],
    ['মাঠে সবুর', `মাঠের লোক খেলার শেষ পর্যন্ত থাকে। তারপর মাঠের গায়ের প্রতিটা শেষ-হওয়া গঞ্জের জন্য <b>${FIELD} পয়েন্ট</b>। ঝটপট খেলায় মাঠ নেই।`],
  ],
};

function build(skin) {
  const look = skin === 'desi' || skin === 'bangla' ? skin : '', S = skinOf(look), W = WORDS[look];
  const arts = [
    row(pic([[0, 0, 'gate', 0], [1, 0, 'bend', 3], [0, 1, 'fork', 3], [1, 1, 'cornerlane', 1]], [], look, 170)),
    row(`${one('lane', 0, look)}${op('+')}${one('straight', 1, look)}${op('→')}${pic([[0, 0, 'lane', 0], [1, 0, 'straight', 1]], [], look, 168)}`),
    row(`${man(0)}${op('→')}${pic([[0, 0, 'laneright', 0]], [[0, 'r0', 0]], look, 120)}${badge(`× ${HELPERS}`)}`),
    row(`${pic([[0, 0, 'mill', 3], [1, 0, 'straight', 1], [2, 0, 'shrineroad', 1]], [[1, 'r0', 0]], look, 240)}${op('=')}${badge(3 * ROAD)}`),
    row(`${pic([[0, 0, 'cornermarket', 1], [0, 1, 'hamlet', 0], [1, 0, 'hamlet', 3]], [[0, 't0', 1]], look, 150)}${op('=')}${badge(`3 × ${TOWN} + ${MARKET}`)}`),
    row(`${pic([[0, 0, 'cornerlane', 3], [1, 0, 'straight', 1], [2, 0, 'bend', 0], [0, 1, 'straight', 0], [1, 1, 'shrine', 0], [2, 1, 'straight', 0], [0, 2, 'bend', 2], [1, 2, 'straight', 1], [2, 2, 'bend', 1]], [[4, 's', 0]], look, 170)}${op('=')}${badge(SHRINE)}`),
    row(`${pic([[0, 0, 'straight', 1], [1, 0, 'straight', 1], [2, 0, 'straight', 1]], [[0, 'r0', 0], [2, 'r0', 1]], look, 220)}${col(row(`${man(0, 30)}${op('=')}${man(1, 30)}`, 4), S.and)}`),
    row(`${pic([[0, 0, 'facing', 0], [0, -1, 'hamlet', 2], [0, 1, 'hamlet', 0]], [[0, 'f0', 0]], look, 92)}${op('=')}${badge(`2 × ${FIELD}`)}`),
  ];
  const where = ['[data-r="status"]', '[data-r="map"]', '[data-r="act"]', '[data-r="map"]', '[data-r="map"]', '[data-r="map"]', '[data-r="holds"]', '[data-r="players"]'], page = [1, 2, 3, 4, 5, 6, 7, 8];
  return arts.map((art, i) => ({ title: W[i][0], text: W[i][1], art, sel: `#pf-game ${where[i]}`, up: '.tw-pane', page: `#how ~ ol > li:nth-child(${page[i]})` }));
}

/** The slides in a table's look ('' classic, 'desi' Pagdandi, 'bangla' লালমাটি): same rules, that look's words. */
export const skinned = skin => build(skin === 'bangla' && wantsEnglish() ? '' : skin);
export const slides = build('');
