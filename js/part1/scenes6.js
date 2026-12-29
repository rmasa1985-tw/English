import * as K from './scene-kit.js';
const { C, person: P, rect, circ, ell, poly, line, path, at, shade } = K;

// 用目標點反推手臂角度。t0 / t1 = 兩隻手要去的位置；up = 手肘朝上（或朝外）
function Q(o, t0, t1) {
  const k = o.k || 1, face = o.face || 1, side = (o.view || 'side') === 'side', r = Math.PI / 180, ln = (o.lean || 0) * r;
  const [hx, hy] = o.hip, n = [hx + Math.sin(ln) * 46 * k * face, hy - Math.cos(ln) * 46 * k], dirs = side ? [face, face] : [1, -1];
  const def = [[8, 12], [-8, 4]], arms = [], el = [], sh = [];
  [t0, t1].forEach((t, i) => {
    const s = side ? [n[0], n[1] + 6 * k] : [n[0] + dirs[i] * 13 * k, n[1] + 6 * k]; sh[i] = s;
    if (!t) { arms[i] = (o.arms || def)[i]; }
    else {
      const dx = (t[0] - s[0]) * dirs[i], dy = t[1] - s[1], a1 = 21 * k, a2 = 20 * k, d = Math.max(2 * k, Math.min(Math.hypot(dx, dy), 40.9 * k)), base = Math.atan2(dx, dy);
      const A = Math.acos(Math.max(-1, Math.min(1, (a1 * a1 + d * d - a2 * a2) / (2 * a1 * d)))), a = base + (t[2] ? A : -A);
      const ex = Math.sin(a) * a1, ey = Math.cos(a) * a1, ux = Math.sin(base) * d, uy = Math.cos(base) * d;
      arms[i] = [a / r, Math.atan2(ux - ex, uy - ey) / r];
    }
    el[i] = [s[0] + Math.sin(arms[i][0] * r) * 21 * k * dirs[i], s[1] + Math.cos(arms[i][0] * r) * 21 * k];
  });
  const p = P({ ...o, arms }), top = o.top || C.blue, sk = K.SKIN[o.skin || 0];
  // 再畫一次手臂，蓋在道具上面
  p.arm = (i) => line([sh[i], el[i]], top, 10 * k) + line([el[i], p.hands[i]], o.sleeve === 'short' ? sk : top, (o.sleeve === 'short' ? 7.5 : 9) * k) + circ(p.hands[i][0], p.hands[i][1], 5 * k, sk);
  return p;
}
const stroke = (c, w = 1.5) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const loaf = (x, y, w = 26, c = '#c98a45') => path(`M${x - w / 2} ${y} Q${x - w / 2 - 2} ${y - w * 0.5} ${x} ${y - w * 0.5} Q${x + w / 2 + 2} ${y - w * 0.5} ${x + w / 2} ${y}z`, c) + [-0.22, 0, 0.22].map((u) => line([[x + w * u - 2, y - w * 0.18], [x + w * u + 2, y - w * 0.38]], '#f0cf97', 2)).join('');
const croissant = (x, y, k = 1) => at(x, y, path('M-15 0 Q-14 -15 0 -16 Q14 -15 15 0 Q8 -7 0 -7 Q-8 -7 -15 0z', '#d9973f') + line([[-6, -14], [-5, -7]], '#a96a26', 1.5) + line([[6, -14], [5, -7]], '#a96a26', 1.5) + line([[-11, -9], [-9, -5]], '#a96a26', 1.5) + line([[11, -9], [9, -5]], '#a96a26', 1.5), k);
const donut = (x, y, c, r = 11) => circ(x, y - r, r, '#d9a05b') + circ(x, y - r, r - 2, c) + circ(x, y - r, r * 0.32, '#f7efe2');
const cake = (x, y, c) => rect(x - 17, y - 20, 34, 20, '#f5e2c0', 2) + rect(x - 17, y - 11, 34, 3, c) + rect(x - 18, y - 24, 36, 8, c, 4) + circ(x, y - 27, 4, C.red);
const shirt = (x, y, c, long) => path(`M${x} ${y + 8} q0 -8 5 -8`, 'none', stroke(C.dark, 2.5)) + line([[x - 15, y + 19], [x, y + 9], [x + 15, y + 19]], C.woodD, 3) + path(`M${x - 7} ${y + 14} L${x + 7} ${y + 14} L${x + 22} ${y + 25} L${x + 17} ${y + 41} L${x + 12} ${y + 36} L${x + 13} ${y + (long ? 112 : 82)} L${x - 13} ${y + (long ? 112 : 82)} L${x - 12} ${y + 36} L${x - 17} ${y + 41} L${x - 22} ${y + 25}z`, c, stroke('rgba(40,50,70,.35)'));
const chefHat = ([x, y], R) => rect(x - R * 0.98, y - R * 1.35, R * 1.96, R * 0.85, '#fff', 2, stroke(C.grey, 1.2)) + circ(x - R * 0.65, y - R * 1.6, R * 0.62, '#fff') + circ(x + R * 0.65, y - R * 1.6, R * 0.62, '#fff') + circ(x, y - R * 1.85, R * 0.75, '#fff') + rect(x - R * 0.9, y - R * 1.6, R * 1.8, R * 0.6, '#fff');
const frame = (x, y, w, h, inner = '#d5e4d0', c = C.woodD) => rect(x, y, w, h, c) + rect(x + 5, y + 5, w - 10, h - 10, inner);
const specs = (x, y, c, k = 1) => at(x, y, circ(-8, 0, 6, 'rgba(255,255,255,.6)', stroke(c, 2.2)) + circ(8, 0, 6, 'rgba(255,255,255,.6)', stroke(c, 2.2)) + line([[-2, -1], [2, -1]], c, 2.2), k);
const cross = (x, y, r, c = C.green) => rect(x - r / 3, y - r, r / 1.5, r * 2, c) + rect(x - r, y - r / 3, r * 2, r / 1.5, c);
const pillBottle = (x, y, c, k = 1) => at(x, y, rect(-6, -16, 12, 16, c, 2) + rect(-6, -11, 12, 6, '#fff') + rect(-7, -20, 14, 5, '#fff', 1, stroke(C.grey, 1)), k);
const towels = (x, y, cs, w = 70, t = 15) => cs.map((c, i) => { const b = y - i * t; return rect(x - w / 2, b - t, w, t - 1, c, 6) + line([[x - w / 2 + 6, b - t / 2], [x + w / 2 - 4, b - t / 2]], 'rgba(40,50,70,.22)', 1.6) + rect(x + w / 2 - 20, b - t, 5, t - 1, 'rgba(255,255,255,.5)'); }).join('');
const basket = (x, y, c, k = 1) => at(x, y, path('M-26 -34 Q-24 -62 0 -62 Q24 -62 26 -34', 'none', stroke(C.dark, 3.5)) + poly([[-34, -34], [34, -34], [27, 0], [-27, 0]], c) + [-18, -6, 6, 18].map((u) => rect(u - 3, -26, 6, 18, 'rgba(255,255,255,.45)', 1)).join('') + rect(-37, -38, 74, 7, c, 3) + rect(-32, -35, 64, 2, 'rgba(0,0,0,.25)'), k);

