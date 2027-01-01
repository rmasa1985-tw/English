// Part 1 看圖聽力的畫圖工具：扁平插畫，畫布 400×300，全部自己畫。每個函式回傳 SVG 字串。
export const C = { ink: '#33415c', sky: '#d8ecf8', wall: '#f3ede2', floor: '#dcc9ad', grass: '#a9cf8f', road: '#9aa3b2', wood: '#b98555', woodD: '#8f623c', white: '#ffffff', grey: '#c5ccd8', dark: '#4b566e', red: '#d9594c', blue: '#4a7fc1', green: '#5f9e63', yellow: '#efc04a', orange: '#e58a43', pink: '#e79aae', purple: '#8a78bd', teal: '#4aa3a0', glass: '#bfe0ee', water: '#7dbfe0' };
export const SKIN = ['#f6d3b8', '#e8b48f', '#c58a63', '#8d5b3e'];
export const rect = (x, y, w, h, f, r = 0, x2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${x2}/>`;
export const circ = (x, y, r, f, x2 = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`;
export const ell = (x, y, a, b, f, x2 = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${x2}/>`;
export const poly = (p, f, x2 = '') => `<polygon points="${p.map((q) => q.join()).join(' ')}" fill="${f}" ${x2}/>`;
export const line = (p, c = C.ink, w = 3) => `<polyline points="${p.map((q) => q.map((n) => +n.toFixed(1)).join()).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const path = (d, f = 'none', x2 = '') => `<path d="${d}" fill="${f}" ${x2}/>`;
export const g = (s, t = '') => `<g transform="${t}">${s}</g>`;
export const at = (x, y, s, k = 1, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})">${s}</g>`;
export const shade = (x, y, w) => ell(x, y, w, w * 0.16, 'rgba(40,50,70,.16)');

/* 人。hip = 屁股的位置 [x, y]。站著的人：腳底在 y+62*k。
   角度：0 = 垂直往下，正數 = 往面對的方向（face:1 向右、-1 向左）抬。90 = 往前平伸，180 = 舉到頭上。
   arms / legs：[[上段角度, 下段角度], [..]]，第一個是靠近我們的那一側（畫在身體前面）。lean = 上半身往前傾幾度。
   view：'side' 側面、'front' 正面、'back' 背面。正面和背面時，第一隻手腳在畫面右邊，正數 = 往外張開。
   hair：'short' 'long' 'bun' 'bald' 'cap' 'helmet' 'ponytail'。skirt:true 穿裙子。apron:'#顏色' 穿圍裙。
   回傳 { back, svg, hands:[[x,y],[x,y]], feet:[[x,y],[x,y]], head:[x,y], neck:[x,y] }，道具可以貼在手的位置上。 */
export function person({ hip: [hx, hy], k = 1, face = 1, view = 'side', skin = 0, hairC = '#3b2c2a', hair = 'short', top = C.blue, bottom = C.dark, shoe = '#3a3a48', arms = [[8, 12], [-8, 4]], legs = [[4, 0], [-4, -4]], lean = 0, sleeve = 'long', skirt = false, apron = '', look = 0, glasses = false, mask = '' }) {
  const rad = Math.PI / 180, sk = SKIN[skin], side = view === 'side';
  const step = ([x, y], a, n, d) => [x + Math.sin(a * rad) * n * k * d, y + Math.cos(a * rad) * n * k];
  const neck = [hx + Math.sin(lean * rad) * 46 * k * face, hy - Math.cos(lean * rad) * 46 * k];
  const w = (n) => n * k; const dirs = side ? [face, face] : [1, -1];
  const sho = (i) => side ? [neck[0], neck[1] + 6 * k] : [neck[0] + dirs[i] * 13 * k, neck[1] + 6 * k];
  const hipP = (i) => side ? [hx, hy] : [hx + dirs[i] * 6 * k, hy];
  const hands = [], feet = [];
  const arm = (i) => { const a = sho(i), e = step(a, arms[i][0], 21, dirs[i]), h = step(e, arms[i][1], 20, dirs[i]); hands[i] = h; const c = top; return line([a, e], c, w(10)) + (sleeve === 'long' ? line([e, h], c, w(9)) : line([e, h], sk, w(7.5))) + circ(h[0], h[1], w(5), sk); };
  const leg = (i) => { const a = hipP(i), n = step(a, legs[i][0], 31, dirs[i]), f = step(n, legs[i][1], 29, dirs[i]); feet[i] = f; const d = side ? face : dirs[i] * 0.35; return line([a, n, f], skirt ? sk : bottom, w(skirt ? 9 : 12)) + `<ellipse cx="${(f[0] + d * w(4)).toFixed(1)}" cy="${(f[1] + w(1)).toFixed(1)}" rx="${w(8)}" ry="${w(4.2)}" fill="${shoe}"/>`; };
  const legB = leg(1), legF = leg(0), armB = arm(1), armF = arm(0);
  const body = side ? line([[hx, hy - 2 * k], [neck[0], neck[1] + 9 * k]], top, w(23)) : poly([[neck[0] - 15 * k, neck[1] + 3 * k], [neck[0] + 15 * k, neck[1] + 3 * k], [hx + 12 * k, hy + 4 * k], [hx - 12 * k, hy + 4 * k]], top, `stroke="${top}" stroke-width="${w(6)}" stroke-linejoin="round"`);
  const sit = Math.abs(legs[0][0]) > 60, skt = skirt ? (sit && side ? line([[hx, hy], step([hx, hy], legs[0][0], 26, face)], bottom, w(19)) : poly([[hx - 11 * k, hy - 6 * k], [hx + 11 * k, hy - 6 * k], [hx + 18 * k, hy + 26 * k], [hx - 18 * k, hy + 26 * k]], bottom)) : '';
  const apr = apron && view !== 'back' ? (side ? line([[hx + face * 7 * k, hy + 14 * k], [neck[0] + face * 7 * k, neck[1] + 16 * k]], apron, w(9)) : rect(hx - 11 * k, neck[1] + 14 * k, 22 * k, hy - neck[1] + 6 * k, apron, 3)) : '';
  const hd = [neck[0] + (side ? face * 2 * k : 0) + Math.sin(lean * rad) * 10 * k * face, neck[1] - 14 * k + look * 0.12 * k], R = 13 * k, [X, Y] = hd;
  let h = line([[neck[0], neck[1] + 2 * k], [X, Y + 6 * k]], sk, w(8)), hb = '';
  if (hair === 'long') hb = side ? path(`M${X} ${Y - R * 1.1} q${-face * R * 1.5} 0 ${-face * R * 1.25} ${R * 2.4} l${face * R * 1.3} 0z`, hairC) : rect(X - R * 1.12, Y - R * 0.6, R * 2.24, R * 2.3, hairC, R * 0.6);
  if (hair === 'ponytail') hb = side ? ell(X - face * R * 1.35, Y + R * 0.4, R * 0.4, R * 0.95, hairC) : view === 'back' ? '' : '';
  h += circ(X, Y, R, sk);
  if (view === 'back' && hair !== 'bald') h += circ(X, Y - 0.5 * k, R * 1.06, hairC) + (hair === 'long' ? rect(X - R * 1.06, Y, R * 2.12, R * 1.7, hairC, R * 0.5) : '') + (hair === 'ponytail' ? ell(X, Y + R * 0.9, R * 0.36, R, hairC) : '');
  else if (hair !== 'bald') h += side ? path(`M${X + face * R * 0.75} ${Y - R * 0.72} A${R * 1.06} ${R * 1.06} 0 1 ${face > 0 ? 0 : 1} ${X - face * R * 0.55} ${Y + R * 0.9} Q${X - face * R * 0.05} ${Y + R * 0.2} ${X - face * R * 0.05} ${Y - R * 0.25} Q${X + face * R * 0.4} ${Y - R * 0.3} ${X + face * R * 0.75} ${Y - R * 0.72}z`, hairC) : path(`M${X - R * 1.06} ${Y + R * 0.1} A${R * 1.06} ${R * 1.06} 0 0 1 ${X + R * 1.06} ${Y + R * 0.1} Q${X + R * 0.7} ${Y - R * 0.5} ${X} ${Y - R * 0.45} Q${X - R * 0.7} ${Y - R * 0.5} ${X - R * 1.06} ${Y + R * 0.1}z`, hairC);
  if (hair === 'bun') h += circ(X - (side ? face * R * 0.95 : 0), Y - R * (side ? 0.75 : 1.15), R * 0.45, hairC);
  if (hair === 'cap' || hair === 'helmet') { const c = hair === 'cap' ? C.red : C.yellow; h += path(`M${X - R * 1.12} ${Y - R * 0.25} A${R * 1.12} ${R * 1.15} 0 0 1 ${X + R * 1.12} ${Y - R * 0.25}z`, c) + (side ? rect(face > 0 ? X : X - R * 1.7, Y - R * 0.4, R * 1.7, R * 0.24, c, 2) : view === 'front' ? rect(X - R * 1.2, Y - R * 0.38, R * 2.4, R * 0.24, c, 2) : ''); }
  if (side) h += circ(X + face * R * 0.55, Y + R * 0.05, 1.5 * k, C.ink) + circ(X + face * R * 1, Y + R * 0.3, 1.9 * k, sk) + line([[X + face * R * 0.45, Y + R * 0.5], [X + face * R * 0.62, Y + R * 0.58], [X + face * R * 0.82, Y + R * 0.48]], '#a85a4a', 1.4 * k);
  if (view === 'front') h += circ(X - R * 0.38, Y + R * 0.08, 1.5 * k, C.ink) + circ(X + R * 0.38, Y + R * 0.08, 1.5 * k, C.ink) + path(`M${X - R * 0.28} ${Y + R * 0.5} q${R * 0.28} ${R * 0.25} ${R * 0.56} 0`, 'none', `stroke="#a85a4a" stroke-width="${1.4 * k}" stroke-linecap="round"`);
  if (glasses && view !== 'back') h += (side ? [face * 0.5] : [-0.38, 0.38]).map((u) => circ(X + u * R, Y + R * 0.08, 3.4 * k, 'none', `stroke="${C.ink}" stroke-width="${1.2 * k}"`)).join('');
  if (mask && view !== 'back') h += rect(X + (side ? (face > 0 ? R * 0.15 : -R * 1.1) : -R * 0.6), Y + R * 0.25, side ? R * 0.95 : R * 1.2, R * 0.6, mask, 3);
  const svg = side ? legB + armB + hb + legF + body + skt + apr + h + armF : (view === 'back' ? armF + armB : '') + hb + legB + legF + skt + body + apr + h + (view === 'front' ? armF + armB : '');
  return { svg, hands, feet, head: hd, neck };
}

// ── 背景 ──
export const indoor = (wall = C.wall, floor = C.floor, y = 215) => rect(0, 0, 400, 300, wall) + rect(0, y, 400, 300 - y, floor) + rect(0, y - 4, 400, 5, 'rgba(60,50,40,.18)');
export const outdoor = (ground = C.grass, y = 200) => rect(0, 0, 400, 300, C.sky) + rect(0, y, 400, 300 - y, ground);
export const cloud = (x, y, k = 1) => at(x, y, ell(0, 0, 26, 11, '#fff') + ell(-12, -7, 12, 9, '#fff') + ell(8, -9, 14, 11, '#fff'), k);
export const street = (y = 210) => rect(0, 0, 400, 300, C.sky) + rect(0, y, 400, 18, '#d3d6dc') + rect(0, y + 18, 400, 300, C.road) + [20, 120, 220, 320].map((x) => rect(x, y + 50, 50, 5, '#f4f4f0')).join('');
export const buildings = (y = 210, cs = ['#c9b7a4', '#a9b8c9', '#d4c39c', '#b9a9b9']) => cs.map((c, i) => { const h = 100 + (i * 37) % 60, x = i * 100; let s = rect(x, y - h, 98, h, c); for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / 34); b++) s += rect(x + 14 + a * 27, y - h + 12 + b * 32, 16, 20, C.glass, 1); return s; }).join('');

