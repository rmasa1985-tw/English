// game.js：世界、規則、互動、存檔。美術都在 art.js。
'use strict';
if (!window.GAME_OK) throw new Error('資料沒讀完整，先不開始'); // 見 index.html
{
const LAND_PAID = [0, 500, 2000];                                          // 第四版擴地付過的錢，升級時退還。島、海岸、地塊都在 world.js
const wild = (x, y) => { const c = cidOf(x, y); return !!c && !S.open[c]; };
const openable = c => !!PLOTS[c] && !S.open[c] && PLOTS[c].nei.some(k => S.open[k]);
const plot = c => PLOTS[c];
const $ = id => document.getElementById(id), now = () => Date.now();
const iso = (x, y) => [(x - y) * 16, (x + y) * 8], key = (x, y) => x + ',' + y, unkey = k => k.split(',').map(Number);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.random() * a.length | 0], rnd = (a, b) => a + Math.random() * (b - a);
const LOT = [4, 4, 5, 4], DOOR = [6, 8];                                   // 房子預留地（最大的房子那麼大）、門口那一格
let HOUSE = HOUSES[0], HX = 5, HY = 5;                                     // 現在的房子，由 setHouse 更換
const LH = [2.6, 18.2];                                                    // 燈塔
// ── 體力：耕作、餵動物和開墾會用掉，每分鐘恢復 1 點（關掉遊戲也會）。每開墾一塊地，上限加 5 ─────
const STA0 = 100, STA_MIN = 1, POTION = { name: '體力藥劑', cost: 30, give: 50 };
const staMax = () => STA0 + 5 * Math.max(0, Object.keys(S.open).length - START.length);
const tired = n => { if (S.sta >= n) return false; tasks = []; task = null; me.path = []; toast(n > 1 ? `開墾要 ${n} 體力，現在只有 ${Math.floor(S.sta)}。休息一下，或打開背包喝體力藥劑` : '沒有體力了。休息一下，或打開背包喝體力藥劑'); return true; };
// ── 存檔內容 ─────────────────────────────────────────
const fresh = () => {
  const items = {}; for (let y = 8; y < 20; y++) items[key(6, y)] = 'path';
  items['7,9'] = 'path';
  for (let y = 9; y < 11; y++) for (let x = 8; x < 11; x++) items[key(x, y)] = 'bed';
  Object.assign(items, { '4,9': 'rose', '10,7': 'blue', '5,11': 'lamp', '5,17': 'lamp' });
  return { v: 1, t: 0, coins: 40, items, crops: {}, look: { sex: 0, skin: 0, eyes: 1, clothes: 0, color: 0, hair: 0, hairColor: 0, hat: 1 }, goal: 0, prog: 0, rev: 2, silver: 0, bank: {}, hoe: 0, home: 0, build: 0, room: [], rod: 0, bait: [0, 0, 0, 0], fish: {}, tank: [], built: {}, prize: {}, wall: 0, floor: 0, bag: { water: 10, feed: 4, spray: 2, snack: 2, potion: 1, toy: 1, brush: 2, soap: 1, hay: 5 }, land: 0, sta: STA0, crate: [], words: 0, map: 2, lv: 1, boat: 0, pick: 0, gem: {}, gems: [], mine: null, mined: [], sack: {}, isle: {}, trip: null, pave: {}, idle: {}, stall: '', deal: { d: 0, m: 1, n: 0, b: 0 }, open: Object.fromEntries(START.map(k => [k, 1])), study: 0, sold: { d: 0, n: {} }, store: {}, keep: null, work: {}, goods: {}, pets: {}, steps: {}, recent: Object.keys(CROPS).slice(0, 7), own: {}, seen: {}, pals: ['rabbit'], seed: 'carrot', got: {}, clock: .12, sound: false };
};
let S = fresh(), look = person(S.look);
// ── 英文時數解鎖：學得越久，能買的越多，學滿 GOAL_H 小時全部解鎖。一開始就有的東西不鎖 ─────────
// 沒有接上英文 App 的版本不鎖。越後面的建築和寵物也越貴，金幣才會一直有用。
const GOAL_H = 100, NEED = {}, FREE = ['coop', 'chick', 'planter'], EARLY = { pshiba: .5, porangecat: 1, pcorgi: 2, ...DREAM }, SOON = { cowshed: .5, sheepfold: .75, ranch: 1, silo: 1, stable: 2 };      // EARLY：特別提早開放的寵物，也不漲價
for (const [t, all, n] of [['c', CROPS, 7], ['b', ITEMS, 12], ['p', ANIMALS, 5]]) {
  for (const k in EARLY) if (k[0] === t && all[k.slice(1)]) NEED[k] = EARLY[k];
  const l = Object.keys(all).slice(n).filter(k => !FREE.includes(k) && !EARLY[t + k] && k !== 'ranch').sort((a, b) => all[a].cost - all[b].cost);
  const base = t === 'b' ? Object.fromEntries(Object.keys(SOON).map(k => [k, all[k].cost])) : {};
  l.forEach((k, i) => { const r = (i + 1) / l.length, h = GOAL_H * r ** 1.4; NEED[t + k] = h < 1 ? Math.max(1, Math.round(h * 12)) / 12 : Math.round(h * 2) / 2; if (t !== 'c') all[k].cost = Math.round(all[k].cost * (1 + 1.6 * r) / 10) * 10; });
  for (const k in base) { NEED['b' + k] = SOON[k]; all[k].cost = base[k]; }      // SOON：牛、羊、馬和飼料塔提早開放，照原價
}
const hrs = h => h < 1 ? `${Math.max(1, Math.ceil(h * 60 - 1e-6))} 分鐘` : `${Math.ceil(h * 10 - 1e-6) / 10} 小時`;
const had = (t, k) => t === 'c' ? S.got[k] : t === 'b' ? S.built[k] : S.pets[k];
const lock = (t, k) => ENGLISH && NEED[t + k] && !had(t, k) && S.study < NEED[t + k] * 3600 ? NEED[t + k] : 0;      // 還鎖著就回傳要學幾小時
const lockMsg = (name, h) => `${name}要學滿 ${hrs(h)}英文才會解鎖，再學 ${hrs(h - S.study / 3600)}就好`;
const opened = sec => Object.values(NEED).filter(h => h * 3600 <= sec).length;
// 同一種作物一天賣太多會跌價，多種幾種比較划算
const today = () => Math.floor((now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
function market(k, base = CROPS[k]?.sell) { const d = today(); if (d > S.sold.d) S.sold = { d, n: {} }; else if (S.sold.d > d + 1) S.sold.d = d; const n = S.sold.n[k] || 0; return Math.max(1, Math.round(base * (n < 12 ? 1 : n < 30 ? .6 : .3))); }      // 日期往前走才歸零，調時鐘再調回來沒有好處
const BIG = it => it.cat !== '基本';                                        // 大建築收回是放進倉庫，再擺不用錢；基本的小東西退全額
// 升級：coop → coop2 → coop3，每一級都是獨立的建築（圖鑑分開收、可以收進倉庫）。只能從低一級升上來，不能直接買
const UP_PAY = [0, 0, .8, 1.5], baseOf = v => ITEMS[v]?.base || v, lvOf = v => ITEMS[v]?.lv || 1, nextOf = v => { const n = baseOf(v) + (lvOf(v) + 1); return ITEMS[n] ? n : null; };
for (const [k, i] of Object.entries(ITEMS)) if (BIG(i) && levelable(k)) for (const lv of [2, 3]) { let art; ITEMS[k + lv] = { ...i, name: `${i.name} ${lv} 級`, cost: Math.max(80, Math.round(i.cost * UP_PAY[lv] / 10) * 10), base: k, lv, make: i.make && { ...i.make, feed: i.make.feed * lv } }; Object.defineProperty(ITEMS[k + lv], 's', { enumerable: true, configurable: true, get: () => art ||= levelArt(k, lv) }); }

// ── 地形：先畫成一張大圖 ───────────────────────────────────
const GX = -600, GY = -190, FOAM = 6, CW = 256, CH = 192, chunks = new Map(); let tick = 0;      // GX、GY 只用來讓花草長在和以前一樣的位置
const RGB = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const SEA = ['#8fd6e6', '#62bfe0', '#469fd6', '#3683c4', '#2c6db0'].map(RGB), PLK = ['#d7a878', '#c79564', '#b58255', '#8a5f42'].map(RGB), WET = RGB('#d3b987'), PSH = RGB('#7a543d');
function paintChunk(a, b) {
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const g = cv.getContext('2d'), im = g.createImageData(CW, CH), D = im.data, X0 = a * CW, Y0 = b * CH, px = [], foam = [...Array(FOAM)].map(() => []), glint = [];
  for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) {
    const X = X0 + i + .5, Y = Y0 + j + .5, x = (X / 16 + Y / 8) / 2, y = (Y / 8 - X / 16) / 2, gi = X0 + i - GX, gj = Y0 + j - GY, by = bayer(gi, gj), [d, I] = near(x, y); let c, q;
    if (d > -1 && (q = pierOf(x, y)) && d > -.9) { const ew = q.dock[2] - q.dock[0] > 3, u = ew ? y : x, v = ew ? x : y, e = v * 4 % 1; c = Math.abs(e) < .16 ? PLK[3] : u % 1 < .06 && u > (ew ? q.dock[1] : q.dock[0]) + .5 ? PLK[2] : PLK[hash(Math.floor(v * 4), Math.floor(u)) * 3 | 0]; }
    else if (d > -.4 && pierOf(x - .3, y - .3)) c = PSH;
    else if (d > 9.5) { c = SEA[4]; if (hash(gi >> 2, gj) > .9925) c = SEA[3]; }
    else if (d > 0) {
      const n = noise(x * .8, y * .8) * 1.6; let w = clamp(Math.floor((d + n + by * .7 - .5) * .62), 0, 4); if (hash(gi >> 2, gj) > .9925) w = Math.max(0, w - 1); c = SEA[w];
      if (d < 1.4) for (let f = 0, v = I.id === 'home' && y > 8 ? 3 : y * 2.2, m = noise(x * 2.2, v), m2 = noise(x * 3, v * 1.4 + 5); f < FOAM; f++) { const e = .32 + Math.sin(f / FOAM * 6.283) * .2 + (m - .5) * .3; if (Math.abs(d - e) < .055 || Math.abs(d - e - .5) < .03 && m2 > .45) foam[f].push(i, j); }
    } else {
      const T = THEME[I.id], sl = sandLine(x, y);
      if (d > sl) { const n = noise(x * 1.6, y * 1.6) + (by - .5) * .35; c = d > -.28 ? I.id === 'snow' || I.id === 'moon' ? T.A[0] : WET : T.A[n < .4 ? 0 : n < .72 ? 1 : 2]; if (hash(gi, gj) > .994) c = T.A[0]; }
      else {
        const n = noise(x * .45, y * .45) * .75 + noise(x * 1.7, y * 1.7) * .35 + (by - .5) * .16; c = T.G[n < .34 ? 0 : n < .56 ? 1 : n < .84 ? 2 : 3]; if (d > sl - .16) c = T.G[0]; if (I.id === 'home') { const w = FX.snowAt(x, y, by); if (w) c = w; }
        const h = hash(gi, gj); if (h > .9965) px.push(i, j, 0, T); else if (h < .0009) px.push(i, j, 1 + (h * 1e5 | 0) % 3, T);
      }
    }
    if (d > 1.2 && hash(gi, gj + 7) > .99985) glint.push([X0 + i, Y0 + j, hash(gj, gi) * 6.28]);
    const k = (j * CW + i) * 4; D[k] = c[0]; D[k + 1] = c[1]; D[k + 2] = c[2]; D[k + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  for (let n = 0; n < px.length; n += 4) { const [i, j, t, th] = px.slice(n, n + 4); if (!t) { g.fillStyle = th.tuft; g.fillRect(i, j, 1, 2); g.fillRect(i + 2, j + 1, 1, 1); g.fillRect(i - 1, j + 1, 1, 1); } else { g.fillStyle = th.dots[t - 1]; g.fillRect(i - 1, j, 3, 1); g.fillRect(i, j - 1, 1, 3); g.fillStyle = t === 2 ? '#e79a3c' : '#ffd65c'; g.fillRect(i, j, 1, 1); } }
  const waves = foam.some(f => f.length) ? foam.map(f => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; const q = c.getContext('2d'); q.fillStyle = '#f4fcff'; for (let n = 0; n < f.length; n += 2) q.fillRect(f[n], f[n + 1], 1, 1); return c; }) : null;
  return { c: cv, waves, glint, t: 0 };
}
function chunkAt(a, b, now) { const k = a + ',' + b; let c = chunks.get(k); if (!c && now) { chunks.set(k, c = paintChunk(a, b)); if (chunks.size > 60) { let o = null; for (const [q, v] of chunks) if (!o || v.t < o[1].t) if (v !== c) o = [q, v]; chunks.delete(o[0]); } } if (c) c.t = tick; return c; }
const WILD = (() => { const c = document.createElement('canvas'); c.width = 32; c.height = 16; const g = c.getContext('2d'); for (let j = 0; j < 15; j++) { const w = j < 8 ? 2 * (j + 1) : 2 * (15 - j); g.fillStyle = j % 2 ? 'rgba(38,66,90,.34)' : 'rgba(38,66,90,.26)'; g.fillRect(16 - w, j, w * 2, 1); } return c; })();
const TREESHADE = (() => { const c = document.createElement('canvas'); c.width = 28; c.height = 14; return c; })();

// ── 固定物件：樹林、房子切條、燈塔 ─────────────────────────────
const solid = new Set(), fixed = [];
const shadow = (g, x, y, rx, a = .2) => { g.fillStyle = `rgba(38,49,90,${a})`; const ry = rx * .45; for (let j = -Math.ceil(ry); j <= ry; j++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (j / ry) ** 2)) * rx); g.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2, 1); } };
shadow(TREESHADE.getContext('2d'), 14, 7, 12);
let stands = [];                                                           // 馬沙和花花站的位置和店面，還有五座島的礦洞
// 神秘礦洞：每座島一座，放在離小屋或碼頭最遠的角落。家鄉島選西北角。擺了東西的格子會避開
const CAVE = {}; { const deepIn = (x, y) => shore(x + .5, y + .5) < -1.2 && !sand(x + .5, y + 1) && !sand(x + .5, y + .5) && !isPier(x + .5, y + .5);
  for (const id in ISLE) { const [u, v] = id === 'home' ? [-12, -12] : ISLE[id].fish, near1 = id === 'home' ? 1 : -1; CAVE[id] = ISLE[id].plots.flatMap(c => PLOTS[c].tiles).filter(([x, y]) => [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1], [x + 1, y + 2]].every(([a, b]) => isleAt(a + .5, b + .5) === id && cidOf(a, b) && deepIn(a, b)) && Object.values(PLOTS).every(q => Math.hypot(q.sign[0] - x - 1, q.sign[1] - y - 1) > 2.4)).sort((a, b) => near1 * (Math.hypot(a[0] - u, a[1] - v) - Math.hypot(b[0] - u, b[1] - v))); } }
const caveAt = id => CAVE[id].find(([x, y]) => stallTiles(x, y).every(([a, b]) => { const k = key(a, b); return !S.items[k] && !S.crops[k] && !S.pave[k] && !occ.has(k) && !inLot(a, b) && !walls.has(k); }));
function plantWorld() {                                                    // 重排樹林、木牌、還沒開墾的地（每開墾一塊再叫一次）
  fixed.length = 0; solid.clear(); const isOpen = (x, y) => { const c = TILE.get(x + ',' + y); return !!c && !!S.open[c]; };
  const signs = Object.keys(PLOTS).filter(openable).map(c => PLOTS[c].sign);
  const caves = Object.keys(ISLE).map(caveAt).filter(Boolean), byCave = (x, y) => caves.some(([a, b]) => x >= a - 1 && x < a + 6 && y >= b - 1 && y < b + 6 && x + y < a + b + 9);      // 洞口前面不長樹，才看得到
  const deep = (x, y, c) => { for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) if (isOpen(x - a, y - b)) return false; return !openable(c); };      // 後面 4 格內有開墾好的地，就只長矮草，免得擋住
  for (const q of Object.values(PLOTS)) { if (S.open[q.id]) continue; const T = THEME[q.isl], ready = openable(q.id);
    for (const [x, y] of q.tiles) {
      const [X, Y] = iso(x + .5, y + .5), r = hash(x, y); if (shore(x + .5, y + .5) > -.3) continue; const beach = sand(x + .5, y + 1.6) || sand(x + .5, y + .5); if (byCave(x, y)) continue;
      if (signs.some(([a, b]) => x + .5 > a - 1.2 && x + .5 < a + 2.6 && y + .5 > b - 1.2 && y + .5 < b + 2.6)) continue; if (r > (beach ? .3 : .8)) continue; const ox = (hash(y, x) - .5) * 8 | 0, i = r * 90 | 0, palmy = beach && q.isl === 'coco' && r < .16;
      if (beach && !palmy) { fixed.push({ s: WEED[2 + i % 2], x: X + ox, y: Y + 2, d: Y }); continue; }
      if (r < .62 && !ready && deep(x, y, q.id)) { const s = q.isl === 'home' ? TREES[noise(x * .3, y * .3) > .52 ? 3 + i % 2 : i % 3] : T.tree(i); fixed.push({ s, x: X + ox, y: Y + 2, d: Y, flip: r * 40 % 1 > .5, sh: 1, home: q.isl === 'home' }); }
      else fixed.push({ s: (T.weed || WEED)[[0, 1, 0, 1, 4, 2, 0, 1, 3][i % 9]], x: X + ox, y: Y + 3, d: Y, flip: r * 40 % 1 > .5 });
    } }
  for (const n of signs) { const [X, Y] = iso(...n); fixed.push({ s: SIGN, x: X, y: Y + 3, d: Y + 6 }); }
  const [lx, ly] = iso(...LH); fixed.push({ s: LIGHTHOUSE, x: lx, y: ly + 5, d: ly, sh: 2 }); for (const k of ['2,17', '2,18', '1,18', '1,17', '3,18', '2,19']) solid.add(k);
  setStall();
}
// 兩家店：在家附近各找 2×2 的空地，加上前面老闆站的那一格。找到就記住，不會搬來搬去。都擺滿了，選單的「商店」照樣找得到
const stallTiles = (x, y) => [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1], [x + 1, y + 2]];
function setStall() {
  stands = []; const free = (x, y) => stallTiles(x, y).every(([a, b]) => isleAt(a, b) === 'home' && buildable(a, b) && !walls.has(key(a, b)) && !solid.has(key(a, b)) && !S.items[key(a, b)] && !occ.has(key(a, b)) && !(a === DOOR[0] && b === DOOR[1]));
  for (const [slot, who, N] of [['stall', 'trader', TRADER], ['stall2', 'flora', FLORA]]) {
    let at = /^-?\d+,-?\d+$/.test(S[slot]) ? unkey(S[slot]) : null; if (at && !free(...at)) at = null;
    if (!at) { let m = 1e9; for (let y = -8; y < 20; y++) for (let x = -8; x < 40; x++) if (S.open[cidOf(x, y)] && Math.abs(x - 6) + Math.abs(y - 13) < 24 && x !== 5 && free(x, y)) { const d = Math.hypot(x - 4, y - 13); if (d < m) { m = d; at = [x, y]; } } }
    if (!at) continue; S[slot] = key(...at); const [x, y] = at; for (const [a, b] of stallTiles(x, y)) solid.add(key(a, b));
    const [X, Y] = iso(x, y); stands.push({ who, N, at, x: x + 1.5, y: y + 2.5, X, Y, d: iso(x + 1, y + 1)[1] });
  }
  for (const id in ISLE) { const at = caveAt(id); if (!at) continue; const [x, y] = at, [X, Y] = iso(x, y); for (const [a, b] of stallTiles(x, y)) solid.add(key(a, b)); stands.push({ who: 'mine', isl: id, N: MINE_AT[id], at, x: x + 1.5, y: y + 2.5, X, Y, d: iso(x + 1, y + 1)[1] }); }
}
// 換房子：重切直條、重算擋路的格子和影子
let strips = [], houseShade = null; const walls = new Set();
function setHouse(n) {
  S.home = clamp(n | 0, 0, HOUSES.length - 1); HOUSE = HOUSES[S.home]; [HX, HY] = HOUSE.at; const { W, D } = HOUSE, [hx, hy] = iso(HX, HY);
  walls.clear(); for (let x = 0; x < W; x++) for (let y = 0; y < D; y++) walls.add(key(HX + x, HY + y));
  strips = []; for (let i = 0; i < HOUSE.pix.w; i += 6) { const c = (i + 3 - HOUSE.ox) / 16, x = Math.min(W, D + c), yy = Math.min(D, W - c); strips.push({ strip: i, x: hx - HOUSE.ox + i, y: hy - HOUSE.oy, d: hy + Math.min(iso(x, D)[1], iso(W, yy)[1]) }); }
  houseShade = document.createElement('canvas'); houseShade.width = 190; houseShade.height = 90; const g = houseShade.getContext('2d'); g.fillStyle = 'rgba(38,49,90,.2)';       // 影子（菱形往右下推）
  for (let j = 0; j < 90; j++) for (let i = -80; i < 110; i++) { const x = (i / 16 + j / 8) / 2, y = (j / 8 - i / 16) / 2; if (x > -.1 && x < W + .7 && y > -.1 && y < D + .35) g.fillRect(i + 80, j, 1, 1); }
}
const inLot = (x, y) => x >= LOT[0] && x < LOT[0] + LOT[2] && y >= LOT[1] && y < LOT[1] + LOT[3];
const land = (x, y) => { const c = cidOf(x, y); return !!c && !!S.open[c]; };
const blocked = (x, y) => !land(x, y) || solid.has(key(x, y)) || walls.has(key(x, y)) || occ.has(key(x, y)) || !!ITEMS[S.items[key(x, y)]]?.block;
// 佔好幾格的建築：S.items 只記最後面那一格，其他格查 occ
let occ = new Map(); const root = k => occ.get(k) || (S.items[k] ? k : null);
const spread = (v, x, y) => { const { w = 1, d = 1 } = ITEMS[v] || {}, l = []; for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) l.push([x + a, y + b]); return l; };
const corner = (v, x, y) => { const { w = 1, d = 1 } = ITEMS[v] || {}; return [x - (w >> 1), y - (d >> 1)]; };
function freeSpot(x, y) { let b = [6.5, 9.5], m = 1e9; const X = Math.floor(x), Y = Math.floor(y); for (let j = Y - 26; j < Y + 27; j++) for (let i = X - 26; i < X + 27; i++) if (!blocked(i, j)) { const d = Math.hypot(i + .5 - x, j + .5 - y); if (d < m) { m = d; b = [i + .5, j + .5]; } } return b; }
const buildable = (x, y) => land(x, y) && !inLot(x, y) && !solid.has(key(x, y)) && !isPier(x + .5, y + .5) && !sand(x + .5, y + 1) && !sand(x + .5, y + .5);

// ── 角色與尋路 ───────────────────────────────────────
const me = { x: 6.5, y: 9.5, dir: 0, walk: 0, path: [], act: 0, tool: null, tx: 0, ty: 0 };
let tasks = [], building = false, brush = 'path', keys = new Set(), dirty = false, acted = false;
function route(x0, y0, goal) {                                              // 廣度優先，8 方向，不切角
  x0 = Math.floor(x0); y0 = Math.floor(y0); const from = new Map([[key(x0, y0), null]]), q = [[x0, y0]];
  for (let i = 0; i < q.length; i++) {
    const [x, y] = q[i];
    if (goal(x, y)) { const p = []; for (let k = key(x, y); k && from.get(k); k = from.get(k)) p.unshift(unkey(k)); return p; }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const u = x + a, v = y + b, k = key(u, v); if (from.has(k) || blocked(u, v) || a && b && (blocked(u, y) || blocked(x, v))) continue; from.set(k, key(x, y)); q.push([u, v]); }
  }
  return null;
}
const dirOf = (dx, dy) => { const X = dx - dy, Y = (dx + dy) * .5 * 1.6, a = Math.atan2(X, Y); return (Math.round(a / (Math.PI / 4)) + 8) % 8; };
function doTask(t) {
  const c = t.pal ? [Math.floor(t.pal.x), Math.floor(t.pal.y)] : [t.x, t.y], near = t.go ? 0 : 1;
  const bt = t.b && ITEMS[S.items[t.b]], [bx, by] = t.b ? unkey(t.b) : [], p = route(me.x, me.y, t.wild ? (x, y) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (cidOf(x + a, y + b) === t.wild) return true; return false; } : bt ? (x, y) => x >= bx - 1 && x <= bx + bt.w && y >= by - 1 && y <= by + bt.d : (x, y) => Math.max(Math.abs(x - c[0]), Math.abs(y - c[1])) <= near);
  if (!p) { toast(isleAt(c[0], c[1]) !== isleAt(me.x, me.y) ? '那在另一座島上，打開「地圖」坐船過去' : '走不到那裡。被擋住的話，可以用鏟子收起來'); return false; } me.path = p; return true;
}
let task = null;
function push(t, add) { if (!add) { tasks = []; task = null; me.path = []; } if (!tasks.some(o => o.x === t.x && o.y === t.y && !o.pal)) tasks.push(t); }

