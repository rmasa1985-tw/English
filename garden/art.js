// art.js：所有像素圖都在這裡，用程式一格一格畫，沒有任何圖檔。
// 規則：1 個場景像素 = 1 個角色像素；一格一色；沒有漸層；外輪廓最後才加。

const INK = '#26315a';                       // 全世界共用的輪廓色
const TW = 32, TH = 16;                      // 一格地磚：32×16 菱形
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), s = t => t * t * (3 - 2 * t), u = s(x - xi), v = s(y - yi);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// ── 畫布小工具：一個格子陣列 ──────────────────────────────
class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  set(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  row(y, x0, x1, c) { for (let x = x0; x <= x1; x++) this.set(x, y, c); }
  line(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) for (let k = 0; k < t; k++) this.set(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n) + k, c);
  }
  art(rows, pal, ox = 0, oy = 0) { rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) this.set(ox + x, oy + y, pal[ch]); })); return this; }
  // 平行四邊形貼材質：o 原點，u、v 兩個邊，tex(a,b) 回傳顏色或 null
  face(o, u, v, tex) {
    const det = u[0] * v[1] - u[1] * v[0], xs = [o[0], o[0] + u[0], o[0] + v[0], o[0] + u[0] + v[0]], ys = [o[1], o[1] + u[1], o[1] + v[1], o[1] + u[1] + v[1]];
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
      const px = x + .5 - o[0], py = y + .5 - o[1], a = (px * v[1] - py * v[0]) / det, b = (u[0] * py - u[1] * px) / det;
      if (a >= 0 && a < 1 && b >= 0 && b < 1) { const c = tex(a, b, x, y); if (c) this.set(x, y, c); }
    }
  }
  outline(c = INK) {
    const o = this.d.slice(), at = (x, y) => x >= 0 && y >= 0 && x < this.w && y < this.h && o[y * this.w + x];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++)
      if (!at(x, y) && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) this.set(x, y, c);
    return this;
  }
  canvas(flip) {
    const cv = document.createElement('canvas'); cv.width = this.w; cv.height = this.h; const g = cv.getContext('2d', { willReadFrequently: true });          // 放在一般記憶體，小圖很多時 Chrome 才不會弄丟
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const c = this.d[y * this.w + x]; if (c) { g.fillStyle = c; g.fillRect(flip ? this.w - 1 - x : x, y, 1, 1); } }
    return cv;
  }
}
// 圖 + 錨點（腳底中間）
const sprite = (pix, ax, ay) => ({ c: pix.canvas(), f: pix.canvas(true), ax, ay, w: pix.w, h: pix.h });
const artSprite = (rows, pal, ink = INK) => { const w = Math.max(...rows.map(r => r.length)), p = new Pix(w + 2, rows.length + 2).art(rows, pal, 1, 1).outline(ink); return sprite(p, Math.round(p.w / 2), p.h - 1); };

// 一團一團的樹葉：每團是一顆球，光從左上來
function lobes(p, list, pal, seed = 0) {
  for (const [cx, cy, r, ry = r] of list) for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const nx = (x + .5 - cx) / r, ny = (y + .5 - cy) / ry, q = nx * nx + ny * ny; if (q > 1) continue;
    let l = -nx * .42 - ny * .62 + Math.sqrt(1 - q) * .5 + (hash(x + seed, y * 3 + seed) - .5) * .28 + (bayer(x, y) - .5) * .22;
    p.set(x, y, pal[l > .82 ? 3 : l > .42 ? 2 : l > -.02 ? 1 : 0]);
  }
  return p;
}

// ── STEP 1～4：小人。五層共用同一套動作，換造型不用重畫動作 ─────────
// 方向 0南 1東南 2東 3東北 4北；5～7 用鏡射。畫格加大到 22×30，留位置給帽子和兔耳
const SKINS = [['#fbd9bd', '#eeb394'], ['#f3c19b', '#dc9b74'], ['#d99a6c', '#b97849'], ['#a56a45', '#83502f']];
const EYES = ['#2b2f55', '#2f6fae', '#3d8a63', '#8a5a34'];
const HAIRC = [['#3a3550', '#575174', '#282440'], ['#7a4a33', '#a06a48', '#5b3426'], ['#d9803f', '#f0a65f', '#b0602c'], ['#f0cf72', '#fbe7a4', '#cfa648'], ['#6fa9dc', '#a3d0f2', '#4a80b8'], ['#e6ecf6', '#ffffff', '#bcc7de'], ['#e79ab8', '#f8c4d6', '#c4708f'], ['#37302d', '#645349', '#241d1b']];
const CLOTHC = [['#3f74c4', '#2c5599'], ['#4fb0c9', '#35879f'], ['#e4674f', '#b8483a'], ['#f2c14a', '#cb962b'], ['#7bab54', '#577f3b'], ['#8f79c9', '#6a58a0'], ['#f4f6fb', '#c5cfe3']];
const CLOTHES = ['吊帶褲', 'T 恤短褲', '洋裝', '雨衣', '水手衫'];
const SEX = ['男生', '女生'], GIRL = ['吊帶裙', 'T 恤短裙'], clothName = (i, sex) => sex && GIRL[i] || CLOTHES[i];        // look.sex：女生有睫毛，褲裝改成裙裝
const HAIRS = ['短髮', '鮑伯頭', '長髮', '丸子頭', '刺蝟頭', '旁分', '雙馬尾', '馬尾', '長捲髮'];
// 衣服、顏色、配件的價格，順序和上面的名稱一樣。0 是一開始就有的。膚色、眼睛、頭髮不用錢
const PRICE = { clothes: [0, 60, 150, 200, 260], color: [0, 40, 40, 40, 40, 80, 80], hat: [0, 0, 80, 120, 320, 220, 160] };
const HATS = ['不戴', '草帽', '鴨舌帽', '毛帽', '兔耳朵', '花圈', '漁夫帽'];

