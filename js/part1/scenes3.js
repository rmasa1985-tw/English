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
const flower = (x, y, c, h = 30, r = 6) => line([[x, y], [x, y - h]], C.green, 2.5) + [0, 72, 144, 216, 288].map((a) => circ(x + Math.sin(a * Math.PI / 180) * r * 0.8, y - h - Math.cos(a * Math.PI / 180) * r * 0.8, r * 0.7, c)).join('') + circ(x, y - h, r * 0.5, C.yellow);
const potFlowers = (x, y, c, k = 1) => at(x, y, flower(-9, -18, c, 24) + flower(9, -18, c, 24) + flower(0, -18, c, 34) + ell(-8, -24, 8, 4, C.green) + ell(8, -24, 8, 4, C.green) + poly([[-15, -22], [15, -22], [11, 0], [-11, 0]], C.orange) + rect(-17, -25, 34, 6, '#cf7736', 2), k);
const bucket = (x, y, c, k = 1) => at(x, y, [-14, -5, 5, 14].map((u, i) => flower(u, -28, c, 18 + (i % 2) * 10)).join('') + poly([[-19, -34], [19, -34], [14, 0], [-14, 0]], '#8fa3b5') + rect(-20, -36, 40, 4, '#a9bac9', 2), k);
const bouquetVase = (x, y, c1, c2, vc, k = 1) => at(x, y, [[-24, -78], [-12, -92], [0, -100], [12, -92], [24, -78]].map(([u, v], i) => line([[0, -40], [u, v]], C.green, 2.5) + at(u, v, flower(0, 0, i % 2 ? c2 : c1, 0, 9))).join('') + [-20, 20].map((u) => ell(u * 0.8, -62, 9, 4, C.green, `transform="rotate(${u > 0 ? -40 : 40} ${u * 0.8} -62)"`)).join('') + path('M-9 -52 L9 -52 L8 -42 Q20 -28 12 0 L-12 0 Q-20 -28 -8 -42z', vc) + rect(-11, -55, 22, 5, vc, 2), k);
const guitar = (x, y, rot, k = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">` + rect(-4, -84, 8, 66, C.woodD, 1) + rect(-7, -98, 14, 17, '#5d3f28', 2) + circ(0, -14, 17, '#d99a55') + circ(0, 12, 23, '#d99a55') + circ(0, -6, 7, '#5d3f28') + rect(-9, 14, 18, 4, '#5d3f28', 1) + [-2, 0, 2].map((u) => rect(u - 0.3, -82, 0.7, 98, '#f4ead8')).join('') + '</g>';
const bubbles = (pts) => pts.map(([x, y, r]) => circ(x, y, r, '#fff', `stroke="#b9d9ea" stroke-width="1.2"`)).join('');
const awning = (x, y, w, h, c) => { const n = Math.round(w / 25), u = w / n; let s = ''; for (let i = 0; i < n; i++) s += rect(x + i * u, y, u, h, i % 2 ? '#fff' : c) + path(`M${x + i * u} ${y + h} a${u / 2} 8 0 0 0 ${u} 0z`, i % 2 ? '#fff' : c); return s; };
const wine = (x, y, c = '#fff') => path(`M${x - 6} ${y - 24} q0 12 6 12 q6 0 6 -12z`, c, `stroke="${C.grey}" stroke-width="1.5"`) + rect(x - 1, y - 12, 2, 11, C.grey) + ell(x, y, 6, 1.8, C.grey);
const spots = (x, y, w, c, n) => Array.from({ length: n }, (_, i) => circ(x + i * w, y, 7, c)).join('');

export default [
  { id: 'c1', lv: 1,
    draw() { const cx = 224, cy = 256, k = 1.6, h = [cx - 36 * k, cy - 52 * k]; const p = Q({ hip: [138, 178], k: 1.25, lean: 6, hair: 'ponytail', top: C.pink, bottom: C.blue, legs: [[24, 8], [-16, -34]] }, [h[0] + 2, h[1]], [h[0] + 4, h[1] + 1]);
      return K.indoor('#eef3ee', '#d9dde3', 212) + K.shelf(100, 212, 170, 150, 4, 'jars') + K.shelf(300, 212, 170, 150, 4, 'boxes') + shade(230, 257, 60) + shade(140, 257, 34) + rect(206, 152, 24, 52, C.orange, 2) + rect(209, 160, 18, 14, '#fff', 1) + rect(234, 164, 18, 40, C.teal, 3) + circ(202, 184, 11, C.red) + ell(246, 190, 12, 9, C.green) + K.cart(cx, cy, 1, k) + p.svg; },
    alt: '一位女士在超市推著購物車',
    o: ["She's paying for some groceries.", "She's opening a refrigerator door.", "She's pushing a shopping cart.", "She's pushing a door open."], a: 2,
    zh: '她雙手握著購物車的把手往前走，所以是 pushing a shopping cart（推購物車）。車裡雖然有商品，但她不在收銀台前，不是在 paying（付錢）。有個錯誤選項同樣用 pushing，但推的是門，要聽清楚受詞。美式英文的購物車是 shopping cart，英式會說 trolley。' },

  { id: 'c2', lv: 1,
    draw() { const p = Q({ hip: [200, 172], k: 1.3, view: 'front', hair: 'short', skin: 1, top: C.green, bottom: C.dark, legs: [[6, 2], [6, 2]] }, [252, 126], [186, 164]);
      return K.indoor('#efe6d6') + K.windowF(42, 40, 84, 80) + K.sofa(320, 238, 120, C.purple) + K.plant(70, 238, 1.3) + shade(200, 254, 40) + p.svg + guitar(192, 162, 58, 0.95) + p.arm(0) + p.arm(1); },
    alt: '一位男士在客廳彈吉他',
    o: ["He's playing the guitar at home.", "He's playing a video game.", "He's painting a picture of flowers.", "He's fixing a broken chair."], a: 0,
    zh: '他一手按弦、一手撥弦，正在彈吉他：play the guitar。play 後面接樂器通常加 the；接遊戲或球類就不加，例如 play a video game、play tennis。有個錯誤選項也用 playing，要聽清楚後面的東西。' },

  { id: 'c3', lv: 1,
    draw() { const p = Q({ hip: [158, 178], k: 1.25, hair: 'short', hairC: '#6a4a30', top: C.blue, bottom: C.dark, sleeve: 'short', apron: C.yellow, legs: [[4, 0], [-6, -2]] }, [204, 150], [200, 158]);
      return K.indoor('#e9f0ee', '#d5c3a4') + K.windowF(218, 36, 90, 74) + K.counter(290, 256, 200, 82, '#dfe5ea') + rect(196, 172, 84, 34, '#fff', 4, `stroke="${C.grey}" stroke-width="2"`) + path('M262 170 L262 132 Q262 120 248 120 Q236 120 236 132', 'none', `stroke="#8d97a8" stroke-width="6" stroke-linecap="round"`) + line([[236, 137], [236, 168]], C.water, 4) + rect(306, 158, 66, 10, C.dark, 2) + [316, 330, 344, 358].map((x) => ell(x, 146, 4, 19, '#fff', `stroke="${C.grey}" stroke-width="2"`)).join('') + shade(160, 257, 34) + p.svg + ell(218, 144, 10, 20, '#a9cbe6', `stroke="#5b83ad" stroke-width="2" transform="rotate(20 216 146)"`) + p.arm(0) + bubbles([[206, 168, 7], [218, 166, 9], [230, 169, 7], [244, 168, 8], [256, 170, 6], [226, 157, 4], [212, 132, 3]]); },
    alt: '一位男士在廚房水槽洗碗盤',
    o: ["He's setting the table for dinner.", "He's washing dishes in the sink.", "He's watching a cooking show on TV.", "He's cooking some fish for lunch."], a: 1,
    zh: '水龍頭開著，他拿著盤子在水槽裡洗，所以是 washing dishes in the sink（在水槽洗碗盤）。watching 和 washing 發音很像，fish 也和 dish 押韻，都是聽力常見的陷阱。set the table 是「擺餐具」。' },

  { id: 'c4', lv: 2,
    draw() { const p = Q({ hip: [112, 178], k: 1.25, hair: 'bun', hairC: '#7a4a2c', top: C.white, bottom: C.purple, skirt: true, apron: C.green, legs: [[6, 2], [-6, -4]] }, [160, 106], null);
      const can = `<g transform="translate(${p.hands[0][0]} ${p.hands[0][1]}) rotate(24)">` + path('M-14 14 Q-16 -2 0 -1 Q16 -2 14 14', 'none', `stroke="${C.teal}" stroke-width="5"`) + rect(-18, 12, 36, 30, C.teal, 4) + poly([[16, 36], [16, 28], [46, 8], [50, 13]], C.teal) + poly([[43, 3], [56, 15], [50, 18], [41, 9]], '#3a8886') + '</g>';
      return K.indoor('#f6ece6') + rect(30, 60, 70, 6, C.woodD) + rect(250, 74, 130, 6, C.woodD) + K.plant(65, 60, 0.7, C.white) + potFlowers(285, 74, C.purple, 0.8) + potFlowers(340, 74, C.yellow, 0.8) + K.table(280, 256, 190, 36) + potFlowers(216, 220, C.red, 1.05) + potFlowers(272, 220, C.pink, 1.05) + potFlowers(328, 220, C.yellow, 1.05) + shade(114, 257, 34) + p.svg + can + p.arm(0) + [[204, 143], [211, 140], [218, 143], [206, 153], [214, 151], [222, 154], [204, 163], [228, 163]].map(([x, y]) => line([[x, y], [x + 0.5, y + 6]], '#3f92c9', 2.8)).join(''); },
    alt: '花店裡，一位女士拿著澆水壺幫盆栽花澆水',
    o: ["She's cutting some flowers with scissors.", "She's drinking a glass of water.", "She's wrapping a bouquet in paper.", "She's watering some potted plants."], a: 3,
    zh: '她拿著澆水壺（watering can）往花盆裡倒水，所以是 watering some potted plants（幫盆栽澆水）。water 當動詞是「澆水」。drinking a glass of water 裡也有 water，但那是名詞，她並沒有在喝水。wrap a bouquet 是「包花束」。' },

  { id: 'c5', lv: 2,
    draw() { const p = Q({ hip: [176, 178], k: 1.25, hair: 'short', skin: 2, top: C.white, bottom: C.ink, apron: C.ink, legs: [[24, 8], [-16, -34]] }, [228, 118], null); const [x, y] = p.hands[0];
      const tbl = (u) => K.chair(u - 52, 246, 1) + K.chair(u + 52, 246, -1) + poly([[u - 34, 190], [u + 34, 190], [u + 38, 236], [u - 38, 236]], '#fff', `stroke="${C.grey}"`) + ell(u, 190, 36, 6, '#fff', `stroke="${C.grey}"`) + K.plant(u, 190, 0.5, C.red);
      return K.indoor('#f0dfcf', '#b98f6b') + rect(40, 40, 60, 46, C.woodD) + rect(45, 45, 50, 36, '#cfe3d4') + K.windowF(280, 36, 90, 80) + tbl(74) + tbl(330) + shade(178, 257, 36) + p.svg + ell(x + 14, y - 6, 34, 5, '#8d97a8') + rect(x - 11, y - 34, 13, 25, '#f3c65f', 2, `stroke="${C.grey}"`) + rect(x + 8, y - 34, 13, 25, '#e07b52', 2, `stroke="${C.grey}"`) + rect(x + 27, y - 34, 13, 25, '#f3c65f', 2, `stroke="${C.grey}"`); },
    alt: '餐廳裡，一位服務生端著一盤飲料走過去',
    o: ["A server is carrying a tray of drinks.", "A server is wiping off a table.", "A server is taking an order.", "A server is pouring a drink."], a: 0,
    zh: '服務生用手托著托盤（tray），上面有幾杯飲料，所以是 carrying a tray of drinks。pouring a drink 也提到飲料，但他沒有在「倒」（pour）。take an order 是「幫客人點餐」，畫面裡沒有客人。' },

  { id: 'c6', lv: 2,
    draw() { const c = P({ hip: [218, 196], k: 1.2, hair: 'long', hairC: '#8a4a2a', top: '#7fb7c9', legs: [[84, 6], [78, 2]], arms: [[20, 60], [20, 60]] }), s = Q({ hip: [150, 178], k: 1.25, hair: 'short', skin: 1, top: C.ink, bottom: C.dark, legs: [[8, 2], [-8, -4]] }, [196, 138], [192, 116]); const [x, y] = s.hands[0];
      return K.indoor('#f3e6ea', '#cfd3da') + rect(300, 40, 74, 110, C.woodD, 6) + rect(306, 46, 62, 98, C.glass, 4) + line([[318, 90], [340, 60]], '#fff', 4) + K.counter(337, 256, 84, 72, '#e8d3b8') + rect(312, 156, 10, 23, C.pink, 3) + rect(328, 150, 10, 29, C.teal, 3) + rect(344, 160, 12, 19, C.yellow, 3) + shade(218, 257, 40) + shade(150, 257, 32) + rect(213, 210, 10, 42, C.dark) + rect(196, 250, 44, 6, C.dark, 3) + rect(190, 204, 58, 11, C.red, 4) + rect(188, 160, 9, 50, C.red, 4) + c.svg + path('M214 146 Q196 150 194 206 L262 212 Q262 190 238 160 Q232 146 224 146z', '#7fb7c9') + s.svg + line([[x + 2, y], [x + 22, y - 9]], '#7b8698', 3) + line([[x + 2, y - 7], [x + 22, y + 3]], '#7b8698', 3) + circ(x, y + 1, 4, 'none', `stroke="${C.red}" stroke-width="2.5"`) + circ(x, y - 8, 4, 'none', `stroke="${C.red}" stroke-width="2.5"`) + [[180, 262], [196, 268], [212, 264], [170, 270], [228, 270]].map(([u, v]) => path(`M${u} ${v} q5 -5 10 0`, 'none', 'stroke="#8a4a2a" stroke-width="2.5" stroke-linecap="round"')).join(''); },
    alt: '美髮店裡，設計師正在幫坐著的客人剪頭髮',
    o: ["A customer is paying at the counter.", "A customer is washing her hands.", "A customer is getting a haircut.", "A customer is choosing a chair."], a: 2,
    zh: '客人圍著圍布坐著，設計師拿剪刀在她後面剪頭髮，所以是 getting a haircut（剪頭髮）。請別人剪頭髮，英文說 get a haircut 或 have my hair cut；說 I cut my hair 容易被聽成自己動手剪。chair 和 hair 發音接近，但她不是在選椅子。' },

  { id: 'c7', lv: 2,
    draw() { const p = Q({ hip: [128, 178], k: 1.25, lean: 8, hair: 'ponytail', hairC: '#2f2a38', top: C.teal, bottom: C.dark, sleeve: 'short', apron: C.white, legs: [[8, 2], [-8, -4]] }, [184, 140], [180, 150]); const f = '#c98f55';
      const dog = ell(228, 156, 46, 22, f) + path('M184 150 Q168 140 172 126', 'none', `stroke="${f}" stroke-width="8" stroke-linecap="round"`) + line([[262, 150], [272, 122]], f, 20) + circ(276, 114, 18, f) + ell(294, 119, 13, 8, '#e0b27c') + circ(305, 116, 4, C.ink) + circ(280, 109, 2.6, C.ink) + ell(264, 116, 7, 15, C.woodD, 'transform="rotate(12 264 116)"');
      return K.indoor('#e3f0f3', '#cdd6dc') + rect(230, 40, 140, 6, C.woodD) + rect(250, 14, 14, 26, C.pink, 3) + rect(272, 18, 14, 22, C.yellow, 3) + rect(294, 12, 14, 28, C.green, 3) + rect(322, 24, 34, 16, '#fff', 3) + K.table(236, 256, 170, 50, '#a9b4c2') + shade(130, 257, 34) + dog + path('M166 162 L306 162 L294 208 L178 208z', '#f7fafc', `stroke="${C.grey}" stroke-width="2"`) + rect(160, 157, 152, 9, '#fff', 4, `stroke="${C.grey}" stroke-width="2"`) + p.svg + bubbles([[196, 138, 9], [210, 133, 10], [225, 131, 9], [240, 135, 10], [204, 150, 8], [220, 146, 9], [236, 150, 8], [250, 150, 8], [180, 157, 7], [268, 156, 8], [286, 158, 7], [214, 112, 4], [240, 108, 5], [226, 98, 3]]) + p.arm(0); },
    alt: '寵物店裡，一位店員在幫浴盆裡的狗洗澡',
    o: ["She's walking a dog on a leash.", "She's giving a dog a bath.", "She's feeding a dog a snack.", "She's buying a dog bed."], a: 1,
    zh: '狗站在浴盆裡，身上都是泡泡，她正在幫牠洗澡：give a dog a bath。walk a dog 是「遛狗」，on a leash 是「繫著牽繩」；feed 是「餵食」，畫面裡都沒有。' },

  { id: 'c8', lv: 2,
    draw() { const p = Q({ hip: [140, 178], k: 1.25, lean: 6, hair: 'short', skin: 3, hairC: '#1f1b1f', top: C.orange, bottom: C.blue, legs: [[20, 6], [-14, -26]] }, [186, 148], null); const [x, y] = p.hands[0];
      return K.indoor('#eef0e4') + rect(236, 44, 90, 60, C.woodD) + rect(242, 50, 78, 48, '#cfe3ec') + poly([[242, 98], [270, 66], [296, 98]], C.green) + K.sofa(300, 222, 130, C.blue) + K.lamp(60, 218, 130) + ell(230, 262, 140, 24, C.red) + ell(230, 262, 118, 17, '#f0c9a8') + p.svg + line([[x - 4, y - 8], [x + 52, 244]], C.dark, 6) + line([[x + 17, y + 28], [x + 41, 226]], C.purple, 20) + path(`M${x + 34} 252 L${x + 40} 236 L${x + 70} 236 L${x + 78} 252z`, C.purple) + rect(x + 32, 250, 48, 5, C.dark, 2) + path(`M${x - 4} ${y - 8} Q90 190 60 246 Q40 262 0 258`, 'none', `stroke="${C.ink}" stroke-width="2.5"`) + p.arm(0); },
    alt: '一位男士在客廳用吸塵器吸地毯',
    o: ["He's rolling up a small rug.", "He's sweeping the stairs with a broom.", "He's moving a sofa across the room.", "He's vacuuming a rug."], a: 3,
    zh: '他推著吸塵器在地毯上來回，所以是 vacuuming a rug。vacuum 當動詞就是「用吸塵器吸」。另一個選項也有 rug，但 roll up 是「捲起來」；sweep 是「用掃把掃」。' },

  { id: 'c9', lv: 3,
    draw() { const s = Q({ hip: [272, 172], k: 1.2, face: -1, hair: 'bun', hairC: '#4a2f22', top: C.white, bottom: C.dark, apron: C.green }, [222, 122], null), u = Q({ hip: [122, 178], k: 1.25, hair: 'short', skin: 1, top: C.red, bottom: C.blue, legs: [[8, 2], [-8, -4]] }, [176, 140], null); const [x, y] = s.hands[0];
      return K.indoor('#f1ead9') + K.shelf(200, 150, 340, 118, 3, 'jars') + s.svg + K.counter(272, 256, 190, 78, '#d8b98f') + rect(322, 146, 40, 28, C.dark, 3) + poly([[326, 146], [332, 122], [360, 122], [358, 146]], '#6b7588') + rect(335, 126, 21, 13, '#9cc7e8', 1) + shade(124, 257, 34) + u.svg + path(`M${x - 9} ${y + 16} Q${x - 8} ${y - 3} ${x} ${y - 2} Q${x + 8} ${y - 3} ${x + 9} ${y + 16}`, 'none', `stroke="${C.woodD}" stroke-width="3"`) + rect(x - 20, y + 14, 40, 34, '#e9c48d', 2, `stroke="${C.wood}" stroke-width="1.5"`) + rect(x - 20, y + 26, 40, 6, C.teal) + s.arm(0); },
    alt: '店員隔著櫃檯把購物袋遞給客人',
    o: ["A clerk is emptying a shopping basket.", "A clerk is handing a bag to a customer.", "A customer is trying on a jacket.", "A customer is reaching into her handbag."], a: 1,
    zh: '櫃檯後面穿圍裙的店員把袋子遞出去，客人伸手要接，所以是 handing a bag to a customer。hand 當動詞是「遞、交給」，句型是 hand A to B。handbag 聽起來像 hand 加 bag，但意思是「手提包」。' },

  { id: 'c10', lv: 3,
    draw() { const pt = P({ hip: [146, 186], k: 1.2, hair: 'short', hairC: '#9a9a9f', top: '#9cc7e8', bottom: C.dark, legs: [[86, 4], [80, 0]], arms: [[14, 50], [10, 40]] }), d = Q({ hip: [226, 178], k: 1.25, face: -1, lean: 6, hair: 'ponytail', hairC: '#3b2c2a', skin: 1, top: '#ffffff', bottom: C.teal, legs: [[8, 2], [-8, -4]] }, [170, 146], null); const [x, y] = d.hands[0], [hx, hy] = d.head;
      return K.indoor('#dfeeee', '#c9d3d8') + rect(300, 40, 74, 60, '#fff', 4, `stroke="${C.grey}" stroke-width="2"`) + rect(331, 50, 12, 40, C.red) + rect(317, 64, 40, 12, C.red) + K.windowF(40, 34, 78, 74) + rect(66, 192, 130, 14, C.teal, 4) + rect(76, 206, 8, 50, C.dark) + rect(178, 206, 8, 50, C.dark) + rect(66, 184, 34, 10, '#fff', 4) + shade(228, 257, 34) + pt.svg + d.svg + poly([[212, 168], [240, 168], [247, 216], [208, 216]], '#ffffff') + line([[212, 180], [208, 216], [247, 216], [241, 180]], C.grey, 1.5) + path(`M${hx + 2} ${hy + 4} Q${hx - 4} ${hy + 40} ${hx - 26} ${hy + 44} Q${x + 14} ${y + 34} ${x} ${y}`, 'none', `stroke="${C.ink}" stroke-width="3.5" stroke-linecap="round"`) + d.arm(0) + circ(x - 5, y, 6.5, C.ink) + circ(x - 5, y, 3.2, C.grey); },
    alt: '診間裡，醫師用聽診器幫坐在診療床上的病人檢查',
    o: ["A doctor is examining a patient.", "A doctor is writing on a chart.", "A patient is lying on a bed.", "A patient is filling out a form."], a: 0,
    zh: '穿白袍的醫師把聽診器（stethoscope）貼在病人胸口，這是在 examine a patient（幫病人檢查）。lying on a bed 很容易誤選，但病人是「坐」在診療床上，不是 lying（躺著）。fill out a form 是「填表格」。' },

  { id: 'c11', lv: 3,
    draw() { const p = Q({ hip: [196, 180], k: 1.25, view: 'back', hair: 'long', hairC: '#5a3524', top: C.yellow, bottom: C.ink, legs: [[5, 0], [5, 0]] }, [236, 96], null);
      return K.indoor('#efe7d8', '#c7ab86', 226) + K.shelf(105, 236, 176, 210, 4, 'books') + K.shelf(290, 236, 176, 210, 4, 'books') + shade(196, 259, 36) + p.svg + p.arm(0); },
    alt: '圖書館裡，一位女士伸手從高處的書架拿書',
    o: ["She's returning a book at the front desk.", "She's placing books in a backpack.", "She's looking for a seat in the library.", "She's reaching for a book on a shelf."], a: 3,
    zh: '她背對我們，手往上伸到書架上的一本書，所以是 reaching for a book on a shelf。reach for 是「伸手去拿」，是 Part 1 的高頻片語。其他選項都有 book 或 library，但動作都不對。' },

  { id: 'c12', lv: 3,
    draw() { const place = (x, y, k) => at(x, y, ell(0, 0, 26, 8, '#fff', `stroke="${C.grey}" stroke-width="1.5"`) + ell(0, 0, 16, 4.6, '#eef2f6') + line([[-35, 5], [-33, -6]], '#7b8698', 2.6) + line([[34, 5], [32, -6]], '#7b8698', 2.6) + line([[39, 5], [37, -6]], '#7b8698', 2.6), k);
      const back = (x) => rect(x - 24, 92, 48, 66, C.woodD, 5) + [-12, 0, 12].map((u) => rect(x + u - 3, 100, 6, 58, '#d9b48a', 2)).join('');
      return K.indoor('#efe2d3', '#c9a67e', 190) + K.windowF(160, 16, 80, 62) + back(130) + back(270) + poly([[84, 148], [316, 148], [360, 222], [40, 222]], '#fbf7ee') + poly([[40, 222], [360, 222], [356, 250], [44, 250]], '#e9e1d0') + rect(56, 250, 9, 36, C.woodD) + rect(335, 250, 9, 36, C.woodD) + place(134, 162, 0.85) + place(266, 162, 0.85) + place(120, 206, 1.1) + place(280, 206, 1.1) + wine(170, 166) + wine(230, 166) + wine(172, 208) + wine(228, 208) + [186, 214].map((x) => rect(x - 3, 146, 6, 32, '#f7d9c4') + rect(x - 7, 177, 14, 4, C.yellow, 2) + ell(x, 140, 3, 6, C.orange)).join('') + bouquetVase(200, 186, C.red, C.pink, C.teal, 0.42); },
    alt: '餐桌上已經擺好盤子、餐具、酒杯和蠟燭，沒有人',
    o: ["Some plates have been stacked in a sink.", "Some diners are sitting at a table.", "A table has been set for a meal.", "A tablecloth is being folded."], a: 2,
    zh: '桌上的盤子、刀叉、酒杯都擺好了，但還沒有人來，所以是 A table has been set for a meal。set the table 是「擺餐具」，have been + p.p. 表示「已經弄好了」。is being folded 表示有人正在摺，可是畫面裡沒有人。' },

  { id: 'c13', lv: 3,
    draw() { const a = Q({ hip: [150, 164], k: 1.15, hair: 'short', skin: 3, hairC: '#1f1b1f', top: C.red, bottom: C.red, sleeve: 'short', legs: [[14, -30], [-6, -40]] }, [192, 72], [186, 78]), b = Q({ hip: [236, 182], k: 1.15, face: -1, hair: 'short', skin: 0, hairC: '#a8743c', top: C.blue, bottom: C.blue, sleeve: 'short', legs: [[16, 4], [-14, -10]] }, [199, 102], [208, 90]); const [x, y] = a.hands[0];
      return K.outdoor('#d79a6a', 206) + K.cloud(70, 40) + K.cloud(230, 30, 0.8) + K.tree(30, 206, 0.9) + K.tree(100, 206, 0.7) + line([[0, 270], [400, 270]], '#fff', 4) + rect(362, 60, 9, 190, C.dark) + rect(334, 78, 32, 6, C.dark) + rect(326, 40, 9, 66, '#fff', 1, `stroke="${C.dark}" stroke-width="2"`) + line([[326, 94], [290, 94]], C.red, 5) + line([[292, 96], [298, 122], [304, 97], [309, 122], [314, 97], [318, 122], [324, 96]], '#fff', 2.5) + line([[298, 122], [318, 122]], '#fff', 2) + shade(150, 254, 30) + shade(238, 254, 32) + b.svg + a.svg + circ(x + 3, y - 15, 14, C.orange, `stroke="${C.ink}" stroke-width="1.8"`) + line([[x - 11, y - 15], [x + 17, y - 15]], C.ink, 1.5) + line([[x + 3, y - 29], [x + 3, y - 1]], C.ink, 1.5); },
    alt: '籃球場上，一位球員跳起來投籃，另一位舉手防守',
    o: ["One of the players is shooting a basketball.", "One of the players is sitting on a bench.", "The players are shaking hands on the court.", "One of the players is carrying a basket."], a: 0,
    zh: '穿紅色球衣的人跳起來把球舉高投籃，所以是 shooting a basketball（投籃）。shoot 除了「射擊」，在球類運動是「投籃、射門」。basket 聽起來像 basketball，但在這句是「籃子」；court 是「球場」。' },

  { id: 'c14', lv: 3,
    draw() { const s = Q({ hip: [92, 170], k: 1.15, view: 'front', hair: 'long', hairC: '#7a3b2a', top: C.purple, bottom: C.ink, skirt: true, legs: [[6, 2], [6, 2]], arms: [[0, 0], [14, 6]] }, [120, 152, 1], null), d = Q({ hip: [204, 160], k: 1.05, view: 'front', hair: 'cap', skin: 1, top: C.green, bottom: C.dark, sleeve: 'short' }, [234, 138, 1], [174, 138, 1]), u = Q({ hip: [312, 170], k: 1.15, view: 'front', hair: 'short', skin: 2, top: C.white, bottom: C.blue, legs: [[7, 2], [7, 2]] }, [358, 130], [300, 162]);
      const drum = (x, y, w, h, c) => rect(x - w / 2, y, w, h, c, 3) + ell(x, y, w / 2, 5, '#fff', `stroke="${C.grey}" stroke-width="1.5"`);
      return rect(0, 0, 400, 300, '#4a3560') + [20, 60, 100, 140, 180, 220, 260, 300, 340, 380].map((x) => rect(x - 10, 0, 16, 210, '#573f70')).join('') + rect(0, 0, 400, 12, C.ink) + [70, 200, 330].map((x) => poly([[x - 8, 20], [x + 8, 20], [x + 52, 236], [x - 52, 236]], 'rgba(255,240,180,.16)') + rect(x - 10, 10, 20, 14, C.dark, 3) + ell(x, 24, 8, 3, '#ffe9a8')).join('') + rect(0, 210, 400, 46, '#c49363') + rect(0, 254, 400, 46, '#7c5636') + d.svg + line([[150, 236], [150, 128]], '#aab3c2', 3) + line([[258, 236], [258, 128]], '#aab3c2', 3) + ell(150, 128, 22, 4, C.yellow) + ell(258, 128, 22, 4, C.yellow) + drum(178, 160, 34, 26, C.red) + drum(230, 160, 34, 26, C.red) + circ(204, 206, 31, C.red) + circ(204, 206, 25, '#fff') + d.arm(0) + d.arm(1) + line([[d.hands[0][0], d.hands[0][1]], [d.hands[0][0] - 12, 156]], '#f1d9b0', 3.5) + line([[d.hands[1][0], d.hands[1][1]], [d.hands[1][0] + 12, 156]], '#f1d9b0', 3.5) + shade(92, 244, 30) + shade(312, 244, 30) + s.svg + line([[120, 243], [120, 128], [102, 116]], '#aab3c2', 3) + ell(120, 243, 13, 3, '#aab3c2') + ell(100, 114, 6, 5, C.ink) + s.arm(0) + u.svg + guitar(306, 160, 62, 0.85) + u.arm(0) + u.arm(1); },
    alt: '舞台上，歌手、鼓手和吉他手正在表演',
    o: ["Some instruments are being repaired.", "Some performers are leaving the stage.", "Some musicians are signing their names.", "Some musicians are performing on a stage."], a: 3,
    zh: '舞台上有歌手、鼓手和吉他手，正在演出：performing on a stage。signing（簽名）和 singing（唱歌）發音很像，要特別小心。instruments 是「樂器」，但沒有人在修理（repair）。' },

  { id: 'c15', lv: 4,
    draw() { return K.indoor('#f2ebe0', '#cdb18a', 224) + K.windowF(130, 20, 140, 96) + rect(28, 30, 60, 46, C.woodD) + rect(33, 35, 50, 36, '#d5e4d0') + rect(312, 30, 60, 46, C.woodD) + rect(317, 35, 50, 36, '#cfe3ec') + K.table(200, 272, 300, 74) + bouquetVase(104, 198, C.red, C.pink, C.teal, 1) + bouquetVase(200, 198, C.yellow, C.orange, '#6b7a96', 1.15) + bouquetVase(296, 198, C.purple, C.pink, C.blue, 1); },
    alt: '窗邊的長桌上擺著三瓶插好的花，沒有人',
    o: ["Some flowers are being planted in a garden.", "Some flowers have been arranged in vases.", "Some vases have been packed into boxes.", "Some petals are being swept off the floor."], a: 1,
    zh: '花已經插在花瓶裡，擺在桌上，所以是 have been arranged in vases。arrange 是「安排、擺放整齊」，插花就叫 flower arranging。are being planted、are being swept 表示有人正在做，但畫面裡沒有人。petal 是「花瓣」。' },

  { id: 'c16', lv: 4,
    draw() { const pan = (x, r, c) => rect(x - 3, 58, 6, 34, C.ink, 2) + circ(x, 90 + r, r, c) + circ(x, 90 + r, r - 5, 'rgba(255,255,255,.18)');
      return K.indoor('#e8efe9', '#cdb18a', 230) + [130, 160, 190].map((y) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => rect(i * 40 + 1, y - 30, 38, 28, '#f3f7f4')).join('')).join('') + rect(100, 48, 200, 7, C.dark, 3) + [120, 170, 226, 278].map((x) => path(`M${x} 52 q7 4 0 10`, 'none', `stroke="${C.dark}" stroke-width="3"`)).join('') + pan(120, 18, C.dark) + pan(170, 22, '#b5623c') + pan(226, 20, C.dark) + pan(278, 16, '#b5623c') + rect(0, 184, 130, 74, '#cfd9d3') + rect(0, 178, 132, 8, C.woodD) + rect(270, 184, 130, 74, '#cfd9d3') + rect(268, 178, 132, 8, C.woodD) + rect(20, 200, 44, 48, '#dfe7e2', 2) + rect(74, 200, 44, 48, '#dfe7e2', 2) + rect(290, 200, 44, 48, '#dfe7e2', 2) + rect(344, 200, 44, 48, '#dfe7e2', 2) + rect(132, 178, 136, 80, '#f4f6f8', 2, `stroke="${C.grey}" stroke-width="2"`) + rect(148, 206, 104, 42, C.ink, 4) + rect(154, 212, 92, 30, '#5f6c86', 3) + rect(152, 199, 96, 4, C.grey, 2) + [150, 175, 200, 225, 250].map((x) => circ(x, 190, 4, C.dark)).join('') + rect(146, 173, 40, 5, C.ink, 2) + rect(212, 173, 40, 5, C.ink, 2) + rect(214, 148, 36, 25, C.red, 4) + rect(210, 144, 44, 6, '#b8463b', 3) + circ(232, 141, 4, C.ink) + rect(206, 154, 9, 5, C.ink, 2) + rect(249, 154, 9, 5, C.ink, 2) + K.plant(40, 178, 0.8) + rect(330, 140, 12, 38, C.yellow, 3) + rect(350, 148, 14, 30, C.green, 3); },
    alt: '廚房裡，爐子上方的橫桿掛著一排平底鍋，沒有人',
    o: ["Some pans are soaking in a sink.", "An oven door has been left open.", "Some pans are hanging above a stove.", "A pot is being lifted off a burner."], a: 2,
    zh: '四個平底鍋掛在爐子上方的橫桿上，所以是 hanging above a stove。提到 pot 的那句是陷阱：爐子上確實有一個鍋子（pot），但沒有人在拿，不能用 is being lifted。soak 是「浸泡」，burner 是「爐口」。' },

  { id: 'c17', lv: 4,
    draw() { const w = Q({ hip: [200, 168], k: 1.2, view: 'front', hair: 'short', skin: 1, top: C.white, bottom: C.ink, apron: C.ink }, [252, 138], [174, 172]), a = P({ hip: [82, 206], k: 1.12, hair: 'long', hairC: '#6a3b24', top: C.pink, bottom: C.purple, legs: [[86, 4], [80, 0]], arms: [[30, 70], [24, 60]] }), b = P({ hip: [318, 206], k: 1.12, face: -1, hair: 'short', skin: 2, top: C.blue, bottom: C.dark, legs: [[86, 4], [80, 0]], arms: [[30, 70], [24, 60]] });
      const meal = (x, y) => ell(x, y, 24, 6, '#fff', `stroke="${C.grey}" stroke-width="1.5"`) + ell(x - 6, y - 5, 11, 6, '#a5532f') + circ(x + 9, y - 5, 5, C.green) + circ(x + 14, y - 3, 4, C.orange); const [x, y] = w.hands[0], [u, v] = w.hands[1];
      return K.indoor('#f1e0cf', '#b98f6b') + K.windowF(30, 30, 80, 76) + rect(300, 36, 66, 50, C.woodD) + rect(306, 42, 54, 38, '#d5e4d0') + w.svg + K.chair(82, 276, 1, C.woodD, 60) + K.chair(318, 276, -1, C.woodD, 60) + a.svg + b.svg + rect(194, 190, 12, 82, C.woodD) + rect(168, 270, 64, 6, C.woodD, 2) + ell(200, 190, 84, 12, '#fff', `stroke="${C.grey}" stroke-width="2"`) + wine(196, 190, '#f7d9a0') + wine(214, 192, '#f7d9a0') + meal(u - 17, v + 13) + meal(x + 8, y - 6) + w.arm(1) + w.arm(0); },
    alt: '餐廳裡，服務生正把餐點端給坐著的兩位客人',
    o: ["Some diners are being shown to a table.", "Some diners are being served a meal.", "Some chairs are being put away.", "Some menus are being handed out."], a: 1,
    zh: '兩位客人已經坐好，服務生正把裝著食物的盤子端上桌，所以是 being served a meal（餐點正送到他們面前）。be shown to a table 是「被帶位」，那是坐下之前的事。diner 是「用餐的客人」，不要和 dinner 搞混。' },

  { id: 'c18', lv: 4,
    draw() { const v = Q({ hip: [196, 176], k: 1.2, view: 'front', hair: 'cap', skin: 1, top: C.green, bottom: C.dark, apron: C.white, sleeve: 'short' }, [238, 134], null), u = Q({ hip: [66, 184], k: 1.2, hair: 'bun', hairC: '#b9b4b0', top: C.purple, bottom: C.ink, skirt: true, legs: [[6, 2], [-6, -4]] }, [92, 176], null);
      const crate = (x, y, c) => [[-24, -20], [-8, -22], [8, -22], [24, -20], [-16, -30], [0, -33], [16, -30]].map(([a, b]) => circ(x + a, y + b, 9, c)).join('') + rect(x - 36, y - 18, 72, 20, C.wood, 2) + rect(x - 36, y - 9, 72, 2, C.woodD);
      return rect(0, 0, 400, 300, C.sky) + K.buildings(200) + rect(0, 200, 400, 100, '#cfc6b8') + rect(112, 40, 6, 216, C.woodD) + rect(378, 40, 6, 216, C.woodD) + v.svg + rect(112, 184, 272, 74, '#c99b66') + rect(106, 178, 284, 9, C.woodD, 2) + crate(152, 178, C.red) + crate(346, 178, C.green) + rect(222, 158, 64, 20, '#e6ebf0', 3, `stroke="${C.dark}" stroke-width="2"`) + circ(254, 168, 7.5, '#fff', `stroke="${C.dark}" stroke-width="2"`) + line([[254, 168], [258, 163]], C.red, 2) + rect(250, 150, 8, 9, C.dark) + [[240, 141], [254, 140], [268, 141], [247, 130], [261, 130]].map(([a, b]) => circ(a, b, 8, C.orange)).join('') + path('M218 144 L290 144 L280 153 L228 153z', '#8d97a8') + v.arm(0) + circ(v.hands[0][0] + 7, v.hands[0][1] - 7, 8, C.orange) + awning(100, 26, 296, 30, C.red) + shade(68, 259, 30) + u.svg + path(`M${u.hands[0][0] - 15} ${u.hands[0][1] + 18} Q${u.hands[0][0]} ${u.hands[0][1] - 18} ${u.hands[0][0] + 15} ${u.hands[0][1] + 18}`, 'none', `stroke="${C.woodD}" stroke-width="3.5"`) + path(`M${u.hands[0][0] - 20} ${u.hands[0][1] + 16} h40 l-5 24 h-30z`, C.wood) + u.arm(0); },
    alt: '戶外市場的水果攤，攤販把橘子放到秤上，一位客人提著籃子等候',
    o: ["Some fruit is being weighed on a scale.", "Some fruit is being sliced on a board.", "Some crates are being loaded onto a truck.", "Some baskets are being hung from an awning."], a: 0,
    zh: '攤販把橘子放到秤上，所以是 being weighed on a scale。weigh 是「秤重」，發音和 way 一樣，gh 不發音；scale 是「秤」。crates（木箱）確實在攤位上，但沒有人在搬上貨車。awning 是「遮陽棚」。' },

  { id: 'c19', lv: 5,
    draw() { const set = (x, y, c, k) => at(x, y, ell(0, 2, 62, 8, 'rgba(40,50,70,.14)') + K.chair(-46, 0, 1, C.woodD, 34) + K.chair(46, 0, -1, C.woodD, 34) + rect(-2.5, -150, 5, 150, C.woodD) + K.roundTable(0, 0, 58, 46) + path('M-72 -118 Q-40 -156 0 -160 Q40 -156 72 -118z', c) + path('M-24 -118 Q-16 -152 0 -160 Q16 -152 24 -118z', 'rgba(255,255,255,.55)'), k);
      return K.outdoor('#d9cdb9', 206) + rect(40, 24, 320, 182, '#e6cfae') + rect(66, 84, 96, 74, '#fff') + rect(71, 89, 86, 64, C.glass) + rect(238, 84, 96, 74, '#fff') + rect(243, 89, 86, 64, C.glass) + K.door(200, 206, 116, C.green) + rect(186, 100, 28, 44, C.glass, 2) + awning(56, 50, 288, 24, C.green) + set(88, 268, C.red, 1) + set(312, 268, C.red, 1) + set(200, 288, C.red, 1); },
    alt: '咖啡店外的露天座位，陽傘都打開了，但沒有人坐',
    o: ["Some patrons are seated beneath the umbrellas.", "Some chairs have been stacked beside an entrance.", "The outdoor seating area is unoccupied.", "The umbrellas have been folded up."], a: 2,
    zh: '店外的桌椅都空著，沒有人坐，所以是 unoccupied（沒有人使用的），反義字是 occupied，飛機廁所門上也看得到。patrons 是「顧客」，畫面裡沒有人；陽傘是「打開的」，不是 folded up（收起來）。' },

  { id: 'c20', lv: 5,
    draw() { const p = Q({ hip: [148, 180], k: 1.25, hair: 'long', hairC: '#2f2a38', skin: 1, top: C.teal, bottom: C.ink, legs: [[8, 2], [-8, -4]] }, [196, 124], [192, 140]);
      const shirt = (x, c, long) => path(`M${x} 92 q0 -8 5 -8`, 'none', `stroke="${C.dark}" stroke-width="2.5"`) + line([[x - 15, 104], [x, 94], [x + 15, 104]], C.woodD, 3) + path(`M${x - 7} 99 L${x + 7} 99 L${x + 22} 110 L${x + 17} 126 L${x + 12} 121 L${x + 13} ${long ? 196 : 164} L${x - 13} ${long ? 196 : 164} L${x - 12} 121 L${x - 17} 126 L${x - 22} 110z`, c, 'stroke="rgba(40,50,70,.35)" stroke-width="1.5"');
      return K.indoor('#f4e9e4', '#d2b793', 222) + rect(26, 40, 46, 130, C.woodD, 4) + rect(31, 45, 36, 120, C.glass, 2) + shade(262, 256, 116) + shade(150, 259, 34) + rect(152, 82, 226, 6, C.dark, 3) + rect(156, 84, 6, 170, C.dark) + rect(368, 84, 6, 170, C.dark) + rect(142, 252, 34, 5, C.dark, 2) + rect(354, 252, 34, 5, C.dark, 2) + shirt(352, C.purple, true) + shirt(326, C.yellow) + shirt(300, C.blue, true) + shirt(274, C.white) + shirt(248, C.orange, true) + shirt(208, C.red, true) + p.svg + p.arm(0); },
    alt: '服飾店裡，一位客人在衣架前翻看衣服',
    o: ["A shopper is trying on a garment at a mirror.", "A shopper is draping a scarf over a mannequin.", "Some garments are being folded on a counter.", "A shopper is browsing through garments on a rack."], a: 3,
    zh: '她站在掛衣架前，伸手翻看上面的衣服，所以是 browsing through garments on a rack。browse 是「隨意逛、翻看」，garment 是「衣服」的正式說法，rack 是「掛衣架」。try on 是「試穿」；牆上雖然有鏡子，但她並沒有在試穿。' },
];