// ── 作物規則：濕土才會長，一次澆水撐一半的生長時間 ─────────────────
// 長到 1/3 要肥料、2/3 要農藥（看 CROPS 的 need）。沒給只會停下來等，不會枯死
const wetFor = k => CROPS[k].time / 2 + 1, ripe = c => c.g >= CROPS[c.k].time;
const stage = c => c.g < 1 && !c.w ? 0 : ripe(c) ? 4 : 1 + Math.min(2, c.g / CROPS[c.k].time * 3 | 0);
const lack = c => { const s = CROPS[c.k], p = c.g / s.time + 1e-9; return s.need > 0 && !c.f && p >= 1 / 3 ? 'feed' : s.need > 1 && !c.b && p >= 2 / 3 ? 'spray' : null; };
const capOf = c => { const s = CROPS[c.k]; return s.need > 0 && !c.f ? s.time / 3 : s.need > 1 && !c.b ? s.time * 2 / 3 : s.time; };
const HOE_COST = 50, SUPPLY = { water: { name: '水', cost: 10, n: 10, s: CAN }, feed: { name: '肥料', cost: 15, n: 5, s: BAG }, spray: { name: '農藥', cost: 25, n: 5, s: SPRAY }, hay: { name: '飼料', cost: 50, n: 5, s: HAY }, snack: { name: '點心', cost: 15, n: 5, s: SNACK } };
let sprinkled = new Set();
function recalc() { occ = new Map(); for (const [k, v] of Object.entries(S.items)) if (ITEMS[v].w) for (const [a, b] of spread(v, ...unkey(k))) occ.set(key(a, b), k); sprinkled = new Set(); for (const [k, v] of Object.entries(S.items)) if (v === 'sprink') { const [x, y] = unkey(k); for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) sprinkled.add(key(x + a, y + b)); } }
function grow(dt) { const m = staMax(); if (S.sta < m) S.sta = Math.min(m, S.sta + dt * STA_MIN / 60); for (const k in S.work) S.work[k] = Math.min(S.work[k] + dt, ITEMS[S.items[k]].make.time); for (const [k, c] of Object.entries(S.crops)) { if (ripe(c)) continue; if (sprinkled.has(k)) c.w = wetFor(c.k); const d = Math.max(0, Math.min(dt, c.w > 0 || sprinkled.has(k) ? capOf(c) - c.g : 0, sprinkled.has(k) ? dt : c.w)); c.g += d; if (!sprinkled.has(k)) c.w = Math.max(0, c.w - d); if (c.w < 1e-6) c.w = 0; } }     // 停下來等的時候，土不會乾
const todo = k => { const c = S.crops[k]; return c ? (ripe(c) ? 'cut' : lack(c) || (c.w <= 0 ? 'water' : null)) : isBed(S.items[k]) ? 'plant' : null; };
function useTile(x, y) {
  const k = key(x, y), w = todo(k), c = S.crops[k], [X, Y] = iso(x + .5, y + .5); if (!w || tired(1)) return;
  me.dir = dirOf(x + .5 - me.x, y + .5 - me.y) || me.dir; me.act = .38; me.tx = X; me.ty = Y; me.tool = null;
  if (SUPPLY[w]) { if (!S.bag[w]) { toast(`${SUPPLY[w].name}用完了，在下面點一下就能買`); if (drawer !== 'farm') { drawer = 'farm'; tray(); } return; } S.bag[w]--; tray(); }
  if (w === 'plant') { const s = CROPS[S.seed]; if (S.coins < s.cost) { toast(`金幣不夠買${s.name}種子。${POOR}`); tasks = []; return; } S.coins -= s.cost; S.crops[k] = { k: S.seed, g: 0, w: 0 }; delete S.idle[k]; beep(320, .07); burst(X, Y, '#a87850', 6); hit('plant', S.seed); }
  if (w === 'water') { c.w = wetFor(c.k); if (!c.g) c.g = .01; me.tool = CAN; beep(620, .12, 'sine', 420); burst(X, Y - 4, '#8cc8f5', 10); hit('water'); }
  if (w === 'feed' || w === 'spray') {
    const s = SUPPLY[w]; if (w === 'feed') c.f = 1; else c.b = 1; me.tool = s.s; beep(w === 'feed' ? 380 : 760, .1, 'sine', 520); burst(X, Y - 5, w === 'feed' ? '#c99a5b' : '#bff0e4', 10); hit(w, c.k);
  }
  if (w === 'cut') { const s = CROPS[c.k]; const pay = market(c.k), n = S.sold.n[c.k] = (S.sold.n[c.k] || 0) + 1; delete S.crops[k]; stash(pay, X, Y - 14, 'c_' + c.k); if (n === 12 || n === 30) toast(`今天${s.name}賣太多，價錢變低了，換別種試試`); burst(X, Y - 6, Object.values(s.pal)[0], 9); beep(660, .08); setTimeout(() => beep(990, .12), 70); S.got[c.k] = (S.got[c.k] || 0) + 1; hit('cut', c.k); }
  S.sta -= 1; staBar(); save();
}
// ── 養殖和工坊：養動物的吃飼料（要先買，或用飼料塔做），其他的直接付材料費。過一段時間來收，關掉遊戲也會繼續做 ─────────────
const EATS = new Set(['coop', 'cowshed', 'sheepfold', 'pigsty', 'duckfarm', 'stable', 'ranch', 'hutch', 'goatpen', 'alpacafarm', 'turkeyfarm', 'ostrichfarm', 'fishpond']), eats = v => EATS.has(baseOf(v)), hayOf = v => eats(v) ? Math.max(1, Math.round(ITEMS[baseOf(v)].make.feed / 10)) * lvOf(v) : 0, SILO = 6;      // 一份飼料 10 金幣；飼料塔一次做 SILO 份
const ready = k => { const m = ITEMS[S.items[k]]?.make; return m ? S.work[k] === undefined ? 'fill' : S.work[k] >= m.time ? 'take' : 'wait' : null; };
function useBuild(k) {
  const v = S.items[k], it = ITEMS[v]; if (!it) return; const m = it.make, [x, y] = unkey(k), [X, Y] = iso(x + it.w / 2, y + it.d / 2), st = ready(k), eat = hayOf(v), lv = lvOf(v), b = baseOf(v);
  me.dir = dirOf(x + it.w / 2 - me.x, y + it.d / 2 - me.y); me.act = .38; me.tool = null; if (!m) return toast(`${it.name}（${it.en}）`); if (st !== 'wait' && tired(1)) return;
  if (st === 'fill') {
    if (eat) { if (S.bag.hay < eat) { toast(`${it.name}要 ${eat} 份飼料，現在有 ${S.bag.hay} 份。在下面點「飼料」就能買`); if (drawer !== 'farm') { drawer = 'farm'; tray(); } return; } S.bag.hay -= eat; tray(); }
    else { if (S.coins < m.feed) return toast(`材料要 ${m.feed} 金幣，還差 ${m.feed - S.coins}`); S.coins -= m.feed; }
    S.sta -= 1; S.work[k] = 0; burst(X, Y - 10, '#c99a5b', 8); beep(380, .1, 'sine', 520); toast(`${eat ? `吃了 ${eat} 份飼料` : `買材料花了 ${m.feed} 金幣`}，${span(m.time)}後來收${lv > 1 ? ` ${lv} 份` : ''}${m.name}`); hud();
  } else if (st === 'take' && b === 'silo') { delete S.work[k]; S.sta -= 1; S.goods[b] = (S.goods[b] || 0) + 1; S.bag.hay += SILO * lv; floatText(`飼料 +${SILO * lv}`, X, Y - 24); burst(X, Y - 14, '#ffe27a', 9); beep(660, .08); toast(`做好 ${SILO * lv} 份飼料（animal feed），現在有 ${S.bag.hay} 份`); tray(); hit('make', b); }
  else if (st === 'take') { let pay = 0, drop = 0; for (let i = 0; i < lv; i++) { const p = market('b_' + b, m.sell), sn = S.sold.n['b_' + b] = (S.sold.n['b_' + b] || 0) + 1; pay += p; if (sn === 12 || sn === 30) drop = 1; stash(p, X, Y - 24 - i * 9, 'b_' + b); } delete S.work[k]; S.sta -= 1; S.goods[b] = (S.goods[b] || 0) + lv; burst(X, Y - 14, '#ffe27a', 9); beep(660, .08); setTimeout(() => beep(990, .12), 70); toast(`收到${lv > 1 ? ` ${lv} 份` : ''}${m.name}（${m.en}）${ENGLISH ? `，放進背包，值 ${pay} 金幣` : `，賣了 ${pay} 金幣`}${drop ? '。今天賣太多，價錢變低了' : ''}`); hit('make', b); }
  else toast(`${m.name}還要 ${span(m.time - S.work[k])}`); staBar(); save();
}
// ── 開墾一塊地：點兩下確認，花體力，得到金幣，有時會找到用品 ─────────────
let askW = null, askWT = 0;
function askWild(c) {
  if (PLOTS[c] && PLOTS[c].isl !== isleAt(me.x, me.y)) return toast(S.isle[PLOTS[c].isl] || PLOTS[c].isl === 'home' ? '那在另一座島上，打開「地圖」坐船過去' : `那是${ISLE[PLOTS[c].isl].name}，還沒去過。打開「地圖」看看怎麼去`);
  if (!openable(c)) return toast('要先開墾旁邊的地，才到得了這裡'); const q = plot(c);
  if (askW !== c || now() - askWT > 6000) { askW = c; askWT = now(); return toast(`開墾這塊地：花 ${q.sta} 體力，${ENGLISH ? '答對一題' : ''}得到 ${q.pay} 金幣。再點一次開始`); }
  const t = q.tiles.map(([x, y]) => [Math.hypot(x + .5 - me.x, y + .5 - me.y), x, y]).sort((a, b) => a[0] - b[0])[0]; askW = null; if (!tired(q.sta)) push({ x: t[1], y: t[2], wild: c });
}
// 題目難度跟著英文程度走：0 自己的程度，1 加一級，2 再難一點。程度由英文 App 的測驗決定
const band = n => [...new Set((n < 1 ? [0] : n < 2 ? [0, 1] : [1, 2]).map(a => clamp(S.lv + a, 1, 5)))];
function explore(c) {
  if (!openable(c)) return; const q = plot(c), d = q.d; if (tired(q.sta)) return; if (!ENGLISH) return dug(c);
  openQuiz('開墾', band(d < 4 ? 0 : d < 9 ? 1 : 2), `答對就開墾成功，得到 ${q.pay} 金幣`, ok => ok ? (dug(c), `開墾成功，得到 ${q.pay} 金幣`) : (S.sta = Math.max(0, S.sta - 5), staBar(), save(), '這次沒挖開，用掉 5 體力'), () => openable(c) && S.sta >= q.sta);
}
function dug(c) {
  const q = plot(c), [mx, my] = q.mid, [X, Y] = iso(mx, my), o = q.tiles[0];
  me.dir = dirOf(mx - me.x, my - me.y); me.act = .9; me.tool = HOE; me.tx = X; me.ty = Y;
  S.sta -= q.sta; S.open[c] = 1; plantWorld(); for (let i = 0; i < 8; i++) burst(X + rnd(-44, 44), Y + rnd(-20, 20), i % 2 ? '#88c265' : '#a87850', 5); [260, 330, 440, 587].forEach((f, i) => setTimeout(() => beep(f, .1), i * 90));
  const h = hash(o[0] + 3, o[1] + 11), g = h < .3 ? ['feed', 3] : h < .55 ? ['water', 10] : h < .7 ? ['snack', 2] : h < .82 ? ['potion', 1] : null; if (g) S.bag[g[0]] += g[1];
  earn(q.pay, X, Y - 14); hit('open'); toast(`開墾好了，得到 ${q.pay} 金幣${g ? `，還找到${giftName(g)}` : ''}。體力上限加 5`); tray(); staBar(); save(true);
}
function drink() { if (S.sta > staMax() - 5) return toast('體力是滿的，先不用喝'); if (!S.bag.potion) { if (S.coins < POTION.cost) return toast(`體力藥劑要 ${POTION.cost} 金幣。${POOR}`); S.coins -= POTION.cost; } else S.bag.potion--; S.sta = Math.min(staMax(), S.sta + POTION.give); beep(440, .1, 'sine', 880); const [X, Y] = iso(me.x, me.y); burst(X, Y - 14, '#ffd84a', 12); toast(`喝了體力藥劑，體力 ${Math.floor(S.sta)}`); hud(); staBar(); save(); }
let staShown = ''; function staBar() { const m = staMax(), t = `${Math.floor(S.sta)}/${m}`; if (t === staShown) return; staShown = t; $('staNum').textContent = t; $('staFill').style.width = clamp(S.sta / m * 100, 0, 100) + '%'; $('sta').classList.toggle('low', S.sta < 10); }
$('sta').onclick = () => toast(S.sta >= staMax() ? '體力是滿的' : `每分鐘恢復 1 體力，${span((staMax() - S.sta) * 60 / STA_MIN)}後全滿。背包裡的體力藥劑可以馬上補 ${POTION.give}`);
// ── 要金幣就要答英文：收成先放進箱子，答對一題賣掉 LOTS 份。答錯東西還在，換一題再試 ─────────────
const LOTS = 10;
function stash(n, X, Y, kind = 'old') { if (!ENGLISH) return earn(n, X, Y); (S.sack[kind] ||= []).push(n); floatText('放進背包', X, Y); sellBar(); if (!S.seen.sack) { S.seen.sack = 1; toast('收成放進背包了。打開「背包」，答對一題英文就能換金幣'); } save(); }
const sackAll = kind => Object.entries(S.sack).filter(([k]) => !kind || k === kind).flatMap(([k, l]) => l.map(n => [k, n])).sort((a, b) => b[1] - a[1]), sum = l => l.reduce((a, b) => a + b, 0);      // 貴的先賣
const sackOf = k => { const m = k[0] === 'c' ? CROPS[k.slice(2)] : k[0] === 'b' ? ITEMS[k.slice(2)]?.make : null; return !m ? { s: CROPS.pumpkin.stages[4], zh: '其他收成', en: 'harvest' } : k[0] === 'c' ? { s: m.stages[4], zh: m.name, en: m.en || EN[k.slice(2)] } : { s: m.s, zh: m.name, en: m.en }; };
function sellBar() { const n = sackAll().length, b = $('bBag'); b.dataset.n = n > 99 ? '99+' : n || ''; b.classList.toggle('count', n > 0); b.setAttribute('aria-label', n ? `背包，有 ${n} 份收成` : '背包'); if ($('bagBox').open) bagPanel(); }
function sellTo(kind) {                                                    // kind：只賣這一種；沒給就從最貴的開始
  acted = true; if (!sackAll(kind).length) return; const lot = () => sackAll(kind).slice(0, LOTS), worth10 = l => sum(l.map(a => a[1]));
  openQuiz('賣給花花', band(0), () => { const l = lot(); return `${kind ? sackOf(kind).zh : '收成'}有 ${sackAll(kind).length} 份。答對就賣掉 ${l.length} 份，得到 ${worth10(l)} 金幣`; }, ok => {
    if (!ok) return `花花：「${pick(FLORA.say.nope)}」換一題再試`; const l = lot(), n = worth10(l); for (const [k, v] of l) { const a = S.sack[k]; a.splice(a.indexOf(v), 1); if (!a.length) delete S.sack[k]; } S.coins += n; hud(); sellBar(); save(true); return `花花：「${pick(FLORA.say.sold)}」賣掉 ${l.length} 份，得到 ${n} 金幣`;
  }, () => sackAll(kind).length > 0);
}
// ── 背包：體力藥劑、收成、寶石 ─────────────────────────────
let gemAsk = null, gemT = 0;
function sellGems(l) { const n = sum(l.map(gemWorth)); S.gems = S.gems.filter(g => !l.includes(g)); S.coins += n; gemAsk = null; [660, 990].forEach((f, i) => setTimeout(() => beep(f, .12), i * 80)); hud(); save(true); bagPanel(); toast(`賣掉 ${l.length} 顆，得到 ${n.toLocaleString()} 金幣`); }
function bagPanel() {
  $('bagCoins').textContent = `${S.coins.toLocaleString()} 金幣`; const all = sackAll(), lot = all.slice(0, LOTS);
  $('bagUse').replaceChildren(cell({ s: POTION_ART, zh: POTION.name, en: 'energy drink', n: 1, show: 1, id: 'bag-potion', sub: S.bag.potion ? `有 ${S.bag.potion} 瓶` : `買一瓶 ${POTION.cost} 金幣`, sub2: `喝了補 ${POTION.give} 體力`, act: () => { drink(); bagPanel(); } }));
  $('bagStaN').textContent = `體力 ${Math.floor(S.sta)}／${staMax()}`; $('bagCropN').textContent = `收成 ${all.length} 份`; const b = $('bSale'); b.hidden = !all.length; b.textContent = `答對一題，賣掉 ${lot.length} 份：${sum(lot.map(a => a[1])).toLocaleString()} 金幣`;
  $('bagCrops').replaceChildren(...all.length ? Object.entries(S.sack).sort((a, b) => sum(b[1]) - sum(a[1])).map(([k, l]) => { const o = sackOf(k); return cell({ ...o, n: 1, show: 1, id: 'sack-' + k, sub: `×${l.length}`, sub2: `共 ${sum(l).toLocaleString()} 金幣`, act: () => sellTo(k) }); }) : [line('還沒有收成。田裡的作物、雞蛋和牛奶都會放在這裡', 'empty')]);
  const by = {}; for (const g of S.gems) (by[g.k] ||= []).push(g); $('bagGemN').textContent = `寶石 ${S.gems.length} 顆`; $('bGems').hidden = S.gems.length < 2; $('bGems').textContent = gemAsk === 'all' ? '再點一次，全部賣掉' : `全部賣掉：${sum(S.gems.map(gemWorth)).toLocaleString()} 金幣`;
  $('bagGems').replaceChildren(...S.gems.length ? Object.entries(by).sort((a, b) => GEMS[b[0]].v - GEMS[a[0]].v).map(([k, l]) => { const G2 = GEMS[k], g = l.slice().sort((a, b) => gemWorth(a) - gemWorth(b))[0]; return cell({ s: G2.s, zh: G2.name, en: G2.en, n: 1, show: 1, id: 'gem-' + k, sub: `×${l.length}，${g.c} 克拉`, sub2: gemAsk === k ? '再點一次賣掉' : `${gemWorth(g).toLocaleString()} 金幣`, act: () => askGem(k, [g]) }); }) : [line('還沒有寶石。到「探險」的礦場去挖', 'empty')]);
}
function askGem(k, l) { if (gemAsk === k) return sellGems(l); gemAsk = k; clearTimeout(gemT); gemT = setTimeout(() => { gemAsk = null; if ($('bagBox').open) bagPanel(); }, 4000); bagPanel(); }
$('bSale').onclick = () => sellTo(); $('bGems').onclick = () => askGem('all', S.gems.slice()); $('bBag').onclick = () => { acted = true; if (building) setBuild(false); if (drawer) { drawer = ''; tray(); } gemAsk = null; bagPanel(); $('bagBox').showModal(); }; $('bagBox').addEventListener('close', () => { keys.clear(); hud(); });
// 共用的考題視窗。done(ok) 回傳要顯示的結果，more() 決定能不能再來一題
let qz = null;
async function openQuiz(title, lv, msg, done, more) {
  if ($('quiz').open && !qz?.over) return; const me2 = qz = { over: false }; $('quizT').textContent = title; $('quizMsg').textContent = '出題中…'; $('quizBox').replaceChildren(); if (!$('quiz').open) $('quiz').showModal(); let f;
  try { await loadEng(); f = pickQuestion(lv); } catch { if (qz === me2) { qz.over = true; $('quizMsg').textContent = '題目讀不到，重新整理再試一次'; } return; }
  if (qz !== me2 || !$('quiz').open) return; $('quizMsg').textContent = typeof msg === 'function' ? msg() : msg; const at = now(); me2.ans = f.q.answer;
  $('quizBox').replaceChildren(...qNodes(f.q, i => {
    if (qz !== me2 || qz.over || now() - at < 400) return; qz.over = true; const ok = i === f.q.answer; record(f.it, ok, now() - at); if (ok) [523, 659, 880].forEach((n, j) => setTimeout(() => beep(n, .14), j * 90)); else beep(180, .25, 'sine', 90);
    const m = i < 0 ? '沒關係，先看答案' : done(ok); $('quizMsg').textContent = m; const out = aNodes(f, i); if (more()) { const b = document.createElement('button'); b.className = 'wide'; b.id = 'bMore'; b.textContent = '再來一題'; b.onclick = () => openQuiz(title, lv, msg, done, more); out.push(b); }
    const b = document.createElement('button'); b.className = 'wide'; b.id = 'bDone'; b.textContent = '回花園'; b.onclick = () => $('quiz').close(); out.push(b); $('quizBox').replaceChildren(...out); $('quiz').scrollTop = 0;
  }, '不確定，看答案'));
}
$('quiz').addEventListener('close', () => { qz = null; keys.clear(); hud(); if ($('bagBox').open) bagPanel(); });
// ── 新單字：撿貝殼、摸動物、完成小目標時送一個。英文 App 會優先排進下一次的新單字 ─────────────
let cardT = 0;
async function giveWord(from) {
  if (!ENGLISH) return; try { await loadEng(); } catch { return; } let lv = 1, rec = {}, met = []; try { const d = JSON.parse(localStorage.getItem('eng-pwa-v1')) || {}; lv = d.level || 1; rec = d.items || {}; } catch {} try { met = JSON.parse(localStorage.getItem('eng-met-v1')) || []; if (!Array.isArray(met)) met = []; } catch {}
  met = met.filter(id => !rec[id]); const l = eng.C.ITEMS.filter(i => i.kind === 'vocab' && !i.city && !rec[i.id] && !met.includes(i.id)), near = l.filter(i => i.lv === lv), it = pick(near.length ? near : l); if (!it) return;
  try { localStorage.setItem('eng-met-v1', JSON.stringify([...met, it.id].slice(-60))); } catch {} S.words++; save();
  const c = $('card'), t = (tag, x, k) => { const e = document.createElement(tag); e.textContent = x; if (k) e.className = k; return e; }; c.replaceChildren(t('small', from), t('b', it.w), t('span', `${it.pos} ${it.zh}`), t('i', eng.C.plain(it.ex)), t('small', '點一下聽發音')); c.dataset.w = it.w; c.hidden = false; clearTimeout(cardT); cardT = setTimeout(() => { c.hidden = true; }, 8000);
}
$('card').onclick = () => { sayWord($('card').dataset.w, .85); clearTimeout(cardT); cardT = setTimeout(() => { $('card').hidden = true; }, 6000); };
function earn(n, X, Y) { S.coins += n; floatText('+' + n, X, Y); hud(); save(); }

// ── 小目標：一步一步帶你認識花園，動物也會慢慢搬來 ─────────────────
// 小目標只給用品，不給金幣。金幣要靠練英文、賣東西和開墾
const GIFTS = { water: '水', feed: '肥料', spray: '農藥', snack: '點心', potion: '體力藥劑', toy: '玩具球', brush: '刷子', soap: '清潔劑', hay: '飼料' }, giftName = ([k, n]) => `${GIFTS[k]} ×${n}`;
const GOALS = [
  { a: 'plant', k: 'carrot', n: 3, text: '點田地，種下 3 顆胡蘿蔔', r: ['water', 5] }, { a: 'water', n: 3, text: '點作物澆水 3 次', r: ['water', 5] }, { a: 'cut', k: 'carrot', n: 3, text: '收成 3 根胡蘿蔔', r: ['feed', 4] },
  { a: 'pet', n: 1, text: '摸摸小白兔', r: ['snack', 3], join: ['tit', 'tit', 'tit'] }, { a: 'open', n: 1, text: '點木牌，開墾一塊新的地', r: ['potion', 1] }, { a: 'cut', k: 'tulip', n: 4, text: '收成 4 叢鬱金香', r: ['feed', 5], join: ['squirrel'] },
  { a: 'place', n: 3, text: '按「蓋花園」，擺 3 樣東西', r: ['water', 10] }, { a: 'cut', k: 'tomato', n: 4, text: '收成 4 株番茄', r: ['spray', 5], join: ['penguin', 'penguin'] }, { a: 'dress', n: 1, text: '回小屋換一套造型', r: ['snack', 3] },
  { a: 'cut', k: 'sunflower', n: 4, text: '收成 4 朵向日葵', r: ['spray', 5], join: ['brown'] }, { a: 'place', k: 'sprink', n: 1, text: '擺一座灑水器', r: ['feed', 10] }, { a: 'cut', k: 'lavender', n: 6, text: '收成 6 叢薰衣草', r: ['potion', 2] },
  { a: 'cut', k: 'pumpkin', n: 4, text: '收成 4 顆南瓜', r: ['potion', 2], join: ['squirrel'] }, { a: 'cut', k: 'hydrangea', n: 6, text: '收成 6 叢藍繡球', r: ['potion', 3], join: ['tit', 'tit'] },
  { a: 'place', k: 'coop', n: 1, text: '蓋一座養雞場', r: ['hay', 5] }, { a: 'make', k: 'coop', n: 2, text: '收 2 次雞蛋', r: ['snack', 5] }, { a: 'adopt', n: 1, text: '到馬沙寵物店領養一隻寵物', r: ['snack', 5] }, { a: 'fish', n: 5, text: '釣到 5 條魚', r: ['potion', 2] },
  { a: 'open', n: 5, text: '再開墾 5 塊地', r: ['potion', 2] }, { a: 'haggle', n: 1, text: '在商店答對一題，拿到折扣', r: ['snack', 5] }, { a: 'open', n: 6, text: '再開墾 6 塊地', r: ['potion', 2] }, { a: 'boat', n: 1, text: '打開地圖，買一艘小木舟', r: ['potion', 2] }, { a: 'sail', n: 1, text: '打開地圖，出海到椰林島', r: ['potion', 3] },
  { a: 'toy', n: 1, text: '拿玩具球陪寵物玩', r: ['soap', 3] }, { a: 'soap', n: 1, text: '幫髒髒的寵物洗澡', r: ['toy', 3] }, { a: 'brush', n: 3, text: '幫寵物刷毛 3 次', r: ['snack', 5] },
  { a: 'mine', n: 1, text: '找在家附近閒晃的礦工頭頭，挖到一顆寶石', r: ['potion', 2] }, { a: 'mine', n: 5, text: '再挖到 5 顆寶石', r: ['hay', 10] }, { a: 'up', n: 1, text: '按「蓋花園」的「升級」，把一棟建築升到 2 級', r: ['hay', 10] },
];
function goal() { if (S.goal < GOALS.length) return GOALS[S.goal]; const ks = Object.keys(CROPS).slice(0, 7), k = ks[hash(S.goal, 5) * ks.length | 0], n = 4 + (hash(S.goal, 8) * 6 | 0); return { a: 'cut', k, n, text: `收成 ${n} 份${CROPS[k].name}`, r: ['feed', 3] }; }
function hit(a, k) {
  const g = goal(); if (g.a !== a || g.k && g.k !== k) return hud(); S.prog++;
  if (S.prog >= g.n) { S.prog = 0; S.goal++; S.bag[g.r[0]] += g.r[1]; tray(); let m = `完成！得到${giftName(g.r)}`; if (g.join) { for (const p of g.join) { const o = petOf(p); if (S.pals.length < OUT) { S.pals.push(p); addPal(p); } else o.n = (o.n || 0) + 1; } m += `，${ANIMALS[g.join[0]].name}搬來了`; } toast(m); giveWord('完成小目標，送你一個新單字'); [523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, .16), i * 90)); }
  hud(); save();
}