function drawPerson(look, dir, f) {          // f：0 站立，1～6 走路
  const p = new Pix(22, 30), O = 2, Q = 6;
  const step = [0, 1, 2, 1, -1, -2, -1][f], bob = [0, 0, -1, 0, 0, -1, 0][f];
  const set = (x, y, c) => p.set(x + O, y + Q, c), row = (y, a, b, c) => p.row(y + Q, a + O, b + O, c);
  const up = (y, a, b, c) => row(y + bob, a, b, c), dot = (x, y, c) => set(x, y + bob, c);
  const [sk, sk2] = SKINS[look.skin], [c1, c2] = CLOTHC[look.color], [h1, h2, h3] = HAIRC[look.hairColor];
  const side = dir === 2, back = dir > 2, girl = look.sex === 1, style = look.clothes, skirt = girl && (style < 2 || style === 4), white = '#fbfcff', navy = '#33406f';

  // 第 1 層 膚色：腿、手、頭
  const pants = skirt ? sk : style === 0 ? c1 : style === 1 ? navy : style === 4 ? navy : style === 5 ? '#33406a' : style === 7 ? '#6b5442' : sk, shoe = style === 3 ? '#e4674f' : style === 5 ? '#6f97d0' : '#4a3b52';
  const leg = (x, lift, dark) => { for (let y = 17; y <= 21 - lift; y++) row(y, x, x + 1, skirt ? dark ? sk2 : sk : style === 0 ? (dark ? c2 : c1) : style === 1 && y < 20 || style === 4 && y < 21 || style === 5 || style === 7 ? pants : dark ? sk2 : sk); row(22 - lift, x, x + 1 + (side ? 1 : 0), shoe); };
  if (side) { const s = step; leg(8 - s, s < 0 ? 0 : Math.abs(s) > 1 ? 1 : 0, 1); leg(8 + s, 0, 0); }
  else { leg(6, step > 0 ? step : 0, 0); leg(10, step < 0 ? -step : 0, 1); }

  // 第 3 層 衣服（先畫身體，頭會蓋在上面）
  const bx = side ? 6 : 6, bw = side ? 10 : 11, shirt = style === 0 ? white : style === 5 ? '#6f93cf' : style === 6 ? '#eea6b6' : style === 7 ? '#8b97b5' : c1;
  for (let y = 13; y <= 18; y++) up(y, bx, bw, shirt);
  for (let y = 14; y <= 18; y++) dot(bw, y, style === 0 ? '#c9d6ee' : style === 5 ? '#5677b2' : style === 6 ? '#d98a9d' : c2);
  if (style === 0) { for (let y = 15; y <= 18; y++) up(y, bx + 1, bw - 1, c1); up(18, bx, bw, c2); if (!back) { dot(bx + 1, 14, c1); dot(bw - 1, 14, c1); dot(8, 16, '#f7dc7a'); } else { dot(7, 14, c1); dot(10, 14, c1); } }
  if (style === 1) up(18, bx, bw, navy);
  if (style === 2) { up(17, bx - 1, bw + 1, c1); up(18, bx - 1, bw + 1, c1); row(19 + bob, bx - 2 + (side ? 1 : 0), bw + 1, c2); if (!back) up(14, 7, 10, white); }
  if (style === 3) { for (let y = 17; y <= 19; y++) up(y, bx - 1, bw + 1, y === 19 ? c2 : c1); if (!back) for (let y = 15; y < 19; y += 2) dot(side ? 10 : 8, y, white); }
  if (style === 4) { for (let y = 14; y <= 17; y += 2) up(y, bx, bw, white); up(18, bx, bw, navy); if (!back) dot(8, 14, '#e4674f'); }
  if (style === 5) { if (!back) for (let y = 14; y <= 17; y++) up(y, side ? 9 : 8, side ? 10 : 9, '#a4d2f0'); else up(14, 6, 11, '#a4d2f0'); up(18, bx, bw, '#5677b2'); }      // 商人馬沙：藍外套、淺藍帽 T
  if (style === 6) { for (let y = 17; y <= 18; y++) up(y, bx - 1, bw + 1, '#f6ead6'); row(19 + bob, bx - 1 - (side ? 0 : 1), bw + 1 + (side ? 0 : 1), '#f6ead6'); row(20 + bob, bx - 1 - (side ? 0 : 1), bw + 1 + (side ? 0 : 1), '#dcc9a8'); if (!back) { dot(side ? 10 : 8, 15, '#ffe07a'); dot(side ? 9 : 7, 16, '#7bab54'); dot(side ? 10 : 9, 16, '#7bab54'); } }      // 花花：粉紅背心繡小花、米色長裙
  if (style === 7) { for (let y = 14; y <= 17; y++) { up(y, bx, bx + 1, '#ef8a3a'); up(y, bw - 1, bw, y > 14 ? '#c96a26' : '#ef8a3a'); if (back) up(y, bx, bw, '#ef8a3a'); } up(16, bx, bw, '#ffe27a'); up(18, bx, bw, '#4a3a30'); if (!back) dot(side ? 10 : 8, 18, '#f5c03f'); }      // 礦工頭頭：灰襯衫、橘色反光背心、皮帶
  if (skirt) { const a = style ? navy : c1, b = style ? '#26315a' : c2; up(18, bx - 1, bw + 1, a); row(19 + bob, bx - 1 - (side ? 0 : 1), bw + 1 + (side ? 0 : 1), a); row(20 + bob, bx - 1 - (side ? 0 : 1), bw + 1 + (side ? 0 : 1), b); }
  const arm = (x, s) => { for (let y = 14; y <= 17; y++) dot(x + (y > 15 ? s : 0), y, y === 17 ? sk : style === 0 ? white : y === 16 && style === 1 ? sk : style === 5 ? '#6484c0' : style === 6 ? (y < 15 ? '#eea6b6' : sk) : style === 7 ? (y < 16 ? '#8b97b5' : '#6f7b99') : y > 14 ? c2 : c1); };
  if (side) arm(8, -Math.sign(step)); else { arm(5, 0); arm(12, 0); if (step) { dot(5, step > 0 ? 18 : 17, sk); dot(12, step < 0 ? 18 : 17, sk); } }

  // 頭（膚色層的一部分）
  for (let y = 5; y <= 13; y++) up(y, y === 13 ? 5 : 4, y === 13 ? 12 : 13, sk);
  up(13, 6, 11, sk2);

  // 第 2 層 眼睛
  const ec = EYES[look.eyes], eye = x => { dot(x, 10, INK); dot(x, 11, ec); };
  if (dir === 0) { eye(6); eye(11); dot(5, 12, '#f3a08e'); dot(12, 12, '#f3a08e'); }
  if (dir === 1) { eye(8); eye(12); dot(7, 12, '#f3a08e'); dot(13, 12, '#f3a08e'); }
  if (dir === 2) { eye(12); dot(11, 12, '#f3a08e'); }
  if (girl && !back) for (const x of [[5, 12], [7, 13], [13]][dir]) dot(x, 10, INK);

  // 第 4 層 頭髮：先填滿頭型，再挖出臉
  const st = look.hair, bottom = [11, 13, 17, 11, 11, 11, 11, 11, 17][st];
  const win = [[5, 12], [7, 13], [10, 13], [13, 13], [99, 0]][dir];
  for (let y = 3; y <= bottom; y++) {
    const a = y === 3 ? 6 : y === 4 ? 4 : 3, b = y === 3 ? 11 : y === 4 ? 13 : 14;
    for (let x = a; x <= b; x++) {
      const face = x >= win[0] && x <= win[1] + (dir > 0 && dir < 4 ? 1 : 0);
      if (y >= 8 && face && !(y === 8 && (x + dir) % 3 === 0)) continue;
      if (y > 13 && dir < 2 && x > 4 && x < 13) continue;
      if (y > 13 && side && x > 7) continue;
      if (y === bottom && (x + st) % 3 === 1) continue;
      dot(x, y, y >= bottom - 1 || x === b ? h3 : y === 5 && x > 4 && x < 10 || y === 6 && x > 5 && x < 8 ? h2 : h1);
    }
  }
  if (st === 3) { const k = dir === 0 || dir === 4 ? 7 : 5; up(1, k, k + 3, h1); up(2, k, k + 3, h1); up(0, k + 1, k + 2, h2); up(3, k, k + 3, h3); }
  if (st === 4) for (const [x, y] of [[4, 3], [6, 2], [7, 2], [9, 1], [9, 2], [11, 2], [13, 3], [2, 6], [15, 6], [2, 9], [15, 9]]) dot(x, y, h1);

  if (st === 5) { for (const [x, y] of [[6, 2], [7, 2], [8, 2], [9, 2], [10, 2], [5, 2], [5, 1], [7, 1], [4, 2], [14, 4], [15, 5]]) dot(x, y, h1); if (dir === 0) { dot(3, 11, sk2); dot(14, 11, sk2); for (const [x, y] of [[8, 8], [9, 8], [10, 8], [9, 9], [10, 9], [11, 9]]) dot(x, y, h1); dot(5, 9, h3); } }      // 短髮旁分、頭頂翹一撮

  if (st === 6) for (const x of [[1, 15], [1, 15], [4], [1, 15], [1, 15]][dir]) { for (let y = 8; y <= 15; y++) { const w = y > 13 ? 0 : 1; up(y, x, x + w, y > 12 ? h3 : y === 9 ? h2 : h1); } up(8, x, x + 1, '#f0607e'); }      // 雙馬尾
  if (st === 7) { const [x, w] = [[15, 1], [1, 1], [0, 2], [4, 2], [7, 3]][dir]; for (let y = 6; y <= 15; y++) up(y, x, x + (y > 13 ? w - 1 : w), y > 13 ? h3 : y < 9 && y > 6 ? h2 : h1); up(6, x, x + w, '#f0607e'); }                                                                                    // 馬尾

  if (st === 8) { for (let y = 9; y <= 17; y++) { const w = (y >> 1) & 1; if (dir < 2 || dir > 2) { up(y, 2 + w, 3 + w, y > 14 ? h3 : w ? h2 : h1); up(y, 14 - w, 15 - w, y > 14 ? h3 : h1); } else up(y, 2 + w, 5 + w, y > 14 ? h3 : w ? h2 : h1); } if (!back) dot(dir === 2 ? 8 : 4, 11, '#fff4d8'); }      // 長捲髮：兩側一波一波，配小耳環

  if (look.beard && !back) { const [a, b] = [[5, 12], [7, 13], [9, 13]][dir]; for (let y = 12; y <= 15; y++) up(y, a + (y > 13 ? y - 13 : 0), b - (y > 14 ? 1 : 0), y > 13 ? h3 : h1); up(12, a + 2, b - 1, h2); if (!side) up(13, dir ? 10 : 8, dir ? 11 : 9, '#b9605a'); else dot(13, 13, '#b9605a'); }      // 大鬍子

  // 第 5 層 配件：想加新帽子，只要在這裡多畫一種
  const sh = dir === 0 || dir === 4 ? 0 : 1, hat = look.hat;
  if (hat === 1) { up(1, 6 + sh, 10 + sh, '#fbe39a'); for (let y = 2; y <= 4; y++) up(y, 5, 12, y === 2 ? '#fbe39a' : '#eec76a'); up(4, 5, 12, c1); up(5, 1, 16, '#fbe39a'); up(6, 1, 16, '#e0b254'); if (!back) up(6, 3, 14, '#eec76a'); }
  if (hat === 2) { up(1, 6, 11, c1); for (let y = 2; y <= 5; y++) up(y, 4, 13, y === 5 ? c2 : c1); if (dir === 0) up(6, 4, 13, c2); if (dir === 1) up(6, 7, 16, c2); if (dir === 2) up(6, 10, 17, c2); if (dir === 0) up(3, 8, 9, white); }
  if (hat === 3) { up(0, 8, 9, white); up(1, 7, 10, white); for (let y = 2; y <= 4; y++) up(y, 4 - (y > 2 ? 1 : 0), 13 + (y > 2 ? 1 : 0), c1); for (let x = 3; x <= 14; x++) { dot(x, 5, x % 2 ? white : '#d4deef'); dot(x, 6, x % 2 ? '#d4deef' : white); } }
  if (hat === 4) for (const x of side ? [6, 9] : [5, 11]) for (let y = -4; y <= 3; y++) { dot(x, y, white); dot(x + 1, y, y > -3 && y < 2 && !back ? '#f6b3c4' : white); }
  if (hat === 5) for (let x = 3; x <= 14; x++) { dot(x, 5, '#6fa552'); if (x % 3 === 0) { const c = ['#f58fb0', '#ffe07a', '#8cc4f5', '#ffffff'][(x / 3) % 4]; dot(x, 4, c); dot(x, 5, c); dot(x + 1, 4, c); dot(x + 1, 5, '#6fa552'); } }
  if (hat === 6) { up(2, 5, 12, c1); for (let y = 3; y <= 5; y++) up(y, 4, 13, c1); up(4, 4, 13, c2); up(6, 2, 15, c1); up(7, 2, 15, c2); }
  if (hat === 7) { up(1, 6, 11, '#ffe27a'); for (let y = 2; y <= 4; y++) up(y, 4 - (y > 2 ? 1 : 0), 13 + (y > 2 ? 1 : 0), y === 2 ? '#ffe27a' : '#f2b93a'); up(5, 2, 15, '#f2b93a'); up(6, 2, 15, '#c98a22'); if (!back) { const x = [7, 10, 13][dir]; up(2, x, x + 3, '#5b6785'); up(3, x, x + 3, '#fffbe0'); up(4, x, x + 3, '#5b6785'); dot(x + 1, 3, '#ffffff'); } }      // 礦工安全帽和頭燈
  return p.outline();                         // 外輪廓最後一次加，換帽子也不會破
}
const personCache = new Map();
function person(look) {
  const k = JSON.stringify(look); if (personCache.has(k)) return personCache.get(k);
  const set = [];
  for (let d = 0; d < 5; d++) set[d] = [0, 1, 2, 3, 4, 5, 6].map(f => drawPerson(look, d, f));
  for (let d = 5; d < 8; d++) set[d] = set[8 - d].map(p => p.canvas(true));      // 左側直接鏡射
  for (let d = 0; d < 5; d++) set[d] = set[d].map(p => p.canvas());
  if (personCache.size > 30) personCache.clear();
  personCache.set(k, set); return set;
}