export default [
  { id: 'f1', lv: 1,
    draw() { const p = Q({ hip: [104, 212], k: 1.25, lean: 6, hair: 'long', hairC: '#6a3b24', top: C.red, bottom: C.ink, legs: [[80, 4], [72, -2]] }, [160, 186, 1], [168, 182, 1]);
      return K.indoor('#efe8dc', '#c9a67e', 214) + K.windowF(40, 34, 80, 78) + K.plant(372, 238, 1) + shade(240, 258, 120) + shade(112, 258, 50) + rect(78, 220, 56, 8, C.ink, 3) + rect(84, 228, 6, 28, C.ink) + rect(122, 228, 6, 28, C.ink)
        + poly([[196, 172], [340, 172], [356, 66], [300, 74], [232, 118]], '#2a3146') + poly([[206, 168], [334, 168], [348, 74], [302, 82], [240, 122]], '#46506c') + line([[318, 170], [326, 112]], '#d9b26a', 3)
        + rect(178, 172, 178, 36, C.ink, 4) + rect(178, 172, 178, 5, '#4b5a7c', 2) + rect(196, 206, 10, 48, C.ink) + rect(330, 206, 10, 48, C.ink) + rect(262, 206, 5, 40, C.ink) + rect(254, 244, 20, 4, C.yellow, 2)
        + rect(152, 194, 40, 14, C.ink, 3) + poly([[150, 194], [178, 194], [192, 178], [164, 178]], '#fff', stroke(C.ink, 1.5)) + [0.25, 0.5, 0.75].map((u) => line([[150 + 14 * u, 194 - 16 * u], [178 + 14 * u, 194 - 16 * u]], C.ink, 1.2)).join('') + poly([[196, 172], [204, 134], [234, 134], [228, 172]], '#fff', stroke(C.grey)) + [142, 150, 158].map((y) => line([[207, y], [229, y]], '#9aa7bd', 1.6)).join('') + p.svg + p.arm(0); },
    alt: '一位長髮女士坐在平臺鋼琴前彈琴',
    o: ["She's tuning a guitar.", "She's playing the piano.", "She's planting some flowers.", "She's closing a window."], a: 1,
    zh: '她坐在鋼琴前，雙手放在琴鍵上，所以是 playing the piano（彈鋼琴）。樂器前面通常加 the。planting（種植）的開頭和 playing 很像，要聽到後面的 piano 才能確定。tune 是「調音」。' },

  { id: 'f2', lv: 1,
    draw() { const p = Q({ hip: [130, 178], k: 1.25, hair: 'short', hairC: '#c9c6c2', skin: 1, top: C.teal, bottom: C.dark, apron: '#f3ead8', legs: [[8, 2], [-8, -4]] }, [178, 124], [172, 158, 1]); const [x, y] = p.hands[0], [u, v] = p.hands[1];
      return K.indoor('#f3eee4', '#d2b793', 214) + K.windowF(30, 30, 76, 84) + frame(330, 150, 52, 64, '#cfe3ec') + frame(312, 164, 46, 54, '#f0d9b8') + shade(132, 257, 34) + shade(262, 258, 56)
        + line([[262, 60], [262, 190]], C.woodD, 6) + line([[226, 256], [252, 74]], C.woodD, 6) + line([[308, 256], [272, 74]], C.woodD, 6) + rect(212, 182, 104, 8, C.wood, 2)
        + rect(214, 82, 100, 100, '#fff', 1, stroke(C.grey, 2)) + rect(219, 87, 90, 90, '#cfe8f5') + circ(290, 106, 9, C.yellow) + poly([[219, 146], [246, 114], [272, 146]], '#8aa7b8') + poly([[250, 148], [284, 122], [309, 148]], '#a9bccb') + rect(219, 144, 90, 33, '#9ccb84') + path('M236 177 Q262 160 244 145 L254 145 Q280 162 264 177z', C.water)
        + p.svg + ell(u + 6, v - 2, 21, 9, '#d9a86c', `transform="rotate(-14 ${u + 6} ${v - 2})"`) + [[-6, 0, C.red], [2, -5, C.yellow], [11, -7, C.blue], [18, -6, C.green]].map(([a, b, c]) => circ(u + a, v + b, 3, c)).join('') + line([[x - 10, y + 5], [x + 34, y - 6]], C.woodD, 3) + line([[x + 34, y - 6], [x + 42, y - 8]], C.blue, 5) + p.arm(0); },
    alt: '一位灰髮男士拿著調色盤和畫筆，在畫架前畫風景畫',
    o: ["He's hanging a picture on a wall.", "He's painting a wooden fence.", "He's pointing at a large map.", "He's painting a picture."], a: 3,
    zh: '他一手拿調色盤、一手拿畫筆在畫布上畫，所以是 painting a picture。painting 也可以是「刷油漆」，所以 painting a fence 是陷阱，動詞一樣但東西不對。pointing（指著）和 painting 發音很像，要聽清楚母音。' },

  { id: 'f3', lv: 1,
    draw() { const p = Q({ hip: [160, 212], k: 1.4, lean: 48, hair: 'short', hairC: '#1f1b1f', skin: 2, top: C.yellow, bottom: C.blue, shoe: C.red, sleeve: 'short', legs: [[108, 14], [62, -34]] }, [222, 224, 1], [232, 227, 1]); const [x, y] = p.feet[0];
      return K.indoor('#e6edf0', '#d3bd9c', 210) + K.door(66, 210, 164, C.green) + rect(270, 60, 110, 7, C.woodD, 2) + [288, 324, 360].map((u) => rect(u - 2, 67, 4, 12, C.dark, 2)).join('') + path('M314 104 Q316 74 324 74 Q332 74 334 104', 'none', stroke('#5d5088', 4)) + path('M304 100 h40 l5 42 h-50z', C.purple) + rect(304, 100, 40, 6, '#5d5088', 1) + rect(290, 166, 98, 6, C.woodD) + rect(290, 208, 98, 6, C.woodD) + rect(290, 166, 6, 60, C.woodD) + rect(382, 166, 6, 60, C.woodD) + [316, 350].map((u, i) => path(`M${u - 11} 208 v-13 h9 l5 6 q9 1 9 7z`, [C.ink, C.teal][i])).join('') + shade(180, 261, 90)
        + rect(92, 222, 92, 9, C.wood, 3) + rect(100, 231, 8, 28, C.woodD) + rect(168, 231, 8, 28, C.woodD) + rect(x - 22, y + 10, 62, 7, C.wood, 2) + rect(x - 16, y + 17, 6, 260 - y - 17, C.woodD) + rect(x + 28, y + 17, 6, 260 - y - 17, C.woodD) + p.svg
        + path(`M${x - 13} ${y + 7} L${x - 11} ${y - 14} L${x + 5} ${y - 14} Q${x + 10} ${y - 5} ${x + 24} ${y - 3} Q${x + 30} ${y} ${x + 29} ${y + 7}z`, C.red) + rect(x - 14, y + 5, 44, 5, '#fff', 2, stroke(C.grey, 1)) + p.arm(0) + path(`M${x + 11} ${y - 7} q-13 -14 -15 -3 q2 7 15 3 q13 -14 16 -3 q-2 7 -16 3 l-7 8 M${x + 11} ${y - 7} l9 8`, 'none', stroke('#fff', 2.6)); },
    alt: '一位男士坐在門口的長凳上，一腳踩著小凳子，彎腰綁紅色球鞋的鞋帶',
    o: ["He's tying his shoelaces.", "He's trying on a necktie.", "He's choosing a jacket.", "He's climbing some stairs."], a: 0,
    zh: '他把腳踩在小凳子上，彎腰用雙手綁鞋帶，所以是 tying his shoelaces。tie 當動詞是「綁」，-ing 要寫成 tying；當名詞是「領帶」，necktie 也是領帶。trying 和 tying 只差一個 r 的音，是常見的陷阱。' },

  { id: 'f4', lv: 2,
    draw() { const p = Q({ hip: [126, 178], k: 1.25, hair: 'ponytail', hairC: '#8a4a2a', skin: 0, top: C.purple, bottom: C.ink, legs: [[6, 2], [-8, -4]] }, [146, 110], [150, 106]); const [X, Y] = p.head;
      return K.indoor('#e8f0ee', '#d9cbb8', 214) + [44, 84, 124].map((y, j) => rect(206, y, 172, 5, C.woodD, 1) + [232, 272, 312, 352].map((x, i) => specs(x, y - 8, [C.ink, C.red, C.blue, C.woodD, C.green][(i + j * 2) % 5], 1.1)).join('')).join('') + K.counter(288, 256, 190, 76, '#dfe5ea') + rect(206, 192, 164, 40, '#eef2f5', 3) + shade(128, 257, 34)
        + rect(222, 170, 36, 6, C.dark, 3) + rect(237, 150, 6, 22, C.dark) + ell(240, 124, 27, 33, C.woodD) + ell(240, 124, 23, 29, '#dff0f7') + ell(240, 128, 12, 14, K.SKIN[0]) + path('M227 126 Q227 110 240 110 Q253 110 253 126 Q248 117 240 118 Q232 117 227 126z', '#8a4a2a') + specs(240, 128, C.red, 0.68) + path('M236 137 q4 3 8 0', 'none', stroke('#a85a4a', 1.4)) + path('M228 148 Q232 141 240 141 Q248 141 252 148 Q246 153 240 153 Q234 153 228 148z', C.purple)
        + specs(300, 172, C.blue, 1.1) + specs(342, 172, C.ink, 1.1) + p.svg + line([[X - 4, Y - 1], [X + 5, Y]], C.red, 2.6) + circ(X + 11, Y + 1, 6.5, 'rgba(255,255,255,.45)', stroke(C.red, 2.6)); },
    alt: '眼鏡行裡，一位女士對著桌上的鏡子試戴紅框眼鏡',
    o: ["She's filling a glass with water.", "She's wiping a mirror with a cloth.", "She's trying on a pair of glasses.", "She's putting on a pair of gloves."], a: 2,
    zh: '她用手扶著鏡框，對著鏡子看，所以是 trying on a pair of glasses（試戴眼鏡）。a glass 是「玻璃杯」，glasses 是「眼鏡」，單複數意思不同。gloves（手套）和 glasses 開頭都是 gl，別聽錯。' },

  { id: 'f5', lv: 2,
    draw() { const p = Q({ hip: [146, 184], k: 1.25, view: 'back', hair: 'short', hairC: '#a8743c', skin: 0, top: C.blue, bottom: C.dark, legs: [[6, 0], [6, 0]] }, [204, 104], null);
      return K.indoor('#f3e9e2', '#cdb18a', 218) + shade(260, 246, 120) + poly([[170, 34], [170, 240], [130, 254], [130, 24]], '#a87547') + circ(138, 142, 3, C.yellow) + rect(166, 30, 200, 214, C.woodD, 2) + rect(174, 38, 184, 198, '#e2cba9') + poly([[362, 34], [362, 240], [396, 254], [396, 24]], '#a87547') + circ(389, 142, 3, C.yellow) + rect(174, 52, 184, 6, C.woodD) + rect(174, 78, 184, 5, C.dark) + shirt(336, 76, C.green, true) + shirt(308, 76, C.white) + shirt(280, 76, C.purple, true) + shirt(252, 76, C.orange) + rect(174, 208, 184, 5, C.woodD) + rect(236, 216, 46, 20, C.teal, 2) + rect(296, 220, 40, 16, C.yellow, 2) + shade(148, 262, 36)
        + shirt(206, 76, C.red, true) + p.svg + p.arm(0) + poly([[28, 226], [96, 226], [88, 262], [36, 262]], C.wood) + rect(24, 222, 76, 7, C.woodD, 3) + path('M34 222 Q40 206 58 212 Q72 200 90 222z', '#fff', stroke(C.grey, 1.5)); },
    alt: '一位男士背對我們，把紅色襯衫掛進打開的衣櫃',
    o: ["He's locking the door of a shop.", "He's hanging a shirt in a closet.", "He's washing a shirt in a sink.", "He's packing clothes into a suitcase."], a: 1,
    zh: '他把襯衫連同衣架掛到衣櫃的橫桿上，所以是 hanging a shirt in a closet。closet 是「衣櫃、衣物間」，美式英文很常用。洗襯衫那句也有 shirt，但畫面裡沒有水槽；pack 是「打包」，也沒有行李箱。' },

  { id: 'f6', lv: 2,
    draw() { const m = Q({ hip: [118, 210], k: 1.25, lean: 6, hair: 'bun', hairC: '#2f2a38', skin: 1, top: C.green, bottom: C.dark, legs: [[84, 4], [76, 0]] }, [166, 180, 0], [172, 176, 0]), c = P({ hip: [314, 200], k: 0.95, face: -1, lean: -12, hair: 'short', hairC: '#3b2c2a', skin: 1, top: C.yellow, legs: [[88, 80], [84, 80]], arms: [[24, 50], [18, 46]] });
      return K.indoor('#cfd6ea', '#b99a7a', 214) + rect(40, 30, 78, 72, '#fff', 2) + rect(45, 35, 68, 62, '#33415c') + circ(90, 56, 11, '#ffe9a8') + circ(95, 53, 9, '#33415c') + [[60, 50], [70, 78], [102, 82]].map(([a, b]) => circ(a, b, 1.6, '#fff')).join('') + rect(77, 30, 4, 72, '#fff') + frame(250, 44, 60, 46, '#f3dfae') + shade(280, 262, 116)
        + rect(362, 138, 12, 122, C.woodD, 4) + rect(196, 176, 10, 84, C.woodD, 4) + rect(202, 226, 164, 16, C.wood) + rect(204, 204, 160, 24, '#fff', 5) + path('M334 206 Q330 150 346 148 Q362 150 362 206z', '#fff', stroke(C.grey, 1.5)) + c.svg + path('M206 236 L206 204 Q214 192 250 192 Q300 184 328 196 L334 236z', C.teal) + path('M300 190 Q318 188 328 196 L334 236 L306 236z', '#bfe3df')
        + shade(124, 258, 50) + K.chair(116, 256, 1, C.woodD, 40) + m.svg + K.book(182, 172, C.red, 1.15, 10) + m.arm(0); },
    alt: '晚上，一位女士坐在床邊唸書給床上的小孩聽',
    o: ["She's putting books on a shelf.", "She's changing the sheets on a bed.", "She's feeding a child at a table.", "She's reading a book to a child."], a: 3,
    zh: '她拿著打開的書，小孩坐在床上聽，所以是 reading a book to a child（唸書給小孩聽）。read A to B 是「把 A 唸給 B 聽」。有床不代表在換床單，change the sheets 是「換床單」；feed 是「餵」。' },

  { id: 'f7', lv: 2,
    draw() { const p = Q({ hip: [196, 178], k: 1.25, view: 'front', hair: 'short', hairC: '#1f1b1f', skin: 3, top: C.orange, bottom: C.ink, sleeve: 'short', legs: [[5, 0], [5, 0]] }, [236, 166, 1], [164, 176, 1]); const [x, y] = p.hands[0];
      return K.indoor('#eaf0f4', '#d5c3a4', 212) + K.windowF(40, 34, 84, 78) + rect(284, 60, 96, 5, C.dark, 2) + shirt(308, 57, C.teal, true) + shirt(352, 57, C.pink, true) + shade(200, 260, 90) + p.svg + line([[130, 256], [262, 190]], '#8d97a8', 6) + line([[266, 256], [140, 190]], '#8d97a8', 6) + line([[118, 257], [144, 257]], C.dark, 5) + line([[252, 257], [280, 257]], C.dark, 5)
        + path('M92 182 L300 182 Q330 184 344 189 Q330 194 300 194 L92 194z', '#a9bfe0', stroke('#7d95bd', 1.5)) + path('M128 182 L140 172 L262 172 L274 182 L270 198 L250 198 L248 186 L166 186 L160 222 L138 220 L140 186z', '#fff', stroke(C.grey, 1.8)) + line([[188, 173], [188, 185]], C.grey, 1.5) + [196, 212].map((u) => circ(u, 179, 1.6, C.grey)).join('')
        + path(`M${x - 24} ${y + 12} Q${x - 18} ${y + 1} ${x} ${y + 1} L${x + 20} ${y + 1} L${x + 23} ${y + 12}z`, C.red) + rect(x - 25, y + 11, 49, 4, '#8d97a8', 1) + path(`M${x - 10} ${y + 2} Q${x - 12} ${y - 7} ${x} ${y - 7} L${x + 16} ${y - 7} L${x + 16} ${y + 2}`, 'none', stroke(C.ink, 5)) + p.arm(0) + p.arm(1) + [[34, 4], [42, -6], [33, -14]].map(([a, b], i) => circ(x + a, y + b, 7 - i, '#fff', stroke('#c4d3df', 1))).join(''); },
    alt: '一位男士站在燙衣板後面，用熨斗燙白襯衫',
    o: ["He's ironing a shirt.", "He's opening an iron gate.", "He's buttoning up his coat.", "He's folding a newspaper."], a: 0,
    zh: '他拿著熨斗在燙衣板上燙襯衫，所以是 ironing a shirt。iron 當動詞是「燙」，當名詞是「熨斗」或「鐵」，iron gate 就是「鐵門」。iron 的 r 不照拼字唸，聽起來像 EYE-ern。' },

  { id: 'f8', lv: 2,
    draw() { const s = Q({ hip: [120, 178], k: 1.25, lean: 4, hair: 'bun', hairC: '#c98a45', skin: 0, top: C.pink, bottom: C.ink, skirt: true, apron: '#ffffff', legs: [[6, 2], [-6, -4]] }, [168, 142], null), c = P({ hip: [312, 206], k: 1.15, face: -1, hair: 'short', skin: 2, hairC: '#1f1b1f', top: C.blue, bottom: C.dark, glasses: true, legs: [[86, 4], [80, 0]], arms: [[26, 74], [20, 66]] }); const [x, y] = s.hands[0];
      return K.indoor('#e4efe9', '#b98f6b', 212) + K.windowF(150, 26, 110, 74) + frame(306, 34, 62, 48, '#f3dfae') + [70, 285].map((u) => rect(u - 1, 0, 2, 26, C.dark) + path(`M${u - 18} 42 Q${u - 14} 24 ${u} 24 Q${u + 14} 24 ${u + 18} 42z`, C.red)).join('') + shade(122, 257, 34) + shade(270, 262, 80) + K.chair(314, 260, -1, C.woodD, 48) + c.svg + rect(231, 196, 8, 62, C.dark) + ell(235, 260, 26, 5, C.dark) + ell(235, 196, 56, 9, '#fff', stroke(C.grey, 2)) + ell(216, 196, 15, 3.6, '#fff', stroke(C.grey, 1.5)) + K.cup(215, 196, '#fff', 1.45) + s.svg
        + `<g transform="translate(${x} ${y}) rotate(38)">` + path('M10 -14 L34 -14 L42 14 Q42 20 36 20 L8 20 Q2 20 2 14z', 'rgba(191,224,238,.85)', stroke('#8fa3b5', 1.8)) + path('M22 -2 L38.500 -2 L42 14 Q42 20 36 20 L20 20z', '#5d3a24') + rect(8, -20, 28, 7, C.ink, 2) + poly([[34, -14], [42, -20], [36, -20]], C.ink) + path('M4 12 Q-10 8 -2 -8 Q2 -16 10 -14', 'none', stroke(C.ink, 5)) + '</g>' + line([[214, 156], [215, 182]], '#5d3a24', 3.5) + s.arm(0); },
    alt: '餐館裡，女服務生拿咖啡壺幫坐著的客人倒咖啡',
    o: ["A server is clearing away some dishes.", "A server is making some copies.", "A server is pouring some coffee.", "A server is sweeping the floor."], a: 2,
    zh: '服務生拿著咖啡壺往杯子裡倒，所以是 pouring some coffee。pour 是「倒（液體）」。copies（影本）和 coffee 發音接近，是多益很愛考的陷阱。clear away the dishes 是「收走碗盤」。' },

  { id: 'f9', lv: 3,
    draw() { const p = Q({ hip: [128, 178], k: 1.25, lean: 4, hair: 'short', hairC: '#6a4a30', skin: 1, top: '#ffffff', bottom: C.dark, apron: C.red, legs: [[8, 2], [-8, -4]] }, [178, 146], [174, 152]); const [x, y] = p.hands[0];
      return K.indoor('#f5e6d2', '#cbb79b', 214) + rect(20, 66, 62, 5, C.woodD) + rect(20, 112, 62, 5, C.woodD) + loaf(36, 66, 24) + loaf(64, 66, 24) + loaf(36, 112, 24) + loaf(64, 112, 24) + shade(302, 260, 84) + rect(224, 40, 158, 216, '#b3bdca', 5, stroke('#8d97a8', 2)) + rect(236, 52, 134, 16, C.dark, 3) + [252, 272, 292].map((u) => circ(u, 60, 4, '#dfe5ea')).join('') + rect(326, 55, 34, 10, C.red, 2)
        + rect(236, 82, 134, 76, '#4a2a22', 3) + rect(242, 88, 122, 64, '#e58a43') + rect(242, 88, 122, 26, '#f3b45c') + [104, 136].map((v) => line([[242, v], [364, v]], '#8a4a2a', 2)).join('') + poly([[236, 158], [370, 158], [360, 176], [226, 176]], '#8d97a8', stroke('#6b7588', 2)) + rect(236, 188, 134, 56, '#98a4b5', 3) + rect(250, 200, 106, 30, C.dark, 3) + rect(262, 192, 82, 4, '#dfe5ea', 2)
        + shade(130, 257, 34) + p.svg + chefHat(p.head, 16) + rect(x - 2, y - 2, 122, 5, C.ink, 2) + [22, 54, 88].map((u) => loaf(x + u + 6, y - 2, 30)).join('') + p.arm(0) + ell(x + 1, y, 10, 8, C.teal) + rect(x - 14, y - 6, 9, 12, C.teal, 3) + [[210, 112], [226, 106]].map(([a, b]) => path(`M${a} ${b} q-5 -7 0 -13 q5 -7 0 -13`, 'none', stroke('#fff', 3))).join(''); },
    alt: '戴廚師帽的麵包師傅用隔熱手套把一盤麵包從烤箱拿出來',
    o: ["Some bread is being sliced with a knife.", "Some dough is being rolled out on a table.", "An oven is being installed in a kitchen.", "Some bread is being taken out of an oven."], a: 3,
    zh: '烤箱門開著，師傅正把一盤麵包拿出來，所以是 being taken out of an oven。is being + p.p. 表示「正在被…」。slice 是「切片」，dough 是「麵團」，畫面裡的麵包已經烤好了。install 是「安裝」。' },

  { id: 'f10', lv: 3,
    draw() { const s = Q({ hip: [142, 166], k: 1.25, view: 'front', hair: 'short', hairC: '#b9b4b0', skin: 0, glasses: true, top: '#ffffff', bottom: C.dark }, [196, 134], null), u = Q({ hip: [286, 186], k: 1.3, view: 'back', hair: 'long', hairC: '#2f2a38', skin: 2, top: C.orange, bottom: C.blue, legs: [[5, 0], [5, 0]] }, null, [232, 142]); const [x, y] = s.hands[0];
      let b = ''; for (let j = 0; j < 3; j++) { b += rect(16, 58 + j * 42, 368, 5, '#c3ccd6'); for (let i = 0; i < 15; i++) if (!(j === 0 && i > 5 && i < 9)) b += pillBottle(34 + i * 24, 58 + j * 42, [C.orange, C.blue, C.teal, C.pink, C.purple][(i + j * 2) % 5]); }
      return K.indoor('#e6f1ec', '#cfd6da', 220) + rect(16, 14, 368, 136, '#f7fafb', 2) + b + rect(180, 14, 44, 44, '#fff', 4, stroke(C.green, 2)) + cross(202, 36, 14) + s.svg + poly([[134, 118], [150, 118], [142, 134]], C.teal) + line([[142, 134], [142, 172]], C.grey, 1.5) + rect(0, 182, 400, 72, '#dfeee7') + rect(0, 176, 400, 8, C.green, 1) + K.monitor(60, 177, 1.15) + s.arm(1)
        + shade(288, 266, 38) + rect(x, y - 8, 30, 38, '#fff', 2, stroke(C.grey, 2)) + rect(x, y - 8, 30, 7, '#dfe5ea', 1) + cross(x + 15, y + 14, 8) + s.arm(0) + u.svg + u.arm(1); },
    alt: '藥局裡，藥師隔著櫃檯把藥袋交給一位客人',
    o: ["Some shelves are being taken apart.", "Some medicine is being handed to a customer.", "Some bottles are being thrown into a bin.", "A customer is being helped into a chair."], a: 1,
    zh: '藥師把藥袋遞過櫃檯，客人伸手接，所以是 being handed to a customer（正被交給客人）。這題用被動語態，主詞是 medicine（藥）。架子上確實有很多瓶子和 shelves，但沒有人在拆（take apart）或丟（throw）。' },

  { id: 'f11', lv: 3,
    draw() { const s = Q({ hip: [232, 170], k: 1.25, view: 'front', hair: 'long', hairC: '#3b2c2a', skin: 3, top: C.teal, bottom: C.dark, apron: C.yellow }, [282, 146, 1], [186, 142]), u = Q({ hip: [54, 182], k: 1.25, hair: 'short', hairC: '#a8743c', skin: 0, top: '#7a6fb0', bottom: C.blue, legs: [[6, 2], [-8, -4]] }, [90, 160, 1], null); const [x, y] = s.hands[0], [v, w] = s.hands[1];
      return K.indoor('#f0ece2', '#d3d8df', 214) + K.shelf(70, 176, 130, 130, 3, 'boxes') + K.shelf(212, 176, 130, 130, 3, 'jars') + shade(56, 262, 34) + s.svg + rect(100, 188, 290, 70, '#d6dfe8') + rect(100, 214, 290, 8, C.teal) + rect(94, 180, 302, 9, C.dark, 3) + rect(98, 177, 110, 6, '#1f2636', 2)
        + rect(104, 142, 20, 36, C.red, 1) + rect(107, 150, 14, 12, '#fff', 1) + circ(140, 169, 8, C.green) + circ(154, 169, 8, C.green) + circ(147, 158, 8, C.green)
        + rect(318, 170, 56, 12, C.ink, 2) + rect(342, 150, 8, 22, C.dark) + rect(314, 104, 64, 48, C.ink, 4) + rect(319, 109, 54, 38, '#9cc7e8', 1) + rect(326, 116, 26, 4, '#fff') + rect(326, 125, 36, 4, '#fff') + rect(326, 134, 20, 4, '#fff')
        + rect(v - 22, w - 32, 32, 44, '#f3f5f7', 2, stroke(C.grey, 1.5)) + rect(v - 22, w - 22, 32, 13, C.blue) + [0, 3, 7, 9, 13, 16].map((q, i) => rect(v - 13 + q, w - 4, i % 2 ? 1.2 : 2, 11, C.ink)).join('') + poly([[x - 20, y - 14], [v + 6, w - 7], [v + 6, w + 7]], 'rgba(217,60,60,.4)') + s.arm(1) + path(`M${x - 26} ${y - 21} h32 q7 0 7 7 q0 6 -7 7 l-2 18 h-10 l-2 -18 h-18z`, C.ink, stroke('#fff', 1.2)) + rect(x - 29, y - 21, 5, 14, C.red, 1) + s.arm(0) + u.svg + rect(u.hands[0][0] - 3, u.hands[0][1] - 7, 18, 12, C.woodD, 2) + u.arm(0); },
    alt: '超市結帳櫃檯，收銀員拿掃描器掃商品的條碼，一位客人在旁邊等',
    o: ["A cashier is scanning an item at a register.", "A cashier is wiping the screen of a register.", "A customer is returning an item to a shelf.", "A customer is pushing a cart down an aisle."], a: 0,
    zh: '收銀員拿掃描器對著商品的條碼，所以是 scanning an item at a register（在收銀台掃描商品）。cashier 是「收銀員」，重音在後面的音節。wiping the screen 是「擦螢幕」，螢幕確實在旁邊，但她沒有碰。aisle（走道）的 s 不發音。' },

  { id: 'f12', lv: 3,
    draw() { const d = Q({ hip: [84, 198], k: 1.25, lean: 10, hair: 'short', hairC: '#3b2c2a', skin: 1, glasses: true, mask: '#a9d6e5', top: '#ffffff', bottom: C.teal, legs: [[70, 6], [58, -4]] }, [140, 142], [138, 160]);
      const a = -52, r = Math.PI / 180, hx = 226, hy = 194, k = 1.2, w = (x, y) => [hx + x * Math.cos(a * r) - y * Math.sin(a * r), hy + x * Math.sin(a * r) + y * Math.cos(a * r)];
      const pt = P({ hip: [0, 0], k, hair: 'long', hairC: '#8a4a2a', skin: 0, top: C.pink, bottom: C.blue, legs: [[36, 14], [32, 10]], arms: [[14, 44], [8, 36]] }), [mx, my] = w(pt.head[0] + 9, pt.head[1] + 8), [x, y] = d.hands[0], [u, v] = d.hands[1];
      return K.indoor('#e2f0f3', '#cfd8dd', 216) + K.windowF(30, 26, 84, 66) + rect(280, 40, 96, 56, '#fff', 3, stroke(C.grey, 2)) + rect(326, 42, 2, 52, C.grey) + rect(318, 62, 3, 12, C.dark) + rect(333, 62, 3, 12, C.dark) + shade(230, 262, 100) + shade(86, 262, 44)
        + rect(214, 216, 34, 36, '#8d97a8', 3) + rect(188, 250, 88, 8, C.dark, 4) + line([[146, 158], [226, 214]], C.teal, 17) + line([[226, 214], [286, 212], [332, 236]], C.teal, 15) + K.g(pt.svg, `translate(${hx} ${hy}) rotate(${a})`)
        + ell(mx, my, 5, 3.4, '#8a2f35', `transform="rotate(${a} ${mx} ${my})"`) + rect(66, 210, 40, 9, C.red, 4) + rect(83, 219, 6, 34, C.dark) + rect(66, 252, 40, 6, C.dark, 3) + d.svg + line([[x, y], [mx - 1, my - 1]], '#7b8698', 2.6) + line([[u, v], [mx - 4, my + 2]], '#7b8698', 2.6) + d.arm(1) + d.arm(0)
        + line([[262, 0], [262, 34], [212, 62]], '#8d97a8', 6) + poly([[186, 70], [204, 46], [226, 62], [210, 86]], '#dfe5ea', stroke('#8d97a8', 2)) + poly([[186, 72], [208, 88], [184, 122], [156, 108]], 'rgba(255,236,160,.35)') + rect(300, 160, 72, 6, '#8d97a8', 2) + rect(333, 166, 6, 88, '#8d97a8') + rect(316, 252, 40, 6, C.dark, 3) + K.cup(356, 160, C.glass, 1.2) + line([[308, 157], [328, 157]], C.ink, 2) + line([[312, 153], [334, 153]], C.ink, 2); },
    alt: '牙醫診所裡，戴口罩的牙醫拿器具檢查躺在診療椅上的病人的牙齒',
    o: ["A dentist is washing his hands at a sink.", "A patient is sitting in a waiting room.", "A dentist is examining a patient's teeth.", "A patient is brushing her teeth."], a: 2,
    zh: '牙醫戴著口罩，拿器具看病人的嘴巴，所以是 examining a patient\'s teeth（檢查病人的牙齒）。teeth 是 tooth 的複數。brushing her teeth 也有 teeth，但那是「刷牙」。waiting room 是「候診室」，病人已經在診療椅上了。' },

  { id: 'f13', lv: 3,
    draw() { const X = (i) => 60 + i * 36, Y = (i) => 252 - i * 18; let st = ''; for (let i = 0; i < 8; i++) st += rect(X(i), Y(i), 37, 24, i % 2 ? '#7d889b' : '#8d97a8') + rect(X(i), Y(i), 37, 4, '#e9c84f');
      const sk = [2, 0, 1], ps = [Q({ hip: [120, 176], k: 0.95, hair: 'short', hairC: '#1f1b1f', skin: 2, top: C.blue, bottom: C.dark, legs: [[4, 0], [-4, -2]] }, [146, 158], null), Q({ hip: [192, 140], k: 0.95, hair: 'long', hairC: '#8a4a2a', skin: 0, top: C.red, bottom: C.ink, skirt: true, legs: [[4, 0], [-4, -2]] }, [218, 122], null), Q({ hip: [264, 104], k: 0.95, hair: 'bun', hairC: '#c9c6c2', skin: 1, top: C.green, bottom: C.purple, legs: [[4, 0], [-4, -2]] }, [290, 86], null)];
      return rect(0, 0, 400, 300, '#eef1f4') + rect(0, 252, 400, 48, '#d5cbbb') + ell(80, 282, 60, 7, 'rgba(40,50,70,.16)') + rect(20, 150, 84, 102, '#fff') + rect(26, 156, 72, 96, C.glass) + rect(16, 134, 92, 18, C.orange, 2) + rect(330, 0, 70, 122, '#f7e7c9') + rect(344, 30, 56, 92, C.glass) + rect(338, 16, 62, 16, C.purple) + [[60, 30], [140, 22], [220, 14]].map(([a, b]) => circ(a, b, 9, '#ffe9a8', stroke('#e5cf8a', 2))).join('')
        + rect(340, 126, 60, 16, '#b8c0cc') + rect(346, 142, 54, 110, '#dfe3e9') + poly([[74, 278], [352, 138], [352, 252], [126, 252]], '#c3cad5') + st + ps.map((p) => p.svg).join('')
        + poly([[44, 214], [62, 206], [330, 72], [372, 72], [372, 128], [348, 128], [70, 268], [44, 268]], 'rgba(160,205,225,.38)') + poly([[44, 262], [70, 262], [348, 122], [400, 122], [400, 140], [352, 140], [74, 280], [44, 280]], '#6b7588') + line([[44, 216], [62, 206], [330, 72], [374, 72]], C.ink, 8) + path('M44 216 Q34 222 34 240 Q34 262 44 268', 'none', stroke(C.ink, 8)) + ps.map((p, i) => circ(p.hands[0][0], p.hands[0][1], 5.5, K.SKIN[sk[i]])).join(''); },
    alt: '購物中心裡，三個人扶著扶手站在往上的手扶梯上',
    o: ["Some people are getting out of an elevator.", "Some people are sitting on a staircase.", "An escalator is being repaired.", "Some people are riding an escalator."], a: 3,
    zh: '三個人站在手扶梯上往上移動，所以是 riding an escalator（搭手扶梯）。escalator（手扶梯）和 elevator（電梯）很容易聽錯，注意開頭的 es 和 el。staircase 是「樓梯」，而且他們都站著，不是坐著。' },

  { id: 'f14', lv: 3,
    draw() { const a = P({ hip: [130, 196], k: 1.15, view: 'back', hair: 'short', hairC: '#8d8d92', skin: 0, top: C.dark, bottom: C.woodD, arms: [[8, 2], [8, 2]], legs: [[5, 0], [5, 0]] }), b = P({ hip: [204, 198], k: 1.1, view: 'back', hair: 'long', hairC: '#5a3524', skin: 1, top: C.red, bottom: C.ink, skirt: true, arms: [[8, 2], [8, 2]], legs: [[4, 0], [4, 0]] }), c = P({ hip: [276, 220], k: 0.78, view: 'back', hair: 'ponytail', hairC: '#1f1b1f', skin: 1, top: C.yellow, bottom: C.blue, arms: [[8, 2], [8, 2]], legs: [[5, 0], [5, 0]] });
      const post = (x) => rect(x - 2.5, 172, 5, 50, C.yellow) + circ(x, 170, 5, C.yellow) + ell(x, 222, 11, 3.5, '#c99a2e');
      return K.indoor('#e9e4ee', '#c7a883', 208) + [70, 200, 330].map((x) => rect(x - 9, 0, 18, 8, C.dark, 2) + poly([[x - 8, 8], [x + 8, 8], [x + 50, 130], [x - 50, 130]], 'rgba(255,244,200,.45)')).join('')
        + rect(106, 18, 188, 102, '#d9a93e', 2) + rect(114, 26, 172, 86, '#f6c98a') + circ(236, 62, 14, '#ef7f4d') + rect(114, 76, 172, 36, '#4d86a8') + [82, 90, 99].map((y, i) => line([[214 - i * 6, y], [258 + i * 6, y]], '#f3a873', 2.5)).join('') + poly([[114, 76], [114, 52], [146, 58], [178, 76]], '#5f5a86') + poly([[156, 88], [196, 88], [188, 97], [164, 97]], '#5d3a24') + poly([[176, 86], [176, 56], [195, 84]], '#fff')
        + frame(24, 42, 58, 70, '#f3e0e6', '#d9a93e') + circ(53, 68, 12, C.pink) + circ(44, 80, 10, C.purple) + circ(62, 80, 10, C.red) + rect(51, 84, 4, 20, C.green) + frame(320, 42, 58, 70, '#dbe9dd', '#d9a93e') + rect(334, 58, 16, 38, C.teal) + circ(356, 72, 11, C.orange)
        + [40, 146, 252, 360].map(post).join('') + [40, 146, 252].map((x) => path(`M${x} 176 Q${x + 53} 204 ${x + 107} 176`, 'none', stroke(C.red, 5))).join('') + shade(130, 268, 32) + shade(204, 268, 30) + shade(276, 268, 22) + a.svg + b.svg + c.svg; },
    alt: '美術館裡，兩位大人和一個小孩背對我們，隔著圍繩看一幅大畫',
    o: ["Some visitors are posing for a photograph.", "Some visitors are looking at a painting.", "A painting is being taken down from a wall.", "Some artwork is being wrapped in paper."], a: 1,
    zh: '三個人面向牆上的畫站著，所以是 looking at a painting。參觀美術館、博物館的人叫 visitors。take down 是「取下來」，畫還好好掛在牆上；pose for a photograph 是「擺姿勢拍照」，但他們背對我們。' },

  { id: 'f15', lv: 4,
    draw() { const l = Q({ hip: [58, 178], k: 1.2, hair: 'short', hairC: '#c98a45', skin: 0, top: C.green, bottom: C.dark, legs: [[6, 2], [-8, -4]] }, [104, 144], [96, 160, 1]), r = Q({ hip: [342, 178], k: 1.2, face: -1, hair: 'bun', hairC: '#1f1b1f', skin: 3, top: C.yellow, bottom: C.purple, skirt: true, legs: [[6, 2], [-6, -4]] }, [296, 144], [304, 160, 1]), m = Q({ hip: [200, 158], k: 1.15, view: 'front', hair: 'long', hairC: '#5a3524', skin: 1, top: C.blue, bottom: C.ink }, [226, 146, 1], [168, 142, 1]);
      const dish = (x, c1, c2) => rect(x - 32, 176, 64, 14, '#aab5c4', 3, stroke('#7f8b9d', 1.5)) + [-20, -7, 7, 20].map((u, i) => circ(x + u, 173, 8, i % 2 ? c1 : c2)).join('') + [-13, 0, 13].map((u, i) => circ(x + u, 167, 7, i % 2 ? c2 : c1)).join('') + rect(x - 35, 174, 70, 5, '#dfe5ea', 2);
      const plateIn = ([x, y], c1, c2) => ell(x, y - 4, 21, 5, '#fff', stroke(C.grey, 1.5)) + ell(x - 6, y - 8, 8, 5, c1) + ell(x + 7, y - 8, 7, 4.5, c2); const spoon = ([x, y], tx, ty) => line([[x, y], [tx, ty]], '#6b7588', 3.2) + ell(tx, ty, 6, 4, '#8d97a8');
      return K.indoor('#f3e2d2', '#b98f6b', 212) + rect(40, 24, 320, 8, C.woodD) + [110, 200, 290].map((u) => rect(u - 1, 32, 2, 16, C.dark) + path(`M${u - 16} 62 Q${u - 12} 47 ${u} 47 Q${u + 12} 47 ${u + 16} 62z`, C.orange)).join('') + m.svg + rect(98, 194, 204, 64, '#fbf7ee') + [98, 132, 166, 200, 234, 268].map((u) => path(`M${u} 194 q17 20 34 0z`, C.red)).join('') + rect(92, 188, 216, 8, C.woodD, 2) + dish(132, C.orange, '#d9743a') + dish(200, C.green, '#8cc27a') + dish(268, C.red, '#f0b04a')
        + shade(58, 254, 32) + shade(342, 254, 32) + l.svg + r.svg + plateIn(l.hands[1], C.orange, C.green) + l.arm(1) + spoon(l.hands[0], 126, 162) + l.arm(0) + plateIn(r.hands[1], C.red, C.green) + r.arm(1) + spoon(r.hands[0], 274, 162) + r.arm(0) + plateIn(m.hands[0], C.green, C.orange) + m.arm(0) + spoon(m.hands[1], 192, 163) + m.arm(1); },
    alt: '自助餐檯旁，三位客人拿著盤子用湯匙夾菜',
    o: ["Some diners are being led to their seats.", "Some trays are being stacked in a cart.", "Some diners are serving themselves from a buffet.", "Some food is being packed into containers."], a: 2,
    zh: '客人自己拿盤子從餐檯上取菜，所以是 serving themselves from a buffet（在自助餐檯自己取用）。serve oneself 是「自己盛菜」，和 help oneself 意思接近。buffet 的 t 不發音，唸起來像 buh-FAY。' },

  { id: 'f16', lv: 4,
    draw() { const a = Q({ hip: [58, 180], k: 1.25, lean: 14, hair: 'bun', hairC: '#7a4a2c', skin: 1, top: C.teal, bottom: C.dark, apron: '#ffffff', legs: [[10, 2], [-8, -4]] }, [116, 146], [110, 156]), b = Q({ hip: [342, 180], k: 1.25, face: -1, lean: 14, hair: 'short', hairC: '#1f1b1f', skin: 2, top: C.teal, bottom: C.dark, legs: [[10, 2], [-8, -4]] }, [284, 146], [290, 156]); const [x, y] = a.hands[0], [u, v] = b.hands[0];
      return K.indoor('#efe7dd', '#c9b393', 206) + frame(160, 22, 80, 46, '#cfe3ec') + rect(66, 164, 30, 42, C.wood) + rect(304, 164, 30, 42, C.wood) + [81, 319].map((q) => rect(q - 2, 144, 4, 20, C.dark) + poly([[q - 9, 124], [q + 9, 124], [q + 15, 146], [q - 15, 146]], '#ffe9a8')).join('') + shade(200, 268, 120)
        + rect(116, 88, 168, 120, C.woodD, 8) + rect(124, 96, 152, 100, C.wood, 5) + poly([[120, 158], [280, 158], [300, 226], [100, 226]], '#fff', stroke(C.grey, 1.5)) + rect(100, 226, 200, 24, '#e9edf2') + rect(100, 248, 200, 9, C.woodD) + rect(106, 257, 9, 10, C.woodD) + rect(285, 257, 9, 10, C.woodD) + rect(130, 132, 64, 32, '#fff', 11, stroke(C.grey, 2)) + rect(206, 132, 64, 32, '#fff', 11, stroke(C.grey, 2)) + shade(58, 260, 34) + shade(342, 260, 34) + a.svg + b.svg
        + path(`M${x} ${y} Q${x + 40} ${y + 40} 200 176 Q${u - 40} ${v + 40} ${u} ${v} Q${u + 4} 200 306 236 Q270 228 240 238 Q200 228 160 238 Q130 228 94 236 Q${x - 4} 200 ${x} ${y}z`, '#7f9fce', stroke('#5f80b2', 2)) + path(`M${x + 8} ${y + 24} Q120 200 118 226 M${u - 8} ${v + 24} Q280 200 282 226 M168 186 Q160 206 164 230 M232 186 Q240 206 236 230`, 'none', stroke('#5f80b2', 2)) + a.arm(0) + b.arm(0); },
    alt: '兩位房務人員站在床的兩側，一起把藍色毯子鋪到床上',
    o: ["A blanket is being spread over a bed.", "A mattress is being carried up some stairs.", "Some pillows are being put into a closet.", "Some curtains are being pulled shut."], a: 0,
    zh: '兩個人各拉毯子的一邊往床上鋪，所以是 A blanket is being spread over a bed。spread 是「攤開、鋪開」，過去式和過去分詞都還是 spread。pillow（枕頭）確實在床上，但沒有人在收；mattress 是「床墊」。' },

  { id: 'f17', lv: 4,
    draw() { const bag = (x, y) => [-14, -5, 5, 14].map((u, i) => `<g transform="rotate(${u * 0.9} ${x + u} ${y})">` + rect(x + u - 5, y - 56 - (i % 2) * 7, 10, 56, '#d39a50', 5) + [0, 1, 2].map((j) => line([[x + u - 3, y - 42 + j * 11], [x + u + 3, y - 46 + j * 11]], '#f0cf97', 2)).join('') + '</g>').join('') + poly([[x - 24, y - 26], [x + 24, y - 26], [x + 18, y], [x - 18, y]], C.wood) + rect(x - 26, y - 29, 52, 6, C.woodD, 2);
      return K.indoor('#f7e9d9', '#c9a67e', 226) + [90, 200, 310].map((u) => rect(u - 1, 0, 2, 18, C.dark) + path(`M${u - 18} 34 Q${u - 14} 17 ${u} 17 Q${u + 14} 17 ${u + 18} 34z`, C.teal)).join('') + rect(40, 104, 320, 6, C.woodD) + bag(86, 104) + bag(156, 104) + [214, 254, 294, 334].map((u) => loaf(u, 104, 36)).join('') + shade(200, 272, 180)
        + rect(34, 130, 332, 140, '#fff', 6) + rect(34, 238, 332, 32, C.teal, 4) + rect(44, 140, 312, 98, '#fdf3df') + rect(44, 184, 312, 5, '#b8c0cc') + rect(44, 234, 312, 5, '#b8c0cc')
        + [68, 104, 140, 176].map((u) => croissant(u, 183, 1.02)).join('') + [[214, C.pink], [242, C.woodD], [270, C.yellow], [298, C.pink], [326, C.woodD]].map(([u, c]) => donut(u, 183, c, 12)).join('') + [[74, C.pink], [122, C.yellow], [170, '#8f623c'], [218, C.green]].map(([u, c]) => cake(u, 233, c)).join('') + [266, 302, 336].map((u) => loaf(u, 233, 32, '#b9763a')).join('')
        + rect(44, 140, 312, 98, 'rgba(191,224,238,.22)') + poly([[70, 140], [96, 140], [50, 238], [44, 238], [44, 196]], 'rgba(255,255,255,.35)') + poly([[290, 140], [304, 140], [258, 238], [244, 238]], 'rgba(255,255,255,.3)') + rect(30, 124, 340, 9, C.woodD, 3); },
    alt: '麵包店的玻璃展示櫃裡擺滿可頌、甜甜圈、蛋糕和麵包，沒有人',
    o: ["Some pastries are being placed in a box.", "Some cakes are being decorated by a baker.", "All of the shelves have been emptied.", "Baked goods are on display in a glass case."], a: 3,
    zh: '玻璃櫃裡擺滿了麵包和蛋糕，所以是 on display in a glass case（陳列在玻璃櫃裡）。baked goods 是「烘焙食品」的總稱，pastry 是「酥皮類糕點」。兩句 are being 都表示有人正在做，但畫面裡沒有人。' },

  { id: 'f18', lv: 4,
    draw() { const washer = (x, c) => rect(x - 44, 150, 88, 104, '#f5f7fa', 5, stroke(C.grey, 2)) + rect(x - 38, 156, 76, 14, '#dfe5ea', 2) + circ(x - 28, 163, 4, C.dark) + rect(x - 4, 159, 34, 8, '#9cc7e8', 1) + circ(x, 212, 29, '#aab5c4') + circ(x, 212, 22, c) + path(`M${x - 14} 204 q8 -10 18 -8`, 'none', stroke('rgba(255,255,255,.7)', 3));
      return K.indoor('#e4eef2', '#d6d0c4', 230) + rect(28, 48, 150, 6, C.woodD) + rect(46, 18, 20, 30, C.blue, 3) + rect(48, 12, 16, 8, '#fff', 2) + rect(76, 24, 22, 24, C.orange, 3) + rect(110, 14, 18, 34, '#fff', 3, stroke(C.grey, 1.5)) + rect(112, 24, 14, 12, C.green) + K.windowF(262, 24, 96, 76)
        + shade(96, 257, 92) + washer(66, '#5f7391') + washer(158, '#5f7391') + rect(212, 154, 176, 100, '#c9ad86') + rect(218, 162, 80, 86, '#d8bf9b', 2) + rect(302, 162, 80, 86, '#d8bf9b', 2) + circ(290, 205, 3, C.woodD) + circ(310, 205, 3, C.woodD) + rect(14, 143, 380, 10, C.woodD, 3)
        + towels(76, 143, [C.teal, '#fff', C.teal, '#fff'], 82, 17) + towels(182, 143, [C.pink, C.yellow, C.pink], 82, 17) + towels(312, 143, [C.blue, '#fff', C.blue, '#fff', C.blue], 90, 17) + poly([[164, 246], [246, 246], [236, 288], [174, 288]], C.wood) + ell(205, 246, 41, 8, '#6d4a2c') + ell(205, 246, 41, 8, 'none', stroke(C.woodD, 5)) + [258, 270].map((q) => line([[170, q], [240, q]], C.woodD, 2)).join(''); },
    alt: '洗衣間的檯面上放著三疊摺好的毛巾，下面有兩臺洗衣機，地上有空籃子，沒有人',
    o: ["Some towels are hanging from a row of hooks.", "Folded towels have been stacked on a countertop.", "A laundry basket has been filled with towels.", "Some towels are being put into a washing machine."], a: 1,
    zh: '毛巾摺好以後一條一條疊在檯面上，所以是 have been stacked on a countertop。stack 是「整齊地疊起來」，countertop 是「檯面」。洗衣籃和洗衣機都在畫面裡，但籃子是空的，也沒有人在放毛巾。' },

  { id: 'f19', lv: 5,
    draw() { const vx = 200, vy = 112, S = (z) => 1 / (1 + z), pt = (sd, z, v) => [+(vx + sd * 200 * S(z)).toFixed(1), +(vy + v * S(z)).toFixed(1)], quad = (sd, z1, z2, v1, v2, c, x2 = '') => poly([pt(sd, z1, v1), pt(sd, z2, v1), pt(sd, z2, v2), pt(sd, z1, v2)], c, x2), cs = [C.red, C.yellow, C.blue, C.green, C.orange, C.purple, C.teal, C.pink], Z = 2.2; let w = '';
      for (const sd of [-1, 1]) { w += quad(sd, -0.05, Z, -106, 150, '#e9e2d4'); [-52, 0, 52, 104, 144].forEach((v, r) => { for (let i = 0; i < 13; i++) { const z1 = i * 0.17 - 0.02, z2 = z1 + 0.145, h = 30 + ((i * 5 + r * 3 + (sd > 0 ? 2 : 0)) % 4) * 3, c = cs[(Math.floor(i / 2) + r * 3 + (sd > 0 ? 4 : 0)) % 8]; w += quad(sd, z1, z2, v - h, v, c) + quad(sd, z1, z2, v - h * 0.62, v - h * 0.3, 'rgba(255,255,255,.75)'); } w += quad(sd, -0.05, Z, v, v + 6, '#8d97a8'); }); w += quad(sd, -0.05, Z, -112, -102, C.teal); }
      const e = S(Z), x0 = vx - 200 * e, x1 = vx + 200 * e, top = vy - 106 * e, bot = vy + 150 * e; let back = rect(x0, top, x1 - x0, bot - top, '#f4efe4'); [0.3, 0.62, 0.94].forEach((f, r) => { const y = top + (bot - top) * f; for (let u = x0 + 4, i = 0; u < x1 - 8; u += 11, i++) back += rect(u, y - 16, 9, 16, cs[(i + r * 3) % 8], 1); back += rect(x0, y, x1 - x0, 2.5, '#8d97a8'); });
      const fl = pt(-1, 0, 150), fr = pt(1, 0, 150);
      return rect(0, 0, 400, 300, '#eef1f3') + poly([[0, 0], [400, 0], [x1, top], [x0, top]], '#f8fafb') + [0.15, 0.55, 1.2].map((z) => poly([[vx - 46 * S(z), vy - 116 * S(z)], [vx + 46 * S(z), vy - 116 * S(z)], [vx + 46 * S(z + 0.12), vy - 116 * S(z + 0.12)], [vx - 46 * S(z + 0.12), vy - 116 * S(z + 0.12)]], '#ffe9a8')).join('') + poly([[0, 300], fl, [x0, bot], [x1, bot], fr, [400, 300]], '#d5dae1') + [0.12, 0.4, 0.85, 1.45].map((z) => line([pt(-1, z, 150), pt(1, z, 150)], '#c3cad4', 1.5)).join('') + back + w + shade(200, 277, 44) + basket(200, 278, C.red, 1.15); },
    alt: '超市走道兩側的貨架擺滿商品，地上有一個空的購物籃，沒有人',
    o: ["Some shoppers are examining the merchandise.", "A basket has been filled with groceries.", "The shelves are fully stocked with merchandise.", "An aisle is being mopped by an employee."], a: 2,
    zh: '兩邊的貨架都擺滿了商品，所以是 fully stocked with merchandise。stock 當動詞是「補貨、放滿貨」，merchandise 是「商品」的正式說法，不可數。購物籃是空的，走道上也沒有人，所以其他三句都不對。' },

  { id: 'f20', lv: 5,
    draw() { const arm = (x, c, d) => shade(x, 262, 50) + rect(x - 36, 158, 72, 74, c, 12) + rect(x - 28, 206, 56, 24, c, 6, 'style="filter:brightness(1.18)"') + rect(x - 28, 230, 56, 20, c) + rect(x - 46, 194, 20, 56, c, 8, 'style="filter:brightness(.92)"') + rect(x + 26, 194, 20, 56, c, 8, 'style="filter:brightness(.92)"') + rect(x - 40, 250, 7, 10, C.woodD) + rect(x + 33, 250, 7, 10, C.woodD) + `<g transform="rotate(${d * 10} ${x} 194)">` + rect(x - 15, 178, 30, 28, '#fff', 6, 'opacity=".85"') + '</g>'; let br = ''; for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) br += rect(128 + i * 25 - (j % 2) * 12, 122 + j * 14, 23, 12, '#c77f63', 1);
      return K.indoor('#e9ece4', '#c49f74', 218) + K.windowF(22, 46, 70, 84) + K.windowF(308, 46, 70, 84) + `<svg x="122" y="118" width="156" height="102" viewBox="122 118 156 102">` + rect(122, 118, 156, 102, '#a9644b') + br + '</svg>' + rect(112, 108, 176, 12, C.woodD, 2) + rect(158, 148, 84, 72, '#2b2327', 3) + path('M176 214 Q166 194 182 180 Q184 192 190 192 Q188 172 202 160 Q202 180 212 186 Q216 180 214 174 Q232 194 222 214z', C.orange) + path('M188 214 Q184 202 194 194 Q198 200 202 188 Q214 202 210 214z', C.yellow) + rect(172, 211, 56, 7, C.woodD, 3) + rect(150, 218, 100, 7, '#8d97a8', 2)
        + rect(142, 26, 116, 68, C.ink, 4) + rect(147, 31, 106, 58, '#53688c', 1) + poly([[160, 89], [204, 31], [224, 31], [180, 89]], 'rgba(255,255,255,.16)') + [122, 278].map((x) => rect(x - 5, 96, 10, 12, C.teal, 2) + ell(x, 90, 8, 9, C.green)).join('') + ell(200, 262, 116, 24, '#a6545a') + ell(200, 262, 98, 18, '#e9c9a8') + ell(200, 262, 80, 13, '#a6545a') + arm(66, C.green, -1) + arm(334, C.green, 1) + rect(168, 240, 64, 7, C.wood, 3) + rect(174, 247, 6, 22, C.woodD) + rect(220, 247, 6, 22, C.woodD) + K.cup(206, 240, '#fff', 1); },
    alt: '客廳裡，電視掛在壁爐上方的牆上，兩張扶手椅都是空的，沒有人',
    o: ["A television has been mounted above a fireplace.", "Both of the armchairs are occupied by guests.", "A rug has been rolled up and propped against a wall.", "Some firewood is being carried into a house."], a: 0,
    zh: '電視固定在壁爐上方的牆上，所以是 mounted above a fireplace。mount 是「固定、安裝在（牆上）」。occupied 是「有人使用的」，但兩張扶手椅都空著；地毯鋪在地上，不是捲起來靠著牆（propped against）。' },
];