// ── 動物、貝殼、蝴蝶、粒子 ─────────────────────────────────
let pals = [], shells = [], bits = [], shellT = 4;
const zone = (k, z = ANIMALS[k].zone) => k === 'penguin' || z === 'beach' ? () => { const x = rnd(8, 18); return [x, coast(x) - rnd(.5, 1.6)]; } : k === 'squirrel' || z === 'forest' ? () => [rnd(10, 22), rnd(3, 8)] : k === 'tit' || ANIMALS[k].cat === '鳥' ? () => [rnd(8, 20), rnd(7, 18)] : () => [rnd(3, 19), rnd(9, 18)];
const LOVE = [0, 40, 52, 64, 78, 92], bond = k => LOVE.filter(n => (S.pets[k]?.love || 0) >= n).length - 1, OUT = 14;     // 親密度 0～5；一次最多 14 隻出來玩
function addPal(k, first) { let p, i = 0; do p = zone(k)(); while (blocked(Math.floor(p[0]), Math.floor(p[1])) && i++ < 40); if (blocked(Math.floor(p[0]), Math.floor(p[1]))) p = freeSpot(...p); pals[first ? 'unshift' : 'push']({ k, a: ANIMALS[k], x: p[0], y: p[1], wait: rnd(0, 3), hop: 0, jump: 0, left: Math.random() < .5, love: clamp(60 - (now() - (S.pets[k]?.at || 0)) / 1000, 0, 60), zone: zone(k) }); if (first) [pals[0].x, pals[0].y] = freeSpot(me.x + 1, me.y + 1); }
function movePal(p, dt) {
  p.love = Math.max(0, p.love - dt); p.jump = Math.max(0, p.jump - dt);
  if (p.way?.length && !p.to) { const [a, b] = p.way.shift(); p.to = [a + .5, b + .5]; }
  if (p === pals[0] && Math.hypot(p.x - me.x, p.y - me.y) > 2.6 && !p.to && (p.hold = (p.hold || 0) - dt) < 0) { p.way = route(p.x, p.y, (x, y) => Math.hypot(x + .5 - me.x, y + .5 - me.y) < 2 && !isBed(S.items[key(x, y)])) || []; p.hold = p.way.length ? 0 : 2; }    // 第一隻會跟著你（最後叫出來的那隻）
  if (p.a.dirs) { if (!p.to && Math.hypot(me.x - p.x, me.y - p.y) < 4) p.dir = dirOf(me.x - p.x, me.y - p.y); if (Math.random() < dt * 1.5) { const [X, Y] = iso(p.x, p.y); bits.push({ c: pick(['#ffe27a', '#ffffff', '#a4d2f0']), x: X + rnd(-13, 13), y: Y - rnd(2, 28), vx: 0, vy: -7, g: 0, l: .7 }); } }      // 夢幻寵物：停下來會看著你，身邊有小亮點
  if (!p.to) { p.hop = 0; if ((p.wait -= dt) < 0) { p.wait = rnd(1.5, 6); const t = p.zone(); p.to = [p.x + clamp(t[0] - p.x, -3, 3), p.y + clamp(t[1] - p.y, -3, 3)]; } return; }
  if (!p.way?.length && S.items[key(Math.floor(p.to[0]), Math.floor(p.to[1]))] === 'bed' && S.items[key(Math.floor(p.x), Math.floor(p.y))] !== 'bed') { p.to = null; return; }        // 動物不停在田上
  const dx = p.to[0] - p.x, dy = p.to[1] - p.y, d = Math.hypot(dx, dy), v = p.a.v * dt; if (d < .1) { p.to = null; return; }
  const nx = p.x + dx / d * v, ny = p.y + dy / d * v; if (blocked(Math.floor(nx), Math.floor(ny)) && !blocked(Math.floor(p.x), Math.floor(p.y))) { p.to = null; p.way = null; return; }
  if (Math.abs(dx - dy) > .05) p.left = dx - dy < 0; if (p.a.dirs) p.dir = dirOf(dx, dy); p.x = nx; p.y = ny; p.hop += dt;
}
// 礦工頭頭：在家附近慢慢走，你靠近他就停下來等你
const boss = { boss: 1, x: 7.5, y: 13.5, dir: 0, walk: 0, wait: 2, love: 0, jump: 0, a: { v: 1.1, hop: 0 }, zone: () => [boss.x, boss.y] };
const offField = (x, y) => [[0, 0], [1, 0], [0, 1], [1, 1], [2, 2]].every(([a, b]) => S.items[key(x - a, y - b)] !== 'bed');      // 站在這裡不會擋到田
function moveBoss(dt) {
  if (blocked(Math.floor(boss.x), Math.floor(boss.y))) { [boss.x, boss.y] = freeSpot(7.5, 13.5); boss.to = boss.way = null; boss.wait = .5; }                   // 站的地方被蓋了東西，就換個位置
  if (Math.hypot(me.x - boss.x, me.y - boss.y) < 2.6 && offField(Math.floor(boss.x), Math.floor(boss.y)) && !pals.some(p => Math.hypot(p.x - boss.x, p.y - boss.y) < 1.1) || task?.pal === boss || tasks[0]?.pal === boss) { boss.to = boss.way = null; boss.walk = 0; boss.dir = dirOf(me.x - boss.x, me.y - boss.y); return; }
  if (!boss.to && !boss.way?.length && boss.wait < dt) {                    // 休息夠了，找個不擋田的地方走過去
    boss.wait = rnd(2, 7); for (let i = 0; i < 24; i++) { const a = Math.floor(boss.x + rnd(-7, 8)), b = Math.floor(boss.y + rnd(-7, 8)); if (a < 1 || a > 21 || b < 6 || b > 20 || blocked(a, b) || !offField(a, b) || isPier(a + .5, b + .5)) continue; boss.way = route(boss.x, boss.y, (u, v) => u === a && v === b); if (boss.way?.length) break; }
  }
  const { x, y } = boss; movePal(boss, dt); if (Math.hypot(boss.x - x, boss.y - y) > 1e-4) { boss.dir = dirOf(boss.x - x, boss.y - y); boss.walk += dt * 7; } else boss.walk = 0;
}
function talkBoss() { me.dir = dirOf(boss.x - me.x, boss.y - me.y); boss.dir = dirOf(me.x - boss.x, me.y - boss.y); openMine(`${BOSS.name}：「${pick(S.mine ? BOSS.more : S.pick ? BOSS.hi : BOSS.poor)}」`); }
// 照顧：好感度 0～100，乾淨和心情也是。只有在外面玩的會變髒、會難過，在家休息的不會
const DAY = 86400, CARE = { dirt: 40 / DAY, sad: 35 / DAY, love: 5 / DAY, muddy: 60, blue: 30, base: 30, away: 7 * DAY };      // 一天多髒 40、心情掉 35；髒或難過各讓好感度一天掉 5；離開遊戲最多算 7 天
const PETS = { snack: { name: '點心', s: SNACK, cost: 15, n: 5, say: '心情變好' }, toy: { name: '玩具球', s: TOY, cost: 20, n: 5, say: '玩得很開心' }, brush: { name: '刷子', s: BRUSH, cost: 10, n: 10, say: '刷掉泥巴' }, soap: { name: '清潔劑', s: SOAP, cost: 20, n: 5, say: '洗得香噴噴' } };
function petOf(k) { const o = S.pets[k] ||= {}; if (!o.c) { const was = [0, 5, 15, 30, 50, 80].filter(n => (o.love || 0) >= n).length - 1; o.love = o.love ? Math.max(CARE.base, LOVE[was] + 1) : CARE.base; o.d = 10; o.m = 80; o.c = 1; } o.love = clamp(num(o.love, 30), 0, 100); o.d = clamp(num(o.d), 0, 100); o.m = clamp(num(o.m, 80), 0, 100); return o; }
const muddy = k => petOf(k).d >= CARE.muddy, blue = k => petOf(k).m < CARE.blue, dream = k => !!ANIMALS[k]?.dirs;
function care(sec) {                                                       // 一小時一小時算，離開很久回來也不會算錯
  const left = []; for (const k of new Set(S.pals)) { const o = petOf(k); for (let r = sec; r > 0; r -= 3600) { const t = Math.min(r, 3600); o.d = Math.min(100, o.d + CARE.dirt * t); o.m = Math.max(0, o.m - CARE.sad * t); o.love -= CARE.love * t * ((o.d >= CARE.muddy) + (o.m < CARE.blue)); if (dream(k)) o.love = Math.max(1, o.love); if (o.love <= 0) { left.push(k); break; } } }
  for (const k of left) { const o = petOf(k); o.gone = 1; o.n = S.pals.filter(p => p === k).length; o.love = 1; S.pals = S.pals.filter(p => p !== k); pals = pals.filter(p => p.k !== k); if (hold && !S.pals.length) hold = null; }
  if (left.length) { const t = `${left.map(k => ANIMALS[k].name).join('、')}太久沒人照顧，離開了。馬沙收留了牠，去寵物店可以接回來`; setTimeout(() => toast(t), booted ? 0 : 1200); if (booted) save(true); }
  return left;
}
let hold = null, careT = 0, nagT = 40;                                      // hold：手上拿的寵物用品
function careTick(dt) {
  if ((careT += dt) > 10) { care(careT); careT = 0; if ($('petBox').open) petPanel(); }
  if ((nagT -= dt) < 0) { nagT = 600; const l = [...new Set(S.pals)], bad = l.filter(k => muddy(k) || blue(k)); if (bad.length && !document.querySelector('dialog[open]')) { const k = bad.sort((a, b) => petOf(a).love - petOf(b).love)[0], o = petOf(k); toast(o.love < 15 && !dream(k) ? `${ANIMALS[k].name}好感度只剩 ${Math.ceil(o.love)}，快要離開了` : `${ANIMALS[k].name}${muddy(k) ? '髒髒的，幫牠洗洗' : '有點難過，陪牠玩玩'}`); } }
}
function petFx(p, s, n = 3) { const [X, Y] = iso(p.x, p.y); for (let i = 0; i < n; i++) bits.push({ s, x: X + rnd(-10, 10), y: Y - rnd(4, 18), vx: rnd(-5, 5), vy: rnd(-18, -8), l: rnd(.7, 1.2) }); }
function useOn(k, w) {                                                     // 用一樣用品。回傳要說的話；沒有用掉就不扣
  const a = ANIMALS[k], o = petOf(k), was = bond(k), p = pals.find(q => q.k === k), U = PETS[w];
  if (!S.bag[w]) return { no: 1, m: `${U.name}用完了，去馬沙寵物店補貨` };
  if ((w === 'brush' || w === 'soap') && o.d < 8) return { no: 1, m: `${a.name}已經很乾淨了` };
  if ((w === 'toy' || w === 'snack') && o.m > 97) return { no: 1, m: w === 'toy' ? `${a.name}玩累了，晚點再玩` : `${a.name}吃飽了，晚點再吃` };
  S.bag[w]--; const up = { snack: 2, toy: 3, brush: 1, soap: o.d >= CARE.muddy ? 3 : 1 }[w]; if (w === 'snack') o.m += 25; if (w === 'toy') o.m += 60; if (w === 'brush') o.d -= 45; if (w === 'soap') { o.d = 0; o.m += 5; } o.love += up; petOf(k);
  if (p) { petFx(p, { snack: HEART, toy: TOY, brush: BRUSH, soap: BUBBLE }[w], w === 'soap' ? 8 : 3); p.jump = .5; } for (const [i, f] of ({ snack: [700, 880], toy: [523, 784, 1047], brush: [440, 494], soap: [880, 988, 1175] })[w].entries()) setTimeout(() => beep(f, .1, 'sine'), i * 80);
  const b = bond(k); hit(w); tray(); save(); return { m: b > was ? `${a.name}更喜歡你了！親密度 ${b}` : `${a.name}${U.say}，好感度 ${Math.round(o.love)}` };
}
function pet(p) {
  me.dir = dirOf(p.x - me.x, p.y - me.y); p.to = p.way = null; p.wait = 4; me.act = .3; me.tool = null; if (hold) { toast(useOn(p.k, hold).m); if (!S.bag[hold]) { hold = null; tray(); } return; }
  stroke(p.k); openPet(p.k);
}
function stroke(k) {                                                       // 摸摸：不用東西。好感度 10 分鐘加一次
  const p = pals.find(q => q.k === k), o = petOf(k), was = bond(k), late = now() - num(o.at) > 6e5; if (p) { p.jump = .5; petFx(p, HEART, 1); } beep(880, .09, 'sine'); let m = `${ANIMALS[k].name}開心地看著你`;
  if (late) { o.at = now(); o.love += 1; o.m += 8; petOf(k); if (bond(k) > was) m = `${ANIMALS[k].name}更喜歡你了！親密度 ${bond(k)}`; save(); giveWord(`${ANIMALS[k].name}教你一個新單字`); } hit('pet'); return m;
}
// 寵物視窗：看牠的樣子，摸摸、餵、玩、刷毛、洗澡
let pv = null; const mud = new Map(), muddyArt = s => { if (mud.has(s)) return mud.get(s); const c = document.createElement('canvas'); c.width = s.w; c.height = s.h; const g = c.getContext('2d'); g.drawImage(s.c, 0, 0); const d = g.getImageData(0, 0, s.w, s.h).data; for (let y = 1; y < s.h - 1; y++) for (let x = 1; x < s.w - 1; x++) { const i = (y * s.w + x) * 4; if (d[i + 3] && d[i] + d[i + 1] + d[i + 2] > 260 && hash(x >> 1, (y >> 1) + 40) > .7) { g.fillStyle = hash(x, y) > .4 ? '#8a6a4a' : '#6f5238'; g.fillRect(x, y, 1, 1); } } const f = document.createElement('canvas'); f.width = s.w; f.height = s.h; const h = f.getContext('2d'); h.translate(s.w, 0); h.scale(-1, 1); h.drawImage(c, 0, 0); const o = { ...s, c, f }; mud.set(s, o); return o; };
function openPet(k) { pv = { k, t: 9, w: null }; petPanel(); $('petMsg').textContent = muddy(k) ? '髒髒的，想洗澡' : blue(k) ? '有點難過，想要你陪' : '看到你很開心'; if (!$('petBox').open) $('petBox').showModal(); }
function petPanel() {
  if (!pv) return; const k = pv.k, a = ANIMALS[k], o = petOf(k); $('petName').textContent = `${a.name}  ${a.en || ''}`;
  $('petBars').replaceChildren(...[['好感度', o.love, '#f0607e'], ['乾淨', 100 - o.d, '#4fb0c9'], ['心情', o.m, '#f5c03f']].map(([t, v, c]) => { const e = document.createElement('div'), l = document.createElement('span'), q = document.createElement('i'), u = document.createElement('u'), n = document.createElement('small'); l.textContent = t; u.style.width = v + '%'; u.style.background = c; q.append(u); n.textContent = Math.round(v); e.append(l, q, n); return e; }));
  const act = (id, t, sub, s, f, poor) => { const b = document.createElement('button'), m = document.createElement('span'), i = document.createElement('small'); b.id = 'pet-' + id; b.className = 'slot'; if (poor) b.classList.add('poor'); m.textContent = t; i.textContent = sub; b.append(icon(s, 3), m, i); b.onclick = f; return b; };
  $('petActs').replaceChildren(act('pat', '摸摸', '不用錢', HEART, () => { $('petMsg').textContent = stroke(k); Object.assign(pv, { t: 0, w: 'pat' }); petPanel(); }), ...Object.entries(PETS).map(([w, U]) => act(w, { snack: '點心', toy: '玩球', brush: '刷毛', soap: '洗澡' }[w], S.bag[w] ? `有 ${S.bag[w]}` : '去買', U.s, () => { if (!S.bag[w]) { $('petBox').close(); shopTab = 'goods'; return openStore('trader'); } const q = useOn(k, w); $('petMsg').textContent = q.m; if (!q.no) Object.assign(pv, { t: 0, w }); petPanel(); }, !S.bag[w])));
  $('bRest').textContent = '讓牠回家休息'; $('bRest').onclick = () => { $('petBox').close(); outIn(k); };
}
function drawPet(dt) {
  if (!$('petBox').open || !pv) return; pv.t += dt; const c = $('petView'), g = c.getContext('2d'), a = ANIMALS[pv.k], t = pv.t, W = 150, H = 84, on = t < 1.8 ? pv.w : null; g.imageSmoothingEnabled = false; g.fillStyle = '#cfeaf8'; g.fillRect(0, 0, W, H); g.fillStyle = '#a9cf7d'; g.fillRect(0, 54, W, 30); g.fillStyle = '#8fbd63'; for (let i = 0; i < 26; i++) g.fillRect(hash(i, 5) * W | 0, 57 + hash(i, 6) * 25 | 0, 3, 1);
  let s = a.dirs ? a.dirs[0] : a.s; if (muddy(pv.k)) s = muddyArt(s); const z = s.h > 24 ? 2 : 3, hop = on === 'toy' || on === 'pat' ? Math.abs(Math.sin(t * 8)) * 9 : on === 'soap' ? Math.sin(t * 22) : Math.abs(Math.sin(T * 1.6)) * 1.5, x = 75 + (on === 'brush' ? Math.sin(t * 14) * 2 : 0), y = 74 - hop; g.fillStyle = 'rgba(38,49,90,.2)'; g.fillRect(75 - s.w * z * .4 | 0, 73, s.w * z * .8 | 0, 3); g.drawImage(s.c, Math.round(x - s.w * z / 2), Math.round(y - s.h * z), s.w * z, s.h * z);
  const pt = (q, u, v, m = 1) => g.drawImage(q.c, Math.round(u - q.w * m / 2), Math.round(v - q.h * m / 2), q.w * m, q.h * m), top = 74 - s.h * z;
  if (on === 'soap') for (let i = 0; i < 16; i++) pt(BUBBLE, 75 + (hash(i, 1) - .5) * s.w * z * 1.3, 72 - hash(i, 2) * s.h * z - t * 14 * hash(i, 3), 1 + i % 2);
  if (on === 'brush') pt(BRUSH, 75 + Math.sin(t * 14) * s.w, 74 - s.h * z * .6, 2); if (on === 'toy') pt(TOY, 75 + Math.sin(t * 4) * 48, 66 - Math.abs(Math.sin(t * 8)) * 34, 2); if (on === 'snack') pt(SNACK, 75 + (1 - Math.min(1, t * 2)) * 40, 74 - s.h * z * .4, t < .9 ? 2 : 1);
  if (on && on !== 'brush') for (let i = 0; i < 3; i++) if (t > .4 + i * .3) pt(HEART, 52 + i * 23, top + 14 - (t - .4 - i * .3) * 16, 1);
  if (!on && muddy(pv.k)) pt(FLIES[T * 6 & 1], 75 + Math.sin(T * 2) * 14, top - 2, 2); if (!on && blue(pv.k)) pt(TEAR, 75 + s.w * z * .4, top + 6 + (T * 10 % 12), 1);
}
$('petBox').addEventListener('close', () => { pv = null; keys.clear(); tray(); });
function burst(X, Y, c, n) { for (let i = 0; i < n; i++) bits.push({ c, x: X + rnd(-7, 7), y: Y, vx: rnd(-22, 22), vy: rnd(-46, -12), g: 120, l: rnd(.3, .6) }); }
const flies = [...Array(5)].map((_, i) => ({ i, x: rnd(8, 16), y: rnd(8, 16), t: Math.random() * 9 })), bugs = [...Array(16)].map(() => [rnd(2, 22), rnd(3, 19), Math.random() * 9]);

// ── 時間與天氣：一天 8 分鐘 ────────────────────────────────
let rain = 0, rainT = rnd(150, 300);
const SKY = [[0, [255, 236, 214]], [.06, [255, 255, 255]], [.6, [255, 255, 255]], [.68, [255, 205, 168]], [.74, [140, 140, 205]], [.79, [112, 130, 204]], [.94, [112, 130, 204]], [1, [255, 236, 214]]];
function light() { const t = S.clock; for (let i = 1; i < SKY.length; i++) if (t <= SKY[i][0]) { const [a, A] = SKY[i - 1], [b, B] = SKY[i], k = (t - a) / (b - a); return A.map((v, j) => Math.round(v + (B[j] - v) * k)); } return [255, 255, 255]; }
const isNight = () => S.clock > .71 && S.clock < .97;

// ── 畫面 ─────────────────────────────────────────────
const view = $('view'), G = view.getContext('2d'); let VW = 0, VH = 0, css = 2, cam = { x: 0, y: 0, free: false };
// 地圖縮放：兩指、滑鼠滾輪或右邊的按鈕。只改地圖的倍率，選單大小不變。mag 是相對於原本大小的倍數，記在這台裝置
const MAG = [.39, 2], ZK = 'seaside-zoom'; let mag = 1; try { mag = clamp(parseFloat(localStorage.getItem(ZK)) || 1, ...MAG); } catch {}
function zoomTo(m, cx = innerWidth / 2, cy = innerHeight / 2) {            // cx、cy：縮放時固定不動的那一點
  const X = cx / css - VW / 2 + cam.x, Y = cy / css - VH / 2 + cam.y, old = css; mag = clamp(m, ...MAG); resize(); if (css === old) return;
  if (cam.free) { cam.x = X - cx / css + VW / 2; cam.y = Y - cy / css + VH / 2; camClamp(); } try { localStorage.setItem(ZK, mag.toFixed(3)); } catch {}
}
function zoomStep(d) { const old = css; let m = mag; do { m *= d > 0 ? 1.12 : 1 / 1.12; zoomTo(m); } while (css === old && m > MAG[0] && m < MAG[1]); if (css === old) toast(d > 0 ? '已經是最大了' : '已經是最小了'); }
const zoomed = () => (window.visualViewport?.scale || 1) > 1.02;
function resize() { if (zoomed() && VW) return; const w = innerWidth, h = innerHeight, r = window.devicePixelRatio || 1, want = w < 600 ? 1.7 : w < 1100 ? 2.4 : 3; const phys = clamp(Math.round(want * r * mag), Math.max(1, Math.ceil(want * r * MAG[0])), Math.ceil(want * r * MAG[1])); css = phys / r; VW = Math.ceil(w / css); VH = Math.ceil(h / css); view.width = VW; view.height = VH; view.style.width = VW * css + 'px'; view.style.height = VH * css + 'px'; G.imageSmoothingEnabled = false; }
const EDGE = Object.values(PLOTS).reduce((e, q) => { const [X, Y] = iso(...q.mid); return [Math.min(e[0], X), Math.max(e[1], X), Math.min(e[2], Y), Math.max(e[3], Y)]; }, [1e9, -1e9, 1e9, -1e9]), camClamp = () => { cam.x = clamp(cam.x, EDGE[0] - 60, EDGE[1] + 60); cam.y = clamp(cam.y, EDGE[2] - 60, EDGE[3] + 60); };
const put = (s, x, y, flip) => G.drawImage(flip ? s.f : s.c, Math.round(x) - (flip ? s.w - s.ax : s.ax), Math.round(y) - s.ay);
// 大建築切成 6 格寬的直條，各自排前後，人走在旁邊才會擋得對
const SLICE = {}, SHADE = {};
const slices = v => SLICE[v] ||= (() => { const { s, w, d } = ITEMS[v], l = []; for (let i = 0; i < s.w; i += 6) { const c = (i + 3 - s.ax) / 16, x = Math.min(w, d + c), y = Math.min(d, w - c); l.push([i, Math.min(iso(x, d)[1], iso(w, y)[1])]); } return l; })();
const shade = (w, d) => SHADE[w + '-' + d] ||= (() => { const c = document.createElement('canvas'); c.width = (w + d) * 16 + 24; c.height = (w + d) * 8 + 12; c.ox = d * 16 + 8; const g = c.getContext('2d'); g.fillStyle = 'rgba(38,49,90,.2)'; for (let j = 0; j < c.height; j++) for (let i = -c.ox; i < c.width - c.ox; i++) { const x = (i / 16 + j / 8) / 2, y = (j / 8 - i / 16) / 2; if (x > .05 && x < w + .4 && y > .05 && y < d + .2) g.fillRect(i + c.ox, j, 1, 1); } return c; })();
const MASK = {}; function buildAt(w) {                                       // 點到哪一棟：看圖上那一點有沒有顏色，最前面的優先
  let best = null, m = -1e9; for (const [k, v] of Object.entries(S.items)) { const it = ITEMS[v]; if (!it.w) continue; const s = it.s, [x, y] = unkey(k), [X, Y] = iso(x, y), a = Math.floor(w.X - X + s.ax), b = Math.floor(w.Y - Y + s.ay); if (a < 0 || b < 0 || a >= s.w || b >= s.h) continue; const M = MASK[v] ||= s.c.getContext('2d').getImageData(0, 0, s.w, s.h).data; if (M[(b * s.w + a) * 4 + 3] && Y + (it.w + it.d) * 8 > m) { m = Y + (it.w + it.d) * 8; best = k; } }
  return best || occ.get(key(w.x, w.y)) || null;
}
let T = 0, hover = null, tipT = 1, fresh1 = true, idleT = 0;
function draw() {
  const [hx, hy] = iso(HX, HY);
  camClamp(); const cx = Math.round(cam.x - VW / 2), cy = Math.round(cam.y - VH / 2), vis = (x, y, m = 70) => x > cx - m && x < cx + VW + m && y > cy - 20 && y < cy + VH + 110;
  G.setTransform(1, 0, 0, 1, 0, 0); tick++; const A0 = Math.floor(cx / CW), A1 = Math.floor((cx + VW) / CW), B0 = Math.floor(cy / CH), B1 = Math.floor((cy + VH) / CH); G.translate(-cx, -cy); let quota = fresh1 ? 99 : 2; fresh1 = false;
  for (let b = B0; b <= B1; b++) for (let a = A0; a <= A1; a++) { let c = chunkAt(a, b, false); if (!c && quota-- > 0) c = chunkAt(a, b, true); if (!c) { G.fillStyle = '#469fd6'; G.fillRect(a * CW, b * CH, CW, CH); continue; } G.drawImage(c.c, a * CW, b * CH); if (c.waves) G.drawImage(c.waves[(T * 2.2 | 0) % FOAM], a * CW, b * CH); for (const [x, y, p] of c.glint) { const s = Math.sin(T * 1.3 + p); if (s > .55) { G.fillStyle = s > .85 ? '#ffffff' : '#a5dcf2'; G.fillRect(x, y, s > .85 ? 5 : 3, 1); } } }
  if (quota > 0 && tick % 4 === 0) { const m = cam.x - cx > VW / 2 ? 1 : 0; outer: for (let b = B0 - 1; b <= B1 + 1; b++) for (let a = A0 - 1; a <= A1 + 1; a++) if (!chunks.has(a + ',' + b)) { chunkAt(a, b, true); break outer; } }      // 有空時先畫好旁邊的，走過去才不會空一塊
  { const vx = x => (x / 16), u0 = cx / 16, u1 = (cx + VW) / 16, w0 = cy / 8 - 2, w1 = (cy + VH) / 8 + 2;                                       // 看得到的格子：雜草地的暗色、水泥
    for (let q = Math.floor(w0); q <= w1; q++) for (let p = Math.floor(u0) - 1; p <= u1 + 1; p++) { if ((p + q) & 1) continue; const x = (p + q) / 2, y = (q - p) / 2, k = x + ',' + y, c = TILE.get(k); if (!c) continue; if (!S.open[c]) { if (!isPier(x + .5, y + .5)) G.drawImage(WILD, p * 16 - 16, q * 8); } else if (S.pave[k]) put(CEMENT.s, p * 16, q * 8 + 8); } }
  for (const o of fixed) if (o.sh && vis(o.x, o.y, 100)) o.sh > 1 ? shadow(G, o.x + 4, o.y - 3, 22) : G.drawImage(TREESHADE, o.x - 12, o.y - 7);
  G.drawImage(houseShade, hx - 80, hy); const list = [...strips], roof = FX.cap(HOUSE, 4).c;
  for (const o of fixed) if (vis(o.x, o.y, 100)) list.push(o.home ? { ...o, s: FX.cap(o.s) } : o);
  for (const [k, v] of Object.entries(S.items)) {
    const it = ITEMS[v], [x, y] = unkey(k);
    if (it.w) { const [X, Y] = iso(x, y); if (!vis(...iso(x + it.w / 2, y + it.d / 2), 150)) continue; const sh = shade(it.w, it.d); G.drawImage(sh, X - sh.ox, Y); for (const [i, d] of slices(v)) list.push({ cut: i, s: FX.season === 'winter' && isleAt(x, y) === 'home' ? FX.cap(it.s) : it.s, x: X - it.s.ax + i, y: Y - it.s.ay, d: Y + d }); continue; }
    const [X, Y] = iso(x + .5, y + .5); if (!vis(X, Y)) continue;
    if (it.flat) { const c = S.crops[k]; put(v === 'bed' && (c?.w > 0 || sprinkled.has(k)) ? SOIL_WET : it.s, X, Y); if (v === 'bed' && !c && S.idle[k] && now() - S.idle[k] > FALLOW * .6) { put(TUFT, X - 6, Y + 3); put(TUFT, X + 6, Y + 1); } if (c) list.push({ crop: c, x: X, y: Y + 4, d: Y + 1, k }); continue; }
    if (v === 'planter') { const c = S.crops[k]; shadow(G, X + 2, Y + 3, 13); list.push({ s: c?.w > 0 || sprinkled.has(k) ? it.wet : it.s, x: X, y: Y, d: Y }); if (c) list.push({ crop: c, x: X, y: Y - 2, d: Y + 1, k }); continue; }
    if (v === 'fence') { list.push({ s: FENCE[(S.items[key(x + 1, y)] === 'fence' ? 1 : 0) | (S.items[key(x, y + 1)] === 'fence' ? 2 : 0)], x: X, y: Y + 1, d: Y }); continue; }
    shadow(G, X + 1, Y + 2, v === 'sapling' || v === 'sakura' ? 12 : v === 'lamp' || v === 'sprink' ? 5 : 10);
    list.push({ s: v === 'wheel' ? WHEEL[(T * 5 | 0) % 2] : it.s, x: X, y: Y + (v === 'bench' ? 4 : 3), d: Y });
    if (v === 'sprink' && (T % 4) < 1.6 && Math.random() < .5) bits.push({ c: '#a9d8fa', x: X, y: Y - 10, vx: rnd(-55, 55), vy: rnd(-30, -8), g: 90, l: .7 });
  }
  if (building && hover && ITEMS[brush]?.w) { const l = spread(brush, ...corner(brush, hover.x, hover.y)), ok = l.every(([a, b]) => buildable(a, b) && !root(key(a, b))); for (const [a, b] of l) mark(a, b, ok ? '#ffffff' : '#ff8d8d'); }
  else if (building || hover) { const h = hover; if (h && cidOf(h.x, h.y)) mark(h.x, h.y, building ? (buildable(h.x, h.y) || S.items[key(h.x, h.y)] || S.pave[key(h.x, h.y)] ? '#ffffff' : '#ff8d8d') : '#ffffff'); }
  if (askW && now() - askWT < 6000) { for (const [x, y] of plot(askW).tiles) mark(x, y, '#fff3b0'); }
  for (const t of tasks) if (!t.pal) mark(t.x, t.y, '#fff3b0'); if (task && !task.pal) mark(task.x, task.y, '#fff3b0');
  if (keys.size || me.kb) { const f = facing(); if (f) mark(f[0], f[1], '#ffffff'); }
  for (const trader of stands) if (vis(trader.X, trader.Y, 100)) { const [X, Y] = iso(trader.x, trader.y), sh = shade(2, 2), n = Math.hypot(me.x - trader.x, me.y - trader.y) < 5; G.drawImage(sh, trader.X - sh.ox, trader.Y); if (trader.who !== 'mine') shadow(G, X, Y, 7, .25); list.push({ s: FX.cap(trader.N.stall), x: trader.X, y: trader.Y, d: trader.d }); if (trader.who === 'mine') { if (n || T % 6 < 3) list.push({ s: PICKI, x: trader.X - 14, y: trader.Y - 8 + Math.round(Math.sin(T * 3) * 1.5), d: trader.d + .1 }); } else list.push({ man: n ? dirOf(me.x - trader.x, me.y - trader.y) : 0, x: X, y: Y, d: Y, near: n, N: trader.N }); }
  if (S.boat) { const I = ISLE[isleAt(me.x, me.y)], [X, Y] = iso(...I.moor); list.push({ s: BOATS[S.boat].s, x: X, y: Y + Math.round(Math.sin(T * 1.4)), d: Y }); }
  for (const s of shells) { const [X, Y] = iso(s.x + .5, s.y + .5); list.push({ s: SHELL, x: X, y: Y + 2 + (Math.sin(T * 3 + s.x) > .9 ? -1 : 0), d: Y }); }
  for (const p of pals) { const [X, Y] = iso(p.x, p.y), h = p.jump > 0 ? Math.sin(p.jump / .5 * Math.PI) * 9 : p.hop ? Math.abs(Math.sin(p.hop * 9)) * p.a.hop : 0; if (vis(X, Y)) { shadow(G, X, Y, Math.max(5, p.a.s.w * .4 | 0), .22); const mu = muddy(p.k), q = p.a.dirs ? p.a.dirs[p.dir || 0] : p.a.s; list.push({ s: mu ? muddyArt(q) : q, x: X, y: Y + 1 - h, d: Y, flip: !p.a.dirs && p.left }); if (mu) list.push({ s: FLIES[(T * 6 | 0) & 1], x: X + Math.sin(T * 2 + p.x) * 5, y: Y - q.h - 1 - h, d: Y + .1 }); if (blue(p.k)) list.push({ s: TEAR, x: X + 6, y: Y - q.h + 4 + Math.round(T * 8 % 5) - h, d: Y + .1 }); } }
  { const [X, Y] = iso(boss.x, boss.y); if (vis(X, Y)) { shadow(G, X, Y, 7, .25); list.push({ boss: 1, x: X, y: Y, d: Y }); } }
  { const [X, Y] = iso(me.x, me.y); shadow(G, X, Y, 7, .25); list.push({ me: 1, x: X, y: Y, d: Y }); }
  if (!isNight() && !rain) for (const f of flies) { const [X, Y] = iso(f.x, f.y); list.push({ s: FLY[(T * 9 + f.i | 0) % 2], x: X + Math.sin(T * 1.7 + f.t) * 7, y: Y - 13 + Math.sin(T * 2.6 + f.t) * 5, d: Y + 6 }); }
  list.sort((a, b) => a.d - b.d);                                          // STEP 5：由遠到近畫，走到後面就會被擋住
  for (const o of list) {
    if (o.strip !== undefined) G.drawImage(roof, o.strip, 0, 6, HOUSE.pix.h, o.x, o.y, 6, HOUSE.pix.h);
    else if (o.cut !== undefined) G.drawImage(o.s.c, o.cut, 0, 6, o.s.h, o.x, o.y, 6, o.s.h);
    else if (o.me) { const moving = me.moving, f = moving ? 1 + (me.walk * 11 | 0) % 6 : 0, up = me.act > 0 && !moving ? Math.round(Math.sin(me.act * 9)) : 0; G.drawImage(look[me.dir][f], Math.round(o.x) - 11, Math.round(o.y) - 28 + (up > 0 ? 1 : 0)); if (me.act > 0 && me.tool) put(me.tool, me.tx - 4, me.ty - 18 + up, me.tx > o.x); }
    else if (o.boss) { G.drawImage(person(BOSS.look)[boss.dir][boss.walk ? 1 + (boss.walk | 0) % 6 : 0], Math.round(o.x) - 11, Math.round(o.y) - 28); put(PICKI, o.x + 1, o.y - 31 + Math.round(Math.sin(T * 3) * 1.5)); }
    else if (o.man !== undefined) { G.drawImage(person(o.N.look)[o.man][0], Math.round(o.x) - 11, Math.round(o.y) - 28 + (Math.sin(T * 2) > .92 ? 1 : 0)); if (o.near || T % 6 < 3) put(o.N === FLORA ? SPROUT[2] : PAW, o.x + 1, o.y - 31 + Math.round(Math.sin(T * 3) * 1.5)); }
    else if (o.crop) { const c = o.crop, st = stage(c), sway = st > 2 && Math.sin(T * 1.6 + o.x) > .8 ? 1 : 0; put(CROPS[c.k].stages[st], o.x + sway, o.y); }
    else put(o.s, o.x, o.y, o.flip);
  }
  for (const o of list) if (o.crop) { const w = todo(o.k); if (w === 'feed') put(BAG, o.x, o.y - 17 + Math.round(Math.sin(T * 3 + o.x))); if (w === 'spray') put(BUG, o.x + Math.round(Math.sin(T * 2 + o.x) * 4), o.y - 12 + Math.round(Math.sin(T * 5 + o.x) * 2)); if (w === 'water') put(DROP, o.x, o.y - 17 + Math.round(Math.sin(T * 3 + o.x))); if (w === 'cut' && Math.sin(T * 4 + o.x * 3) > .6) { G.fillStyle = '#fffbe0'; const y = o.y - 17, x = o.x + 6; G.fillRect(x - 2, y, 5, 1); G.fillRect(x, y - 2, 1, 5); } }
  for (const [k, v] of Object.entries(S.items)) { const it = ITEMS[v]; if (!it.make) continue; const st = ready(k); if (st === 'wait') continue; const [x, y] = unkey(k), [X, Y] = iso(x, y), cx2 = iso(x + it.w / 2, y + it.d / 2)[0]; put(st === 'take' ? it.make.s : eats(v) ? HAY : BAG, cx2, Y - it.s.ay + 2 + Math.round(Math.sin(T * 3 + X))); if (st === 'take' && Math.sin(T * 4 + X) > .5) { G.fillStyle = '#fffbe0'; G.fillRect(cx2 + 7, Y - it.s.ay - 8, 5, 1); G.fillRect(cx2 + 9, Y - it.s.ay - 10, 1, 5); } }
  for (let i = 0; i < 4; i++) { const k = (T * .22 + i / 4) % 1, r = 1 + k * 4 | 0; if (k < .9) { G.fillStyle = `rgba(255,255,255,${k < .5 ? .75 : .45})`; const x = Math.round(hx - HOUSE.ox + HOUSE.smoke[0] + Math.sin(k * 5 + i) * 3 + k * 9), y = Math.round(hy - HOUSE.oy + HOUSE.smoke[1] - k * 34); G.fillRect(x - r, y - r + 1, r * 2, r * 2 - 2); G.fillRect(x - r + 1, y - r, r * 2 - 2, r * 2); } }
  for (const b of bits) { if (b.s) put(b.s, b.x, b.y); else { G.fillStyle = b.c; G.fillRect(Math.round(b.x), Math.round(b.y), 2, 2); } }
  if (rain) { G.fillStyle = 'rgba(215,236,255,.75)'; for (let i = 0; i < VW * VH / 420; i++) { const x = cx + (hash(i, 1) * VW + T * -40 + 1e4 * VW) % VW, y = cy + (hash(i, 2) * VH + T * 330 * (1 + hash(i, 3) * .4)) % VH; G.fillRect(x | 0, y | 0, 1, 5); } }
  const sky = { cx, cy, VW, VH, T, clock: S.clock, rain }; FX.air(G, sky);
  let L = light(); if (rain) L = L.map((v, i) => v * [.8, .86, .95][i] | 0);
  if (L[0] < 255 || L[1] < 255 || L[2] < 255) { G.globalCompositeOperation = 'multiply'; G.fillStyle = `rgb(${L})`; G.fillRect(cx, cy, VW, VH); G.globalCompositeOperation = 'source-over'; }
  if (S.clock > .69 && S.clock < .985) {
    G.globalCompositeOperation = 'lighter'; const gl = (g, x, y) => G.drawImage(g, Math.round(x) - g.width / 2, Math.round(y) - g.height / 2);
    const lit = Object.entries(S.items).filter(([, v]) => ITEMS[v].glow).map(([k, v]) => { const [x, y] = unkey(k), { w = 1, d = 1 } = ITEMS[v]; return iso(x + w / 2, y + d / 2); }).filter(([X, Y]) => vis(X, Y, 90)); for (const [X, Y] of lit) { const n = lit.filter(([a, b]) => Math.hypot(a - X, (b - Y) * 2) < 70).length; G.globalAlpha = clamp(2.2 / n, .22, 1); gl(GLOW_LAMP, X, Y - 20); gl(GLOW_LAMP, X, Y + 2); } G.globalAlpha = 1;
    for (const [x, y, z] of HOUSE.lights) { const [X, Y] = iso(HX + x, HY + y); gl(GLOW_LAMP, X, Y - z); }
    const [lx, ly] = iso(...LH); gl(GLOW_BIG, lx, ly - 73); const a = T * .5, bx = Math.cos(a), by = Math.sin(a) * .5;       // 燈塔的光慢慢轉
    for (const s of [1, -1]) for (const [len, o] of [[90, .08], [170, .06], [270, .05]]) { const w = len * .13, n = Math.hypot(bx, by); G.fillStyle = `rgba(255,214,150,${o})`; G.beginPath(); G.moveTo(lx, ly - 74); G.lineTo(lx + s * bx * len - by / n * w, ly - 74 + s * by * len + bx / n * w); G.lineTo(lx + s * bx * len + by / n * w, ly - 74 + s * by * len - bx / n * w); G.fill(); }
    for (const [x, y, p] of bugs) { const s = Math.sin(T * 1.4 + p); if (s > 0) { const h = ISLE[isleAt(me.x, me.y)], [X, Y] = iso((h.cx === undefined ? 0 : h.cx - 12) + x + Math.sin(T * .3 + p), (h.cy === undefined ? 0 : h.cy - 11) + y + Math.cos(T * .24 + p)); gl(GLOW_BUG, X, Y - 12 + s * 4); G.fillStyle = '#e6ff9a'; G.fillRect(Math.round(X), Math.round(Y - 12 + s * 4), 1, 1); } }
    FX.night(G, sky); G.globalCompositeOperation = 'source-over';
  }
}
function mark(x, y, c) { const [X, Y] = iso(x + .5, y + .5); G.fillStyle = c; for (let i = 0; i < 16; i += 2) { const h = 7 - i / 2; for (const s of [1, -1]) { G.fillRect(X + (s > 0 ? i : -i - 2), Y - h - 1, 2, 1); G.fillRect(X + (s > 0 ? i : -i - 2), Y + h, 2, 1); } } }