// ── 作物：成熟的樣子用字元畫，花苞期由程式改色 ─────────────────
const LEAF = { g: '#5fa04e', G: '#3f7a45', l: '#9ccc62', n: '#a9794f' };
// need：0 只要水，1 還要肥料，2 還要肥料和農藥
const CROPS = {
  carrot: { name: '胡蘿蔔', cost: 5, sell: 10, time: 40, need: 0, pal: { o: '#f08a3c', O: '#ffb066' }, art: ['..l..g..l.', '.lgl.g.lg.', '.gl.ggl.g.', '..gggGgg..', '...gGgg...', '...oOOo...', '...oooo...', '....oo....'] },
  tulip: { name: '鬱金香', cost: 8, sell: 17, time: 75, need: 1, pal: { r: '#ee6f86', R: '#ffb0bd' }, art: ['....r.r.......', '....rRr..r.r..', '.r.rrRr..rRr..', '.rRrrrr..rRr..', '.rRr.g...rrr..', '.rrr.g....g...', '..g..g.g..g...', '..gg.ggg.gg...', '...ggGgGgg....', '....gGgg......'] },
  tomato: { name: '番茄', cost: 12, sell: 25, time: 150, need: 1, pal: { r: '#df4b3e', R: '#ff9a84' }, art: ['......n.....', '...lgln.....', '..gggnglg...', '..grRngg....', '.lgrrgngrR..', '.ggg.gngrr..', '..rRggnggl..', '..rrg.ngg...', '...ggGngg...', '.....GnG....'] },
  sunflower: { name: '向日葵', cost: 20, sell: 42, time: 300, need: 2, pal: { y: '#f6c23c', Y: '#ffe27a', b: '#7a4a2e', B: '#a06a3e' }, art: ['....yyyy....', '..yyYyyYyy..', '..yYbbbbYy..', '.yybbBbbbyy.', '.yYbBbbBbYy.', '.yybbbBbbyy.', '..yYbbbbYy..', '..yyYyyYyy..', '....yygyy...', '.....gg.....', '.....g......', '..gg.g..gg..', '..lggg.ggl..', '...lgggg....', '.....g......', '.....G......'] },
  lavender: { name: '薰衣草', cost: 35, sell: 67, time: 600, need: 2, pal: { v: '#8a75d6', V: '#bcaaf4' }, art: ['..v....v...v..', '..V.v..V.v.V..', '..v.V..v.V.v..', '..V.v..V.v.V..', '..v.V..v.V.v..', '...gv..g.vg...', '...g.g.g.g.g..', '....ggggg.g...', '.....gGgGg....', '......gGg.....'] },
  pumpkin: { name: '南瓜', cost: 60, sell: 110, time: 1200, need: 2, pal: { o: '#ea8a35', O: '#c56a28' }, art: ['......GG........', '.....lG.gg......', '...ooOGOoo.gg...', '..oOooOooOo.gg..', '.oOooOooOooOog..', '.oOooOooOooOo...', '.oOooOooOooOo...', '..oOooOooOoo....', '...oooooooo.....'] },
  hydrangea: { name: '藍繡球', cost: 100, sell: 180, time: 2700, need: 2, pal: { b: '#7ba9ee', B: '#4f7fd2', c: '#cfe3ff' }, art: ['....bBbb.........', '..bBbcBbb.bb.....', '..BbcbbBbbBcbb...', '..bBbbcbBbcbBb...', '.g.bbBbbgbBbbb...', '.gggbbbgggbbbg...', '..glgggGglgggl...', '...ggGgggGggg....', '.....gGggGg......', '......G..G.......'] },
};
const SPROUT = [artSprite(['.n.n.'], { n: '#d8b78c' }), artSprite(['.l..l.', '.gl.g.', '..gg..', '..G...'], LEAF), artSprite(['..l...l.', '.lgl.lg.', '..ggg.g.', '.l.gggg.', '..gggG..', '...gG...'], LEAF)];
function growArt(c) {                         // 由成熟的圖自動產生花苞期
  const bud = {}; for (const k in c.pal) bud[k] = k === k.toUpperCase() ? '#b9da7c' : '#86bb5c';
  c.stages = [SPROUT[0], SPROUT[1], SPROUT[2], artSprite(c.art.slice(c.art.length > 12 ? 4 : 1), { ...LEAF, ...bud }), artSprite(c.art, { ...LEAF, ...c.pal })];
  return c;
}
Object.values(CROPS).forEach(growArt);

