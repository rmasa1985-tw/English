import * as K from './scene-kit.js';
const { C, person: P, rect, circ, ell, poly, line, path, at } = K;
const R = Math.PI / 180;
// 讓手碰到指定的點：t0 / t1 = [x, y, 手肘方向]，算出手臂角度再畫人
const M = (o, t0, t1) => {
  const { hip: [hx, hy], k = 1, face = 1, view = 'side', lean = 0 } = o, side = view === 'side';
  const nx = hx + Math.sin(lean * R) * 46 * k * face, ny = hy - Math.cos(lean * R) * 46 * k;
  const arms = [...(o.arms || [[8, 12], [-8, 4]])];
  [t0, t1].forEach((t, i) => {
    if (!t) return;
    const d = side ? face : [1, -1][i], sx = side ? nx : nx + d * 13 * k, sy = ny + 6 * k;
    const dx = (t[0] - sx) * d / k, dy = (t[1] - sy) / k, D0 = Math.hypot(dx, dy), D = Math.min(D0, 40.8);
    if (D0 > 43 && globalThis.process) console.warn('reach', JSON.stringify(o.hip), i, D0.toFixed(1));
    const b = Math.atan2(dx, dy), A = Math.acos(Math.max(-1, Math.min(1, (441 + D * D - 400) / (42 * D)))) * (t[2] || 1), u = b - A;
    const ex = Math.sin(u) * 21, ey = Math.cos(u) * 21;
    arms[i] = [u / R, Math.atan2(Math.sin(b) * D - ex, Math.cos(b) * D - ey) / R];
  });
  return P({ ...o, arms });
};
const stand = (G, k) => G - 62 * k;
const SIT = [[88, 2], [80, 4]];
const metal = '#8d97a8';
// 影印機：左邊緣 x、地面 y
const copier = (x, y, { lid = false, open = false } = {}) =>
  rect(x + 6, y - 6, 12, 6, C.ink) + rect(x + 102, y - 6, 12, 6, C.ink) + rect(x, y - 92, 120, 87, '#e4e8ee', 4) + rect(x, y - 98, 120, 16, '#b7c0ce', 3)
  + (open ? rect(x + 10, y - 74, 72, 60, C.ink, 2) + circ(x + 32, y - 52, 11, metal) + circ(x + 32, y - 52, 4, C.ink) + circ(x + 56, y - 38, 13, C.grey) + circ(x + 56, y - 38, 5, C.ink) + rect(x + 16, y - 24, 60, 5, C.orange) + poly([[x + 82, y - 74], [x + 108, y - 66], [x + 108, y - 4], [x + 82, y - 14]], '#f4f6f9', `stroke="${metal}" stroke-width="2"`)
    : [0, 1, 2].map((i) => rect(x + 8, y - 72 + i * 21, 104, 17, '#f4f6f9', 2, `stroke="#aab4c3"`) + rect(x + 48, y - 66 + i * 21, 24, 4, metal, 2)).join(''))
  + (lid ? poly([[x + 112, y - 100], [x + 120, y - 97], [x + 92, y - 154], [x + 84, y - 151]], '#7d889b') + rect(x + 34, y - 101, 78, 4, '#bfe9f5') : rect(x + 28, y - 112, 90, 14, '#7d889b', 3))
  + rect(x + 2, y - 104, 26, 7, C.dark, 2) + circ(x + 9, y - 104, 3, C.green) + circ(x + 18, y - 104, 3, C.red)
  + poly([[x + 120, y - 66], [x + 152, y - 74], [x + 152, y - 69], [x + 120, y - 60]], metal) + poly([[x + 120, y - 71], [x + 148, y - 80], [x + 148, y - 75], [x + 120, y - 66]], '#fff', `stroke="${C.grey}"`);
