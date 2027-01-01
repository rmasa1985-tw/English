import * as K from './scene-kit.js';
const { C, person: P, rect, circ, ell, poly, line, path, at, shade } = K;

// 用目標點反推手臂角度。t0 / t1 = 兩隻手要去的位置，第三個值 true = 手肘朝上（或朝外）。o.ft = 兩隻腳鞋底要踩的位置
function Q(o, t0, t1) {
  const k = o.k || 1, face = o.face || 1, side = (o.view || 'side') === 'side', r = Math.PI / 180, ln = (o.lean || 0) * r;
  const [hx, hy] = o.hip, n = [hx + Math.sin(ln) * 46 * k * face, hy - Math.cos(ln) * 46 * k], dirs = side ? [face, face] : [1, -1];
  const def = [[8, 12], [-8, 4]], arms = [], el = [], sh = [];
  const ik = (dx, dy, a1, a2, up) => {
    const d = Math.max(2 * k, Math.min(Math.hypot(dx, dy), (a1 + a2) * 0.998)), base = Math.atan2(dx, dy);
    const A = Math.acos(Math.max(-1, Math.min(1, (a1 * a1 + d * d - a2 * a2) / (2 * a1 * d)))), a = base + (up ? A : -A);
    return [a / r, Math.atan2(Math.sin(base) * d - Math.sin(a) * a1, Math.cos(base) * d - Math.cos(a) * a1) / r];
  };
  [t0, t1].forEach((t, i) => {
    const s = side ? [n[0], n[1] + 6 * k] : [n[0] + dirs[i] * 13 * k, n[1] + 6 * k]; sh[i] = s;
    arms[i] = t ? ik((t[0] - s[0]) * dirs[i], t[1] - s[1], 21 * k, 20 * k, t[2]) : (o.arms || def)[i];
    el[i] = [s[0] + Math.sin(arms[i][0] * r) * 21 * k * dirs[i], s[1] + Math.cos(arms[i][0] * r) * 21 * k];
  });
  let legs = o.legs;
  if (o.ft) legs = o.ft.map((f, i) => ik((f[0] - (side ? hx : hx + dirs[i] * 6 * k)) * dirs[i], f[1] - 5 * k - hy, 31 * k, 29 * k, true));
  const p = P({ ...o, arms, ...(legs ? { legs } : {}) }), top = o.top || C.blue, sk = K.SKIN[o.skin || 0];
  // 再畫一次手臂，蓋在道具上面
  p.arm = (i) => line([sh[i], el[i]], top, 10 * k) + line([el[i], p.hands[i]], o.sleeve === 'short' ? sk : top, (o.sleeve === 'short' ? 7.5 : 9) * k) + circ(p.hands[i][0], p.hands[i][1], 5 * k, sk);
  return p;
}
const rot = (x, y, a, s) => `<g transform="translate(${x} ${y}) rotate(${a})">${s}</g>`;
// 正面的人低頭往下看：蓋掉眼睛，改成往下看的眼睛
const down = (p, k, skin) => { const [x, y] = p.head; return [-1, 1].map((d) => circ(x + d * 5 * k, y + 1 * k, 2.6 * k, K.SKIN[skin]) + circ(x + d * 4.6 * k, y + 3.4 * k, 1.5 * k, C.ink)).join(''); };
const cone = (x, y, k = 1) => at(x, y, rect(-13, -4, 26, 4, '#c8662f', 1) + poly([[-9, -4], [9, -4], [2.5, -34], [-2.5, -34]], C.orange) + poly([[-6.8, -14], [6.8, -14], [5, -22], [-5, -22]], '#fff'), k);
const vest = (x, y, w, h) => rect(x - w / 2, y, w, h, C.orange, 4) + rect(x - w / 2, y + h * 0.55, w, 4, '#f7eea0');
// 正面看的車
const carF = (x, y, c, k = 1) => at(x, y, ell(0, 0, 36, 5, 'rgba(40,50,70,.22)') + rect(-27, -12, 11, 13, C.ink, 3) + rect(16, -12, 11, 13, C.ink, 3) + poly([[-22, -29], [-16, -47], [16, -47], [22, -29]], c, `stroke="${c}" stroke-width="5" stroke-linejoin="round"`) + poly([[-19, -30], [-14, -45], [14, -45], [19, -30]], C.glass) + rect(-30, -30, 60, 23, c, 6) + rect(-13, -19, 26, 6, C.ink, 2) + circ(-22, -19, 4.5, '#fff6d0', `stroke="${C.grey}"`) + circ(22, -19, 4.5, '#fff6d0', `stroke="${C.grey}"`) + rect(-30, -11, 60, 4, 'rgba(0,0,0,.18)', 2) + rect(-35, -34, 7, 5, c, 2) + rect(28, -34, 7, 5, c, 2), k);