// ── 動物 ───────────────────────────────────────────
const RABBIT = ['.......w..w..', '.......wp.wp.', '.......wp.wp.', '.......wwwww.', '..www.wwwwwww', '.wwwwwwwwweww', 'wwwwwwwwwwwwp', 'wwwwwwwwwwwg.', 'gwwwwwwwwww..', '.gwwwggwww...', '..www..www...'];
const ANIMALS = {
  rabbit: { name: '小白兔', s: artSprite(RABBIT, { w: '#fdfdff', g: '#cfd8ea', p: '#f4a9ba', e: INK }), v: 2.4, hop: 5 },
  brown: { name: '棕兔', s: artSprite(RABBIT, { w: '#c99a6b', g: '#a3754b', p: '#f4c0b0', e: INK }), v: 2.2, hop: 5 },
  tit: { name: '雪妖精', s: artSprite(['..wwwww...', '.wwwwwww..', '.wewwwew..', 'wwwwkwwww.', 'wwwwwwwwwb', 'gwwwwwwwbb', '.gwwwwwg.b', '...k.k....'], { w: '#ffffff', g: '#d3dcec', e: INK, k: '#5a5570', b: '#6b5a66' }), v: 2.8, hop: 6 },
  squirrel: { name: '松鼠', s: artSprite(['..tt.........', '.tttt...n.n..', '.ttTtt..nnnn.', '.tttTt.nnnnen', '..ttTt.nnnnnk', '...tTtnnnnn..', '..ttTnnnccn..', '..tTtnnnccnn.', '...ttnnnccn..', '....nnnnnn...', '....nnn.nn...'], { t: '#b86f3c', T: '#dc9a5e', n: '#c97f48', c: '#fbe9d2', e: INK, k: '#5a3b3b' }), v: 3.4, hop: 4 },
  penguin: { name: '企鵝', s: artSprite(['..bbbbbb..', '.bbbbbbbb.', '.bwwbbwwb.', '.bwewwewb.', '.bwwoowwb.', '.bbwwwwbb.', 'bbwwwwwwbb', 'bbwwwwwwbb', 'bbwwwwwwbb', '.bwwwwwwb.', '.bbwwwwbb.', '..oo..oo..'], { b: '#4a78bd', w: '#ffffff', o: '#f5a53c', e: INK }), v: 1.3, hop: 1 },
};
const SNACK = artSprite(['.ww..ww.', 'wWWwwWWw', '.wWWWWw.', '.wWWWWw.', 'wWWwwWWw', '.ww..ww.'], { w: '#d9a552', W: '#f3d391' });
const HEART = artSprite(['.rr.rr.', 'rRrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], { r: '#f0607e', R: '#ffc3cf' });
const DROP = artSprite(['..b..', '.bbb.', 'bcbbb', 'bcbbb', '.bbb.'], { b: '#5aa7ea', c: '#d3ecff' });
const COIN = artSprite(['..yyyy..', '.yYYYYy.', 'yYyyyyoy', 'yYyYoyoy', 'yYyYoyoy', 'yYyyyyoy', '.yooooy.', '..yyyy..'], { y: '#f5c03f', Y: '#ffeaa0', o: '#d08f22' });
const SHELL = artSprite(['...ww...', '.wpwwpw.', 'wpwpwpww', 'wpwpwpww', '.wpwpww.', '...ww...'], { w: '#fff4ee', p: '#f3b1a6' });
const CAN = artSprite(['..aaaa....', '.a....a..a', '.bbbbbb.aa', '.bcbbbbaa.', '.bcbbbb...', '.bbbbbb...'], { a: '#8fb4d9', b: '#5b8fce', c: '#b5d6f7' });
const BAG = artSprite(['..nn.nn..', '...nnn...', '..wwwww..', '.wwwwwwW.', '.wwgwgwW.', '.wwwgwwW.', '.wwwgwwW.', '.wwwwwwW.', '..wwwww..'], { w: '#f4e3c0', W: '#d3b98a', n: '#a9794f', g: '#4f9a4a' });
const SPRAY = artSprite(['..aaaa...', '.aaaab.v.', '...a...v.', '..bbb....', '.bcbbb...', '.bcbbb...', '.bwwwb...', '.bwwwb...', '.bbbbb...'], { a: '#e4674f', b: '#7fc3b4', c: '#d6f3ec', w: '#ffffff', v: '#a9d8fa' });
const BUG = artSprite(['.k...k.', '..kkk..', '.rrkrr.', 'rkrkrkr', 'rrrkrrr', 'rkrkrkr', '.rrkrr.'], { r: '#e4574a', k: '#26315a' });
const HOE = artSprite(['GGGn...', 'gg.n...', 'g..n...', '...n...', '...n...', '...n...', '...n...', '...n...', '...n...'], { n: '#a9794f', g: '#9fb0c9', G: '#dde6f3' });
const SHOVEL = artSprite(['....nnn', '....n.n', '....nnn', '...n...', '..n....', 'ggn....', 'gGg....', 'ggg....'], { n: '#a9794f', g: '#9fb0c9', G: '#dde6f3' });
const FLY = [artSprite(['a.a', 'aka', 'b.b'], { a: '#8cc4f5', b: '#5f98dc', k: INK }, '#26315a00'), artSprite(['.a.', '.k.', '.b.'], { a: '#8cc4f5', b: '#5f98dc', k: INK }, '#26315a00')];

// ── 樹、灌木 ─────────────────────────────────────────
const GREEN = ['#2f6b52', '#458a55', '#67aa5a', '#9ccc6a'], TEAL = ['#27595c', '#357a70', '#4f9c84', '#83c2a0'], PINK = ['#b86a8e', '#dc8fac', '#f3b4c8', '#ffdde6'];
function trunk(p, x, y0, y1, w = 5) { for (let y = y0; y <= y1; y++) for (let i = 0; i < w; i++) p.set(x + i, y, i < 1 ? '#a9794f' : i < w - 2 ? '#8a5d42' : '#68432f'); p.set(x - 1, y1, '#8a5d42'); p.set(x + w, y1, '#68432f'); }
function roundTree(pal, s) {
  const p = new Pix(42, 56), j = i => (hash(s, i) - .5) * 4; trunk(p, 19, 36, 53);
  lobes(p, [[21, 30, 12, 9], [12 + j(1), 27, 9], [30 + j(2), 27, 9], [21, 20, 14, 12], [13 + j(3), 18, 8], [28 + j(4), 17, 9], [20 + j(5), 11, 9]], pal, s * 17); return sprite(p.outline(), 21, 54);
}
function pine(s) {
  const p = new Pix(34, 62); trunk(p, 15, 50, 59, 4);
  for (const [top, h, w] of [[32, 21, 14], [20, 20, 12], [9, 18, 9], [1, 14, 6]]) for (let y = 0; y < h; y++) { const r = 1 + (w - 1) * y / h, jag = y > h - 4; for (let x = -Math.ceil(r); x <= r; x++) { if (jag && (x + s + y) % 4 === 0 && y === h - 1) continue; const l = -x / r * .6 - y / h * .9 + .75 + (hash(x + s, y + top) - .5) * .5; p.set(17 + x, top + y, TEAL[l > .9 ? 3 : l > .45 ? 2 : l > 0 ? 1 : 0]); } }
  return sprite(p.outline(), 17, 60);
}
const TREES = [roundTree(GREEN, 1), roundTree(GREEN, 2), roundTree(GREEN, 3), pine(1), pine(2), roundTree(PINK, 5)];
function bush(dots, s) { const p = lobes(new Pix(26, 20), [[8, 12, 6.5], [18, 12, 6.5], [13, 9, 8], [13, 14, 9, 4.5]], GREEN, s); if (dots) for (let i = 0; i < 17; i++) { const x = 3 + hash(i, s) * 19 | 0, y = 3 + hash(s, i) * 13 | 0; if (p.get(x, y) && p.get(x + 1, y + 1)) { p.set(x, y, dots[1]); p.set(x + 1, y, dots[0]); p.set(x, y + 1, dots[0]); } } return sprite(p.outline(), 13, 18); }

// ── 還沒開墾的地：雜草、石頭、漂流木、木牌 ───────────────────────────
const WEED = [bush(null, 21), artSprite(['.l...l....l.', '.l.l.g.l..g.', 'l.gl.gl.g.g.', 'g.gg.gg.gl.l', '.ggg.ggggg.g', '.gGggGgggGg.', '..gGgGgGgG..', '...GGGGGG...'], LEAF), artSprite(['....aaa.....', '..aaAAaaa...', '.aAAAAaaabb.', '.aAAaaaabbb.', 'aaaaaaabbbbb', 'baaaabbbbbbb', '.bbbbbbbbbb.'], { A: '#e3e9f3', a: '#b9c4d8', b: '#8b9ab8' }), artSprite(['...........n..', '..........nn..', '.nnnnnnnnnnnn.', 'nNNNNNNNNNNnnn', 'nnnnnnnnnnnmmn', '.mmmmmmmmmmmm.'], { N: '#e6cda6', n: '#c9a87a', m: '#9c7a52' }), artSprite(['..nnnnnnn..', '.nNNNNNNNn.', '.nNmmmNNNn.', '.nNNNNNNnn.', '.mnnnnnnnm.', '.mmnmmnmmm.', '.mmnmmnmmm.', 'mmmnmmnmmmm'], { N: '#e8cc9c', n: '#b98a5e', m: '#8a5d42' })];
const SIGN = artSprite(['nnnnnnnnnnnnn', 'nNNNNNNNNNNNn', 'nNNNNNgNNNNNn', 'nNNNNNgNNNNNn', 'nNNNgggggNNNn', 'nNNNNNgNNNNNn', 'nNNNNNgNNNNNn', 'nNNNNNNNNNNNn', 'nnnnnnnnnnnnn', '.....nmn.....', '.....nmn.....', '.....nmn.....', '.....nmn.....'], { N: '#fff3d6', n: '#b98a5e', m: '#8a5d42', g: '#3f8a4a' });
const POTION_ART = artSprite(['...nnn...', '...www...', '...www...', '..wwwww..', '.wyyyyyw.', 'wyYYyyyyw', 'wyYyyyyyw', 'wyyyyyyyw', '.wyyyyyw.', '..wwwww..'], { n: '#b98a5e', w: '#d9ecfb', y: '#f5b52e', Y: '#fff0b0' });
const BOLT = artSprite(['...yy', '..yy.', '.yyyy', '...yy', '..yy.', '..y..'], { y: '#ffd84a' });

// ── 可以自己擺的東西 ─────────────────────────────────────
function diamond(col) { const p = new Pix(TW, TH); for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const a = ((x + .5) / 32 + (y + .5) / 16) - .5, b = ((y + .5) / 16 - (x + .5) / 32) + .5; if (a >= 0 && a < 1 && b >= 0 && b < 1) { const c = col(a, b, x, y); if (c) p.set(x, y, c); } } return sprite(p, 16, 8); }
const soil = (c) => diamond((a, b, x, y) => { const e = Math.min(a, b, 1 - a, 1 - b); if (e < .05) return c[3]; const r = b * 4 % 1; return hash(x, y) > .94 ? c[0] : r < .3 ? c[2] : r < .62 ? c[1] : c[0]; });
const SOIL_DRY = soil(['#b98a5e', '#a87850', '#8f6242', '#94684a']), SOIL_WET = soil(['#8a6350', '#785343', '#634238', '#6d4b3f']);
const STONE = diamond((a, b, x, y) => { const s = Math.floor(b * 2), o = s ? .5 : 0, u = (a * 2 + o) % 1, v = b * 2 % 1; if (u < .13 || v < .13) return hash(x, y) > .5 ? '#a9bf8a' : null; return hash(Math.floor(a * 2 + o) + s * 7, 3) > .5 ? (v < .35 ? '#eef3fa' : '#cdd8e8') : (v < .35 ? '#dfe8f3' : '#bccadd'); });
function fence(m) { const p = new Pix(38, 30), W = '#ffffff', S = '#cfdaea'; const post = (x, y) => { for (let i = 0; i < 13; i++) { p.set(x, y - i, W); p.set(x + 1, y - i, W); p.set(x + 2, y - i, S); } p.set(x + 1, y - 13, W); }; for (const [bit, sx] of [[1, 1], [2, -1]]) if (m & bit) for (const h of [10, 5]) { p.line(19, 19 - h, 19 + sx * 16, 27 - h, W, 1); p.line(19, 20 - h, 19 + sx * 16, 28 - h, S, 1); } post(18, 19); return sprite(p.outline(), 19, 19); }
const FENCE = [0, 1, 2, 3].map(fence);
const LAMP = (() => { const p = new Pix(13, 34); p.rect(6, 12, 2, 20, '#4b5c8f'); p.rect(4, 31, 6, 2, '#3a4876'); p.rect(3, 4, 7, 8, '#ffe9a3'); p.rect(4, 5, 2, 5, '#fffbe0'); p.rect(2, 3, 9, 1, '#3a4876'); p.rect(4, 1, 5, 2, '#4b5c8f'); p.rect(3, 12, 7, 1, '#3a4876'); return sprite(p.outline(), 7, 33); })();
const BENCH = (() => { const p = new Pix(30, 26), A = '#d9a873', B = '#b07f52'; const L = (x, y, n, c, h = 1) => p.line(x, y, x + n, y + n / 2, c, h); L(5, 4, 18, A, 3); L(5, 8, 18, B, 1); L(5, 9, 18, A, 2); L(4, 13, 18, A, 2); L(2, 14, 18, A, 2); L(1, 15, 18, B, 1); for (const [x, y] of [[4, 15], [20, 23]]) p.rect(x, y - 3, 2, 5, '#4b5c8f'); p.rect(23, 15, 2, 8, '#4b5c8f'); return sprite(p.outline(), 14, 21); })();
const SPRINK = (() => { const p = new Pix(16, 18); p.rect(7, 6, 2, 9, '#8fa6c9'); p.rect(5, 14, 6, 2, '#6a83ad'); p.rect(3, 4, 10, 2, '#5b8fce'); p.rect(2, 3, 2, 2, '#b5d6f7'); p.rect(12, 3, 2, 2, '#b5d6f7'); p.rect(7, 2, 2, 2, '#b5d6f7'); return sprite(p.outline(), 8, 16); })();
const WHEEL = [0, 1].map(k => { const p = new Pix(24, 40), C = ['#5b8fce', '#ffffff', '#8cc4f5', '#f58fb0']; p.rect(11, 14, 2, 24, '#f4f6fb'); p.rect(12, 14, 1, 24, '#c5cfe3'); for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const dx = x + .5 - 12, dy = y + .5 - 12, r = Math.hypot(dx, dy); if (r > 10.5) continue; const t = (Math.atan2(dy, dx) / Math.PI * 2 + 4 + k * .5 + r * .045) % 4; if (t % 1 < .62) p.set(x, y, C[t | 0]); } p.rect(11, 11, 2, 2, '#ffe07a'); return sprite(p.outline(), 12, 38); });
const SCARE = (() => { const p = new Pix(24, 34); p.rect(11, 20, 2, 13, '#a9794f'); p.rect(3, 15, 18, 2, '#a9794f'); p.rect(7, 14, 10, 9, '#4f7fd2'); p.rect(5, 14, 14, 3, '#6b9ae4'); p.rect(2, 15, 3, 2, '#f1d27a'); p.rect(19, 15, 3, 2, '#f1d27a'); p.rect(8, 7, 8, 7, '#fbe3b4'); p.set(10, 10, INK); p.set(13, 10, INK); p.rect(11, 12, 2, 1, '#e4674f'); p.rect(3, 6, 18, 2, '#e0b254'); p.rect(7, 2, 10, 4, '#f1d27a'); p.rect(7, 5, 10, 1, '#e4674f'); p.rect(14, 18, 2, 2, '#f1d27a'); return sprite(p.outline(), 12, 33); })();
const ITEMS = {
  bed: { name: '田地', cost: 15, s: SOIL_DRY, flat: 1 }, path: { name: '石板路', cost: 5, s: STONE, flat: 1 }, fence: { name: '白柵欄', cost: 6, s: FENCE[3], block: 1 },
  blue: { name: '藍花叢', cost: 12, s: bush(['#6f9fe8', '#d5e6ff'], 4), block: 1 }, rose: { name: '粉花叢', cost: 12, s: bush(['#f08aa8', '#ffe0e8'], 9), block: 1 }, sapling: { name: '小樹', cost: 25, s: TREES[1], block: 1 }, sakura: { name: '櫻花樹', cost: 60, s: TREES[5], block: 1 },
  lamp: { name: '路燈', cost: 30, s: LAMP, block: 1, glow: 1 }, bench: { name: '長椅', cost: 40, s: BENCH, block: 1 }, wheel: { name: '風車', cost: 35, s: WHEEL[0], block: 1 }, scare: { name: '稻草人', cost: 50, s: SCARE, block: 1 }, sprink: { name: '灑水器', cost: 120, s: SPRINK, block: 1, note: '自動澆 5×5' },
};