// ── 道具。x, y 多半是「底部中間」的位置，k 是大小 ──
export const table = (x, y, w = 120, h = 52, c = C.wood) => rect(x - w / 2, y - h, w, 7, c, 2) + rect(x - w / 2 + 6, y - h + 7, 6, h - 7, C.woodD) + rect(x + w / 2 - 12, y - h + 7, 6, h - 7, C.woodD);
export const roundTable = (x, y, w = 90, h = 48, c = '#fff') => rect(x - 3, y - h, 6, h, C.dark) + ell(x, y, w * 0.26, 4, C.dark) + ell(x, y - h, w / 2, 8, c, `stroke="${C.grey}" stroke-width="2"`);
export const chair = (x, y, face = 1, c = C.woodD, h = 36) => rect(x - 16, y - h, 32, 5, c, 2) + rect(x - 15, y - h, 4, h, c) + rect(x + 11, y - h, 4, h, c) + rect(face > 0 ? x - 17 : x + 12, y - h - 38, 5, 40, c, 2);   // 坐著的人：hip 在 [x, y-h-6]，legs 用 [[88,0],[80,0]]
export const sofa = (x, y, w = 130, c = C.teal) => rect(x - w / 2, y - 62, w, 40, c, 9) + rect(x - w / 2 - 8, y - 42, 18, 38, c, 6) + rect(x + w / 2 - 10, y - 42, 18, 38, c, 6) + rect(x - w / 2 + 8, y - 34, w - 16, 26, c, 5, 'style="filter:brightness(1.12)"') + rect(x - w / 2, y - 5, 6, 5, C.woodD) + rect(x + w / 2 - 6, y - 5, 6, 5, C.woodD);
export const bench = (x, y, w = 130, c = C.wood) => rect(x - w / 2, y - 34, w, 6, c, 2) + rect(x - w / 2, y - 60, w, 6, c, 2) + rect(x - w / 2, y - 48, w, 6, c, 2) + [-1, 1].map((d) => rect(x + d * (w / 2 - 12) - 3, y - 60, 6, 60, C.dark)).join('');
export const laptop = (x, y, face = 1, k = 1) => at(x, y, rect(-16, -3, 32, 3, '#8d97a8', 1) + poly([[-14, -3], [-22, -25], [-19, -26], [-11, -3]], '#6b7588'), k, face > 0);          // 螢幕背對 face 的反方向；face = 用電腦的人面對的方向
export const monitor = (x, y, k = 1) => at(x, y, rect(-24, -42, 48, 31, C.ink, 2) + rect(-21, -39, 42, 25, '#9cc7e8') + rect(-3, -11, 6, 8, C.dark) + rect(-12, -3, 24, 3, C.dark), k);
export const windowF = (x, y, w = 80, h = 70) => rect(x, y, w, h, '#fff', 2) + rect(x + 5, y + 5, w - 10, h - 10, C.glass) + rect(x + w / 2 - 2, y, 4, h, '#fff') + rect(x, y + h / 2 - 2, w, 4, '#fff');
export const door = (x, y, h = 120, c = C.wood) => rect(x - 28, y - h, 56, h, C.woodD) + rect(x - 24, y - h + 4, 48, h - 4, c) + circ(x + 16, y - h / 2, 3, C.yellow);
export const shelf = (x, y, w = 100, h = 130, n = 4, fill = 'books') => { let s = rect(x - w / 2, y - h, w, h, C.woodD) + rect(x - w / 2 + 4, y - h + 4, w - 8, h - 8, '#e7d6bd'); const st = (h - 8) / n; for (let i = 0; i < n; i++) { const b = y - h + 4 + st * (i + 1); s += rect(x - w / 2, b - 4, w, 4, C.woodD); if (fill === 'books') for (let j = 0, u = x - w / 2 + 7; u < x + w / 2 - 12; j++) { const t = 5 + (j * 7 + i * 3) % 5; s += rect(u, b - 4 - st * (0.55 + ((j * 5 + i) % 3) * 0.1), t, st * (0.55 + ((j * 5 + i) % 3) * 0.1), [C.red, C.blue, C.green, C.yellow, C.purple][(j + i * 2) % 5]); u += t + 1; } if (fill === 'boxes') for (let u = x - w / 2 + 8; u < x + w / 2 - 22; u += 27) s += rect(u, b - 4 - st * 0.62, 23, st * 0.62, '#cfa676', 1); if (fill === 'jars') for (let u = x - w / 2 + 12; u < x + w / 2 - 10; u += 17) s += rect(u - 5, b - 4 - st * 0.6, 11, st * 0.6, [C.orange, C.red, C.green][Math.round(u) % 3], 3); } return s; };
export const box = (x, y, w = 40, h = 32, c = '#cfa676') => rect(x - w / 2, y - h, w, h, c, 1) + rect(x - 4, y - h, 8, h, '#e3c79d');
export const plant = (x, y, k = 1, pot = C.orange) => at(x, y, [-34, -12, 12, 34].map((a) => `<ellipse cx="0" cy="-42" rx="7" ry="20" fill="${C.green}" transform="rotate(${a} 0 -22)"/>`).join('') + poly([[-13, -24], [13, -24], [9, 0], [-9, 0]], pot), k);
export const tree = (x, y, k = 1, c = C.green) => at(x, y, rect(-6, -52, 12, 52, C.woodD) + circ(0, -80, 34, c) + circ(-22, -62, 22, c) + circ(23, -62, 22, c), k);
export const cup = (x, y, c = '#fff', k = 1) => at(x, y, rect(-6, -11, 12, 11, c, 2, `stroke="${C.grey}"`) + circ(8, -6, 3.4, 'none', `stroke="${C.grey}" stroke-width="2"`), k);
export const plate = (x, y, food = C.orange) => ell(x, y - 2, 16, 4, '#fff', `stroke="${C.grey}"`) + (food ? ell(x, y - 5, 9, 4, food) : '');
export const book = (x, y, c = C.red, k = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${poly([[-15, -10], [0, -6], [0, 9], [-15, 5]], c)}${poly([[15, -10], [0, -6], [0, 9], [15, 5]], c)}${poly([[-13, -11], [0, -7], [0, 6], [-13, 3]], '#fff')}${poly([[13, -11], [0, -7], [0, 6], [13, 3]], '#fff')}</g>`;       // 打開的書
export const paper = (x, y, w = 16, h = 21, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">${rect(-w / 2, -h / 2, w, h, '#fff', 1, `stroke="${C.grey}"`)}${[0, 1, 2].map((i) => rect(-w / 2 + 3, -h / 2 + 4 + i * 5, w - 6, 1.6, '#9aa7bd')).join('')}</g>`;
export const phone = (x, y, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">${rect(-3.5, -7, 7, 14, C.ink, 1.5)}</g>`;
export const suitcase = (x, y, c = C.red, k = 1) => at(x, y, rect(-14, -44, 28, 40, c, 4) + rect(-8, -56, 3, 12, C.dark) + rect(5, -56, 3, 12, C.dark) + rect(-8, -58, 16, 3, C.dark) + [-6, 0, 6].map((u) => rect(u - 1, -40, 2, 32, 'rgba(0,0,0,.15)')).join('') + circ(-9, -2, 3, C.ink) + circ(9, -2, 3, C.ink), k);     // 拉桿頂端在 y-58*k
export const car = (x, y, c = C.red, k = 1, face = 1) => at(x, y, path('M-62 -14 q0 -18 20 -20 l14 -18 q3 -4 9 -4 l30 0 q6 0 10 4 l15 18 q24 2 26 20 l0 6 l-124 0z', c) + poly([[-20, -36], [-10, -49], [2, -49], [2, -36]], C.glass) + poly([[7, -36], [7, -49], [21, -49], [31, -36]], C.glass) + circ(-34, -8, 12, C.ink) + circ(34, -8, 12, C.ink) + circ(-34, -8, 5, C.grey) + circ(34, -8, 5, C.grey) + rect(56, -24, 6, 6, C.yellow, 2), k, face < 0);
export const bus = (x, y, c = C.blue, k = 1) => at(x, y, rect(-95, -86, 190, 76, c, 9) + [-84, -52, -20, 12].map((u) => rect(u, -74, 27, 26, C.glass, 2)).join('') + rect(50, -76, 30, 60, C.glass, 2) + rect(64, -76, 2, 60, c) + rect(-95, -36, 140, 5, '#fff') + circ(-55, -8, 14, C.ink) + circ(60, -8, 14, C.ink) + circ(-55, -8, 6, C.grey) + circ(60, -8, 6, C.grey), k);
export const bicycle = (x, y, c = C.teal, k = 1, face = 1) => at(x, y, [-27, 27].map((u) => circ(u, -17, 16, 'none', `stroke="${C.ink}" stroke-width="3"`)).join('') + line([[-27, -17], [-10, -40], [16, -40], [0, -17], [-27, -17]], c, 3.5) + line([[0, -17], [-12, -46]], c, 3.5) + line([[27, -17], [15, -50], [23, -53]], c, 3.5) + rect(-20, -49, 16, 4, C.ink, 2), k, face < 0);       // 騎的人：hip 在 [x-12*k*face, y-52*k]
export const ladder = (x, y, h = 130, tilt = 14) => `<g transform="translate(${x} ${y}) rotate(${tilt})">${rect(-13, -h, 4, h, C.yellow) + rect(9, -h, 4, h, C.yellow)}${Array.from({ length: Math.floor(h / 18) }, (_, i) => rect(-11, -12 - i * 18, 22, 3.5, C.yellow)).join('')}</g>`;
export const umbrella = (x, y, c = C.red, k = 1) => at(x, y, rect(-1.5, -52, 3, 52, C.ink) + path('M-42 -42 Q-36 -74 0 -76 Q36 -74 42 -42 Q32 -50 21 -42 Q10 -50 0 -42 Q-10 -50 -21 -42 Q-32 -50 -42 -42z', c), k);                              // 手握在 [x, y]
export const cart = (x, y, face = 1, k = 1) => at(x, y, poly([[-24, -44], [26, -44], [20, -18], [-18, -18]], 'rgba(197,204,216,.7)', `stroke="${C.dark}" stroke-width="2.5"`) + line([[-24, -44], [-36, -52]], C.dark, 3) + line([[-18, -18], [-16, -8], [20, -8]], C.dark, 2.5) + circ(-14, -4, 4, C.ink) + circ(18, -4, 4, C.ink), k, face < 0);                                 // 把手在 [x-36*k*face, y-52*k]
export const boat = (x, y, c = C.red, k = 1) => at(x, y, poly([[-52, -18], [52, -18], [38, 4], [-38, 4]], c) + rect(-52, -21, 104, 5, '#fff', 2), k);
export const lamp = (x, y, h = 130) => rect(x - 2.5, y - h, 5, h, C.dark) + rect(x - 10, y - 4, 20, 4, C.dark) + circ(x, y - h, 9, '#ffe9a8', `stroke="${C.dark}" stroke-width="2"`);
export const board = (x, y, w = 130, h = 75) => rect(x - w / 2, y, w, h, C.dark, 3) + rect(x - w / 2 + 4, y + 4, w - 8, h - 8, '#fff');                                     // 白板或布告欄
export const counter = (x, y, w = 160, h = 58, c = '#d8b98f') => rect(x - w / 2, y - h, w, h, c) + rect(x - w / 2 - 4, y - h - 5, w + 8, 7, C.woodD, 2);
export const svgOf = (inner) => `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img">${inner}</svg>`;
/** 照片載不到、又沒有插畫時的說明卡（中文場景說明，一行 16 字）。 */
export const noPhoto = (alt) => rect(0, 0, 400, 300, '#eef3f7') + rect(168, 44, 64, 46, '#b9c8d6', 7) + circ(200, 68, 13, '#eef3f7') + circ(200, 68, 7, '#b9c8d6') + rect(182, 37, 20, 9, '#b9c8d6', 2)
  + `<text x="200" y="122" text-anchor="middle" font-size="15" font-weight="700" fill="${C.ink}">照片還沒下載好，連上網路就會出現</text>`
  + (alt.match(/.{1,20}/gu) || []).map((s, i) => `<text x="200" y="${158 + i * 26}" text-anchor="middle" font-size="16" fill="${C.dark}">${s}</text>`).join('');