// ── 每一格時間 ────────────────────────────────────────
const V8 = [[1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]];
function facing() { const v = V8[me.dir]; for (const [a, b] of [[Math.floor(me.x + v[0] * .9), Math.floor(me.y + v[1] * .9)], [Math.floor(me.x), Math.floor(me.y)]]) if (todo(key(a, b))) return [a, b]; return null; }
function step(dt) {
  T += dt; S.clock = (S.clock + dt / 480) % 1; grow(dt); me.act = Math.max(0, me.act - dt); me.moving = false;
  let vx = 0, vy = 0; for (const [k, a, b] of [['w', -1, -1], ['s', 1, 1], ['a', -1, 1], ['d', 1, -1]]) if (keys.has(k)) { vx += a; vy += b; }
  const spd = (keys.has('shift') ? 5.4 : 3.6) * dt;
  if (vx || vy) { tasks = []; task = null; me.path = []; const n = Math.hypot(vx, vy), a = vx / n * spd, b = vy / n * spd; me.dir = dirOf(vx, vy); if (!blocked(Math.floor(me.x + a), Math.floor(me.y))) me.x += a; if (!blocked(Math.floor(me.x), Math.floor(me.y + b))) me.y += b; me.moving = true; }
  else if (me.act <= 0) {
    if (me.path.length) { const [x, y] = me.path[0], dx = x + .5 - me.x, dy = y + .5 - me.y, d = Math.hypot(dx, dy); if (blocked(x, y)) me.path = []; else if (d <= spd) { me.x += dx; me.y += dy; me.path.shift(); me.moving = me.path.length > 0; } else { me.x += dx / d * spd; me.y += dy / d * spd; me.dir = dirOf(dx, dy); me.moving = true; } }
    else if (task) { const t = task; task = null; if (t.pal) { if (Math.hypot(t.pal.x - me.x, t.pal.y - me.y) < 2.2) t.pal === boss ? talkBoss() : pet(t.pal); else if ((t.n = (t.n || 0) + 1) < 6) tasks.unshift(t); } else if (t.shell) takeShell(t.shell); else if (t.door) { me.dir = 4; openHome(); } else if (t.fish) { me.dir = 0; openFish(); } else if (t.b) useBuild(t.b); else if (t.wild) explore(t.wild); else if (t.trade) { me.dir = dirOf(t.trade.x - me.x, t.trade.y - me.y); visit(t.trade); } else if (!t.go) useTile(t.x, t.y); }
    else if (tasks.length) { task = tasks.shift(); if (!doTask(task)) task = null; }
  }
  if (me.moving) me.walk += dt; else me.walk = 0;
  if ((idleT -= dt) < 0) { idleT = 5; fallow(); } careTick(dt);
  if ((tipT -= dt) < 0) { tipT = 1; staBar(); for (const c of Object.values(S.crops)) { const w = lack(c); if (w && !S.seen[w]) { S.seen[w] = 1; toast(w === 'feed' ? `${CROPS[c.k].name}想要肥料，點一下就會施肥` : `${CROPS[c.k].name}長蟲了，點一下噴農藥`); save(); break; } } }
  const near = shells.find(s => Math.hypot(s.x + .5 - me.x, s.y + .5 - me.y) < .7); if (near) takeShell(near);
  for (const p of pals) movePal(p, dt); moveBoss(dt);
  for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += (b.g || 0) * dt; b.l -= dt; } bits = bits.filter(b => b.l > 0);
  for (const f of flies) { const fl = Object.keys(S.crops).filter(k => ripe(S.crops[k])); if (Math.random() < dt * .12) f.to = fl.length ? unkey(pick(fl)) : [me.x + rnd(-7, 7), me.y + rnd(-7, 7)]; if (f.to) { f.x += (f.to[0] + .5 - f.x) * dt * .5; f.y += (f.to[1] + .5 - f.y) * dt * .5; } }
  if ((shellT -= dt) < 0) { shellT = rnd(14, 30); if (shells.length < 6) { const h = isleAt(me.x, me.y), l = ISLE[h].plots.filter(c => S.open[c]).flatMap(c => PLOTS[c].tiles).filter(([x, y]) => { const d = shore(x + .5, y + .5); return d > -1.35 && !isPier(x + .5, y + .5) && !blocked(x, y); }), t = l.length && pick(l); if (t && !shells.some(s => s.x === t[0] && s.y === t[1])) shells.push({ x: t[0], y: t[1] }); } }
  if (rain) { rain = Math.max(0, rain - dt); for (const c of Object.values(S.crops)) if (!ripe(c)) c.w = wetFor(c.k); } else if ((rainT -= dt) < 0) { rainT = rnd(240, 480); rain = 35; toast('下雨了，作物不用澆水'); }
  const [X, Y] = iso(me.x, me.y); if (!cam.free) { const k = 1 - Math.exp(-dt * 5); cam.x += (X - cam.x) * k; cam.y += (Y - 10 + (innerHeight < 480 ? Math.round(($('bottom').offsetHeight - $('top').offsetHeight) / 2 / css) : innerHeight < 700 ? 14 : 8) - cam.y) * k; }
}
function takeShell(s) { if (!shells.includes(s)) return; shells = shells.filter(o => o !== s); const [X, Y] = iso(s.x + .5, s.y + .5); beep(1100, .1, 'sine'); hit('shell');
  if (!ENGLISH) return earn(4, X, Y - 8);                                  // 單獨開花園、沒有接英文時，貝殼是唯一不會卡住的收入
  save(); giveWord('貝殼裡藏著一個新單字'); }

// ── 田太久沒種會變回草地。種著東西的田不會，花台也不會 ─────────────────
const FALLOW = 5 * 864e5, TUFT = artSprite(['l..l..l', '.lgl.g.', '.ggggg.', '..gGg..'], LEAF);
function fallow() {
  let gone = 0, soon = 0; const t = now();
  for (const [k, v] of Object.entries(S.items)) { if (v !== 'bed') continue; if (S.crops[k]) { delete S.idle[k]; continue; } if (!S.idle[k] || S.idle[k] > t) { S.idle[k] = t; continue; } const a = t - S.idle[k]; if (a > FALLOW) { delete S.items[k]; delete S.idle[k]; gone++; } else if (a > FALLOW * .6) soon++; }
  for (const k in S.idle) if (S.items[k] !== 'bed') delete S.idle[k];
  if (gone) { recalc(); toast(`${gone} 塊田太久沒種，變回草地了。用鋤頭可以重新開`); save(); } else if (soon && !S.seen.fallow) { S.seen.fallow = 1; toast(`有 ${soon} 塊田開始長雜草。再 2 天不種，就會變回草地`); save(); }
}

// ── 點、拖、鍵盤 ──────────────────────────────────────
const toWorld = e => { const X = e.clientX / css - VW / 2 + Math.round(cam.x), Y = e.clientY / css - VH / 2 + Math.round(cam.y); return { X, Y, x: Math.floor((X / 16 + Y / 8) / 2), y: Math.floor((Y / 8 - X / 16) / 2) }; };
let press = null, pinch = null; const fingers = new Map();
const spread2 = () => { const [a, b] = [...fingers.values()]; return [Math.max(10, Math.hypot(a[0] - b[0], a[1] - b[1])), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
const lift = e => { fingers.delete(e.pointerId); if (pinch && fingers.size < 2) pinch = fingers.size ? { done: 1 } : null; };
view.addEventListener('pointerdown', e => { if (e.button) return; view.setPointerCapture?.(e.pointerId); if (e.pointerType !== 'mouse') { fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 2) { const [d, x, y] = spread2(); press = null; pinch = { d, m: mag, x, y }; cam.free = true; return; } if (fingers.size > 2 || pinch) return; } const w = toWorld(e); press = { ...w, sx: e.clientX, sy: e.clientY, cx: cam.x, cy: cam.y, drag: false, farm: !!todo(key(w.x, w.y)) && !buildAt(w) }; me.kb = false; });
view.addEventListener('pointermove', e => {
  if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (pinch) { if (pinch.done || fingers.size !== 2) return; const [d, x, y] = spread2(); cam.x -= (x - pinch.x) / css; cam.y -= (y - pinch.y) / css; pinch.x = x; pinch.y = y; camClamp(); zoomTo(pinch.m * d / pinch.d, x, y); return; }
  const w = toWorld(e); if (e.pointerType === 'mouse') hover = w; if (!press) return; if (Math.hypot(e.clientX - press.sx, e.clientY - press.sy) > 9) press.drag = true; if (!press.drag) return;
  if (press.farm && !building) { if (!press.first) { press.first = 1; push({ x: press.x, y: press.y }); } if (todo(key(w.x, w.y))) push({ x: w.x, y: w.y }, true); }   // 在田上滑過去，一次排好多格
  else { cam.free = true; cam.x = press.cx - (e.clientX - press.sx) / css; cam.y = press.cy - (e.clientY - press.sy) / css; camClamp(); }
});
view.addEventListener('pointerup', e => { lift(e); const p = press; press = null; if (p && !p.drag) tap(p); if (e.pointerType !== 'mouse' && !building) hover = null; });
view.addEventListener('pointerleave', () => { hover = null; }); view.addEventListener('pointercancel', e => { lift(e); press = null; });
let wheel = 0; view.addEventListener('wheel', e => { e.preventDefault(); wheel += e.deltaY * (e.ctrlKey ? 4 : 1); if (Math.abs(wheel) < 60) return; zoomTo(mag * (wheel < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY); wheel = 0; }, { passive: false });
$('zIn').onclick = () => zoomStep(1); $('zOut').onclick = () => zoomStep(-1); $('zMe').onclick = () => { cam.free = false; [cam.x, cam.y] = iso(me.x, me.y); toast('找到了，你在畫面中間'); };
// 遊戲畫面不能放大：放大後會看不到選單，也縮不回來。萬一還是放大了，就把手勢還給瀏覽器，讓人自己縮回去
for (const t of ['gesturestart', 'gesturechange', 'touchmove']) document.addEventListener(t, e => { if (!zoomed() && e.cancelable && (t !== 'touchmove' || e.touches.length > 1)) e.preventDefault(); }, { passive: false });
window.visualViewport?.addEventListener('resize', () => { const z = zoomed(); if (z !== document.documentElement.classList.contains('zoomed')) { document.documentElement.classList.toggle('zoomed', z); if (!z) resize(); } });
// 有新版：在背景下載好就跳出按鈕，點了才換
{ const sw = navigator.serviceWorker; if (sw) { let had = !!sw.controller, at = 0; const look2 = () => { if (document.hidden || Date.now() - at < 6e5) return; at = Date.now(); sw.getRegistration().then(r => r?.update()).catch(() => {}); }; look2(); document.addEventListener('visibilitychange', look2); addEventListener('pageshow', look2); sw.addEventListener('controllerchange', () => { if (had) $('newer').hidden = false; had = true; }); } $('newer').onclick = () => { local(); location.reload(); }; }
function tap(w) {
  acted = true; if (building) return place(w.x, w.y, w); cam.free = false;
  const k = key(w.x, w.y), b = buildAt(w), [bx, by] = b ? unkey(b) : [], bi = b && ITEMS[S.items[b]], hid = p => b && p.x < bx + (bi.w || 1) && p.y < by + (bi.d || 1), go = () => push({ x: bx, y: by, b });      // hid：躲在這棟後面，看不到的動物
  if (b && ready(b) === 'take') return go();                                // 可以收的建築最優先
  if (!b && todo(k)) return push({ x: w.x, y: w.y });                      // 田裡以耕作優先。點到建築時，不管後面的田
  const a = pals.filter(p => !hid(p)).map(p => { const [X, Y] = iso(p.x, p.y); return [Math.hypot(X - w.X, Y - (p.a.dirs ? 13 : 6) - w.Y) - (p.a.dirs ? 4 : 0), p]; }).sort((a, b) => a[0] - b[0])[0]; if (a && a[0] < 12) return push({ pal: a[1] });      // 寵物和礦工頭頭站在一起時，寵物優先
  { const [X, Y] = iso(boss.x, boss.y); if (!hid(boss) && Math.abs(X - w.X) < 12 && w.Y < Y + 5 && w.Y > Y - 36) return push({ pal: boss }); }
  if (b) return go();
  const c = S.crops[k]; if (c) { const left = CROPS[c.k].time - c.g; toast(`${CROPS[c.k].name}還要 ${span(left)}`); return; }
  const s = shells.find(s => { const [X, Y] = iso(s.x + .5, s.y + .5); return Math.hypot(X - w.X, Y - w.Y) < 12; }); if (s) return push({ x: s.x, y: s.y, shell: s });
  const [hx, hy] = iso(HX, HY), hp = HOUSE.pix.get(Math.floor(w.X - hx + HOUSE.ox), Math.floor(w.Y - hy + HOUSE.oy)); if (hp && iso(w.x, w.y)[1] < hy + (HOUSE.W + HOUSE.D) * 8) return push({ x: DOOR[0], y: DOOR[1], door: 1, go: 1 });
  if (!b) for (const q of stands) if (Math.hypot(iso(q.x, q.y)[0] - w.X, iso(q.x, q.y)[1] - 12 - w.Y) < 15 || stallTiles(...q.at).some(([a, c]) => a === w.x && c === w.y) || w.X > q.X - 30 && w.X < q.X + 30 && w.Y > q.Y - 36 && w.Y < q.Y + 26) return q.who === 'mine' && !land(...q.at) && q.isl === isleAt(me.x, me.y) ? openable(cidOf(...q.at)) ? askWild(cidOf(...q.at)) : toast('神秘礦洞！開墾到這裡就走得進去。想先挖礦，就找家附近的礦工頭頭') : push({ x: Math.floor(q.x), y: Math.floor(q.y), trade: q });
  if (S.boat) { const [X, Y] = iso(...ISLE[isleAt(me.x, me.y)].moor); if (Math.abs(w.X - X) < 24 && w.Y < Y + 12 && w.Y > Y - 40) return openMap(); }
  if (wild(w.x, w.y)) return askWild(cidOf(w.x, w.y));
  if (!cidOf(w.x, w.y)) return goFish();
  if (!blocked(w.x, w.y)) push({ x: w.x, y: w.y, go: 1 });
}
const KEY = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd', KeyW: 'w', KeyS: 's', KeyA: 'a', KeyD: 'd', ShiftLeft: 'shift', ShiftRight: 'shift' };
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]')) return; const k = KEY[e.code]; if (k) { if (e.code.startsWith('Arrow') && e.target.closest?.('#tray')) return; keys.add(k); me.kb = true; hover = null; acted = true; e.preventDefault(); }
  const btn = e.target.closest?.('button'); if (e.code === 'Space' && !btn?.matches(':focus-visible')) { btn?.blur(); e.preventDefault(); const f = facing(), p = pals.find(p => Math.hypot(p.x - me.x, p.y - me.y) < 1.6); const v = V8[me.dir], b = occ.get(key(Math.floor(me.x + v[0]), Math.floor(me.y + v[1]))); if (f) useTile(...f); else if (Math.hypot(boss.x - me.x, boss.y - me.y) < 1.8) talkBoss(); else if (p) pet(p); else if (b) useBuild(b); else if (wild(Math.floor(me.x + v[0]), Math.floor(me.y + v[1]))) askWild(cidOf(Math.floor(me.x + v[0]), Math.floor(me.y + v[1]))); else if (stands.some(q => Math.hypot(me.x - q.x, me.y - q.y) < 1.8)) visit(stands.find(q => Math.hypot(me.x - q.x, me.y - q.y) < 1.8)); else if (Math.hypot(me.x - DOOR[0] - .5, me.y - DOOR[1] - .5) < 1.2) openHome(); }
  if (e.code === 'Escape' && building) setBuild(false);
});
addEventListener('keyup', e => keys.delete(KEY[e.code])); addEventListener('blur', () => keys.clear());

// ── 蓋花園 ──────────────────────────────────────────
function pave(x, y) {
  const k = key(x, y), v = S.items[k]; if (S.pave[k]) return toast('這格已經是水泥地了'); if (wild(x, y)) return toast('這塊地還沒開墾。先按「完成」，再點木牌開墾'); if (S.crops[k]) return toast(`這裡種著${CROPS[S.crops[k].k].name}，收成後再填`);
  if (v && v !== 'bed' || !buildable(x, y)) return toast(v ? `先把${ITEMS[v].name}收起來，再填水泥` : '這裡不能填水泥'); if (!S.bag.cement && S.coins < CEMENT.cost) return toast('金幣不夠買水泥');
  if (S.bag.cement) S.bag.cement--; else S.coins -= CEMENT.cost; if (v) { delete S.items[k]; delete S.idle[k]; S.coins += ITEMS.bed.cost; recalc(); } S.pave[k] = 1; const [X, Y] = iso(x + .5, y + .5); burst(X, Y, '#c8cfdb', 8); beep(260, .08); hit('pave'); hud(); save(); tray();
}
function place(x, y, w) {
  if (brush === 'cement') return pave(x, y);
  let k = (brush === 'dig' || brush === 'up') && w && buildAt(w) || root(key(x, y)); const has = S.items[k]; if (k) [x, y] = unkey(k); else k = key(x, y);
  if (brush === 'dig') { if (!has && S.pave[key(x, y)]) { delete S.pave[key(x, y)]; earn(CEMENT.cost, ...iso(x + .5, y + .5)); beep(240, .08); return tray(); } if (!has) return toast('這格沒有東西可以收'); if ((S.crops[k] || ready(k) === 'take') && (digK !== k || now() - digT > 4000)) { digK = k; digT = now(); return toast(S.crops[k] ? `這裡種著${CROPS[S.crops[k].k].name}，再點一次就一起收掉` : `${ITEMS[has].make.name}還沒收，再點一次就收掉建築`); } digK = null; delete S.crops[k]; delete S.items[k]; delete S.work[k]; if (BIG(ITEMS[has])) { S.store[has] = (S.store[has] || 0) + 1; toast(`${ITEMS[has].name}收進倉庫了，再擺不用錢`); save(); } else earn(ITEMS[has].cost, ...iso(x + .5, y + .5)); beep(240, .08); recalc(); return tray(); }
  if (brush === 'up') return has ? openUp(k) : toast('點一棟建築，就能看升級後的樣子');
  if (brush === 'bed' && !S.hoe) return toast('要先買鋤頭才能開新的田'); if (brush === 'bed' && S.pave[key(x, y)]) return toast('水泥地挖不動，要種東西請擺花台');
  const it = ITEMS[brush]; if (has) return toast(`這格已經有${ITEMS[has].name}，先用鏟子收起來`); const lk = lock('b', brush); if (lk) return toast(lockMsg(it.name, lk)); if (wild(x, y)) return toast('這塊地還沒開墾。先按「完成」，再點木牌開墾'); if (it.w) { [x, y] = corner(brush, x, y); k = key(x, y); } const l = spread(brush, x, y), full = l.find(([a, b]) => root(key(a, b))); if (full) return toast(`要 ${it.w}×${it.d} 格空地，這裡擋到${ITEMS[S.items[root(key(...full))]].name}了`); if (!l.every(([a, b]) => buildable(a, b))) return toast(l.some(([a, b]) => inLot(a, b)) ? '這裡留給以後的大房子' : it.w > 1 || it.d > 1 ? `要 ${it.w}×${it.d} 格空地，這裡放不下` : '這裡不能擺');
  if (it.block && l.some(([a, b]) => (Math.floor(me.x)) === a && (Math.floor(me.y)) === b)) return toast('你站在這格上面'); if (it.block && l.some(([a, b]) => a === DOOR[0] && b === DOOR[1])) return toast('這是家門口，要留給自己走'); const own = S.store[brush] > 0; if (!own && it.lv) return toast('倉庫裡沒有了。先蓋一座 1 級的，再升級'); if (!own && S.coins < it.cost) return toast('金幣不夠');
  if (own) S.store[brush]--; else S.coins -= it.cost; S.items[k] = brush; S.built[brush] = 1; for (const [a, b] of l) { const [X, Y] = iso(a + .5, b + .5); burst(X, Y, '#ffffff', 8); for (const p of pals) if (it.block && (Math.floor(p.x)) === a && (Math.floor(p.y)) === b) p.out = 1; } beep(420, .07); recalc(); for (const p of pals) if (p.out) { [p.x, p.y] = freeSpot(p.x, p.y); p.to = null; p.out = 0; } hit('place', baseOf(brush)); save(); tray();
}
// 升級：按「蓋花園」的「升級」，再點一棟建築
function openUp(k) {
  const v = S.items[k], it = ITEMS[v], n = nextOf(v), N = ITEMS[n]; if (!N) return toast(it.lv === 3 ? `${it.name}已經是最高級了` : `${it.name}不能升級`);
  const pic = (o, t) => { const d = document.createElement('div'), b = document.createElement('b'), c = icon(o.s, 1), z = Math.min(2, 130 / o.s.w, 130 / o.s.h); c.style.width = o.s.w * z + 'px'; c.style.height = o.s.h * z + 'px'; b.textContent = t; d.append(c, b); return d; }, line2 = (a, b, c) => { const p = document.createElement('p'); p.textContent = `${a}：${b} → ${c}`; return p; };
  $('upT').textContent = `${ITEMS[baseOf(v)].name}升級`; $('upPics').replaceChildren(pic(it, `現在 ${lvOf(v)} 級`), pic(N, `${N.lv} 級`));
  const l = []; if (it.make) { const q = baseOf(v) === 'silo' ? SILO : 1; l.push(line2(`一次收${it.make.name}`, `${q * lvOf(v)} 份`, `${q * N.lv} 份`), hayOf(v) ? line2('一次吃飼料', `${hayOf(v)} 份`, `${hayOf(n)} 份`) : line2('一次材料', `${it.make.feed} 金幣`, `${N.make.feed} 金幣`)); } const e = document.createElement('p'); e.textContent = S.built[n] ? '圖鑑已經收過這一級' : '升級後，圖鑑會多一種'; l.push(e); $('upInfo').replaceChildren(...l);
  const poor = N.cost - S.coins; $('bUp').textContent = poor > 0 ? `要 ${N.cost.toLocaleString()} 金幣，還差 ${poor.toLocaleString()}` : `升級：${N.cost.toLocaleString()} 金幣`; $('bUp').disabled = poor > 0; $('bUp').onclick = () => doUp(k, v, n); if (!$('up').open) $('up').showModal();
}
function doUp(k, v, n) {
  const N = ITEMS[n]; if (S.items[k] !== v || S.coins < N.cost) return $('up').close(); const first = !S.built[n]; S.coins -= N.cost; S.items[k] = n; S.built[n] = 1; $('up').close(); recalc();
  for (const [a, b] of spread(n, ...unkey(k))) { const [X, Y] = iso(a + .5, b + .5); burst(X, Y - 10, '#ffe27a', 7); } [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, .13), i * 85)); hud(); hit('up', baseOf(v)); save(true); tray(); toast(`升到 ${N.lv} 級了${first ? '，圖鑑新增！' : ''}`);
}
function setBuild(on) { building = on; cam.free = false; tasks = []; task = null; me.path = []; document.body.classList.toggle('build', on); $('bBuild').querySelector('span').textContent = on ? '完成' : '蓋花園'; $('bBuild').setAttribute('aria-pressed', on); hover = null; tray(); if (on) toast('選東西再點地面。拖曳可以移動畫面'); }