// ── 房子：三種大小，門都在同一格（所以門前的路不用改） ────────────────────
// at 左上角那格；L、G 是左前牆和右前牆的窗 [起, 迄]；lights 晚上亮燈的位置（相對左上角）
function makeHouse(o) {
  const { W, D, H, R } = o, OX = D * 16 + 18, OY = R + 14, p = new Pix((W + D) * 16 + 36, OY + (W + D) * 8 + 6);      // (OX,OY) = 房子最後面那個角
  const P = (x, y, z) => [OX + (x - y) * 16, OY + (x + y) * 8 - z], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const quad = (a, b, c, tex) => p.face(a, sub(b, a), sub(c, a), tex);
  const siding = lit => (a, b) => { const k = b * H, w = lit ? o.wall[0] : o.wall[1]; return k > H - 4 ? w[2] : k % 5 < 1 ? w[1] : w[0]; };
  quad(P(0, D, H), P(W, D, H), P(0, D, 0), siding(1));                                    // 左前長牆
  quad(P(W, 0, H), P(W, D, H), P(W, 0, 0), siding(0));                                    // 右前山牆
  quad(P(W, 0, R), P(W, D, R), P(W, 0, H), (a, b) => { const top = Math.abs(a - .5) * 2; return b < top ? null : b * (R - H) % 5 < 1 ? o.wall[1][1] : o.wall[1][0]; });
  const win = (f, a0, a1, z0, z1) => { const [A, B, C] = f; quad(A, B, C, (a, b) => { if (a < a0 || a > a1 || b < z0 || b > z1) return null; const u = (a - a0) / (a1 - a0), v = (b - z0) / (z1 - z0); return u < .13 || u > .87 || v < .13 || v > .87 || Math.abs(u - .5) < .06 ? '#ffffff' : v < .5 && u < .5 ? '#c6e6fb' : '#86bfe6'; }); };
  const L = [P(0, D, H), P(W, D, H), P(0, D, 0)], G = [P(W, 0, H), P(W, D, H), P(W, 0, 0)], up = o.upto || 4;
  if (up < 3) {                                                                           // 還在蓋：1 地基，2 木頭骨架
    p.d.fill(null); const st = lit => (a, b, x, y) => b * 6 % 3 < .6 || (x + (b * 2 | 0) * 4) % 9 < 1 ? '#8595b5' : lit ? '#c7d2e4' : '#aebcd4', f = P(0, 0, 5);
    quad(f, P(W, 0, 5), P(0, D, 5), (a, b) => up > 1 ? (b * D * 4 % 1 < .15 ? '#b58255' : '#d9a873') : '#dbe5f3'); quad(P(0, D, 5), P(W, D, 5), P(0, D, 0), st(1)); quad(P(W, 0, 5), P(W, D, 5), P(W, 0, 0), st(0));
    if (up > 1) { const bar = (n, c) => (a, b) => b < .1 || b > .94 || (a * n + .06) % 1 < .16 || Math.abs((a * n % 1) - (1 - b)) < .06 && (a * n | 0) % 2 === 0 ? c : null, z = P(0, 0, H), fl = (A, B, C, n, c) => quad(A, B, C, bar(n, c));
      fl(z, P(W, 0, H), P(0, 0, 5), W, '#b58255'); fl(z, P(0, D, H), P(0, 0, 5), D, '#a9794f'); fl(P(0, D, H), P(W, D, H), P(0, D, 5), W, '#e6bd86'); fl(P(W, 0, H), P(W, D, H), P(W, 0, 5), D, '#cf9f68'); }
    p.outline(); return { pix: p, c: p.canvas() };
  }
  if (up > 3) { for (const w of o.L) win(L, ...w); for (const w of o.G) win(G, ...w); }
  const [d0, d1, dz0] = o.door;
  quad(...L, (a, b) => { if (a < d0 || a > d1 || b < dz0) return null; const u = (a - d0) / (d1 - d0), v = (b - dz0) / (1 - dz0); if (up < 4) return '#5b4636'; return u < .1 || u > .9 || v < .06 ? '#ffffff' : u > .72 && v > .46 && v < .56 ? '#ffe07a' : (u * 4 % 1 < .22) ? o.doorC[1] : o.doorC[0]; });   // 門
  if (o.box && up > 3) for (const [f, l] of [[L, o.L], [G, o.G]]) for (const [a0, a1, , z1] of l) quad(...f, (a, b, x, y) => a < a0 - .02 || a > a1 + .02 || b < z1 + .01 || b > z1 + .14 ? null : b < z1 + .08 ? ['#6f9fe8', '#ffffff', '#67aa5a', '#f08aa8'][hash(x, y) * 4 | 0] : '#b07f52');
  if (o.round && up > 3) for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const q = Math.hypot(x - 3.5, y - 3.5), c = P(W, D / 2 - .55, H + 9); if (q < 4) p.set(c[0] - 4 + x, c[1] - 4 + y, q > 2.8 ? '#ffffff' : '#86bfe6'); }
  const ov = .45, dz = (R - H) / (D / 2) * ov, e1 = P(-ov, D + ov, H - dz), e2 = P(W + ov, D + ov, H - dz), r1 = P(-ov, D / 2, R), r2 = P(W + ov, D / 2, R), C = o.roof, nu = Math.round(22 * (W + .9) / 5.9), nv = Math.round(11 * (D / 2 + .45) / 2.45);
  quad(r1, r2, e1, (a, b) => { const v = b * nv, r = v | 0, f = v - r, u = (a * nu + (r & 1) * .5) % 1; if (b < .035) return C[0]; if (f < .2) return C[1]; if (u < .12) return C[2]; return hash(a * nu + (r & 1) * .5 | 0, r) > .82 ? C[5] : f > .75 ? C[4] : C[3]; });
  p.line(...e1, ...e2, o.trim[0], 2); p.line(e1[0], e1[1] + 2, e2[0], e2[1] + 2, o.trim[2], 1);
  p.line(...r2, ...e2, o.trim[0], 3); const back = P(W + ov * .4, -.12, H - 2); p.line(...r2, ...back, o.trim[1], 3);
  const c = P(o.chim ?? .9, D / 2 - .1, R + 3); if (o.chim != null) for (let y = -13; y < 9; y++) for (let x = 0; x < 13; x++) { const l = x < 7, yy = y + (l ? x / 2 : 6 - x / 2) | 0; p.set(c[0] + x, c[1] + yy, y < -10 ? '#7d8fb3' : (y + (l ? 0 : 1)) % 4 === 0 ? (l ? '#b6c2d8' : '#8595b5') : l ? '#e4eaf5' : '#aab7d0'); }   // 煙囪
  p.outline();
  return { ...o, pix: p, c: p.canvas(), ox: OX, oy: OY, smoke: [c[0] + 6, c[1] - 14] };
}
const WHITE = [['#f7f9fd', '#d6e0ee', '#b9c6da'], ['#c9d5e8', '#a9b8d4', '#93a4c2']], WOOD = [['#d9a873', '#bd8a58', '#9c7048'], ['#b88656', '#976a42', '#7d5636']];
const HOUSES = [
  { name: '小木屋', cost: 0, at: [5, 5], W: 3, D: 3, H: 31, R: 53, wall: WOOD, trim: ['#f1dcb4', '#d9bd8c', '#b08a5a'], roof: ['#f0d9a0', '#a97b3f', '#b98a4a', '#d3a75c', '#dfb96e', '#e8c983'], door: [.35, .65, .2], doorC: ['#5b8fce', '#4a7ac6'], L: [[.06, .28, .34, .7]], G: [[.34, .66, .28, .68]], lights: [[.5, 3, 15], [3, 1.5, 15]], chim: .7 },
  { name: '海邊小屋', cost: 400, at: [4, 5], W: 4, D: 3, H: 34, R: 58, wall: WHITE, trim: ['#ffffff', '#dbe5f3', '#b9c6da'], roof: ['#b7e3e2', '#2f7f88', '#3a8f97', '#4fa8ae', '#62b8bb', '#7ccac9'], door: [.51, .74, .24], doorC: ['#dd9f5f', '#c58449'], L: [[.1, .38, .34, .7]], G: [[.32, .68, .24, .62]], box: 1, lights: [[1, 3, 17], [4, 1.5, 17]], chim: .9 },
  { name: '藍屋頂大屋', cost: 1800, at: [4, 4], W: 5, D: 4, H: 37, R: 66, wall: WHITE, trim: ['#ffffff', '#dbe5f3', '#b9c6da'], roof: ['#a9c8f0', '#2f5597', '#3a65ad', '#4a7ac6', '#5b8cd4', '#6f9fe0'], door: [.4, .58, .3], doorC: ['#dd9f5f', '#c58449'], L: [[.08, .3, .36, .72], [.68, .92, .36, .72]], G: [[.33, .67, .2, .6]], box: 1, round: 1, lights: [[1, 4, 18], [4, 4, 18], [5, 2, 18]], chim: 1.1 },
];
// 建材：蓋下一間要的四步，錢在每一步付
const PARTS = [['地基', '石材', 10], ['骨架', '木材', 8], ['屋頂', '瓦片', 10], ['門窗', '玻璃', 20]];
HOUSES[1].parts = [8, 15, 12, 4]; HOUSES[2].parts = [30, 60, 60, 21]; HOUSES.forEach((h, i) => { h.raw = { ...h }; HOUSES[i] = Object.assign(makeHouse(h), { raw: h.raw }); });
// 把 makeHouse 的房子變成可以擺在花園裡的東西（錨點＝佔地最後面那個角）
const houseItem = o => { const h = makeHouse(o); return { c: h.c, f: h.c, ax: h.ox, ay: h.oy, w: h.pix.w, h: h.pix.h, pix: h.pix }; };
const HALF = {}; const halfHouse = (i, n) => n > 3 ? HOUSES[i] : HALF[i + '-' + n] ||= makeHouse({ ...HOUSES[i].raw, upto: n });