export default [
  { id: 'd1', lv: 1,
    draw() { const p = Q({ hip: [150, 212], k: 1.25, lean: 5, hair: 'ponytail', hairC: '#6a3f28', skin: 0, top: C.purple, bottom: C.ink, legs: [[88, 0], [82, 4]] }, [200, 184], [191, 185]);
      return K.indoor('#eaf0f4', '#d5c4a8', 218) + K.windowF(50, 34, 92, 84) + K.shelf(342, 234, 92, 178, 4, 'books') + ell(150, 258, 50, 6, 'rgba(40,50,70,.16)') + rect(147, 222, 6, 26, C.dark) + rect(126, 247, 48, 6, C.dark, 3) + circ(130, 255, 4, C.ink) + circ(170, 255, 4, C.ink) + rect(122, 218, 56, 8, C.dark, 4) + rect(118, 154, 9, 62, C.dark, 4) + rect(236, 202, 7, 56, C.woodD) + p.svg + rect(182, 194, 198, 9, C.wood, 2) + rect(306, 203, 64, 55, C.wood) + [205, 223, 241].map((y) => rect(310, y, 56, 15, '#cc9a69', 2) + rect(330, y + 6, 16, 3, C.woodD)).join('') + rect(184, 189, 40, 5, '#5a6579', 2) + rect(262, 176, 6, 16, C.dark) + rect(248, 190, 36, 4, C.dark, 2) + poly([[244, 128], [280, 118], [280, 184], [244, 176]], C.ink) + poly([[248, 132], [276, 124], [276, 178], [248, 172]], '#9cc7e8') + line([[253, 142], [269, 138]], '#fff', 3) + line([[253, 151], [271, 148]], '#fff', 3) + line([[253, 160], [265, 159]], '#fff', 3) + K.cup(234, 194, C.red, 0.9) + p.arm(0); },
    alt: '一位女士坐在辦公桌前用電腦打字',
    o: ["She's tying her shoes.", "She's talking on the phone.", "She's typing on a keyboard.", "She's carrying a keyboard."], a: 2,
    zh: '她坐在電腦前，雙手放在鍵盤上，所以是 typing on a keyboard（用鍵盤打字）。tying（綁）和 typing（打字）只差一個 p 的音，要聽清楚後面接的東西。最後一句也有 keyboard，但動詞是 carry（搬、拿著走）。' },

  { id: 'd2', lv: 1,
    draw() { const p = Q({ hip: [142, 184], k: 1.25, hair: 'cap', skin: 1, top: C.yellow, bottom: '#7d93ad', legs: [[8, 2], [-10, -6]] }, [190, 108], [180, 126]), c = '#7fbfae';
      return K.indoor('#f7f3ea', '#d9c9ae', 226) + path('M222 0 L400 0 L400 222 L236 222 L236 196 L226 196 L226 150 L240 150 L240 118 L222 118z', c) + rect(222, 40, 30, 78, c) + rect(0, 218, 400, 8, '#fff') + poly([[70, 250], [330, 250], [372, 286], [36, 286]], '#eef1f5') + shade(144, 263, 36) + p.svg + line([[180, 126], [206, 84], [228, 74]], C.dark, 5) + line([[228, 74], [228, 62], [237, 62]], C.dark, 3.5) + rect(236, 38, 17, 46, '#5fa292', 6) + p.arm(1) + p.arm(0) + rect(272, 232, 44, 36, '#aab4c4', 3) + ell(294, 232, 22, 6, c, 'stroke="#8d97a8" stroke-width="2"') + path('M272 236 Q294 206 316 236', 'none', 'stroke="#8d97a8" stroke-width="2.5"') + path('M284 236 q2 14 6 0z', c); },
    alt: '一位戴帽子的男士用滾筒把牆壁刷成綠色',
    o: ["He's painting a wall.", "He's washing a car.", "He's climbing a ladder.", "He's pointing at a map."], a: 0,
    zh: '他拿著滾筒（paint roller）在刷牆，牆的一半已經變成綠色，所以是 painting a wall（粉刷牆壁）。pointing（指著）和 painting 聽起來很像，要注意母音。wall 和 car、ladder、map 都不一樣，聽到受詞就能確定。' },

  { id: 'd3', lv: 1,
    draw() { const p = Q({ hip: [288, 180], k: 1.25, face: -1, hair: 'long', hairC: '#1f1b1f', skin: 2, top: C.yellow, bottom: C.teal, skirt: true, legs: [[6, 2], [-6, -4]] }, [240, 104], null); const [x, y] = p.hands[0];
      return K.indoor('#e9e6f0', '#c9ccd6') + K.board(166, 38, 250, 130) + rect(70, 166, 190, 6, C.dark, 2) + rect(90, 162, 20, 5, C.red, 1) + rect(116, 162, 20, 5, C.green, 1) + [[60, 62, 190], [60, 80, 160], [60, 98, 226]].map(([a, b, d]) => path(`M${a} ${b} ` + Array.from({ length: Math.floor((d - a) / 10) }, (_, i) => `q2.5 ${i % 3 ? -9 : -13} 5 0 q2.5 ${i % 2 ? 6 : 3} 5 0`).join(' '), 'none', `stroke="${C.blue}" stroke-width="2.4" stroke-linecap="round"`)).join('') + rect(60, 118, 40, 24, 'none', 2, `stroke="${C.red}" stroke-width="2.5"`) + rect(134, 118, 40, 24, 'none', 2, `stroke="${C.red}" stroke-width="2.5"`) + line([[104, 130], [130, 130], [124, 125]], C.red, 2.5) + line([[130, 130], [124, 135]], C.red, 2.5) + shade(286, 259, 36) + p.svg + line([[x + 5, y + 4], [x - 13, y - 8]], C.blue, 5) + p.arm(0) + K.plant(366, 256, 1.2); },
    alt: '一位女士拿著筆在白板上寫字',
    o: ["She's reading a newspaper.", "She's riding a bicycle.", "She's hanging up a coat.", "She's writing on a whiteboard."], a: 3,
    zh: '她手上拿著筆，正在白板上寫字，所以是 writing on a whiteboard。riding（騎）和 writing 在美式發音裡非常接近，因為中間的 t 會發得像 d，要靠後面的 bicycle 或 whiteboard 分辨。hang up a coat 是「把外套掛起來」。' },

  { id: 'd4', lv: 2,
    draw() { const p = Q({ hip: [206, 186], k: 1.25, view: 'back', hair: 'short', hairC: '#8a5a34', skin: 0, top: C.red, bottom: C.blue, legs: [[7, 1], [7, 1]] }, [258, 104, 1], [154, 104, 1]);
      return K.indoor('#e7eee6', '#cfb48c', 224) + rect(24, 44, 82, 62, C.woodD) + rect(30, 50, 70, 50, '#f4e3c5') + circ(82, 64, 7, C.orange) + poly([[30, 100], [52, 72], [70, 88], [82, 78], [100, 100]], C.purple) + rect(150, 22, 112, 84, C.woodD) + rect(157, 29, 98, 70, C.sky) + poly([[157, 99], [190, 52], [214, 82], [230, 66], [255, 99]], C.green) + circ(238, 44, 7, C.yellow) + shade(206, 264, 40) + p.svg + p.arm(0) + p.arm(1) + rect(298, 230, 62, 30, C.red, 3) + rect(298, 238, 62, 4, '#a83f36') + path('M316 230 Q316 216 329 216 Q342 216 342 230', 'none', `stroke="${C.dark}" stroke-width="4"`) + rot(282, 266, 78, rect(-2.5, -24, 5, 30, C.wood, 2) + rect(-10, -30, 20, 9, C.dark, 2)); },
    alt: '一位男士背對我們，雙手扶著畫框掛到牆上，旁邊有工具箱',
    o: ["He's taking a picture of a building.", "He's hanging a picture on the wall.", "He's hanging his jacket on a hook.", "He's wrapping a picture in paper."], a: 1,
    zh: '他雙手扶著畫框貼在牆上，腳邊有工具箱和槌子，所以是 hanging a picture on the wall（把畫掛到牆上）。take a picture 是「拍照」，和這裡的 picture（畫）意思不同。另一句也用 hanging，但掛的是外套。' },

  { id: 'd5', lv: 2,
    draw() { const p = Q({ hip: [118, 180], k: 1.25, lean: 22, hair: 'short', hairC: '#2a2320', skin: 3, top: C.green, bottom: '#6a5a4a', sleeve: 'short', glasses: true, legs: [[18, 0], [-14, -14]] }, [184, 150], [168, 179]);
      const horse = (x) => line([[x - 16, 256], [x - 3, 198]], C.woodD, 6) + line([[x + 16, 256], [x + 3, 198]], C.woodD, 6) + line([[x - 9, 232], [x + 9, 232]], C.woodD, 4) + rect(x - 18, 193, 36, 8, C.woodD, 2);
      return K.indoor('#ece7dc', '#c5b89f') + rect(230, 40, 140, 80, '#d9b98d', 2) + [250, 286, 322, 352].map((x, i) => rect(x - 2, 52, 4, 34 + i * 5, C.wood) + rect(x - 8, 48, 16, 11, C.dark, 2)).join('') + shade(120, 258, 38) + horse(270) + horse(350) + p.svg + rect(154, 182, 234, 11, '#dcae74', 1) + line([[158, 187], [384, 187]], '#c08f55', 1.2) + rot(186, 152, 52, poly([[4, -10], [86, -3], [86, 4], [4, 12]], '#c3ccd8', 'stroke="#8d97a8" stroke-width="1"') + Array.from({ length: 13 }, (_, i) => poly([[8 + i * 6, 11.4 - i * 0.55], [14 + i * 6, 10.9 - i * 0.55], [11 + i * 6, 15 - i * 0.55]], '#8d97a8')).join('') + rect(-14, -11, 22, 22, C.red, 6) + rect(-8, -5, 9, 10, '#ece7dc', 3)) + rect(207, 182, 26, 11, '#dcae74') + line([[208, 182], [217, 193]], '#6b4a2c', 2) + p.arm(1) + p.arm(0) + [[216, 204], [222, 214], [212, 222], [226, 230], [218, 240], [208, 234]].map(([x, y]) => circ(x, y, 1.8, '#c89a5e')).join('') + ell(218, 256, 22, 5, '#dcb583'); },
    alt: '一位男士在工作室用鋸子鋸木板，地上有木屑',
    o: ["He's sawing a piece of wood.", "He's sewing a piece of cloth.", "He's stacking some firewood.", "He's hammering a nail into a board."], a: 0,
    zh: '他拿鋸子鋸木板，木屑掉在地上，所以是 sawing a piece of wood（鋸木頭）。sew（縫，發音像 so）和 saw（鋸）的拼字和發音都很像，是常見的陷阱。牆上掛著槌子，但他沒有在用，所以 hammering 不對。' },

  { id: 'd6', lv: 2,
    draw() { const X = (i) => 30 + i * 36, Y = (i) => 272 - i * 18; let st = '';
      for (let i = 0; i < 10; i++) st += rect(X(i), Y(i), 400, 300, i % 2 ? '#c6ccd6' : '#d3d8e0') + rect(X(i), Y(i), 38, 4, '#8f9aac');
      const w = (i, o, t0, t1) => Q({ k: 1.06, hip: [X(i) + 30, Y(i) - 62], lean: 5, ft: [[X(i + 1) + 14, Y(i + 1)], [X(i) + 12, Y(i)]], ...o }, t0, t1);
      const a = w(0, { hair: 'short', skin: 1, top: C.dark, bottom: '#6d778c' }, [70, 212], null), b = w(3, { hair: 'long', hairC: '#7a3b2a', skin: 0, top: C.red, bottom: C.ink }, null, null), c = w(6, { hair: 'bald', skin: 3, top: C.teal, bottom: C.blue }, null, null);
      const bag = (h, col) => path(`M${h[0] - 7} ${h[1] + 9} v-6 h14 v6`, 'none', `stroke="${C.woodD}" stroke-width="3"`) + rect(h[0] - 17, h[1] + 8, 34, 22, col, 3);
      return rect(0, 0, 400, 300, '#eef1ea') + rect(24, 24, 120, 90, '#fff') + rect(30, 30, 108, 78, C.glass) + rect(82, 24, 4, 90, '#fff') + st + rect(0, 288, 400, 12, '#b9c0cc') + line([[X(0) + 10, Y(0) - 62], [X(9) + 30, Y(9) - 72]], C.dark, 5) + Array.from({ length: 10 }, (_, i) => line([[X(i) + 20, Y(i) + 2], [X(i) + 20, Y(i) - 67]], C.dark, 2)).join('') + c.svg + b.svg + a.svg + bag(a.hands[0], C.woodD) + a.arm(0); },
    alt: '三個人沿著樓梯往上走，其中一人提著公事包',
    o: ["Some people are sitting on the steps.", "Some people are stepping into an elevator.", "Some people are walking up the stairs.", "Some people are sweeping the stairs."], a: 2,
    zh: '三個人的腳都踩在不同的階梯上，正往上走，所以是 walking up the stairs（走上樓梯）。steps 當名詞是「台階」，stepping into 則是「踏進」，兩句都借用了 step 這個字。sweep the stairs 是「掃樓梯」，但沒有人拿掃把。' },

  { id: 'd7', lv: 2,
    draw() { const p = Q({ hip: [116, 182], k: 1.25, hair: 'bun', hairC: '#c9a06a', skin: 0, top: C.teal, bottom: C.dark, glasses: true, legs: [[6, 2], [-6, -4]] }, [160, 108], [160, 134]);
      return K.indoor('#f4ecdf', '#cdb793', 222) + rect(172, 26, 200, 142, '#fff', 2) + rect(180, 34, 184, 126, C.sky) + rect(196, 100, 34, 60, '#a9b8c9') + rect(236, 84, 40, 76, '#c9b7a4') + rect(284, 106, 30, 54, '#a9b8c9') + rect(322, 92, 34, 68, '#d4c39c') + rect(270, 34, 4, 126, '#fff') + rect(168, 166, 208, 8, '#e4d8c2', 2) + rect(170, 24, 204, 12, '#8f9db5', 2) + Array.from({ length: 9 }, (_, i) => rect(176, 38 + i * 8, 192, 5.5, '#c3cde0', 1) + rect(176, 42.5 + i * 8, 192, 1.6, '#8f9db5')).join('') + rect(174, 110, 196, 6, '#8f9db5', 2) + [206, 338].map((x) => line([[x, 36], [x, 110]], '#7887a3', 1.5)).join('') + line([[176, 34], [161, 108], [160, 172]], C.ink, 2.2) + ell(160, 175, 3.5, 6, C.red) + shade(116, 260, 34) + p.svg + p.arm(1) + p.arm(0) + K.table(292, 262, 150, 58) + K.monitor(262, 204, 1) + K.cup(322, 204, C.orange) + K.plant(350, 204, 0.6, C.blue); },
    alt: '一位女士在辦公室窗邊拉著繩子調整百葉窗',
    o: ["She's wiping a window with a cloth.", "She's adjusting some window blinds.", "She's packing a box by the window.", "She's getting out of a car."], a: 1,
    zh: '她拉著窗邊的繩子，百葉窗只放下一半，所以是 adjusting some window blinds（調整百葉窗）。blinds 用複數，指「百葉窗、窗簾」。有兩個錯誤選項也提到 window，但她沒有拿布擦窗，也沒有在裝箱。' },

  { id: 'd8', lv: 2,
    draw() { const a = Q({ hip: [150, 186], k: 1.22, view: 'back', hair: 'short', hairC: '#9a9aa2', skin: 0, top: C.ink, bottom: C.dark, legs: [[5, 0], [5, 0]] }, null, null), b = Q({ hip: [214, 188], k: 1.18, view: 'back', hair: 'ponytail', hairC: '#8a4a2a', skin: 1, top: C.pink, bottom: C.ink, skirt: true, legs: [[4, 0], [4, 0]] }, null, null), c = Q({ hip: [340, 186], k: 1.22, face: -1, hair: 'short', hairC: '#1f1b1f', skin: 3, top: C.yellow, bottom: C.blue, legs: [[3, 0], [-4, -2]] }, [306, 158], [310, 160]);
      return K.indoor('#ebe4d8', '#bfc5cf', 224) + rect(98, 50, 168, 174, '#8d97a8') + rect(108, 60, 148, 164, '#c9d1dc') + rect(181, 60, 2.5, 164, '#6b7588') + [128, 236].map((x) => rect(x - 1, 60, 2, 164, '#dde3ea')).join('') + rect(148, 22, 68, 22, C.ink, 3) + poly([[162, 38], [174, 38], [168, 28]], '#f0785a') + [186, 194, 202].map((x, i) => circ(x, 33, 2.6, i === 1 ? '#f0785a' : '#66728c')).join('') + rect(278, 118, 16, 34, '#dfe4ea', 3, `stroke="#8d97a8" stroke-width="1.5"`) + circ(286, 128, 4, '#f0a050') + circ(286, 142, 4, '#9aa5b8') + rect(24, 40, 52, 66, C.woodD) + rect(29, 45, 42, 56, '#dbe6d3') + K.plant(48, 246, 1.5) + shade(150, 262, 32) + shade(214, 262, 30) + shade(340, 262, 32) + a.svg + b.svg + path(`M${a.hands[1][0] - 7} ${a.hands[1][1] + 9} v-7 h14 v7`, 'none', `stroke="${C.woodD}" stroke-width="3"`) + rect(a.hands[1][0] - 19, a.hands[1][1] + 8, 38, 26, C.woodD, 3) + c.svg + K.phone(303, 150, -20) + c.arm(0); },
    alt: '三個人站在關著門的電梯前面等電梯',
    o: ["They're getting out of an elevator.", "They're resting in some armchairs.", "They're lifting a heavy desk.", "They're waiting for an elevator."], a: 3,
    zh: '電梯門還關著，三個人站在門前，所以是 waiting for an elevator（等電梯）。第一句也有 elevator，但 getting out of 是「走出來」，和圖不符。lift 在英式英文是「電梯」，這裡的 lifting 是「抬起」。' },

  { id: 'd9', lv: 3,
    draw() { const a = Q({ hip: [156, 172], k: 1.15, view: 'front', hair: 'long', hairC: '#5a3524', skin: 0, top: C.red, bottom: C.ink, look: 40 }, [180, 156, 1], [132, 156, 1]), b = Q({ hip: [248, 170], k: 1.15, view: 'front', hair: 'bald', skin: 2, top: C.white, bottom: C.dark, look: 40 }, [272, 176], [228, 178]), l = Q({ hip: [48, 184], k: 1.2, lean: 16, hair: 'short', skin: 3, hairC: '#1f1b1f', top: C.green, bottom: C.dark, look: 14, legs: [[6, 2], [-8, -4]] }, [104, 176], [98, 180]), r = Q({ hip: [352, 184], k: 1.2, face: -1, lean: 16, hair: 'bun', hairC: '#b07a45', skin: 1, top: C.blue, bottom: C.ink, look: 14, legs: [[6, 2], [-8, -4]] }, [298, 178], [304, 182]);
      const sheet = (x, y, w) => poly([[x - w, y + 7], [x + w, y + 7], [x + w - 5, y - 7], [x - w + 5, y - 7]], '#fff', `stroke="${C.grey}"`) + [-3, 0, 3].map((d) => line([[x - w + 7, y + d], [x + w - 8, y + d]], '#9aa7bd', 1.3)).join('');
      return K.indoor('#e6edf2', '#cdbb9d', 210) + K.windowF(50, 24, 110, 70) + K.windowF(240, 24, 110, 70) + a.svg + b.svg + down(a, 1.15, 0) + down(b, 1.15, 2) + shade(50, 260, 34) + shade(350, 260, 34) + poly([[92, 176], [308, 176], [328, 204], [72, 204]], '#d2a06c') + rect(72, 204, 256, 10, C.wood) + rect(84, 214, 10, 52, C.woodD) + rect(306, 214, 10, 52, C.woodD) + sheet(200, 188, 32) + sheet(126, 192, 24) + sheet(270, 193, 22) + rot(156, 155, 0, rect(-20, -13, 40, 30, '#fff', 1, `stroke="${C.grey}" stroke-width="1.5"`) + [0, 1, 2].map((i) => rect(-14, -6 + i * 7, 28 - (i % 2) * 8, 2, '#c3ccda')).join('')) + a.arm(0) + a.arm(1) + b.arm(0) + b.arm(1) + l.svg + r.svg; },
    alt: '四位同事圍著桌子看文件，其中一位手上拿著一張紙',
    o: ["Some colleagues are looking over documents.", "Some colleagues are applauding a speaker.", "Some documents are being put into envelopes.", "Some chairs are being set around a table."], a: 0,
    zh: '四個人圍著桌子，桌上和手上都是文件，所以是 looking over documents（仔細看文件）。look over 是「查看、瀏覽」，和 overlook（俯瞰、忽略）不同。第三句也有 documents，但沒有信封；第四句有 table，但畫面裡沒有椅子。colleague 是「同事」。' },

  { id: 'd10', lv: 3,
    draw() { const p = Q({ hip: [292, 184], k: 1.25, face: -1, hair: 'short', hairC: '#c98a4a', skin: 0, top: '#7a9cc9', bottom: '#5b4a3f', legs: [[8, 2], [-8, -4]] }, [246, 100], [246, 130]); const n = (x, y, w, h, c, a = 0) => rot(x, y, a, rect(-w / 2, -h / 2, w, h, c, 1, 'stroke="rgba(60,50,40,.25)"') + [0, 1, 2].map((i) => rect(-w / 2 + 5, -h / 2 + 10 + i * 7, w - 10 - (i % 2) * 6, 2, '#8d97a8')).join('') + circ(0, -h / 2 + 4, 2.8, C.red));
      return K.indoor('#eceff0', '#c9b594', 224) + rect(38, 30, 228, 138, C.woodD, 3) + rect(45, 37, 214, 124, '#d8ac74') + n(76, 72, 40, 50, '#fff', -3) + n(126, 66, 36, 40, '#fbe59a', 2) + n(174, 74, 40, 52, '#cfe6d2', -2) + n(82, 132, 46, 38, '#f6c9cf', 2) + n(140, 126, 40, 50, '#fff') + rot(222, 112, 0, rect(-24, -30, 48, 60, '#fff', 1, `stroke="${C.grey}" stroke-width="1.5"`) + rect(-17, -20, 34, 6, C.blue) + [0, 1, 2, 3].map((i) => rect(-17, -8 + i * 8, 34 - (i % 2) * 10, 2.4, '#8d97a8')).join('')) + circ(222, 87, 4, C.red) + shade(292, 262, 36) + p.svg + p.arm(1) + p.arm(0) + K.plant(364, 258, 1.2, C.teal); },
    alt: '一位男士把一張通知釘到布告欄上',
    o: ["A letter is being dropped into a mailbox.", "A notice is being posted on a board.", "A bulletin board is being taken down.", "A package is being sent at a post office."], a: 1,
    zh: '他雙手扶著一張紙往布告欄上貼，所以是 A notice is being posted on a board（正在張貼通知）。post 當動詞可以是「張貼」，不要一聽到 post 就想到郵局。bulletin board 是「布告欄」，take down 是「拆下來」，和他的動作相反。' },

  { id: 'd11', lv: 3,
    draw() { const a = Q({ hip: [130, 182], k: 1.22, lean: 9, hair: 'cap', skin: 1, top: C.blue, bottom: C.dark, legs: [[18, 4], [-14, -14]] }, [180, 164], [176, 172]), b = Q({ hip: [38, 182], k: 1.22, hair: 'ponytail', hairC: '#3b2c2a', skin: 2, top: C.blue, bottom: C.ink, legs: [[22, 6], [-14, -30]] }, [80, 160], [76, 168]);
      return rect(0, 0, 400, 300, C.sky) + rect(0, 60, 400, 146, '#cfc4b4') + [80, 110, 140, 170].map((y) => rect(0, y, 400, 2, '#bdb1a0')).join('') + rect(40, 84, 110, 122, '#8f9bad') + Array.from({ length: 7 }, (_, i) => rect(40, 98 + i * 16, 110, 2, '#768398')).join('') + rect(0, 206, 400, 94, C.road) + ell(290, 258, 110, 7, 'rgba(40,50,70,.2)') + K.box(238, 190, 44, 36) + K.box(286, 190, 46, 42) + K.box(262, 152, 42, 34) + rect(198, 190, 138, 14, '#e3e7ee', 2) + rect(198, 204, 138, 10, C.dark) + path('M330 214 L330 134 Q330 126 338 126 L364 126 Q372 126 376 134 L386 166 Q394 170 394 180 L394 214z', C.orange) + poly([[342, 136], [364, 136], [374, 166], [342, 166]], C.glass) + rect(344, 176, 12, 4, C.dark, 2) + rect(386, 186, 8, 10, '#fff2b8', 2) + [232, 358].map((x) => circ(x, 236, 21, C.ink) + circ(x, 236, 9, C.grey)).join('') + shade(130, 260, 32) + shade(40, 260, 30) + b.svg + K.box(90, 172, 40, 34) + b.arm(0) + a.svg + K.box(194, 189, 42, 36) + a.arm(0); },
    alt: '兩位工人把紙箱搬上卡車的車斗',
    o: ["A truck is being washed by some workers.", "Some boxes are being opened with a knife.", "Some boxes have been left on a staircase.", "Some boxes are being loaded onto a truck."], a: 3,
    zh: '一位工人正把箱子放上車斗，後面還有人抱著箱子走過來，所以是 being loaded onto a truck（正在裝上卡車）。load 是「裝貨」，相反是 unload（卸貨）。其他選項雖然也有 boxes 或 truck，動作和位置都不對。' },

  { id: 'd12', lv: 3,
    draw() { const p = Q({ hip: [200, 176], k: 1.3, view: 'front', hair: 'helmet', skin: 0, top: '#c9764a', bottom: C.dark, look: 22, legs: [[5, 0], [5, 0]] }, [246, 160, 1], [154, 160, 1]);
      return K.indoor('#e4eaec', '#cbb894', 212) + rect(28, 34, 90, 60, '#fff', 2) + rect(34, 40, 78, 48, '#5f86b0') + line([[44, 78], [44, 54], [70, 54], [70, 78], [100, 78], [100, 62], [70, 62]], '#dcebf7', 2) + K.shelf(334, 212, 90, 150, 3, 'boxes') + shade(200, 256, 44) + p.svg + down(p, 1.3, 0) + poly([[56, 176], [344, 176], [366, 198], [34, 198]], '#9aa5b5') + rect(34, 198, 332, 9, '#7d899c') + rect(48, 207, 10, 58, C.dark) + rect(342, 207, 10, 58, C.dark) + poly([[84, 164], [316, 164], [322, 180], [78, 180]], '#e2b67c') + rect(78, 180, 244, 7, '#c08f55') + line([[96, 171], [300, 170]], '#c99b62', 1.4) + rect(150, 166, 98, 9, C.yellow, 1) + Array.from({ length: 16 }, (_, i) => rect(154 + i * 6, 166, 1.2, i % 4 ? 4 : 7, C.ink)).join('') + rect(244, 154, 24, 23, C.red, 5) + circ(256, 165, 6, '#fff') + rect(146, 164, 5, 14, C.dark, 1) + p.arm(0) + p.arm(1); },
    alt: '一位戴安全帽的人在工作檯上用捲尺量木板',
    o: ["Some measuring cups are being washed.", "A wooden bench is being painted.", "A piece of wood is being measured.", "A tape is being removed from a box."], a: 2,
    zh: '他把捲尺拉開，貼著木板量長度，所以是 A piece of wood is being measured（木頭正在被測量）。捲尺叫 tape measure 或 measuring tape；選項裡單獨的 tape 和 measuring cups（量杯）都是借字的陷阱。wooden 是 wood 的形容詞。' },

  { id: 'd13', lv: 3,
    draw() { const p = Q({ hip: [120, 184], k: 1.25, hair: 'helmet', skin: 2, top: C.white, bottom: C.blue, look: 10, legs: [[6, 2], [-6, -4]] }, [162, 134], [154, 148]); const col = ['#cfa676', '#b98d5c', '#d9b98d'];
      let s = ''; [96, 160, 224].forEach((y, r) => { s += rect(194, y, 194, 7, C.orange); for (let i = 0; i < 4; i++) { const w = 38, h = 30 + ((i * 7 + r * 5) % 3) * 6; if (r === 1 && i === 2) continue; s += K.box(221 + i * 46.5, y, w, h, col[(i + r) % 3]); } });
      return K.indoor('#dde3e8', '#b8bdc6', 220) + [40, 100].map((x) => rect(x, 40, 40, 26, C.glass, 2)).join('') + ell(294, 250, 108, 7, 'rgba(40,50,70,.16)') + s + [194, 290, 386].map((x) => rect(x - 4, 36, 8, 214, '#4a6fa5')).join('') + shade(120, 262, 34) + ell(p.head[0] - 19, p.head[1] + 12, 6, 15, '#3b2c2a', `transform="rotate(14 ${p.head[0] - 19} ${p.head[1] + 12})"`) + p.svg + vest(122, 134, 27, 44) + rot(168, 140, 14, rect(-13, -17, 28, 36, C.woodD, 2) + rect(-10, -12, 22, 28, '#fff') + [0, 1, 2].map((i) => rect(-7, -7 + i * 6, 15, 1.8, '#9aa7bd')).join('') + rect(-5, -19, 12, 5, C.grey, 1)) + p.arm(1) + line([[160, 132], [170, 142]], C.ink, 3) + p.arm(0); },
    alt: '倉庫裡，一位戴安全帽的人站在貨架前，拿著板夾寫字',
    o: ["She's writing on a clipboard near some shelves.", "She's clipping an article out of a magazine.", "She's putting a box on the top shelf.", "She's taking some shelves apart."], a: 0,
    zh: '她站在貨架前，一手拿板夾、一手拿筆，所以是 writing on a clipboard near some shelves。clipboard 是「板夾」；clip an article 的 clip 是「剪下」。提到 shelf 的兩句動作都不對，她沒有放箱子，也沒有在拆架子（take apart）。' },

  { id: 'd14', lv: 3,
    draw() { const o = P({ hip: [98, 168], k: 0.82, hair: 'helmet', skin: 1, top: C.blue, bottom: C.dark, legs: [[80, 10], [80, 10]], arms: [[40, 80], [36, 84]] }), w = Q({ hip: [338, 184], k: 1.1, face: -1, lean: 10, hair: 'helmet', skin: 3, top: C.orange, bottom: C.dark, legs: [[12, 0], [-14, -10]] }, [302, 170], [318, 154]);
      return rect(0, 0, 400, 300, C.sky) + K.cloud(320, 40) + K.cloud(60, 34, 0.8) + K.buildings(196, ['#d8cbb9', '#bcc8d4', '#ddd0ae', '#cbbfca']) + rect(0, 196, 400, 12, '#d3d6dc') + rect(0, 208, 400, 92, C.road) + [10, 330].map((x) => rect(x, 278, 60, 5, '#f4f4f0')).join('') + ell(250, 240, 52, 14, '#5b4632') + ell(250, 243, 44, 10, '#3f3023') + path('M296 252 Q312 218 326 224 Q344 226 352 252z', '#8a6a48') + ell(84, 254, 76, 6, 'rgba(40,50,70,.22)') + rect(22, 226, 120, 27, C.ink, 13) + [38, 60, 82, 104, 126].map((x) => circ(x, 239, 8, '#6b7588')).join('') + rect(68, 214, 28, 14, C.dark) + rect(74, 112, 58, 80, '#d6ecf5', 5) + o.svg + rect(74, 112, 58, 80, 'none', 5, `stroke="${C.dark}" stroke-width="5"`) + path('M18 216 L18 184 Q18 172 32 172 L142 172 L142 216z', C.yellow) + rect(18, 200, 124, 5, '#d3a52f') + line([[134, 188], [186, 92]], '#d3a52f', 17) + line([[186, 92], [250, 172]], C.yellow, 13) + line([[150, 146], [182, 112]], C.grey, 5) + circ(186, 92, 7, C.dark) + circ(134, 188, 7, C.dark) + path('M236 170 L262 170 L270 206 Q250 232 226 218 L232 208 Q244 206 236 170z', C.dark) + [0, 1, 2].map((i) => poly([[224 + i * 7, 214 + i * 2.6], [231 + i * 7, 216 + i * 2.6], [224 + i * 7, 225 + i * 2]], C.grey)).join('') + ell(250, 206, 13, 6, '#8a6a48') + ell(250, 246, 40, 7, '#3f3023') + shade(340, 254, 30) + w.svg + line([[326, 142], [284, 206]], C.wood, 5) + rot(284, 206, 34, path('M-9 0 L9 0 L8 18 Q0 28 -8 18z', '#8d97a8')) + w.arm(1) + w.arm(0) + cone(170, 284, 1.1) + cone(290, 286, 1.1); },
    alt: '挖土機和一位拿鏟子的工人正在挖馬路，旁邊有交通錐',
    o: ["Some lines are being painted on a road.", "Some heavy machinery is being shipped overseas.", "Some traffic lights are being repaired.", "Some heavy machinery is being used on a road."], a: 3,
    zh: '挖土機正在馬路上挖洞，考試通常不會直接說 excavator（挖土機），而是用 heavy machinery（重型機具）這種統稱。is being used 是「正在被使用」。另一句也有 heavy machinery，但 shipped overseas 是「運到海外」，和圖不符。' },

  { id: 'd15', lv: 4,
    draw() { const w = Q({ hip: [170, 222], k: 0.84, hair: 'helmet', skin: 1, top: C.orange, bottom: C.blue, legs: [[7, 1], [-7, -3]] }, [194, 160, 1], null);
      const lat = (x0, x1, y, h) => { let s = ''; for (let x = x0, i = 0; x < x1; x += 14, i++) s += line([[x, i % 2 ? y : y + h], [Math.min(x + 14, x1), i % 2 ? y + h : y]], '#c9962c', 2); return s; };
      let m = ''; for (let y = 52, i = 0; y < 256; y += 17, i++) m += line([[i % 2 ? 62 : 82, y], [i % 2 ? 82 : 62, y + 17]], '#c9962c', 2);
      return rect(0, 0, 400, 300, C.sky) + K.cloud(150, 86, 0.8) + K.cloud(350, 22, 0.7) + rect(0, 246, 400, 54, '#cdb48d') + ell(200, 250, 190, 5, '#bfa47b') + rect(48, 250, 48, 14, '#9aa3b2', 2) + m + rect(60, 48, 4, 206, C.yellow) + rect(80, 48, 4, 206, C.yellow) + lat(8, 386, 34, 13) + rect(6, 32, 382, 3.5, C.yellow) + rect(6, 46, 382, 3.5, C.yellow) + line([[72, 10], [14, 33]], C.dark, 2) + line([[72, 10], [270, 33]], C.dark, 2) + poly([[62, 33], [82, 33], [74, 8], [70, 8]], C.yellow) + rect(8, 48, 34, 24, '#9aa3b2', 2) + rect(84, 48, 26, 26, C.red, 3) + rect(92, 52, 15, 13, C.glass, 1) + rect(222, 46, 20, 8, C.dark, 2) + line([[232, 54], [232, 96]], C.ink, 2.5) + rect(226, 92, 12, 9, C.red, 2) + path('M232 101 q6 6 0 10 q-6 0 -5 -5', 'none', `stroke="${C.ink}" stroke-width="2.5"`) + line([[184, 136], [232, 108], [280, 136]], C.ink, 2) + rect(158, 136, 148, 4, '#a8493d') + rect(158, 140, 148, 8, '#c65f50') + rect(158, 148, 148, 4, '#a8493d') + [316, 382].map((x) => rect(x - 5, 164, 10, 90, '#a8493d') + rect(x - 1.5, 164, 3, 90, '#c65f50')).join('') + [168, 208].map((y) => rect(308, y, 84, 9, '#a8493d') + rect(308, y + 3, 84, 3, '#c65f50')).join('') + shade(172, 274, 24) + w.svg + cone(226, 278) + cone(110, 282) + rect(258, 262, 70, 6, '#a8493d') + rect(258, 270, 70, 6, '#a8493d'); },
    alt: '工地裡，塔式吊車把一根鋼樑吊在空中，下面有一位工人舉手指揮',
    o: ["A crane is being dismantled by workers.", "A steel beam is being lifted by a crane.", "Some workers are crossing a steel bridge.", "Some beams are being unloaded from a ship."], a: 1,
    zh: '鋼樑用繩索掛在吊車的吊鉤下面，所以是 being lifted by a crane（正被吊車吊起）。crane 是「起重機、吊車」，beam 是「樑」。第一句也有 crane，但 dismantle 是「拆解」。只有一位工人站在地上，也沒有橋或船。' },

  { id: 'd16', lv: 4,
    draw() { const p = Q({ hip: [118, 184], k: 1.25, lean: 14, hair: 'short', skin: 1, top: '#8a6b4c', bottom: '#4a5a78', legs: [[14, 0], [-10, -8]] }, [178, 158], [172, 172]); const [hx, hy] = p.head, [x, y] = p.hands[0], s = [214, 184];
      const sp = [[-20, -60], [2, -62], [22, -64], [44, -58], [62, -42], [74, -22], [84, 0], [70, 26], [50, 40], [30, 52], [6, 54], [-14, 46]];
      return K.indoor('#58627a', '#7d8494', 220) + rect(250, 34, 120, 70, '#8a94a8', 2) + rect(256, 40, 108, 58, '#a9c4d6') + rect(308, 34, 4, 70, '#8a94a8') + rect(28, 60, 60, 8, '#454e63') + [38, 54, 70].map((u, i) => rect(u - 5, 38, 11, 22, [C.red, C.yellow, C.teal][i], 2)).join('') + ell(260, 262, 100, 7, 'rgba(20,26,40,.3)') + rect(198, 196, 170, 10, '#c3ccd8', 2) + rect(208, 206, 9, 54, '#9aa5b8') + rect(350, 206, 9, 54, '#9aa5b8') + rect(212, 236, 142, 5, '#9aa5b8') + rect(192, 184, 130, 13, '#aeb9c9', 3) + rect(262, 142, 15, 44, '#aeb9c9', 2) + ell(118, 262, 40, 6, 'rgba(20,26,40,.3)') + circ(...s, 54, 'rgba(255,225,130,.22)') + circ(...s, 32, 'rgba(255,238,170,.4)') + p.svg + line([[x - 5, y - 6], [x + 14, y + 8], [s[0] - 4, s[1] - 2]], C.ink, 6) + path(`M${x - 5} ${y - 6} Q${x - 26} ${y + 70} 60 262 L20 266`, 'none', `stroke="${C.ink}" stroke-width="3"`) + p.arm(1) + p.arm(0) + circ(x, y, 7, C.yellow) + circ(p.hands[1][0], p.hands[1][1], 7, C.yellow) + rot(hx, hy, 12, path('M-14 -13 Q-4 -24 12 -17 L21 -12 L23 12 Q14 24 0 20 L-4 -2z', '#2b3346') + rect(11, -8, 10, 10, '#7fd0a8', 2)) + sp.map(([u, v], i) => line([[s[0] + u * 0.35, s[1] + v * 0.35], [s[0] + u * (i % 2 ? 0.8 : 1), s[1] + v * (i % 2 ? 0.8 : 1)]], i % 2 ? '#ffd45e' : '#ffae42', 2.6)).join('') + [[-6, -44], [38, -36], [64, -10], [58, 14], [18, 38], [-10, 30], [84, -30], [32, 66]].map(([u, v]) => circ(s[0] + u, s[1] + v, 2, '#fff0b0')).join('') + circ(...s, 10, '#fffbe0'); },
    alt: '工廠裡，一位戴面罩和手套的工人正在焊接金屬，火花四散',
    o: ["A worker is putting out a fire with a hose.", "Some sheets of metal are being loaded onto a cart.", "A worker is wearing a face shield while welding.", "Some candles are being lit on a workbench."], a: 2,
    zh: '工人戴著面罩，手上的焊槍冒出火花，所以是 wearing a face shield while welding（戴著面罩焊接）。weld 是「焊接」。看到火花很容易想到 fire，但 put out a fire 是「滅火」。wearing 表示「穿戴著」的狀態，不是正在戴上（putting on）。' },

  { id: 'd17', lv: 4,
    draw() { const X = [40, 128, 216], W = 84, T = 78, H = 42; let s = '';
      X.forEach((x) => { s += rect(x, T - 6, W, 4 * H + 12, '#7e8ba3', 3); for (let i = 0; i < 4; i++) s += rect(x + 4, T + i * H, W - 8, H - 4, '#a9b5c9', 2) + rect(x + W / 2 - 13, T + i * H + 20, 26, 5, '#5a6781', 2) + rect(x + W / 2 - 11, T + i * H + 8, 22, 8, '#f3f5f8', 1); });
      const x = 128, y = T + H, tabs = [C.red, C.yellow, C.green, C.blue, C.orange, C.purple];
      const dr = rect(x + 4, y, W - 8, H - 4, '#38425a') + poly([[x + 6, y + 10], [x + W - 6, y + 10], [x + W + 4, y + 38], [x - 4, y + 38]], '#56627c') + tabs.map((c, i) => { const v = y + 4 + i * 4.8, e = i * 1.5; return rect(x + 9 - e, v, W - 18 + e * 2, 22, i % 2 ? '#f1dca6' : '#f8e9c0', 1, 'stroke="#c9ad6b" stroke-width=".8"') + rect(x + 12 + (i * 23) % 54, v - 5, 16, 7, c, 1); }).join('') + poly([[x + 6, y + 8], [x - 5, y + 36], [x - 1, y + 36], [x + 9, y + 8]], '#7e8ba3') + poly([[x + W - 6, y + 8], [x + W + 5, y + 36], [x + W + 1, y + 36], [x + W - 9, y + 8]], '#7e8ba3') + rect(x - 6, y + 34, W + 12, 46, '#b9c4d6', 3, 'stroke="#7e8ba3" stroke-width="2"') + rect(x + W / 2 - 15, y + 57, 30, 6, '#5a6781', 2) + rect(x + W / 2 - 13, y + 43, 26, 9, '#f3f5f8', 1) + rect(x - 2, y + 80, W + 4, 7, 'rgba(40,50,70,.22)');
      return K.indoor('#efe9dc', '#c6b18e', 236) + ell(170, 252, 146, 6, 'rgba(40,50,70,.18)') + s + dr + K.plant(80, 72, 0.9, C.teal) + rect(226, 60, 62, 12, C.red, 1) + rect(232, 50, 54, 10, C.blue, 1) + K.windowF(318, 40, 66, 90) + K.plant(350, 258, 1.7); },
    alt: '辦公室裡一排檔案櫃，中間那個櫃子有一個抽屜開著，裡面有資料夾，沒有人',
    o: ["Some files are being removed from a drawer.", "A cabinet is being moved through a doorway.", "Some folders have been scattered on the floor.", "One of the cabinet drawers has been left open."], a: 3,
    zh: '三個檔案櫃裡只有一個抽屜開著，沒有人在旁邊，所以是 has been left open（一直開著沒關）。Part 1 沒有人的圖，聽到 is being / are being 加動作幾乎都不對。scattered 是「散落」，但地板上是乾淨的。drawer 是「抽屜」。' },

  { id: 'd18', lv: 4,
    draw() { const ch = (x, y, c) => line([[x - 17, y], [x - 14, y - 38]], '#8d97a8', 3.5) + line([[x + 19, y], [x + 15, y - 38]], '#8d97a8', 3.5) + path(`M${x + 20} ${y - 40} L${x - 15} ${y - 40} Q${x - 20} ${y - 40} ${x - 21} ${y - 46} L${x - 27} ${y - 82}`, 'none', `stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"`);
      const st = (x, n, c, c2) => ell(x, 238, 30, 5, 'rgba(40,50,70,.18)') + Array.from({ length: n }, (_, i) => ch(x + i * 1.5, 238 - i * 13, i % 2 ? c2 : c)).join('');
      return K.indoor('#e9e4ee', '#cfae80', 222) + rect(0, 150, 400, 5, '#d3cbdd') + K.windowF(236, 24, 124, 92) + circ(60, 56, 22, '#fff', `stroke="${C.dark}" stroke-width="4"`) + line([[60, 42], [60, 56], [70, 62]], C.ink, 3) + st(82, 6, C.blue, '#6796d0') + st(168, 7, C.blue, '#6796d0') + st(254, 5, C.blue, '#6796d0') + K.plant(350, 252, 1.6); },
    alt: '空的活動室裡，藍色椅子一張一張疊起來，靠牆放成三疊，沒有人',
    o: ["Some chairs have been stacked along a wall.", "Some chairs are being arranged in a circle.", "Some chairs have been placed around a table.", "Some chairs are being carried up the stairs."], a: 0,
    zh: '椅子疊成三疊，沿著牆放，所以是 have been stacked along a wall。stack 是「整齊地疊起來」，倉庫、教室的圖常考。畫面裡沒有人，也沒有桌子，所以 being arranged、being carried 和 around a table 都不對。' },

  { id: 'd19', lv: 5,
    draw() { let b = ''; for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) b += rect(54 + i * 33, 24 + r * 32, 25, 21, (i * 3 + r) % 5 ? C.glass : '#d9eef6', 1);
      const row = (y, d, k, cs) => cs.map((c, i) => c ? carF(d[0] + i * d[1], y, c, k) : '').join('');
      return rect(0, 0, 400, 300, C.sky) + K.cloud(24, 30, 0.6) + rect(44, 12, 312, 162, '#c8b9a6') + rect(38, 8, 324, 8, '#a89883', 2) + b + rect(176, 144, 48, 30, '#8fb6c8') + rect(199, 144, 2, 30, '#fff') + rect(166, 138, 68, 7, C.dark, 2) + K.tree(20, 178, 0.75) + K.tree(380, 178, 0.75) + rect(0, 172, 400, 8, '#b7d39f') + rect(0, 180, 400, 120, C.road) + rect(0, 178, 400, 4, '#e3e5ea') + Array.from({ length: 8 }, (_, i) => line([[34 + i * 48, 184], [30 + i * 48.6, 218]], '#f4f4f0', 2.5)).join('') + row(213, [58, 48], 0.68, [C.red, C.white, C.blue, C.dark, C.yellow, C.white, C.teal]) + Array.from({ length: 6 }, (_, i) => line([[22 + i * 72, 240], [16 + i * 74, 292]], '#f4f4f0', 3)).join('') + row(284, [56, 73], 1.02, [C.teal, C.orange, C.dark, C.red, C.blue]); },
    alt: '辦公大樓前面的停車場停滿好幾排車，沒有人',
    o: ["All of the parking spaces are unoccupied.", "An office building overlooks a parking area.", "Some vehicles are being towed out of a garage.", "A row of trees is being trimmed near a building."], a: 1,
    zh: '大樓就在停車場後面，窗戶正對著停車場，所以用 overlook（俯瞰、面向），主詞可以是建築物。unoccupied 是「沒人用的、空的」，但車位都停滿了。樹雖然在圖裡，可是沒有人在修剪（trim）；tow 是「拖吊」。' },

  { id: 'd20', lv: 5,
    draw() { const R = 17, dx = 128, dy = -34; let s = ''; const cs = ['#8fa3b8', '#9db0c4', '#879bb1'];
      for (let r = 0; r < 4; r++) for (let i = 0; i < 5 - r; i++) { const x = 74 + i * R * 2 + r * R, y = 250 - r * R * 1.74, c = cs[(i + r) % 3]; s += line([[x, y], [x + dx, y + dy]], '#6d8097', R * 2) + line([[x - 1, y - 1.5], [x + dx - 1, y + dy - 1.5]], c, R * 2 - 5) + line([[x - 3, y - 9], [x + dx - 3, y + dy - 9]], 'rgba(255,255,255,.35)', 3) + circ(x, y, R, '#c9d4e0', 'stroke="#6d8097" stroke-width="1.5"') + circ(x, y, R - 5, '#3f4b60'); }
      const f = Array.from({ length: 11 }, (_, i) => rect(i * 40 - 4, 104, 5, 96, '#8d97a8')).join('') + Array.from({ length: 42 }, (_, i) => line([[i * 12 - 60, 112], [i * 12 + 24, 196]], 'rgba(141,151,168,.6)', 1) + line([[i * 12 + 24, 112], [i * 12 - 60, 196]], 'rgba(141,151,168,.6)', 1)).join('') + rect(0, 106, 400, 5, '#8d97a8') + rect(0, 194, 400, 4, '#8d97a8');
      return K.outdoor('#cbb48c', 196) + K.cloud(80, 40) + K.cloud(290, 56, 0.8) + K.tree(40, 196, 1.1) + K.tree(330, 196, 1.2) + K.tree(372, 196, 0.9) + f + ell(210, 262, 160, 12, 'rgba(70,50,30,.2)') + s + rect(50, 262, 14, 8, C.woodD) + rect(222, 262, 14, 8, C.woodD) + cone(350, 272, 1.2) + cone(24, 282, 1.2); },
    alt: '戶外的圍欄旁邊，水管整齊地堆成金字塔形，沒有人',
    o: ["Some pipes are being lowered into the ground.", "A section of a fence has been knocked over.", "Lengths of pipe have been piled next to a fence.", "Some lumber is propped against a truck."], a: 2,
    zh: '一根根水管堆在圍欄旁邊，所以是 have been piled next to a fence。lengths of pipe 是「一段一段的管子」，length 在這裡是單位。圍欄好好地立著，沒有倒（knocked over）；lumber 是「木材」，propped against 是「斜靠在」，圖裡都沒有。' },
];
