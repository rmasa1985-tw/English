// world.js：海上的島。形狀、碼頭、要開墾的地塊、出海條件都在這裡。在 data-*.js 之後、game.js 之前載入。
// 座標和以前一樣：家在 (5,5) 附近，x 往右下、y 往左下。可以是負數，所以取整數要用 Math.floor，不要用 | 0。
'use strict';
const coast = x => 20.6 + Math.sin(x * .35) * .8 + Math.sin(x * .9 + 1) * .35;   // 家鄉島南邊的海岸。不要改，舊存檔的東西照這條線擺
// dock 碼頭 [x0,y0,x1,y1)；fish 釣魚和上船的格子；moor 船停的位置
// boat 要第幾艘船；cap 體力上限要多少；cost 第一次出海用掉的體力；h 要學滿幾小時英文；far 地塊的起始難度
const ISL = [
  { id: 'home', name: '家鄉島', en: 'Home Island', dock: [6, 15, 8, 25.6], fish: [6, 25], moor: [9.3, 24.6] },
  { id: 'coco', name: '椰林島', en: 'Palm Island', cx: 23, cy: 46, r: 10.5, dock: [22, 31.6, 24, 38], fish: [22, 32], moor: [25.4, 33], boat: 1, cap: 150, cost: 80, h: 3, far: 4, say: '沙灘和椰子樹，離家最近' },
  { id: 'sakura', name: '櫻花島', en: 'Blossom Island', cx: 68, cy: 10, r: 11.5, dock: [51.6, 9, 58, 11], fish: [52, 10], moor: [53, 12.4], boat: 2, cap: 200, cost: 120, h: 12, far: 6, say: '整座島都是櫻花' },
  { id: 'snow', name: '雪之島', en: 'Snow Island', cx: -36, cy: 6, r: 11.5, dock: [-26, 5, -19.6, 7], fish: [-20, 6], moor: [-21, 8.4], boat: 2, cap: 260, cost: 160, h: 25, far: 8, say: '一年到頭都下過雪' },
  { id: 'moon', name: '月光島', en: 'Moon Island', cx: 64, cy: 48, r: 12.5, dock: [45.6, 47, 53, 49], fish: [46, 48], moor: [47, 50.4], boat: 3, cap: 330, cost: 220, h: 50, far: 10, say: '最遠的島，草地會發出淡淡的藍光' },
];
const ISLE = Object.fromEntries(ISL.map(i => [i.id, i])), HOMEBOX = [-13, -13, 45];
// 離海岸幾格：負的在陸地上，正的在海裡
function shoreOf(I, x, y) {
  if (I.id === 'home') {
    const dw = HOMEBOX[0] + Math.sin(y * .42) * .8 + Math.sin(y * .95 + 2) * .4 - x, de = x - HOMEBOX[2] - Math.sin(y * .38 + 1) * .9 - Math.sin(y * .9) * .35;
    const a = Math.max(dw, de) + 7, b = Math.max(HOMEBOX[1] + Math.sin(x * .4 + 2) * .8 + Math.sin(x * .85) * .4 - y, y - coast(x)) + 7;
    return (a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b)) - 7;       // 四個角磨圓。離東西兩邊 7 格以上，就是原本的南邊海岸
  }
  const dx = x - I.cx, dy = y - I.cy, d = Math.hypot(dx, dy); if (d > I.r + 16) return d - I.r;
  const t = Math.atan2(dy, dx), s = I.cx; return d - I.r * (1 + .075 * Math.sin(3 * t + s) + .05 * Math.sin(5 * t + s * 2) + .03 * Math.sin(8 * t + s * 3));
}
function near(x, y) { let b = ISL[0], m = 1e9; for (const I of ISL) { const d = I.cx === undefined && (x < -34 || x > 66 || y < -34 || y > 42) ? 20 : shoreOf(I, x, y); if (d < m) { m = d; b = I; } } return [m, b]; }
const shore = (x, y) => near(x, y)[0], isleAt = (x, y) => near(x, y)[1].id;
const sandLine = (x, y) => -1.5 - (noise(x * 1.3, y > 8 && y < 26 ? 7 : y * 1.3) - .5) * .7;      // 沙灘有多寬。家鄉島南邊和以前一樣
const pierOf = (x, y) => ISL.find(({ dock: q }) => x >= q[0] && x < q[2] && y >= q[1] && y < q[3]);
const isPier = (x, y) => !!pierOf(x, y) && shore(x, y) > -.9;
const sand = (x, y) => shore(x, y) > sandLine(x, y);