// ── 屋裡：家具用小方塊疊。[x, y, z, 寬, 深, 高, [上面, 左前, 右前]]，x、y 用格子，z 用像素 ──────
function isoBox(p, O, [x, y, z, w, d, h, c]) {
  const P = (a, b, k) => [O[0] + (a - b) * 16, O[1] + (a + b) * 8 - k], q = (a, b, e, col) => p.face(a, [b[0] - a[0], b[1] - a[1]], [e[0] - a[0], e[1] - a[1]], () => col), t = z + h;
  q(P(x, y, t), P(x + w, y, t), P(x, y + d, t), c[0]); q(P(x, y + d, t), P(x + w, y + d, t), P(x, y + d, z), c[1]); q(P(x + w, y, t), P(x + w, y + d, t), P(x + w, y, z), c[2]);
}
const furn = (w, d, h, boxes, extra) => { const p = new Pix((w + d) * 16 + 4, (w + d) * 8 + h + 6), O = [d * 16 + 2, h + 3]; for (const b of boxes) isoBox(p, O, b); extra?.(p, O); return sprite(p.outline(), O[0], O[1]); };
const cW = ['#e9c38f', '#d3a56e', '#b88656'], cH = ['#ffffff', '#e3ebf6', '#c6d2e6'], cB = ['#8cb8ee', '#5b8fce', '#4473b3'], cP = ['#ffd3dc', '#f3a9ba', '#d98aa0'], cT = ['#dd8a5f', '#c9714a', '#a95a3a'];
const legs = (x, y, w, d, h, c = cW) => [[x, y], [x + w - .08, y], [x, y + d - .08], [x + w - .08, y + d - .08]].map(([a, b]) => [a, b, 0, .08, .08, h, c]);
const RUG = (() => { const p = new Pix(68, 36); for (let y = 0; y < 36; y++) for (let x = 0; x < 68; x++) { const r = Math.hypot((x + .5 - 34) / 31, (y + .5 - 18) / 15.5); if (r < 1) p.set(x, y, r > .9 ? '#4473b3' : r > .78 ? '#ffffff' : r > .5 ? '#8cb8ee' : r > .4 ? '#ffffff' : '#a9cdf5'); } return sprite(p, 34, 2); })();
const FURN = {
  rug: { name: '圓地毯', cost: 60, w: 2, d: 2, s: RUG, flat: 1 },
  bed: { name: '床', cost: 120, w: 1, d: 2, s: furn(1, 2, 24, [[.06, .02, 0, .88, .1, 20, cW], [.08, .12, 0, .84, 1.8, 5, cW], [.12, .12, 5, .76, 1.76, 4, cH], [.24, .2, 9, .52, .36, 3, cH], [.08, .72, 5, .84, 1.2, 6, cB], [.08, .72, 11, .84, .2, 1, cH]]) },
  closet: { name: '衣櫃', cost: 150, w: 1, d: 1, note: '，點它就能換衣服', s: furn(1, 1, 42, [[.06, .1, 0, .88, .56, 38, cH], [.02, .06, 38, .96, .64, 2, cW], [.49, .66, 3, .03, .01, 33, cW], [.4, .67, 18, .05, .01, 3, cT], [.56, .67, 18, .05, .01, 3, cT]]) },
  shelf: { name: '書櫃', cost: 100, w: 1, d: 1, s: furn(1, 1, 42, [[.06, .06, 0, .88, .42, 36, cW], ...[3, 14, 25].flatMap((z, r) => [[.12, .48, z, .76, .01, 9, ['#8a5d42', '#8a5d42', '#8a5d42']], ...[0, 1, 2, 3, 4, 5].map(i => { const c = ['#e4674f', '#f2c14a', '#5b8fce', '#7bab54', '#f3a9ba', '#ffffff'][(i * 5 + r * 2) % 6]; return [.15 + i * .115, .49, z, .09, .01, 5 + (i * 7 + r) % 4, [c, c, c]]; })]), [.3, .15, 36, .2, .2, 3, cT]]) },
  desk: { name: '書桌', cost: 110, w: 1, d: 1, note: '，點它就去練英文賺金幣', s: furn(1, 1, 26, [...legs(.06, .12, .88, .6, 13), [.03, .1, 13, .94, .66, 2, cW], [.3, .3, 15, .36, .28, 1, cH], [.47, .3, 16, .02, .28, 0.5, cB], [.76, .2, 15, .12, .12, 5, cB], [.8, .24, 20, .03, .03, 4, ['#f2c14a', '#f2c14a', '#cb962b']]]) },
  chair: { name: '椅子', cost: 40, w: 1, d: 1, s: furn(1, 1, 24, [[.26, .24, 0, .48, .07, 19, cW], ...legs(.26, .26, .48, .48, 8), [.24, .26, 8, .52, .5, 2, cB]]) },
  table: { name: '小茶几', cost: 60, w: 1, d: 1, s: furn(1, 1, 20, [...legs(.2, .2, .6, .6, 8), [.14, .14, 8, .72, .72, 2, cW], [.3, .5, 10, .14, .14, 3, cH], [.55, .3, 10, .2, .2, 1, cH], [.6, .34, 11, .1, .1, 2, cT]]) },
  sofa: { name: '沙發', cost: 160, w: 2, d: 1, s: furn(2, 1, 22, [[.06, .06, 0, 1.88, .24, 18, cB], [.06, .3, 0, .2, .56, 12, cB], [.26, .3, 0, 1.48, .56, 7, cB], [.3, .32, 7, .7, .5, 2, ['#a9cdf5', '#8cb8ee', '#5b8fce']], [1.02, .32, 7, .7, .5, 2, ['#a9cdf5', '#8cb8ee', '#5b8fce']], [1.74, .3, 0, .2, .56, 12, cB]]) },
  plant: { name: '盆栽', cost: 30, w: 1, d: 1, s: furn(1, 1, 30, [[.34, .34, 0, .32, .32, 8, cT]], (p, O) => lobes(p, [[O[0], O[1] - 4, 7, 6], [O[0] - 4, O[1] - 9, 5], [O[0] + 4, O[1] - 11, 6], [O[0], O[1] - 16, 5]], GREEN, 6)) },
  light: { name: '落地燈', cost: 50, w: 1, d: 1, glow: 1, s: furn(1, 1, 40, [[.36, .36, 0, .28, .28, 2, cW], [.47, .47, 2, .06, .06, 24, cW], [.3, .3, 26, .4, .4, 9, ['#fffbe0', '#ffe9a3', '#f2cf7a']]]) },
};
FURN.tank = { name: '水族箱', cost: 200, w: 2, d: 1, note: '，釣到的魚可以養在這裡', s: furn(2, 1, 34, [[.08, .14, 0, 1.84, .7, 10, cW], [.1, .16, 10, 1.8, .66, 18, ['#c6ecfb', '#8fd0f2', '#62b4e0']], [.08, .14, 28, 1.84, .7, 2, cH]]) };
const PAPER = [['奶油色', '#fdf1dc', '#f6e3c3'], ['天空藍', '#cfe6fb', '#bcd8f4'], ['櫻花粉', '#fbd9df', '#f5c6cf'], ['薄荷綠', '#d3efdf', '#bfe3cf']], FLOORS = [['蜂蜜木', '#e6bd86', '#d8ab72', '#c39158'], ['白木', '#f1ece2', '#e4dccd', '#cfc4b0'], ['藍磁磚', '#b5d6f7', '#9cc3ee', '#ffffff']];
PRICE.wall = [0, 80, 80, 80]; PRICE.floor = [0, 100, 140];
const ROOM_H = 46;
function roomArt(n, wall, floor, dark) {                                                  // 剖面小屋：地板、兩面牆、一扇看得到天色的窗
  const p = new Pix(n * 32 + 24, ROOM_H + n * 16 + 22), O = [n * 16 + 12, ROOM_H + 6], P = (x, y, z) => [O[0] + (x - y) * 16, O[1] + (x + y) * 8 - z], [, w1, w2] = PAPER[wall], [, f1, f2, f3] = FLOORS[floor];
  const q = (a, b, c, t) => p.face(a, [b[0] - a[0], b[1] - a[1]], [c[0] - a[0], c[1] - a[1]], t), H = ROOM_H;
  q(P(0, 0, 0), P(n, 0, 0), P(0, n, 0), (a, b) => { if (floor === 2) { const u = a * n * 2 % 1, v = b * n * 2 % 1; return u < .09 || v < .09 ? f3 : ((a * n * 2 | 0) + (b * n * 2 | 0)) % 2 ? f1 : f2; } const r = b * n * 3, k = r | 0; return r - k < .14 ? f3 : (a * n / 2 + hash(k, 2)) % 1 < .025 ? f3 : hash(k, 5) > .5 ? f1 : f2; });
  const pap = s => (a, b) => { const z = (1 - b) * H; return z > H - 2 ? '#ffffff' : z < 4 ? '#ffffff' : z < 5 ? '#c6d2e6' : (a * n * 2 % 1 < .5) ? (s ? w1 : w2) : (s ? w2 : w1); };
  q(P(0, n, H), P(0, 0, H), P(0, n, 0), pap(0)); q(P(0, 0, H), P(n, 0, H), P(0, 0, 0), pap(1));
  const sky = dark ? ['#2f3f7d', '#4b5c9f'] : ['#8fd0f2', '#c6e6fb'], wa = (n / 2 - .75) / n, wb = (n / 2 + .75) / n;
  q(P(0, 0, H), P(n, 0, H), P(0, 0, 0), (a, b) => { if (a < wa || a > wb || b < .2 || b > .62) return null; const u = (a - wa) / (wb - wa), v = (b - .2) / .42; if (u < .07 || u > .93 || v < .1 || v > .9 || Math.abs(u - .5) < .035) return '#ffffff'; if (dark && Math.hypot(u - .72, (v - .35) * .8) < .1) return '#fff3c4'; return v > .72 ? (dark ? '#26356e' : '#469fd6') : v > .45 ? sky[1] : sky[0]; });
  q(P(0, n, 0), P(n, n, 0), P(0, n, -5), () => '#f1dcb4'); q(P(n, 0, 0), P(n, n, 0), P(n, 0, -5), () => '#d9bd8c');
  p.outline(); return { c: p.canvas(), w: p.w, h: p.h, O };
}