// ── 介面 ─────────────────────────────────────────────
const span = s => s >= 3600 ? (Math.ceil(s / 360) / 10) + ' 小時' : s < 60 ? Math.ceil(s) + ' 秒' : Math.ceil(s / 60) + ' 分鐘';
const icon = (s, z = 2) => { const c = document.createElement('canvas'); c.width = s.w; c.height = s.h; c.getContext('2d').drawImage(s.c, 0, 0); const m = Math.min(z, 44 / s.h, 52 / s.w); c.style.width = s.w * m + 'px'; c.style.height = s.h * m + 'px'; return c; };
const icon2 = c => ({ c, w: c.width, h: c.height });
const MENU = [['farm', '農具', CAN], ['pet', '寵物', PAW], ['shop', '商店', SHOPI], ['play', '探險', PICKI]]; let drawer = '';                 // 下面的選單：第一層固定一排，點了才打開第二層，種子在第三層
const UPI = artSprite(['....y....', '...yyy...', '..yyyyy..', '.yyyyyyy.', '...yyy...', '...yyy...', '...yyy...', '...ooo...'], { y: '#ffd24a', o: '#e09a3a' });
const BACKI = artSprite(['...a...', '..aa...', '.aaaaaa', 'aaaaaaa', '.aaaaaa', '..aa...', '...a...'], { a: '#4a7ac6' });
for (const [k, t, s] of MENU) { const b = $('m-' + k); b.prepend(icon(s, 2)); b.onclick = () => { acted = true; if (building) setBuild(false); drawer = drawer === k || drawer === 'seed' && k === 'farm' ? '' : k; tray(); }; }
for (const [k, s] of [['bBag', BACKPACK], ['bBook', BOOKI], ['bBuild', SHOVEL]]) $(k).prepend(icon(s, 2));
function tray() {
  const t = $('tray'), at = t.scrollLeft, mode = building ? 'b' : drawer; t.replaceChildren();
  const add = (id, name, sub, s, on, poor, f) => { const b = document.createElement('button'); b.id = 't-' + id; b.className = 'slot'; b.setAttribute('aria-pressed', on); if (poor) b.classList.add('poor'); const a = document.createElement('span'), i = document.createElement('small'); a.textContent = name; i.textContent = sub; b.append(icon(s, 3), a, i); b.onclick = () => { f(); tray(); }; t.append(b); };
  $('cats').replaceChildren(...building ? chips(['基本', '農場', '工坊', '小屋', '店家', '風景'].filter(c => Object.values(ITEMS).some(i => i.cat === c)), bcat, c => { bcat = c; t.scrollLeft = 0; tray(); }) : []);
  if (building) { add('dig', '鏟子', '收回東西', SHOVEL, brush === 'dig', 0, () => brush = 'dig'); add('up', '升級', '點一棟建築', UPI, brush === 'up', 0, () => { brush = 'up'; toast('點一棟建築，看升級後的樣子和價錢'); }); if (!S.hoe) add('hoe', '鋤頭', HOE_COST + ' 金幣', HOE, false, S.coins < HOE_COST, () => { if (S.coins < HOE_COST) return toast(`鋤頭還差 ${HOE_COST - S.coins} 金幣`); S.coins -= HOE_COST; S.hoe = 1; brush = 'bed'; beep(520, .08); toast('買到鋤頭了，可以開新的田'); hud(); save(); }); if (bcat === '基本' || bcat === '農場') add('cement', CEMENT.name, S.bag.cement ? `有 ${S.bag.cement} 份` : `${CEMENT.cost} 金幣`, CEMENT.s, brush === 'cement', !S.bag.cement && S.coins < CEMENT.cost, () => { brush = 'cement'; toast('水泥：點田地或草地就填平。上面可以蓋東西，也可以擺花台種作物'); }); for (const [k, i] of Object.entries(ITEMS)) if (i.cat === bcat && (!i.lv || S.store[k] > 0)) add(k, i.name, lock('b', k) ? `學 ${hrs(lock('b', k))}` : S.store[k] > 0 ? `倉庫有 ${S.store[k]}` : i.cost.toLocaleString() + ' 金幣', i.s, brush === k, S.store[k] > 0 ? 0 : S.coins < i.cost || lock('b', k), () => { const lk = lock('b', k); if (lk) return toast(lockMsg(i.name, lk)); brush = k; toast(`${i.name}（${i.en || EN[k === 'lamp' ? 'lampI' : k]}）${i.w ? `，佔 ${i.w}×${i.d} 格` : ''}${i.make ? `，會做${i.make.name}，一次${hayOf(k) ? `吃 ${hayOf(k)} 份飼料` : `材料 ${i.make.feed} 金幣`}` : ''}${i.note || ''}`); }); }
  else if (drawer === 'farm') {
    for (const [k, s] of Object.entries(SUPPLY)) if (k !== 'snack') add(k, `${s.name} ×${S.bag[k]}`, `${s.cost} 金幣`, s.s, false, S.coins < s.cost, () => { if (S.coins < s.cost) return toast('金幣不夠。' + POOR); S.coins -= s.cost; S.bag[k] += s.n; beep(520, .08); toast(`買了 ${s.n} 份${s.name}`); hud(); save(); });
    add('seeds', '種子', CROPS[S.seed].name, CROPS[S.seed].stages[4], false, 0, () => { drawer = 'seed'; });
  } else if (drawer === 'seed') {
    add('back', '上一層', '農具', BACKI, false, 0, () => { drawer = 'farm'; });
    add('shop', '更多種子', `${Object.keys(CROPS).length} 種`, SPROUT[2], false, 0, () => openShop());
    for (const k of S.recent) { const c = CROPS[k]; add(k, c.name, `${c.cost} 金幣`, c.stages[4], S.seed === k, S.coins < c.cost, () => { S.seed = k; toast(`${c.name}：${span(c.time)}長大，賣 ${market(k)} 金幣。要${['水', '水和肥料', '水、肥料和農藥'][c.need]}`); save(); }); }
  } else if (drawer === 'pet') {
    for (const [k, U] of Object.entries(PETS)) add(k, `${U.name} ×${S.bag[k]}`, S.bag[k] ? hold === k ? '點一隻寵物' : '拿起來' : '去買', U.s, hold === k, !S.bag[k], () => { if (!S.bag[k]) { shopTab = 'goods'; return openStore('trader'); } hold = hold === k ? null : k; toast(hold ? `拿著${U.name}，點一隻寵物` : '放下了'); });
    add('mine', '我的寵物', `${S.pals.length} 隻在外面`, PAW, false, 0, () => openBook('pet'));
  } else if (drawer === 'shop') { add('trader', '馬沙', '寵物店', icon2(TRADER.face.calm), false, 0, () => openStore('trader')); add('flora', '花花', '花店', icon2(FLORA.face.calm), false, 0, () => openStore('flora')); }
  else if (drawer === 'play') { const n = GEMN(); add('fish', '釣魚', '去海邊', RODI, false, 0, goFish); add('mine', '挖礦', S.mine ? '還沒挖完' : `寶石 ${n} 種`, PICKI, false, 0, goMine); add('sail', '出海', '看地圖', MAPI, false, 0, openMap); }
  if (drawer !== 'pet' || building) hold = null; t.hidden = !building && !drawer; t.classList.toggle('fit', !building && (drawer === 'farm' || drawer === 'pet')); document.body.classList.toggle('open', !t.hidden); for (const [k] of MENU) $('m-' + k).setAttribute('aria-pressed', !building && (drawer === k || drawer === 'seed' && k === 'farm')); $('bRound').hidden = building || drawer !== 'farm' && drawer !== 'seed'; { const bad = [...new Set(S.pals)].some(k => muddy(k) || blue(k)); $('m-pet').classList.toggle('alert', bad); }
  if (t.dataset.m === mode) t.scrollLeft = at; t.dataset.m = mode;
}
let digK = null, digT = 0, growT = 0, bcat = '基本', scat = '全部'; const chips = (l, on, f) => l.map(c => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = c; b.setAttribute('aria-pressed', c === on); b.onclick = () => f(c); return b; });
function openShop() {                                                      // 種子店：分類找種子，選了就放到下面那一排
  const all = Object.entries(CROPS), l = all.filter(([, c]) => scat === '全部' || c.cat === scat).sort((a, b) => a[1].cost - b[1].cost); $('shopCoins').textContent = `${S.coins.toLocaleString()} 金幣`; $('shopCats').replaceChildren(...chips(['全部', ...new Set(all.map(([, c]) => c.cat))], scat, c => { scat = c; openShop(); }));
  $('shopCells').replaceChildren(...l.map(([k, c]) => cell({ s: c.stages[4], zh: c.name, en: c.en || EN[k], n: !lock('c', k), show: 1, sub: lock('c', k) ? `學滿 ${hrs(lock('c', k))}` : `買 ${c.cost}，賣 ${market(k)}`, sub2: `${span(c.time)}，${['水', '水肥', '水肥藥'][c.need]}`, id: 'seed-' + k, act: () => { const lk = lock('c', k); if (lk) return toast(lockMsg(c.name, lk)); S.seed = k; if (!S.recent.includes(k)) S.recent = [k, ...S.recent].slice(0, 8); $('shop').close(); drawer = 'seed'; tray(); $('tray').scrollLeft = 0; $('t-' + k).scrollIntoView({ inline: 'center', block: 'nearest' }); toast(`${c.name}（${c.en || EN[k]}）：點空的田地種下去`); save(); } })));
  if (!$('shop').open) $('shop').showModal();
}
for (const id of ['tray', 'cats', 'bookCats', 'shopCats']) $(id).addEventListener('wheel', e => { const t = $(id); if (t.scrollWidth > t.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { t.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });      // 電腦用滾輪也能左右捲
let shown = -1;
function hud() { if (shown !== S.coins) { shown = S.coins; $('coins').textContent = S.coins.toLocaleString(); if ($('tray').childElementCount && (building || drawer !== 'pet')) for (const b of $('tray').children) { const k = b.id.slice(2), c = building ? (k === 'hoe' ? HOE_COST : k === 'cement' ? S.bag.cement ? 0 : CEMENT.cost : ITEMS[k]?.cost) : (CROPS[k] || SUPPLY[k])?.cost; b.classList.toggle('poor', !(building && S.store[k] > 0) && (S.coins < c || !!(building && ITEMS[k] && lock('b', k)))); } } const g = goal(); $('goalText').textContent = g.text; $('goalNum').textContent = `${S.prog}/${g.n}`; $('goalPay').textContent = giftName(g.r); $('goalBar').style.width = S.prog / g.n * 100 + '%'; }
// 視窗打開時會蓋住整個畫面，提示要搬進最上面那個視窗才看得到；關掉視窗再搬回來
const topBox = () => document.activeElement?.closest?.('dialog[open]') || [...document.querySelectorAll('dialog[open]')].pop() || document.body;
for (const d of document.querySelectorAll('dialog')) d.addEventListener('close', () => { if (d.contains($('toast'))) topBox().append($('toast')); });
let toastT; function toast(m) { const t = $('toast'), box = topBox(); if (t.parentNode !== box) box.append(t); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
function floatText(m, X, Y) { const e = document.createElement('b'); e.className = 'float'; e.textContent = m; e.style.left = (X - cam.x + VW / 2) * css + 'px'; e.style.top = (Y - cam.y + VH / 2) * css + 'px'; $('floats').append(e); setTimeout(() => e.remove(), 1000); }
$('bRound').onclick = () => {                                              // 巡田：把能收、能澆、有材料可以施肥噴藥的都排進去
  acted = true; tasks = []; task = null; me.path = []; let x = me.x, y = me.y; const left = { ...S.bag }, short = new Set(), l = Object.keys(S.crops).filter(k => { const w = todo(k); if (!SUPPLY[w]) return !!w; if (left[w]-- > 0) return true; short.add(SUPPLY[w].name); return false; }).map(unkey).filter(([a, b]) => isleAt(a, b) === isleAt(me.x, me.y));
  let purse = S.coins; const farm = Object.keys(S.items).filter(k => { const r = ready(k); if (isleAt(...unkey(k)) !== isleAt(me.x, me.y)) return false; const v = S.items[k], eat = hayOf(v); if (r === 'fill' && eat) { if ((left.hay -= eat) >= 0) return true; left.hay += eat; short.add('飼料'); return false; } if (r === 'fill') { if ((purse -= ITEMS[v].make.feed) >= 0) return true; purse += ITEMS[v].make.feed; return false; } return r === 'take'; });
  l.push(...farm.map(k => [...unkey(k), k]));
  if (short.size) toast(`${[...short].join('和')}不夠，按「農具」買`); else if (!l.length) return toast('目前沒有要照顧的作物');
  while (l.length) { l.sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y)); const n = l.shift(); [x, y] = n; tasks.push({ x, y, b: n[2] }); }
};
$('bBuild').onclick = () => { acted = true; setBuild(!building); };
$('bHelp').onclick = () => { undoBtn(); $('help').showModal(); }; $('bBook').onclick = () => { acted = true; openBook(); }; $('bHome').onclick = () => { acted = true; openHome(); };
document.querySelectorAll('dialog').forEach(d => { d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }); });
let sure = 0; const undoBtn = () => { let has = null; try { has = localStorage.getItem(LS + '-reset'); } catch {} $('bUndo').hidden = !has; };
$('bUndo').onclick = () => { let d = null, cur = JSON.stringify(pack()); try { d = JSON.parse(localStorage.getItem(LS + '-reset')); } catch {} if (!mend(d)) return toast('備份讀不到'); try { localStorage.setItem(LS + '-reset', cur); } catch {} adopt(d); claim(); $('help').close(); save(true); toast('換回重新開始前的花園了'); };
$('bReset').onclick = () => { if (sure && now() - sure < 700) return; if (!sure) { sure = now(); $('bReset').textContent = '再按一次就清空花園'; setTimeout(() => { sure = 0; $('bReset').textContent = '重新開始'; }, 4000); return; } sure = 0; $('bReset').textContent = '重新開始'; try { localStorage.setItem(LS + '-reset', JSON.stringify(pack())); } catch {} adopt(fresh()); claim(); $('help').close(); save(true); toast('重新開始了。後悔的話，到「玩法」最下面可以換回來'); };

// 更衣室：每一列就是一張圖層
let turn = 0, before = '';
const ROWS = [['sex', '主角', SEX.length], ['skin', '膚色', SKINS.length, i => i], ['eyes', '眼睛', EYES.length, i => i], ['clothes', '衣服', CLOTHES.length, i => CLOTHES[i]], ['color', '衣服顏色', CLOTHC.length, i => i], ['hair', '頭髮', HAIRS.length, i => HAIRS[i]], ['hairColor', '髮色', HAIRC.length, i => i], ['hat', '配件', HATS.length, i => HATS[i]]];
const SW = { skin: SKINS.map(a => a[0]), eyes: EYES, color: CLOTHC.map(a => a[0]), hairColor: HAIRC.map(a => a[0]) };
const owned = (k, i) => !PRICE[k] || !PRICE[k][i] || (S.own[k] || []).includes(i);
let trial = {};                                                            // 試穿中的樣子，買下才會真的換上
const wants = () => Object.keys(PRICE).filter(k => !owned(k, trial[k])), bill = () => wants().reduce((n, k) => n + PRICE[k][trial[k]], 0);
function wear() { for (const k in trial) if (owned(k, trial[k])) S.look[k] = trial[k]; S.look = { ...S.look }; look = person(S.look); save(); }
function till() { const n = bill(), b = $('bBuy'); $('myCoins').textContent = `有 ${S.coins.toLocaleString()} 金幣`; b.hidden = !n; b.textContent = `買下 ${n} 金幣`; b.classList.toggle('no', S.coins < n); $('bWear').textContent = n ? '先不買' : '穿這套'; }
$('bBuy').onclick = () => { const n = bill(); if (!n) return; if (S.coins < n) { $('myCoins').textContent = `還差 ${n - S.coins} 金幣`; return beep(200, .12); } S.coins -= n; for (const k of wants()) S.own[k] = [...(S.own[k] || []), trial[k]]; wear(); [660, 880].forEach((f, i) => setTimeout(() => beep(f, .12), i * 90)); rows(); hud(); if ($('home').open) panel(); };
function rows() {
  $('rows').replaceChildren(...ROWS.map(([k, name, n]) => {
    const r = document.createElement('fieldset'), l = document.createElement('legend'); l.textContent = name; r.append(l);
    for (let i = 0; i < n; i++) { const b = document.createElement('button'); b.type = 'button'; b.id = `w-${k}-${i}`; b.setAttribute('aria-pressed', trial[k] === i); if (SW[k]) { b.className = 'sw'; b.style.setProperty('--c', SW[k][i]); b.setAttribute('aria-label', `${name} ${i + 1}`); } else b.textContent = k === 'clothes' ? clothName(i, trial.sex) : { sex: SEX, hair: HAIRS, hat: HATS }[k][i]; if (!owned(k, i)) { const c = document.createElement('small'); c.textContent = PRICE[k][i]; b.classList.add('sale'); b.append(c); if (SW[k]) b.setAttribute('aria-label', `${name} ${i + 1}，${PRICE[k][i]} 金幣`); } b.onclick = () => { trial[k] = i; wear(); for (const o of r.querySelectorAll('button')) o.setAttribute('aria-pressed', o === b); beep(520, .05); if (k === 'sex') { rows(); $(`w-sex-${i}`).focus(); } else till(); }; r.append(b); }
    return r;
  })); till();
}
function openWardrobe() { if ($('wardrobe').open) return; before = JSON.stringify(S.look); trial = { ...S.look }; rows(); turn = 0; $('wardrobe').showModal(); }
$('wardrobe').addEventListener('close', () => { if (JSON.stringify(S.look) !== before) hit('dress'); keys.clear(); });
$('bTurn').onclick = () => { turn++; }; $('bLuck').onclick = () => { for (const [k, , n] of ROWS) if (k !== 'sex') trial[k] = pick([...Array(n).keys()].filter(i => owned(k, i))); wear(); rows(); beep(700, .08); };
// 第一次玩，先選主角。舊的存檔也問一次，衣服和配件都不動
const whoLook = i => ({ ...S.look, sex: i, hair: S.look.hair || (i ? 6 : 0) });
function askWho() {
  if (S.seen.who || $('who').open) return;
  $('whoPick').replaceChildren(...SEX.map((name, i) => { const b = document.createElement('button'), c = document.createElement('canvas'); c.width = 22; c.height = 30; b.id = 'who-' + i; b.append(c, name); b.onclick = () => { S.look = whoLook(i); look = person(S.look); S.seen.who = 1; $('who').close(); beep(660, .1); toast('想換造型，隨時回小屋按「換造型」'); save(true); }; return b; }));
  $('who').showModal();
}
function drawWho() { if ($('who').open) document.querySelectorAll('#whoPick canvas').forEach((c, i) => { const g = c.getContext('2d'); g.clearRect(0, 0, 22, 30); g.drawImage(person(whoLook(i))[0][1 + (T * 7 | 0) % 6], 0, 0); }); }
const mg = $('mirror').getContext('2d');
function mirror() { if (!$('wardrobe').open) return; mg.clearRect(0, 0, 22, 30); mg.drawImage(person(trial)[(turn % 8)][1 + (T * 8 | 0) % 6], 0, 0); }

// ── 我的家：走進屋裡擺家具、買建材蓋下一間 ─────────────────────────
const RN = () => 4 + S.home, rm = { x: 2.5, y: 3.5, dir: 0, path: [], walk: 0, then: null, trail: [], bun: [1.5, 3.5] };
let tab = 'deco', furnBrush = null, roomBg = null, roomKey = '', roomCss = 2, sayT;
const say = m => { const e = $('roomMsg'); e.textContent = m; clearTimeout(sayT); sayT = setTimeout(() => { e.textContent = hint(); }, 3200); };
const hint = () => tab === 'build' ? '' : furnBrush === 'dig' ? '點家具就會收回，退全額' : furnBrush ? `點地板放${FURN[furnBrush].name}` : '點地板走走看，選家具再點地板擺放';
const covers = (f, x, y) => x >= f.x && x < f.x + FURN[f.k].w && y >= f.y && y < f.y + FURN[f.k].d;
const solidAt = (x, y) => x < 0 || y < 0 || x >= RN() || y >= RN() || S.room.some(f => !FURN[f.k].flat && covers(f, x, y));
function roomRoute(gx, gy, near) {
  const q = [[rm.x | 0, rm.y | 0]], from = { [key(...q[0])]: null };
  for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; if (near ? Math.abs(x - gx) + Math.abs(y - gy) <= 1 : x === gx && y === gy) { const p = []; for (let k = key(x, y); from[k]; k = from[k]) p.unshift(unkey(k)); return p; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(x + a, y + b); if (k in from || solidAt(x + a, y + b)) continue; from[k] = key(x, y); q.push([x + a, y + b]); } }
  return null;
}
function roomSpot() { if (!solidAt(rm.x | 0, rm.y | 0)) return; for (let y = RN() - 1; y >= 0; y--) for (let x = RN() - 1; x >= 0; x--) if (!solidAt(x, y)) { rm.x = x + .5; rm.y = y + .5; rm.path = []; return; } }
function putFurn(x, y) {
  if (furnBrush === 'dig') { const i = S.room.findLastIndex(f => covers(f, x, y)); if (i < 0) return say('這裡沒有家具'); if (S.room[i].k === 'tank' && S.tank.length > (S.room.filter(o => o.k === 'tank').length - 1) * 6) return say('水族箱裡還有魚，先到圖鑑把魚賣掉'); const f = S.room.splice(i, 1)[0]; S.coins += FURN[f.k].cost; beep(240, .08); hud(); save(); panel(); return say(`收回${FURN[f.k].name}，退 ${FURN[f.k].cost} 金幣`); }
  const f = FURN[furnBrush], c = { k: furnBrush, x, y }; if (S.coins < f.cost) return say(`還差 ${f.cost - S.coins} 金幣`); if (x + f.w > RN() || y + f.d > RN()) return say('放不下，往後面一點');
  const hits = S.room.some(o => !!FURN[o.k].flat === !!f.flat && c.x < o.x + FURN[o.k].w && o.x < c.x + f.w && c.y < o.y + FURN[o.k].d && o.y < c.y + f.d); if (hits) return say('這裡已經有家具了');
  if (!f.flat) { S.room.push(c); let free = 0; for (let b = 0; b < RN(); b++) for (let a = 0; a < RN(); a++) free += !solidAt(a, b); S.room.pop(); if (!free) return say('留一格給自己站吧'); }
  S.coins -= f.cost; S.room.push(c); S.built['f_' + furnBrush] = 1; roomSpot(); beep(420, .07); hit('furn', furnBrush); hud(); save(); panel(); say(`${f.name}擺好了${f.note || ''}`);
}
$('room').addEventListener('pointerdown', e => {
  const r = $('room').getBoundingClientRect(), X = (e.clientX - r.left) / roomCss - roomBg.O[0], Y = (e.clientY - r.top) / roomCss - roomBg.O[1], x = Math.floor((X / 16 + Y / 8) / 2), y = Math.floor((Y / 8 - X / 16) / 2);
  if (furnBrush && tab === 'deco') { if (x >= 0 && y >= 0 && x < RN() && y < RN()) putFurn(x, y); return; }
  const tall = [...S.room].filter(f => !FURN[f.k].flat).sort((a, b) => b.x + b.y - a.x - a.y).find(f => { const s = FURN[f.k].s, px = X - (f.x - f.y) * 16 + s.ax | 0, py = Y - (f.x + f.y) * 8 + s.ay | 0; return px >= 0 && py >= 0 && px < s.w && py < s.h && s.c.getContext('2d').getImageData(px, py, 1, 1).data[3]; });
  const f = tall, gx = f ? f.x : x, gy = f ? f.y : y; if (!f && (x < 0 || y < 0 || x >= RN() || y >= RN())) return;
  const p = roomRoute(gx, gy, !!f); if (!p) return say('走不過去，挪一下家具'); rm.path = p; rm.then = f ? () => { if (f.k === 'closet') openWardrobe(); else if (f.k === 'desk') study(); else if (f.k === 'tank') openBook('fish'); else say(FURN[f.k].name); } : null;
});
function stepRoom(dt) {
  const n = rm.path[0]; rm.moving = !!n; if (!n) { rm.walk = 0; if (rm.then) { const t = rm.then; rm.then = null; t(); } return; }
  const dx = n[0] + .5 - rm.x, dy = n[1] + .5 - rm.y, d = Math.hypot(dx, dy), v = 3.2 * dt; rm.walk += dt; rm.trail.push([rm.x, rm.y]); if (rm.trail.length > 22) rm.bun = rm.trail.shift();
  if (d <= v) { rm.x += dx; rm.y += dy; rm.path.shift(); } else { rm.x += dx / d * v; rm.y += dy / d * v; rm.dir = dirOf(dx, dy); }
}
function drawRoom(dt) {
  if (!$('home').open) return; stepRoom(dt); const n = RN(), dark = isNight(), k = [n, S.wall, S.floor, dark].join(), c = $('room');
  if (k !== roomKey) { roomKey = k; roomBg = roomArt(n, S.wall, S.floor, dark); c.width = roomBg.w; c.height = roomBg.h; }
  const r = window.devicePixelRatio || 1, wide = Math.min($('home').clientWidth - 16, 540), tall = Math.max(170, innerHeight * .4); roomCss = Math.max(1, Math.floor(Math.min(wide / roomBg.w, tall / roomBg.h) * r)) / r; c.style.width = roomBg.w * roomCss + 'px'; c.style.height = roomBg.h * roomCss + 'px';
  const g = c.getContext('2d'), O = roomBg.O; g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height); g.drawImage(roomBg.c, 0, 0);
  const at = (x, y) => [O[0] + (x - y) * 16, O[1] + (x + y) * 8], pt = (s, x, y) => g.drawImage(s.c, Math.round(x) - s.ax, Math.round(y) - s.ay), list = [];
  for (const f of S.room) { const F = FURN[f.k], [X, Y] = at(f.x, f.y); if (F.flat) pt(F.s, X, Y); else { shadow(g, ...at(f.x + F.w / 2 + .06, f.y + F.d / 2 + .1), (F.w + F.d) * 6.5, .14); list.push({ d: f.x + f.y + (F.w + F.d) / 2, f: () => { pt(F.s, X, Y); if (f.k === 'tank') swim(g, at, f); } }); } }
  { const [X, Y] = at(rm.x, rm.y); shadow(g, X, Y, 7, .22); list.push({ d: rm.x + rm.y, f: () => g.drawImage(look[rm.dir][rm.moving ? 1 + (rm.walk * 11 | 0) % 6 : 0], Math.round(X) - 11, Math.round(Y) - 28) }); }
  if (Math.hypot(rm.bun[0] - rm.x, rm.bun[1] - rm.y) > .5) { const [X, Y] = at(...rm.bun), A = pals[0]?.a || ANIMALS.rabbit, s = A.dirs ? A.dirs[rm.moving ? rm.dir : 0] : A.s; shadow(g, X, Y, 6, .2); list.push({ d: rm.bun[0] + rm.bun[1], f: () => pt(s, X, Y + 1 - (rm.moving ? Math.abs(Math.sin(T * 9)) * 4 : 0)) }); }
  list.sort((a, b) => a.d - b.d).forEach(o => o.f());
  if (dark) { g.globalCompositeOperation = 'source-atop'; const lit = S.room.filter(f => FURN[f.k].glow); g.fillStyle = lit.length ? 'rgba(40,50,110,.24)' : 'rgba(40,50,110,.42)'; g.fillRect(0, 0, c.width, c.height); for (const f of lit) { const [X, Y] = at(f.x + .5, f.y + .5); g.drawImage(GLOW_LAMP, X - 46, Y - 76); g.drawImage(GLOW_LAMP, X - 46, Y - 48); } g.globalCompositeOperation = 'source-over'; }
}
const slot = (name, sub, s, on, poor, f) => { const b = document.createElement('button'); b.className = 'slot' + (poor ? ' poor' : ''); b.setAttribute('aria-pressed', !!on); const a = document.createElement('span'), i = document.createElement('small'); a.textContent = name; i.textContent = sub; b.append(s, a, i); b.onclick = f; return b; };
function panel() {
  $('homeName').textContent = HOUSE.name; $('homeCoins').textContent = `${S.coins.toLocaleString()} 金幣`; for (const [k, id] of [['deco', 'tDeco'], ['build', 'tBuild']]) $(id).setAttribute('aria-pressed', tab === k); $('decoBox').hidden = tab !== 'deco'; $('buildBox').hidden = tab !== 'build'; $('stage').hidden = tab === 'build'; $('roomMsg').textContent = hint();
  if (tab === 'deco') {
    const t = $('furnTray'), at = t.scrollLeft; t.replaceChildren(slot('收回', '退全額', icon(SHOVEL, 3), furnBrush === 'dig', 0, () => { furnBrush = furnBrush === 'dig' ? null : 'dig'; panel(); }), ...Object.entries(FURN).map(([k, f]) => { const b = slot(f.name, f.cost + ' 金幣', icon(f.s, 2), furnBrush === k, S.coins < f.cost, () => { furnBrush = furnBrush === k ? null : k; panel(); }); b.id = 'f-' + k; return b; })); t.scrollLeft = at;
    $('styles').replaceChildren(...[['wall', '牆壁', PAPER], ['floor', '地板', FLOORS]].map(([k, name, l]) => { const r = document.createElement('fieldset'), g = document.createElement('legend'); g.textContent = name; r.append(g); l.forEach((a, i) => { const b = document.createElement('button'), has = owned(k, i); b.className = 'sw' + (has ? '' : ' sale'); b.id = `s-${k}-${i}`; b.style.setProperty('--c', a[1]); b.setAttribute('aria-label', a[0] + (has ? '' : `，${PRICE[k][i]} 金幣`)); b.setAttribute('aria-pressed', S[k] === i); if (!has) { const c = document.createElement('small'); c.textContent = PRICE[k][i]; b.append(c); } b.onclick = () => { if (!has) { if (S.coins < PRICE[k][i]) return say(`${a[0]}還差 ${PRICE[k][i] - S.coins} 金幣`); S.coins -= PRICE[k][i]; S.own[k] = [...(S.own[k] || []), i]; hud(); } S[k] = i; beep(520, .06); save(); panel(); say(`換成${a[0]}`); }; r.append(b); }); return r; }));
  } else {
    const n = HOUSES[S.home + 1]; $('nextBox').hidden = !n; $('homeMax').hidden = !!n; if (!n) return; const pic = (id, h) => { const c = $(id); c.width = h.pix.w; c.height = h.pix.h; c.getContext('2d').drawImage(h.c, 0, 0); };
    $('nextName').textContent = `${n.name}（${n.cost.toLocaleString()} 金幣，分四步付）`; pic('homeNext', n); $('homeNow').hidden = !S.build; if (S.build) pic('homeNow', halfHouse(S.home + 1, S.build)); $('nowCap').textContent = S.build ? `蓋到${PARTS[S.build - 1][0]}了` : '還沒動工';
    $('steps').replaceChildren(...PARTS.map(([a, m, c], i) => { const e = document.createElement('li'), q = n.parts[i]; e.textContent = `${a}：${m} ${q} 份，${(q * c).toLocaleString()} 金幣`; e.className = i < S.build ? 'done' : i === S.build ? 'now' : ''; if (i < S.build) e.textContent += '，完成'; return e; }));
    const [a, m, c] = PARTS[S.build], q = n.parts[S.build], d = q * c - S.coins; $('bGrow').textContent = d > 0 ? `${m}還差 ${d.toLocaleString()} 金幣` : `買${m}，蓋${a}：${(q * c).toLocaleString()} 金幣`; $('bGrow').disabled = d > 0;
  }
}
function openHome(t = 'deco') { if ($('home').open) return; tab = t; furnBrush = null; roomKey = ''; roomSpot(); panel(); $('home').showModal(); drawRoom(0); }
$('tDeco').onclick = () => { tab = 'deco'; panel(); }; $('tBuild').onclick = () => { tab = 'build'; furnBrush = null; panel(); }; $('tDress').onclick = () => openWardrobe();
$('bGrow').onclick = () => {
  const n = HOUSES[S.home + 1]; if (!n || now() - growT < 700) return; const pay = n.parts[S.build] * PARTS[S.build][2]; if (S.coins < pay) return; growT = now(); S.coins -= pay; S.build++; hud(); beep(300, .08); setTimeout(() => beep(360, .1), 130); hit('part');
  if (S.build < PARTS.length) { save(true); return panel(); }
  S.build = 0; setHouse(S.home + 1); $('home').close(); hud(); save(true);
  for (const p of pals) if (walls.has(key(Math.floor(p.x), Math.floor(p.y)))) { p.x = DOOR[0] + rnd(-1, 2); p.y = DOOR[1] + rnd(.5, 1.5); p.to = null; }                 // 別把動物蓋進牆裡
  if (blocked(Math.floor(me.x), Math.floor(me.y))) { me.x = DOOR[0] + .5; me.y = DOOR[1] + .5; }
  const [X, Y] = iso(HX + HOUSE.W / 2, HY + HOUSE.D); for (let i = 0; i < 5; i++) burst(X - 40 + i * 20, Y - 10, i % 2 ? '#ffffff' : '#ffe27a', 9); [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, .18), i * 110)); toast(`${n.name}蓋好了！裡面也變大了`); hit('house');
};

