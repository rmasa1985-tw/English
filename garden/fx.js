// 花園的季節和天氣效果：雪、花瓣、落葉、雲影、海鷗、跳出水面的魚、彩虹、星光、跨年煙火。
// 只管畫面：不讀寫存檔，不影響作物、金幣和操作。拿掉這個檔案的呼叫，遊戲規則也不會變。
const FX = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, D = new Date(), M = D.getMonth() + 1, DAY = D.getDate();
  const season = M === 12 || M < 3 ? 'winter' : M < 6 ? 'spring' : M < 9 ? 'summer' : 'autumn';
  const party = (M === 12 && DAY >= 30) || (M === 1 && DAY <= 3);           // 跨年煙火：12/30～1/3 的花園夜晚
  const mod = (a, n) => ((a % n) + n) % n, px = (G, c, x, y, w = 1, h = 1) => { G.fillStyle = c; G.fillRect(Math.round(x), Math.round(y), w, h); };

  // ── 冬天：草地一塊一塊的積雪，樹和屋頂戴一層雪。畫地面時問這裡 ──
  const SNOW = [[255, 255, 255], [238, 246, 253], [214, 229, 244]];
  const GOLD = [[204, 200, 104], [214, 190, 98], [178, 194, 98]];
  const snowAt = (x, y, by) => {
    if (season === 'autumn') { const n = noise(x * .3 + 40, y * .3 + 7) + (noise(x * 1.3, y * 1.3) - .5) * .4 + (by - .5) * .22; return n < .62 ? null : GOLD[n < .68 ? 2 : n < .8 ? 0 : 1]; }
    if (season === 'spring') { const n = noise(x * .35 + 40, y * .35 + 7), h = hash(x * 16 | 0, y * 16 | 0); return n > .58 && h > .955 ? (h > .985 ? [255, 240, 150] : h > .97 ? [255, 255, 255] : [255, 178, 208]) : null; }
    if (season !== 'winter') return null; const n = noise(x * .27 + 40, y * .27 + 7) + (noise(x * 1.1, y * 1.1) - .5) * .34 + (by - .5) * .1; return n < .6 ? null : n < .63 ? SNOW[2] : n < .73 ? SNOW[1] : SNOW[0];
  };
  const caps = new WeakMap();
  function capOne(c, deep) {
    const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const g = o.getContext('2d'); g.drawImage(c, 0, 0); const im = g.getImageData(0, 0, o.width, o.height), d = im.data, W = o.width, H = o.height;
    for (let x = 0; x < W; x++) { let y = 0; while (y < H && d[(y * W + x) * 4 + 3] < 200) y++; if (y >= H * .72) continue; const n = deep + (hash(x >> 1, W) * 2.4 | 0); for (let j = 1; j <= n && y + j < H; j++) { const k = ((y + j) * W + x) * 4; if (d[k + 3] < 200) break; const s = SNOW[j === n ? 2 : j === n - 1 ? 1 : 0]; d[k] = s[0]; d[k + 1] = s[1]; d[k + 2] = s[2]; } }
    g.putImageData(im, 0, 0); return o;
  }
  const cap = (s, deep = 3) => { if (season !== 'winter' || !s) return s; let r = caps.get(s); if (!r) caps.set(s, r = { ...s, c: capOne(s.c, deep), f: s.f && capOne(s.f, deep) }); return r; };

  // ── 雲影：幾朵大雲慢慢飄過地面 ──
  const clouds = [0, 1, 2].map(k => { const c = document.createElement('canvas'); c.width = 170; c.height = 84; const g = c.getContext('2d'); g.fillStyle = 'rgb(34,58,120)'; for (let y = 0; y < 84; y++) for (let x = 0; x < 170; x++) { let v = 0; for (let i = 0; i < 6; i++) { const X = 34 + hash(i, k * 9 + 1) * 102, Y = 30 + hash(i, k * 9 + 2) * 24, r = 20 + hash(i, k * 9 + 3) * 14; v = Math.max(v, 1 - Math.hypot((x - X) / r, (y - Y) / (r * .62))); } if (v > bayer(x, y) * .22) g.fillRect(x, y, 1, 1); } return c; });
  function shadows(G, e) { G.globalAlpha = .1; const CW = 330, CH = 230, ox = e.T * 5; for (let b = Math.floor((e.cy - 90) / CH); b <= (e.cy + e.VH) / CH; b++) for (let a = Math.floor((e.cx - ox - 180) / CW); a <= (e.cx + e.VW - ox) / CW; a++) { const h = hash(a, b * 7 + 3); if (h > .55) continue; G.drawImage(clouds[h * 97 % 3 | 0], Math.round(a * CW + ox + hash(b, a) * 130), Math.round(b * CH + hash(a + 5, b) * 120)); } G.globalAlpha = 1; }

  // ── 飄的東西：跟著世界走，鏡頭移動時不會黏在螢幕上 ──
  function drift(G, e) {
    const area = e.VW * e.VH, at = (i, vx, vy, s) => [e.cx + mod(hash(i, 11) * e.VW + e.T * vx * (.6 + hash(i, 13) * .8) + Math.sin(e.T * .9 + i) * s - e.cx, e.VW), e.cy + mod(hash(i, 12) * e.VH + e.T * vy * (.6 + hash(i, 14) * .8) - e.cy, e.VH)];
    if (season === 'winter') for (let i = 0; i < area / 1500; i++) { const [x, y] = at(i, 7, 17, 5), big = hash(i, 15) > .7; px(G, big ? '#ffffff' : '#e6f1fc', x, y, big ? 2 : 1, big ? 2 : 1); }
    else if (season === 'spring') for (let i = 0; i < area / 5200; i++) { const [x, y] = at(i, 13, 13, 8), f = (e.T * 3 + i | 0) % 3; px(G, i % 3 ? '#ffc4dc' : '#fff0f6', x, y, f ? 2 : 1, f === 2 ? 1 : 2); }
    else if (season === 'autumn') for (let i = 0; i < area / 6500; i++) { const [x, y] = at(i, 15, 15, 10), f = (e.T * 3 + i | 0) % 2; px(G, ['#e58a3c', '#d9603b', '#f0b94a'][i % 3], x, y, f ? 3 : 2, f ? 1 : 2); }
    else for (let i = 0; i < area / 9000; i++) { const [x, y] = at(i, 9, -5, 9); px(G, '#fffbe6', x, y); }
  }

  // ── 海鷗飛過（地上有影子）、魚跳出水面 ──
  let gulls = [], gullT = 6, fish = [], fishT = 4;
  const GULL = [[[-5, -2, 2], [-3, -1, 2], [-1, 0, 3], [2, -1, 2], [4, -2, 2]], [[-5, 1, 2], [-3, 0, 2], [-1, 0, 3], [2, 0, 2], [4, 1, 2]]];
  function life(e, dt, day) {
    if ((gullT -= dt) < 0) { gullT = 14 + Math.random() * 16; if (day && !e.rain) { const s = Math.random() < .5 ? 1 : -1, n = 1 + (Math.random() * 3 | 0), y = e.cy + e.VH * (.15 + Math.random() * .5); for (let i = 0; i < n; i++) gulls.push({ x: (s > 0 ? e.cx - 20 : e.cx + e.VW + 20) - s * i * 13, y: y + (i % 2 ? 9 : 0) * (i > 1 ? -1 : 1), s, p: i * 1.3 }); } }
    for (const g of gulls) { g.x += g.s * 34 * dt; g.y -= 5 * dt; } gulls = gulls.filter(g => g.x > e.cx - 160 && g.x < e.cx + e.VW + 160);
    if ((fishT -= dt) < 0) { fishT = 3 + Math.random() * 6; for (let i = 0; i < 12; i++) { const X = e.cx + Math.random() * e.VW, Y = e.cy + Math.random() * e.VH; if (sea(X, Y) > 1.6) { fish.push({ x: X, y: Y, t: 0, s: Math.random() < .5 ? 1 : -1 }); break; } } }
    for (const f of fish) f.t += dt; fish = fish.filter(f => f.t < 1.7);
  }
  const sea = (X, Y) => near((X / 16 + Y / 8) / 2, (Y / 8 - X / 16) / 2)[0];
  function animals(G, e) {
    for (const f of fish) {
      const k = f.t / .8; if (k < 1) { const x = f.x + f.s * k * 15, y = f.y - Math.sin(k * Math.PI) * 12, up = k < .5 ? -1 : 1; px(G, '#5f7fb4', x - 2, y, 5, 2); px(G, '#dcebfa', x - 1, y + 1, 3, 1); px(G, '#5f7fb4', x - f.s * 4, y - up, 2, 2); }
      const r = k < 1 ? f.t * 7 : (f.t - .8) * 9 + 2, o = k < 1 ? 0 : 15 * f.s; G.fillStyle = `rgba(255,255,255,${Math.max(0, .8 - r / 11)})`; G.fillRect(Math.round(f.x + o - r), Math.round(f.y), Math.round(r * .8), 1); G.fillRect(Math.round(f.x + o + r * .3), Math.round(f.y), Math.round(r * .8), 1); G.fillRect(Math.round(f.x + o - r * .4), Math.round(f.y - r * .4), Math.round(r * .8), 1);
    }
    for (const g of gulls) { const w = GULL[(e.T * 4 + g.p | 0) % 2]; G.fillStyle = 'rgba(30,50,100,.16)'; G.fillRect(Math.round(g.x) - 3, Math.round(g.y) + 46, 8, 2); for (const [x, y, n] of w) { px(G, '#7f93b5', g.x + x, g.y + y + 1, n); px(G, '#ffffff', g.x + x, g.y + y, n); } px(G, '#f2a93c', g.x + g.s * 3 + (g.s > 0 ? 0 : 1), g.y + 1); }
  }

  // ── 下雨的水花、雨後的彩虹 ──
  let wasRain = 0, bow = null; const BOW = ['#ff8f8f', '#ffc07a', '#fff08a', '#9be8a0', '#8fcaff', '#b9a5ff'];
  function wet(G, e, dt, day) {
    if (e.rain) for (let i = 0; i < e.VW * e.VH / 2600; i++) { const q = e.T * 2.4 + hash(i, 21), n = Math.floor(q), f = q - n, x = e.cx + mod(hash(i, n) * e.VW - e.cx, e.VW), y = e.cy + mod(hash(n, i) * e.VH - e.cy, e.VH); G.fillStyle = `rgba(235,247,255,${.7 - f * .7})`; const r = 1 + f * 3 | 0; G.fillRect(x - r | 0, y | 0, 1, 1); G.fillRect(x + r | 0, y | 0, 1, 1); G.fillRect(x | 0, y - (r >> 1) | 0, 1, 1); }
    if (wasRain && !e.rain && day) bow = { x: e.cx + e.VW * .52, y: e.cy + e.VH * .52, t: 0 }; wasRain = e.rain;
    if (bow) { bow.t += dt; const a = Math.min(1, bow.t / 3, (30 - bow.t) / 4); if (a <= 0) { bow = null; return; } G.globalAlpha = a * .5; const R = 96; for (let k = 0; k < 6; k++) { G.fillStyle = BOW[k]; const r = R - k * 3; let py = null; for (let x = -r; x <= r; x++) { const y = -Math.sqrt(r * r - x * x) | 0, h = py === null ? 3 : Math.max(3, Math.min(9, Math.abs(y - py) + 3)); if (bayer(x + 200, 0) * .5 < 1 - Math.abs(y) / R * .15) G.fillRect(Math.round(bow.x) + x, Math.round(bow.y) + y, 1, y > -4 ? 1 : h); py = y; } } G.globalAlpha = 1; }
  }

  // ── 夜晚：海面的星光和月亮倒影 ──
  const cells = new Map(); let moon = null;
  function stars(G, e) {
    const C = 17; if (cells.size > 6000) cells.clear();
    for (let b = Math.floor(e.cy / C); b <= (e.cy + e.VH) / C; b++) for (let a = Math.floor(e.cx / C); a <= (e.cx + e.VW) / C; a++) { const k = a + ',' + b, x = a * C + (hash(a, b) * C | 0), y = b * C + (hash(b, a + 9) * C | 0); let s = cells.get(k); if (s === undefined) cells.set(k, s = hash(a + 3, b + 5) < .62 && sea(x, y) > 1); if (!s) continue; const t = Math.sin(e.T * (.6 + hash(a, 4)) + hash(a, b + 1) * 6.3); if (t < -.1) continue; px(G, t > .8 ? '#ffffff' : t > .4 ? '#a9c4f5' : '#5f7fc4', x, y); if (t > .93) { px(G, '#7fa0e0', x - 1, y, 3); px(G, '#7fa0e0', x, y - 1, 1, 3); px(G, '#ffffff', x, y); } }
    if (!moon) { let y = 19; while (y < 40 && near(13, y)[0] < 2.6) y += .5; moon = [(13 - y) * 16, (13 + y) * 8]; }
    const [mx, my] = moon; if (mx > e.cx - 30 && mx < e.cx + e.VW + 30 && my > e.cy - 40 && my < e.cy + e.VH + 40) for (let j = -9; j <= 22; j++) { const r = j < 9 ? Math.sqrt(100 - j * j) : 7 - (j - 9) * .4, w = Math.sin(e.T * 1.7 + j * 1.1) * (j < 0 ? .8 : 2.4); if (r < 1 || (j > 2 && (j + (e.T * 1.5 | 0)) % 3 === 0)) continue; px(G, j < 3 ? '#e8dfae' : j < 10 ? '#b9b28e' : '#6f7390', mx + w - r, my + j, Math.round(r * 2)); }
  }

  // ── 跨年煙火 ──
  let shots = [], sparks = [], shotT = 1, flash = null; const HUE = [['#ffd873', '#ff9d5c'], ['#8fd0ff', '#5a8dff'], ['#ffa9cf', '#ff6d9e'], ['#a9f0b4', '#4fc98a'], ['#d9c2ff', '#9a7bf0'], ['#ffffff', '#ffe9a3']];
  function fire(G, e, dt) {
    if ((shotT -= dt) < 0) { shotT = .35 + Math.random() * 1.1; const y = e.VH * (.2 + Math.random() * .26); shots.push({ x: e.VW * (.14 + Math.random() * .72), y: e.VH * .74, to: y, c: HUE[Math.random() * HUE.length | 0], ring: Math.random() < .35 }); }
    for (const s of shots) { s.y -= (30 + (s.y - s.to) * 2.6) * dt; if (s.y > s.to) { px(G, '#fff3c4', e.cx + s.x, e.cy + s.y, 1, 3); px(G, '#8a6a3a', e.cx + s.x + Math.sin(s.y) * .8, e.cy + s.y + 4, 1, 4); continue; } s.done = 1; const n = s.ring ? 44 : 84, v = 58 + Math.random() * 30; flash = { x: s.x, y: s.y, t: 0, c: s.c[1] }; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * .1, r = s.ring ? v : v * (.25 + Math.random() * .85); sparks.push({ x: s.x, y: s.y, vx: Math.cos(a) * r, vy: Math.sin(a) * r, t: 0, l: 1.3 + Math.random() * .9, c: s.c }); } }
    shots = shots.filter(s => !s.done);
    if (flash) { flash.t += dt; const a = .16 * (1 - flash.t / .6); if (a <= 0) flash = null; else { G.fillStyle = flash.c; for (const r of [70, 46, 24]) { G.globalAlpha = a * .6; G.beginPath(); G.ellipse(e.cx + flash.x, e.cy + flash.y, r, r, 0, 0, 7); G.fill(); } G.globalAlpha = 1; } }
    for (const p of sparks) { p.t += dt; p.vx *= 1 - dt * 1.1; p.vy = p.vy * (1 - dt * 1.1) + 15 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = p.t / p.l; if (k > .75 && Math.sin(p.t * 40 + p.x) < 0) continue; G.globalAlpha = Math.min(1, 1.5 - k * 1.4); px(G, k < .1 ? '#fffbe6' : p.c[k < .65 ? 0 : 1], e.cx + p.x, e.cy + p.y, k < .5 ? 2 : 1, k < .5 ? 2 : 1); if (k < .8) { px(G, p.c[0], e.cx + p.x - p.vx * .04, e.cy + p.y - p.vy * .04); px(G, p.c[1], e.cx + p.x - p.vx * .09, e.cy + p.y - p.vy * .09); } }
    G.globalAlpha = 1; sparks = sparks.filter(p => p.t < p.l);
  }

  let last = 0; const step = T => { const dt = Math.min(.1, Math.max(0, T - last)); last = T; return dt; };
  return {
    season, party, snowAt, cap,
    /** 畫完人和房子、調整日夜之前 */
    air(G, e) { const day = e.clock < .66 || e.clock > .97, dt = e.dt = step(e.T); if (day && !e.rain) shadows(G, e); if (!calm) { life(e, dt, day); animals(G, e); if (!e.rain) drift(G, e); } wet(G, e, dt, day); },
    /** 夜晚的光，已經是 lighter 模式 */
    night(G, e) { stars(G, e); if (party && !calm && !e.rain && e.clock > .74 && e.clock < .95) fire(G, e, e.dt || 0); else if (shots.length || sparks.length) { shots = []; sparks = []; } },
  };
})();