// ── 地塊：每座島切成 4×4 格一塊，邊邊太小的併到旁邊那塊 ─────────────────────
const TILE = new Map(), PLOTS = {}, START = ['1,1', '2,1', '1,2', '2,2', '1,3', '1,4'];
(() => {
  const raw = {}, piers = [];
  for (let y = -20; y < 66; y++) for (let x = -52; x < 84; x++) {
    const [d, I] = near(x + .5, y + .5); if (isPier(x + .5, y + .5)) { piers.push([x, y, pierOf(x + .5, y + .5)]); continue; } if (d >= -.15) continue;
    const b = I.id === 'home' ? Math.min(4, y >> 2) : y >> 2, k = (x >> 2) + ',' + b; (raw[k] ||= { id: k, isl: I.id, tiles: [] }).tiles.push([x, y]);
  }
  for (const q of Object.values(raw).sort((a, b) => a.tiles.length - b.tiles.length)) if (q.tiles.length < 8) {
    const [a, b] = q.id.split(',').map(Number), t = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([u, v]) => raw[(a + u) + ',' + (b + v)]).filter(o => o && o.isl === q.isl).sort((m, n) => n.tiles.length - m.tiles.length)[0];
    if (t) { t.tiles.push(...q.tiles); delete raw[q.id]; }
  }
  Object.assign(PLOTS, raw);
  for (const q of Object.values(PLOTS)) for (const [x, y] of q.tiles) TILE.set(x + ',' + y, q.id);
  for (const I of ISL) { const [x, y] = I.fish, l = Object.values(PLOTS).filter(q => q.isl === I.id); I.plots = l.map(q => q.id); I.land = I.id === 'home' ? '1,4' : l.map(q => [Math.min(...q.tiles.map(t => Math.hypot(t[0] - x, t[1] - y))), q.id]).sort((a, b) => a[0] - b[0])[0][1]; }
  for (const [x, y, I] of piers) TILE.set(x + ',' + y, I.land);
  for (const q of Object.values(PLOTS)) {
    const [a, b] = q.id.split(',').map(Number), I = ISLE[q.isl], [la, lb] = I.land.split(',').map(Number), n = q.tiles.length;
    q.d = q.isl === 'home' ? Math.max(1, Math.max(1 - a, a - 2, 0) + Math.max(1 - b, b - (a === 1 ? 4 : 2), 0)) : I.far + Math.abs(a - la) + Math.abs(b - lb);
    q.sta = Math.min(60, 10 + q.d * 5); q.pay = 20 + q.d * 15;
    const mx = q.tiles.reduce((s, t) => s + t[0] + .5, 0) / n, my = q.tiles.reduce((s, t) => s + t[1] + .5, 0) / n; q.mid = [mx, my];
    const c = q.tiles.map(t => [Math.hypot(t[0] + 1 - mx, t[1] + 1 - my) + (shore(t[0] + .5, t[1] + .5) > -.9 ? 3 : 0), t]).sort((u, v) => u[0] - v[0])[0][1]; q.sign = q.id === '0,4' ? [3.4, 16.6] : n === 16 && mx % 1 === 0 ? [mx, my] : [c[0] + .5, c[1] + .5];
    q.nei = [...new Set(q.tiles.flatMap(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([u, v]) => TILE.get((x + u) + ',' + (y + v)))).filter(k => k && k !== q.id))];
  }
})();
const cidOf = (x, y) => TILE.get(Math.floor(x) + ',' + Math.floor(y));