// ── 釣魚：買釣竿和餌，答對一題才釣得上來。餌越好，題目越難，魚越大越稀有 ─────────────
const goFish = () => { const [x, y] = ISLE[isleAt(me.x, me.y)].fish; push({ x, y, go: 1, fish: 1 }); };
// 題目比自己的程度簡單，魚價就打折，跟英文 App 同一套
const EASY = [1, .4, .15, .05], ease = i => EASY[clamp(S.lv - Math.max(...BAIT[i].lv), 0, 3)];
let fs = { st: 'idle', t: 0 }, fq = null, bt = 0, eng = null; const asked = [];
const tellFish = m => { $('fishMsg').textContent = m; };
async function loadEng() { if (!ENGLISH) return null; if (!eng) { const [C, Q, D] = await Promise.all(['content', 'quiz', 'store'].map(n => import(`../js/${n}.js`))); eng = { C, Q, D }; } return eng; }
function pickQuestion(lvs) {                                                // 到期該複習的優先，再來是沒看過的，很熟的少出
  let rec = {}; try { rec = JSON.parse(localStorage.getItem('eng-pwa-v1'))?.items || {}; } catch {} const day = eng.D.today();
  const l = eng.C.ITEMS.filter(i => lvs.includes(i.lv) && i.kind !== 'phrase' && !i.pic && !asked.includes(i.id)), w = l.map(i => { const r = rec[i.id]; return !r ? 3 : r.due <= day ? 8 : r.b >= 3 ? .3 : 1; });
  let n = Math.random() * w.reduce((a, b) => a + b, 0), i = 0; while (i < l.length - 1 && (n -= w[i]) > 0) i++; const it = l[i]; asked.push(it.id); if (asked.length > 60) asked.shift();
  return { it, q: eng.Q.make(it, 'check', { typing: false, sound: false, kind: it.kind === 'vocab' ? 'cloze-mc' : it.kind === 'listening' ? 'p2-read' : null }) };
}
function openFish() {
  if ($('fishing').open) return; fs = { st: 'idle', t: 0 }; fq = null; fishPanel(); $('fishing').showModal();
  if (!ENGLISH) return tellFish('釣魚要考英文。請從「試玩-英文和花園」打開'); tellFish(S.rod ? '選一種餌，拋竿試試' : '先買一支釣竿'); loadEng().catch(() => tellFish('題目讀不到，重新整理再試一次'));
}
function fishPanel() {
  $('fishCoins').textContent = `${S.coins.toLocaleString()} 金幣`; const busy = fs.st !== 'idle', n = RODS[S.rod + 1]; $('gear').hidden = busy; $('ask').hidden = fs.st !== 'ask' && fs.st !== 'done'; if (busy) return;
  const pay = (c, f) => () => { if (S.coins < c) { beep(200, .1); return tellFish(`還差 ${c - S.coins} 金幣`); } S.coins -= c; f(); beep(520, .08); hud(); save(); fishPanel(); }, L = ['簡單', '中等', '難', '很難'];
  $('gearTray').replaceChildren(...(n ? [slot(n.name, n.cost + ' 金幣', icon(n.s, 2), false, S.coins < n.cost, pay(n.cost, () => { S.rod++; tellFish(`買到${n.name}了`); }))] : []), ...BAIT.map((b, i) => { const lock = S.rod < b.rod, e = slot(`${b.name} ×${S.bait[i]}`, `題目${L[i]}`, icon(b.s, 3), bt === i, lock, () => { if (lock) return tellFish(`${b.name}要用${RODS[b.rod].name}`); bt = i; fishPanel(); tellFish(`${b.name}：題目${L[i]}${ease(i) < 1 ? `，對你太簡單，魚價 ${Math.round(ease(i) * 100)}%` : ''}，圖鑑收集了 ${pool(i).filter(([k]) => S.fish[k]).length} / ${pool(i).length} 種`); }); e.id = 'bait-' + i; return e; }));
  const b = BAIT[bt]; $('bBait').textContent = `買${b.name} ${b.n} 份：${b.cost} 金幣`; $('bBait').disabled = S.rod < b.rod || S.coins < b.cost; $('bBait').onclick = pay(b.cost, () => { S.bait[bt] += b.n; tellFish(`買了 ${b.n} 份${b.name}`); }); $('bCast').disabled = !S.bait[bt] || S.rod < b.rod || !ENGLISH; $('bCast').textContent = S.rod < b.rod ? '還不能拋竿' : S.bait[bt] ? '拋竿' : '沒有餌了';
}
$('bCast').onclick = async () => {
  if (fs.st !== 'idle' || !S.bait[bt]) return; fs = { st: 'wait', t: 0 }; fishPanel(); tellFish('等魚上鉤…'); beep(300, .15, 'sine', 160);
  try { await loadEng(); fq = pickQuestion(BAIT[bt].lv); } catch { fs = { st: 'idle', t: 0 }; fishPanel(); return tellFish('題目讀不到，重新整理再試一次'); }
  S.bait[bt]--; save(); const me2 = fs; setTimeout(() => { if (fs === me2 && $('fishing').open) { fs = { st: 'ask', t: 0, asked: now() }; beep(900, .08); setTimeout(() => beep(900, .08), 120); fishPanel(); ask(); } }, 1200 + Math.random() * 1400);
};
const line = (t, c) => { const e = document.createElement('p'); e.textContent = t; if (c) e.className = c; return e; };
function qNodes(q, pickIt, skip) {                                          // 題目和選項
  const list = q.choices.map((c, i) => { const b = document.createElement('button'); b.className = 'pick'; b.textContent = c; b.onclick = () => pickIt(i); return b; }), no = document.createElement('button'); no.textContent = skip; no.id = 'bLet'; no.onclick = () => pickIt(-1);
  return [line(q.kind === 'grammar' ? '選出正確的文法' : q.kind === 'p2-read' ? '選出最適合的回應' : '選出最適合填入空格的字', 'tip'), line((q.sentence || q.main).replace(/(\[\[_\]\]|___)([.,?!;:]?)/g, (_, a, c) => '＿\u2060＿\u2060＿' + (c && '\u2060' + c)), 'qs'), ...list, no];
}
function aNodes({ q, it }, i) {                                             // 解答和說明
  const ok = i === q.answer, out = [line((i < 0 ? '' : ok ? '答對了。' : '答錯了。') + `正確答案：${q.choices[q.answer]}`, ok ? 'good' : 'bad')];
  if (it.kind === 'vocab') out.push(line(`${it.w} ${it.pos} ${it.zh}`), line(eng.C.plain(it.ex), 'qs'), line(it.exZh, 'tip')); else out.push(line(it.kind === 'grammar' ? q.full : it.q, 'qs'), line(it.zh, 'tip')); if (it.from) out.push(line('單字選自 VOA Learning English', 'tip')); return out;
}
const record = (it, ok, ms) => { try { const l = JSON.parse(localStorage.getItem('eng-inbox-v1')) || []; l.push({ id: it.id, ok, ms }); localStorage.setItem('eng-inbox-v1', JSON.stringify(l.slice(-500))); } catch {} };
function ask() {
  const { q } = fq; tellFish('上鉤了！答對就釣得上來'); $('ask').scrollTop = 0;
  $('ask').replaceChildren(...qNodes(q, reel, '不確定，放牠走')); $('ask').scrollIntoView?.({ block: innerHeight < 560 ? 'start' : 'nearest' });
}
const JUNK = '雜物', pool = t => Object.entries(FISH).filter(([, f]) => f.tier === t && f.cat !== JUNK), junks = Object.entries(FISH).filter(([, f]) => f.cat === JUNK);
const draw1 = l => { let n = Math.random() * l.reduce((a, [, f]) => a + f.w, 0), i = 0; while (i < l.length - 1 && (n -= l[i][1].w) > 0) i++; return l[i]; };
const hook = () => { const [id, F] = draw1(junks), first = !S.fish[id]; S.fish[id] = { n: (S.fish[id]?.n || 0) + 1, max: 0 }; return { k: id, s: 0, first, junk: 1, F }; };      // 勾到雜物
const worth = f => { const F = FISH[f.k]; if (!F.cm) return F.v; if (f.r > 0 && f.r < 1) return Math.max(1, Math.round(worth({ ...f, r: 1 }) * f.r)); const r = (f.s - F.cm[0]) / (F.cm[1] - F.cm[0]); return Math.round(F.v * (.7 + r * .6) * (1 + (f.t ? clamp((now() - f.t) / 1728e5, 0, 1) : 0))); };                 // 養兩天，價錢變兩倍
const tanks = () => S.room.filter(f => f.k === 'tank').length * 6;
function reel(i) {
  if (fs.st !== 'ask') return; const { q, it } = fq, ok = i === q.answer; let got = null;
  record(it, ok, now() - fs.asked);
  if (ok) { const [id, F] = draw1(pool(bt)), z = (Math.random() + Math.random()) / 2; got = { k: id, s: Math.round(F.cm[0] + (F.cm[1] - F.cm[0]) * z), r: ease(bt) }; const r = S.fish[id]; got.first = !r; got.best = r && got.s > r.max; S.fish[id] = { n: (r?.n || 0) + 1, max: Math.max(r?.max || 0, got.s) }; [523, 659, 880].forEach((f, j) => setTimeout(() => beep(f, .14), j * 90)); hit('fish', id); } else beep(180, .25, 'sine', 90);
  const extra = junks.length && (ok ? Math.random() < .1 : i >= 0 && Math.random() < .35) ? hook() : null; if (extra && ok) S.coins += extra.F.v; if (extra && !ok) got = extra;                        // 答錯有時會勾到雜物，答對偶爾順便撈到
  fs = { st: 'done', t: 0, got }; const F = got && FISH[got.k]; tellFish(got?.junk ? `魚跑掉了，勾到${F.name}（${F.en}）${got.first ? '，圖鑑新增！' : ''}` : got ? `釣到${F.name}（${F.en}），${got.s} 公分${got.first ? '，圖鑑新增！' : got.best ? '，破紀錄！' : ''}` : '魚跑掉了，把這題記起來');
  const out = aNodes(fq, i); if (extra && ok) out.push(line(`還順便撈到${extra.F.name}（${extra.F.en}），回收換了 ${extra.F.v} 金幣${extra.first ? '，圖鑑新增！' : ''}`, 'good'));
  const btn = (t, f, id) => { const b = document.createElement('button'); b.className = 'wide'; b.textContent = t; b.id = id; b.onclick = f; return b; }, next = m => { fs = { st: 'idle', t: 0 }; fq = null; hud(); save(true); fishPanel(); tellFish(m); };
  if (got) { const f = { k: got.k, s: got.s, r: got.r || 1 }, v = worth(f); if (f.r < 1) out.push(line(`這種餌的題目對你太簡單，魚價只剩 ${Math.round(f.r * 100)}%。換好一點的餌，賺得比較多`, 'tip')); S.keep = f; out.push(btn(`${got.junk ? '拿去回收' : '賣掉'}：${v} 金幣`, () => { S.coins += v; S.keep = null; next(`${got.junk ? '回收' : '賣掉'}${F.name}，得到 ${v} 金幣`); }, 'bSell')); const room = tanks() - S.tank.length, b = btn(room > 0 ? `養在水族箱（還有 ${room} 個位子）` : tanks() ? '水族箱滿了' : '想養牠，要先在家裡擺水族箱', () => { S.tank.push({ ...f, t: now() }); S.keep = null; next(`${F.name}住進水族箱了，養兩天價錢會變兩倍`); }, 'bKeep'); b.disabled = room <= 0; if (!got.junk) out.push(b); } else out.push(btn('再試一次', () => next('選一種餌，拋竿試試'), 'bAgain'));
  $('ask').replaceChildren(...out); save(); fishPanel();
}
const sellKeep = () => { if (!S.keep) return; const v = worth(S.keep); S.keep = null; S.coins += v; hud(); save(true); toast(`上次釣到的已經賣掉，得到 ${v} 金幣`); };
$('fishing').addEventListener('close', () => { sellKeep(); fs = { st: 'idle', t: 0 }; fq = null; keys.clear(); hud(); save(true); });       // 沒選就關掉，直接幫忙賣
function drawFish(dt) {
  if (!$('fishing').open) return; fs.t += dt; const c = $('sea'), g = c.getContext('2d'), W = 180, H = 84, dark = isNight(), y0 = 46, w = dark ? ['#2f4f8f', '#28457f', '#213a70'] : ['#62bfe0', '#469fd6', '#3683c4']; g.imageSmoothingEnabled = false;
  g.fillStyle = dark ? '#3a4a86' : '#cfeaf8'; g.fillRect(0, 0, W, y0); g.fillStyle = dark ? '#fff3c4' : '#ffffff'; if (dark) g.fillRect(150, 8, 7, 7); else for (const [x, y, n] of [[104, 12, 22], [110, 9, 11], [146, 20, 18]]) g.fillRect((x + T * 1.5) % (W + 30) - 24 | 0, y, n, 4);
  w.forEach((k, i) => { g.fillStyle = k; g.fillRect(0, y0 + i * 12, W, H); }); g.fillStyle = dark ? '#5f7fbf' : '#a5dcf2'; for (let i = 0; i < 16; i++) g.fillRect((hash(i, 1) * W + T * (3 + i % 3) * 2) % W | 0, y0 + 2 + hash(i, 2) * (H - y0 - 4) | 0, 4 + i % 4, 1);
  g.fillStyle = '#c79564'; g.fillRect(0, 42, 46, 5); g.fillStyle = '#8a5f42'; g.fillRect(0, 47, 46, 2); for (const x of [8, 36]) g.fillRect(x, 48, 4, 24); g.fillStyle = '#b58255'; for (let x = 6; x < 46; x += 9) g.fillRect(x, 42, 1, 5);
  g.drawImage(look[2][0], 22, 14); const cast = fs.st !== 'idle', bite = fs.st === 'ask', fx = cast ? 118 : 58, fy = cast ? 52 + Math.sin(T * 3) * 1.2 + (bite ? 3 + Math.sin(T * 22) * 2 : 0) : 34;
  const ln = (a, b, x, y, k) => { g.fillStyle = k; const n = Math.max(Math.abs(x - a), Math.abs(y - b)) | 0; for (let i = 0; i <= n; i++) g.fillRect(a + (x - a) * i / n | 0, b + (y - b) * i / n | 0, 1, 1); };
  if (S.rod) { ln(38, 34, 66, bite ? 18 : 12, ['', '#a9794f', '#26315a', '#b8483a'][S.rod]); ln(38, 35, 52, bite ? 27 : 24, INK); if (fs.st !== 'done') { ln(66, bite ? 18 : 12, fx, fy, '#ffffff'); g.fillStyle = '#e4574a'; g.fillRect(fx - 1, fy | 0, 3, 2); g.fillStyle = '#ffffff'; g.fillRect(fx - 1, (fy | 0) + 2, 3, 2); } }
  if (bite && T * 3 % 1 < .7) { g.fillStyle = '#f5c03f'; g.fillRect(117, 34, 3, 8); g.fillRect(117, 44, 3, 3); }
  if (fs.st === 'done' && fs.got) { const s = FISH[fs.got.k].s, u = Math.min(1, fs.t * 1.6), y = 52 - Math.sin(u * Math.PI * .5) * 26 + Math.sin(T * 3); g.drawImage(s.c, 118 - s.ax, Math.round(y) - s.ay); }
}
function swim(g, at, f) { const n = S.room.filter(o => o.k === 'tank').indexOf(f) * 6; S.tank.slice(n, n + 6).forEach((q, i) => { const a = T * (.25 + i * .06) + i * 1.7, L = clamp(Math.round(Math.log2(Math.max(4, q.s || 4)) + 1), 3, 11), H = L > 8 ? 4 : L > 5 ? 3 : 2, u = .95 + Math.sin(a) * (.6 - L * .025), back = Math.cos(a) > 0, [X, Y] = at(f.x + u, f.y + .82), y = Math.round(Y - 16 - i % 3 * 5 + Math.sin(T * 2 + i)), F = FISH[q.k], x = Math.round(X), c = TINY[q.k] ||= tint(F.s); g.fillStyle = c; const h = L >> 1; g.fillRect(x - h, y, L, H); g.fillRect(x + (back ? -h - 2 : L - h + 1), y - 1, 1, H + 2); g.fillRect(x + (back ? -h - 1 : L - h), y + (H >> 1), 1, 1); g.fillStyle = INK; g.fillRect(x + (back ? L - h - 2 : 1 - h), y, 1, 1); }); }
const TINY = {}, tint = s => { const d = s.c.getContext('2d').getImageData(0, 0, s.w, s.h).data, m = {}; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const k = `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`; if (k !== 'rgb(38,49,90)') m[k] = (m[k] || 0) + 1; } return Object.entries(m).sort((a, b) => b[1] - a[1])[0][0]; };

// ── 礦場：填字遊戲。照中文或例句拼出英文字，全部拼完就挖到寶石。字越難、提示用越少，寶石越好 ─────────────
let mnIsl = null, mnEnd = null, mnT = 0, mnAt = 0, mnBad = null, giveUp = 0, giveK = 0;
const GEMN = () => Object.keys(S.gem).filter(k => GEMS[k]?.tier >= 0).length, easeLv = lv => EASY[clamp(S.lv - Math.max(...lv), 0, 3)], lvText = lv => lv.map(n => 'L' + n).join('–');
const gemWorth = g => { const G2 = GEMS[g.k]; if (!G2.ct) return G2.v; return Math.max(1, Math.round(G2.v * (.7 + clamp((g.c - G2.ct[0]) / (G2.ct[1] - G2.ct[0]), 0, 1) * .6) * clamp(num(g.r, 1), .05, 1))); };
const mineOk = m => obj(m) && Number.isInteger(m.L) && !!MINES[m.L] && m.W > 0 && m.W < 11 && m.H > 0 && m.H < 11 && Array.isArray(m.words) && m.words.length > 1 && m.words.every(w => obj(w) && /^[a-z]{3,8}$/.test(w.w) && typeof w.id === 'string' && Number.isInteger(w.x) && Number.isInteger(w.y) && (w.d === 0 || w.d === 1)) && m.words.some(w => !w.ok) && obj(m.fill) && obj(m.lock) && !!m.words[m.cur];
const cellsOf = w => [...w.w].map((ch, i) => [key(w.x + (w.d ? 0 : i), w.y + (w.d ? i : 0)), ch]), itemOf = w => eng?.C.ITEMS.find(i => i.id === w.id);
// 唸的時候告訴 iPhone「這是要聽的聲音」，唸完還原，才不會害你自己的音樂停掉
function sayWord(w, rate = .8) { try { const u = new SpeechSynthesisUtterance(w), A = navigator.audioSession; u.lang = 'en-US'; u.rate = rate; if (A) { A.type = 'playback'; u.onend = () => { if (!speechSynthesis.speaking) A.type = 'auto'; }; } speechSynthesis.cancel(); speechSynthesis.resume(); speechSynthesis.speak(u); } catch {} }
const tellMine = m => { $('mineMsg').textContent = m; };
const goMine = () => openMine();                                          // 選單直接進洞：學英文不該被路程或開墾擋住。在地圖上點洞口，才會走過去
const visit = q => q.who === 'mine' ? openMine(0, q.isl) : openStore(q.who);
// 走進哪座島的礦洞，就比較容易挖到那座島的寶石（大約六成）。選單和礦工頭頭那裡是一般的機率
const lode = id => LODE[id]?.g || [], gemPool = (l, id) => { const own = l.filter(([k]) => lode(id).includes(k)); return own.length && Math.random() < .5 ? own : l; };
function openMine(hi, isl) {
  if ($('mine').open) return; mnIsl = LODE[isl] ? isl : null; mnEnd = null; giveUp = 0; $('mine').showModal(); mnT = now(); mineView();
  if (!ENGLISH) return tellMine('挖礦要拼英文。請從「試玩-英文和花園」打開'); tellMine(typeof hi === 'string' ? hi : S.pick ? mnIsl ? `這裡${LODE[mnIsl].tone}的寶石比較多` : '選一層礦坑，拼完字就挖得到寶石。每座島的礦洞，多出的寶石都不一樣' : '先買一支十字鎬，才能進礦洞');
  loadEng().then(() => { if (S.mine) { if (S.mine.words.some(w => !itemOf(w))) S.mine = null; mineView(); } }).catch(() => tellMine('題目讀不到，重新整理再試一次'));
}
function mineView() {                                                      // 三種畫面：選礦坑、填字、挖到了
  const m = S.mine && eng ? S.mine : null; $('mine').classList.toggle('play', !!m); $('mineLobby').hidden = !!m; $('mineGame').hidden = !m; $('mineCoins').textContent = `${S.coins.toLocaleString()} 金幣`; $('mineT').textContent = m ? MINES[m.L].name : mnIsl ? `${ISLE[mnIsl].name}礦洞` : '神秘礦洞'; if (m) return puzzle();
  const n = PICKS[S.pick + 1], out = [], b = (id, t, f, off) => { const e = document.createElement('button'); e.id = id; e.className = 'wide'; e.textContent = t; e.disabled = !!off; e.onclick = f; return e; };
  if (mnEnd) {
    const { L, got, words, ease: r } = mnEnd; if (got && got.c && r < 1) out.push(line(`這層的字對你太簡單，寶石價錢只剩 ${Math.round(r * 100)}%。挖深一點賺得比較多`, 'tip'));
    if (got) out.push(b('bGemSell', `賣掉：${gemWorth(got).toLocaleString()} 金幣`, () => { const g = got; mnEnd = null; if (S.gems.includes(g)) { S.gems = S.gems.filter(o => o !== g); S.coins += gemWorth(g); beep(660, .08); hud(); save(true); } mineView(); tellMine(`賣掉${GEMS[g.k].name}，得到 ${gemWorth(g).toLocaleString()} 金幣`); }));
    out.push(b('bMineMore', got ? '放進背包，再挖一坑' : '再挖一坑', () => startMine(L)), b('bMineBack', '選別層', () => { mnEnd = null; mineView(); tellMine('選一層礦坑'); }));
    out.push(line('這一坑的字（點一下聽發音）', 'tip')); const ul = document.createElement('div'); ul.className = 'words'; for (const w of words) { const it = itemOf(w), e = document.createElement('button'), a = document.createElement('b'), c = document.createElement('span'); a.textContent = w.w; c.textContent = `${it.pos} ${it.zh}`; e.className = w.ok && !w.hint ? 'ok' : ''; e.append(a, c); e.onclick = () => sayWord(w.w); ul.append(e); } out.push(ul);
  } else {
    if (n) out.push(b('bPick', `買${n.name}：${n.cost.toLocaleString()} 金幣${S.pick ? `，能挖${MINES.find(o => o.pick === S.pick + 1).name}` : ''}`, () => { if (S.coins < n.cost) { beep(200, .1); return tellMine(`${n.name}還差 ${(n.cost - S.coins).toLocaleString()} 金幣`); } S.coins -= n.cost; S.pick++; beep(520, .08); hud(); save(true); mineView(); tellMine(`買到${n.name}了，選一層礦坑開始挖`); }));
    MINES.forEach((o, L) => { const l = Object.entries(GEMS).filter(([, g]) => g.tier === L), off = S.pick < o.pick, r = easeLv(o.lv), e = document.createElement('button'), t = (k, x, c) => { const q = document.createElement(k); q.textContent = x; if (c) q.className = c; e.append(q); }; e.className = 'isle'; e.id = 'pit-' + L; e.disabled = off || !ENGLISH;
      t('b', `${o.name}　${o.n} 個字，${lvText(o.lv)}`); t('small', o.tip); t('small', `寶石 ${l.filter(([k]) => S.gem[k]).length}／${l.length} 種，每顆 ${Math.round(Math.min(...l.map(([, g]) => g.v)) * .7 * r)}～${Math.round(Math.max(...l.map(([, g]) => g.v)) * 1.3 * r).toLocaleString()} 金幣${r < 1 ? '（太簡單，價錢變少）' : ''}`); if (mnIsl) { const own = l.filter(([k]) => lode(mnIsl).includes(k)), has = own.filter(([k]) => S.gem[k]).map(([, g]) => g.name), n = own.length - has.length; t('small', has.length ? `這裡多出${has.join('、')}${n ? `，還有 ${n} 種沒挖到` : ''}` : `這裡有 ${n} 種特別容易挖到`, 'own'); } if (off) t('small', `要有${PICKS[o.pick].name}`, 'bad'); e.onclick = () => startMine(L); out.push(e); });
  }
  $('mineBox').replaceChildren(...out);
}
async function startMine(L) {
  if (!ENGLISH || S.pick < MINES[L].pick) return; const M = MINES[L]; tellMine('找礦脈中…'); try { await loadEng(); } catch { return tellMine('題目讀不到，重新整理再試一次'); } if (S.mine || !$('mine').open) return;
  let rec = {}; try { rec = JSON.parse(localStorage.getItem('eng-pwa-v1'))?.items || {}; } catch {} const day = eng.D.today(), used = new Set(), re = new RegExp(`^[a-z]{${M.len[0]},${M.len[1]}}$`);
  // 學過的字先出，到期該複習的最優先；例句裡的字形要和答案一樣，才不會填不進去
  const l = eng.C.ITEMS.filter(i => i.kind === 'vocab' && M.lv.includes(i.lv) && re.test(i.w) && i.ex?.match(/\{([^}]+)\}/)?.[1].toLowerCase() === i.w && !S.mined.includes(i.id) && !used.has(i.w) && used.add(i.w)), by = new Map(l.map(i => [i.w, i]));
  const words = l.map(i => { const r = rec[i.id]; return [i.w, Math.random() ** (1 / (!r ? 1 : r.due <= day ? 12 : r.b >= 3 ? 2 : 6))]; }).sort((a, b) => b[1] - a[1]).map(a => a[0]); const c = makeCross(words.slice(0, 44), M.n, 9) || makeCross(words.slice(0, 120), M.n, 9) || makeCross(words, M.n - 1, 9); if (!c) return tellMine('這裡挖不動，再試一次');
  const m = { L, isl: mnIsl, W: c.W, H: c.H, words: c.words.map(o => ({ ...o, id: by.get(o.w).id, nw: rec[by.get(o.w).id] ? 0 : 1, hint: 0, miss: 0, ok: 0 })), fill: {}, lock: {}, cur: 0, pos: 0, hints: 0, given: 0 };
  if (L < 2) for (const w of m.words) if (w.nw) { const [k, ch] = cellsOf(w)[0]; if (!m.lock[k]) { m.fill[k] = ch; m.lock[k] = 1; m.given++; } }
  S.mine = m; mnEnd = null; giveUp = 0; mnT = now(); goWord(0); save(true); mineView();
}
const openAt = (w, from = 0) => { const l = cellsOf(w); for (let i = from; i < l.length; i++) if (!S.mine.lock[l[i][0]]) return i; return -1; };
function goWord(i) { const m = S.mine, w = m.words[i], l = cellsOf(w); m.cur = i; let p = l.findIndex(([k]) => !m.lock[k] && !m.fill[k]); if (p < 0) p = Math.max(0, openAt(w)); m.pos = p; }
function stepWord(d) { const m = S.mine, n = m.words.length; let i = m.cur; for (let j = 0; j < n; j++) { i = (i + d + n) % n; if (!m.words[i].ok) break; } goWord(i); puzzle(); }
function mineKey(ch) {
  const m = S.mine; if (!m || !$('mine').open) return; mnBad = null; const w = m.words[m.cur], l = cellsOf(w); if (w.ok) return;
  if (ch === 'back') { w.redo = 0; let p = m.pos; if (m.lock[l[p][0]] || !m.fill[l[p][0]]) do p--; while (p >= 0 && m.lock[l[p][0]]); if (p >= 0) { m.pos = p; delete m.fill[l[p][0]]; } return puzzle(); }
  if (!/^[a-z]$/.test(ch)) return; if (w.redo) { w.redo = 0; for (const [k] of l) if (!m.lock[k]) delete m.fill[k]; m.pos = openAt(w); }      // 剛拼錯又直接打字：整個字重來。想只改一格，先點那一格
  let p = m.pos; if (p < 0 || m.lock[l[p][0]]) p = openAt(w, Math.max(0, p)); if (p < 0) p = openAt(w); if (p < 0) return; const k = l[p][0]; m.fill[k] = ch; w.typed = 1; beep(420, .04); const nx = openAt(w, p + 1); m.pos = nx < 0 ? p : nx; filled(k); if (S.mine) puzzle();
}
function filled(k) {                                                       // 剛填好的格子，看有沒有哪個字拼完了
  const m = S.mine, now1 = m.words[m.cur];
  for (const w of m.words) { if (w.ok || w !== now1 && !cellsOf(w).some(c => c[0] === k)) continue; const l = cellsOf(w); if (!l.every(([c]) => m.fill[c])) continue;
    if (l.every(([c, ch]) => m.fill[c] === ch)) { w.ok = 1; for (const [c] of l) m.lock[c] = 1; if (w.typed || w.hint) { const ms = Math.min(60000, now() - mnT); mnT = now(); record({ id: w.id }, !w.hint && w.miss < 2, ms); } [523, 784].forEach((f, i) => setTimeout(() => beep(f, .1), i * 80)); }
    else if (w === now1) { w.miss++; mnBad = w; beep(180, .2, 'sine', 90); w.redo = 1; for (let i = l.length - 1; i >= 0; i--) if (!m.lock[l[i][0]]) { m.pos = i; break; } } }
  if (m.words.every(w => w.ok)) return finishMine(); if (now1.ok) { let i = m.cur; do i = (i + 1) % m.words.length; while (m.words[i].ok); goWord(i); } save();
}
const payMine = n => { if (S.coins < n) { beep(200, .1); mineNote(`金幣不夠，要 ${n} 金幣。先用猜的，或先跳到別的字`); return false; } S.coins -= n; hud(); return true; }, mineNote = t => { $('clueNo').textContent = t; };
function mineHint() { const m = S.mine, w = m?.words[m.cur]; if (!w || w.ok) return; mnBad = null; const c = cellsOf(w).find(([k, ch]) => !m.lock[k] && m.fill[k] !== ch) || cellsOf(w).find(([k]) => !m.lock[k]); if (!c || !payMine(MINES[m.L].hint)) return; m.fill[c[0]] = c[1]; m.lock[c[0]] = 1; w.hint++; m.hints++; beep(620, .1, 'sine', 420); const p = openAt(w); if (p >= 0) goWord(m.cur); filled(c[0]); if (S.mine) puzzle(); }
function finishMine() {
  const m = S.mine, M = MINES[m.L], all = new Set(m.words.flatMap(w => cellsOf(w).map(c => c[0]))).size - m.given, q = 1 - m.hints / Math.max(1, all), clean = !m.hints && m.words.every(w => !w.miss), r = easeLv(M.lv); let got, first, best;
  const from = l => draw1(l)[0]; if (q >= .5) { const l = gemPool(Object.entries(GEMS).filter(([, g]) => g.tier === m.L), m.isl), a = [from(l), from(l)], k = clean ? a.sort((x, y) => GEMS[x].w - GEMS[y].w)[0] : a[0], G2 = GEMS[k], z = clamp((Math.random() + Math.random()) / 2 * .6 + .4 * (q - .5) * 2, 0, 1); got = { k, c: +(G2.ct[0] + (G2.ct[1] - G2.ct[0]) * z).toFixed(1), r }; }      // 都沒用提示也沒拼錯：挖兩次選比較稀有的
  else got = { k: from(Object.entries(GEMS).filter(([, g]) => g.tier < 0)), c: 0, r: 1 };
  const o = S.gem[got.k], G2 = GEMS[got.k]; first = !o; best = o && got.c > o.max; S.gem[got.k] = { n: (o?.n || 0) + 1, max: Math.max(o?.max || 0, got.c) }; S.gems.push(got); S.mined = [...S.mined, ...m.words.map(w => w.id)].slice(-150); mnEnd = { L: m.L, got, words: m.words, ease: r }; S.mine = null; mnAt = T;
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, .16), i * 100)); if (G2.ct) hit('mine', got.k); save(true); mineView(); $('mine').scrollTop = 0;
  tellMine(G2.ct ? `${clean ? '完美！' : ''}挖到${G2.name}（${G2.en}），${got.c} 克拉${GEMS[got.k].isl === m.isl ? `，${ISLE[m.isl].name}的特產` : ''}${first ? '，圖鑑新增！' : best ? '，破紀錄！' : ''}` : `提示用太多，寶石碎掉了，只找到${G2.name}（${G2.en}）${first ? '，圖鑑新增！' : ''}`);
}
function quitMine(see) {                                                   // see：付金幣看答案。不看答案就換一坑，不用錢
  const m = S.mine; if (!m) return; const id = see ? 1 : 2; if (now() - giveUp > 4000 || giveK !== id) { giveUp = now(); giveK = id; puzzle(); setTimeout(() => { if (S.mine && $('mine').open && now() - giveUp >= 4000) puzzle(); }, 4100); return; } if (see && !payMine(MINES[m.L].hint * 5)) return; giveUp = 0;
  if (see) for (const w of m.words) if (!w.ok) record({ id: w.id }, false, 4000); S.mined = [...S.mined, ...m.words.map(w => w.id)].slice(-150); mnEnd = see ? { L: m.L, got: null, words: m.words, ease: 1 } : null; S.mine = null; mnAt = T; save(true); mineView(); tellMine(see ? '看了答案，這坑沒有寶石。把這些字記起來' : '這坑先不挖了。選一層重新開始'); }