// ── 燈塔 ─────────────────────────────────────────────
const LIGHTHOUSE = (() => {
  const p = new Pix(44, 104), cx = 22;
  for (let y = 0; y < 12; y++) { const w = Math.sqrt(1 - ((y - 6) / 6.5) ** 2) * 18; for (let x = -w; x <= w; x++) p.set(cx + x, 90 + y, hash(x | 0, y) > .7 ? '#c7d2e4' : x + y * 2 < 2 ? '#aebcd4' : '#8595b5'); }
  for (let y = 26; y < 97; y++) { const w = 7 + (y - 26) / 71 * 5, band = Math.floor((y - 26) / 14) & 1; for (let x = -w; x < w; x++) { const l = x / w + (bayer(x + 64, y) - .5) * .2, bend = Math.sqrt(1 - (x / w) ** 2) * 3, b2 = Math.floor((y - 26 - bend) / 14) & 1; p.set(cx + x, y, y + 0 > 94 + bend ? null : b2 ? (l < -.35 ? '#7fb0ee' : l < .4 ? '#4a7ac6' : '#345da3') : l < .1 ? '#ffffff' : l < .6 ? '#dbe5f3' : '#b9c6da'); } }
  for (let x = -10; x <= 9; x++) { p.set(cx + x, 25, '#3a4876'); p.set(cx + x, 26, '#4b5c8f'); if (x % 3 === 0) p.rect(cx + x, 21, 1, 4, '#4b5c8f'); p.set(cx + x, 21, '#4b5c8f'); }
  p.rect(cx - 6, 12, 12, 12, '#ffe9a3'); p.rect(cx - 5, 13, 3, 10, '#fffbe0'); p.rect(cx - 1, 12, 1, 12, '#4b5c8f'); p.rect(cx + 3, 12, 1, 12, '#4b5c8f');
  for (let y = 0; y < 8; y++) p.row(4 + y, cx - 1 - y, cx + y, y < 7 ? (y % 3 ? '#4a7ac6' : '#7fb0ee') : '#345da3'); p.rect(cx - 1, 1, 2, 3, '#ffe07a');
  p.rect(cx - 3, 82, 6, 12, '#dd9f5f'); p.rect(cx - 3, 82, 1, 12, '#ffffff'); p.rect(cx - 2, 48, 3, 5, '#86bfe6');
  return sprite(p.outline(), 22, 96);
})();