// ── 每座島的顏色和樹 ──────────────────────────────────────
const hexes = l => l.map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const repaint = (s, f) => { const mk = c => { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const g = o.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0); const im = g.getImageData(0, 0, o.width, o.height), d = im.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] && !(d[i] === 38 && d[i + 1] === 49 && d[i + 2] === 90)) { const r = f(d[i], d[i + 1], d[i + 2]); if (r) [d[i], d[i + 1], d[i + 2]] = r; } g.putImageData(im, 0, 0); return o; }; return { ...s, c: mk(s.c), f: mk(s.f) }; };
const leafy = (r, g, b) => g > r, step4 = (pal, lo, hi) => { const P = hexes(pal); return (r, g, b) => leafy(r, g, b) ? P[Math.max(0, Math.min(3, Math.floor(((r + g + b) / 3 - lo) / (hi - lo) * 4)))] : null; };
function palm(s) {                                                         // 椰子樹：彎彎的樹幹、六片葉子
  const p = new Pix(50, 60), bend = s % 2 ? 1 : -1; let hx = 25, hy = 20;
  for (let i = 0; i <= 36; i++) { const t = i / 36, x = Math.round(25 - bend * 6 + bend * 7 * t * t), y = 57 - i; for (let k = 0; k < (i < 5 ? 5 : 4); k++) p.set(x + k, y, i % 5 === 0 ? '#8a5d42' : k < 1 ? '#d9b080' : k < 3 ? '#b98a5e' : '#94684a'); hx = x + 2; hy = y; }
  const L = ['#2f6b52', '#458a55', '#67aa5a', '#a3d06c'];
  for (const [dx, dy, dr] of [[-21, 9, 0], [21, 9, 0], [-20, -3, 1], [20, -3, 1], [-11, -11, 2], [12, -11, 2], [-9, 15, 0], [10, 15, 0]]) for (let i = 0; i <= 24; i++) { const t = i / 24, x = hx + dx * t, y = hy + dy * t * t - Math.sin(t * 3.14) * (dr ? 5 : 8), w = 1 + Math.sin(Math.min(1, t * 1.25) * 3.14) * 3.4; for (let k = 0; k < w; k++) { if (k > 1 && i % 3 === 0) continue; p.set(x, y + k, L[k < 1 ? 3 : k < 2 ? 2 : dr ? 2 : 1]); } }
  for (const [x, y] of [[-2, 3], [2, 4], [0, 5]]) { p.rect(hx + x - 1, hy + y - 1, 3, 3, '#8a5d42'); p.set(hx + x - 1, hy + y - 1, '#c99a6b'); }
  return sprite(p.outline(), 24, 58);
}
const THEME = {
  home: { G: ['#79b45c', '#88c265', '#97cd70', '#a9d97e'], A: ['#e6cf9c', '#f0dcae', '#f8e9c4'], tuft: '#6aa551', dots: ['#ffffff', '#ffe58a', '#a9cdfb'], tree: i => TREES[i % 5], map: '#8fce6c' },
  coco: { G: ['#a9c765', '#b9d272', '#cadc82', '#dce698'], A: ['#ecd29a', '#f6e2b0', '#fdf0cc'], tuft: '#93b153', dots: ['#ffffff', '#ff9d8a', '#ffe58a'], trees: [palm(1), palm(2), palm(3)], map: '#d3e08a' },
  sakura: { G: ['#86bb74', '#97c97f', '#acd68c', '#f0c3d2'], A: ['#ead6bd', '#f4e4cf', '#fcf1e2'], tuft: '#d98fae', dots: ['#ffdde6', '#f3b4c8', '#ffffff'], trees: [TREES[5], roundTree(PINK, 8), roundTree(PINK, 11), TREES[0]], map: '#f3b4c8' },
  snow: { G: ['#d6e6f5', '#e3eef9', '#eef5fc', '#ffffff'], A: ['#c5d3e6', '#d3dfee', '#e2ebf5'], tuft: '#b7cce2', dots: ['#ffffff', '#cfe3ff', '#a9cdfb'], trees: [pine(1), pine(2), pine(4)].map(s => repaint(s, step4(['#5d8aa0', '#a9c9dc', '#e4f0fa', '#ffffff'], 60, 150))), map: '#f2f8ff' },
  moon: { G: ['#4f8f9a', '#5b9ea6', '#6bb0b2', '#8ccfc8'], A: ['#b9b6d8', '#cac8e4', '#dedcf0'], tuft: '#8fe0dd', dots: ['#e3fff8', '#c9b8ff', '#ffe58a'], trees: [roundTree(GREEN, 6), roundTree(GREEN, 9), pine(3)].map((s, i) => repaint(s, step4(i === 1 ? ['#4a4a8e', '#6c68b8', '#9a92e0', '#d5ccff'] : ['#3a5a9c', '#5480c4', '#86b4ea', '#d3ecff'], 60, 150))), map: '#8fb8e8' },
};
for (const k in THEME) { const t = THEME[k]; t.G = hexes(t.G); t.A = hexes(t.A); t.tree ||= i => t.trees[i % t.trees.length]; }
THEME.snow.weed = WEED.map(s => repaint(s, step4(['#7fa6c0', '#b4d0e2', '#e4f0fa', '#ffffff'], 60, 150))); THEME.moon.weed = WEED.map(s => repaint(s, step4(['#3a5a9c', '#5480c4', '#86b4ea', '#d3ecff'], 60, 150)));