function puzzle() {
  const m = S.mine; if (!m) return; const w = m.words[m.cur], it = itemOf(w), M = MINES[m.L], l = cellsOf(w), here = new Set(l.map(c => c[0])), at = l[m.pos]?.[0], bad = mnBad && new Set(cellsOf(mnBad).map(c => c[0])), all = new Map(), no = {};
  for (const o of m.words) { cellsOf(o).forEach(([k], i) => { if (!all.has(k)) all.set(k, []); all.get(k).push([m.words.indexOf(o), i]); }); no[key(o.x, o.y)] = o.no; }
  const e = (t, x, c) => { const q = document.createElement(t); if (x !== undefined) q.textContent = x; if (c) q.className = c; return q; }, done = m.words.filter(o => o.ok).length; $('mineCoins').textContent = `${done}／${m.words.length} 個字`;
  // 題目先放，格子再依剩下的高度決定大小
  const blank = eng.C.plain ? it.ex.replace(/\{[^}]+\}/, '＿\u2060＿\u2060＿') : it.ex, zh = m.L < 3 || w.zh || w.ok; $('clueNo').textContent = `${w.d ? '直' : '橫'} ${w.no}　${w.w.length} 個字母`; $('clueZh').textContent = zh ? `${it.pos} ${it.zh}` : `${it.pos}（看例句猜）`; $('clueEx').textContent = blank;
  const sure = now() - giveUp < 4000 ? giveK : 0, two = (id, t, n) => { const s = document.createElement('small'); s.textContent = n; $(id).replaceChildren(t, s); }; $('bZh').hidden = zh; two('bZh', '看中文', `${M.hint} 金幣`); two('bGive', sure === 1 ? '確定看？' : '看答案', `${M.hint * 5} 金幣`); two('bSkip', sure === 2 ? '確定換？' : '換一坑', '免費'); two('bHint', '提示字母', `${M.hint} 金幣`); two('bHear', '聽發音', '免費'); $('mineCoins').textContent = `${S.coins.toLocaleString()} 金幣　${done}／${m.words.length} 字`;
  const used = new Set(m.words.flatMap(o => [...o.w])); $('keys').replaceChildren(...['qwertyuiop', 'asdfghjkl', 'zxcvbnm<'].map(row => { const d = e('div'); for (const ch of row) { const b = e('button', ch === '<' ? '刪除' : ch); b.id = 'k-' + (ch === '<' ? 'back' : ch); b.disabled = m.L < 2 && ch !== '<' && !used.has(ch); b.onclick = () => mineKey(ch === '<' ? 'back' : ch); d.append(b); } return d; }));
  const box = $('grid'), z = Math.max(20, Math.floor(Math.min((box.clientWidth - 10) / m.W, (box.clientHeight - 8) / m.H, 46))), g = e('div'); g.style.cssText = `position:relative;width:${z * m.W + 2}px;height:${z * m.H + 2}px`;
  for (const [k, own] of all) { const [x, y] = unkey(k), b = e('button', m.fill[k] || ''); b.id = 'c-' + x + '-' + y; b.style.cssText = `left:${x * z}px;top:${y * z}px;width:${z + 2}px;height:${z + 2}px;font-size:${Math.round(z * .56)}px`; if (here.has(k)) b.classList.add('on'); if (k === at && !w.ok) b.classList.add('at'); if (own.some(([i]) => m.words[i].ok)) b.classList.add('ok'); else if (m.lock[k]) b.classList.add('lk'); if (bad?.has(k)) b.classList.add('no'); if (no[k]) b.append(e('i', no[k])); b.setAttribute('aria-label', `第 ${y + 1} 列第 ${x + 1} 格 ${m.fill[k] || '空白'}`);
    b.onclick = () => { mnBad = null; let o = own.find(([i]) => i === m.cur); if (!o || own.length > 1 && k === at) o = own.find(([i]) => i !== m.cur && !m.words[i].ok) || o || own[0]; m.cur = o[0]; m.pos = o[1]; m.words[m.cur].redo = 0; puzzle(); }; g.append(b); }
  box.replaceChildren(g);
}
$('bPrev').onclick = () => stepWord(-1); $('bNext').onclick = () => stepWord(1); $('bHear').onclick = () => { const m = S.mine; if (m) sayWord(m.words[m.cur].w); }; $('bHint').onclick = mineHint; $('bGive').onclick = () => quitMine(true); $('bSkip').onclick = () => quitMine(false);
$('bZh').onclick = () => { const m = S.mine, w = m?.words[m.cur]; if (!w || w.zh || !payMine(MINES[m.L].hint)) return; w.zh = 1; m.hints++; save(); puzzle(); };
$('mine').addEventListener('close', () => { mnEnd = null; keys.clear(); hud(); tray(); save(true); }); addEventListener('resize', () => { if ($('mine').open && S.mine && eng) puzzle(); });
addEventListener('keydown', e => { if (!$('mine').open || !S.mine || !eng || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.toLowerCase(); if (/^[a-z]$/.test(k)) mineKey(k); else if (k === 'backspace') mineKey('back'); else if (k === 'enter' || k === 'tab') stepWord(e.shiftKey ? -1 : 1); else if (/^arrow/.test(k)) { const m = S.mine, w = m.words[m.cur], d = k === 'arrowright' || k === 'arrowdown' ? 1 : -1; if ((k === 'arrowup' || k === 'arrowdown') === !!w.d) { m.pos = clamp(m.pos + d, 0, w.w.length - 1); puzzle(); } else stepWord(d); } else return; e.preventDefault(); });
function drawMine(dt) {                                                    // 洞裡的畫面：越深越暗，水晶越多。挖到時寶石會跳出來
  if (!$('mine').open || $('mineLobby').hidden) return; const c = $('cave'), g = c.getContext('2d'), W = 180, H = 84, L = mnEnd ? mnEnd.L : 0, C = [['#3b3a55', '#4d4c6b', '#62617f'], ['#33364f', '#444862', '#575c78'], ['#2a2b45', '#393b58', '#4a4d6e'], ['#25224a', '#332f63', '#48428a']][L]; g.imageSmoothingEnabled = false;
  g.fillStyle = C[0]; g.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { g.fillStyle = C[1 + i % 2]; g.fillRect(hash(i, 1) * W | 0, hash(i, 2) * 62 | 0, 5 + i % 7, 2); } g.fillStyle = '#5d5566'; g.fillRect(0, 66, W, 18); g.fillStyle = '#746a78'; g.fillRect(0, 66, W, 2);
  for (let i = 0; i < 9 + L * 5; i++) { const x = hash(i, 5) * W | 0, up = i % 2, mine = lode(mnIsl), n = 4 + hash(i, 6) * (6 + L * 3) | 0, k = mine.length ? GEMS[mine[4 + i % 12]].col : ['#8fd0f2', '#c9a4f2', '#f3a9ba', '#8fe0b8', '#ffe07a'][i % 5]; for (let j = 0; j < n; j++) { const q = (n - j) * .45 | 0, y = up ? j : 66 - j; g.fillStyle = up ? C[2] : k; g.fillRect(x - q, y, q * 2 + 1, 1); if (!up) { g.fillStyle = '#ffffff'; g.fillRect(x - (q >> 1), y, 1, 1); } } if (!up && Math.sin(T * 2 + i * 2) > .93) { g.fillStyle = '#ffffff'; g.fillRect(x - 2, 66 - n, 5, 1); g.fillRect(x, 64 - n, 1, 5); } }
  g.fillStyle = '#8a5d42'; for (let x = 2; x < W; x += 12) g.fillRect(x, 75, 7, 5); g.fillStyle = '#aab2c6'; g.fillRect(0, 75, W, 1); g.fillRect(0, 79, W, 1); for (const x of [30, 146]) { g.fillStyle = '#a9794f'; g.fillRect(x, 8, 5, 60); g.fillStyle = '#8a5d42'; g.fillRect(x + 4, 8, 1, 60); } g.fillStyle = '#c99a6b'; g.fillRect(24, 6, 134, 5); g.fillStyle = '#8a5d42'; g.fillRect(24, 10, 134, 1);
  const hitting = !mnEnd && S.pick, u = hitting ? Math.max(0, Math.sin(T * 4)) : 0; g.drawImage(look[2][0], 66, 40); const own = lode(mnIsl); if (S.pick) put2(g, PICKS[S.pick].s, 90, 58 - Math.round(u * 6)); const s = mnEnd?.got ? GEMS[mnEnd.got.k].s : null;
  if (s) { const t = Math.min(1, (T - mnAt) * 1.6), y = 46 - Math.sin(t * Math.PI * .5) * 24 + Math.sin(T * 3) * 1.5; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + T * .6; g.fillStyle = '#fff3c4'; g.fillRect(118 + Math.cos(a) * (20 + Math.sin(T * 4 + i) * 2) | 0, y + 10 + Math.sin(a) * 18 | 0, 2, 2); } g.drawImage(s.c, 118 - s.w, Math.round(y) + 10 - s.h, s.w * 2, s.h * 2); }
  else if (!mnEnd) { put2(g, own.length ? GEMS[own[4]].s : ROCKS[0], 112, 68); if (u > .95) { g.fillStyle = '#ffe27a'; for (const [x, y] of [[104, 52], [108, 48], [101, 57]]) g.fillRect(x, y, 2, 2); } }
}
const ROCKS = [GEMS.quartz.s];

// ── 兩家店：馬沙賣寵物和寵物用品，花花賣種子和農具。每天價錢不一樣，答對英文打九折 ─────────────
let store = 'trader', shopTab = 'pets', pcat = '全部'; const NPC = { trader: TRADER, flora: FLORA };
const speak = (l, k = 'calm') => { $('traderSay').textContent = '「' + (Array.isArray(l) ? pick(l) : l) + '」'; const g = $('face').getContext('2d'); g.clearRect(0, 0, 56, 64); g.drawImage(NPC[store].face[k], 0, 0); };
function deal() { const d = today(); if (d !== S.deal.d) S.deal = { d, m: 1, n: 0, b: 0 }; return S.deal; }
const HAGGLE = 3, tag = (base, k) => Math.max(1, Math.round(base * (.88 + hash(deal().d, k) * .2) * deal().m));      // 今天的價錢 × 折扣
function mystery() { const l = Object.entries(ITEMS).filter(([k, i]) => BIG(i) && !i.lv && !lock('b', k) && !S.built[k] && !S.store[k]).sort((a, b) => a[1].cost - b[1].cost).slice(0, 14); return !deal().b && l.length ? l[hash(deal().d, 99) * l.length | 0] : null; }
function openTrader() { openStore('trader'); }
function openStore(who = store) {
  const N = NPC[who], fresh2 = !$('trader').open || who !== store; store = who; if (fresh2) speak(N.say.hi); if (!$('trader').open) $('trader').showModal(); const D = deal(); $('trt').textContent = N.shop; $('traderCoins').textContent = `${S.coins.toLocaleString()} 金幣`;
  const buy = (cost, f) => () => { if (S.coins < cost) { beep(200, .1); speak(N.say.poor); return; } S.coins -= cost; f(); beep(660, .08); setTimeout(() => beep(990, .12), 80); speak(N.say.buy, 'happy'); hud(); tray(); save(true); openStore(); };
  const good = (id, s, zh, en, sub, base, k, f, sub2) => { const cost = tag(base, k), o = cell({ s, zh, en, n: 1, show: 1, id: 'g-' + id, sub: `${cost.toLocaleString()} 金幣`, sub2: sub2 || sub, act: buy(cost, f) }); if (S.coins < cost) o.classList.add('poor'); return o; };
  const bag = (k, n) => () => { S.bag[k] = (S.bag[k] || 0) + n; }, m = mystery(), have = k => `，有 ${S.bag[k] || 0}`; let l, cats = [];
  if (who === 'trader') {
    $('shopTabs').replaceChildren(...[['pets', '寵物'], ['goods', '用品和飼料']].map(([i, t]) => { const e = document.createElement('button'); e.textContent = t; e.id = 'st-' + i; e.setAttribute('aria-pressed', shopTab === i); e.onclick = () => { shopTab = i; openStore(); $('trader').scrollTop = 0; }; return e; }));
    if (shopTab === 'goods') l = [good('snack', SNACK, '點心', 'snacks', '', 14, 4, bag('snack', 5), '5 份' + have('snack')), good('toy', TOY, '玩具球', 'toy ball', '', 20, 11, bag('toy', 5), '5 顆' + have('toy')), good('brush', BRUSH, '刷子', 'brush', '', 10, 12, bag('brush', 10), '10 把' + have('brush')), good('soap', SOAP, '清潔劑', 'pet shampoo', '', 20, 13, bag('soap', 5), '5 瓶' + have('soap')),
      good('hay', HAY, '飼料一大袋', 'animal feed', '', 180, 16, bag('hay', 20), '20 份' + have('hay')), good('snack2', SNACK, '點心禮盒', 'box of snacks', '20 份', 48, 14, bag('snack', 20)), good('kit', PAW, '寵物照顧組', 'pet care kit', '四種各 10 份', 104, 15, () => { for (const k in PETS) S.bag[k] += 10; })];
    else { const all = Object.entries(ANIMALS), lost = all.filter(([k]) => S.pets[k]?.gone), sale = all.filter(([k, a]) => !S.pets[k] && a.cost); cats = ['全部', ...new Set(sale.map(([, a]) => a.cat))]; if (!cats.includes(pcat)) pcat = '全部';
      l = [...lost.map(([k, a]) => cell({ s: a.s, zh: a.name, en: a.en, n: 1, show: 1, id: 'back-' + k, sub: '等你接牠回家', sub2: '答對一題', act: () => fetchPet(k) })), ...sale.filter(([, a]) => pcat === '全部' || a.cat === pcat).sort((a, b) => (lock('p', a[0]) || 0) - (lock('p', b[0]) || 0) || a[1].cost - b[1].cost).map(([k, a]) => { const lk = lock('p', k), o = cell({ s: a.s, zh: a.name, en: a.en, n: !lk, show: 1, id: 'buy-' + k, sub: lk ? `學滿 ${hrs(lk)}` : `${a.cost.toLocaleString()} 金幣`, sub2: ask1 === k ? '再點一次領養' : '', act: () => adoptPet(k) }); if (S.coins < a.cost && !lk) o.classList.add('poor'); return o; })]; }
  } else {
    $('shopTabs').replaceChildren(); const seeds = cell({ s: CROPS.tulip.stages[4], zh: '種子和花苗', en: 'seeds', n: 1, show: 1, id: 'g-seeds', sub: `${Object.keys(CROPS).length} 種`, sub2: '打開看看', act: () => { $('trader').close(); openShop(); } });
    l = [seeds, good('water', CAN, '一大桶水', 'water', '50 份', 44, 1, bag('water', 50)), good('feed', BAG, '肥料一箱', 'fertilizer', '20 份', 52, 2, bag('feed', 20)), good('spray', SPRAY, '農藥一箱', 'pesticide', '20 份', 88, 3, bag('spray', 20)), good('potion', POTION_ART, '體力藥劑', 'energy drink', '3 瓶', 80, 5, bag('potion', 3)), good('cement', CEMENT.s, '水泥一袋', 'cement', '20 份', 140, 6, bag('cement', 20)),
      m && good('deal', m[1].s, `今日限定：${m[1].name}`, m[1].en || '', '放進倉庫', m[1].cost, 8, () => { S.store[m[0]] = (S.store[m[0]] || 0) + 1; deal().b = 1; toast(`${m[1].name}放進倉庫了，按「蓋花園」就能擺`); })].filter(Boolean);
  }
  $('shopTabs').hidden = who !== 'trader'; $('petCats').replaceChildren(...cats.length > 2 ? chips(cats, pcat, c => { pcat = c; openStore(); }) : []); $('goods').replaceChildren(...l);
  const b = $('bHaggle'), left = HAGGLE - D.n, off = who === 'trader' && shopTab === 'pets'; b.hidden = !ENGLISH || off; b.disabled = left <= 0; b.textContent = left > 0 ? `答對一題打九折，今天剩 ${left} 次` : '今天的折扣用完了，明天再來';
  $('traderNote').hidden = off; $('traderNote').textContent = D.m < 1 ? `今天打 ${Math.round(D.m * 100) / 10} 折` : '每天的價錢都不太一樣';
}
$('bHaggle').onclick = () => {
  if (deal().n >= HAGGLE) return; const N = NPC[store]; openQuiz('熟客折扣', band(1), '答對，兩家店的商品都便宜一成。答錯價錢不變', ok => { const D = deal(); D.n++; if (ok) { D.m = clamp(+(D.m - .1).toFixed(2), .7, 1); hit('haggle'); } save(true); speak(ok ? N.say.win : N.say.lose, ok ? 'happy' : 'calm'); openStore(); return `${N.name}：${$('traderSay').textContent}`; }, () => deal().n < HAGGLE);
};
$('trader').addEventListener('close', () => { keys.clear(); hud(); tray(); });

// ── 總地圖和出海 ────────────────────────────────────────
const MW = 380, MH = 250, MS = 6, MO = [168, 66]; let mapBase = null, voyage = null;      // MS：地圖一點等於幾個場景像素
const onMap = (x, y) => { const [X, Y] = iso(x, y); return [MO[0] + X / MS, MO[1] + Y / MS]; };
function mapPixels() {                                                     // 地圖的底：每一點是海、沙還是哪一塊地，只算一次
  if (mapBase) return mapBase; const l = new Array(MW * MH); for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { const X = (i + .5 - MO[0]) * MS, Y = (j + .5 - MO[1]) * MS, x = (X / 16 + Y / 8) / 2, y = (Y / 8 - X / 16) / 2, [d, I] = near(x, y); l[j * MW + i] = isPier(x, y) ? 'pier' : d > 3.2 ? 'deep' : d > 0 ? 'sea' : [cidOf(x, y), I.id, d > sandLine(x, y)]; }
  return mapBase = l;
}
function mapArt() {
  const c = document.createElement('canvas'); c.width = MW; c.height = MH; const g = c.getContext('2d'), im = g.createImageData(MW, MH), D = im.data, col = { deep: RGB('#3683c4'), sea: RGB('#62bfe0'), pier: RGB('#b58255') };
  mapPixels().forEach((v, n) => { let q; if (typeof v === 'string') q = v === 'deep' && hash(n >> 2, n) > .994 ? col.sea : col[v]; else { const T = THEME[v[1]], open = v[0] && S.open[v[0]]; q = v[2] ? T.A[1] : RGB(T.map); if (!open) q = q.map((a, i) => Math.round(a * (((n % MW) + (n / MW | 0)) & 1 ? .56 : .64) + [10, 22, 34][i])); } D.set([...q, 255], n * 4); });
  g.putImageData(im, 0, 0); return c;
}
let mapPic = null;
const needs = I => [[S.boat >= I.boat, `要有${BOATS[I.boat].name}`], [staMax() >= I.cap, `體力上限 ${I.cap}（現在 ${staMax()}，每開墾一塊地加 5）`], [!ENGLISH || S.study >= I.h * 3600, `學滿 ${hrs(I.h)}英文（現在 ${S.study ? hrs(Math.floor(S.study / 360) / 10 || .1) : '還沒開始'}）`], [S.sta >= I.cost || S.trip?.id === I.id, `出發要 ${I.cost} 體力（現在 ${Math.floor(S.sta)}）`]];
function openMap() {
  mapPic = mapArt(); const here = isleAt(me.x, me.y);
  $('isles').replaceChildren(...ISL.map(I => {
    const e = document.createElement('div'), a = document.createElement('b'), n = I.plots.filter(c => S.open[c]).length, known = I.id === 'home' || S.isle[I.id], b = document.createElement('button'); e.className = 'isle'; a.textContent = `${I.name}  ${I.en}`; e.append(a);
    const p = (t, k) => { const q = document.createElement('small'); q.textContent = t; if (k) q.className = k; e.append(q); };
    p(known ? `開墾了 ${n} / ${I.plots.length} 塊` : `${I.say}。一共 ${I.plots.length} 塊地`); const l = known ? [[!!S.boat || I.id === here, '要有船']] : needs(I); if (!known) for (const [ok, t] of l) p((ok ? '✓ ' : '・') + t, ok ? 'good' : ''); if (!known && S.trip?.id === I.id) p(`航行中：${S.trip.n} / 3`, 'good');
    b.id = 'go-' + I.id; b.textContent = I.id === here ? '你在這裡' : known ? '坐船過去' : S.trip?.id === I.id ? '繼續航行' : '出海探險'; b.disabled = I.id === here || !!voyage || !l.every(q => q[0]); b.onclick = () => sail(I.id); e.append(b); return e;
  }));
  const B = BOATS[S.boat + 1], db = $('dock'); db.hidden = !B; if (B) { db.textContent = `碼頭：買${B.name} ${B.cost.toLocaleString()} 金幣`; db.classList.toggle('no', S.coins < B.cost); db.onclick = () => { if (S.coins < B.cost) return toast(`${B.name}還差 ${(B.cost - S.coins).toLocaleString()} 金幣`); S.coins -= B.cost; S.boat++; hit('boat'); [523, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, .14), i * 90)); toast(`買到${B.name}了！選一座島出發`); hud(); save(true); openMap(); }; }
  if (!$('map').open) { $('map').showModal(); $('map').scrollTop = 0; } drawMap(0);
}
function goTo(I) {                                                         // 人和跟著走的寵物一起上岸
  const [x, y] = I.fish; tasks = []; task = null; me.path = []; me.x = x + .5; me.y = y + .5; const p = pals[0]; if (p) { p.to = p.way = null; [p.x, p.y] = freeSpot(me.x + .6, me.y + .6); } shells = []; cam.free = false; [cam.x, cam.y] = iso(me.x, me.y); fresh1 = true;
}
function sail(id) {
  const I = ISLE[id], from = ISLE[isleAt(me.x, me.y)]; if (voyage || I === from) return;
  if (id === 'home' || S.isle[id]) { if (!S.boat) return; voyage = { a: from, b: I, t: 0 }; openMap(); return; }
  if (!needs(I).every(q => q[0])) return; if (S.trip?.id !== id) { S.sta -= I.cost; S.trip = { id, n: 0 }; staBar(); save(true); }
  const land = () => { S.isle[id] = 1; S.open[I.land] = 1; S.trip = null; $('map').close(); goTo(I); plantWorld(); staBar(); hit('sail', id); save(true); return `發現${I.name}（${I.en}）了！以後坐船過去不用再答題`; };
  if (!ENGLISH) return toast(land()); const say = () => `航向${I.name}：還要答對 ${3 - S.trip.n} 題。答錯不會沉船`;
  openQuiz('出海', band(I.far < 7 ? 1 : 2), say, ok => { if (!S.trip) return ''; if (!ok) return '遇到風浪，船在原地打轉。再試一題'; S.trip.n++; save(true); if (S.trip.n < 3) return `順風前進！還要答對 ${3 - S.trip.n} 題`; return land(); }, () => S.trip?.id === id);
}
function drawMap(dt) {
  if (!$('map').open) return; const c = $('chart'), g = c.getContext('2d'); g.drawImage(mapPic, 0, 0); let [x, y] = onMap(me.x, me.y);
  if (voyage) { voyage.t += dt / 1.8; const k = Math.min(1, voyage.t), [a, b] = onMap(...voyage.a.moor), [u, v] = onMap(...voyage.b.moor); x = a + (u - a) * k; y = b + (v - b) * k; g.fillStyle = '#ffffff'; for (let i = 0; i < 1; i += .06) if (i < k) g.fillRect(a + (u - a) * i | 0, b + (v - b) * i | 0, 2, 1); put2(g, BOATS[S.boat].s, x, y + 4 + Math.sin(T * 8)); if (k >= 1) { const I = voyage.b; voyage = null; $('map').close(); goTo(I); toast(`到${I.name}了`); } return; }
  if (S.trip) { const [a, b] = onMap(...ISLE.home.moor), [u, v] = onMap(...ISLE[S.trip.id].moor), k = S.trip.n / 3; g.fillStyle = '#ffffff'; for (let i = 0; i < 1; i += .06) g.fillRect(a + (u - a) * i | 0, b + (v - b) * i | 0, i < k ? 3 : 1, 1); }
  const h = Math.round(Math.abs(Math.sin(T * 3)) * 3); g.fillStyle = INK; g.fillRect(x - 3 | 0, y - 9 - h | 0, 7, 7); g.fillRect(x - 1 | 0, y - 2 - h | 0, 3, 2); g.fillStyle = '#e4574a'; g.fillRect(x - 2 | 0, y - 8 - h | 0, 5, 5); g.fillStyle = '#ffffff'; g.fillRect(x - 1 | 0, y - 7 - h | 0, 2, 2);
}
const put2 = (g, s, x, y) => g.drawImage(s.c, Math.round(x) - s.ax, Math.round(y) - s.ay);
$('bMap').onclick = () => { acted = true; openMap(); }; $('map').addEventListener('close', () => { voyage = null; keys.clear(); });