// ── 魚：用參數畫。L 長、H 高、c [背, 身體, 肚子, 尾鰭]，頭朝左 ─────────────────
function fishArt(o) {
  const { L, H, c } = o, bill = o.bill || 0, p = new Pix(L + bill + 11, H + 9), x0 = bill + 1, cy = (H + 8) / 2;
  for (let i = 0; i < L; i++) {
    const t = (i + .5) / L, h = H / 2 * Math.pow(Math.sin(Math.PI * Math.pow(t, o.p || .72)), .62) + .4;
    for (let y = Math.ceil(cy - h); y < cy + h; y++) { const v = (y + .5 - cy) / (H / 2); let k = v < -.25 ? c[0] : v > .42 ? c[2] : c[1]; if (o.band && o.band.some(b => Math.abs(t - b) < .055)) k = '#ffffff'; if (o.wave && v < .1 && (i + y) % 4 === 0) k = o.wave; if (o.dot && hash(i, y) > .84 && v < .5) k = o.dot; p.set(x0 + i, y, k); }
  }
  for (let i = 0; i < 6; i++) { const h = Math.min(H * .5, 1 + i * (o.fork || .8)); for (let y = Math.ceil(cy - h); y < cy + h; y++) if (!(i > 3 && Math.abs(y + .5 - cy) < i - 3)) p.set(x0 + L - 1 + i, y, c[3]); }        // 尾鰭
  const fin = o.fin || 3; for (let i = 0; i < L * .36; i++) for (let k = 0; k < Math.min(fin, 1 + i * .7); k++) p.set(x0 + L * .34 + i, cy - H / 2 * .9 - k, c[3]);
  for (let i = 0; i < bill; i++) p.set(x0 - i, cy - .5, c[0]);
  p.set(x0 + L * .14 + 1, cy - 1.5, '#ffffff'); p.set(x0 + L * .14 + 1, cy - .5, INK); if (H > 8) p.set(x0 + L * .14 + 2, cy - .5, INK);
  p.outline(); return sprite(p, p.w >> 1, p.h >> 1);
}
const rows = (r, pal) => { const s = artSprite(r, pal); s.ay = s.h >> 1; return s; };
// tier 0～3：餌越好，題目越難，魚越大越稀有。cm 是大小範圍，v 是一般大小的價錢，w 是出現機會
const FISH = {
  sardine: { name: '沙丁魚', en: 'sardine', tier: 0, cm: [10, 22], v: 22, w: 45, s: fishArt({ L: 14, H: 5, c: ['#4f7fb8', '#b9cde6', '#eef4fb', '#7f9fc6'], fin: 2 }) },
  scad: { name: '竹筴魚', en: 'horse mackerel', tier: 0, cm: [15, 32], v: 27, w: 30, s: fishArt({ L: 16, H: 6, c: ['#5d9a86', '#cfe0d2', '#f6faf4', '#e3c04f'], fin: 2 }) },
  clown: { name: '小丑魚', en: 'clownfish', tier: 0, cm: [6, 12], v: 36, w: 18, s: fishArt({ L: 13, H: 8, c: ['#e8762c', '#f4913f', '#f8ab5c', '#e8762c'], band: [.3, .62], fin: 2 }) },
  puffer: { name: '河豚', en: 'pufferfish', tier: 0, cm: [14, 35], v: 55, w: 7, s: fishArt({ L: 14, H: 12, c: ['#c9a24d', '#e6c877', '#fff6dd', '#c9a24d'], dot: '#8a6a34', p: .85, fin: 2 }) },
  bream: { name: '真鯛', en: 'red sea bream', tier: 1, cm: [25, 70], v: 40, w: 45, s: fishArt({ L: 18, H: 11, c: ['#e0707a', '#f2a0a2', '#fde0dc', '#d9596a'], dot: '#8cc8f5' }) },
  mackerel: { name: '鯖魚', en: 'mackerel', tier: 1, cm: [25, 50], v: 48, w: 30, s: fishArt({ L: 20, H: 7, c: ['#3f8fa0', '#9fd0cf', '#f2f8f6', '#3f7f96'], wave: '#235a75', fin: 2 }) },
  squid: { name: '花枝', en: 'cuttlefish', tier: 1, cm: [15, 45], v: 65, w: 18, s: rows(['....wwwwww........', '..wwpwwpwwww......', '.wwwwpwwwwwwwt.t.t', 'wwpwwwwpwwwewttt..', 'wwwwpwwwwwwwwt.ttt', '.wwpwwwpwwwewttt..', '..wwwwpwwwww.t.t.t', '....wwwwww........'], { w: '#f3ddd3', p: '#c98f86', t: '#e2b3a8', e: INK }) },
  seahorse: { name: '海馬', en: 'seahorse', tier: 1, cm: [8, 20], v: 95, w: 7, s: rows(['....y.y...', '...yyyy...', 'yyyyeyyy..', 'y..yyyyyo.', '....yyyyoo', '....yYyyo.', '...yYYyy..', '...yYYyy..', '....yYyy..', '.....yyy..', '.....yy...', '...y.yy...', '...yyy....'], { y: '#efb544', Y: '#fbe09a', o: '#d98a32', e: INK }) },
  salmon: { name: '鮭魚', en: 'salmon', tier: 2, cm: [50, 110], v: 75, w: 45, s: fishArt({ L: 24, H: 9, c: ['#6d7f9c', '#e58f7c', '#f7d9cc', '#6d7f9c'], dot: '#54647f' }) },
  grouper: { name: '石斑魚', en: 'grouper', tier: 2, cm: [40, 120], v: 90, w: 30, s: fishArt({ L: 23, H: 12, c: ['#8a5d42', '#b98a5e', '#e6cf9c', '#7a5038'], dot: '#5b3f30', p: .66 }) },
  tang: { name: '藍倒吊', en: 'blue tang', tier: 2, cm: [15, 31], v: 120, w: 18, s: fishArt({ L: 17, H: 12, c: ['#26315a', '#3f74e4', '#5b8ff0', '#f6d23c'], p: .8 }) },
  mahi: { name: '鬼頭刀', en: 'mahi-mahi', tier: 2, cm: [70, 160], v: 170, w: 7, s: fishArt({ L: 28, H: 11, c: ['#2f9a78', '#8ccf4f', '#f6dc5a', '#e0b83a'], dot: '#3f74c4', p: .5, fin: 4, fork: 1.2 }) },
  tuna: { name: '黑鮪魚', en: 'bluefin tuna', tier: 3, cm: [120, 300], v: 150, w: 45, s: fishArt({ L: 30, H: 13, c: ['#22366e', '#7f97bd', '#e8eef7', '#22366e'], fork: 1.4 }) },
  sword: { name: '劍旗魚', en: 'swordfish', tier: 3, cm: [150, 400], v: 200, w: 30, s: fishArt({ L: 28, H: 10, c: ['#3a4876', '#7d8fb3', '#dbe5f3', '#3a4876'], bill: 11, fin: 5, fork: 1.4 }) },
  manta: { name: '鬼蝠魟', en: 'manta ray', tier: 3, cm: [300, 650], v: 290, w: 18, s: rows(['..............dd..............', '.............dddd.............', '..........dd.dddd.dd..........', '.........dddddddddddd.........', '......ddddwdddddddwdddd.......', '...dddddddddddddddddddddddd...', '.dddddddddwwddddddwwddddddddd.', 'dddddddddddddddddddddddddddddd', 'ddd...ddddddddddddddddd....ddd', '.........dddddddddddd.........', '............dddddd............', '..............dd..............', '..............dd..............', '...............d..............', '...............d..............'], { d: '#34427a', w: '#c9d5ee' }) },
  whale: { name: '鯨鯊', en: 'whale shark', tier: 3, cm: [500, 1200], v: 460, w: 7, s: fishArt({ L: 38, H: 14, c: ['#3f6486', '#5c86a8', '#e8f1f7', '#3f6486'], dot: '#e8f1f7', p: .6, fin: 4, fork: 1.6 }) },
};
const BAIT = [
  { name: '麵包屑', cost: 15, n: 3, rod: 1, lv: [1, 2], s: artSprite(['..yy..', '.yYYy.', 'yYyyYy', '.yyyy.'], { y: '#d9a552', Y: '#f3d391' }) }, { name: '蚯蚓', cost: 36, n: 3, rod: 1, lv: [3], s: artSprite(['.pp...pp', 'pPp..pPp', '.pp.pp..', '..pPp...'], { p: '#d9828c', P: '#f3b3b6' }) },
  { name: '小蝦', cost: 75, n: 3, rod: 2, lv: [4], s: artSprite(['...rr..k', '.rRRRrk.', 'rRr.rRr.', 'rr...rr.', 'r.......'], { r: '#ee7d5a', R: '#ffb59a', k: '#c9543a' }) }, { name: '發光餌', cost: 135, n: 3, rod: 3, lv: [5], s: artSprite(['...w...', '..bcb..', '.bcccb.', '..bcb..', '...g...', '..g.g..'], { w: '#ffffff', b: '#6fe0d0', c: '#e3fff8', g: '#9fb0c9' }) },
];
const rodArt = (a, b) => { const p = new Pix(26, 26); p.line(3, 22, 21, 4, a, 1); p.line(3, 23, 12, 14, b, 2); p.rect(6, 18, 3, 3, '#9fb0c9'); p.line(21, 4, 21, 14, '#e8f1f7'); p.rect(20, 15, 3, 3, '#e4574a'); return sprite(p.outline(), 13, 25); };
const RODS = [null, { name: '竹釣竿', cost: 80, s: rodArt('#d9b46a', '#a9794f') }, { name: '碳纖釣竿', cost: 350, s: rodArt('#5b8fce', '#26315a') }, { name: '遠洋釣竿', cost: 900, s: rodArt('#f2c14a', '#b8483a') }];

// ── 圖鑑用的英文名稱 ─────────────────────────────────────
const EN = {
  carrot: 'carrot', tulip: 'tulip', tomato: 'tomato', sunflower: 'sunflower', lavender: 'lavender', pumpkin: 'pumpkin', hydrangea: 'hydrangea',
  bed: 'field', path: 'stone path', fence: 'fence', blue: 'blue flowers', rose: 'pink flowers', sapling: 'young tree', sakura: 'cherry tree', lampI: 'street lamp', bench: 'bench', wheel: 'pinwheel', scare: 'scarecrow', sprink: 'sprinkler',
  h0: 'cabin', h1: 'seaside cottage', h2: 'blue-roof house', f_rug: 'round rug', f_bed: 'bed', f_closet: 'wardrobe', f_shelf: 'bookshelf', f_desk: 'desk', f_chair: 'chair', f_table: 'coffee table', f_sofa: 'sofa', f_plant: 'potted plant', f_light: 'floor lamp', f_tank: 'fish tank',
  clothes: ['overalls', 'T-shirt and shorts', 'dress', 'raincoat', 'sailor shirt'], hat: ['', 'straw hat', 'cap', 'knit hat', 'bunny ears', 'flower crown', 'bucket hat'], color: ['blue', 'teal', 'red', 'yellow', 'green', 'purple', 'white'],
};
for (const [k, c] of Object.entries({ carrot: '蔬菜', tulip: '花', tomato: '蔬菜', sunflower: '花', lavender: '花', pumpkin: '蔬菜', hydrangea: '花' })) CROPS[k].cat = c;
for (const i of Object.values(ITEMS)) i.cat = '基本';
const COLOR_ZH = ['藍色', '藍綠色', '紅色', '黃色', '綠色', '紫色', '白色'];

// ── 光暈：用一圈一圈的階梯，不用平滑漸層 ─────────────────────
function glow(r, rgb) { const c = document.createElement('canvas'); c.width = c.height = r * 2; const g = c.getContext('2d'); for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) { const q = Math.hypot(x + .5 - r, (y + .5 - r) * 1.35) / r + (bayer(x, y) - .5) * .12; if (q < 1) { g.fillStyle = `rgba(${rgb},${[.34, .22, .13, .06][Math.min(3, q * 4 | 0)]})`; g.fillRect(x, y, 1, 1); } } return c; }
const GLOW_LAMP = glow(46, '255,176,104'), GLOW_BIG = glow(70, '255,190,120'), GLOW_BUG = glow(6, '220,255,140');
