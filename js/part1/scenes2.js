import * as K from './scene-kit.js';
const { C, person: P, rect, circ, ell, poly, line, path, at } = K;

// ── 小工具 ──
const D = 180 / Math.PI;
const ik = (dx, dy, a, b, s) => { const d = Math.min(Math.hypot(dx, dy), a + b - 0.1), t = Math.atan2(dx, dy), A = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))), u = t + s * A; return [u * D, Math.atan2(Math.sin(t) * d - a * Math.sin(u), Math.cos(t) * d - a * Math.cos(u)) * D]; };
// 讓手 h0/h1、腳 f0/f1 伸到指定的點
const R = (o, { h0, h1, f0, f1 }) => {
  const { hip: [hx, hy], k = 1, face = 1, view = 'side', lean = 0 } = o, side = view === 'side', q = lean / D;
  const n = [hx + Math.sin(q) * 46 * k * face, hy - Math.cos(q) * 46 * k], d = side ? [face, face] : [1, -1];
  const arms = (o.arms || [[8, 12], [-8, 4]]).slice(), legs = (o.legs || [[4, 0], [-4, -4]]).slice();
  [h0, h1].forEach((h, i) => { if (h) arms[i] = ik((h[0] - n[0] - (side ? 0 : d[i] * 13 * k)) * d[i], h[1] - n[1] - 6 * k, 21 * k, 20 * k, side ? -1 : 1); });
  [f0, f1].forEach((f, i) => { if (f) legs[i] = ik((f[0] - hx - (side ? 0 : d[i] * 6 * k)) * d[i], f[1] - hy, 31 * k, 29 * k, 1); });
  return P({ ...o, arms, legs });
};
const WALK = [[24, 10], [-20, -30]];
const rot = (x, y, a, s) => `<g transform="translate(${x} ${y}) rotate(${a})">${s}</g>`;
const flower = (x, y, h, c) => line([[x, y], [x, y - h]], C.green, 3) + ell(x + 5, y - h * 0.45, 5, 2.5, C.green) + [0, 72, 144, 216, 288].map((a) => circ(x + Math.sin(a / D) * 5.5, y - h - Math.cos(a / D) * 5.5, 4.2, c)).join('') + circ(x, y - h, 3.4, C.yellow);
const waves = (ps, c = '#b9def0') => ps.map(([x, y]) => path(`M${x} ${y} q8 -5 16 0 t16 0`, 'none', `stroke="${c}" stroke-width="2.5" stroke-linecap="round"`)).join('');
const plane = (x, y, k = 1) => at(x, y, path('M-72 -6 l-14 -30 l14 0 l20 24 l100 0 q28 2 34 14 q-6 10 -30 10 l-104 0 q-18 -2 -20 -18z', '#fff', `stroke="${C.grey}" stroke-width="2"`) + [-38, -24, -10, 4, 18, 32].map((u) => circ(u, -3, 3, C.blue)).join('') + poly([[-8, 5], [22, 5], [-22, 34], [-34, 34]], '#b4bdcb') + path('M58 -8 l12 0 l6 6 l-18 0z', C.blue), k);
const dog = (x, y, k = 1, c = '#c98f4e') => at(x, y, line([[-18, -26], [-30, -40]], c, 5) + line([[-13, -20], [-19, -2]], c, 6) + line([[12, -20], [20, -2]], c, 6) + line([[-10, -20], [-6, -2]], c, 6) + line([[9, -20], [5, -2]], c, 6) + ell(0, -24, 21, 10, c) + line([[15, -27], [23, -38]], c, 11) + circ(25, -42, 9, c) + ell(34, -39, 7, 4.5, c) + circ(40, -41, 2.4, C.ink) + circ(28, -44, 1.6, C.ink) + ell(19, -42, 4, 8, '#8f623c') + line([[13, -34], [22, -29]], C.red, 3.5), k);
const frontCar = (x, y, c, k = 1) => at(x, y, rect(-30, -12, 11, 12, C.ink, 2) + rect(19, -12, 11, 12, C.ink, 2) + poly([[-27, -32], [-19, -54], [19, -54], [27, -32]], c) + poly([[-21, -33], [-16, -50], [16, -50], [21, -33]], C.glass) + rect(-34, -34, 68, 27, c, 6) + circ(-25, -22, 5, '#fff3b8') + circ(25, -22, 5, '#fff3b8') + rect(-14, -25, 28, 8, C.ink, 2), k);
const sidewalk = (y = 205, r = 268) => rect(0, 0, 400, 300, C.sky) + K.buildings(y) + rect(0, y, 400, r - y, '#d3d6dc') + rect(0, r - 4, 400, 5, '#b3b8c3') + rect(0, r, 400, 300 - r, C.road) + [20, 150, 280].map((x) => rect(x, r + 15, 70, 4, '#f4f4f0')).join('');
const beach = () => rect(0, 0, 400, 300, C.sky) + circ(340, 45, 20, '#ffe08a') + rect(0, 135, 400, 60, C.water) + path('M0 188 q50 -10 100 0 t100 0 t100 0 t100 0 V300 H0z', '#fff') + path('M0 194 q50 -10 100 0 t100 0 t100 0 t100 0 V300 H0z', '#f1dcae') + waves([[40, 155], [150, 165], [240, 152], [320, 170]], '#d3ecf7');
const lounger = (x, y, c = C.blue) => line([[x - 34, y - 14], [x - 34, y]], C.woodD, 4) + line([[x + 30, y - 14], [x + 30, y]], C.woodD, 4) + line([[x - 66, y - 46], [x - 34, y - 16], [x + 38, y - 16]], '#fff', 9) + line([[x - 64, y - 45], [x - 34, y - 18], [x + 36, y - 18]], c, 5);
const bag = (x, y, c, k = 1, a = 0) => rot(x, y, a, K.suitcase(0, 0, c, k));
const tower = (x, y, k = 1) => at(x, y, poly([[-46, 0], [-30, 0], [-13, -70], [13, -70], [30, 0], [46, 0], [18, -90], [6, -178], [-6, -178], [-18, -90]], '#8c7a6b') + rect(-34, -46, 68, 8, '#75645a') + rect(-20, -98, 40, 7, '#75645a') + line([[-13, -70], [14, -92]], '#75645a', 3) + line([[13, -70], [-14, -92]], '#75645a', 3) + line([[-11, -105], [7, -135], [-6, -160]], '#75645a', 2.5) + line([[11, -105], [-7, -135], [6, -160]], '#75645a', 2.5) + path('M-28 -4 Q0 -70 28 -4', 'none', 'stroke="#75645a" stroke-width="4"') + rect(-1.5, -200, 3, 24, '#75645a'), k);
const leaf = (x, y, i) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.2" fill="${['#d9792f', '#efb23f', '#c4502f', '#b9812f'][i % 4]}" transform="rotate(${(i * 47) % 180} ${x} ${y})"/>`;