// ── 圖鑑：作物、魚、建築、衣飾。收集過才會亮，順便認英文 ─────────────────────
const BOOKS = {
  crop: { name: '作物', prize: [200, 500, 900, 1500], list: () => Object.entries(CROPS).map(([k, c]) => ({ s: c.stages[4], cat: c.cat, zh: c.name, en: c.en || EN[k], n: S.got[k], sub: S.got[k] ? `收成 ${S.got[k]} 次` : lock('c', k) ? `學滿 ${hrs(lock('c', k))}` : `種子 ${c.cost} 金幣` })) },
  fish: { name: '釣魚', prize: [300, 800, 1500, 3000], list: () => Object.entries(FISH).map(([k, f]) => ({ s: f.s, cat: f.cat || '魚', zh: f.name, en: f.en, n: S.fish[k]?.n, sub: S.fish[k] ? f.cat === JUNK ? `撈到 ${S.fish[k].n} 次` : `${S.fish[k].n} 次，最大 ${S.fish[k].max} 公分` : f.cat === JUNK ? '釣魚時會勾到' : `用${BAIT[f.tier].name}釣` })) },
  build: { name: '建築', prize: [300, 800, 1500, 3000], list: () => [...HOUSES.map((h, i) => ({ s: { c: h.c, w: h.pix.w, h: h.pix.h }, zh: h.name, en: EN['h' + i], n: S.home >= i, cat: '房子', sub: h.cost ? `${h.cost.toLocaleString()} 金幣` : '一開始的家' })), ...Object.keys(ITEMS).filter(k => !ITEMS[k].lv).flatMap(k => ITEMS[k + 2] ? [k, k + 2, k + 3] : [k]).map(k => [k, ITEMS[k]]).map(([k, i]) => ({ s: i.lv && !S.built[k] ? ITEMS[i.base].s : i.s, id: 'bb-' + k, cat: i.cat, zh: i.name, en: i.en || EN[k === 'lamp' ? 'lampI' : k], n: S.built[k], sub: i.lv ? S.built[k] ? `升級 ${i.cost.toLocaleString()} 金幣` : `把 ${i.lv - 1} 級升級就有` : S.goods[k] ? `收過 ${S.goods[k]} 次${i.make.name}` : lock('b', k) ? `學滿 ${hrs(lock('b', k))}` : `${i.cost.toLocaleString()} 金幣`, sub2: i.make ? `${i.make.name} ${i.make.en}` : '' })), ...Object.entries(FURN).map(([k, f]) => ({ s: f.s, cat: '家具', zh: f.name, en: EN['f_' + k], n: S.built['f_' + k], sub: `${f.cost} 金幣` }))] },
  pet: { name: '寵物', prize: [200, 500, 900, 1500], list: () => Object.entries(ANIMALS).map(([k, a]) => { const o = S.pets[k]; return { s: a.s, cat: a.cat, zh: a.name, en: a.en, n: !!o, show: 1, id: 'pet-' + k, sub: o?.gone ? '在馬沙的店裡' : o ? `親密度 ${bond(k)}／5` : lock('p', k) ? `學滿 ${hrs(lock('p', k))}` : `領養 ${a.cost.toLocaleString()} 金幣`, sub2: o?.gone ? '去接牠回來' : o ? S.pals.includes(k) ? '在外面玩' : '在家休息' : '', act: () => { if (o && !o.gone) return outIn(k); const lk = !o && lock('p', k); if (lk) return toast(lockMsg(a.name, lk)); $('album').close(); shopTab = 'pets'; pcat = a.cat || '動物'; openStore('trader'); $('buy-' + k)?.scrollIntoView({ block: 'center' }); } }; }) },
  gem: { name: '寶石', prize: [300, 900, 1800, 3500], list: () => Object.entries(GEMS).map(([k, g]) => { const o = S.gem[k]; return { s: g.s, cat: g.cat, zh: g.name, en: g.en, n: o?.n, sub2: o && g.ct ? `最大 ${o.max} 克拉` : '', sub: o ? g.ct ? `挖到 ${o.n} 顆` : `挖到 ${o.n} 次` : g.tier < 0 ? '提示用太多會挖到' : `${g.cat}，${ISLE[g.isl].name}較多`, id: 'gb-' + k }; }) },
  wear: { name: '衣飾', prize: [100, 200, 400, 800], list: () => [['clothes', CLOTHES, '衣服'], ['hat', HATS, '配件'], ['color', COLOR_ZH, '顏色']].flatMap(([k, l, sub]) => l.map((zh, i) => ({ s: { c: person({ ...S.look, hat: k === 'hat' ? i : 0, [k]: i })[0][0], w: 22, h: 30 }, zh: k === 'clothes' ? clothName(i, S.look.sex) : zh, en: k === 'clothes' && S.look.sex && ['pinafore dress', 'T-shirt and skirt'][i] || EN[k][i], cat: sub, n: owned(k, i), sub: PRICE[k][i] ? `${PRICE[k][i]} 金幣` : '一開始就有' })).filter(o => o.en)) },
};
let book = 'crop', acat = '全部', ask1 = null, askT = 0;
const again = () => { if ($('album').open) openBook('pet'); if ($('trader').open) openStore('trader'); };
function outIn(k) {                                                        // 養了的寵物：出來玩／回家休息
  const a = ANIMALS[k], o = petOf(k); if (S.pals.includes(k)) { o.n = S.pals.filter(p => p === k).length; S.pals = S.pals.filter(p => p !== k); pals = pals.filter(p => p.k !== k); toast(`${a.name}回家休息了，休息時不會變髒`); }
  else { if (S.pals.length >= OUT) return toast(`外面最多 ${OUT} 隻，先讓別隻休息`); for (let i = Math.max(1, Math.min(o.n || 1, OUT - S.pals.length)); i > 0; i--) { S.pals.unshift(k); addPal(k, 1); } toast(`${a.name}出來了，會跟著你走`); } save(); again();
}
function welcome(k, m) { const a = ANIMALS[k], o = petOf(k); if (S.pals.length < OUT) { S.pals.unshift(k); addPal(k, 1); toast(`${a.name}${m}，會跟著你走`); } else { o.n = 1; toast(`${a.name}先在家休息，外面已經有 ${OUT} 隻了`); } [659, 784, 988].forEach((f, i) => setTimeout(() => beep(f, .14), i * 90)); }
function adoptPet(k) {                                                     // 在馬沙寵物店點兩下領養
  const a = ANIMALS[k], lk = lock('p', k); if (lk) return toast(lockMsg(a.name, lk));
  if (S.coins < a.cost) { beep(200, .1); speak(TRADER.say.poor); return toast(`領養${a.name}還差 ${(a.cost - S.coins).toLocaleString()} 金幣`); } if (ask1 !== k) { ask1 = k; clearTimeout(askT); askT = setTimeout(() => { ask1 = null; again(); }, 4000); return again(); }
  ask1 = null; S.coins -= a.cost; petOf(k); welcome(k, '來到你的農場了'); speak(TRADER.say.adopt, 'happy'); hud(); hit('adopt', k); save(true); again();
}
function fetchPet(k) {                                                     // 離開的寵物：答對一題就能接回來
  const home = () => { const o = petOf(k); if (!o.gone) return ''; delete o.gone; Object.assign(o, { love: CARE.base, d: 0, m: 60 }); const n = o.n || 1; welcome(k, '回家了'); for (let i = 1; i < n && S.pals.length < OUT; i++) { S.pals.push(k); addPal(k); } save(true); again(); return `馬沙：「${pick(TRADER.say.back)}」${ANIMALS[k].name}回家了`; };
  if (!ENGLISH) return toast(home()); openQuiz(`接${ANIMALS[k].name}回家`, band(0), '答對一題，牠就跟你回家', ok => ok ? home() : '牠還在猶豫，再試一題', () => !!S.pets[k]?.gone);
}
function cell(o) {
  const e = document.createElement(o.act ? 'button' : 'div'), c = icon(o.s, 2), a = document.createElement('b'), i = document.createElement('i'), m = document.createElement('small'); e.className = 'cell' + (o.n ? '' : ' none'); if (o.id) e.id = o.id; if (o.act) e.onclick = o.act;
  if (!o.n && !o.show) { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#9fb0c9'; g.fillRect(0, 0, c.width, c.height); } const on = o.n || o.show; a.textContent = on ? o.zh : '？？？'; i.textContent = on ? o.en : ''; m.textContent = o.sub; e.append(c, a, i, m); if (o.sub2 && on) { const t = document.createElement('small'); t.textContent = o.sub2; e.append(t); } return e;
}
function openBook(k = book) {
  if (k !== book) { acat = '全部'; $('album').scrollTop = 0; } book = k; const B = BOOKS[k], l = B.list(), n = l.filter(o => o.n).length, st = S.steps[k] || 0, need = Math.ceil(l.length * (st + 1) / 4), pay = B.prize[st], cs = [...new Set(l.map(o => o.cat))];
  $('bookCats').replaceChildren(...cs.length > 1 ? chips(['全部', ...cs], acat, c => { acat = c; openBook(k); }) : []);
  $('bookTabs').replaceChildren(...Object.entries(BOOKS).map(([i, b]) => { const e = document.createElement('button'); e.textContent = b.name; e.id = 'bk-' + i; e.setAttribute('aria-pressed', i === k); e.onclick = () => openBook(i); return e; }));
  $('bookNum').textContent = `${n} / ${l.length}`; $('bPrize').textContent = st > 3 ? '這本圖鑑的獎金都領完了' : n >= need ? `領獎金 ${pay.toLocaleString()} 金幣` : `集到 ${need} 種送 ${pay.toLocaleString()} 金幣`; $('bPrize').disabled = st > 3 || n < need;
  $('bPrize').onclick = () => { S.steps[k] = st + 1; S.coins += pay; [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, .18), i * 110)); hud(); save(true); openBook(k); };
  $('cells').replaceChildren(...l.filter(o => acat === '全部' || o.cat === acat).map(cell));
  const T2 = $('tankList'); T2.hidden = k !== 'fish' || !S.tank.length; T2.replaceChildren(line(`水族箱：${S.tank.length} / ${tanks()}。養兩天，價錢變兩倍`), ...S.tank.map((f, i) => { const b = document.createElement('button'), v = worth(f); b.className = 'wide'; b.textContent = `賣掉${FISH[f.k].name} ${f.s} 公分：${v} 金幣`; b.onclick = () => { S.tank.splice(i, 1); S.coins += v; beep(660, .08); hud(); save(); openBook('fish'); }; return b; }));
  if (!$('album').open) $('album').showModal();
}

// ── 英文 App 賺的金幣：兩邊放在同一個網站時，用同一個錢包。錢包以 0.1 金幣記帳，畫面上只有金幣，零頭留在 S.silver ─────────────
const WALLET = 'seaside-wallet-v1', ENGLISH = /^http/.test(location.protocol) && /\/garden\//.test(location.pathname) ? '../' : null;
let booted = false; const POOR = ENGLISH ? '按「練英文」去賺金幣' : '海邊的貝殼可以換金幣';
function claim() {
  if (!ENGLISH) return; let w = null; try { w = JSON.parse(localStorage.getItem(WALLET)); } catch {} if (!w?.id) return; let extra = ''; if (w.lv >= 1 && w.lv <= 5 && w.lv !== S.lv) { S.lv = w.lv | 0; save(); } if (w.sec > S.study) { const n = opened(w.sec) - opened(S.study); S.study = w.sec; if (n) extra = `學滿 ${hrs(S.study / 3600)}，解鎖 ${n} 樣新東西`; tray(); save(true); } if (extra) setTimeout(() => toast(extra), w.in > (S.bank[w.id] || 0) ? 2600 : 0); if (!(w.in > 0)) return;
  const got = w.in - (S.bank[w.id] || 0); if (got <= 0) return; S.bank[w.id] = w.in; const all = S.silver + got; S.silver = all % 10; S.coins += all / 10 | 0; hud(); save(true); if (all < 10) return;
  toast(`練英文賺到 ${(all / 10 | 0).toLocaleString()} 金幣`); beep(880, .1); setTimeout(() => beep(1175, .14), 90);
}
function study() { if (!ENGLISH) return say('這個版本還沒接上英文'); local(); location.href = ENGLISH; }
$('bStudy').hidden = !ENGLISH; $('bStudy').onclick = study; addEventListener('storage', e => { if (e.key === WALLET) claim(); }); addEventListener('pageshow', () => { if (booted) claim(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) claim(); });

// ── 聲音（預設關閉） ───────────────────────────────────
let AC = null, sea = null;
function beep(f, d, type = 'square', to) { if (!S.sound || !AC) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.linearRampToValueAtTime(to, t + d); g.gain.setValueAtTime(type === 'square' ? .035 : .08, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d); }
function sound(on) {
  S.sound = on; $('bSound').setAttribute('aria-pressed', on); $('bSound').textContent = on ? '聲音開' : '聲音關'; if (!on) { AC?.suspend(); return; }
  try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); if (!sea) { const b = AC.createBuffer(1, AC.sampleRate * 4, AC.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v = v * .97 + (Math.random() * 2 - 1) * .03; d[i] = v * 5 * (.35 + .65 * Math.sin(i / d.length * Math.PI) ** 2); } sea = AC.createBufferSource(); sea.buffer = b; sea.loop = true; const g = AC.createGain(); g.gain.value = .12; sea.connect(g).connect(AC.destination); sea.start(); } } catch { S.sound = false; }
}
$('bSound').onclick = () => { sound(!S.sound); beep(660, .1); save(); };

// ── 存檔：先存在這台裝置，再同步到帳號 ─────────────────────────
const LS = 'seaside-garden-v1'; let cloud = null, saving = false, saveT = 0, bootT = 0;
const pack = () => { S.t = now(); return JSON.parse(JSON.stringify(S)); };
const obj = o => !!o && typeof o === 'object' && !Array.isArray(o), num = (v, d = 0) => typeof v === 'number' && isFinite(v) ? v : d, valid = d => obj(d) && d.v === 1 && (obj(d.items) || typeof d.coins === 'number');
let mended = 0;
function mend(d) {                                                         // 欄位壞掉就換成預設值，其他照舊。整份看不懂才回傳 null
  if (!valid(d)) return null; const f = fresh(), bad = () => { mended++; };
  for (const k in f) { if (!(k in d)) continue; const v = d[k], t = f[k]; if (k === 'keep') { if (v && !(obj(v) && FISH[v.k])) { d[k] = null; bad(); } } else if (Array.isArray(t) ? !Array.isArray(v) : obj(t) ? !obj(v) : typeof t === 'number' ? typeof v === 'boolean' ? (d[k] = +v, 0) : typeof v !== 'number' || !isFinite(v) || v < 0 && k !== 't' : 0) { d[k] = t; bad(); } }
  const only = (o, ok) => { for (const k in o) if (!ok(o[k], k)) { delete o[k]; bad(); } }, list = (k, ok) => { if (d[k]) { const n = d[k].length; d[k] = d[k].filter(ok); if (d[k].length < n) bad(); } };
  if (d.crops) { only(d.crops, obj); for (const c of Object.values(d.crops)) { c.g = num(c.g); c.w = num(c.w); } } list('room', o => obj(o) && num(o.x, -1) >= 0 && num(o.y, -1) >= 0); list('tank', o => obj(o) && num(o.s, -1) >= 0); list('pals', k => typeof k === 'string'); list('recent', k => typeof k === 'string'); list('crate', v => typeof v === 'number' && isFinite(v) && v >= 0); list('gems', o => obj(o) && !!GEMS[o.k] && num(o.c, -1) >= 0); list('mined', v => typeof v === 'string'); if (d.gem) only(d.gem, obj); if (d.sack) only(d.sack, l => Array.isArray(l) && l.length > 0 && l.every(v => typeof v === 'number' && isFinite(v) && v >= 0)); if (d.mine && !mineOk(d.mine)) { d.mine = null; bad(); }
  if (d.pets) only(d.pets, obj); if (d.fish) only(d.fish, obj); if (d.own) only(d.own, Array.isArray); for (const k of ['work', 'bank', 'goods', 'got', 'steps', 'store']) if (d[k]) only(d[k], v => typeof v === 'number' && isFinite(v)); if (d.sold && (!obj(d.sold.n) || typeof d.sold.d !== 'number')) { d.sold = f.sold; bad(); } if (d.bait) d.bait = f.bait.map((v, i) => num(d.bait[i])); if (d.open) only(d.open, (v, k) => v && /^-?\d+,-?\d+$/.test(k)); if (d.pave) only(d.pave, (v, k) => v && !!cidOf(...k.split(',').map(Number))); if (d.idle) only(d.idle, v => typeof v === 'number' && isFinite(v)); if (d.isle) only(d.isle, (v, k) => v && !!ISLE[k]); if ('trip' in d && !(obj(d.trip) && ISLE[d.trip.id] && num(d.trip.n, -1) >= 0)) d.trip = null; if ('stall' in d && typeof d.stall !== 'string') d.stall = ''; for (const k of ['stall2', 'stall3']) if (k in d && typeof d[k] !== 'string') d[k] = ''; if (d.deal) d.deal = { d: num(d.deal.d), m: clamp(num(d.deal.m, 1), .7, 1), n: num(d.deal.n), b: num(d.deal.b) }; if (d.bag) for (const k in d.bag) d.bag[k] = num(d.bag[k]);
  if (d.look) { if (!('sex' in d.look)) d.look.sex = 0; const top = { sex: SEX.length, skin: SKINS.length, eyes: EYES.length, clothes: CLOTHES.length, color: CLOTHC.length, hair: HAIRS.length, hairColor: HAIRC.length, hat: HATS.length }; for (const k in top) if (!(Number.isInteger(d.look[k]) && d.look[k] >= 0 && d.look[k] < top[k])) { d.look[k] = f.look[k]; bad(); } }
  for (const [k, n] of [['home', HOUSES.length], ['build', PARTS.length], ['rod', RODS.length], ['pick', PICKS.length], ['boat', BOATS.length], ['wall', PAPER.length], ['floor', FLOORS.length]]) if (k in d && d[k] !== clamp(d[k] | 0, 0, n - 1)) { d[k] = clamp(d[k] | 0, 0, n - 1); bad(); } if ('goal' in d) d.goal |= 0; return d;
}
function adopt(d) {                                                        // 載入時，把離線的時間補給作物
  S = { ...fresh(), ...JSON.parse(JSON.stringify(d)) };
  if (!d.rev) { S.hoe = 1; S.home = HOUSES.length - 1; for (const k in PRICE) if (PRICE[k][S.look[k]]) S.own[k] = [S.look[k]]; for (const c of Object.values(S.crops)) c.f = c.b = 1; }        // 第一版的存檔：大房子、身上的衣服、種到一半的作物都保留
  S.bag = { ...fresh().bag, ...S.bag }; S.sack = { ...S.sack }; if (S.crate.length) { S.sack.old = [...(S.sack.old || []), ...S.crate]; S.crate = []; }      /* 第八版以前的箱子只記價錢，放進背包的「其他收成」 */
  S.gem = { ...S.gem }; S.room = (S.room || []).filter(f => FURN[f.k]); S.tank = S.tank.filter(f => FISH[f.k]); S.built = { ...S.built }; for (const v of Object.values(S.items)) S.built[v] = 1; for (const f of S.room) S.built['f_' + f.k] = 1; for (const f of ['work', 'goods', 'pets', 'steps']) S[f] = { ...S[f] }; S.recent = S.recent.filter(k => CROPS[k]); if (!CROPS[S.seed]) S.seed = 'carrot'; if (!S.recent.includes(S.seed)) S.recent.unshift(S.seed); S.pals = S.pals.filter(k => ANIMALS[k]); for (const k of S.pals) petOf(k); for (const k in S.items) if (!ITEMS[S.items[k]]) delete S.items[k];
  if (!d.open) { S.coins += LAND_PAID[clamp(d.land | 0, 0, 2)]; S.land = 0; }      // 第四版以前的存檔：退還擴地的錢
  if (d.open && !d.map) for (const k in d.open) if (k[0] === '7') S.open['8' + k.slice(1)] = 1;      // 第五版的最右邊那排比較寬，現在分成兩塊
  S.open = { ...fresh().open, ...S.open }; for (const c in S.open) if (!PLOTS[c]) delete S.open[c];
  for (const [k, v] of Object.entries(S.items)) for (const [x, y] of spread(v, ...unkey(k))) { const c = cidOf(x, y); if (!c) continue; if (PLOTS[c].isl !== 'home') { S.open[c] = 1; S.isle[PLOTS[c].isl] = 1; continue; } let [a, b] = c.split(',').map(Number); while (!START.includes(a + ',' + b)) { if (PLOTS[a + ',' + b]) S.open[a + ',' + b] = 1; if (a < 1) a++; else if (a > 2) a--; else if (b < 1) b++; else b--; } }      // 有擺東西的地，連同走過去的路，一定是開墾好的
  for (const id in S.isle) S.open[ISLE[id].land] = 1; S.map = 2; S.lv = clamp(S.lv | 0, 1, 5); for (const k in S.pave) if (S.items[k] === 'bed') delete S.pave[k];
  S.sta = clamp(S.sta, 0, staMax()); setHouse(S.home); for (const k in S.work) if (!ITEMS[S.items[k]]?.make) delete S.work[k]; for (const k in S.crops) if (!CROPS[S.crops[k].k] || !isBed(S.items[k])) delete S.crops[k];
  recalc(); plantWorld(); fresh1 = true; for (const k in S.pets) if (ANIMALS[k]) petOf(k); S.pals = S.pals.filter(k => !S.pets[k]?.gone); if (S.t) { const gap = clamp((now() - S.t) / 1000, 0, 60 * 86400); grow(gap); if (S.caring) care(Math.min(gap, CARE.away)); } S.caring = 1;      /* 舊存檔第一次升級，不補算以前沒照顧的日子 */ look = person(S.look); pals = []; S.pals.forEach(k => addPal(k)); tasks = []; task = null; me.path = []; if (blocked(Math.floor(me.x), Math.floor(me.y))) [me.x, me.y] = freeSpot(6.5, 9.5); fallow(); if (booted) askWho();
  shown = -1; staShown = ''; staBar(); sellBar(); $('bSound').setAttribute('aria-pressed', false); S.sound = false; tray(); hud();
}
// 開兩個分頁時，別的分頁存過就改用那一份，不要拿舊的蓋掉它
let seenT; const stored = () => { try { return JSON.parse(localStorage.getItem(LS)); } catch { return null; } };
function follow() { const d = stored(); if (seenT === undefined || !valid(d) || d.t === seenT) return false; seenT = d.t; fs = { st: 'idle', t: 0 }; fq = null; adopt(mend(d)); S.keep = null; dirty = false; document.querySelectorAll('dialog[open]').forEach(e => e.close()); return true; }
function local() { if (follow()) return S; const d = pack(); try { localStorage.setItem(LS, JSON.stringify(d)); seenT = d.t; } catch {} return d; }
addEventListener('storage', e => { if (e.key === LS && booted) follow(); });
function save(fast) { S.caring = 1; dirty = true; clearTimeout(saveT); saveT = setTimeout(flush, fast ? 0 : 1500); }
async function flush() { if (!dirty) return; const d = local(); if (!cloud || saving) return; dirty = false; saving = true; try { await cloud.set(d); $('where').textContent = '進度已存到你的帳號，換裝置也能繼續。'; } catch { dirty = true; } saving = false; if (dirty) { clearTimeout(saveT); saveT = setTimeout(flush, 8000); } }
document.addEventListener('visibilitychange', () => { if (document.hidden) { dirty = true; flush(); } }); addEventListener('pagehide', () => local());
setInterval(() => { if (!document.hidden && acted) save(); }, 45000);
async function connect() {
  try {
    const db = await window.claude?.use?.('db'), user = await window.claude?.use?.('user'); if (!db || !user) return; const id = await user.id(); if (!id) return; const doc = db.doc(`data/users/${id}/garden`);
    for (let i = 0; i < 6; i++) { const s = await doc.get(); if (s.metadata?.fromCache) { await new Promise(r => setTimeout(r, 3000)); continue; } const d = s.exists ? s.data() : null; if (valid(d) && d.t > bootT + 2000 && mend(d)) { adopt(d); seenT = stored()?.t; toast('讀到你的花園了'); } cloud = doc; dirty = true; if (acted || bootT > (d?.t || 0)) flush(); $('where').textContent = '進度會存到你的帳號，換裝置也能繼續。'; return; }
  } catch {}
}

// ── 開始 ─────────────────────────────────────────────
function boot(hot) {
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, keepRaw = (k, v) => { try { localStorage.setItem(k, v); } catch {} }, raw = get(LS), old = get(LS + '-prev'), read = t => { try { return JSON.parse(t); } catch { return null; } };
  let d = read(raw), note = ''; const age = d?.t; if (valid(hot?.save) && (!valid(d) || hot.save.t >= d.t)) d = hot.save;
  const start = o => { try { mended = 0; if (!mend(o)) return false; bootT = num(o.t); adopt(o); return true; } catch { return false; } };
  if (start(d)) { if (mended) { keepRaw(LS + '-broken', raw); note = '存檔有一小部分壞掉，已經修好，原本的也留了一份'; } else if (raw && num(d.t) - num(read(old)?.t) > 432e5) keepRaw(LS + '-prev', raw); }      // 每半天留一份備份
  else if (raw) { keepRaw(LS + '-broken', raw); if (start(read(old))) note = '存檔壞掉了，已經換回上一份備份'; else { adopt(fresh()); note = '存檔讀不到，先開新的花園，壞掉的那份有留著'; } } else adopt(fresh());
  seenT = age; if (raw === null) seenT = undefined; booted = true; if (note) setTimeout(() => toast(note), 600); sellKeep(); claim(); resize(); askWho(); [cam.x, cam.y] = iso(me.x + 1.6, me.y + .6); connect();
  let last = performance.now(); const loop = t => { const dt = Math.min(.25, (t - last) / 1000); last = t; for (let r = dt; r > 0; r -= .05) step(Math.min(r, .05)); draw(); mirror(); drawPet(dt); drawWho(); drawRoom(dt); drawFish(dt); drawMine(dt); drawMap(dt); requestAnimationFrame(loop); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { const gap = (performance.now() - last) / 1000; if (gap > 1) { grow(gap); care(Math.min(gap, CARE.away)); } last = performance.now(); } });
  addEventListener('resize', resize); requestAnimationFrame(loop);
}
window.garden = { frame: () => { T += .016; draw(); }, weather: v => { rain = v; }, gemPool, draw1, boss, moveBoss, look: (x, y) => { cam.free = true; [cam.x, cam.y] = iso(x, y); }, toWorld, spot: (x, y) => { const [X, Y] = iso(x, y); return [(X - Math.round(cam.x) + VW / 2) * css, (Y - Math.round(cam.y) + VH / 2) * css]; }, zoomInfo: () => ({ css, VW, VH, mag }), askWho, openWardrobe, wild, openable, plot, askWild, explore, drink, giveWord, sellBar, staMax, cidOf, addPal, tired, hit, GOALS, get shells() { return shells; }, get tasks() { return tasks; }, get S() { return S; }, get seenT() { return seenT; }, tap, buildAt, movePal, me, fresh, setHouse, openHome, openFish, openBook, openShop, NEED, lock, market, today, useBuild, place, petOf, CARE, setBrush: b => { brush = b; }, get pals() { return pals; }, N: 34, blocked, buildable, land, openTrader, openMap, sail, qAnswer: () => qz?.ans, goTo, fallow, band, isleAt, get trader() { return stands[0]; }, get stands() { return stands; }, openStore, openMine, startMine, mineKey, gemWorth, bagPanel, stash, hayOf, get mn() { return S.mine; }, openPet, care, useOn, menu: k => { drawer = k; tray(); }, get chunks() { return chunks; }, FALLOW, route, get fq() { return fq; }, adopt, step, draw, iso, cam, setRain: v => rain = v, toScreen: (x, y) => { const [X, Y] = iso(x + .5, y + .5); return [(X - Math.round(cam.x) + VW / 2) * css, (Y - Math.round(cam.y) + VH / 2) * css]; } };
window.claude?.hot?.snapshot(() => ({ save: pack() }));
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
}