const toolbox = (x, y, c = C.red) => rect(x - 24, y - 24, 48, 24, c, 3) + rect(x - 24, y - 17, 48, 3, 'rgba(0,0,0,.25)') + line([[x - 10, y - 24], [x - 10, y - 33], [x + 10, y - 33], [x + 10, y - 24]], C.dark, 3.5) + rect(x - 4, y - 19, 8, 7, C.yellow, 1);
const wrench = (x, y, rot = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${rect(-3.5, -20, 7, 42, metal, 3)}${path('M-13 -40 L-13 -25 Q-10 -14 0 -14 Q10 -14 13 -25 L13 -40 L6 -36 L6 -26 L-6 -26 L-6 -36z', metal)}</g>`;
const bucket = (x, y, c = C.blue) => path(`M${x - 15} ${y - 28} Q${x} ${y - 52} ${x + 15} ${y - 28}`, 'none', `stroke="${C.dark}" stroke-width="2.5"`) + poly([[x - 17, y - 28], [x + 17, y - 28], [x + 13, y], [x - 13, y]], c) + ell(x, y - 28, 17, 4, '#e8f6fb');
const bricks = (x, y, w, rows, { bw = 26, bh = 12, step = 0 } = {}) => { let s = ''; for (let r = 0; r < rows; r++) { const x0 = x + r * step, x1 = x + w, yy = y - (r + 1) * bh; s += rect(x0, yy, x1 - x0, bh, '#e2d3c4'); for (let u = x0 - (r % 2 ? bw / 2 : 0); u < x1; u += bw) { const a = Math.max(u, x0), b = Math.min(u + bw - 2, x1); if (b - a > 2) s += rect(a, yy + 1, b - a, bh - 2, (Math.round(u) + r) % 3 ? '#c4694f' : '#b45a43', 1); } } return s; };
const clock = (x, y) => circ(x, y, 14, '#fff', `stroke="${C.dark}" stroke-width="3"`) + line([[x, y - 8], [x, y], [x + 6, y + 3]], C.ink, 2);
const flask = (x, y, c, k = 1) => at(x, y, path('M-5 -36 L5 -36 L5 -22 L16 0 L-16 0 L-5 -22z', '#eef8fc', `stroke="${metal}" stroke-width="1.5"`) + path('M-9 -13 L9 -13 L15 -1 L-15 -1z', c), k);
const crane = (x, y) => rect(x - 4, y - 165, 8, 165, '#d9a93a') + rect(x - 40, y - 168, 150, 6, '#d9a93a') + line([[x - 40, y - 166], [x, y - 188], [x + 108, y - 166]], '#d9a93a', 2) + line([[x + 85, y - 164], [x + 85, y - 125]], C.dark, 2) + rect(x + 76, y - 125, 18, 10, metal);
const frame = (x, y, w, h) => { let s = ''; for (let u = 0; u <= 3; u++) s += rect(x + u * (w - 7) / 3, y - h, 7, h, '#b3b9c4'); for (let v = 1; v <= 3; v++) s += rect(x, y - h * v / 3, w, 7, '#a3aab7'); return s; };

export default [
  { id: 'a1', lv: 1,
    draw() { const G = 268, k = 1.3, p = M({ hip: [170, stand(G, k)], k, lean: 10, top: C.teal, hair: 'bald', skin: 1, legs: [[16, 6], [-14, -14]] }, [222, 166], [210, 132]);
      return K.indoor() + K.door(62, 215, 140) + K.windowF(285, 50, 80, 70) + K.plant(370, 226) + K.shade(175, 272, 50)
        + line([[208, 122], [250, 251]], C.woodD, 5) + poly([[242, 246], [258, 241], [280, 266], [246, 272]], C.yellow) + line([[250, 252], [259, 268]], '#b98a25', 1.5) + line([[256, 249], [270, 266]], '#b98a25', 1.5)
        + ell(306, 270, 20, 5, '#8c7f70') + circ(294, 264, 3.5, '#8c7f70') + circ(310, 263, 4.5, '#a49684') + circ(327, 267, 2.5, '#8c7f70') + p.svg; },
    alt: '一個人拿著長柄掃把在走廊掃地，前面有一小堆灰塵',
    o: ["He's fixing a broken door.", "He's sweeping the floor.", "He's sleeping on a sofa.", "He's painting a wall white."], a: 1,
    zh: '他雙手握著掃把，把灰塵掃成一堆，所以是 sweeping the floor（掃地）。sleeping 和 sweeping 聽起來很像，要小心分辨。門雖然在後面，但沒有人在修。sweep 是「掃」，用拖把「拖地」則是 mop the floor。' },
  { id: 'a2', lv: 1,
    draw() { const p = M({ hip: [190, 212], k: 1.4, view: 'front', hair: 'long', hairC: '#5a3a28', top: C.pink }, [219, 128], [152, 192]);
      return K.indoor('#e3ecf1') + K.windowF(40, 40, 90, 80) + K.shelf(335, 190, 90, 130, 3) + p.svg
        + `<g transform="translate(${p.hands[0][0] - 1} ${p.hands[0][1] - 3}) rotate(-8) scale(1.7)">${rect(-3.5, -9, 7, 18, C.ink, 2)}</g>` + circ(p.hands[0][0] + 3, p.hands[0][1] + 3, 6, K.SKIN[0])
        + [10, 17].map((r) => path(`M${234 + r / 2} ${126 - r} Q${240 + r} 126 ${234 + r / 2} ${126 + r}`, 'none', `stroke="${C.blue}" stroke-width="2.5" stroke-linecap="round"`)).join('')
        + rect(60, 197, 280, 10, C.woodD, 2) + rect(70, 207, 260, 93, C.wood) + rect(84, 220, 70, 62, '#c99665', 2) + rect(246, 220, 70, 62, '#c99665', 2) + K.monitor(290, 197, 1.1) + K.cup(110, 197, C.yellow, 1.3); },
    alt: '一位長髮女士坐在辦公桌後面，把手機貼在耳朵上講電話',
    o: ["She's talking on the phone.", "She's walking to the window.", "She's taking a photograph outdoors.", "She's putting books on a shelf."], a: 0,
    zh: '她把手機貼在耳邊，所以是 talking on the phone（講電話）。talking 和 walking 的母音很接近，walking 是走路，可是她坐在桌子後面。講電話固定用介系詞 on：on the phone。' },
  { id: 'a3', lv: 1,
    draw() { const G = 268, k = 1.3, hy = stand(G, k), p = M({ hip: [150, hy], k, top: C.orange, bottom: C.blue, hair: 'short', skin: 2, legs: [[24, 8], [-20, -32]] }, [190, 172], [196, 174]);
      return K.indoor('#e9e6df', '#c9ccd2') + K.shelf(320, 232, 130, 175, 4, 'boxes') + K.shade(155, 272, 50) + K.box(196, 178, 58, 48) + p.svg; },
    alt: '一位男士在倉庫裡雙手抱著一個紙箱往前走',
    o: ["The man is opening a box.", "The man is carrying a chair.", "The man is sitting on a box.", "The man is carrying a box."], a: 3,
    zh: '他雙手抱著箱子往前走，所以是 carrying a box（搬箱子）。carrying a chair 動作對、東西不對；opening a box 東西對、動作不對。carry 是「拿著、搬著」走，Part 1 很常出現。' },
  { id: 'a4', lv: 2,
    draw() { const G = 258, k = 1.25, p = M({ hip: [98, stand(G, k)], k, top: C.purple, skirt: true, bottom: C.ink, hair: 'bun', skin: 0 }, [146, 112], null);
      const a = P({ hip: [215, 306], k: 1.25, view: 'back', top: C.green, hair: 'short', arms: [[10, -6], [10, -6]] }), b = P({ hip: [318, 306], k: 1.25, view: 'back', top: C.orange, hair: 'long', hairC: '#7a4a2c', arms: [[10, -6], [10, -6]] });
      return K.indoor('#eef0ea') + K.board(262, 34, 210, 130) + line([[185, 52], [185, 146], [345, 146]], C.ink, 3)
        + [[200, 34, C.blue], [235, 50, C.teal], [270, 64, C.yellow], [305, 82, C.red]].map(([x, h, c]) => rect(x, 145 - h, 22, h, c)).join('') + K.shade(100, 262, 42) + p.svg + line([[146, 112], [196, 104]], C.woodD, 3) + a.svg + b.svg + rect(186, 276, 58, 40, C.woodD, 6) + rect(289, 276, 58, 40, C.woodD, 6); },
    alt: '一位女士拿著指示棒指著白板上的長條圖，兩個人背對我們坐著聽',
    o: ["She's erasing a large whiteboard.", "She's handing out some papers.", "She's pointing at a chart.", "She's hanging a picture on the wall."], a: 2,
    zh: '她伸手用指示棒指著白板上的長條圖，所以是 pointing at a chart。erase the whiteboard 是擦白板，但她手上不是板擦，圖也還在。point at / point to 是「指著」；chart 是圖表，graph 也很常用。' },
  { id: 'a5', lv: 2,
    draw() { const G = 270, k = 1.32, hy = stand(G, k), p = M({ hip: [150, hy], k, top: C.ink, bottom: C.ink, hair: 'short', skin: 3, legs: [[10, 4], [-10, -8]] }, [200, 160], null), q = M({ hip: [250, hy], k, face: -1, top: C.red, skirt: true, bottom: C.dark, hair: 'ponytail', hairC: '#8a5a30', legs: [[8, 2], [-8, -6]] }, [200, 160], null);
      return K.indoor('#e8eef0') + K.windowF(45, 38, 90, 80) + K.windowF(265, 38, 90, 80) + K.plant(40, 236, 1.2) + K.plant(366, 236, 1.2, C.teal) + K.shade(150, 274, 45) + K.shade(250, 274, 45) + q.svg + p.svg + ell(200, 160, 9, 6.5, K.SKIN[0]) + line([[196, 157], [204, 157]], '#d79a78', 1.5) + line([[196, 161], [204, 161]], '#d79a78', 1.5); },
    alt: '兩個人在辦公室裡面對面握手',
    o: ["They're shaking hands in an office.", "They're washing their hands at a sink.", "They're waving to each other from a distance.", "They're moving a desk across the room."], a: 0,
    zh: '兩個人面對面、手握在一起，就是 shaking hands（握手），注意 hands 用複數。washing their hands 也有 hands，可是畫面裡沒有水槽。waving 是揮手，手要舉起來，而且他們離得很近。' },
  { id: 'a6', lv: 2,
    draw() { const G = 268, k = 1.3, p = M({ hip: [118, stand(G, k)], k, top: C.yellow, bottom: C.dark, hair: 'long', hairC: '#2c2c34', lean: 6 }, [160, 164], [176, 160]);
      return K.indoor('#e6ebe6') + K.board(90, 40, 90, 55) + K.paper(66, 66, 20, 26, -4) + K.paper(98, 66, 20, 26, 5) + K.windowF(280, 34, 80, 70) + K.shade(120, 272, 46) + copier(150, 268, { lid: true })
        + poly([[172, 166], [212, 166], [222, 158], [184, 158]], '#fff', `stroke="${metal}" stroke-width="1.5"`) + p.svg; },
    alt: '一位女士掀開影印機的蓋子放上文件，影好的紙從旁邊出來',
    o: ["She's making coffee in a kitchen.", "She's closing an office window.", "She's making copies on a machine.", "She's throwing away some paper."], a: 2,
    zh: '她站在影印機前把紙放到玻璃面上，旁邊有紙印出來，所以是 making copies（影印）。copies 和 coffee 開頭很像，是多益最愛的陷阱。影印也可以說 photocopying a document。' },
  { id: 'a7', lv: 2,
    draw() { const hook = (x, y) => circ(x, y, 3, C.ink);
      const hammer = rect(-3.5, -4, 7, 62, C.wood, 2) + path('M-20 -14 L12 -14 Q20 -14 22 -4 L12 -4 L-20 -4z', C.dark, ''), saw = path('M-14 0 h28 v16 h-28z M-7 5 h14 v6 h-14z', C.red, 'fill-rule="evenodd"') + poly([[-13, 16], [13, 16], [4, 80], [-8, 80]], C.grey) + line(Array.from({ length: 13 }, (_, i) => [(i % 2 ? 9 : 13) - i * 0.6, 18 + i * 5]), metal, 2);
      const driver = rect(-6, 0, 12, 26, C.orange, 4) + rect(-2, 26, 4, 34, metal) + rect(-3.5, 56, 7, 6, metal);
      const pliers = line([[-9, 54], [-9, 34], [4, 18], [2, 2]], C.blue, 6) + line([[9, 54], [9, 34], [-4, 18], [-2, 2]], C.blue, 6) + line([[4, 18], [2, 2]], metal, 6) + line([[-4, 18], [-2, 2]], metal, 6) + circ(0, 20, 4, C.ink);
      return K.indoor('#dfe3e0', '#b9b2a6') + rect(50, 28, 300, 126, '#c99f6c', 3, `stroke="${C.woodD}" stroke-width="4"`) + Array.from({ length: 36 }, (_, i) => circ(68 + (i % 12) * 24, 44 + Math.floor(i / 12) * 46, 1.6, '#8f623c')).join('')
        + at(100, 66, hammer) + hook(100, 50) + at(155, 48, saw) + hook(155, 47) + wrench(205, 84, 0, 1.3) + hook(205, 46) + at(252, 54, driver) + hook(252, 52) + at(302, 54, pliers) + hook(302, 53)
        + K.table(200, 270, 300, 72) + rect(90, 188, 90, 10, '#e0bd8b', 1) + rect(102, 179, 90, 9, '#d2a970', 1) + rect(270, 170, 28, 28, C.teal, 2) + ell(284, 170, 14, 4, C.white); },
    alt: '工作檯上方的牆板掛著槌子、鋸子、扳手、螺絲起子和鉗子，沒有人',
    o: ["Some tools are lying on the floor.", "Some tools are hanging on the wall.", "Some pictures are hanging on the wall.", "Some wood is being cut."], a: 1,
    zh: '槌子、鋸子、扳手都掛在牆上，所以是 hanging on the wall。工具不是散在地上。Some wood is being cut 是「有人正在鋸木頭」，可是畫面裡根本沒有人；看到 being + 過去分詞，就要找有沒有人正在做。' },
  { id: 'a8', lv: 2,
    draw() { const G = 270, k = 1.25, hy = stand(G, k), p = M({ hip: [150, hy], k, top: C.blue, bottom: C.ink, hair: 'cap', skin: 1, legs: [[12, 6], [-10, -12]] }, [192, 166], [196, 168]), q = M({ hip: [264, hy], k, face: -1, top: C.green, skirt: true, bottom: C.purple, hair: 'long', hairC: '#6b3f26' }, [222, 166], [218, 168]);
      return K.outdoor('#c8ccc6', 226) + at(20, 238, rect(-60, -110, 118, 98, '#f4f1ea', 5) + rect(-60, -70, 118, 8, C.orange) + circ(28, -10, 15, C.ink) + circ(28, -10, 6, C.grey))
        + rect(212, 0, 188, 226, '#d9b99a') + rect(236, 84, 74, 146, '#fff') + rect(242, 90, 62, 140, '#6d5a50') + poly([[304, 90], [340, 100], [340, 242], [304, 230]], C.red) + circ(333, 170, 3, C.yellow) + rect(226, 228, 100, 8, '#aeb2ae') + K.plant(375, 250, 1.1)
        + K.shade(150, 274, 42) + K.shade(264, 274, 42) + K.box(207, 176, 44, 36) + q.svg + p.svg; },
    alt: '戴帽子的送貨員在門口把一個箱子交給一位女士',
    o: ["A man is loading boxes into a van.", "A woman is locking the front door.", "A woman is watering some plants.", "A man is handing a box to a woman."], a: 3,
    zh: '兩個人的手都在同一個箱子上，送貨員正把它交給女士。hand 當動詞是「遞給」：hand A to B＝把 A 遞給 B。左邊雖然有貨車，但沒有人在裝貨（loading）；門是開著的，也沒有人在鎖門。' },
  { id: 'a9', lv: 3,
    draw() { const back = (x) => rect(x - 21, 128, 42, 46, C.blue, 8) + rect(x - 3, 170, 6, 14, C.dark);
      const front = (x) => rect(x - 3, 246, 6, 26, C.dark) + line([[x - 18, 280], [x, 270], [x + 18, 280]], C.dark, 5) + rect(x - 25, 238, 50, 12, '#3b6aa6', 5) + rect(x - 23, 188, 46, 52, C.blue, 9) + rect(x - 16, 195, 32, 36, 'rgba(255,255,255,.14)', 6);
      return K.indoor('#eceee8', '#cfc4b4', 200) + K.board(200, 24, 170, 78) + K.windowF(18, 34, 72, 84) + K.plant(364, 204, 1.3) + [130, 200, 270].map(back).join('') + ell(200, 268, 150, 14, 'rgba(40,50,70,.14)')
        + rect(120, 200, 14, 66, C.woodD) + rect(266, 200, 14, 66, C.woodD) + ell(200, 198, 142, 32, C.woodD) + ell(200, 192, 142, 32, C.wood) + ell(200, 189, 126, 25, '#c99665') + [110, 200, 290].map(front).join(''); },
    alt: '空的會議室，一張大桌子旁邊排了一圈椅子，牆上有白板',
    o: ["Some chairs are stacked in the corner.", "Some chairs have been placed around a table.", "Some people are seated around a table.", "A table is being carried out of the room."], a: 1,
    zh: '椅子已經圍著桌子排好，用 have been placed（已經被放好）表示結果，不需要有人在場。people are seated 只差在有沒有人，但會議室是空的。椅子也沒有疊起來（stacked）。around a table 是「圍著桌子」。' },
  { id: 'a10', lv: 3,
    draw() { const k = 1.15, p = M({ hip: [200, 131], k, view: 'back', top: C.orange, bottom: C.blue, hair: 'short', legs: [[3, 1], [3, 1]] }, [226, 42, -1], [174, 42, -1]);
      return K.indoor('#e9e4da', '#c4bcae', 226) + rect(0, 0, 400, 18, '#fbfaf6') + rect(0, 17, 400, 3, 'rgba(60,50,40,.2)') + rect(120, 20, 160, 12, metal, 2) + rect(128, 32, 144, 8, '#fff6c9', 3, `stroke="${C.yellow}"`)
        + K.door(60, 226, 145) + K.shelf(345, 228, 80, 120, 3, 'boxes') + ell(200, 278, 64, 7, 'rgba(40,50,70,.16)')
        + line([[178, 170], [146, 268]], '#b78d2a', 5) + line([[222, 170], [254, 268]], '#b78d2a', 5) + line([[172, 168], [158, 280]], C.yellow, 8) + line([[228, 168], [242, 280]], C.yellow, 8) + [206, 230, 254].map((y, i) => rect(167 - i * 3, y, 66 + i * 6, 7, C.yellow, 1)).join('') + rect(168, 164, 64, 8, C.yellow, 2)
        + p.svg + toolbox(306, 276); },
    alt: '一位工人站在梯子上，雙手伸向天花板的燈',
    o: ["A worker is standing on a ladder to change a light.", "A worker is walking up a flight of stairs.", "A worker is carrying a ladder through a doorway.", "A worker is putting boxes on a shelf."], a: 0,
    zh: '工人站在梯子上，兩隻手在換天花板的燈管，所以是 standing on a ladder to change a light。change a light 是「換燈」。梯子是 ladder，樓梯是 stairs，a flight of stairs 是「一段樓梯」，別混在一起。梯子是站著用的，沒有人在搬它。' },
  { id: 'a11', lv: 3,
    draw() { const G = 270, k = 1.3, p = M({ hip: [120, stand(G, k)], k, top: '#fbfcfe', bottom: C.dark, hair: 'bun', skin: 2, lean: 22, legs: [[8, 2], [-8, -4]] }, [190, 166], [196, 172]);
      const mic = line([[178, 124], [208, 158]], C.ink, 12) + line([[174, 119], [183, 129]], metal, 9) + line([[206, 156], [211, 162]], metal, 8) + path('M200 134 Q240 142 234 182', 'none', `stroke="${C.ink}" stroke-width="9"`) + rect(194, 170, 42, 5, C.dark, 1) + rect(196, 182, 50, 8, C.ink, 3);
      return K.indoor('#d9e8ea', '#c7ced4') + rect(250, 40, 130, 7, C.woodD) + flask(275, 40, C.purple, .8) + rect(300, 14, 12, 26, C.teal, 2) + rect(318, 10, 12, 30, C.orange, 2) + flask(355, 40, C.green, .8) + K.windowF(30, 34, 76, 74) + K.shade(120, 274, 44)
        + rect(160, 190, 226, 9, '#f5f7fa', 2) + rect(168, 199, 210, 74, '#8fa3b5') + [0, 1, 2].map((i) => rect(174 + i * 68, 206, 62, 60, '#a4b6c6', 2) + rect(196 + i * 68, 212, 18, 4, C.dark, 2)).join('') + mic
        + flask(280, 190, C.blue) + rect(310, 164, 58, 6, C.wood) + rect(310, 184, 58, 6, C.wood) + rect(312, 166, 4, 22, C.woodD) + rect(362, 166, 4, 22, C.woodD) + [0, 1, 2].map((i) => rect(322 + i * 13, 152, 8, 34, '#eef8fc', 3, `stroke="${metal}"`) + rect(323 + i * 13, 168, 6, 17, [C.red, C.yellow, C.green][i], 2)).join('') + p.svg; },
    alt: '穿白袍的研究人員彎腰看顯微鏡，桌上有燒瓶和試管',
    o: ["A lab worker is pouring liquid into a flask.", "A lab worker is wiping off a counter.", "A lab worker is looking into a microscope.", "A lab worker is reaching up to a shelf."], a: 2,
    zh: '研究人員彎著腰，眼睛靠在顯微鏡上，所以是 looking into a microscope（也可以說 through）。燒瓶（flask）放在桌上，沒有人在倒液體，pouring 是只聽到熟悉物品就選的陷阱。microscope 是顯微鏡。' },
  { id: 'a12', lv: 3,
    draw() { const G = 270, k = 1.3, p = M({ hip: [118, stand(G, k)], k, top: C.orange, bottom: C.blue, hair: 'helmet', skin: 1, lean: 14, legs: [[26, 8], [-22, -34]] }, [164, 178], [168, 180]);
      return K.outdoor('#d3bd98', 214) + K.cloud(60, 40) + crane(250, 214) + frame(270, 214, 130, 120) + K.shade(200, 276, 110)
        + ell(240, 164, 36, 20, '#b9b0a4') + ell(236, 156, 20, 14, '#c8c0b4') + line([[272, 210], [292, 252]], C.dark, 6) + line([[222, 208], [216, 272]], C.dark, 6) + poly([[192, 164], [292, 164], [270, 212], [214, 212]], C.green) + rect(189, 160, 106, 7, '#48804c', 2) + line([[156, 176], [214, 200]], C.woodD, 6)
        + circ(293, 254, 19, C.ink) + circ(293, 254, 8, C.grey) + p.svg; },
    alt: '戴安全帽的工人在工地推著裝滿沙子的獨輪推車',
    o: ["A worker is putting on a hard hat.", "A worker is digging a hole in the ground.", "A worker is climbing onto a crane.", "A worker is pushing a wheelbarrow."], a: 3,
    zh: '工人雙手握著把手往前推，那種一個輪子的推車叫 wheelbarrow。安全帽（hard hat）已經戴在頭上了，要說 wearing；putting on 是「正在戴上」的動作。wear 和 put on 的差別是 Part 1 的經典考點。' },
  { id: 'a13', lv: 3,
    draw() { const G = 266, p = M({ hip: [132, 196], k: 1.05, top: C.green, bottom: C.dark, hair: 'helmet', skin: 0, legs: [[80, 10], [76, 14]] }, [166, 168], [168, 170]);
      return K.indoor('#e4e2dc', '#c3c6cc') + K.shelf(60, 226, 96, 190, 4, 'boxes') + K.windowF(250, 24, 110, 46) + K.shade(150, 270, 72)
        + rect(98, 200, 20, 10, C.ink, 3) + rect(100, 160, 8, 44, C.ink, 3) + p.svg
        + path('M84 212 Q84 202 96 202 L150 202 L162 214 L196 214 L196 252 L84 252z', C.orange) + rect(84, 230, 112, 5, 'rgba(0,0,0,.18)') + line([[92, 204], [98, 104], [182, 104], [194, 214]], C.ink, 5) + line([[180, 214], [168, 172]], C.dark, 4) + line([[160, 176], [176, 168]], C.ink, 4)
        + circ(108, 252, 16, C.ink) + circ(108, 252, 7, C.grey) + circ(180, 252, 16, C.ink) + circ(180, 252, 7, C.grey)
        + rect(203, 84, 6, 176, C.dark) + rect(212, 84, 6, 176, C.dark) + rect(201, 84, 20, 6, C.dark) + rect(216, 178, 5, 34, C.ink) + rect(216, 207, 84, 6, C.ink)
        + rect(226, 196, 78, 4, C.woodD) + rect(226, 203, 78, 4, C.woodD) + [228, 262, 294].map((x) => rect(x, 199, 8, 6, C.woodD)).join('') + K.box(246, 196, 36, 32) + K.box(284, 196, 36, 32) + K.box(265, 164, 36, 32); },
    alt: '有人在倉庫裡開堆高機，貨叉上抬著三個紙箱',
    o: ["Some boxes are being moved with a forklift.", "Some boxes are being opened by a worker.", "A forklift is being repaired in a garage.", "Some shelves are being put together."], a: 0,
    zh: '有人在開堆高機，箱子就在貨叉上，所以箱子「正在被搬動」：are being moved。forklift 是堆高機。箱子都是封好的，沒有人打開；堆高機正在使用，不是在修理（repaired）。put together 是「組裝」。' },
  { id: 'a14', lv: 3,
    draw() { const G = 272, k = 1.3, p = M({ hip: [108, stand(G, k)], k, top: C.red, bottom: C.ink, hair: 'short', hairC: '#7b5230', lean: 16, skin: 0 }, [166, 170], [160, 176]), q = P({ hip: [290, 195], k: 1.3, view: 'front', top: C.ink, hair: 'bun', skin: 2, arms: [[6, 2], [6, 2]] });
      return K.indoor('#efe7da') + clock(200, 50) + rect(236, 30, 110, 60, C.teal, 3) + K.lamp(40, 226, 130) + q.svg + K.shade(110, 276, 44)
        + rect(150, 188, 240, 98, '#d8b98f') + rect(142, 180, 254, 10, C.woodD, 2) + [160, 238, 316].map((x) => rect(x, 200, 68, 66, '#caa679', 2)).join('')
        + poly([[152, 181], [204, 181], [212, 172], [164, 172]], '#fff', `stroke="${metal}" stroke-width="1.5"`) + line([[176, 175], [202, 175]], metal, 1.5) + line([[172, 178], [198, 178]], metal, 1.5) + p.svg + line([[162, 154], [174, 176]], C.blue, 4) + circ(p.hands[0][0], p.hands[0][1], 6.5, K.SKIN[0])
        + K.monitor(355, 180, .95) + path('M226 180 a11 11 0 0 1 22 0z', C.yellow) + circ(237, 167, 2.5, C.dark); },
    alt: '訪客在接待櫃檯填表格，櫃檯後面站著一位接待人員',
    o: ["A visitor is waiting on a sofa.", "A visitor is filling out a form at a counter.", "The receptionist is answering the phone.", "The receptionist is handing over some keys."], a: 1,
    zh: '訪客拿著筆在櫃檯的紙上寫字，所以是 filling out a form（填表格）。fill out / fill in 都是「填寫」。接待人員（receptionist）只是站在櫃檯後面，沒有接電話，也沒有交出鑰匙。' },
  { id: 'a15', lv: 4,
    draw() { return K.indoor('#dcdfe2', '#b9bcc2') + rect(40, 40, 150, 171, '#aeb7c4') + Array.from({ length: 10 }, (_, i) => rect(40, 54 + i * 16, 150, 2, '#8f9aab')).join('') + rect(34, 34, 162, 8, C.dark) + K.shelf(335, 224, 100, 160, 4, 'boxes') + ell(195, 274, 120, 9, 'rgba(40,50,70,.18)')
        + line([[96, 246], [84, 130], [70, 126]], C.dark, 7) + rect(92, 244, 190, 10, C.blue, 2) + circ(116, 264, 10, C.ink) + circ(258, 264, 10, C.ink) + circ(116, 264, 4, C.grey) + circ(258, 264, 4, C.grey)
        + K.box(136, 244, 62, 48) + K.box(202, 244, 62, 48, '#c69a68') + K.box(250, 244, 28, 48) + K.box(140, 196, 58, 44, '#c69a68') + K.box(202, 196, 60, 44) + K.box(172, 152, 60, 40); },
    alt: '倉庫裡一台平板推車，上面整齊疊著六個封好的箱子，沒有人',
    o: ["Some boxes are being loaded onto a cart.", "Some boxes have been left open on the floor.", "Some boxes have been stacked on a cart.", "A cart has been tipped onto its side."], a: 2,
    zh: '箱子已經疊在推車上，用 have been stacked（已經疊好）表示結果。最容易上當的是 are being loaded：那是「正在被裝上去」，一定要看到有人在搬，畫面裡卻沒有人。have been 是做完了，are being 是正在做。' },
  { id: 'a16', lv: 4,
    draw() { const G = 274, k = 1.3, p = M({ hip: [185, stand(G, k)], k, view: 'back', top: C.yellow, bottom: C.green, hair: 'ponytail', hairC: '#4a2f22', legs: [[6, 2], [6, 2]] }, [236, 118, -1], null);
      const sq = (x, y) => rect(x - 24, y - 16, 48, 7, C.ink, 2) + line([[x, y - 10], [x, y + 9]], C.red, 6);
      return K.indoor('#e7e1d6') + rect(50, 22, 300, 168, '#fff', 3) + rect(58, 30, 284, 152, '#a9cbd8') + poly([[90, 182], [150, 30], [185, 30], [125, 182]], 'rgba(255,255,255,.25)') + rect(212, 30, 50, 72, '#e4f5fb')
        + [[70, 60], [84, 48], [96, 66], [78, 82], [104, 50], [118, 62], [90, 100], [112, 88], [280, 60], [300, 48], [312, 70], [290, 84], [324, 56], [326, 92], [304, 104], [280, 112]].map(([x, y], i) => circ(x, y, 7 + (i % 3) * 2, 'rgba(255,255,255,.85)')).join('') + rect(42, 188, 316, 9, '#d9d3c7', 2)
        + K.shade(185, 279, 46) + p.svg + sq(237, 110) + circ(p.hands[0][0], p.hands[0][1], 6.5, K.SKIN[0]) + bucket(300, 276); },
    alt: '一個人背對我們，用刮刀清潔一大片有泡沫的窗戶，地上有水桶',
    o: ["A window is being installed.", "A window has been left open.", "Some curtains are being hung.", "A window is being cleaned."], a: 3,
    zh: '有人拿著刮刀在刮玻璃上的泡沫，旁邊還有水桶，所以窗戶「正在被清潔」：is being cleaned。installed 是「安裝」，窗戶早就裝好了。這個句型的主詞是東西，不提是誰做的，聽的重點是最後那個過去分詞。' },
  { id: 'a17', lv: 4,
    draw() { return K.outdoor('#a7adb8', 196) + K.buildings(196, ['#c9b7a4', '#b5c1ce', '#d4c39c', '#b9a9b9']) + ell(200, 274, 130, 10, 'rgba(40,50,70,.25)')
        + rect(128, 232, 28, 42, C.ink, 5) + rect(244, 232, 28, 42, C.ink, 5) + rect(112, 46, 176, 186, '#f3f4f6', 4) + rect(122, 58, 156, 160, '#5a6272') + poly([[122, 218], [278, 218], [262, 200], [138, 200]], '#8a7a68') + poly([[122, 58], [138, 70], [138, 200], [122, 218]], '#4b5262') + poly([[278, 58], [262, 70], [262, 200], [278, 218]], '#4b5262')
        + K.box(166, 210, 48, 42) + K.box(222, 210, 56, 46, '#c69a68') + K.box(168, 168, 44, 36, '#c69a68') + K.box(224, 164, 46, 36)
        + poly([[112, 50], [58, 34], [58, 240], [112, 226]], '#dfe3e9', `stroke="${metal}" stroke-width="2.5"`) + poly([[288, 50], [342, 34], [342, 240], [288, 226]], '#dfe3e9', `stroke="${metal}" stroke-width="2.5"`) + line([[74, 60], [74, 218]], metal, 3) + line([[326, 60], [326, 218]], metal, 3) + rect(68, 130, 12, 18, C.dark, 2) + rect(320, 130, 12, 18, C.dark, 2)
        + rect(108, 226, 184, 12, C.dark, 2) + rect(114, 228, 16, 8, C.red, 1) + rect(270, 228, 16, 8, C.red, 1) + rect(180, 240, 40, 12, '#fff', 1); },
    alt: '從後面看一輛貨車，兩扇後門打開，裡面有紙箱，沒有人',
    o: ["The rear doors of a truck have been left open.", "Some boxes are being unloaded from a truck.", "Some boxes have been placed on the roof of a truck.", "The back of a truck is completely empty."], a: 0,
    zh: '貨車的兩扇後門都開著，have been left open 是「被打開後就一直開著」。rear 是「後面的」，等於 back。車上有箱子，但沒有人在卸貨，所以 are being unloaded 不對；裡面有貨，也不是 empty。' },
  { id: 'a18', lv: 4,
    draw() { const G = 268, k = 1.35, p = M({ hip: [158, G - 31 * k - 3], k, top: C.blue, bottom: C.ink, hair: 'cap', skin: 1, lean: 14, legs: [[84, 0], [0, -88]] }, [221, 196], [216, 210]);
      return K.indoor('#ece8df') + K.windowF(40, 36, 86, 76) + board0() + K.shade(165, 272, 70) + copier(225, 268, { open: true }) + p.svg + wrench(p.hands[0][0] + 10, p.hands[0][1] + 4, 100, 1) + circ(p.hands[0][0], p.hands[0][1], 6.5, K.SKIN[1]) + toolbox(62, 270); 
      function board0() { return K.board(270, 40, 90, 60) + K.paper(250, 70, 18, 24, -5) + K.paper(288, 70, 18, 24, 4); } },
    alt: '維修人員跪在打開的影印機前，拿著扳手修理，旁邊有工具箱',
    o: ["Some documents are being photocopied.", "Some equipment is being packed into a box.", "An office machine is being repaired.", "A toolbox is being carried down a hallway."], a: 2,
    zh: '維修人員跪在影印機前，前蓋打開，手上拿著扳手，所以機器「正在被修理」。看到影印機很容易選 photocopied，可是沒有人在影印文件。an office machine 是比較籠統的說法，多益常用這種大類別的字代替 copier。' },
  { id: 'a19', lv: 5,
    draw() { const one = (x, y) => rect(x, y, 26, 11, '#c4694f', 1, 'stroke="#e2d3c4" stroke-width="1.5"');
      return K.outdoor('#cdb890', 214) + K.cloud(70, 44) + K.cloud(290, 30, .8) + K.tree(36, 216, .9) + bricks(190, 264, 210, 11, { bw: 30, bh: 14 }) + bricks(250, 110, 150, 2, { bw: 30, bh: 14, step: 30 }) + ell(290, 268, 130, 7, 'rgba(40,50,70,.16)')
        + K.ladder(140, 272, 208, 22) + ell(62, 286, 62, 6, 'rgba(40,50,70,.16)') + [0, 1, 2, 3].map((i) => one(6 + i * 27, 273)).join('') + [0, 1, 2].map((i) => one(20 + i * 27, 261)).join('') + [0, 1].map((i) => one(33 + i * 27, 249)).join('') + bucket(236, 284, metal); },
    alt: '一把梯子斜靠在還沒蓋好的磚牆上，地上有一堆磚頭和水桶，沒有人',
    o: ["A ladder is lying flat on the ground.", "Bricks are being laid to build a wall.", "Scaffolding has been erected along a building.", "A ladder is propped against a brick wall."], a: 3,
    zh: '梯子斜靠著磚牆，be propped against 是「斜靠在…上」，和 be leaning against 意思差不多。牆還沒蓋好，但沒有人在砌磚，所以 are being laid 不對（lay bricks 是砌磚）。scaffolding 是鷹架，畫面裡沒有。' },
  { id: 'a20', lv: 5,
    draw() { const k = 1.3, y = 214, mk = (x, o, a, b) => M({ hip: [x, y], k, view: 'front', top: '#f7f9fb', apron: C.teal, mask: '#cfe3ee', ...o }, a, b);
      const items = [24, 82, 141, 200, 259, 318, 376];
      const p = mk(82, { hair: 'cap', skin: 1 }, [101, 180], [63, 180]), q = mk(200, { hair: 'cap', skin: 3 }, [219, 180], [181, 180]), r = mk(318, { hair: 'cap', skin: 0 }, [337, 180], [299, 180]);
      return K.indoor('#dfe6ea', '#c1c7cf') + rect(0, 26, 400, 10, metal) + [70, 200, 330].map((x) => rect(x - 1.5, 0, 3, 40, C.dark) + poly([[x - 24, 52], [x + 24, 52], [x + 12, 38], [x - 12, 38]], C.dark) + rect(x - 18, 52, 36, 4, '#fff3b8')).join('')
        + [p, q, r].map((m) => m.svg).join('')
        + rect(0, 196, 400, 8, C.ink) + rect(0, 204, 400, 20, C.dark) + Array.from({ length: 14 }, (_, i) => circ(15 + i * 29, 214, 7, C.grey) + circ(15 + i * 29, 214, 2.5, C.ink)).join('') + [40, 200, 360].map((x) => rect(x - 6, 224, 12, 58, metal) + rect(x - 14, 280, 28, 5, C.dark)).join('')
        + items.map((x) => K.box(x, 196, 34, 26)).join('') + [p, q, r].map((m, i) => m.hands.map((h) => circ(h[0], h[1], 6.5, K.SKIN[[1, 3, 0][i]])).join('')).join(''); },
    alt: '三位戴帽子和口罩的工人站在輸送帶後面處理產品',
    o: ["A conveyor belt has been left unattended.", "Workers are stationed along a conveyor belt.", "Workers are lined up to enter a building.", "Products are being arranged in a display case."], a: 1,
    zh: '三位工人各自站在輸送帶旁的位置，be stationed 是「被安排在某個崗位」，along 是「沿著」。unattended 是「沒有人看管」，剛好和畫面相反。lined up 是排隊，他們是面對輸送帶工作，不是等著進門。' },
];