// ── 船：小木舟、帆船、探險船 ────────────────────────────────
const hull = (p, x, y, w, h, c) => { for (let j = 0; j < h; j++) { const n = Math.round(j * j / h * .9) + (j > h - 2 ? 1 : 0); for (let i = n; i < w - n; i++) p.set(x + i, y + j, j < 1 ? c[0] : j === 2 ? c[3] : i < w * .35 ? c[1] : c[2]); } };
const sail = (p, x, y, w, h, a, b, d) => { for (let j = 0; j < h; j++) for (let i = 0; i < w * (j + 1) / h; i++) p.set(x + d * i, y + j, (j >> 2) & 1 ? b : a); };
const BOATS = [null,
  { name: '小木舟', en: 'rowboat', cost: 800, s: (() => { const p = new Pix(34, 18); hull(p, 3, 7, 28, 8, ['#e9c38f', '#c99a6b', '#a9794f', '#8a5d42']); p.line(6, 3, 26, 10, '#8a5d42'); p.rect(4, 2, 3, 3, '#e9c38f'); return sprite(p.outline(), 17, 14); })() },
  { name: '帆船', en: 'sailboat', cost: 4000, s: (() => { const p = new Pix(44, 50); p.rect(21, 4, 2, 34, '#8a5d42'); sail(p, 24, 6, 15, 26, '#ffffff', '#8cb8ee', 1); sail(p, 19, 11, 12, 21, '#ffffff', '#e3ebf6', -1); p.rect(23, 2, 6, 3, '#e4574a'); hull(p, 4, 36, 36, 10, ['#ffffff', '#5b8fce', '#4473b3', '#ffffff']); return sprite(p.outline(), 22, 44); })() },
  { name: '探險船', en: 'explorer ship', cost: 15000, s: (() => { const p = new Pix(62, 62); p.rect(19, 6, 2, 40, '#8a5d42'); p.rect(38, 3, 2, 43, '#8a5d42'); sail(p, 22, 9, 13, 30, '#fff4d6', '#f2c14a', 1); sail(p, 41, 6, 15, 33, '#fff4d6', '#f2c14a', 1); sail(p, 17, 14, 12, 25, '#ffffff', '#f3e3b8', -1); p.rect(40, 1, 8, 4, '#26315a'); p.set(43, 2, '#ffe27a'); p.set(44, 3, '#ffe27a'); p.rect(8, 40, 12, 5, '#e9c38f'); hull(p, 3, 44, 55, 13, ['#f2c14a', '#a9583f', '#87412f', '#f2c14a']); for (let i = 0; i < 5; i++) p.rect(13 + i * 8, 49, 3, 3, '#ffe9a3'); return sprite(p.outline(), 31, 56); })() },
];

// ── 水泥地和花台 ──────────────────────────────────────────
const CEMENT = { name: '水泥', en: 'cement', cost: 8, s: diamond((a, b, x, y) => Math.min(a, b, 1 - a, 1 - b) < .045 ? '#a9b2c3' : hash(x, y) > .93 ? '#b8c1d0' : hash(x + 9, y) > .95 ? '#dbe1eb' : '#c8cfdb') };
const planter = dirt => { const p = new Pix(36, 28), O = [18, 3]; const box = (x, y, z, w, d, h, c) => isoBox(p, [O[0], O[1] + 7], [x, y, z, w, d, h, c]); box(.04, .04, 0, .92, .92, 7, ['#e6cda6', '#c9a87a', '#a9825a']); for (let y = 0; y < 28; y++) for (let x = 0; x < 36; x++) { const X = (x + .5 - O[0]) / 16, Y = (y + .5 - O[1]) / 8, a = (X + Y) / 2, b = (Y - X) / 2; if (a > .15 && a < .85 && b > .15 && b < .85) p.set(x, y, hash(x, y) > .8 ? dirt[1] : b * 4 % 1 < .3 ? dirt[2] : dirt[0]); } return sprite(p.outline(), 18, 18); };
ITEMS.planter = { name: '花台', en: 'planter', cat: '農場', cost: 120, s: planter(['#a87850', '#b98a5e', '#8f6242']), wet: planter(['#785343', '#8a6350', '#634238']), block: 1, note: '，可以種作物，擺在水泥地上也行，不會長雜草' };
const isBed = v => v === 'bed' || v === 'planter';