export default [
  // ───────── lv1 ─────────
  { id: 'b1', lv: 1,
    draw() { const k = 1.3, x = 205, y = 268; const p = R({ hip: [x - 13 * k, y - 53 * k], k, lean: 22, hair: 'helmet', top: C.orange }, { h0: [x + 22 * k, y - 54 * k], h1: [x + 24 * k, y - 54 * k], f0: [x + 1 * k, y - 11 * k], f1: [x + 2 * k, y - 25 * k] });
      return K.outdoor(C.grass, 185) + K.cloud(90, 45) + K.cloud(290, 60, 0.8) + K.tree(50, 215, 1.1) + K.tree(345, 210, 1) + rect(0, 245, 400, 40, '#e3d3b2') + K.shade(x, y, 60) + K.bicycle(x, y, C.teal, k) + p.svg + line([[x + 17 * k, y - 50 * k], [x + 32 * k, y - 58 * k]], C.dark, 5) + circ(p.hands[0][0], p.hands[0][1], 6, K.SKIN[0]); },
    alt: '一位戴安全帽的人在公園的小路上騎腳踏車',
    o: ["He's reading a book on a bench.", "He's riding a bicycle on a path.", "He's fixing a bicycle by a tree.", "He's walking in the park."], a: 1,
    zh: '他坐在車上、腳踩踏板，正在騎車，所以是 riding a bicycle。reading 和 riding 聽起來很像，要聽清楚母音；fixing（修理）的東西對了、動作不對。ride 可以接 bicycle、bus、horse，都是「騎、搭乘」。' },
  { id: 'b2', lv: 1,
    draw() { const k = 1.25, p = R({ hip: [125, 192], k, lean: 6, hair: 'ponytail', skirt: true, bottom: C.blue, top: C.yellow, legs: [[8, 2], [-6, -4]] }, { h0: [172, 168], h1: [166, 172] }); const [hx, hy] = p.hands[0];
      const can = rot(hx, hy, 18, path('M-13 12 Q-8 -8 12 10', 'none', `stroke="${C.dark}" stroke-width="4"`) + rect(-16, 8, 32, 26, C.teal, 4) + line([[14, 28], [38, 8]], C.teal, 6) + poly([[33, 2], [44, 12], [40, 16], [30, 6]], C.dark));
      const drops = [[214, 196], [221, 200], [217, 210], [226, 213], [222, 224], [231, 226]].map(([x, y]) => ell(x, y, 2.4, 4.2, '#4f9fd0')).join('');
      return K.outdoor(C.grass, 190) + K.cloud(300, 45) + Array.from({ length: 14 }, (_, i) => rect(i * 30 + 2, 150, 20, 56, '#fff', 3)).join('') + rect(0, 165, 400, 6, '#fff') + rect(0, 188, 400, 6, '#fff') + ell(290, 268, 100, 13, '#8f623c') + [[208, 30, C.red], [232, 24, C.pink], [255, 34, C.purple], [278, 26, C.red], [302, 34, C.pink], [326, 27, C.orange], [350, 33, C.purple], [370, 25, C.red]].map(([x, h, c]) => flower(x, 266, h, c)).join('') + K.shade(125, 269, 30) + p.svg + can + drops; },
    alt: '一位女士拿著澆水壺在花園裡澆花',
    o: ["She's cutting flowers in a garden.", "She's drinking a glass of water.", "She's painting the garden fence.", "She's watering flowers in a garden."], a: 3,
    zh: '她拿著澆水壺，水灑在花上，所以是 watering flowers。cutting（剪）的東西對了、動作不對；drinking a glass of water 是用 water 這個字來混淆。water 當動詞就是「澆水」。' },
  { id: 'b3', lv: 1,
    draw() { const k = 1.2, p = R({ hip: [140, 200], k, legs: WALK, hair: 'short', skin: 1, sleeve: 'short', top: C.green, bottom: '#c9a368' }, { h0: [176, 182] });
      return beach() + K.boat(80, 158, C.red, 0.4) + K.shade(140, 270, 34) + K.shade(258, 272, 30) + path(`M${p.hands[0][0]} ${p.hands[0][1]} Q225 222 277 229`, 'none', `stroke="${C.red}" stroke-width="2.5"`) + dog(258, 272, 1.15) + p.svg; },
    alt: '一位男士牽著狗在海邊散步',
    o: ["He's walking a dog on the beach.", "He's washing a dog with a hose.", "He's swimming in the sea.", "He's feeding birds on the beach."], a: 0,
    zh: '他手上牽著狗繩，在沙灘上往前走，所以是 walking a dog（遛狗）。washing 和 walking 開頭很像，但沒有人在幫狗洗澡；海在後面，他也沒有在游泳。walk 後面直接接 a dog 就是「遛狗」。' },
  // ───────── lv2 ─────────
  { id: 'b4', lv: 2,
    draw() { const a = P({ hip: [165, 184], k: 1.1, hair: 'long', hairC: '#6b4326', top: C.pink, skirt: true, bottom: C.dark, arms: [[12, 60], [-6, 10]] }), b = P({ hip: [222, 184], k: 1.1, hair: 'short', top: C.blue, skin: 1, arms: [[8, 14], [-8, 6]] }), c = P({ hip: [90, 184], k: 1.1, hair: 'bun', hairC: '#b9b4ae', top: C.purple, glasses: true, arms: [[10, 16], [-8, 4]] });
      const stop = rect(300, 92, 6, 160, C.dark) + rect(290, 248, 26, 6, C.dark) + rect(278, 62, 50, 42, C.blue, 6) + rect(287, 71, 32, 20, '#fff', 3) + [290, 300, 310].map((x) => rect(x, 74, 7, 7, C.blue)).join('') + circ(294, 92, 3.5, '#fff') + circ(312, 92, 3.5, '#fff') + rect(290, 125, 26, 34, '#fff', 2, `stroke="${C.dark}" stroke-width="2"`) + [131, 137, 143, 149].map((y) => rect(294, y, 18, 2, C.grey)).join('');
      return sidewalk(200, 262) + stop + [90, 165, 222].map((x) => K.shade(x, 253, 24)).join('') + bag(63, 253, C.green, 0.85) + c.svg + a.svg + b.svg; },
    alt: '三個人在公車站牌旁邊排隊等車',
    o: ["They're getting off a bus.", "They're running down the street.", "They're waiting at a bus stop.", "They're sitting on a bench."], a: 2,
    zh: '三個人站在公車站牌旁邊排隊，所以是 waiting at a bus stop。畫面上沒有公車，所以 getting off a bus（下公車）不對；他們都站著，沒有人坐下或跑步。「在公車站」用介系詞 at。' },
  { id: 'b5', lv: 2,
    draw() { const k = 1.2, p = R({ hip: [225, 198], k, legs: WALK, hair: 'long', top: C.red, bottom: C.ink }, { h0: [193, 190], h1: [240, 186] });
      return K.indoor('#e9eef4', '#cfd6df', 205) + rect(20, 35, 360, 130, '#fff', 3) + rect(26, 41, 348, 118, C.sky) + rect(26, 138, 348, 21, '#aab2bf') + plane(270, 118, 0.95) + rect(138, 35, 6, 130, '#fff') + rect(256, 35, 6, 130, '#fff') + K.shade(215, 269, 60) + bag(p.hands[0][0] - 40, 268, C.blue, 1.5, 28) + p.svg; },
    alt: '一位女士在機場拖著行李箱往前走，窗外有飛機',
    o: ["She's packing clothes into a suitcase.", "She's getting on an airplane.", "She's pushing a cart of luggage.", "She's pulling a suitcase behind her."], a: 3,
    zh: '行李箱在她後面，她用手拉著走，所以是 pulling a suitcase。packing（打包）的東西對了、動作不對；飛機在窗外，她還沒登機；pushing 是「推」，和 pulling「拉」相反，常常一起考。' },
  { id: 'b6', lv: 2,
    draw() { const k = 1.2, p = R({ hip: [105, 192], k, hair: 'cap', top: C.teal, bottom: '#c9a368', skin: 0, legs: [[8, 4], [-8, -6]] }, { h0: [134, 124], h1: [140, 126] }); const [x, y] = p.head;
      return K.outdoor(C.grass, 215) + K.cloud(200, 45) + K.cloud(350, 80, 0.8) + tower(290, 235, 1.05) + K.tree(210, 232, 0.55) + K.tree(372, 232, 0.6) + rect(0, 245, 400, 55, '#ddd3c2') + K.shade(105, 268, 30) + rect(82, 142, 20, 32, C.orange, 6) + p.svg + rect(x + 15, y - 9, 20, 16, C.ink, 3) + rect(x + 34, y - 6, 8, 10, C.dark, 2) + rect(x + 19, y - 13, 8, 5, C.ink) + circ(p.hands[0][0], p.hands[0][1], 6, K.SKIN[0]); },
    alt: '一位戴帽子的遊客拿相機拍高塔',
    o: ["He's taking a picture of a tower.", "He's hanging up a picture.", "He's climbing up a tower.", "He's putting on a hat."], a: 0,
    zh: '他把相機舉到眼前，對著高塔拍照，所以是 taking a picture。hanging up a picture 是「把畫掛起來」，用同一個字 picture 混淆；帽子已經戴在頭上了，正在戴的動作才說 putting on。' },
  { id: 'b7', lv: 2,
    draw() { const k = 1.15, p = R({ hip: [105, 200], k, legs: WALK, lean: 10, hair: 'cap', top: C.red, bottom: C.ink }, { h0: [153, 168], h1: [153, 160] });
      const X = 215, gold = '#d9a83a', cart = rect(X - 60, 246, 124, 8, gold, 3) + circ(X - 46, 262, 8, C.ink) + circ(X + 50, 262, 8, C.ink) + path(`M${X - 58} 248 V130 Q${X - 58} 96 ${X} 96 Q${X + 62} 96 ${X + 62} 130 V248`, 'none', `stroke="${gold}" stroke-width="6"`) + bag(X - 32, 246, C.blue, 1.15) + bag(X + 6, 246, C.green, 1.3) + rect(X + 26, 218, 34, 28, C.woodD, 3) + path(`M${X + 36} 218 v-7 h14 v7`, 'none', `stroke="${C.ink}" stroke-width="3"`);
      const keys = rect(290, 60, 96, 66, C.woodD, 2) + [0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => rect(295 + c * 22.5, 65 + r * 20, 19, 16, '#e7d6bd') + (((r + c) % 3) ? circ(304 + c * 22.5, 71 + r * 20, 2.5, gold) + rect(303 + c * 22.5, 72 + r * 20, 2, 7, gold) : '')).join('')).join('');
      return K.indoor('#f0e6d6', '#c98f7c', 215) + keys + K.counter(345, 222, 120, 66) + path('M352 151 a10 9 0 0 1 20 0z', gold) + rect(350, 150, 24, 3, C.dark) + K.windowF(40, 45, 90, 80) + K.shade(105, 270, 30) + K.shade(X, 270, 70) + cart + p.svg; },
    alt: '一位旅館員工在大廳推行李推車，後面是櫃檯',
    o: ["A worker is opening a suitcase.", "A worker is pushing a luggage cart.", "A worker is standing behind the counter.", "A worker is carrying a bag upstairs."], a: 1,
    zh: '員工兩手推著放滿行李的推車，所以是 pushing a luggage cart。行李都放在推車上，沒有被打開；櫃檯後面也沒有人。luggage 是不可數名詞，不加 s，單件要說 a piece of luggage。' },
  { id: 'b8', lv: 2,
    draw() { const z = []; for (let x = -10; x < 400; x += 44) { const f = (u, y) => 200 + (u - 200) * (y - 90) / 165; z.push(poly([[f(x, 236), 236], [f(x + 24, 236), 236], [f(x + 24, 280), 280], [f(x, 280), 280]], '#fff')); }
      const a = P({ hip: [95, 204], legs: WALK, arms: [[-22, -10], [24, 40]], hair: 'bun', skirt: false, top: C.pink, bottom: C.ink }), b = P({ hip: [205, 206], legs: WALK, arms: [[24, 40], [-22, -10]], hair: 'short', skin: 2, top: C.white, bottom: C.dark }), c = P({ hip: [310, 204], face: -1, legs: WALK, arms: [[-22, -10], [24, 40]], hair: 'cap', top: C.green, bottom: C.blue });
      return rect(0, 0, 400, 300, C.sky) + K.cloud(200, 40, 0.8) + rect(0, 30, 120, 175, '#c9b7a4') + rect(280, 20, 120, 185, '#a9b8c9') + [0, 1, 2, 3].map((r) => [10, 46, 82, 292, 328, 364].map((x) => rect(x, 40 + r * 38, 22, 24, C.glass)).join('')).join('') + rect(0, 200, 400, 100, '#d3d6dc') + poly([[165, 125], [235, 125], [400, 262], [400, 300], [0, 300], [0, 262]], C.road) + rect(197, 135, 5, 14, '#f4f4f0') + rect(196, 160, 7, 20, '#f4f4f0') + frontCar(152, 226, C.blue, 0.9) + frontCar(252, 226, C.red, 0.9) + z.join('') + [[95, 263], [205, 265], [310, 263]].map(([x, y]) => K.shade(x, y, 24)).join('') + a.svg + b.svg + c.svg; },
    alt: '三個行人正在走斑馬線過馬路，車子停在後面',
    o: ["Some people are getting into a car.", "Some people are waiting in line.", "Some people are crossing the street.", "Some people are cleaning the road."], a: 2,
    zh: '幾個人走在斑馬線上過馬路，所以是 crossing the street。車子停在後面，但沒有人要上車（getting into a car）；他們在走路，不是排隊（waiting in line）。斑馬線叫 crosswalk。' },
  // ───────── lv3 ─────────
  { id: 'b9', lv: 3,
    draw() { const a = P({ hip: [200, 164], k: 0.98, view: 'back', hair: 'short', top: C.green, bottom: C.ink, arms: [[8, 4], [10, 6]] }), b = R({ hip: [285, 200], k: 1.1, face: -1, legs: WALK, hair: 'long', top: C.orange, bottom: C.dark }, { h0: [318, 186] }), c = P({ hip: [372, 200], k: 1.1, face: -1, legs: [[10, 4], [-10, -12]], hair: 'short', skin: 2, top: C.purple, bottom: C.ink });
      const win = (x) => rect(x, 88, 70, 58, C.glass, 5) + rect(x + 4, 92, 24, 50, 'rgba(255,255,255,.35)', 3);
      return rect(0, 0, 400, 300, '#c3ccd8') + rect(0, 0, 400, 26, C.dark) + [60, 340].map((x) => rect(x - 4, 26, 8, 30, C.dark)).join('') + rect(-10, 56, 420, 174, '#eef1f5', 12) + rect(0, 168, 400, 14, C.red) + win(16) + win(300) + rect(116, 76, 168, 152, '#b7c0cd', 3) + rect(156, 80, 88, 146, '#fff0c9') + rect(225, 80, 4, 146, C.yellow) + rect(120, 80, 36, 146, '#dfe4eb') + rect(127, 90, 22, 60, C.glass, 3) + rect(244, 80, 36, 146, '#dfe4eb') + rect(251, 90, 22, 60, C.glass, 3) + rect(0, 226, 400, 74, '#d8d3c8') + rect(0, 238, 400, 6, C.yellow) + a.svg + K.shade(285, 267, 26) + K.shade(372, 267, 26) + c.svg + bag(330, 266, C.blue, 1.05, -8) + line([b.hands[0], [324, 214]], C.dark, 3.5) + b.svg; },
    alt: '月臺上的乘客正走進車門打開的火車',
    o: ["The train doors are closed.", "Some passengers are boarding a train.", "Some passengers are sitting on the platform.", "Some workers are washing a train."], a: 1,
    zh: '車門開著，最前面的乘客正要走進車廂，後面的人跟著往車門走，所以是 boarding a train（上車）。車門是打開的，所以第一句不對；月臺上的人都站著或走著，沒有人坐著。board 當動詞是「上車、登機」。' },
  { id: 'b10', lv: 3,
    draw() { return rect(0, 0, 400, 300, C.sky) + K.cloud(110, 40) + K.cloud(310, 55, 0.8) + rect(0, 105, 400, 20, '#9cc48a') + [30, 90, 150, 215, 270, 335, 385].map((x, i) => circ(x, 104, 15 + (i * 5) % 9, C.green)).join('') + rect(0, 122, 400, 88, C.water) + waves([[30, 145], [130, 160], [230, 142], [330, 165], [80, 180], [280, 185]]) + rect(0, 205, 400, 95, '#d9d2c4') + rect(0, 205, 400, 5, '#bdb5a5')
        + rect(0, 150, 400, 7, C.dark, 3) + rect(0, 182, 400, 4, C.dark) + Array.from({ length: 9 }, (_, i) => rect(i * 48 + 5, 150, 6, 82, C.dark)).join('') + [[78, C.red], [200, C.teal], [322, C.orange]].map(([x, c]) => K.shade(x, 252, 55) + K.bicycle(x, 252, c, 1.25)).join(''); },
    alt: '三輛腳踏車停在河邊的欄杆旁，沒有人',
    o: ["Some bicycles are being repaired.", "Some cyclists are riding along the river.", "A bicycle is lying on the ground.", "Some bicycles are parked along a railing."], a: 3,
    zh: '三輛腳踏車沿著欄杆停好，所以是 parked along a railing。畫面裡沒有人，所以 are being repaired（正在被修理）和 cyclists are riding 都不可能。看到沒有人的圖，聽到 being + 過去分詞要特別小心。railing 是「欄杆」。' },
  { id: 'b11', lv: 3,
    draw() { const a = R({ hip: [158, 200], k: 1.05, lean: 8, hair: 'short', top: C.red, legs: [[80, 20], [80, 20]] }, { h0: [203, 172], h1: [199, 170] }), b = P({ hip: [252, 200], k: 1.05, face: -1, hair: 'long', hairC: '#7a4a28', top: C.yellow, arms: [[30, 70], [25, 60]], legs: [[80, 20], [80, 20]] });
      return rect(0, 0, 400, 300, C.sky) + K.cloud(70, 40) + K.cloud(320, 50, 0.9) + path('M0 150 Q70 85 150 140 Q230 75 310 135 Q360 105 400 130 V170 H0z', '#9cc48a') + [20, 60, 330, 372].map((x) => K.tree(x, 168, 0.5)).join('') + rect(0, 160, 400, 140, C.water) + waves([[20, 190], [330, 195], [40, 270], [290, 275], [180, 285], [350, 240]]) + a.svg + b.svg + ell(202, 242, 92, 7, '#5fa3c6') + K.boat(202, 234, C.wood, 1.75) + line([[207, 168], [122, 250]], C.woodD, 5) + rot(116, 256, 45, ell(0, 0, 6, 15, C.woodD)) + waves([[96, 268], [250, 246]], '#fff') + circ(a.hands[0][0], a.hands[0][1], 5.5, K.SKIN[0]); },
    alt: '兩個人坐在湖上的小船裡，其中一人在划船',
    o: ["One of the people is rowing a boat.", "They're stepping out of a boat.", "They're swimming across the lake.", "A boat is being tied to a dock."], a: 0,
    zh: '兩個人坐在船上，其中一個人拿著槳在划，所以是 rowing a boat。他們都坐著，沒有要下船（stepping out）；旁邊也沒有碼頭可以綁船。row 當動詞是「划船」，當名詞是「一排」。' },
  { id: 'b12', lv: 3,
    draw() { const X = 232, Y = 262, k = 1.2, c = C.blue; const p = R({ hip: [82, 190], k: 1.18, lean: 14, hair: 'short', top: C.green, bottom: C.dark, skin: 1 }, { h0: [130, 190], h1: [132, 172], f0: [94, 262], f1: [70, 261] });
      const car = at(X, Y, poly([[-64, -48], [-58, -98], [48, -98], [84, -52]], c) + rect(-72, -54, 202, 42, c, 8) + poly([[-74, -34], [-66, -94], [-8, -94], [-8, -34]], '#3a4357') + rect(-74, -36, 68, 6, '#7d889b') + poly([[2, -56], [2, -90], [44, -90], [70, -56]], C.glass) + rect(32, -92, 4, 40, c) + rect(-76, -30, 12, 9, C.grey, 2) + rect(118, -44, 12, 9, '#fff3b8', 2) + line([[-60, -97], [-76, -143]], c, 8) + line([[-64, -103], [-74, -134]], C.glass, 3) + circ(-36, -12, 15, C.ink) + circ(88, -12, 15, C.ink) + circ(-36, -12, 6, C.grey) + circ(88, -12, 6, C.grey), k) + bag(X - 27, Y - 43, C.yellow, 0.95);
      const held = rect(122, 172, 56, 34, C.red, 5) + [134, 148, 162].map((x) => rect(x, 176, 2.5, 26, 'rgba(0,0,0,.15)')).join('') + rect(112, 184, 12, 3, C.dark) + rect(112, 193, 12, 3, C.dark);
      return sidewalk(195, 292) + K.shade(82, 264, 32) + K.shade(255, 264, 110) + car + held + p.svg; },
    alt: '一位男士把行李箱放進車子後車廂',
    o: ["A man is getting into the driver's seat.", "A man is washing the back of a car.", "A man is loading luggage into a vehicle.", "A man is wheeling a suitcase down the street."], a: 2,
    zh: '後車廂開著，男士抱著行李箱往裡面放，所以是 loading luggage into a vehicle。他站在車子後面，不是要上駕駛座；行李箱是用搬的，不是拖著走（wheeling）。TOEIC 常用 vehicle 代替 car。' },
  { id: 'b13', lv: 3,
    draw() { const a = R({ hip: [150, 190], k: 1.2, view: 'front', hair: 'short', top: C.orange, bottom: C.dark }, { h0: [192, 184], h1: [108, 184] }), b = R({ hip: [236, 190], k: 1.2, face: -1, lean: 10, hair: 'long', hairC: '#6b4326', top: C.purple, bottom: C.blue }, { h0: [183, 162] });
      const map = poly([[106, 146], [128, 140], [150, 146], [172, 140], [194, 146], [194, 196], [172, 190], [150, 196], [128, 190], [106, 196]], '#fdf6e0', `stroke="${C.dark}" stroke-width="1.5"`) + poly([[110, 150], [127, 145], [127, 165], [110, 170]], '#a9cf8f') + poly([[173, 165], [190, 170], [190, 190], [173, 185]], '#a9cf8f') + line([[108, 184], [130, 172], [150, 178], [170, 156], [192, 160]], C.water, 5) + line([[128, 142], [128, 189]], C.grey, 1.2) + line([[150, 147], [150, 195]], C.grey, 1.2) + line([[172, 142], [172, 189]], C.grey, 1.2) + line([[134, 188], [142, 160], [165, 150], [186, 152]], C.red, 2.5);
      return K.outdoor(C.grass, 210) + K.cloud(90, 45) + tower(335, 225, 0.75) + K.tree(35, 230, 0.9) + rect(0, 240, 400, 60, '#ddd3c2') + K.shade(150, 266, 30) + K.shade(236, 266, 30) + rect(249, 138, 20, 36, C.red, 6) + a.svg + map + a.hands.map(([x, y]) => circ(x, y, 6, K.SKIN[0])).join('') + b.svg; },
    alt: '兩位遊客一起看一張攤開的地圖',
    o: ["They're looking at a map together.", "They're folding up a newspaper.", "They're climbing up some stairs.", "They're putting on their backpacks."], a: 0,
    zh: '一個人攤開地圖，另一個人指著上面，所以是 looking at a map together。地圖是攤開的，沒有在折（folding）；那位女士的背包已經背在背上，沒有人正在背（putting on）。「正在背」和「背著」（wearing）是常考的陷阱。' },
  { id: 'b14', lv: 3,
    draw() { const a = R({ hip: [200, 180], k: 1.15, view: 'front', hair: 'cap', top: C.white, bottom: C.ink, skin: 1 }, { h0: [246, 148], h1: [186, 172] });
      const guitar = rot(188, 174, -28, circ(-10, 0, 21, '#c98343') + circ(16, 0, 16, '#c98343') + circ(8, 0, 7, '#6b4326') + rect(20, -4, 62, 8, '#6b4326') + rect(80, -6, 15, 12, C.ink, 2) + rect(-20, -6, 4, 12, '#6b4326') + line([[-18, 0], [82, 0]], '#eee', 1));
      const l1 = P({ hip: [48, 194], k: 1.08, hair: 'long', top: C.pink, bottom: C.dark, arms: [[30, 100], [35, 95]] }), l2 = P({ hip: [98, 192], k: 1.08, hair: 'short', top: C.blue, bottom: '#c9a368', skin: 2 }), r1 = P({ hip: [308, 192], k: 1.08, face: -1, hair: 'bun', skirt: true, bottom: C.purple, top: C.yellow, arms: [[30, 100], [35, 95]] }), r2 = P({ hip: [360, 194], k: 1.08, face: -1, hair: 'short', hairC: '#b9b4ae', top: C.green, bottom: C.dark });
      return rect(0, 0, 400, 300, C.sky) + K.buildings(205) + rect(0, 205, 400, 95, '#ddd3c2') + K.tree(25, 215, 0.8) + [[200, 253], [48, 261], [98, 259], [308, 259], [360, 261]].map(([x, y]) => K.shade(x, y, 26)).join('') + l1.svg + l2.svg + r2.svg + r1.svg + a.svg + guitar + a.hands.map(([x, y]) => circ(x, y, 5.8, K.SKIN[1])).join('') + ell(168, 279, 31, 14, C.ink) + ell(200, 279, 23, 11, C.ink) + rect(212, 272, 62, 14, C.ink, 5) + ell(168, 279, 27, 10.5, '#a4473f') + ell(200, 279, 19, 7.5, '#a4473f') + rect(210, 275, 60, 8, '#a4473f', 3) + [[156, 277], [170, 282], [182, 276], [199, 280]].map(([x, y]) => ell(x, y, 5, 3, C.yellow)).join(''); },
    alt: '街頭音樂家在戶外彈吉他，旁邊有人在聽',
    o: ["A man is putting a guitar into its case.", "Some people are dancing on a stage.", "Some instruments are displayed in a shop window.", "A musician is performing for some people outdoors."], a: 3,
    zh: '音樂家在街上彈吉他，旁邊幾個人在聽，所以是 performing … outdoors。吉他盒打開放在地上，但吉他在他手上，沒有要收進去；聽的人都站著，沒有在跳舞。TOEIC 常把 guitar 說成比較大範圍的 instrument（樂器）。' },
  // ───────── lv4 ─────────
  { id: 'b15', lv: 4,
    draw() { const posts = [40, 150, 260, 370], bs = [[95, C.red], [205, C.blue], [315, C.green]];
      return rect(0, 0, 400, 300, C.sky) + circ(60, 45, 18, '#ffe08a') + K.cloud(290, 45) + path('M0 130 Q100 90 200 122 T400 112 V145 H0z', '#9cc48a') + rect(0, 135, 400, 165, C.water) + waves([[30, 155], [220, 150], [330, 160]]) + posts.map((x) => rect(x - 6, 185, 12, 50, '#6f4a2d')).join('') + rect(0, 172, 400, 16, C.wood) + Array.from({ length: 20 }, (_, i) => rect(i * 21, 172, 1.5, 16, C.woodD)).join('') + rect(0, 186, 400, 5, C.woodD) + posts.map((x) => rect(x - 7, 146, 14, 34, '#8f623c', 3) + rect(x - 7, 158, 14, 5, '#f0e2c0')).join('')
        + bs.map(([x, c]) => ell(x, 254, 40, 5, '#5fa3c6') + K.boat(x, 249, c, 0.88) + rect(x - 14, 229, 28, 5, C.woodD) + path(`M${x - 41} 233 Q${x - 60} 208 ${x - 55} 161`, 'none', 'stroke="#f0e2c0" stroke-width="3"') + path(`M${x + 41} 233 Q${x + 60} 208 ${x + 55} 161`, 'none', 'stroke="#f0e2c0" stroke-width="3"')).join('') + waves([[60, 280], [180, 286], [300, 278]]); },
    alt: '三艘小船用繩子綁在碼頭邊，沒有人',
    o: ["Some boats are sailing out to sea.", "Some boats have been tied up alongside a pier.", "Some passengers are getting off a boat.", "Some boats have been pulled up onto the beach."], a: 1,
    zh: '小船用繩子綁在碼頭的木樁上，所以是 have been tied up alongside a pier。have been + 過去分詞說的是「已經弄好的結果」，不需要有人在場；船在水上，不是被拉到沙灘上。alongside 是「在…旁邊」，pier 是「碼頭」。' },
  { id: 'b16', lv: 4,
    draw() { return beach() + K.boat(200, 158, '#fff', 0.35) + [[95, 255, C.red, C.blue], [215, 250, C.yellow, C.teal], [335, 255, C.blue, C.orange]].map(([x, y, c, d]) => K.shade(x, y + 4, 52) + K.umbrella(x + 10, y, c, 1.5) + lounger(x + 5, y + 2, d)).join('') + circ(150, 282, 9, C.red) + path('M142 279 q8 -6 16 0', 'none', 'stroke="#fff" stroke-width="3"'); },
    alt: '沙灘上撐開三把陽傘，下面的躺椅沒有人坐',
    o: ["Some beach chairs have been folded up.", "Some people are lying in the sun.", "Umbrellas have been set up on the beach.", "Umbrellas are being taken down by a worker."], a: 2,
    zh: '三把陽傘已經撐好立在沙灘上，所以是 have been set up（已經架設好）。are being taken down 要有人正在收傘才對，圖裡沒有人；躺椅是攤開的，沒有折起來。set up（架起來）和 take down（拆下來）是一組反義詞。' },
  { id: 'b17', lv: 4,
    draw() { const p = R({ hip: [120, 192], k: 1.2, lean: 10, hair: 'cap', top: C.blue, bottom: C.dark, skin: 1, legs: [[14, 4], [-14, -12]] }, { h0: [165, 178], h1: [152, 158] }); const [a, b] = p.hands, dx = a[0] - b[0], dy = a[1] - b[1], t = (252 - a[1]) / dy, ex = a[0] + dx * t;
      const heap = []; for (let i = 0; i < 110; i++) { const u = ((i * 37) % 100) / 100, x = 245 + u * 110, h = 46 * Math.sin(u * Math.PI); heap.push(leaf(+x.toFixed(1), +(268 - h * (((i * 61) % 100) / 100)).toFixed(1), i)); }
      return K.outdoor('#c2c98a', 195) + K.cloud(200, 45) + K.tree(45, 220, 1.15, '#d9792f') + K.tree(340, 212, 1.2, '#e0a03a') + K.tree(200, 200, 0.6, '#c4602f') + [[20, 250], [60, 262], [80, 240], [180, 280], [200, 268], [40, 285], [110, 284], [370, 285], [225, 235], [385, 240]].map(([x, y], i) => leaf(x, y, i)).join('') + K.shade(120, 268, 30) + ell(300, 266, 60, 7, 'rgba(90,70,30,.25)') + ell(300, 256, 50, 14, '#c9772f') + heap.join('') + line([[b[0] - dx * 0.25, b[1] - dy * 0.25], [ex, 252]], C.wood, 5) + [-14, -7, 0, 7, 14].map((d) => line([[ex, 250], [ex + 6 + d, 268]], C.dark, 2.5)).join('') + line([[ex - 5, 260], [ex + 17, 260]], C.dark, 2.5) + p.svg; },
    alt: '一位工人用耙子把落葉耙成一堆',
    o: ["Some leaves are being raked into a pile.", "Some branches are being cut off a tree.", "A rake has been left against a tree.", "Some flowers are being planted in a garden."], a: 0,
    zh: '工人拿著耙子，把落葉集中成一堆，所以是 are being raked into a pile。being + 過去分詞要「正在做」才對：沒有人在剪樹枝，也沒有人在種花；耙子在他手上，不是靠在樹旁邊。rake 是「耙子」，也可以當動詞。' },
  { id: 'b18', lv: 4,
    draw() { const a = R({ hip: [78, 200], k: 1.15, lean: 6, hair: 'short', top: C.orange, bottom: C.dark, legs: [[10, 4], [-10, -8]] }, { h0: [127, 137], h1: [111, 176] }), b = P({ hip: [215, 176], k: 1.05, view: 'front', hair: 'long', top: C.teal, bottom: C.dark, arms: [[8, 4], [8, 4]] }), c = P({ hip: [330, 176], k: 1.05, view: 'front', hair: 'short', skin: 2, glasses: true, top: C.purple, bottom: C.dark, arms: [[8, 4], [8, 4]] });
      return K.indoor('#e9eef4', '#cfd6df', 205) + rect(150, 0, 5, 22, C.dark) + rect(245, 0, 5, 22, C.dark) + rect(130, 20, 140, 42, C.ink, 4) + rect(150, 30, 24, 22, C.yellow, 3) + rect(155, 35, 14, 14, C.ink, 2) + rect(159, 32, 6, 4, C.ink) + [30, 38, 46].map((y) => rect(184, y, 74, 4, '#7f8ba3')).join('') + b.svg + c.svg + rect(100, 208, 318, 44, '#8d97a8', 14) + rect(100, 202, 318, 20, C.ink, 10) + Array.from({ length: 11 }, (_, i) => rect(120 + i * 28, 204, 2, 16, '#55617a')).join('') + bag(180, 214, C.blue, 1) + bag(268, 214, C.green, 1.1) + bag(378, 214, C.yellow, 1) + K.shade(78, 271, 28) + bag(a.hands[0][0] - 8, a.hands[0][1] + 54, C.red, 0.95, 8) + a.svg; },
    alt: '機場行李轉盤旁，一位旅客把行李箱從輸送帶提起來，其他人在等',
    o: ["Some bags are being weighed on a scale.", "Some travelers are standing in line at a ticket counter.", "Some luggage is being loaded onto an airplane.", "A suitcase is being lifted off a conveyor belt."], a: 3,
    zh: '左邊的旅客正把行李箱從輸送帶上提起來，所以是 is being lifted off a conveyor belt。旅客站在行李轉盤旁邊，不是在售票櫃檯排隊；也看不到磅秤或飛機。conveyor belt 是「輸送帶」，領行李的地方叫 baggage claim。' },
  // ───────── lv5 ─────────
  { id: 'b19', lv: 5,
    draw() { const topiary = (x) => rect(x - 3, 190, 6, 40, C.woodD) + circ(x, 182, 19, C.green) + circ(x, 154, 13, C.green) + poly([[x - 15, 228], [x + 15, 228], [x + 11, 256], [x - 11, 256]], '#f5f5f0', `stroke="${C.grey}" stroke-width="1.5"`);
      const can = poly([[120, 88], [280, 88], [310, 128], [90, 128]], C.red) + [1, 3, 5, 7, 9].map((i) => poly([[120 + i * 160 / 11, 88], [120 + (i + 1) * 160 / 11, 88], [90 + (i + 1) * 20, 128], [90 + i * 20, 128]], '#fff')).join('') + Array.from({ length: 11 }, (_, i) => path(`M${90 + i * 20} 128 h20 v6 a10 9 0 0 1 -20 0z`, i % 2 ? '#fff' : C.red)).join('') + rect(92, 128, 5, 134, C.yellow) + rect(303, 128, 5, 134, C.yellow);
      return rect(0, 0, 400, 300, '#c9b7a4') + rect(0, 60, 400, 6, '#b5a28e') + [15, 105, 255, 345].map((x) => rect(x, 12, 40, 40, '#fff', 2) + rect(x + 4, 16, 32, 32, C.glass)).join('') + rect(180, 12, 40, 40, '#fff', 2) + rect(184, 16, 32, 32, C.glass) + [14, 336].map((x) => rect(x, 95, 50, 90, '#fff', 2) + rect(x + 5, 100, 40, 80, C.glass) + rect(x + 23, 95, 4, 90, '#fff')).join('') + rect(148, 118, 104, 126, C.woodD) + [153, 202].map((x) => rect(x, 124, 45, 120, C.wood) + rect(x + 7, 136, 31, 92, C.glass, 2)).join('') + rect(192, 176, 3, 24, C.yellow) + rect(205, 176, 3, 24, C.yellow) + rect(0, 256, 400, 44, '#d3d6dc') + rect(134, 243, 132, 9, '#efece5') + rect(124, 251, 152, 10, '#dedad0') + can + topiary(62) + topiary(338); },
    alt: '旅館門口上方有紅白相間的遮雨棚，兩側放著盆栽，沒有人',
    o: ["Some potted plants are being carried through a doorway.", "A canopy extends over the entrance to a building.", "Some luggage has been left on the front steps.", "A ladder is propped against the front of a building."], a: 1,
    zh: '門口上方有一片往外伸的遮棚，所以是 A canopy extends over the entrance。盆栽已經放在門的兩邊，沒有人在搬，所以 are being carried 不對；臺階上沒有行李，牆邊也沒有梯子。canopy 是「遮棚」，和 awning 意思很接近；propped against 是「斜靠著」。' },
  { id: 'b20', lv: 5,
    draw() { const p = R({ hip: [285, 254], k: 1.15, face: 1, lean: -8, hair: 'ponytail', top: C.pink, bottom: C.ink, skin: 1 }, { h0: [307, 185], h1: [262, 256], f0: [337, 262], f1: [345, 264] }); const [x, y] = p.hands[0], m = [p.head[0] + 12, p.head[1] + 7];
      return K.outdoor(C.grass, 190) + K.cloud(260, 45) + K.cloud(350, 75, 0.7) + path('M0 190 Q80 160 180 186 T400 178 V200 H0z', '#9cc48a') + K.tree(370, 205, 0.6) + rect(118, 110, 28, 140, C.woodD, 5) + poly([[110, 252], [118, 225], [146, 225], [156, 252]], C.woodD) + circ(132, 60, 62, C.green) + circ(80, 85, 40, C.green) + circ(186, 85, 40, C.green) + K.shade(125, 262, 70) + rot(122, 264, -7, K.bicycle(0, 0, C.red, 1.4)) + K.shade(305, 267, 50) + p.svg + rot(m[0], m[1], 66, rect(-3, -8, 6, 8, C.ink, 1) + rect(-5.5, -34, 11, 27, '#3f86c4', 3)) + circ(x, y, 5.6, K.SKIN[1]); },
    alt: '腳踏車斜靠在樹幹上，一個人坐在草地上喝水',
    o: ["A cyclist is adjusting the seat of a bicycle.", "A bicycle is being lifted onto a rack.", "A bicycle is propped against a tree trunk.", "A cyclist is pedaling along a wooded path."], a: 2,
    zh: '腳踏車斜靠在樹幹上，所以是 propped against a tree trunk。那個人坐在草地上喝水，離車子有一段距離，沒有在調座椅（adjusting），也沒有在騎車（pedaling）。prop 是「把東西靠著撐住」，比 leaning against 更難一點，意思相近；trunk 在這裡是「樹幹」。' },
];
