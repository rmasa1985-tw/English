// data-buildings.js：更多建築。在 art.js 之後、game.js 之前載入。
// 全部放在一個區塊裡，不會和別的檔案撞名。
// 畫法：一個有「深度」的等角小舞台 Iso。先畫後畫都沒關係，前面的東西一定會擋住後面的。
let levelArt, levelable;
{
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const memo = new Map(), sh = (c, t) => { const k = c + t; if (!memo.has(k)) memo.set(k, mix(c, '#39407a', t)); return memo.get(k); }, li = (c, t) => { const k = c + '+' + t; if (!memo.has(k)) memo.set(k, mix(c, '#ffffff', t)); return memo.get(k); };
const ramp = c => [sh(c, .4), sh(c, .2), c, li(c, .38)];             // 暗 → 亮，給圓的東西和樹葉用

// ── 材質：mat(面)(u, v, 高, X, Y)。面 0 = 左前（亮），1 = 右前（暗）。u、v 用像素 ──────────
const flat = c => s => { const b = s ? sh(c, .2) : c; return () => b; };
const plank = (c, n = 5) => s => { const b = s ? sh(c, .2) : c, l = sh(b, .15), k = sh(b, .3); return (u, v, H) => v > H - 2 ? k : v % n < 1 ? l : b; };
const board = (c, n = 4) => s => { const b = s ? sh(c, .2) : c, l = sh(b, .18), k = sh(b, .3); return (u, v, H) => v > H - 2 ? k : u % n < 1 ? l : b; };
const brick = c => s => { const b = s ? sh(c, .2) : c, m = li(b, .32), k = sh(b, .13); return (u, v) => { const r = v / 4 | 0; return v % 4 < 1 || (u + (r & 1) * 4) % 8 < 1 ? m : hash((u + (r & 1) * 4) / 8 | 0, r) > .6 ? k : b; }; };
const stone = c => s => { const b = s ? sh(c, .2) : c, m = sh(b, .24), k = sh(b, .1), l = li(b, .3); return (u, v) => { const r = v / 6 | 0, w = 7 + (hash(r, 7) * 4 | 0), q = u + hash(r, 3) * 9; return v % 6 < 1 || q % w < 1 ? m : hash(q / w | 0, r) > .66 ? k : v % 6 < 2 ? l : b; }; };
const logs = c => s => { const b = s ? sh(c, .2) : c, l = li(b, .28), k = sh(b, .34); return (u, v) => { const f = v % 6; return f < 1 ? k : f < 3 ? l : f < 5 ? b : sh(b, .14); }; };
const stripe = (a, c, n = 4) => s => { const A = s ? sh(a, .16) : a, B = s ? sh(c, .16) : c; return u => (u / n | 0) & 1 ? B : A; };
const plaster = (c, base = '#a9b6cf', h = 5) => s => { const b = s ? sh(c, .2) : c, d = s ? sh(base, .2) : base; return (u, v, H, X, Y) => v > H - h ? d : hash(X, Y) > .965 ? sh(b, .1) : b; };
const thatch0 = (c = '#e3bd6a') => s => { const b = s ? sh(c, .16) : c, l = li(b, .3), k = sh(b, .2); return (u, v) => { const r = hash(u | 0, v / 5 | 0); return v % 7 < 1 ? k : r > .72 ? l : r < .22 ? k : b; }; };
// ── 建築升級：畫 2 級、3 級時，屋頂換色、邊條換金色 ──────────
let LV = 1, roofs = 0, roofC = '';
const hsl = c => { const [r, g, b] = hex(c).map(v => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; return [d ? (M === r ? (g - b) / d + 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) % 6 * 60 : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
const unhsl = (h, s, l) => '#' + [0, 8, 4].map(n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round((l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255).toString(16).padStart(2, '0'); }).join('');
const ROOF2 = [['#3f9f98', 176], ['#d9694f', 10], ['#4f7fd0', 218], ['#e09a3a', 34]], ROOF3 = [['#6a54b8', 253], ['#c2455f', 348], ['#2f5f9f', 213], ['#2f8a6a', 159]];
const apart = (a, b) => Math.abs((a - b + 540) % 360 - 180), roofOf = c => { roofs++; if (LV < 2) return c; if (roofC) return roofC; return roofC = newRoof(c); };
const newRoof = c => { const [h, s] = hsl(c), ok = l => l.find(([, k]) => s < .12 || apart(h, k) > 45), two = ok(ROOF2); return LV === 2 ? two[0] : ROOF3.find(([, k]) => (s < .12 || apart(h, k) > 40) && apart(two[1], k) > 60)[0]; };
const tiles = c => s => { c = roofOf(c); const b = s ? sh(c, .15) : c, k = sh(b, .26), m = sh(b, .13), l = li(b, .2); return (u, v) => { const r = v / 4 | 0, q = u + (r & 1) * 3; return v % 4 < 1 ? k : q % 6 < 1 ? m : hash(q / 6 | 0, r) > .8 ? l : b; }; };
const thatch = c => s => LV > 1 ? tiles(c || '#e3bd6a')(s) : thatch0(c)(s);
const tin = c => s => { c = roofOf(c); const b = s ? sh(c, .15) : c, k = sh(b, .16), l = li(b, .3); return u => { const f = u % 5; return f < 1 ? k : f < 2 ? l : b; }; };
const glass = (n = 8, m = 9) => s => (u, v, H) => u % n < 1 || v % m < 1 || v > H - 2 ? (s ? '#dbe5f3' : '#ffffff') : (u % n) + (v % m) < 7 ? (s ? '#b5dcf5' : '#d8f1fc') : s ? '#86bfe6' : '#a5d6f2';
const dirt = (c = '#cda678') => (u, v, H, X, Y) => { const r = hash(X, Y); return r > .93 ? li(c, .3) : r < .09 ? sh(c, .16) : c; };
const lawn = dirt('#93c76c'), water = (c = '#7cc4ee') => (u, v, H, X, Y) => (Y * 3 + (X >> 2) * 5) % 17 < 1 && hash(X >> 2, Y) > .35 ? '#e3f6ff' : hash(X >> 3, Y >> 1) > .8 ? li(c, .22) : c;

class Iso {
  constructor(w, d, h) { const M = 26; this.w = w; this.d = d; this.p = new Pix((w + d) * 16 + M * 2, (w + d) * 8 + h + M * 2); this.z = new Float32Array(this.p.w * this.p.h).fill(-1e6); this.O = [d * 16 + M, h + M]; }
  P(x, y, z = 0) { return [this.O[0] + (x - y) * 16, this.O[1] + (x + y) * 8 - z]; }
  put(X, Y, z, c) { X = Math.floor(X); Y = Math.floor(Y); if (!c || X < 0 || Y < 0 || X >= this.p.w || Y >= this.p.h) return; const i = Y * this.p.w + X; if (z < this.z[i] - .35) return; this.z[i] = z; this.p.d[i] = c; }
  // 立體空間裡的一片平面。b = [原點, u 終點, v 終點]，tex 拿到的 u、v 是像素
  poly(pts, b, tex, lu = 1, lv = 1, up = 0) {
    const s = pts.map(q => this.P(...q)), [o, U, V] = b.map(q => this.P(...q)), u = [U[0] - o[0], U[1] - o[1]], v = [V[0] - o[0], V[1] - o[1]], det = u[0] * v[1] - u[1] * v[0]; if (Math.abs(det) < .01) return this;
    const xs = s.map(q => q[0]), ys = s.map(q => q[1]), f = typeof tex === 'string' ? () => tex : tex;
    for (let Y = Math.floor(Math.min(...ys)); Y <= Math.max(...ys); Y++) for (let X = Math.floor(Math.min(...xs)); X <= Math.max(...xs); X++) {
      const px = X + .5, py = Y + .5; let inside = false; for (let i = 0, j = s.length - 1; i < s.length; j = i++) if ((s[i][1] > py) !== (s[j][1] > py) && px < (s[j][0] - s[i][0]) * (py - s[i][1]) / (s[j][1] - s[i][1]) + s[i][0]) inside = !inside; if (!inside) continue;
      const qx = px - o[0], qy = py - o[1], A = (qx * v[1] - qy * v[0]) / det, B = (u[0] * qy - u[1] * qx) / det;
      this.put(X, Y, b[0][2] + A * (b[1][2] - b[0][2]) + B * (b[2][2] - b[0][2]) + up, f(A * lu + 1e-6, B * lv + 1e-6, lv, X, Y));
    }
    return this;
  }
  top(x0, y0, x1, y1, z, tex) { return this.poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], [[x0, y0, z], [x1, y0, z], [x0, y1, z]], tex, (x1 - x0) * 16, (y1 - y0) * 16); }
  // 直立的牆。s=0：y=at 的左前牆（a 是 x）；s=1：x=at 的右前牆（a 是 y）
  wall(s, at, a0, a1, z0, z1, tex, up = 0) { const Q = (a, z) => s ? [at, a, z] : [a, at, z]; return this.poly([Q(a0, z1), Q(a1, z1), Q(a1, z0), Q(a0, z0)], [Q(a0, z1), Q(a1, z1), Q(a0, z0)], tex, (a1 - a0) * 16, z1 - z0, up); }
  box(x, y, z, w, d, h, m, t) { const M = typeof m === 'string' ? flat(m) : m; this.top(x, y, x + w, y + d, z + h, t || (typeof m === 'string' ? li(m, .28) : M(0))); this.wall(0, y + d, x, x + w, z, z + h, M(0)); return this.wall(1, x + w, y, y + d, z, z + h, M(1)); }
  line(a, b, c, t = 1, up = .6) { const A = this.P(...a), B = this.P(...b), n = Math.ceil(Math.max(Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1]), 1)); for (let i = 0; i <= n; i++) { const f = i / n; for (let k = 0; k < t; k++) this.put(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f + k, a[2] + (b[2] - a[2]) * f - k + up, c); } return this; }
  post(x, y, z, h, c, w = 2) { const [X, Y] = this.P(x, y, z); for (let k = 0; k < h; k++) for (let i = 0; i < w; i++) this.put(X - w / 2 + i, Y - k - 1, z + k + .8, i < w / 2 ? c : sh(c, .25)); return this; }
  // 沿著一個方向拉長的形狀（斜屋頂、帳篷、拱頂）。ax='x' 時 pts 是 [y, z]，山牆在右前；ax='y' 時 pts 是 [x, z]，山牆在左前
  prism(ax, pts, s0, s1, mat, cap, trim) {
    const Q = (s, t, z) => ax === 'x' ? [s, t, z] : [t, s, z], sd = ax === 'x' ? 0 : 1;
    for (let i = 0; i + 1 < pts.length; i++) { let [t0, z0] = pts[i], [t1, z1] = pts[i + 1]; const tex = typeof mat === 'function' && mat.length > 1 ? mat(i, sd) : mat(sd), hi = z0 >= z1 ? [t0, z0] : [t1, z1], lo = z0 >= z1 ? [t1, z1] : [t0, z0]; this.poly([Q(s0, ...hi), Q(s1, ...hi), Q(s1, ...lo), Q(s0, ...lo)], [Q(s0, ...hi), Q(s1, ...hi), Q(s0, ...lo)], tex, (s1 - s0) * 16, Math.hypot((t1 - t0) * 17, z1 - z0)); }
    if (cap) { const ts = pts.map(q => q[0]), zs = pts.map(q => q[1]), a = Math.min(...ts), b = Math.max(...ts), z = Math.max(...zs), y = Math.min(...zs); this.poly(pts.map(q => Q(s1, ...q)), [Q(s1, a, z), Q(s1, b, z), Q(s1, a, y)], cap, (b - a) * 16, z - y); }
    if (trim) for (let i = 0; i + 1 < pts.length; i++) this.line(Q(s1, ...pts[i]), Q(s1, ...pts[i + 1]), trim, 2, 1);
    return this;
  }
  gable(ax, x0, y0, x1, y1, z0, z1, roof, wallM, o = {}) {
    const [a, b, s0, s1] = ax === 'x' ? [y0, y1, x0, x1] : [x0, x1, y0, y1], m = (a + b) / 2, ov = o.ov ?? .16, dz = (z1 - z0) / (m - a) * ov, tr = LV > 2 ? '#f7c948' : o.trim || '#ffffff', Q = (s, t, z) => ax === 'x' ? [s, t, z] : [t, s, z];
    if (wallM) this.prism(ax, [[a, z0], [m, z1], [b, z0]], s0, s1, () => () => null, wallM(ax === 'x' ? 1 : 0));
    this.prism(ax, [[a - ov, z0 - dz + 1], [m, z1 + 1], [b + ov, z0 - dz + 1]], s0 - ov, s1 + ov, roof, null, tr); this.line(Q(s0 - ov, b + ov, z0 - dz), Q(s1 + ov, b + ov, z0 - dz), sh(tr, ax === 'x' ? .12 : .3), 2, .5); return this.line(Q(s0 - ov, m, z1 + 1), Q(s1 + ov, m, z1 + 1), o.ridge || sh(tr, .06), 1, 1);
  }
  hip(x0, y0, x1, y1, z0, z1, roof, o = {}) {
    const ov = o.ov ?? .16, w = x1 - x0 + ov * 2, d = y1 - y0 + ov * 2, k = o.rl != null ? (Math.max(w, d) - o.rl) / 2 : Math.min(w, d) / 2, X0 = x0 - ov, X1 = x1 + ov, Y0 = y0 - ov, Y1 = y1 + ov, ym = (Y0 + Y1) / 2, xm = (X0 + X1) / 2, A = w >= d ? [X0 + k, ym, z1] : [xm, Y0 + k, z1], B = w >= d ? [X1 - k, ym, z1] : [xm, Y1 - k, z1], L = Math.hypot(d / 2 * 17, z1 - z0), c = LV > 2 ? '#f7c948' : o.edge;
    this.poly([[X0, Y0, z0], [X1, Y0, z0], w >= d ? B : A, A], [[X0, Y0, z0], [X1, Y0, z0], [X0, A[1], z1]], roof(1), w * 16, L); this.poly([[X0, Y0, z0], A, w >= d ? A : B, [X0, Y1, z0]], [[X0, Y0, z0], [X0, Y1, z0], [A[0], Y0, z1]], roof(0), d * 16, L);
    this.poly([[X0, Y1, z0], [X1, Y1, z0], B, w >= d ? A : B], [[X0, Y1, z0], [X1, Y1, z0], [X0, B[1], z1]], roof(0), w * 16, L); this.poly([[X1, Y0, z0], [X1, Y1, z0], B, w >= d ? B : A], [[X1, Y0, z0], [X1, Y1, z0], [B[0], Y0, z1]], roof(1), d * 16, L);
    if (c) { this.line([X0, Y1, z0], w >= d ? A : B, c, 1, 1); this.line([X1, Y1, z0], B, c, 1, 1); this.line([X1, Y0, z0], w >= d ? B : A, sh(c, .15), 1, 1); this.line(A, B, c, 2, 1); this.line([X0, Y1, z0], [X1, Y1, z0], c, 2, .6); this.line([X1, Y1, z0], [X1, Y0, z0], sh(c, .2), 2, .6); } return this;
  }
  // 圓的東西：一層一層疊圓盤。r(z) 半徑（格），pal 四階 [暗…亮] 或 tex(亮度, 角度 -1~1, z, X, Y)
  rev(cx, cy, z0, z1, r, pal, top) {
    const R = typeof r === 'number' ? () => r : r;
    for (let z = z0; z <= z1; z++) { const rx = R(z) * 22.6, ry = rx / 2, dr = (R(Math.min(z1, z + 1)) - R(Math.max(z0, z - 1))) * 11.3, up = -dr / Math.hypot(1, dr), [X, Y] = this.P(cx, cy, z); if (!(rx > 0)) continue;
      for (let y = Math.floor(Y - ry); y <= Y + ry; y++) for (let x = Math.floor(X - rx); x <= X + rx; x++) { const nx = (x + .5 - X) / rx, ny = (y + .5 - Y) / ry; if (nx * nx + ny * ny > 1) continue; const side = Math.sqrt(1 - up * up), l = .42 - nx * .55 * side + up * .45 + (bayer(x, y) - .5) * .1; this.put(x, y, z, z === z1 && top ? (typeof top === 'string' ? top : top(nx, ny, z, x, y)) : typeof pal === 'function' ? pal(l, Math.asin(Math.max(-1, Math.min(1, nx))) / 1.571, z, x, y) : pal[l > .84 ? 3 : l > .4 ? 2 : l > .1 ? 1 : 0]); } }
    return this;
  }
  ball(x, y, z, r, ry, pal, seed = 0) { const [cx, cy] = this.P(x, y, z); for (let Y = Math.floor(cy - ry); Y <= cy + ry; Y++) for (let X = Math.floor(cx - r); X <= cx + r; X++) { const nx = (X + .5 - cx) / r, ny = (Y + .5 - cy) / ry, q = nx * nx + ny * ny; if (q > 1) continue; const l = -nx * .42 - ny * .62 + Math.sqrt(1 - q) * .5 + (seed ? (hash(X + seed, Y * 3 + seed) - .5) * .28 : 0) + (bayer(X, Y) - .5) * .18; this.put(X, Y, z - (Y + .5 - cy) + Math.sqrt(1 - q) * r * .8, typeof pal === 'function' ? pal(l, nx, ny, X, Y) : pal[l > .82 ? 3 : l > .42 ? 2 : l > -.02 ? 1 : 0]); } return this; }
  // 站著的小圖（動物、招牌），腳在 (x, y, z)
  stand(a, x, y, z = 0, flip = 0, ink = INK) { const w = Math.max(...a[0].map(r => r.length)), p = new Pix(w + 2, a[0].length + 2).art(a[0], a[1], 1, 1); if (ink) p.outline(ink); const [X, Y] = this.P(x, y, z), l = Math.round(X - p.w / 2), t = Math.round(Y) - p.h + 1; for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const c = p.d[j * p.w + (flip ? p.w - 1 - i : i)]; if (c) this.put(l + i, t + j, z + p.h - 1 - j + 1, c); } return this; }
  // 貼在牆上的小圖，中心在 a，上緣在 z
  on(s, at, a, z, art, up = 1.5) { const w = Math.max(...art[0].map(r => r.length)), [X, Y] = s ? this.P(at, a, z) : this.P(a, at, z); art[0].forEach((r, j) => [...r].forEach((ch, i) => { const c = art[1][ch], k = i - w / 2; if (c) this.put(X + k, Y + (s ? -k / 2 : k / 2) + j, z - j + up, c); })); return this; }
  // 立在牆面方向上的圓
  disc(s, x, y, z, r, tex, up = 1) { const k = r / 19, Q = (a, b) => s ? [x, y + a * k, z + b * r] : [x + a * k, y, z + b * r], f = typeof tex === 'string' ? () => tex : tex; return this.poly([Q(-1, 1), Q(1, 1), Q(1, -1), Q(-1, -1)], [Q(-1, 1), Q(1, 1), Q(-1, -1)], (u, v, H, X, Y) => { const dx = u - r, dy = v - r, q = Math.hypot(dx, dy); return q > r ? null : f(q, dx, dy, X, Y); }, r * 2, r * 2, up); }
  win(s, at, a0, a1, z0, z1, o = {}) { const F = o.f || '#ffffff', W = (a1 - a0) * 16, H = z1 - z0, A = o.lit ? ['#fff3c4', '#ffd982'] : ['#c6e6fb', '#86bfe6'], nx = o.nx || (W > 7 ? 2 : 1); this.wall(s, at, a0, a1, z0, z1, (u, v) => { if (o.arch && v < W / 2 && Math.hypot(u - W / 2, v - W / 2) > W / 2) return null; const e = Math.min(u, W - u, H - v, o.arch ? W / 2 - Math.hypot(u - W / 2, Math.min(0, v - W / 2)) : v); return e < 1.2 ? (s ? sh(F, .12) : F) : nx > 1 && Math.abs(u % (W / nx)) < .9 || H > 9 && Math.abs(v - H / 2) < .55 ? (s ? sh(F, .12) : F) : u + v < (W + H) * .42 ? A[0] : A[1]; }, .8); if (o.box) { this.wall(s, at, a0 - .04, a1 + .04, z0 - 3, z0, '#b07f52', 1); this.wall(s, at, a0 - .04, a1 + .04, z0 - 1, z0 + 2, (u, v, h, X, Y) => ['#6f9fe8', '#ffffff', '#67aa5a', '#f08aa8', '#ffe07a'][hash(X, Y) * 5 | 0], 1.2); } return this; }
  door(s, at, a0, a1, h, c, o = {}) { const W = (a1 - a0) * 16, z0 = o.z || 0, F = o.f || '#ffffff'; return this.wall(s, at, a0, a1, z0, z0 + h, (u, v) => { const q = o.arch ? W / 2 - Math.hypot(u - W / 2, Math.min(0, v - W / 2)) : Math.min(u, W - u, v); if (q < 0) return null; const C = s ? sh(c, .16) : c; return q < 1.2 ? (s ? sh(F, .12) : F) : u > W - 3.6 && u < W - 2.2 && v > h * .5 && v < h * .5 + 2 ? '#ffe07a' : o.win && v > 3 && v < h * .42 && u > 2.6 && u < W - 2.6 ? '#a5d6f2' : u % 3 < 1 ? sh(C, .16) : C; }, .8); }
  awning(s, at, a0, a1, z, out, drop, a, c, n = 4) { const Q = (t, o, k) => s ? [at + o, t, k] : [t, at + o, k], S = stripe(a, c, n)(s); this.poly([Q(a0, 0, z), Q(a1, 0, z), Q(a1, out, z - drop), Q(a0, out, z - drop)], [Q(a0, 0, z), Q(a1, 0, z), Q(a0, out, z - drop)], S, (a1 - a0) * 16, 10, .5); return this.wall(s, at + out, a0, a1, z - drop - 4, z - drop, (u, v) => v > 2.6 && (u % n < .9) ? null : sh(S(u), .1), .6); }
  yard(tex, e = .05) { return this.top(e, e, this.w - e, this.d - e, 0, tex); }
  rail(x0, y0, x1, y1, c = '#ffffff', h = 9, n = 0) { const L = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), k = n || Math.max(1, Math.round(L * 2)); for (const z of h > 7 ? [h * .4, h * .85] : [h * .7]) this.line([x0, y0, z], [x1, y1, z], x0 === x1 ? sh(c, .18) : sh(c, .04), 1, .5); for (let i = 0; i <= k; i++) this.post(x0 + (x1 - x0) * i / k, y0 + (y1 - y0) * i / k, 0, h, c); return this; }
  pen(c, h, e = .07, gate) { if (LV > 2) c = '#ffeeb8'; const w = this.w - e, d = this.d - e; this.rail(e, e, w, e, c, h); this.rail(e, e, e, d, c, h); this.rail(e, d, w, d, c, h); return this.rail(w, e, w, d, c, h); }
  done() {
    const p = this.p, o = p.d.slice(), g = (x, y) => o[y * p.w + x]; for (let y = 1; y < p.h - 1; y++) for (let x = 1; x < p.w - 1; x++) if (!g(x, y)) { const n = [g(x, y - 1), g(x, y + 1), g(x - 1, y), g(x + 1, y)]; if (n.every(Boolean)) p.d[y * p.w + x] = n[2]; }
    p.outline(); let a = p.w, b = 0, t = p.h, u = 0; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[y * p.w + x]) { a = Math.min(a, x); b = Math.max(b, x); t = Math.min(t, y); u = Math.max(u, y); }
    const q = new Pix(b - a + 1, u - t + 1); for (let y = t; y <= u; y++) for (let x = a; x <= b; x++) q.d[(y - t) * q.w + x - a] = p.d[y * p.w + x]; const c = q.canvas(); return { c, f: c, ax: this.O[0] - a, ay: this.O[1] - t, w: q.w, h: q.h };
  }
}
const iso = (w, d, h, fn) => { const q = new Iso(w, d, h); fn(q); return q.done(); };

// ── 圍欄裡的小動物（專用的小圖，有自己的外框） ────────────────────────────
const K = INK;
const HEN = [['......r..', '.....www.', 'w....wkwy', 'ww..wwwr.', 'wwwwwwww.', 'wwWWWwww.', '.wWWwww..', '..wwww...', '...y.y...'], { w: '#ffffff', W: '#d3dcec', r: '#e4574a', y: '#f5a53c', k: K }], HEN2 = [HEN[0], { ...HEN[1], w: '#d58a4c', W: '#b0683a' }], PECK = [['w........', 'ww.www...', 'wwwwwwww.', 'wwWWWwww.', '.wWWwwwwr', '..www.wkw', '...y.y.wy'], HEN[1]];
const CHICK = [['.yy.', 'ykyo', 'yyy.', '.o..'], { y: '#ffdf6b', o: '#f08a3c', k: K }];
const COW = [['.h..h.............', '.wwwww............', 'wwkwwbbbwwwwbbww..', 'pppwwbbbwwwbbbbww.', 'pppwwwbbwwwwbbwwwt', '.wwwwwwwwwwwwwwwwt', '...wwwwwwwwwwwwwwt', '...Wwwwwwwbbwwwww.', '...ww.wW..pppw.wW.', '...ww.wW.....w.wW.', '...dd.dd.....d.dd.'], { w: '#ffffff', W: '#cfd8ea', b: '#4a4a68', p: '#f4a9ba', h: '#e6cf9c', t: '#4a4a68', d: '#5a4a50', k: K }], COW2 = [COW[0], { ...COW[1], w: '#e0a066', W: '#b97b48', b: '#fbe9d2', t: '#8a5d42' }];
const SHEEP = [['..wwwWwwww..', '.wwwwwwwWwww', 'ffwwWwwwwwww', 'kffwwwwwwWww', 'fffwwwWwwwwW', '.fwwwwwwwwwW', '..wwWwwwwWW.', '...ff...ff..', '...ff...ff..'], { w: '#ffffff', W: '#d3dcec', f: '#5b5672', k: '#ffffff' }], LAMB = [['..wwww..', 'fwwwwwww', 'kfwwwwww', 'ffwwwwW.', '..f..f..'], SHEEP[1]];
const PIG = [['.........p.p..', '..pppppppppp..', 't.ppPppppppppp', '.tpppppppkpPPP', '.ppppppppppPnP', '.ppppppppppPPP', '.pppppppppppp.', '..Pp.Pp.Pp.p..', '..PP.PP.PP.P..'], { p: '#f7b9c4', P: '#e38fa2', t: '#e38fa2', n: '#a85a70', k: K }], PIGLET = [['.....p.p', '.ppppppp', 'tpppkpPP', '.ppppppP', '.P.P.P..'], PIG[1]];
const DUCK = [['.....www.', '.....wkwo', '.....wwoo', 'w...wwww.', 'wwwwwwww.', 'wwWWwwww.', '.wwwwww..'], { w: '#ffffff', W: '#d3dcec', o: '#f5a53c', k: K }], MALLARD = [DUCK[0].map((r, i) => i < 3 ? r.replace(/w/g, 'g') : r), { ...DUCK[1], g: '#3f8f6a', w: '#c9a27a', W: '#8f6b4c' }], DUCKLING = [['..yy.', '..yko', 'yyyy.', '.yyy.'], { y: '#ffdf6b', o: '#f08a3c', k: K }];
const HORSE = [['...n.............', '..nbb............', '.bbbbn...........', 'bbkbbnn..........', 'bbbbbbnn.........', 'wb.bbbnbbbbbbb.nn', '....bbbbbbbbbbbnn', '....bbbbbbbbbbb.n', '....bbbbbbbbbbb.n', '....BbbbbbbbbB..n', '....bb.BB..bb.B..', '....bb.BB..bb.BB.', '....bb.BB..bb.BB.', '....kk.kk..kk.kk.'], { b: '#c0804e', B: '#9a6238', n: '#5b3b34', w: '#fbe9d2', k: K }], HEAD = [['..n..n...', '..bbbbn..', '.bbbbbnn.', '.bkbbbbnn', 'bbbwbbbnn', 'bbwwbbbbn', 'wwwbbbbbb', '.ww.bbbbb', '....bbbbb'], HORSE[1]], HEADW = [HEAD[0], { b: '#f4f6fb', B: '#cfd8ea', n: '#b9c6da', w: '#f4a9ba', k: K }];
const GOAT = [['..h..h........', '..hh.hh.......', '...wwww.......', '..wwkwwe......', '..wwwww.......', '..wwwwwwwwwwt.', '...gwwwwwwwww.', '...g.wwwwwwww.', '.....wwwwwwWW.', '.....ww.W..w.W', '.....ww.W..w.W', '.....dd.d..d.d'], { w: '#f6efe2', W: '#d5c8b4', h: '#8a7a6a', e: '#d9a28f', g: '#cfd3dd', t: '#f6efe2', d: '#5a4a50', k: K }];
const ALPACA = [['..w..w........', '..wwww........', '.wwwwww.......', '.wkwwkw.......', '.wwppww.......', '..wwwwW.......', '..wwwW........', '..wwwwwwwwww..', '..wwwwWwwwwwww', '..wwWwwwwWwwww', '..wwwwwwwwwwwW', '...wwwWwwwwwW.', '...ww.W..w.WW.', '...ww.W..w.WW.'], { w: '#f6e6cc', W: '#dcc3a0', p: '#e3a08f', k: K }], ALPACA2 = [ALPACA[0], { ...ALPACA[1], w: '#c08a62', W: '#a06d49' }];
const TURKEY = [['.......tttt...', '.....ttyttytt.', '.ee..tybyybyyt', 'ekee.ybbybbybt', 'oeee.bbbbbbbyt', 'R.rddddbbbbbbt', 'R.rdddddddbbt.', '..rdddwwwddt..', '...dddwwwdd...', '....dddddd....', '......y.y....', '......y.y....'], { t: '#fff1dc', y: '#e3a34f', b: '#b0683a', d: '#8a5a4c', w: '#b9836a', e: '#8cb8ee', r: '#e4574a', R: '#e4574a', o: '#f5c03f', k: K }];
const OSTRICH = [['..oo.........', '.oeoo........', 'yyooo........', '...oo........', '...oo........', '...oo...ww...', '...oo.kkkkww.', '...okkkkkkkww', '....kkkkkkkkw', '....kkkkkkk..', '......kkk....', '......o.o....', '......o.o....', '......o.o....', '.....oo.oo...'], { o: '#f0b9a0', k: '#4a4a68', w: '#ffffff', y: '#f5a53c', e: K }];
const BUNNY = [RABBIT, { w: '#fdfdff', g: '#cfd8ea', p: '#f4a9ba', e: K }], BUNNY2 = [RABBIT, { w: '#c99a6b', g: '#a3754b', p: '#f4c0b0', e: K }];
const BEE = [['.ww.', 'ykyk', 'ykyk'], { w: '#ffffff', y: '#ffd24a', k: K }];
const DOG = [['.b..b....', '.bbbb....', 'bkbbb...b', 'wwbbbbbbb', '.wbbbbbb.', '..wwbbb..', '..w.w.b..'], { b: '#e0985a', w: '#fff4e0', k: K }];
const FISHY = [['..bbb..b', '.bbbbbbb', 'bkbbbbbb', '.wwwww.b'], { b: '#7f97bd', w: '#e8eef7', k: K }];
const hay = (q, x, y, z = 0, w = .5, d = .4, h = 8) => { q.box(x, y, z, w, d, h, s => (u, v) => { const c = s ? '#c79a48' : '#e6bf62'; return Math.abs(u - w * 5) < .6 || Math.abs(u - w * 11) < .6 ? '#a9794f' : hash(u | 0, v * 2 | 0) > .7 ? li(c, .3) : c; }, '#f3d98a'); };
const barrel = (q, x, y, z = 0, r = .2, h = 12, c = '#b9824f') => q.rev(x, y, z, z + h, k => r * (1 + .12 * Math.sin((k - z) / h * 3.14)), (l, a, k) => { const t = k - z; return t === 2 || t === h - 3 ? '#6a7592' : l > .6 ? li(c, .25) : l > .25 ? c : sh(c, .25); }, sh(c, .1));
const crate = (q, x, y, z, w, d, h, cols, c = '#cf9f68') => { q.box(x, y, z, w, d, h, plank(c, 3), (u, v, H, X, Y) => sh(c, .3)); const nx = Math.max(1, Math.round(w * 5)), ny = Math.max(1, Math.round(d * 5)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) q.ball(x + (i + .5) * w / nx, y + (j + .5) * d / ny, z + h + 1, 2.4, 2.4, ramp(cols[(i + j) % cols.length])); };
const potted = (q, x, y, z, c, s = 1) => { q.rev(x, y, z, z + 5, k => .1 + (k - z) * .008, ramp('#c9714a')); q.ball(x, y, z + 9, 5 * s, 4.5 * s, GREEN, x * 9 + y); for (const [a, b] of [[-2, 2], [2, 1], [0, 4], [3, 4], [-3, -1]]) { const [X, Y] = q.P(x, y, z + 9 + b); q.put(X + a, Y, z + 30, c); q.put(X + a + 1, Y, z + 30, li(c, .4)); } };
const shrub = (q, x, y, z, r, pal = GREEN, s = 3) => q.ball(x, y, z + r * .75, r, r * .8, pal, s);
const chimney = (q, x, y, z, h, c = '#c0705a') => { q.box(x, y, z, .3, .3, h, brick(c)); q.box(x - .04, y - .04, z + h, .38, .38, 3, '#8595b5'); };
const mk = (name, en, feed, sell, time, art, pal) => ({ name, en, feed, sell, time, s: artSprite(art, pal) });
const DRAW = {};
const add = (id, name, en, cat, cost, w, d, h, draw, make, o) => { if (w * d > 1 || make) DRAW[id] = [w, d, h, draw]; ITEMS[id] = { name, en, cat, cost, w, d, s: iso(w, d, h, draw), block: 1, ...o, ...(make ? { make } : {}) }; };

// ── 農場 ─────────────────────────────────────────────
add('coop', '養雞場', 'chicken coop', '農場', 180, 3, 2, 46, q => {
  q.yard(dirt('#dcb886')); q.pen('#ffffff', 9);
  for (const [a, b] of [[.3, 1.15], [1.35, 1.15], [1.35, .3]]) q.post(a, b, 0, 9, '#a9794f', 3);
  q.box(.2, .2, 8, 1.25, 1, 19, plank('#d9604c')); q.gable('y', .2, .2, 1.45, 1.2, 27, 43, tiles('#8d9cc0'), plank('#d9604c'), { ov: .15 });
  q.wall(0, 1.2, .35, .65, 9, 21, '#4b3a4e', .8); q.wall(0, 1.2, .31, .69, 21, 23, '#ffffff', .9); q.win(0, 1.2, .9, 1.3, 13, 22); q.win(1, 1.45, .45, .95, 13, 22);
  q.poly([[.37, 1.2, 9], [.63, 1.2, 9], [.63, 1.7, 0], [.37, 1.7, 0]], [[.37, 1.2, 9], [.63, 1.2, 9], [.37, 1.7, 0]], (u, v) => v % 3 < 1 ? '#8a5d42' : '#d9a873', 4, 13, .5);
  q.stand(HEN, 2.15, .5); q.stand(HEN2, 2.65, .8, 0, 1); q.stand(HEN, 1.85, 1.25, 0, 1); q.stand(PECK, 2.45, 1.5); q.stand(CHICK, 1.15, 1.6); q.stand(CHICK, 1.4, 1.72); q.stand(CHICK, 2.2, 1.0);
}, mk('雞蛋', 'egg', 12, 22, 300, ['..ww..', '.wWww.', '.wWwww', 'wWwwww', 'wwwwwg', 'wwwwgg', '.wwgg.'], { w: '#fff1dc', W: '#ffffff', g: '#e6c9a0' }));

add('cowshed', '養牛場', 'cow farm', '農場', 650, 3, 3, 62, q => {
  q.yard(lawn); q.top(.1, .1, 2.9, 1.35, 0, dirt('#d9b27c'));
  q.wall(0, .2, .2, 2.8, 0, 30, plank('#c96a50')(0)); q.wall(1, .24, .2, 1.3, 0, 30, plank('#c96a50')(1)); q.box(2.7, .2, 0, .12, 1.1, 30, plank('#d9705a'));
  hay(q, .4, .35, 0, .6, .45); hay(q, 1.05, .3, 0, .6, .45); hay(q, .7, .32, 8, .6, .4);
  q.post(.25, 1.3, 0, 30, '#ffffff', 3); q.post(1.5, 1.3, 0, 30, '#ffffff', 3); q.post(2.76, 1.3, 0, 30, '#ffffff', 3);
  q.gable('x', .2, .2, 2.82, 1.3, 30, 52, tiles('#5b86c4'), plank('#d9705a'), { ov: .2 }); q.disc(1, 2.82, .75, 40, 4, r => r > 2.8 ? '#ffffff' : '#86bfe6');
  q.pen('#ffffff', 10); q.stand(COW, 1.9, 1.0); q.stand(COW, 1.15, 2.1); q.stand(COW2, 2.35, 1.95, 0, 1); barrel(q, 2.6, 2.65, 0, .14, 9, '#b6c2d8'); q.stand([['l.l', '.g.'], LEAF], .5, 1.8, 0, 0, null); q.stand([['y.w', 'g.g'], { y: '#ffe07a', w: '#ffffff', g: '#5fa04e' }], 1.9, 2.7, 0, 0, null);
}, mk('牛奶', 'milk', 30, 58, 1200, ['..bbbb..', '..bbbb..', '...ww...', '..wwwg..', '.wwwwwg.', '.wbbbbg.', '.wbwwbg.', '.wbbbbg.', '.wwwwwg.', '.wwwwwg.'], { w: '#ffffff', b: '#5b8fce', g: '#cfd8ea' }));

add('sheepfold', '養羊場', 'sheep farm', '農場', 480, 3, 3, 46, q => {
  q.yard(lawn); const wl = (x, y, w, d) => q.box(x, y, 0, w, d, 7, stone('#b9c3d4'), '#d3dbe8'); wl(.06, .06, 2.88, .16); wl(.06, .06, .16, 2.88);
  q.box(.3, .3, 0, 1.1, 1, 16, board('#e6d3ae')); q.prism('y', [[.18, 14], [.42, 28], [.85, 35], [1.28, 28], [1.52, 14]], .22, 1.42, thatch(), null, '#f3dca0'); q.prism('y', [[.3, 16], [.42, 27], [.85, 34], [1.28, 27], [1.4, 16]], .3, 1.3, () => () => null, board('#e6d3ae')(0)); q.wall(0, 1.3, .6, 1.1, 0, 15, '#5b4636', .8);
  q.stand(SHEEP, 2.05, .75); q.stand(SHEEP, 1.0, 1.95, 0, 1); q.stand(SHEEP, 2.2, 1.85); q.stand(LAMB, 1.55, 2.45); hay(q, 2.5, .3, 0, .32, .4, 6); q.stand([['w.y', 'g.g'], { y: '#ffe07a', w: '#ffffff', g: '#5fa04e' }], .5, 2.5, 0, 0, null);
  wl(.06, 2.78, .95, .16); wl(1.75, 2.78, 1.19, .16); wl(2.78, .06, .16, 2.88); q.rail(1.02, 2.86, 1.74, 2.86, '#d9a873', 10, 2);
}, mk('羊毛', 'wool', 24, 46, 900, ['...wwww...', '..wWwwgw..', '.wWwgwwww.', '.wwwwwgww.', 'wwgwwwwwgg', 'wwwwgwwwg.', '.gwwwwggg.', '..gggggg..'], { w: '#f3f6fc', W: '#ffffff', g: '#c9d3e6' }));

add('pigsty', '養豬場', 'pig farm', '農場', 380, 3, 2, 40, q => {
  q.yard(dirt('#d9b27c')); q.top(1.05, .5, 2.7, 1.7, 0, (u, v, H, X, Y) => { const e = Math.min(u, 26 - u, v, 19 - v); return e < 1 + hash(X >> 1, Y) * 3 ? null : hash(X >> 2, Y) > .8 ? '#a47a5c' : '#8f654c'; });
  q.wall(0, .16, .1, 2.9, 0, 12, board('#c08a5a')(0)); q.box(.12, .12, 0, .95, .1, 24, plank('#c98f5e')); q.box(.12, .12, 0, .1, 1.3, 24, plank('#c98f5e')); q.top(.2, .2, 1.05, 1.4, .4, dirt('#ecc978')); q.post(1.05, 1.38, 0, 17, '#a9794f', 3); q.post(.17, 1.38, 0, 17, '#a9794f', 3); q.post(1.05, .3, 0, 28, '#a9794f', 3);
  q.poly([[0, .02, 31], [1.2, .02, 31], [1.2, 1.55, 17], [0, 1.55, 17]], [[0, .02, 31], [1.2, .02, 31], [0, 1.55, 17]], thatch('#e8c270')(0), 19, 28); q.line([0, 1.55, 17], [1.2, 1.55, 17], '#b98a4a', 3); q.line([1.2, .02, 31], [1.2, 1.55, 17], '#cf9f50', 3);
  q.stand(PIG, 1.75, .75); q.stand(PIG, 2.35, 1.15, 0, 1); q.stand(PIGLET, 1.55, 1.55); q.stand(PIGLET, .75, 1.3); q.box(1.75, 1.6, 0, .75, .2, 4, '#a9794f', '#f0d9a0'); q.pen('#d9a873', 9);
}, mk('松露', 'truffle', 20, 36, 720, ['...bbb...', '.bbBbbbb.', '.bBbbwbb.', 'bbbwbbbbd', 'bBbbbbwbd', 'bbbbwbbdd', '.bbbbbdd.', '..dddd...'], { b: '#7a5a50', B: '#a07e6c', w: '#c9a98f', d: '#553c3c' }));

add('duckfarm', '養鴨場', 'duck farm', '農場', 420, 3, 3, 40, q => {
  q.yard(lawn); const pond = (e, t) => q.top(.75, .75, 2.85, 2.85, 0, (u, v, H, X, Y) => { const a = u / 33.6 * 2 - 1, b = v / 33.6 * 2 - 1; return Math.pow(Math.abs(a), 2.6) + Math.pow(Math.abs(b), 2.6) < e ? (typeof t === 'string' ? t : t(u, v, H, X, Y)) : null; }); pond(1, '#e8d5a4'); pond(.74, '#4f9fd6'); pond(.66, water());
  q.box(.25, .2, 3, .95, .8, 14, plank('#f1dcb4')); q.gable('y', .25, .2, 1.2, 1, 17, 30, tiles('#6aa67c'), plank('#f1dcb4')); q.wall(0, 1, .52, .92, 3, 14, '#4b3a4e', .8); q.poly([[.55, 1, 3], [.9, 1, 3], [.9, 1.3, 0], [.55, 1.3, 0]], [[.55, 1, 3], [.9, 1, 3], [.55, 1.3, 0]], '#d9a873', 5, 6, .5);
  q.stand(DUCK, 1.6, 1.4); q.stand(MALLARD, 2.2, 1.55, 0, 1); q.stand(DUCK, 1.5, 2.2, 0, 1); q.stand(DUCKLING, 2.05, 2.25); q.stand(DUCKLING, 2.3, 2.42); q.stand(DUCK, 2.3, .5); for (const [a, b] of [[2.75, 1], [2.72, 1.15], [.7, 2.6], [.85, 2.72]]) { q.post(a, b, 0, 14, '#6fa552', 1); q.post(a, b, 11, 5, '#8a5d42', 2); }
  q.pen('#d9a873', 8);
}, mk('鴨蛋', 'duck egg', 20, 37, 780, ['..ww..', '.wWww.', '.wWwww', 'wWwwww', 'wwwwwg', 'wwwwgg', '.wwgg.'], { w: '#cfe6e0', W: '#ffffff', g: '#9cc3bd' }));

add('beehive', '蜂箱', 'beehive', '農場', 90, 1, 1, 42, q => {
  q.top(.06, .06, .94, .94, 0, lawn); for (const [a, b] of [[.22, .78], [.78, .78], [.78, .22]]) q.post(a, b, 0, 6, '#8a5d42', 2);
  q.box(.16, .16, 5, .68, .68, 9, plank('#ffffff', 9)); q.box(.16, .16, 14, .68, .68, 8, plank('#ffd86b', 8)); q.box(.16, .16, 22, .68, .68, 8, plank('#8cb8ee', 8)); q.box(.1, .1, 30, .8, .8, 3, '#b6c2d8'); q.wall(0, .84, .3, .7, 6, 8, K, 1); for (const z of [18, 26]) { q.wall(0, .84, .42, .6, z, z + 1, '#a9794f', 1); q.wall(1, .84, .4, .6, z, z + 1, '#8a5d42', 1); }
  for (const [a, b, z] of [[.9, .9, 12], [.1, .9, 26], [.95, .3, 24]]) q.stand(BEE, a, b, z + 3, 0, null); q.stand([['y.w', 'g.g'], { y: '#ffe07a', w: '#ffffff', g: '#3f7a45' }], .3, .9, 0, 0, null);
}, mk('蜂蜜', 'honey', 8, 16, 240, ['.bbbbbb.', '.bbbbbb.', '..yyyy..', '.yYyyyo.', 'yYyyyyyo', 'ywwwwwwo', 'ywwwwwwo', 'yyyyyyyo', '.yyyyoo.'], { b: '#c9714a', y: '#f5b53c', Y: '#ffe9a3', o: '#d98a2a', w: '#fff6dd' }));

add('stable', '馬廄', 'stable', '農場', 900, 3, 2, 58, q => {
  q.yard(dirt('#dcb886')); q.box(.12, .12, 0, 2.7, 1.05, 31, board('#b9774c', 5)); q.gable('x', .12, .12, 2.82, 1.17, 31, 49, tiles('#5f9a72'), board('#b9774c', 5), { ov: .1, trim: '#f1dcb4' });
  for (const [a, h] of [[.3, HEAD], [1.15, HEADW], [2, HEAD]]) { q.wall(0, 1.17, a, a + .6, 10, 24, '#4b3a4e', .8); q.wall(0, 1.17, a - .05, a + .65, 0, 11, (u, v, H) => u < 1.2 || u > 10 || v < 1.2 || v > H - 1.2 || Math.abs(u - v) < .8 || Math.abs(u - 11 + v) < .8 ? '#ffffff' : '#7fae86', .9); q.stand(h, a + .28, 1.3, 11); q.wall(0, 1.24, a - .05, a + .65, 10, 12, '#ffffff', 4); }
  q.disc(1, 2.82, .64, 37, 4.5, r => r > 3.2 ? '#f1dcb4' : '#4b3a4e'); q.win(1, 2.82, .4, .9, 10, 21); q.pen('#ffffff', 9); hay(q, .2, 1.5, 0, .5, .32, 7); q.stand(HORSE, 2.3, 1.72);
}, mk('馬蹄鐵', 'horseshoe', 40, 72, 1800, ['.aa....aa.', 'aAa....aab', 'aAk....kab', 'aAa....aab', 'aAk....kab', 'aAa....aab', '.aAa..aab.', '.aaAaaaab.', '..akaakb..', '...aaaa...'], { a: '#9fb0c9', A: '#dde6f3', b: '#6f82a6', k: '#4b5c8f' }));

// 馬場：白欄杆、一間小馬房、三匹馬、兩道跳欄
add('ranch', '馬場', 'horse ranch', '農場', 620, 4, 3, 48, q => {
  q.yard(lawn); q.top(.9, .95, 3.8, 2.8, 0, dirt('#dfbd8a')); q.box(.2, .15, 0, 1.7, .75, 20, board('#b9774c', 5)); q.gable('x', .2, .15, 1.9, .9, 20, 34, tiles('#5b86c4'), board('#b9774c', 5), { ov: .1, trim: '#f1dcb4' });
  for (const a of [.35, 1.15]) { q.wall(0, .9, a, a + .5, 0, 14, '#4b3a4e', .8); q.wall(0, .92, a, a + .5, 0, 7, '#ffffff', .9); } hay(q, 2.2, .2, 0, .5, .4); hay(q, 2.8, .25, 0, .5, .4); q.stand(HORSE, 3.1, 1.15, 0, 1);
  for (const [x, y, c] of [[1.8, 1.4, '#e4574a'], [2.65, 1.5, '#5b8fce']]) q.rail(x, y, x, y + .5, c, 8, 2);
  q.stand(HORSE, 1.2, 2.4); q.stand(HORSE, 3.2, 2.5, 0, 1); q.pen('#ffffff', 10); q.box(.25, 2.35, 0, .55, .22, 4, '#a9794f', '#8cc8f5');
}, mk('獎章緞帶', 'ribbon', 32, 60, 1300, ['..bbbb..', '.bBBBBb.', 'bBwwwwBb', 'bBwyywBb', 'bBwyywBb', 'bBwwwwBb', '.bBBBBb.', '..bbbb..', '..b..b..', '.bb..bb.', '.b....b.'], { b: '#3f6fc0', B: '#7fb0ee', w: '#ffffff', y: '#f5c03f' }));

add('hutch', '兔舍', 'rabbit hutch', '農場', 240, 2, 2, 42, q => {
  q.yard(lawn); for (const [a, b] of [[.2, .95], [1.6, .95], [1.6, .25]]) q.post(a, b, 0, 9, '#a9794f', 3);
  q.box(.15, .15, 8, 1.5, .85, 17, plank('#d9a873')); q.wall(0, 1, .22, 1.1, 10, 24, (u, v) => u % 3 < 1 || v % 3 < 1 ? '#c5cfe3' : '#6b5560', .7); q.stand([RABBIT.slice(0, 10), BUNNY[1]], .66, 1.02, 9); q.win(0, 1, 1.18, 1.56, 11, 23, { f: '#f1dcb4', nx: 1 });
  q.poly([[0, 0, 33], [1.8, 0, 33], [1.8, 1.2, 25], [0, 1.2, 25]], [[0, 0, 33], [1.8, 0, 33], [0, 1.2, 25]], tiles('#e08fa6')(0), 29, 21); q.wall(1, 1.65, .15, 1, 25, 31, (u, v) => v < u * .42 ? null : sh('#d9a873', .2)); q.line([0, 1.2, 25], [1.8, 1.2, 25], '#ffffff', 2); q.line([1.8, 0, 33], [1.8, 1.2, 25], '#dbe5f3', 2);
  q.stand(BUNNY2, .75, 1.55); q.stand(BUNNY, 1.55, 1.5, 0, 1); q.stand([['ll.', '.oo', '.oo'], { l: '#67aa5a', o: '#f08a3c' }], 1.15, 1.75, 0, 0, null); q.pen('#ffffff', 7);
}, mk('兔毛球', 'fur ball', 14, 25, 420, ['...www...', '..wWwww..', '.wWwwwwg.', '.wwwwwwg.', '.wwwwwgg.', '..wwggg..', '...ggg...'], { w: '#fbe3e8', W: '#ffffff', g: '#e8b8c6' }));

add('barn', '穀倉', 'barn', '農場', 1100, 3, 3, 92, q => {
  q.yard(dirt('#dcb886')); const P = [[.25, 32], [.55, 56], [1.3, 72], [2.05, 56], [2.35, 32]]; q.box(.25, .2, 0, 2.1, 2.1, 32, board('#d1503f', 5));
  q.prism('y', [[.25, 32], [.55, 55], [1.3, 71], [2.05, 55], [2.35, 32]], .2, 2.3, () => () => null, board('#d1503f', 5)(0)); q.prism('y', [[.12, 29], [.46, 57], [1.3, 74], [2.14, 57], [2.48, 29]], .08, 2.44, tiles('#7f8fb8'), null, '#ffffff');
  const X = (a0, a1, z0, z1) => { const W = (a1 - a0) * 16, H = z1 - z0; q.wall(0, 2.3, a0, a1, z0, z1, (u, v) => u < 1.6 || u > W - 1.6 || v < 2 || v > H - 1.6 || Math.abs(u / W - v / H) < .06 || Math.abs(u / W - 1 + v / H) < .06 ? '#ffffff' : '#b8443a', .8); }; X(.7, 1.3, 0, 27); X(1.3, 1.9, 0, 27);
  q.wall(0, 2.3, 1.02, 1.58, 42, 57, (u, v) => u < 1.3 || u > 7.7 || v < 1.6 || v > 13.4 ? '#ffffff' : v > 7 ? '#e6bf62' : '#5b3b40', .8); q.win(1, 2.35, .5, .95, 12, 23); q.win(1, 2.35, 1.45, 1.9, 12, 23);
  hay(q, .3, 2.45, 0, .55, .4, 9); q.disc(0, 2.05, 2.72, 8, 8, r => r > 7 ? '#c79a48' : (r * 1.1 | 0) % 2 ? '#e6bf62' : '#f3d98a', 2); q.rev(1.3, 1.25, 72, 78, .14, ['#c5cfe3', '#dbe5f3', '#ffffff', '#ffffff']); q.rev(1.3, 1.25, 79, 86, z => .24 * (86 - z) / 7, ramp('#5b8fce'));
}, mk('乾草捆', 'hay', 45, 85, 2400, ['.yYyyYyyYy.', 'yYyynYyynyy', 'YyyynyyYnyY', 'yyYynyyynyy', 'yyyynYyynYy', 'yYyynyyynyo', 'oyyonyoynoo', '.oooooooo..'], { y: '#e6bf62', Y: '#f8e29c', n: '#a9794f', o: '#c79a48' }));

add('greenhouse', '溫室', 'greenhouse', '農場', 1400, 3, 2, 54, q => {
  q.yard(dirt('#c9d3e2')); q.box(.12, .15, 0, 2.7, 1.5, 6, brick('#cf7f66'));
  const pl = (u, v, z) => { const h = hash(u / 2 | 0, z / 2 | 0), top = 9 + hash(u / 4 | 0, 3) * 9; return z < top ? (h > .86 ? '#f08aa8' : h > .78 ? '#ffe07a' : h > .72 ? '#ffffff' : h > .35 ? '#67aa5a' : '#8cc26c') : null; }, G = (s, z0) => (u, v, H, X, Y) => { const z = z0 + H - v; if (u % 9 < 1 || v > H - 1.5 || v < 1.2) return s ? '#dbe5f3' : '#ffffff'; const c = pl(u, v, z - 5); return c ? (s ? sh(c, .22) : li(c, .16)) : glass(9, 99)(s)(u, v, H); };
  q.wall(0, 1.65, .12, 2.82, 6, 28, G(0, 6)); q.wall(1, 2.82, .15, 1.65, 6, 28, G(1, 6)); const A = []; for (let i = 0; i <= 8; i++) { const t = Math.PI * (1 - i / 8); A.push([.9 + Math.cos(t) * .8, 28 + Math.sin(t) * 19]); }
  q.prism('x', A, .08, 2.86, s => (u, v, H) => u % 9 < 1 || v < .9 ? '#ffffff' : (u % 9) + v < 6 ? '#e3f6ff' : '#b5dcf5', (u, v, H) => u % 7 < 1 || v > H - 1 ? '#dbe5f3' : (u % 7) + (v % 8) < 5 ? '#b5dcf5' : '#93c8ea', '#ffffff');
  q.door(1, 2.82, .66, 1.16, 23, '#8fd0b8', { win: 1 }); for (const [a, c] of [[.35, '#f08aa8'], [.8, '#ffe07a'], [1.9, '#8cb8ee'], [2.4, '#ffffff']]) potted(q, a, 1.83, 0, c, .8);
}, mk('盆栽花', 'potted flower', 60, 110, 3000, ['...r.r...', '..ryrRr..', '...rrr...', '..rgrRr..', '.g.gyr...', '.gggg.gg.', '...gggg..', '.ttttttt.', '..tTttt..', '..tttt...', '..tttt...'], { r: '#f08aa8', R: '#ffd3dc', y: '#ffe07a', g: '#5fa04e', t: '#c9714a', T: '#e6a07a' }));

const sails = (q, x, y, z, R, c = '#ffffff', off = .35) => { for (let i = 0; i < 4; i++) { const t = off + i * Math.PI / 2, C = Math.cos(t), S = Math.sin(t), Q = (r, w) => [x + (C * r - S * w) / 19, y, z + S * r + C * w]; q.line([x, y, z], Q(R, 0), '#8a5d42', 2, 6); q.poly([Q(6, 0), Q(R, 0), Q(R, 7), Q(6, 7)], [Q(6, 0), Q(R, 0), Q(6, 7)], (u, v) => v < 1 || v > 6 || u % 5 < 1 || u > R - 7 ? '#a9794f' : c, R - 6, 7, 5); } q.disc(0, x, y, z, 2.6, '#e4674f', 8); };
add('windmill', '磨坊', 'windmill', '農場', 1600, 2, 2, 104, q => {
  q.yard(lawn); q.rev(.95, .95, 0, 5, .82, ramp('#b6c2d8')); q.rev(.95, .95, 5, 50, z => .74 - (z - 5) / 45 * .24, (l, a, z) => z > 46 ? '#5b8fce' : (z % 9 === 0 && hash(a * 9 | 0, z) > .4) ? '#cfd8ea' : l > .5 ? '#ffffff' : l > .22 ? '#eef2f9' : l > .02 ? '#cfd8ea' : '#aebcd4');
  q.rev(.95, .95, 50, 66, z => .6 * Math.sqrt(Math.max(0, 1 - ((z - 50) / 16.5) ** 2)), ramp('#e07a5a')); q.door(0, 1.66, .7, 1.12, 22, '#5b8fce', { arch: 1 }); q.win(0, 1.6, .8, 1.1, 27, 37, { arch: 1 }); q.win(1, 1.5, .8, 1.08, 26, 36, { arch: 1 });
  sails(q, 1.0, 1.62, 53, 32, '#fff6dd', .6); q.stand([['..nn..', '.wwww.', 'wwggww', 'wwwwwW', '.wwwW.'], { w: '#f4e3c0', W: '#d3b98a', n: '#a9794f', g: '#c79a48' }], 1.6, 1.55); q.stand([['..nn..', '.wwww.', 'wwwwww', 'wwwwwW', '.wwwW.'], { w: '#f4e3c0', W: '#d3b98a', n: '#a9794f' }], .3, 1.7);
}, mk('麵粉', 'flour', 65, 125, 3600, ['..nnnnn..', '...www...', '..wwwww..', '.wwwwwwW.', '.wwyyywW.', '.wwwywwW.', '.wwyyywW.', '.wwwwwwW.', '..wwwWW..'], { w: '#fff8ea', W: '#dcc9a4', n: '#a9794f', y: '#d9a552' }));

add('well', '水井', 'well', '農場', 120, 1, 1, 44, q => {
  q.top(.04, .04, .96, .96, 0, stone('#cdd6e4')(0)); q.rev(.5, .5, 0, 13, .4, (l, a, z) => z % 5 === 0 || (Math.abs(a * 7 + (z / 5 | 0) * .5) % 1 < .16) ? '#7d8fb3' : l > .5 ? '#e4eaf5' : l > .15 ? '#c1cbdd' : '#98a6c2', (nx, ny) => nx * nx + ny * ny > .62 ? '#eef3fa' : ny < -.1 ? '#3f6fae' : '#6fb4e6');
  q.post(.14, .86, 0, 32, '#a9794f', 3); q.post(.86, .14, 0, 32, '#a9794f', 3); q.line([.14, .86, 27], [.86, .14, 27], '#8a5d42', 2, 2); q.post(.5, .5, 18, 9, '#f1dcb4', 1); q.stand([['a..a', 'nnnn', 'nNnn', '.nn.'], { n: '#b07f52', N: '#d9a873', a: '#9fb0c9' }], .5, .5, 14); q.hip(.06, .06, .94, .94, 31, 45, tiles('#d9705a'), { ov: .06, edge: '#f1dcb4', rl: 0 });
});

add('goatpen', '山羊牧場', 'goat farm', '農場', 520, 3, 2, 46, q => {
  q.yard(lawn); const rock = (x, y, z, r) => q.ball(x, y, z, r, r * .7, ['#8595b5', '#aab7d0', '#cdd6e4', '#eef3fa'], 5); rock(.95, .75, 6, 15); rock(.55, .95, 3, 10); rock(1.4, .6, 3, 11); rock(.95, .55, 13, 9);
  q.stand(GOAT, .92, .72, 17); q.stand(GOAT, 1.7, 1.3, 0, 1); q.stand(GOAT, .75, 1.6); q.box(1.95, .2, 0, .8, .7, 13, plank('#d9a873')); q.gable('y', 1.95, .2, 2.75, .9, 13, 24, tiles('#e3a34f'), plank('#d9a873'), { ov: .12 }); q.wall(0, .9, 2.18, 2.52, 0, 11, '#4b3a4e', .8); q.box(2.2, 1.4, 0, .5, .2, 4, '#a9794f', '#9ccc6a'); q.pen('#d9a873', 9);
}, mk('羊奶', 'goat milk', 26, 48, 1000, ['.aaaaaa.', '..wwww..', '.wwwwwg.', '.wwwwwg.', '.wkwkwg.', '.wwwwwg.', '.wwppwg.', '.wwwwwg.', '..wwgg..'], { w: '#ffffff', g: '#cfd8ea', a: '#7bab54', k: '#5a5570', p: '#f4a9ba' }));

add('alpacafarm', '羊駝牧場', 'alpaca farm', '農場', 1300, 3, 3, 56, q => {
  q.yard(lawn); q.box(.2, .2, 0, 1.3, 1.1, 18, stone('#d9c4a0')); q.hip(.2, .2, 1.5, 1.3, 18, 36, thatch('#dcb45e'), { ov: .2, edge: '#f3dca0', rl: .5 }); q.wall(0, 1.3, .6, 1.1, 0, 16, '#5b4636', .8); q.wall(0, 1.3, .54, 1.16, 16, 18, '#a9794f', 1);
  for (let i = 0; i < 9; i++) { const c = ['#e4674f', '#f2c14a', '#5b8fce', '#7bab54', '#f3a9ba'][i % 5], x = 1.55 + i * .145; q.wall(0, .35, x, x + .12, 22 - Math.sin(i / 8 * 3.1) * 4 - 4, 22 - Math.sin(i / 8 * 3.1) * 4, c, 1); } q.post(2.86, .33, 0, 24, '#a9794f', 2);
  q.stand(ALPACA, 2.1, .95); q.stand(ALPACA2, .95, 2.1); q.stand(ALPACA, 1.95, 2.1, 0, 1); hay(q, 2.4, 1.5, 0, .35, .4, 6); q.pen('#ffffff', 9);
}, mk('毛線球', 'yarn', 55, 102, 2700, ['...rrrr...', '..rRrRrr..', '.rRrRrrRr.', '.RrRrrRrr.', 'rrRrrRrrRd', 'rRrrRrrRrd', '.rrRrrRrd.', '.drrRrrdd.', '..ddrddd.r', '.......rr.'], { r: '#ee8f8f', R: '#ffd0c8', d: '#c9686e' }));

add('turkeyfarm', '火雞園', 'turkey farm', '農場', 340, 2, 2, 34, q => {
  q.yard(dirt('#dcb886')); q.post(.2, .95, 0, 17, '#a9794f', 3); q.post(1.1, .95, 0, 17, '#a9794f', 3); q.box(.15, .15, 0, .95, .1, 22, plank('#a5c07a')); q.box(.15, .15, 0, .1, .8, 20, plank('#a5c07a')); hay(q, .4, .4, 0, .5, .35, 5); q.poly([[.02, .02, 28], [1.25, .02, 28], [1.25, 1.12, 17], [.02, 1.12, 17]], [[.02, .02, 28], [1.25, .02, 28], [.02, 1.12, 17]], tin('#8fc4b0')(0), 20, 22); q.line([.02, 1.12, 17], [1.25, 1.12, 17], '#ffffff', 2); q.line([1.25, .02, 28], [1.25, 1.12, 17], '#dbe5f3', 2);
  q.stand(TURKEY, 1.55, .8, 0, 1); q.stand(TURKEY, .95, 1.6); q.pen('#ffffff', 8);
}, mk('羽毛', 'feather', 18, 31, 600, ['.......bb', '.....bbBb', '....bBbwb', '...bBbwb.', '..bBbwbb.', '..bbwbb..', '..bwbb...', '..wbb....', '.w.......', 'w........'], { b: '#c9714a', B: '#e8a878', w: '#fff1dc' }));

add('ostrichfarm', '鴕鳥園', 'ostrich farm', '農場', 1000, 3, 3, 40, q => {
  q.yard(dirt('#ecd49c')); q.top(.4, 1.9, 1.2, 2.6, 0, water()); for (let i = 0; i < 26; i++) q.stand([['g.g', '.g.'], { g: '#a5b86a' }], .3 + hash(i, 1) * 2.4, .3 + hash(i, 2) * 2.4, 0, 0, null);
  q.rev(.8, .8, 0, 17, .5, (l, a) => Math.abs(a * 9) % 1 < .2 ? '#b98a4a' : l > .3 ? '#e3bd6a' : '#c79a48'); q.rev(.8, .8, 15, 36, z => .75 * (37 - z) / 22, (l, a, z) => z % 6 === 0 ? '#c79a48' : hash(a * 20 | 0, z / 3 | 0) > .7 ? '#f8e29c' : l > .3 ? '#ecca78' : '#cfa050'); q.wall(0, 1.3, .62, .98, 0, 14, '#5b4636', 3);
  q.stand(OSTRICH, 2.05, .85); q.stand(OSTRICH, 1.65, 2.05, 0, 1); q.ball(2.4, 1.85, 3, 4, 3, ['#d9a873', '#e6c08c', '#fff1dc', '#ffffff']); q.stand(OSTRICH, 2.55, 1.55); q.pen('#d9a873', 11);
}, mk('鴕鳥蛋', 'ostrich egg', 48, 88, 2200, ['...www...', '..wWwww..', '.wWWwwww.', '.wWwwgww.', 'wwWwwwwwg', 'wwwwwwwwg', 'wwgwwwwgg', 'wwwwwgwgg', '.wwwwwgg.', '..wwggg..'], { w: '#f6e6c4', W: '#ffffff', g: '#dcbf8c' }));

add('silo', '飼料塔', 'silo', '農場', 700, 2, 2, 96, q => {
  q.yard(dirt('#cfd8e6')); q.rev(.8, .8, 0, 4, .72, ramp('#b6c2d8')); q.rev(.8, .8, 4, 56, .6, (l, a, z) => z % 9 === 0 ? '#8595b5' : z > 37 && z < 47 ? (l > .4 ? '#6b9ae4' : '#4a7ac6') : l > .62 ? '#ffffff' : l > .3 ? '#e4eaf5' : l > .06 ? '#c1cbdd' : '#98a6c2'); q.rev(.8, .8, 56, 70, z => .66 * Math.sqrt(1 - ((z - 56) / 14.6) ** 2), ramp('#e07a5a')); q.rev(.8, .8, 70, 73, .1, ramp('#ffe07a'));
  for (const d of [-3, 3]) for (let z = 3; z < 56; z++) { const [X, Y] = q.P(1.24, 1.24, z); q.put(X + d + 5, Y, z + 4, '#6a7592'); if (z % 5 === 0 && d < 0) for (let k = 0; k < 6; k++) q.put(X + d + 5 + k, Y, z + 4, '#6a7592'); }
  q.box(.15, 1.45, 0, .75, .4, 8, plank('#c08a5a', 3), '#ecc978'); q.box(1.45, .5, 0, .35, .7, 14, board('#d9a873'), '#f1dcb4'); q.stand(HEN, 1.55, 1.7);
}, mk('飼料', 'animal feed', 35, 62, 1500, ['..nnnn...', '.wwwwww..', 'wwwwwwwW.', 'wgggwwwW.', 'wgygwwwW.', 'wgggwwwW.', 'wwwwwwwW.', 'wwwwwwWW.', '.wwwwWW..'], { w: '#ecc98c', W: '#c79a5c', n: '#8a5d42', g: '#7bab54', y: '#ffe07a' }));

add('fishpond', '魚塭', 'fish farm', '農場', 850, 3, 3, 30, q => {
  q.yard(lawn); q.box(.12, .12, 0, 2.76, 2.76, 4, '#b9c3d4'); q.top(.28, .28, 2.72, 2.72, 4.5, water('#6cc0c4'));
  const wh = (x, y) => { q.box(x - .3, y - .42, 5, .12, .84, 3, '#5b8fce'); q.box(x + .22, y - .42, 5, .12, .84, 3, '#5b8fce'); q.disc(1, x, y, 11, 8, (r, dx, dy) => { const t = (Math.atan2(dy, dx) / 6.283 * 8 + 8) % 1; return r < 1.6 ? '#e4674f' : t < .5 ? '#ffffff' : r < 5.4 ? '#8cb8ee' : null; }, 2); for (let i = 0; i < 8; i++) q.put(...q.P(x + .1 + hash(i, 1) * .3, y + .42 + hash(i, 4) * .2, 5), 9, '#ffffff'); };
  wh(1.1, 1.3); wh(2.1, .95); const FF = [['...bbbb...b', '.bbbbbbb.bb', 'bkbbbbbbbbb', 'bbwwwwbb.bb', '..wwww....b'], { b: '#4f7fa8', w: '#dbe8f3', k: '#ffffff' }]; q.stand(FF, 1.2, 2.15, 5, 0, '#4fa0a8'); q.stand(FF, 1.95, 1.75, 5, 1, '#4fa0a8'); q.stand(FF, 2.1, 2.4, 5, 0, '#4fa0a8'); q.stand([['..bb.', '.bbbb', 'bkbbw', 'bbbww', '.bww.', '.bw..', 'bbb..', 'b.b..'], { b: '#7f97bd', w: '#e8eef7', k: K }], 2.5, 1.45, 11); q.box(.12, .12, 4, .6, .55, 15, plank('#f1dcb4')); q.gable('x', .12, .12, .72, .67, 19, 27, tin('#5b8fce'), plank('#f1dcb4'), { ov: .08 }); q.wall(0, .67, .3, .55, 4, 15, '#8a5d42', .8);
}, mk('虱目魚', 'milkfish', 42, 76, 1900, ['...aaaa....', '.aabbbbaa.a', 'aabbbbbbaaa', 'akbbbbbbba.', 'bbwwwwwwbaa', '.bwwwwwb..a', '...wwww....'], { a: '#6f8fb0', b: '#b9cde6', w: '#ffffff', k: K }));

add('mushshed', '菇寮', 'mushroom farm', '農場', 300, 2, 2, 42, q => {
  q.yard(dirt('#b99a72')); q.wall(0, .2, .15, 1.75, 0, 26, board('#8a6a4c')(0)); q.wall(1, .19, .2, 1.3, 0, 26, board('#8a6a4c')(1)); q.post(.2, 1.3, 0, 26, '#a9794f', 3); q.post(1.7, 1.3, 0, 26, '#a9794f', 3); q.post(1.7, .25, 0, 26, '#a9794f', 3);
  const lg = (x, y, z) => { q.box(x, y, z, 1.25, .16, 6, '#7a5a44', '#a07a5a'); for (let i = 0; i < 6; i++) { const [X, Y] = q.P(x + .12 + i * .2, y + .16, z + 4 + (i % 2) * 2), c = i % 3 ? '#c98f5e' : '#e6b98a'; for (let a = -2; a <= 2; a++) q.put(X + a, Y, z + 9, c); for (let a = -1; a <= 1; a++) q.put(X + a, Y - 1, z + 10, li(c, .4)); q.put(X, Y + 1, z + 8, '#fff1dc'); } }; lg(.35, .45, 2); lg(.35, .45, 14); lg(.35, .95, 2); lg(.35, .95, 13);
  q.gable('x', .12, .15, 1.78, 1.35, 26, 38, thatch('#a9b86a'), null, { ov: .15, trim: '#d9c48c' });
  for (const [x, y, r, c] of [[.45, 1.65, 6, '#e4574a'], [1.0, 1.72, 4, '#e3a34f'], [1.6, 1.62, 5, '#e4574a']]) { q.rev(x, y, 0, r, .07, ['#e6d3ae', '#f1e2c4', '#fff6e4', '#ffffff']); q.rev(x, y, r, r * 2, z => r / 22 * Math.sqrt(Math.max(.05, 1 - ((z - r) / r) ** 2)), (l, a, z, X, Y) => hash(X >> 1, Y >> 1) > .8 ? '#ffffff' : l > .4 ? c : sh(c, .2)); }
}, mk('香菇', 'mushroom', 15, 27, 480, ['...bbbb...', '..bBbwbb..', '.bBwbbbwb.', 'bBbbbwbbbb', 'bbwbbbbbwd', '.dddddddd.', '...wwwg...', '...wwwg...', '...wwgg...'], { b: '#b9794f', B: '#dca67c', w: '#fff1dc', d: '#8a5538', g: '#dcc9a4' }));

// ── 工坊 ─────────────────────────────────────────────
add('breadoven', '麵包窯', 'bread oven', '工坊', 260, 2, 2, 48, q => {
  q.yard(stone('#e6dcc8')(0)); q.box(.25, .25, 0, 1.2, 1.2, 11, brick('#c97a62'), '#f1e2c4'); q.rev(.85, .85, 11, 33, z => .56 * Math.sqrt(Math.max(0, 1 - ((z - 11) / 23) ** 2)), (l, a, z) => z < 14 ? '#c9b08c' : l > .82 ? '#ffffff' : l > .42 ? '#fdf1dc' : l > .1 ? '#e6d0a8' : '#c9ab80');
  q.disc(0, .88, 1.36, 15, 7, (r, x, y) => y > 4 ? null : r > 5.4 ? '#c0705a' : y > 1 ? '#ffb84a' : r > 3.6 ? '#7a3f3a' : '#f2803c', 6); q.wall(0, 1.45, .55, 1.2, 9, 11, '#8595b5', 1); q.box(.72, .3, 26, .26, .26, 17, brick('#c97a62')); q.box(.68, .26, 43, .34, .34, 2, '#8595b5');
  q.box(1.5, .6, 0, .35, .9, 9, plank('#d9a873'), '#f1dcb4'); for (const [b, c] of [[.78, '#d9a04c'], [1.05, '#e6b566'], [1.32, '#c98a3e']]) q.ball(1.67, b, 11, 4, 2.6, ramp(c)); for (let i = 0; i < 4; i++) q.disc(0, .3 + i * .2, 1.7, 3, 2.6, r => r > 1.7 ? '#8a5d42' : '#e6bd86', 1); for (let i = 0; i < 3; i++) q.disc(0, .4 + i * .2, 1.7, 7, 2.6, r => r > 1.7 ? '#8a5d42' : '#e6bd86', 1);
}, mk('麵包', 'bread', 16, 28, 480, ['...oooooo..', '.ooOyoOyoo.', 'oOyoOyooOyo', 'oyoooyoooyo', 'ooooooooood', 'doooooooood', '.ddddddddd.'], { o: '#dc9a4c', O: '#f3c27a', y: '#ffe6b0', d: '#b07232' }), { glow: 1 });

add('kiln', '陶藝窯', 'pottery kiln', '工坊', 560, 3, 2, 52, q => {
  q.yard(dirt('#d9b896')); for (const [x, r, h] of [[.6, .5, 30], [1.25, .46, 24], [1.8, .4, 18]]) q.rev(x, .8, 0, h, z => r * Math.sqrt(Math.max(0, 1 - (z / (h + .5)) ** 2)) , (l, a, z) => z % 5 === 0 ? '#a95a3a' : l > .7 ? '#e6a07a' : l > .3 ? '#cf7f5a' : '#b0684a');
  chimney(q, .25, .25, 18, 26, '#b9674c'); q.disc(0, 1.85, 1.2, 5, 6, (r, x, y) => y > 5 ? null : r > 4.4 ? '#8a4a34' : y > 0 ? '#ffb84a' : '#f2703c', 3); q.disc(0, .75, 1.3, 8, 3, r => '#5b3b40', 6);
  q.poly([[2.1, .1, 34], [2.95, .1, 34], [2.95, 1.1, 27], [2.1, 1.1, 27]], [[2.1, .1, 34], [2.95, .1, 34], [2.1, 1.1, 27]], tiles('#7f8fb8')(0), 14, 17); q.post(2.15, 1.05, 0, 28, '#a9794f'); q.post(2.9, 1.05, 0, 28, '#a9794f'); q.post(2.9, .15, 0, 32, '#a9794f'); q.box(2.2, .3, 0, .65, .5, 9, plank('#d9a873'));
  const pot = (x, y, z, s, c) => q.rev(x, y, z, z + 12 * s | 0, k => { const t = (k - z) / 12 / s; return s * (t > .92 ? .15 : t > .72 ? .09 : .09 + .13 * Math.sin(t / .72 * 2.8 + .3)); }, ramp(c), sh(c, .5)); pot(2.4, .5, 9, .8, '#8cb8ee'); pot(2.68, .55, 9, .7, '#f3e3c8'); pot(.45, 1.65, 0, 1.1, '#5b8fce'); pot(.95, 1.68, 0, .9, '#d98a5f'); pot(1.4, 1.62, 0, 1.2, '#7bab8f'); pot(2.5, 1.55, 0, 1, '#e3a34f');
}, mk('陶碗', 'bowl', 28, 52, 960, ['.aaaaaaaaaa.', 'aCCCCCCCCCCa', 'baaaaaaaaaab', 'bbabbabbabbd', '.bbbbbbbbbd.', '..bbbbbbdd..', '...bbbbdd...', '...cccccc...'], { a: '#ffffff', b: '#5b8fce', C: '#cfe3ff', c: '#dbe5f3', d: '#4473b3' }), { glow: 1 });

add('forge', '鐵匠鋪', 'forge', '工坊', 950, 3, 2, 62, q => {
  q.yard(stone('#c5cedd')(0)); q.box(.15, .15, 0, 1.55, 1.3, 28, stone('#a9b4c8')); q.gable('y', .15, .15, 1.7, 1.45, 28, 48, tiles('#5a6791'), stone('#a9b4c8'), { trim: '#d9a873' }); chimney(q, .3, .3, 34, 24, '#8595b5'); q.door(0, 1.45, .3, .72, 22, '#8a5d42', { f: '#d9a873' }); q.win(0, 1.45, .95, 1.5, 9, 20, { lit: 1, f: '#d9a873' }); q.on(0, 1.45, .92, 38, [['aaaa...', 'aaaaaaa', 'aaaa...', '..n....', '..n....', '..n....'], { a: '#5a6791', n: '#8a5d42' }]);
  q.poly([[1.7, .2, 27], [2.9, .2, 27], [2.9, 1.3, 20], [1.7, 1.3, 20]], [[1.7, .2, 27], [1.7, 1.3, 20], [2.9, .2, 27]], (u, v, H) => tiles('#5a6791')(0)(v, u), 18, 19); q.line([1.7, 1.3, 20], [2.9, 1.3, 20], '#d9a873', 2); q.line([2.9, .2, 27], [2.9, 1.3, 20], '#bd8a58', 2); q.post(2.82, 1.22, 0, 21, '#a9794f', 3); q.post(2.82, .28, 0, 26, '#a9794f', 3);
  q.box(1.85, .35, 0, .75, .6, 10, stone('#8d99b4'), (u, v, H, X, Y) => hash(X, Y) > .5 ? '#ffb84a' : hash(Y, X) > .5 ? '#f2703c' : '#c9433a'); q.box(2.1, 1.42, 0, .22, .22, 7, '#8a5d42'); q.box(1.98, 1.4, 7, .55, .26, 4, '#5a6791', '#8d9cc0'); q.box(1.84, 1.46, 9, .2, .14, 2, '#5a6791'); barrel(q, .45, 1.75, 0, .17, 11); barrel(q, 1.1, 1.72, 0, .15, 9, '#7d8fb3');
}, mk('鐵鍋', 'iron pan', 48, 86, 2000, ['.kkkkkk....', 'kaaaaaak...', 'kaAaaaaknnn', 'kaaaaaaknnn', '.kaaaak....', '..kkkk.....'], { k: '#4b5678', a: '#7d8fb3', A: '#c5cfe3', n: '#a9794f' }), { glow: 1 });

add('woodshop', '木工坊', 'wood shop', '工坊', 620, 3, 2, 52, q => {
  q.yard(dirt('#e3c594')); q.box(.15, .15, 0, 1.9, 1.15, 25, logs('#c98f5e')); q.gable('x', .15, .15, 2.05, 1.3, 25, 45, tiles('#6aa67c'), board('#d9a873'), { trim: '#f1dcb4' }); q.wall(0, 1.3, .3, 1.15, 0, 21, (u, v) => v < 1.5 || u < 1.2 || u > 12.4 ? '#f1dcb4' : v > 13 ? '#a9794f' : '#6b4a42', .8); q.win(0, 1.3, 1.4, 1.85, 9, 20, { f: '#f1dcb4' });
  q.box(.4, 1.38, 0, .7, .28, 8, plank('#d9a873'), '#f1dcb4'); q.stand([['.aaaaaaa', 'aaaaaaan', '.a.a.a.n'], { a: '#c5cfe3', n: '#e4674f' }], .75, 1.5, 9); q.disc(1, 2.05, .72, 35, 6.5, (r, x, y) => { const t = Math.atan2(y, x) * 9 / 6.283; return r > 5 && (t + 9) % 1 < .5 ? null : r < 1.6 ? '#e4674f' : r > 3.6 ? '#eef3fa' : '#c5cfe3'; }, 1);
  for (const [b, z] of [[.35, 4], [.65, 4], [.95, 4], [.5, 9], [.8, 9], [.65, 14]]) { q.box(2.2, b - .14, z - 4, .6, .28, 6, '#a9794f'); q.disc(1, 2.8, b, z, 3.6, r => r > 2.7 ? '#8a5d42' : r > 1.2 && r < 1.9 ? '#cf9f68' : '#f1dcb4', 1.5); } for (let i = 0; i < 4; i++) q.box(1.6, 1.45, i * 2, 1, .32, 1, i % 2 ? '#e6bd86' : '#f1dcb4');
}, mk('木凳', 'stool', 30, 56, 1100, ['.wwwwwwwww.', 'wWWWWWWWWww', 'bwwwwwwwwwb', '.bbbbbbbbb.', '..wb...wb..', '..wb...wb..', '..wbbbbwb..', '..wb...wb..', '..wb...wb..'], { w: '#d9a873', W: '#f1dcb4', b: '#a9794f' }));

add('weaving', '織布坊', 'weaving house', '工坊', 780, 2, 2, 60, q => {
  q.yard(dirt('#dfe4ec')); q.box(.2, .15, 0, 1.45, 1.3, 28, plaster('#fdf1dc', '#c98f5e')); q.gable('y', .2, .15, 1.65, 1.45, 28, 50, tiles('#b48fd0'), plaster('#fdf1dc', '#fdf1dc'), { trim: '#ffffff' });
  for (const a of [.2, .9, 1.62]) q.wall(0, 1.45, a, a + .06, 0, 28, '#a9794f', .7); q.wall(0, 1.45, .2, 1.65, 26, 28, '#a9794f', .7); q.door(0, 1.45, .32, .76, 22, '#b48fd0', { win: 1 }); q.win(0, 1.45, 1.02, 1.5, 9, 21, { box: 1 }); q.win(1, 1.65, .5, 1.05, 9, 21); q.disc(0, .93, 1.45, 39, 6, (r, x, y) => r > 4.8 ? '#c4708f' : (x + y + 20) % 3 < 1 ? '#c4708f' : (x - y + 20) % 4 < 1 ? '#ffd3dc' : '#f08aa8');
  q.post(.15, 1.75, 0, 20, '#a9794f'); q.post(1.75, 1.75, 0, 20, '#a9794f'); q.line([.15, 1.75, 19], [1.75, 1.75, 19], '#8a5d42', 1); for (const [a, c, d] of [[1.0, '#8cb8ee', '#ffffff'], [1.38, '#f2c14a', '#e4674f']]) q.wall(0, 1.76, a, a + .3, 6, 19, (u, v) => v % 4 < 1.4 ? d : c, 1);
}, mk('花布', 'cloth', 40, 74, 1600, ['.bbbbbbbbb.', 'bwbybwbybwb', 'bbbbbbbbbbb', 'bybwbybwbyb', 'bbbbbbbbbbb', 'dbwbybwbybd', 'ddddddddddd', '.wbwbwbwbw.'], { b: '#8cb8ee', w: '#ffffff', y: '#ffe07a', d: '#5b8fce' }));

add('cheesehouse', '起司坊', 'cheese house', '工坊', 1150, 2, 2, 52, q => {
  q.yard(lawn); const c = '#f7c948'; const T = (s, z0) => (u, v) => { for (const [a, b, r] of s ? [[6, 9, 3], [15, 17, 2.4], [18, 6, 2], [9, 21, 2]] : [[5, 5, 2.4], [22, 6, 3], [12, 3, 1.6], [23, 22, 2]]) { const k = Math.hypot(u - a, v - b); if (k < r) return s ? '#c98f2a' : '#d9a035'; if (k < r + 1 && v < b) return s ? '#b88024' : '#c98f2a'; } return s ? '#e0ab3a' : c; };
  q.poly([[.15, .15, 36], [1.7, .15, 36], [1.7, 1.55, 26], [.15, 1.55, 26]], [[.15, .15, 36], [1.7, .15, 36], [.15, 1.55, 26]], (u, v) => { for (const [a, b, r] of [[5, 6, 2.6], [15, 12, 3.2], [20, 4, 2]]) if (Math.hypot(u - a, v - b) < r) return '#e6b13e'; return v > 20 ? '#fff0b0' : '#ffe07a'; }, 25, 22);
  q.wall(0, 1.55, .15, 1.7, 0, 26, T(0)); q.poly([[1.7, .15, 36], [1.7, 1.55, 26], [1.7, 1.55, 0], [1.7, .15, 0]], [[1.7, .15, 36], [1.7, 1.55, 36], [1.7, .15, 0]], T(1), 22, 36); q.door(0, 1.55, .7, 1.12, 20, '#e4674f', { arch: 1 }); q.win(1, 1.7, .6, 1.05, 10, 20, { arch: 1 }); q.disc(0, .5, 1.75, 5, 5, r => r > 3.8 ? '#e4674f' : '#ffe07a'); q.stand([['.k.k...', '.kkk..k', 'kwkk.k.', '.kkkkk.', '..kkkk.'], { k: '#aab7d0', w: INK }], 1.45, 1.75);
}, mk('起司', 'cheese', 52, 95, 2400, ['......yyy.', '....yyYYyy', '..yyYYYYyy', 'yyYYYYYYyy', 'oooooooooo', 'oohooooooo', 'ooooohooho', 'ohoooooooo', 'oooohooooo'], { y: '#ffd95e', Y: '#ffefa8', o: '#f2bb3c', h: '#c98a28' }));

add('jamkitchen', '果醬坊', 'jam kitchen', '工坊', 520, 2, 2, 60, q => {
  q.yard(lawn); q.rev(.9, .9, 0, 34, z => z < 3 ? .68 : z > 30 ? .62 - (z - 30) * .03 : .72, (l, a, z) => z > 7 && z < 22 && a > -.5 && a < .62 ? (z === 8 || z === 21 ? '#e4674f' : '#fff6e4') : hash(a * 14 | 0, z / 3 | 0) > .88 ? '#ffb0bd' : l > .74 ? '#ff9aa8' : l > .3 ? '#e4576a' : '#c03f56');
  q.rev(.9, .9, 34, 44, .66, (l, a, z) => ((a * 12 + 24 | 0) + (z / 4 | 0)) % 2 ? (l > .3 ? '#ffffff' : '#dbe5f3') : l > .3 ? '#5b8fce' : '#4473b3', (nx, ny, z, X, Y) => ((X >> 2) + (Y >> 1)) % 2 ? '#ffffff' : '#8cb8ee'); q.wall(0, 1.54, .66, 1.04, 0, 20, (u, v) => u < 1.1 || u > 5 || v < 1.2 ? '#ffffff' : u > 3.6 && v > 9 && v < 11 ? '#ffe07a' : '#a9794f', 6);
  q.stand([['.g.', 'rrr', 'rRr', '.r.'], { g: '#5fa04e', r: '#e4574a', R: '#ffb0a8' }], 1.18, 1.45, 11, 0, null); crate(q, 1.2, 1.55, 0, .55, .35, 5, ['#e4574a', '#f08aa8']); crate(q, .15, 1.5, 0, .5, .35, 5, ['#8f79c9', '#5b6fce']);
}, mk('果醬', 'jam', 26, 47, 900, ['.bwbwbwb.', '.wbwbwbw.', '..rrrrr..', '.rRrrrrd.', '.rRrrrrd.', '.rwwwwwd.', '.rwwrwwd.', '.rwwwwwd.', '.rrrrrdd.', '..ddddd..'], { b: '#5b8fce', w: '#ffffff', r: '#e4576a', R: '#ffb0bd', d: '#b83a52' }));

add('dyeyard', '染布場', 'dye yard', '工坊', 460, 3, 2, 42, q => {
  q.yard(dirt('#e6d6b4')); for (const y of [.35, .95]) { for (const x of [.2, 1.45, 2.75]) q.post(x, y, 0, 34, '#a9794f', 3); q.line([.2, y, 33], [2.75, y, 33], '#8a5d42', 2, 1); }
  const cl = (x, y, w, c, d, k, z = 7) => q.wall(0, y + .04, x, x + w, z, 32, (u, v) => { if (v > 24 + Math.sin(u * .9) * 1.5) return null; const f = Math.sin(u * 1.1) > .72; const p = k === 1 ? Math.hypot(u % 8 - 4, v % 9 - 4.5) : k === 2 ? 9 : 3; return p < 1.5 || p > 2.4 && p < 3.4 && k === 1 ? d : k === 2 && v % 6 < 2 ? d : f ? sh(c, .12) : c; }, 1); cl(.35, .35, .95, '#4f7fd2', '#ffffff', 1); cl(1.6, .35, 1, '#8cb8ee', '#ffffff', 2); cl(.3, .95, .55, '#35559f', '#ffffff', 1, 10); cl(.95, .95, .42, '#f3a9ba', '#ffffff', 2, 10); cl(1.65, .95, .95, '#33508f', '#dff0ff', 1, 8);
  for (const [x, c] of [[.5, '#33508f'], [1.2, '#e4674f'], [1.9, '#f2c14a'], [2.55, '#6aa67c']]) { barrel(q, x, 1.6, 0, .25, 9); q.rev(x, 1.6, 9, 10, .2, ramp(c), (nx, ny) => ny < -.4 ? sh(c, .2) : nx < -.2 ? li(c, .3) : c); }
}, mk('藍染布', 'blue cloth', 25, 45, 840, ['bbbbbbbbbb', 'bbwwbbbwwb', 'bwbbwbwbbw', 'bwbbwbwbbw', 'bbwwbbbwwb', 'bbbbbbbbbb', 'dddddddddd', 'bwbwbwbwbw', 'dddddddddd'], { b: '#4f7fd2', w: '#ffffff', d: '#33508f' }));

add('teahouse', '製茶所', 'tea workshop', '工坊', 700, 3, 2, 54, q => {
  q.yard(dirt('#e3cfa4')); q.box(.15, .15, 0, 1.7, 1.1, 24, plaster('#f3ead6', '#8a5d42', 9)); q.hip(.15, .15, 1.85, 1.25, 24, 42, tiles('#5a6791'), { ov: .24, edge: '#8d9cc0', rl: 1 }); for (const a of [.15, .7, 1.25, 1.8]) q.wall(0, 1.25, a, a + .06, 0, 24, '#8a5d42', .8); q.door(0, 1.25, .78, 1.22, 20, '#a9794f', { f: '#8a5d42' }); q.on(0, 1.27, 1.55, 21, [['ggggggg', 'gwwgwwg', 'gwwwwwg', 'ggwwwgg', 'ggwwggg', 'ggggggg', 'ggggggg', 'g.g.g.g'], { g: '#5f9a55', w: '#ffffff' }]); q.win(1, 1.85, .4, .95, 10, 19, { f: '#8a5d42', nx: 3 });
  for (const [x, y] of [[2.4, .45], [2.4, 1.05], [2.4, 1.62], [.45, 1.65], [1.1, 1.65], [1.75, 1.65]]) { q.rev(x, y, 0, 3, .27, ['#a9794f', '#c98f5e', '#e6bd86', '#f1dcb4'], (nx, ny, z, X, Y) => nx * nx + ny * ny > .72 ? '#e6bd86' : hash(X, Y) > .66 ? '#8cc26c' : hash(Y, X) > .6 ? '#3f7a45' : '#5f9a55'); }
}, mk('茶葉', 'tea', 34, 63, 1400, ['....ll....', '...lLg....', '...lLg.ll.', '.l.lgglLg.', '.lLglglg..', '..lgggg...', '..aaaaaaa.', '.aAwwwwaa.', '.aAwgwwaa.', '.aaaaaaaa.'], { l: '#9ccc62', L: '#d3ecab', g: '#5f9a55', a: '#4f8f7a', A: '#8fc4b0', w: '#fff6dd' }));

const wheelArt = (R, c = '#b07f52') => (r, x, y) => { const t = (Math.atan2(y, x) / 6.283 * 12 + 24) % 1; return r > R - 2.2 ? (t < .3 ? '#8a5d42' : c) : r > R - 4.6 ? (t < .3 ? '#8a5d42' : '#6fb4e6') : r > R - 6 ? c : r < 2.4 ? '#8a5d42' : (Math.atan2(y, x) / 6.283 * 6 + 12) % 1 < .16 + 1 / r ? '#a9794f' : null; };
add('watermill', '水車小屋', 'water mill', '工坊', 1250, 3, 2, 62, q => {
  q.yard(lawn); q.top(.05, 1.35, 2.95, 1.95, .3, water()); q.top(.05, 1.28, 2.95, 1.36, .5, '#cdd6e4'); q.box(.3, .15, 0, 2.2, 1, 8, stone('#b9c3d4')); q.box(.3, .15, 8, 2.2, 1, 18, plank('#d9a873')); q.gable('x', .3, .15, 2.5, 1.15, 26, 46, thatch('#dcb45e'), plank('#d9a873'), { trim: '#f3dca0', ov: .22 });
  q.door(0, 1.15, 1.95, 2.33, 21, '#5b8fce'); q.win(1, 2.5, .4, .9, 11, 21, { box: 1 }); q.disc(0, 1.05, 1.42, 17, 17, wheelArt(17), 0); q.disc(0, 1.05, 1.66, 17, 17, wheelArt(17, '#c9925e'), 0); for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283; q.line([1.05 + Math.cos(t) * .85, 1.42, 17 + Math.sin(t) * 16], [1.05 + Math.cos(t) * .85, 1.66, 17 + Math.sin(t) * 16], '#8a5d42', 2, .5); } q.disc(0, 1.05, 1.7, 17, 2.6, '#6a7592', 1);
  for (let i = 0; i < 22; i++) q.put(...q.P(.7 + hash(i, 2) * .8, 1.6 + hash(i, 3) * .3, 1), 8, '#ffffff'); q.stand([['..nn..', '.wwww.', 'wwwwww', 'wwwwwW', '.wwwW.'], { w: '#f4e3c0', W: '#d3b98a', n: '#a9794f' }], 2.65, .8);
}, mk('白米', 'rice', 58, 106, 2800, ['..wwwwww..', '.wWwwwWww.', 'wwwWwwwwww', 'bbbbbbbbbb', 'bBbbbbbbbd', 'bBwbwbwbwd', '.bbbbbbbd.', '..bbbbdd..', '...dddd...'], { w: '#f4f6fb', W: '#ffffff', b: '#e07a5a', B: '#f8b39a', d: '#b8553c' }));

add('saltfield', '鹽田', 'salt field', '工坊', 320, 3, 3, 24, q => {
  q.yard(dirt('#c9b49a')); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) q.top(.12 + i * .94, .12 + j * .94, .98 + i * .94, .98 + j * .94, .4, (u, v, H, X, Y) => u < .8 || v < .8 ? '#8f7a6a' : hash(X, Y) > .95 ? '#ffffff' : hash(i, j + 4) > .5 ? water('#a9d9ee')(u, v, H, X, Y) : water('#c6e6f2')(u, v, H, X, Y));
  const S = ['#aebcd4', '#d3dcec', '#ffffff', '#ffffff']; for (const [x, y, h] of [[.55, .55, 14], [1.5, .5, 10], [.5, 1.5, 11], [2.4, .6, 15], [1.45, 1.5, 15], [2.4, 1.55, 10], [.6, 2.45, 14]]) q.rev(x, y, 0, h, z => .34 * (1 - z / h) + .02, S); q.box(1.75, 2.2, 0, .6, .4, 5, plank('#a9794f'), '#ffffff'); q.ball(2.05, 2.4, 6, 7, 5, S); q.disc(0, 1.9, 2.66, 4, 4, r => r > 2.8 ? '#8a5d42' : '#d9a873', 1); q.line([2.35, 2.5, 5], [2.75, 2.6, 7], '#a9794f', 1); q.stand([['......n', '.....n.', '....n..', '...n...', 'aan....', 'aaa....'], { n: '#a9794f', a: '#d9a873' }], 1.35, 2.3);
}, mk('海鹽', 'sea salt', 16, 29, 540, ['....ww....', '...wWWw...', '..wWWwwg..', '.wWWwwwwg.', '.wWwwgwwg.', 'wwwwwwwwgg', 'bbbbbbbbbb', '.bbbbbbbb.'], { w: '#eef3fa', W: '#ffffff', g: '#c1cde2', b: '#c98f5e' }));

add('soyyard', '醬油坊', 'soy sauce yard', '工坊', 820, 3, 3, 44, q => {
  q.yard(brick('#d99a7c')(0)); q.box(.15, .15, 0, 2.6, .95, 25, brick('#c4705a')); q.gable('x', .15, .15, 2.75, 1.1, 25, 42, tiles('#5a6791'), brick('#c4705a'), { ov: .14, trim: '#e6d3ae' }); q.door(0, 1.1, 1.2, 1.65, 20, '#8a5d42', { f: '#e6d3ae' }); q.on(0, 1.1, .7, 19, [['rrrrrrr', 'rwwwwwr', 'rwkkwwr', 'rwkkkwr', 'rwwwwwr', 'rrrrrrr'], { r: '#e4574a', w: '#fff6dd', k: '#5b3b40' }]); q.win(0, 1.1, 2.05, 2.5, 9, 19, { f: '#e6d3ae' });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = .5 + i * .66, y = 1.85 + j * .68; q.rev(x, y, 0, 11, z => .2 + .07 * Math.sin(z / 11 * 3.1 + .2), (l, a, z) => z === 7 ? '#a96a45' : l > .75 ? '#c98f6a' : l > .35 ? '#9c5f43' : '#7a4636'); if ((i + j * 2) % 5 === 2) { q.rev(x, y, 11, 12, .2, ramp('#9c5f43'), (nx, ny) => nx * nx + ny * ny > .7 ? '#c98f6a' : ny < -.2 ? '#7a4a3c' : '#4b2c30'); continue; } q.rev(x, y, 11, 18, z => .3 * (19 - z) / 8, (i + j) % 4 === 1 ? ['#b98a4a', '#d3a75c', '#e8c983', '#f8e2a8'] : ['#c79a48', '#dcb866', '#f0d592', '#fff0c0']); }
}, mk('醬油', 'soy sauce', 44, 80, 1800, ['...rr...', '...rr...', '...kk...', '..kKkk..', '.kKkkkd.', '.kwwwwd.', '.kwrrwd.', '.kwwwwd.', '.kKkkkd.', '.kkkkdd.'], { r: '#e4574a', k: '#6b3f3a', K: '#b07a68', w: '#fff1dc', d: '#4b2c30' }));

add('glassworks', '玻璃坊', 'glass studio', '工坊', 1500, 3, 2, 62, q => {
  q.yard(dirt('#cfd8e6')); q.box(.15, .15, 0, 1.8, 1.3, 27, plaster('#cfe6ee', '#7fb3b8')); for (const [a, b] of [[.15, 1], [1.05, 1]]) q.prism('y', [[a, 27], [a, 42], [a + .9, 27]], .15, 1.45, (i, s) => i ? glass(7, 6)(1) : flat('#dbe5f3')(0), plaster('#cfe6ee', '#cfe6ee')(0), '#ffffff'); q.win(0, 1.45, .25, 1.0, 8, 23, { nx: 3 }); q.door(0, 1.45, 1.25, 1.68, 22, '#f2a84a', { win: 1 }); q.win(1, 1.95, .4, 1.1, 8, 20, { nx: 3 });
  q.rev(2.4, .7, 0, 30, z => .42 - z * .004 - (z > 22 ? (z - 22) * .03 : 0), (l, a, z) => z % 4 === 0 ? '#b8674c' : l > .4 ? '#dd8a6a' : '#b9644c'); q.rev(2.4, .7, 30, 44, .13, ramp('#b9674c')); q.disc(0, 2.42, 1.12, 11, 5, (r, x, y) => r > 3.6 ? '#7a3f3a' : y > 0 ? '#ffe07a' : '#ff9a3c', 5);
  const bot = (x, y, c, h) => q.stand([h ? ['.n.', '.c.', '.c.', 'cwc', 'cwc', 'cwc', 'ccc'] : ['.nn.', '.cc.', 'cwcc', 'cwcc', 'cccc'], { c, w: '#ffffff', n: '#a9794f' }], x, y); bot(.3, 1.72, '#7cc9d2', 1); bot(.68, 1.72, '#8fc4a4'); bot(1.06, 1.72, '#b09ae0', 1); bot(1.95, 1.72, '#f7b678'); bot(2.33, 1.72, '#8cb8ee', 1); bot(2.71, 1.72, '#f7a4ba');
}, mk('玻璃瓶', 'glass bottle', 68, 128, 4200, ['...nn...', '...bb...', '...bb...', '..bWbb..', '.bWWbbB.', '.bWbbbB.', '.bWbbbB.', '.bbbbbB.', '.bbbbBB.', '..BBBB..'], { n: '#c98f5e', b: '#8fd6d8', W: '#ffffff', B: '#5fa9b8' }), { glow: 1 });

add('candleshop', '蠟燭坊', 'candle shop', '工坊', 360, 2, 2, 62, q => {
  q.yard(dirt('#e8dccb')); q.box(.2, .2, 0, 1.3, 1.2, 25, plaster('#f7dfe4', '#c98fa8')); q.hip(.2, .2, 1.5, 1.4, 25, 42, tiles('#a985bd'), { edge: '#ffffff', rl: 0 }); q.rev(.85, .8, 38, 50, .15, (l, a, z) => l > .4 ? '#fffbe8' : '#e6d6b4', '#fff3c4'); q.stand([['..r..', '..o..', '.ooo.', '.oyo.', 'ooyoo', '.oyo.'], { r: '#f2703c', o: '#f5a53c', y: '#fff3c4' }], .85, .8, 51);
  q.door(0, 1.4, .35, .77, 21, '#a985bd', { arch: 1 }); q.win(0, 1.4, .98, 1.38, 9, 20, { lit: 1 }); q.win(1, 1.5, .5, 1.05, 9, 20, { lit: 1 }); const cd = (x, y, h, c) => { q.rev(x, y, 0, h, .09, ramp(c), li(c, .5)); const [X, Y] = q.P(x, y, h); q.put(X, Y - 1, h + 9, '#5b4636'); for (const [a, b, k] of [[0, -2, '#f5a53c'], [0, -3, '#ffe07a'], [0, -4, '#f5a53c']]) q.put(X + a, Y + b, h + 9, k); }; cd(.3, 1.7, 9, '#f3a9ba'); cd(.6, 1.75, 6, '#fff1dc'); cd(1.4, 1.72, 11, '#8cb8ee'); cd(1.7, 1.55, 7, '#ffe07a'); cd(1.75, 1.15, 10, '#b9a4e0');
}, mk('蠟燭', 'candle', 18, 32, 600, ['....o....', '...oyo...', '...oyo...', '....k....', '...www...', '...wwg...', '...wwg...', '...wwg...', '.aawwgaa.', '.aaaaaaa.'], { o: '#f5923c', y: '#ffe9a3', k: '#5b4636', w: '#fff6e4', g: '#e3cfae', a: '#c9a24d' }), { glow: 1 });

add('driedfish', '魚乾架', 'fish drying rack', '工坊', 140, 2, 1, 34, q => {
  q.yard(dirt('#ecdcae')); for (const x of [.15, 1.85]) { q.line([x, .12, 0], [x, .5, 28], '#a9794f', 2); q.line([x, .88, 0], [x, .5, 28], '#c98f5e', 2); } q.line([.05, .5, 27], [1.95, .5, 27], '#8a5d42', 2, 1); q.line([.1, .72, 13], [1.9, .72, 13], '#8a5d42', 2, 1);
  const F = [['.a.', 'aaa', '.a.', 'aaa', 'aba', 'aba', 'aka', '.a.'], { a: '#9fb4cc', b: '#e8f1f7', k: K }], G = [['.a.', 'aaa', '.a.', 'aba', 'aba', 'aka', '.a.'], { a: '#e8a87c', b: '#fde0c4', k: K }]; for (let i = 0; i < 6; i++) q.stand(i % 3 === 1 ? G : F, .3 + i * .28, .52, 17 + (i % 3 === 1), 0); for (let i = 0; i < 5; i++) q.stand(i % 2 ? F : G, .4 + i * .3, .75, 3 + (i % 2 ? 0 : 1), 0);
}, mk('魚乾', 'dried fish', 10, 19, 300, ['aa...aaa...', 'aaa.abbbaa.', '.aaabwbbaka', 'aaa.abbbaa.', 'aa...aaa...'], { a: '#c98f5e', b: '#e6bd86', w: '#fff1dc', k: K }));

// ── 小屋：每一間的外形都不一樣 ───────────────────────────────────
add('treehouse', '樹屋', 'tree house', '小屋', 1200, 2, 2, 108, q => {
  q.yard(lawn); q.rev(.95, .95, 0, 34, z => .2 + Math.max(0, 8 - z) * .02, (l, a, z) => hash(a * 6 | 0, z / 5 | 0) > .75 ? '#68432f' : l > .5 ? '#b98a5e' : l > .2 ? '#8a5d42' : '#68432f');
  q.ball(.45, .45, 62, 17, 14, GREEN, 3); q.ball(1.2, .3, 66, 16, 13, GREEN, 7); q.ball(.3, 1.2, 60, 15, 12, GREEN, 5); q.ball(.7, .7, 74, 17, 13, GREEN, 9);
  for (const [a, b] of [[.35, 1.55], [1.55, .35], [1.55, 1.55]]) q.line([.95, .95, 14], [a, b, 28], '#8a5d42', 2, .5); q.box(.2, .2, 28, 1.5, 1.5, 3, plank('#c98f5e', 9), (u, v) => v % 4 < 1 ? '#b58255' : '#d9a873');
  q.box(.35, .35, 31, 1.05, .95, 21, plank('#e6bd86')); q.gable('y', .35, .35, 1.4, 1.3, 52, 66, tiles('#e07a5a'), plank('#e6bd86'), { ov: .13 }); q.door(0, 1.3, .48, .85, 17, '#5b8fce', { z: 31 }); q.win(0, 1.3, .98, 1.3, 37, 47); q.win(1, 1.4, .6, 1.0, 37, 47, { box: 1 });
  for (const [a, b, c, d] of [[.9, 1.67, 1.67, 1.67], [1.67, .24, 1.67, 1.67]]) { q.line([a, b, 38], [c, d, 38], '#f1dcb4', 1); for (let i = 0; i < 6; i++) q.post(a + (c - a) * i / 5, b + (d - b) * i / 5, 31, 8, '#f1dcb4', 1); }
  for (const d of [-3, 3]) for (let z = 0; z < 30; z++) { const [X, Y] = q.P(.7, 1.72, z); q.put(X + d, Y, z + 6, '#f1dcb4'); if (z % 5 === 0 && d < 0) for (let k = 0; k < 6; k++) q.put(X + d + k, Y, z + 6, '#d9a873'); }
  shrub(q, 1.6, 1.5, 0, 6); q.stand([['y.w', 'g.g'], { y: '#ffe07a', w: '#ffffff', g: '#3f7a45' }], 1.2, 1.75, 0, 0, null);
});

add('tent', '露營帳篷', 'tent', '小屋', 160, 2, 2, 42, q => {
  q.yard(lawn); const c = '#f2a84a'; q.prism('y', [[.15, 0], [.9, 38], [1.65, 0]], .2, 1.5, s => (u, v) => v > 32 ? '#5b8fce' : u % 11 < 1 ? sh('#e0913c', .2) : (s ? '#dc8f42' : c), (u, v) => { const x = Math.abs(u - 12), k = v / 38 * 12; return x < k * .5 ? (x < k * .1 ? '#33406f' : '#4b5c8f') : x < k * .5 + 1.4 ? '#fff6dd' : '#ffc266'; }, '#fff6dd');
  q.poly([[.9 - .36, 1.5, 0], [.9, 1.5, 34], [.62, 1.62, 14]], [[.9, 1.5, 34], [.9 - .36, 1.5, 0], [.62, 1.62, 14]], '#fff6dd'); q.line([.9, 1.5, 38], [.9, 1.95, 0], '#fff6dd', 1); q.line([1.65, .2, 8], [1.9, .2, 0], '#fff6dd', 1); q.stand([['.r.', 'rrr'], { r: '#e4674f' }], .9, 1.5, 38, 0, null);
  for (let i = 0; i < 7; i++) { const t = i / 7 * 6.283; q.ball(1.55 + Math.cos(t) * .2, 1.65 + Math.sin(t) * .2, 1, 2.4, 2, ['#8595b5', '#aab7d0', '#cdd6e4', '#eef3fa']); } q.stand([['..r..', '.ror.', 'royor', '.oyo.'], { r: '#e4574a', o: '#f5a53c', y: '#fff3c4' }], 1.55, 1.68, 1);
}, null, { glow: 1 });

add('mushhouse', '蘑菇屋', 'mushroom house', '小屋', 680, 2, 2, 76, q => {
  q.yard(lawn); q.rev(.92, .92, 0, 34, z => .56 - Math.sin(z / 34 * 3) * .07, ['#d9c3a4', '#efdfc4', '#fff6e4', '#ffffff']); q.rev(.92, .92, 26, 33, z => .56 + (z - 26) * .055, ['#d9b89c', '#e8cdb4', '#f3dfca', '#fff1e0']);
  const S = [[-.6, 37, 4.6], [-.02, 36, 5.6], [.58, 38, 4.8], [-.36, 47, 4.4], [.3, 48, 5], [-.1, 56, 4]]; q.rev(.92, .92, 32, 60, z => 1.06 * Math.sqrt(Math.max(0, 1 - ((z - 32) / 28.5) ** 2)), (l, a, z) => { const r = Math.sqrt(Math.max(.02, 1 - ((z - 32) / 28.5) ** 2)); for (const [b, h, s] of S) if (Math.hypot((a - b) * 30 * r, (z - h)) < s) return l > .2 ? '#ffffff' : '#e3dfec'; return l > .8 ? '#ff9a88' : l > .36 ? '#e4574a' : l > .1 ? '#c9433f' : '#a8364a'; });
  q.wall(0, 1.46, .68, 1.12, 0, 21, (u, v) => { const q = v < 3.5 ? 3.5 - Math.hypot(u - 3.5, v - 3.5) : Math.min(u, 7 - u); return q < 0 ? null : q < 1.1 ? '#a9794f' : u > 4.6 && v > 11 && v < 13 ? '#ffe07a' : '#7bab54'; }, 5); q.disc(1, 1.43, .9, 18, 5, (r, x, y) => r > 3.6 ? '#a9794f' : Math.abs(x) < .6 || Math.abs(y) < .6 ? '#a9794f' : '#ffe9a3', 5); q.box(1.2, .35, 44, .22, .22, 16, brick('#c98f5e')); q.box(1.17, .32, 60, .28, .28, 2, '#8595b5');
  for (const [x, y, h] of [[.3, 1.65, 7], [1.65, 1.55, 6]]) { q.rev(x, y, 0, h, .07, ['#d9c3a4', '#efdfc4', '#fff6e4', '#ffffff']); q.rev(x, y, h, h * 2, z => .26 * Math.sqrt(Math.max(.02, 1 - ((z - h) / h) ** 2)), ramp('#f2a84a')); }
}, null, { glow: 1 });

add('brickhouse', '紅磚屋', 'brick house', '小屋', 1500, 3, 2, 76, q => {
  q.yard(lawn); q.box(.15, .15, 0, 2.6, 1.25, 38, brick('#c9654f')); q.box(.1, .1, 36, 2.7, 1.35, 4, '#fff6e4'); q.box(.22, .22, 40, 2.46, 1.11, 6, brick('#c9654f'), '#8d99b4'); chimney(q, .35, .35, 42, 20, '#a9503f'); chimney(q, 2.2, .3, 42, 16, '#a9503f');
  for (const a of [.35, 1.95]) { q.win(0, 1.4, a, a + .5, 21, 33, { arch: 1 }); q.win(0, 1.4, a, a + .5, 6, 17, { box: 1 }); } q.win(0, 1.4, 1.2, 1.65, 23, 33, { arch: 1 }); q.win(1, 2.75, .45, 1.1, 21, 33); q.win(1, 2.75, .45, 1.1, 6, 17); q.door(0, 1.4, 1.2, 1.66, 20, '#3f7a65', { win: 1 }); q.box(1.05, 1.4, 20, .76, .28, 2, '#fff6e4'); q.box(1.1, 1.4, 0, .66, .22, 2, '#dbe5f3');
  for (const [x, y] of [[.35, 1.65], [.75, 1.65], [2.1, 1.65], [2.5, 1.65]]) shrub(q, x, y, 0, 6, GREEN, x * 9); potted(q, 1.0, 1.72, 0, '#f08aa8', .7); potted(q, 1.85, 1.72, 0, '#f08aa8', .7);
}, null, { glow: 1 });

add('japanhouse', '日式小屋', 'Japanese house', '小屋', 1800, 3, 3, 78, q => {
  q.yard(dirt('#dfe3ea')); q.box(.2, .2, 0, 2.5, 2.35, 6, plank('#a9794f', 9), (u, v) => u % 5 < 1 ? '#c98f5e' : '#dcae7a'); q.box(.4, .4, 6, 1.95, 1.75, 22, plaster('#fbf5e8', '#8a5d42', 2)); const D = '#7a5240';
  const pap = s => (u, v, H) => v < 1.2 || v > H - 1.2 || u % 9 < 1.2 ? D : v > H - 6 ? '#c98f5e' : (v % 5 < 1 || u % 4.5 < .8) ? '#d9c3a4' : s ? '#f1e6cf' : '#fffaf0'; q.wall(0, 2.15, .75, 1.95, 6, 26, pap(0), .8); q.wall(1, 2.35, .7, 1.8, 6, 26, pap(1), .8); for (const [a, b] of [[.4, 2.15], [2.3, 2.15]]) q.wall(0, b, a, a + .07, 6, 28, D, .9); for (const b of [.4, 2.08]) q.wall(1, 2.35, b, b + .07, 6, 28, D, .9);
  q.hip(.4, .4, 2.35, 2.15, 27, 46, tiles('#5a6791'), { ov: .42, edge: '#8d9cc0', rl: 1.6 }); q.gable('x', .66, .72, 2.1, 1.82, 42, 60, tiles('#5a6791'), plaster('#fbf5e8', '#fbf5e8'), { ov: .12, trim: '#8d9cc0', ridge: '#c5cfe3' });
  for (const [x, y] of [[.7, 2.5], [2.62, .75]]) q.stand([['.k.', 'rrr', 'yrr', 'rrr', '.k.'], { k: '#5b3b40', r: '#e4674f', y: '#ffc9a0' }], x, y, 15); q.box(1.05, 2.55, 0, .55, .3, 3, '#c1cbdd'); shrub(q, 2.65, 2.75, 0, 6, PINK, 4); shrub(q, .3, 2.75, 0, 5); q.ball(2.3, 2.8, 2, 4, 3, ['#8595b5', '#aab7d0', '#cdd6e4', '#eef3fa']);
}, null, { glow: 1 });

add('igloo', '冰屋', 'igloo', '小屋', 420, 2, 2, 40, q => {
  q.yard((u, v, H, X, Y) => hash(X, Y) > .92 ? '#d3e4f5' : '#f4f9ff'); const T = (l, a, z, X, Y) => { const r = z / 6 | 0; return z % 6 === 0 || Math.abs(a * (9 - r) * .6 + (r & 1) * .5 + 20) % 1 < .11 ? '#8fb8e0' : l > .78 ? '#ffffff' : l > .35 ? '#e8f3fd' : l > .08 ? '#c9dff4' : '#abc9e8'; };
  q.rev(.85, .8, 0, 25, z => .78 * Math.pow(Math.max(0, 1 - (z / 25.5) ** 2), .55), T); const A = []; for (let i = 0; i <= 8; i++) { const t = Math.PI * (1 - i / 8); A.push([.85 + Math.cos(t) * .36, Math.sin(t) * 16]); }
  q.prism('y', A, 1.2, 1.8, s => (u, v) => u % 5 < 1 ? '#8fb8e0' : s ? '#c9dff4' : '#e8f3fd', (u, v) => { const r = Math.hypot((u - 5.8) / 5.8, (v - 16) / 16); return r > .68 ? '#ffffff' : r > .6 ? '#8fb8e0' : '#3f5f9a'; }, '#ffffff');
  q.stand([['..kk..', '.kkkk.', '.wkwk.', '.wook.', 'kwwwwk', 'kwwwwk', '.wwww.', '.o..o.'], { k: '#4a78bd', w: '#ffffff', o: '#f5a53c' }], 1.55, 1.55); q.ball(.25, 1.6, 2, 5, 4, ['#abc9e8', '#c9dff4', '#ffffff', '#ffffff']);
});

add('yurt', '蒙古包', 'yurt', '小屋', 560, 2, 2, 52, q => {
  q.yard(lawn); q.rev(.95, .95, 0, 22, .78, (l, a, z) => z > 15 && z < 21 ? ((a * 14 + 30 | 0) % 2 ? (l > .2 ? '#5b8fce' : '#4473b3') : (l > .2 ? '#f2c14a' : '#cb962b')) : z === 6 ? '#c9a77c' : l > .6 ? '#ffffff' : l > .25 ? '#fbf3e4' : l > .03 ? '#e6d8c0' : '#cdbb9f');
  q.rev(.95, .95, 22, 35, z => .88 * Math.pow(1 - (z - 22) / 15, .8), (l, a, z) => Math.abs(a * 5 + 10) % 1 < .1 ? '#e4674f' : l > .75 ? '#ffffff' : l > .45 ? '#f4ead8' : l > .2 ? '#e0d0b4' : '#c7b495'); q.rev(.95, .95, 34, 38, .19, ramp('#e4674f'), '#5b4636'); q.wall(0, 1.72, .72, 1.18, 0, 21, (u, v, H) => u < 1.2 || u > 6.2 || v < 1.4 ? '#f2c14a' : Math.abs(u - 3.7) < .6 ? '#a83a34' : (v % 7 > 2 && v % 7 < 5) ? '#f2c14a' : '#e4574a', 6); q.line([.18, 1.2, 14], [.05, 1.6, 0], '#d9a873', 1);
  barrel(q, 1.7, 1.6, 0, .13, 8, '#5b8fce'); q.stand(LAMB, .4, 1.8);
});

add('aframe', '三角屋', 'A-frame cabin', '小屋', 980, 2, 3, 70, q => {
  q.yard(lawn); q.box(.1, .2, 0, 1.7, 2.5, 5, plank('#a9794f', 9), (u, v) => v % 5 < 1 ? '#c98f5e' : '#dcae7a'); q.prism('y', [[.12, 5], [.95, 66], [1.78, 5]], .2, 2.1, tiles('#4f8f8a'), null, '#fff6e4'); q.prism('y', [[.24, 5], [.95, 59], [1.66, 5]], .3, 1.98, () => () => null, plank('#e6bd86')(0)); q.line([.95, .2, 66], [.95, 2.1, 66], '#fff6e4', 1, 1);
  q.poly([[.62, 1.98, 32], [1.28, 1.98, 32], [.95, 1.98, 54]], [[.62, 1.98, 54], [1.28, 1.98, 54], [.62, 1.98, 32]], (u, v) => Math.abs(u - 5.3) < .7 || v > 20 ? '#ffffff' : u + v < 16 ? '#d8f1fc' : '#a5d6f2', 10.6, 22, .8); q.door(0, 1.98, .72, 1.18, 21, '#e4674f', { z: 5, win: 1 }); q.win(0, 1.98, .4, .62, 10, 19, { nx: 1 }); q.win(0, 1.98, 1.28, 1.5, 10, 19, { nx: 1 });
  q.wall(1, 1.36, .9, 1.4, 28, 40, (u, v) => u < 1.2 || u > 6.8 || v < 1.4 || v > 10.6 ? '#ffffff' : '#86bfe6', 14); q.box(.75, 2.7, 0, .4, .2, 2, '#c98f5e'); potted(q, .3, 2.5, 5, '#f08aa8', .8); potted(q, 1.6, 2.5, 5, '#ffe07a', .8); chimney(q, 1.1, .4, 40, 24, '#8d99b4');
}, null, { glow: 1 });

add('teapot', '茶壺屋', 'teapot house', '小屋', 880, 2, 2, 66, q => {
  q.yard(lawn); const c = ['#5f93cf', '#8cb8ee', '#b5d6f7', '#ffffff'], B = z => .84 * Math.sqrt(Math.max(.1, 1 - ((z - 15) / 20) ** 2)); const [X, Y] = q.P(.92, .92, 0);
  for (let i = 0; i <= 40; i++) { const t = -1.4 + i / 40 * 2.8, x = X + 16 + Math.cos(t) * 10, y = Y - 17 - Math.sin(t) * 10; for (let a = -2; a <= 1; a++) for (let b = -2; b <= 1; b++) q.put(x + a, y + b, 15, a + b < -1 ? '#b5d6f7' : '#6f9fd8'); }
  for (let i = 0; i <= 30; i++) { const t = i / 30, x = X - 15 - t * 13, y = Y - 11 - t * t * 17, w = 5 - t * 2.6; for (let b = -w; b <= w; b++) q.put(x, y + b, 14, b < -w * .3 ? '#ffffff' : b < w * .4 ? '#b5d6f7' : '#8cb8ee'); }
  q.rev(.92, .92, 0, 32, B, (l, a, z) => { if (z > 18 && z < 28) { for (const b of [-.62, 0, .62]) { const d = Math.hypot((a - b) * 24, z - 23); if (d < 1.3) return '#ffe07a'; if (d < 3.6) return '#f08aa8'; } } return z === 29 ? '#5b8fce' : l > .82 ? c[3] : l > .36 ? c[2] : l > .08 ? c[1] : c[0]; });
  q.rev(.92, .92, 32, 34, .52, ramp('#5b8fce')); q.rev(.92, .92, 34, 42, z => .48 * Math.sqrt(Math.max(0, 1 - ((z - 34) / 9) ** 2)), c); q.ball(.92, .92, 46, 4, 4, ramp('#f2c14a')); q.wall(0, 1.56, .72, 1.12, 0, 19, (u, v) => { const q = v < 3.2 ? 3.2 - Math.hypot(u - 3.2, v - 3.2) : Math.min(u, 6.4 - u); return q < 0 ? null : q < 1.1 ? '#ffffff' : u > 4.2 && v > 9 && v < 11 ? '#ffe07a' : '#a9794f'; }, 6); shrub(q, .3, 1.65, 0, 5); q.stand([['y.w', 'g.g'], { y: '#ffe07a', w: '#ffffff', g: '#3f7a45' }], 1.5, 1.7, 0, 0, null);
});

add('pumpkinhouse', '南瓜屋', 'pumpkin house', '小屋', 760, 2, 2, 60, q => {
  q.yard(dirt('#cfae7c')); q.rev(.92, .92, 0, 34, z => .94 * Math.pow(Math.max(.02, 1 - Math.pow(Math.abs(z - 15) / 20, 2.4)), .5), (l, a, z) => { const k = Math.abs(a * 4.5 + 20.5) % 1; return k < .1 || k > .94 ? '#c56a28' : l + (.5 - Math.abs(k - .45)) * .3 > .84 ? '#ffc27a' : l > .3 ? '#f0923f' : l > .05 ? '#dc7c32' : '#b8622c'; });
  q.rev(.92, .92, 32, 36, .16, ramp('#5fa04e')); for (let i = 0; i < 14; i++) { const [X, Y] = q.P(.92, .92, 36); for (let k = -2; k <= 1; k++) q.put(X + k + (i > 7 ? (i - 7) * .8 : 0), Y - i, 80, k < -1 ? '#9ccc62' : k < 1 ? '#5fa04e' : '#3f7a45'); } q.stand([['.ll..ll.', 'lgglgggl', '.lggggl.', '..lggl..'], { l: '#9ccc62', g: '#5fa04e' }], .75, .95, 32);
  q.wall(0, 1.78, .7, 1.14, 0, 20, (u, v) => { const q = v < 3.5 ? 3.5 - Math.hypot(u - 3.5, v - 3.5) : Math.min(u, 7 - u); return q < 0 ? null : q < 1.1 ? '#fff1dc' : u > 4.6 && v > 10 && v < 12 ? '#ffe07a' : '#8a5d42'; }, 5); const pane = (s, x, y) => q.disc(s, x, y, 20, 4.4, (r, a, b) => r > 3.4 || Math.abs(a) < .6 || Math.abs(b) < .6 ? '#8a5d42' : '#ffe9a3', 7); pane(0, .4, 1.62); pane(1, 1.72, .72);
  for (const [x, y, r] of [[1.68, 1.6, 5], [.25, 1.72, 4]]) { q.ball(x, y, r * .8, r, r * .8, (l, a) => Math.abs(a * 2.4 + 5.5) % 1 < .2 ? '#c56a28' : l > .6 ? '#ffb866' : '#ea8a35'); const [X, Y] = q.P(x, y, r * 1.7); q.put(X, Y, 20, '#3f7a45'); q.put(X, Y - 1, 20, '#5fa04e'); }
}, null, { glow: 1 });

add('camper', '露營車', 'camper van', '小屋', 1350, 3, 2, 48, q => {
  q.yard(lawn); const P = [[.4, 5], [.36, 24], [.44, 33], [.6, 37], [1.2, 37], [1.36, 33], [1.44, 24], [1.4, 5]]; q.prism('x', P, .2, 2.7, (i, s) => (u, v, H) => i > 4 ? (i === 6 ? (v < 2 ? '#ffffff' : v > 12 ? '#5fb0b8' : '#7ccac9') : '#ffffff') : i === 5 ? '#f4f6fb' : i > 1 ? '#ffffff' : '#dbe5f3', (u, v) => v < 13 ? '#e4eaf5' : v < 15 ? '#ffffff' : '#4fa3ab');
  q.wall(1, 2.7, .52, 1.28, 21, 33, (u, v) => u < 1 || u > 11 || v < 1 || v > 11 ? '#ffffff' : u + v < 11 ? '#c6e6fb' : '#86bfe6', 1); for (const b of [.56, 1.24]) q.disc(1, 2.7, b, 12, 3, r => r > 2 ? '#ffffff' : '#ffe9a3', 1.4); q.wall(1, 2.72, .4, 1.4, 5, 8, '#c5cfe3', 1.4); q.wall(1, 2.7, .75, 1.05, 11, 13, '#ffffff', 1);
  for (const a of [.35, 2.05]) q.win(0, 1.44, a, a + .5, 22, 32, { nx: 1 }); q.door(0, 1.44, 1.12, 1.52, 24, '#7ccac9', { z: 6, win: 1 }); for (const a of [.7, 2.2]) { q.disc(0, a, 1.44, 5, 6, r => r > 3 ? '#33406f' : r > 1.6 ? '#dbe5f3' : '#8595b5', 2); }
  q.awning(0, 1.44, .3, 1.75, 34, .42, 5, '#ffffff', '#f28f6a'); q.post(.35, 1.84, 0, 26, '#c5cfe3', 1); q.post(1.7, 1.84, 0, 26, '#c5cfe3', 1); q.box(.8, .6, 37, .9, .5, 5, '#c98f5e', '#f2c14a'); q.box(.85, .65, 42, .4, .4, 3, '#e4674f'); q.stand([['nnnnnn', '.n..n.', 'n....n'], { n: '#d9a873' }], 2.2, 1.75); q.stand([['b....', 'b....', 'bbbb.', '.n.n.'], { b: '#5b8fce', n: '#a9794f' }], 2.65, 1.72);
});

add('hillhouse', '山丘屋', 'hill house', '小屋', 1650, 3, 3, 64, q => {
  q.yard(lawn); const S = z => 1.3 * Math.pow(Math.max(0, 1 - (z / 41) ** 2), .55); q.rev(1.35, 1.3, 0, 40, S, (l, a, z, X, Y) => { const r = hash(X, Y); return r > .982 ? '#ffffff' : r > .966 ? '#ffe07a' : r > .952 ? '#f08aa8' : l + (r - .5) * .16 > .8 ? '#b5dc80' : l > .36 ? '#84be62' : l > .08 ? '#5fa04e' : '#458a55'; });
  q.prism('y', [[.5, 0], [.5, 18], [.7, 27], [1.05, 33], [1.4, 35], [1.75, 33], [2.1, 27], [2.3, 18], [2.3, 0]], 1.6, 2.62, () => () => '#84be62', plaster('#fdf1dc', '#b9c3d4', 5)(0), '#b98a5e'); q.disc(0, 1.4, 2.62, 15, 14, (r, x, y) => y > 14 ? null : r > 12.4 ? '#a9794f' : r > 11.4 ? '#fff1dc' : Math.hypot(x - 7, y) < 1.6 ? '#ffe07a' : Math.abs(x) % 4 < .8 ? '#3f7a65' : '#4f9a78', 1.5);
  q.box(1.6, .7, 30, .28, .28, 20, brick('#c98f5e')); q.box(1.56, .66, 50, .36, .36, 2, '#8595b5'); for (const [x, y] of [[1.4, 2.82]]) q.top(x - .3, y - .08, x + .3, y + .1, .5, '#dbe5f3'); q.rail(2.45, 2.88, 2.88, 2.88, '#f1dcb4', 8, 1); q.rail(2.88, 1.9, 2.88, 2.88, '#f1dcb4', 8, 2); potted(q, .75, 2.74, 0, '#ffe07a', .7); potted(q, 2.12, 2.74, 0, '#f08aa8', .7);
}, null, { glow: 1 });

add('logcabin', '原木屋', 'log cabin', '小屋', 1050, 3, 2, 62, q => {
  q.yard(lawn); q.box(.2, .15, 0, 2.4, 1.05, 4, stone('#b9c3d4')); q.box(.2, .15, 4, 2.4, 1.05, 24, logs('#b9793f')); for (const z of [7, 13, 19, 25]) { q.disc(0, .2, 1.24, z, 2.8, r => r > 1.8 ? '#8a5530' : '#f1dcb4', 1); q.disc(1, 2.64, .2, z, 2.8, r => r > 1.8 ? '#7a4a2c' : '#e0c79a', 1); q.disc(0, 2.6, 1.24, z, 2.8, r => r > 1.8 ? '#8a5530' : '#f1dcb4', 1); }
  const snow = s => (u, v, H) => v < H * .5 + Math.sin(u * .5) * 2 + hash(u / 3 | 0, 1) * 2 ? (hash(u | 0, v | 0) > .9 ? '#dbe8f6' : '#ffffff') : tiles('#7a5240')(s)(u, v); q.gable('x', .2, .15, 2.6, 1.2, 28, 50, snow, logs('#b9793f'), { ov: .2, trim: '#f1dcb4', ridge: '#ffffff' }); chimney(q, .5, .3, 40, 20, '#8d99b4'); q.box(.46, .26, 62, .38, .38, 2, '#ffffff');
  q.door(0, 1.2, 1.2, 1.62, 21, '#5f8a4e', { f: '#f1dcb4', z: 3 }); q.win(0, 1.2, .5, .95, 10, 21, { lit: 1, f: '#f1dcb4', box: 1 }); q.win(0, 1.2, 1.9, 2.35, 10, 21, { lit: 1, f: '#f1dcb4', box: 1 }); q.win(1, 2.6, .45, .9, 11, 21, { lit: 1, f: '#f1dcb4' }); q.box(1.1, 1.2, 0, .6, .35, 3, plank('#d9a873')); for (let i = 0; i < 5; i++) q.disc(1, 2.8, .4 + i % 3 * .22 + (i > 2 ? .1 : 0), i > 2 ? 7 : 3, 2.6, r => r > 1.7 ? '#8a5d42' : '#f1dcb4', 1); shrub(q, .35, 1.6, 0, 6, TEAL, 5); shrub(q, 2.3, 1.65, 0, 6, TEAL, 8);
}, null, { glow: 1 });

add('strawhut', '茅草屋', 'straw hut', '小屋', 280, 2, 2, 64, q => {
  q.yard(dirt('#ecdcae')); for (const [a, b] of [[.25, .95], [.95, .25], [1.65, .95], [.95, 1.65], [.45, 1.45], [1.45, 1.45], [1.45, .45]]) q.post(a, b, 0, 14, '#8a5d42', 2); q.rev(.95, .95, 8, 10, .8, ['#a9794f', '#c98f5e', '#d9a873', '#e6bd86'], (nx, ny, z, X, Y) => (X + Y * 2) % 7 < 1 ? '#c98f5e' : '#e0b480');
  q.rev(.95, .95, 10, 30, .62, (l, a, z) => Math.abs(a * 8 + 20) % 1 < .22 ? '#a9794f' : z % 8 === 0 ? '#b98a5e' : l > .3 ? '#ecc98c' : '#cf9f68'); q.rev(.95, .95, 26, 62, z => .98 * (63 - z) / 36, (l, a, z) => { const n = hash(a * 24 | 0, z / 4 | 0); return z < 29 ? (Math.abs(a * 22 + 40) % 1 < .4 ? null : '#c79a48') : z % 9 === 0 ? '#b98a3e' : n > .72 ? '#f8e29c' : n < .2 ? '#cf9f50' : l > .3 ? '#ecca78' : '#d3a75c'; }); q.rev(.95, .95, 58, 62, .1, ramp('#b98a4a'));
  q.wall(0, 1.57, .74, 1.16, 10, 27, (u, v) => u < 1.2 || u > 5.6 || v < 1.2 ? '#a9794f' : '#5b4038', 5); q.disc(1, 1.55, .85, 20, 3.4, r => r > 2.2 ? '#a9794f' : '#5b4038', 5); for (let i = 0; i < 4; i++) q.box(.72, 1.62 + i * .06, 6 - i * 2, .44, .08, 2, '#c98f5e'); q.stand([['.lll.lll.', 'l..lgl..l', '..lngl...', '.l.n..l..', '...nn....', '...nn....', '...nn....', '....nn...'], { l: '#6fb35a', g: '#3f7a45', n: '#a9794f' }], 1.7, 1.5);
});

add('beachhut', '海灘小屋', 'beach hut', '小屋', 340, 2, 1, 56, q => {
  q.yard(dirt('#f0dfb4')); const B = (x, c, r) => { q.box(x, .12, 4, .78, .62, 26, stripe('#ffffff', c, 2.6)); q.gable('y', x, .12, x + .78, .74, 30, 44, tiles(r), stripe('#ffffff', c, 2.6), { ov: .07 }); q.door(0, .74, x + .2, x + .58, 20, c, { z: 4 }); q.box(x, .74, 0, .78, .18, 4, '#dcae7a'); }; q.box(.08, .12, 0, 1.76, .6, 4, '#c98f5e'); B(.08, '#f28f8f', '#e4674f'); B(1.04, '#6fb4e6', '#4a7ac6'); q.stand([['.w.', 'wbw', 'www', 'wbw', 'www', '.w.'], { w: '#ffe07a', b: '#e4674f' }], .95, .92);
});

add('castle', '小城堡', 'little castle', '小屋', 2800, 3, 3, 104, q => {
  q.yard(lawn); const W = stone('#d9e0ec'), cr = (x0, y0, x1, y1, z) => { const n = Math.round(Math.max(x1 - x0, y1 - y0) * 4); for (let i = 0; i < n; i += 2) x1 - x0 > y1 - y0 ? q.box(x0 + i / 4, y0, z, .25, .12, 5, '#e4eaf5') : q.box(x0, y0 + i / 4, z, .12, .25, 5, '#e4eaf5'); };
  q.box(.8, .8, 0, 1.2, 1.2, 48, W); cr(.8, 1.88, 2.05, 2, 48); cr(1.88, .8, 2, 2, 48); cr(.8, .8, 2, .92, 48); cr(.8, .8, .92, 2, 48); q.win(0, 2, 1.1, 1.4, 34, 45, { arch: 1 }); q.win(1, 2, 1.1, 1.4, 34, 45, { arch: 1 }); q.line([1.4, 1.4, 48], [1.4, 1.4, 66], '#a9794f', 1); q.stand([['ppppp.', 'pwpppp', 'ppppp.'], { p: '#f08aa8', w: '#ffffff' }], 1.6, 1.42, 60);
  q.box(.4, .4, 0, 2, 2, 28, W); cr(.4, 2.28, 2.4, 2.4, 28); cr(2.28, .4, 2.4, 2.4, 28); const T = (x, y, h, c) => { q.rev(x, y, 0, h, .31, (l, a, z) => z % 7 === 0 ? '#aebcd4' : l > .55 ? '#ffffff' : l > .25 ? '#e4eaf5' : l > .03 ? '#c5cfe3' : '#a3b1cc'); q.rev(x, y, h, h + 3, .37, ramp('#cdd6e4')); q.rev(x, y, h + 3, h + 25, z => .44 * (h + 26 - z) / 23, ramp(c)); q.stand([['rrr', 'rr.', 'n..'], { r: '#f2c14a', n: '#a9794f' }], x + .04, y, h + 25); }; T(.42, .42, 34, '#5b8fce'); T(2.38, .42, 34, '#5b8fce'); T(.42, 2.38, 34, '#5b8fce'); T(2.38, 2.38, 30, '#5b8fce');
  q.wall(0, 2.4, 1.05, 1.75, 0, 23, (u, v) => { const q = v < 5.6 ? 5.6 - Math.hypot(u - 5.6, v - 5.6) : Math.min(u, 11.2 - u); return q < 0 ? null : q < 1.4 ? '#8595b5' : Math.abs(u - 5.6) < .6 ? '#6b4634' : u % 3 < 1 ? '#8a5d42' : '#a9794f'; }, 1.4); q.win(1, 2.4, 1.15, 1.6, 10, 21, { arch: 1 }); q.top(1.1, 2.4, 1.7, 2.95, .5, stone('#dfe8f3')(0)); shrub(q, .9, 2.7, 0, 5); shrub(q, 1.9, 2.7, 0, 5);
}, null, { glow: 1 });

add('boathouse', '船屋', 'boat house', '小屋', 1100, 3, 2, 58, q => {
  q.yard(water()); for (let x = 0; x < 28; x++) { const [X, Y] = q.P(.1 + x / 10, 1.62 + hash(x, 1) * .1, 0); q.put(X, Y, 3, '#ffffff'); }
  const H = [[.1, .85, .85], [.35, .5, 1.2], [.8, .3, 1.4], [1.8, .28, 1.42], [2.4, .45, 1.25], [2.85, .84, .86]], E = (k, y) => H.map(h => [h[0] + (h[0] > 2 ? -k : h[0] < .3 ? k : 0) * 1, y > 0 ? h[2] - k * .6 : h[1] + k * .6]);
  for (let z = 0; z <= 13; z++) { const k = (13 - z) * .016, a = E(k, -1), b = E(k, 1).reverse(), P = [...a, ...b].map(([x, y]) => [x, y, z]); q.poly(P, [[0, 0, z], [1, 0, z], [0, 1, z]], (u, v, h, X, Y) => z === 13 ? (v * 6 % 1 < .15 ? '#c98f5e' : '#e6bd86') : z > 10 ? '#ffffff' : z < 3 ? '#c9584a' : z === 7 ? '#8cb8ee' : u + v > 3 ? '#4a7ac6' : '#5b8fce'); }
  q.box(.65, .5, 13, 1.5, .72, 19, plank('#fdf1dc')); q.prism('x', [[.4, 32], [.6, 38], [.86, 40], [1.12, 38], [1.32, 32]], .55, 2.25, (i, s) => tiles('#e07a5a')(0), plank('#fdf1dc')(1), '#ffffff'); q.win(0, 1.22, .8, 1.15, 19, 28, { box: 1 }); q.door(0, 1.22, 1.3, 1.62, 17, '#5b8fce', { z: 13 }); q.win(0, 1.22, 1.75, 2.05, 19, 28, { nx: 1 }); q.disc(1, 2.15, .86, 24, 4.4, r => r > 3 ? '#ffffff' : '#86bfe6'); q.rev(.95, .7, 38, 48, .09, ramp('#6a83ad')); q.disc(0, 2.45, 1.26, 10, 4, (r, x, y) => r < 1.8 ? null : (Math.atan2(y, x) / 1.571 + 8.5) % 1 < .4 ? '#e4674f' : '#ffffff', 4); q.line([2.6, .85, 13], [2.6, .85, 34], '#a9794f', 1); q.stand([['bbbb', 'bbb.', 'b...'], { b: '#f2c14a' }], 2.68, .88, 29);
}, null, { glow: 1 });

add('courtyard', '三合院', 'courtyard house', '小屋', 3000, 4, 3, 58, q => {
  q.yard(brick('#dfa083')(0)); const R = tiles('#c9584a'), W = brick('#d07a62'), wh = plaster('#fdf3e2', '#c06a54', 7), o = { ov: .13, trim: '#e8a68c', ridge: '#f3d3c0' };
  q.box(.2, .15, 0, 3.5, .95, 27, wh); q.gable('x', .2, .15, 3.7, 1.1, 27, 44, R, W, o); for (const x of [.2, 2.9]) { q.box(x, 1.1, 0, .8, 1.5, 15, wh); q.gable('y', x, 1.1, x + .8, 2.6, 15, 26, R, W, o); q.wall(0, 2.6, x, x + .8, 0, 15, W(0), .5); q.win(0, 2.6, x + .2, x + .6, 5, 13, { f: '#7fb8a4', nx: 3 }); q.disc(0, x + .4, 2.6, 19, 2.2, '#fdf3e2'); }
  q.door(0, 1.1, 1.72, 2.2, 21, '#c9433f', { f: '#8a5d42' }); q.on(0, 1.1, 1.96, 25, [['yyyyyyyyy', 'yrryrryry', 'yyyyyyyyy'], { y: '#8a3a34', r: '#ffe07a' }]); q.win(0, 1.1, 1.28, 1.6, 8, 18, { f: '#7fb8a4', nx: 2 }); q.win(0, 1.1, 2.32, 2.64, 8, 18, { f: '#7fb8a4', nx: 2 }); q.win(1, 3.7, .4, .85, 8, 17, { f: '#7fb8a4' }); q.win(1, 3.7, 1.7, 2.2, 5, 12, { f: '#7fb8a4' });
  q.top(1.45, 1.7, 2.45, 2.5, .5, (u, v, H, X, Y) => hash(X, Y) > .5 ? '#f3d98a' : '#e6bf62'); q.stand(HEN2, 1.95, 2.55); q.stand(CHICK, 2.3, 2.75); potted(q, 1.4, 1.35, 0, '#f08aa8', .8); potted(q, 2.6, 1.35, 0, '#f08aa8', .8);
}, null, { glow: 1 });

add('doghouse', '狗屋', 'dog house', '小屋', 80, 1, 1, 34, q => {
  q.yard(lawn); q.box(.12, .1, 0, .64, .6, 15, plank('#f3d2a0', 4)); q.gable('y', .12, .1, .76, .7, 15, 28, tiles('#e4674f'), plank('#f3d2a0', 4), { ov: .1 }); q.wall(0, .7, .24, .64, 0, 13, (u, v) => v < 3.2 && Math.hypot(u - 3.2, v - 3.2) > 3.2 ? null : '#5b4038', .8); q.on(0, .7, .44, 21, [['w..w', 'wwww', 'w..w'], { w: '#ffffff' }]); q.stand(DOG, .9, .62); q.rev(.2, .88, 0, 2, .09, ramp('#5b8fce'), '#c98f5e');
});

// ── 店家 ─────────────────────────────────────────────
const FL = ['#f08aa8', '#ffe07a', '#8cb8ee', '#ffffff', '#e4674f', '#b9a4e0'];
const bucket = (q, x, y, c, i = 0) => { q.rev(x, y, 0, 6, z => .11 + z * .005, ramp('#9fb0c9')); q.ball(x, y, 10, 5, 4, (l, a, b, X, Y) => hash(X + i, Y) > .45 ? (l > .5 ? li(c, .3) : c) : hash(X, Y + i) > .5 ? '#5fa04e' : '#3f7a45'); };
add('flowershop', '花店', 'flower shop', '店家', 900, 2, 2, 56, q => {
  q.yard(stone('#eee3d6')(0)); q.box(.15, .15, 0, 1.5, 1.05, 34, plaster('#fbd9df', '#ffffff', 4)); q.box(.1, .1, 34, 1.6, 1.15, 3, '#ffffff'); q.top(.2, .2, 1.6, 1.15, 37.5, dirt('#84be62')); for (let i = 0; i < 9; i++) q.ball(.3 + (i % 3) * .55, .3 + (i / 3 | 0) * .38, 41, 5, 4, (l, a, b, X, Y) => hash(X, Y) > .72 ? FL[(X + Y) % 4] : l > .5 ? '#9ccc6a' : l > 0 ? '#67aa5a' : '#458a55');
  q.win(0, 1.2, .3, .98, 7, 20, { nx: 2 }); q.door(0, 1.2, 1.12, 1.52, 21, '#6aa67c', { win: 1 }); q.awning(0, 1.2, .2, 1.6, 27, .32, 6, '#ffffff', '#f08aa8'); q.win(1, 1.65, .4, .95, 9, 22, { box: 1 }); q.stand([['..p.p..', '.ppppp.', 'ppyyypp', '.pyyyp.', 'ppyyypp', '.ppppp.', '..p.p..'], { p: '#f06a90', y: '#ffe07a' }], .95, 1.2, 40);
  [[.25, 1.4], [.6, 1.42], [.95, 1.45], [.2, 1.75], [.6, 1.8], [1.0, 1.8], [1.75, 1.35], [1.75, 1.0]].forEach(([x, y], i) => bucket(q, x, y, FL[i % 6], i * 7));
}, null, { glow: 1 });

add('cafe', '咖啡店', 'cafe', '店家', 1600, 3, 2, 66, q => {
  q.yard(stone('#ece2d2')(0)); q.box(.15, .15, 0, 2, 1.1, 32, plaster('#fff6e4', '#8a5d42', 9)); q.box(.1, .1, 32, 2.1, 1.2, 4, '#8a5d42', '#c9b9a4'); q.win(0, 1.25, .28, .98, 10, 23, { lit: 1, nx: 3, f: '#8a5d42' }); q.door(0, 1.25, 1.15, 1.58, 22, '#4f9a88', { win: 1 }); q.win(0, 1.25, 1.7, 2.05, 10, 23, { lit: 1, nx: 1, f: '#8a5d42' }); q.awning(0, 1.25, .2, 2.12, 29, .3, 5, '#fff6e4', '#4f9a88'); q.win(1, 2.15, .4, .95, 10, 23, { lit: 1, f: '#8a5d42' });
  q.rev(1.15, .7, 37, 39, .4, ramp('#e3ebf6')); q.rev(1.15, .7, 39, 54, z => .27 + (z - 39) * .006, ['#b9c6da', '#dbe5f3', '#ffffff', '#ffffff'], (nx, ny) => nx * nx + ny * ny > .7 ? '#ffffff' : '#8a5538'); const [X, Y] = q.P(1.15, .7, 47); for (let i = -14; i <= 14; i++) { const t = i / 14 * 1.5; for (const r of [4.6, 5.6]) q.put(X + 8 + Math.cos(t) * r, Y + Math.sin(t) * r, 46, '#ffffff'); } for (const d of [-3, 2]) for (let i = 0; i < 6; i++) q.put(X + d + [0, 1, 1, 0, -1, -1][i], Y - 11 - i, 70, '#ffffff');
  const um = (x, y, c) => { q.rev(x, y, 0, 8, z => z > 6 ? .24 : .05, ramp('#ffffff')); q.post(x, y, 8, 16, '#a9794f', 1); q.rev(x, y, 22, 31, z => .46 * (32 - z) / 10, (l, a) => (a * 4 + 8 | 0) % 2 ? (l > .4 ? '#ffffff' : '#dbe5f3') : l > .4 ? c : sh(c, .2)); q.box(x - .42, y + .1, 0, .16, .16, 5, '#c98f5e'); q.box(x + .2, y + .22, 0, .16, .16, 5, '#c98f5e'); }; um(2.55, 1.15, '#4f9a88'); um(.6, 1.72, '#e4674f'); q.stand([['nnnnn', 'nkwkn', 'nwkkn', 'nnnnn', 'n...n'], { n: '#a9794f', k: '#33406f', w: '#ffffff' }], 1.7, 1.75);
}, mk('咖啡', 'coffee', 70, 135, 5400, ['..w..w....', '...w..w...', '..w..w....', 'aaaaaaaa..', 'abbbbbbaaa', 'aaaaaaaa.a', 'aaaaaaag.a', '.aaaaagaa.', '..aaagg...', 'cccccccccc'], { w: '#c9d5ee', a: '#ffffff', b: '#8a5538', g: '#cfd8ea', c: '#5b8fce' }), { glow: 1 });

add('bookshop', '書店', 'bookshop', '店家', 1100, 2, 2, 66, q => {
  q.yard(stone('#dfe6f1')(0)); const B = (z, x, y, w, d, h, c) => { q.box(x, y, z, w, d, h, flat(c), li(c, .12)); q.wall(1, x + w, y + .06, y + d - .06, z + 2, z + h - 2, (u, v) => v % 2 < 1 ? '#fff6e4' : '#e3d6bd', .8); for (const a of [.12, w - .2]) q.wall(0, y + d, x + a, x + a + .1, z, z + h, li(c, .45), .8); }; q.box(.2, .15, 0, 1.4, 1.15, 26, plaster('#fdf1dc', '#8fa6c9', 5));
  q.win(0, 1.3, .32, .85, 7, 20, { lit: 1 }); q.door(0, 1.3, 1.02, 1.45, 21, '#4a7ac6', { win: 1 }); q.win(1, 1.6, .4, 1, 7, 20, { nx: 3 }); B(26, .1, .08, 1.65, 1.35, 11, '#5b8fce'); B(37, .28, .12, 1.4, 1.2, 10, '#e4674f'); B(47, .16, .2, 1.4, 1.05, 9, '#f2c14a');
  q.box(.2, 1.45, 0, .62, .28, 9, plank('#c98f5e')); for (let i = 0; i < 6; i++) q.box(.23 + i * .095, 1.48, 9, .08, .2, 5 + (i * 5) % 3, ['#e4674f', '#f2c14a', '#5b8fce', '#7bab54', '#f3a9ba', '#ffffff'][i]); q.stand([['w.....w', 'wwwkwww', 'wbwkwbw', 'wwwkwww', '.wwkww.'], { w: '#ffffff', b: '#8cb8ee', k: '#5b8fce' }], 1.6, 1.6);
}, null, { glow: 1 });

add('icecream', '冰淇淋車', 'ice cream cart', '店家', 380, 2, 1, 52, q => {
  q.yard(stone('#eef3fa')(0)); q.box(.3, .2, 6, 1.15, .55, 13, stripe('#ffffff', '#f7b4c6', 3), '#ffffff'); q.top(.38, .28, 1.37, .66, 19.5, '#c6e6fb'); for (let i = 0; i < 4; i++) q.ball(.5 + i * .24, .47, 20, 3, 2.4, ramp(['#f7b4c6', '#fff3c4', '#a9dcc4', '#b07a5a'][i])); for (const a of [.55, 1.2]) q.disc(0, a, .78, 5, 5, (r, x, y) => r > 3.8 ? '#4a7ac6' : r < 1.3 ? '#ffe07a' : Math.abs(x) < .6 || Math.abs(y) < .6 ? '#8cb8ee' : '#ffffff', 1);
  q.line([1.45, .45, 16], [1.8, .45, 18], '#a9794f', 2); for (const [a, b] of [[.34, .72], [1.4, .72]]) q.post(a, b, 19, 18, '#ffffff', 1); q.hip(.3, .2, 1.45, .75, 36, 44, stripe('#ffffff', '#f08aa8', 4), { ov: .14, edge: '#ffffff' }); q.stand([['..pp..', '.pppP.', '.ppPP.', 'wwwwww', 'wwwwwW', '.nyny.', '.ynyn.', '..ny..', '..yn..', '..n...'], { p: '#f7a4ba', P: '#ffd3dc', w: '#fff6dd', W: '#e6d6b4', n: '#d9a04c', y: '#f3c980' }], .7, .3, 42);
}, null, { glow: 1 });

const stall = (q, W, z, a, b, back) => { q.post(.12, .86, 0, z - 4, '#a9794f', 2); q.post(W - .12, .86, 0, z - 4, '#a9794f', 2); q.post(W - .12, .12, 0, z, '#a9794f', 2); q.wall(0, .12, .1, W - .1, 0, z, back || board('#d9a873')(0)); q.poly([[.02, .02, z + 8], [W - .02, .02, z + 8], [W - .02, 1.08, z - 2], [.02, 1.08, z - 2]], [[.02, .02, z + 8], [W - .02, .02, z + 8], [.02, 1.08, z - 2]], stripe(a, b, 4)(0), W * 16, 20); q.wall(0, 1.08, .02, W - .02, z - 6, z - 2, (u, v) => v > 2.6 && u % 4 < .9 ? null : stripe(sh(a, .08), sh(b, .08), 4)(0)(u), .5); q.wall(1, W - .02, .02, 1.08, z - 3, z + 8, (u, v) => v > u * .6 + 1 && v < u * .6 + 4 ? sh(b, .2) : null); };
add('fruitstand', '水果攤', 'fruit stand', '店家', 260, 2, 1, 44, q => {
  q.yard(dirt('#e6d6b4')); stall(q, 2, 30, '#ffffff', '#7bb85c'); const c = [['#e4574a', '#f0857a'], ['#f5a53c', '#ffc56a'], ['#8f6bc9', '#a98ade'], ['#b5d65c', '#9cc84a'], ['#ffd84a', '#ffe88a']]; q.box(.18, .3, 0, 1.6, .5, 8, plank('#c98f5e')); for (let i = 0; i < 4; i++) crate(q, .2 + i * .4, .32, 8, .37, .44, 3, c[i]); q.ball(1.72, .92, 4, 5, 4.4, (l, a, b, X) => Math.abs(a * 3 + 9) % 1 < .3 ? '#2f6b52' : l > .5 ? '#7bb85c' : '#5fa04e'); crate(q, .25, .84, 0, .4, .14, 4, c[4]); crate(q, .85, .84, 0, .4, .14, 4, c[0]);
}, null);

add('fishstall', '魚攤', 'fish stall', '店家', 300, 2, 1, 46, q => {
  q.yard(stone('#cfe0ee')(0)); stall(q, 2, 30, '#ffffff', '#5b8fce', plank('#a9d0ea')(0)); q.box(.18, .3, 0, 1.6, .55, 9, plank('#6fa3d4'), (u, v, H, X, Y) => hash(X, Y) > .8 ? '#ffffff' : '#dff0fa'); const F = (c, w) => [['.ccc..c', 'ckccccc', '.www..c'], { c, w, k: K }]; [[.42, .55, '#e07a80', '#fde0dc'], [.85, .55, '#5f8fb8', '#e8eef7'], [1.28, .55, '#f0a04a', '#fff1dc'], [1.62, .6, '#5d9a86', '#e8f3ea']].forEach(([x, y, c, w]) => q.stand(F(c, w), x, y, 9)); q.stand([['b...bb...', 'bb.bbbbb.', 'bbbbbbwbb', 'bb.bbbbb.', 'b...bb...'], { b: '#5b8fce', w: '#ffffff' }], 1.0, .3, 38); q.box(.2, .88, 0, .35, .1, 5, '#8fb4d9', '#ffffff');
}, null);

add('teashop', '手搖飲店', 'bubble tea shop', '店家', 1000, 2, 2, 76, q => {
  q.yard(stone('#e9e2f0')(0)); q.box(.15, .15, 0, 1.5, 1.1, 33, plaster('#fff6e4', '#c98f5e', 9)); q.box(.1, .1, 33, 1.6, 1.2, 4, '#e8915a', '#fbe3c4'); q.wall(0, 1.25, .28, 1.1, 11, 24, (u, v) => v < 1.2 || u < 1.2 || u > 12 ? '#ffffff' : v > 7 && (u % 3 < 1.8) ? ['#c98f5e', '#f7b4c6', '#a9d18c', '#f2c14a'][u / 3 | 0] : '#fff0c4', .8); q.box(.24, 1.25, 8, .92, .2, 3, '#ffffff'); q.door(0, 1.25, 1.24, 1.58, 21, '#e8915a', { win: 1 }); q.awning(0, 1.25, .2, 1.62, 30, .3, 5, '#ffffff', '#f2b35e'); q.win(1, 1.65, .4, .95, 11, 23);
  q.rev(.85, .7, 37, 58, z => .26 + (z - 37) * .006, (l, a, z, X, Y) => z < 45 && (X * 3 + Y * 5) % 7 < 2 ? '#5b3b40' : z > 54 ? (l > .5 ? '#ffffff' : '#e3ebf6') : l > .7 ? '#f8dfbd' : l > .25 ? '#e3b684' : '#c99866'); q.rev(.85, .7, 58, 63, z => .4 - (z - 58) * .035, ramp('#dff0fa')); q.line([.85, .7, 62], [.98, .6, 76], '#e4674f', 2, 3); q.stand([['nnnn', 'nwwn', 'nwwn', 'nnnn', 'n..n'], { n: '#a9794f', w: '#ffffff' }], 1.65, 1.6); q.box(.35, 1.6, 0, .25, .25, 6, '#e8915a'); q.box(.85, 1.65, 0, .25, .25, 6, '#e8915a');
}, mk('珍珠奶茶', 'bubble tea', 45, 83, 2100, ['.....r..', '....r...', '..wwww..', '.wwwwww.', 'aaaaaaaa', '.bBbbbd.', '.bBbbbd.', '.bBbbbd.', '.bbkbkd.', '..kbkb..', '..bkbk..'], { r: '#e4674f', w: '#dff0fa', a: '#ffffff', b: '#dcae7a', B: '#f8dfbd', d: '#c08f5e', k: '#5b3b40' }), { glow: 1 });

add('candyhouse', '糖果屋', 'candy shop', '店家', 1250, 2, 2, 62, q => {
  q.yard((u, v, H, X, Y) => hash(X, Y) > .94 ? FL[(X + Y) % 5] : '#fdeef2'); const W = s => (u, v, H) => v > H - 3 ? '#ffffff' : hash(u / 2 | 0, v / 2 | 0) > .93 ? '#ffffff' : s ? '#bd7a4c' : '#d9955f'; q.box(.2, .2, 0, 1.4, 1.15, 26, W); const R = s => (u, v) => { const r = v / 6 | 0, q = u + (r & 1) * 3; return v % 6 < 1.2 ? '#ffffff' : FL[((q / 6 | 0) * 2 + r * 3) % 6]; }; q.gable('y', .2, .2, 1.6, 1.35, 26, 46, s => (u, v) => { const c = R(s)(u, v); return s ? sh(c, .06) : c; }, W, { ov: .17, trim: '#ffffff' });
  for (const [s, at, a] of [[0, 1.35, .22], [0, 1.35, 1.54], [1, 1.6, .25]]) q.wall(s, at, a - .06, a + .08, 0, 25, (u, v) => (u + v) % 5 < 2.5 ? '#e4574a' : '#ffffff', 1.2); q.door(0, 1.35, .72, 1.08, 20, '#8a4f3a', { arch: 1 }); q.disc(0, .48, 1.35, 15, 3, r => r > 1.8 ? '#ffffff' : '#ffe9a3', 1); q.disc(0, 1.3, 1.35, 15, 3, r => r > 1.8 ? '#ffffff' : '#ffe9a3', 1); q.win(1, 1.6, .55, 1.0, 9, 20, { lit: 1 }); q.disc(0, .9, 1.35, 33, 4.4, (r, x, y) => r > 3.4 ? '#ffffff' : (Math.atan2(y, x) / 6.283 * 6 + r * .25 + 12) % 1 < .5 ? '#f06a90' : '#ffffff', 1);
  const L = (x, y, h, c) => { q.post(x, y, 0, h, '#ffffff', 2); q.stand([['.ccc.', 'cwwwc', 'cwccw', 'cwwcc', '.ccc.'], { c, w: '#ffffff' }], x, y, h - 1); }; L(.25, 1.7, 13, '#5b8fce'); L(1.72, 1.65, 16, '#e4574a'); L(1.8, .5, 14, '#7bab54'); for (const [x, y, c] of [[.6, 1.75, '#f08aa8'], [1.35, 1.75, '#f2c14a'], [1.0, 1.82, '#8f79c9']]) q.ball(x, y, 2, 4, 3.4, ramp(c));
}, null, { glow: 1 });

add('postoffice', '郵局', 'post office', '店家', 850, 2, 2, 54, q => {
  q.yard(stone('#dfe8e0')(0)); q.box(.15, .15, 0, 1.55, 1.15, 31, plaster('#f1f7ee', '#5f9a72', 6)); q.box(.08, .08, 31, 1.69, 1.29, 4, '#4f9a6a', '#a9c9b0'); q.box(.35, .3, 35, .7, .6, 8, plaster('#f1f7ee', '#5f9a72', 2)); q.wall(0, 1.3, .2, 1.65, 23, 29, '#4f9a6a', .8); q.wall(0, 1.3, .45, 1.4, 25, 27, '#ffffff', 1.2); q.door(0, 1.3, .75, 1.18, 21, '#4f9a6a', { win: 1 }); q.win(0, 1.3, .28, .62, 9, 20, { nx: 1 }); q.win(0, 1.3, 1.3, 1.6, 9, 20, { nx: 1 }); q.win(1, 1.7, .4, 1, 10, 21);
  q.stand([['wwwwwwwwwww', 'wrwwwwwwwrw', 'wwrwwwwwrww', 'wwwrwwwrwww', 'wwwwrrrwwww', 'wwwwwwwwwww', 'wwwwwwwwwww'], { w: '#ffffff', r: '#e4574a' }], 1.0, 1.1, 37); for (const [x, c] of [[1.35, '#4f9a6a'], [1.7, '#e4574a']]) { q.box(x, 1.5, 0, .24, .22, 13, c); q.wall(0, 1.72, x + .04, x + .2, 9, 10, '#ffffff', 1); } q.stand([['gg......', 'gggg..k.', '.kkkkkk.', 'k.k..k.k', '.k....k.'], { g: '#4f9a6a', k: '#5b6b8f' }], .55, 1.6);
});

add('ramenstall', '拉麵攤', 'noodle stall', '店家', 450, 2, 2, 52, q => {
  q.yard(stone('#d9d3cc')(0)); q.box(.2, .3, 0, 1.45, .75, 14, plank('#b9794f'), '#e6bd86'); q.wall(0, .25, .2, 1.65, 0, 36, board('#8a5d42')(0)); for (const [a, b] of [[.2, 1.02], [1.63, 1.02], [1.63, .28]]) q.post(a, b, 0, 36, '#8a5d42', 2); q.gable('x', .15, .2, 1.7, 1.1, 34, 46, tiles('#c9433f'), board('#8a5d42'), { ov: .16, trim: '#fff1dc' }); for (let i = 0; i < 4; i++) q.wall(0, 1.24, .22 + i * .36, .54 + i * .36, 19, 29, (u, v) => v > 8.6 && u % 2 < 1 ? null : i === 0 || i === 3 ? '#e4574a' : Math.hypot(u - 2.6, v - 4.5) < 1.9 ? '#ffffff' : '#e4574a', 1);
  const bowl = (x, y) => { q.rev(x, y, 14, 18, z => .07 + (z - 14) * .02, ramp('#5b8fce'), (nx, ny, z, X) => X % 2 ? '#ffe9a3' : '#f2c14a'); }; bowl(.55, .85); bowl(1.0, .85); q.rev(1.4, .6, 14, 22, .13, ramp('#9fb0c9')); for (const x of [.45, .9, 1.35]) q.rev(x, 1.45, 0, 8, z => z > 5 ? .15 : .06, ramp('#e4674f')); q.stand([['.k.', 'rrr', 'ryr', 'rrr', '.k.'], { k: '#5b3b40', r: '#e4574a', y: '#ffe07a' }], 1.76, 1.16, 19);
}, mk('拉麵', 'ramen', 28, 51, 1000, ['..n......n.', '...n....n..', '..eegyyrr..', '.eoegyyyrr.', 'bbbbbbbbbbb', 'bwbwbwbwbwb', '.bbbbbbbbd.', '..bbbbbdd..', '...wwww....'], { n: '#a9794f', e: '#ffffff', o: '#f5a53c', g: '#5fa04e', y: '#ffe07a', r: '#e3949a', b: '#c9433f', w: '#ffffff', d: '#9c3038' }), { glow: 1 });

add('minimart', '便利商店', 'convenience store', '店家', 1700, 3, 2, 50, q => {
  q.yard(stone('#dbe2ec')(0)); q.box(.12, .12, 0, 2.7, 1.3, 34, plaster('#f4f6fb', '#aebcd4', 3), '#c5cfe3'); const S = s => (u, v) => v < 2.5 ? '#7bb85c' : v < 5 ? '#ffffff' : v < 7.5 ? '#5b8fce' : '#f4f6fb'; q.box(.06, .06, 26, 2.82, 1.42, 10, S, '#cfd8e6'); q.wall(0, 1.42, .25, 1.5, 3, 24, (u, v) => u % 10 < 1 || v < 1 || v > 20 ? '#ffffff' : v > 9 && v % 5 > 1.2 ? (v % 5 < 2.2 ? '#dbe5f3' : ['#e4674f', '#f2c14a', '#7bab54', '#8cb8ee', '#f3a9ba'][hash(u / 2 | 0, v / 5 | 0) * 5 | 0]) : '#fff6d0', .8); q.wall(0, 1.42, 1.68, 2.35, 0, 24, (u, v) => u < 1 || u > 9.8 || v < 1 || Math.abs(u - 5.4) < .7 ? '#ffffff' : u + v < 14 ? '#d8f1fc' : '#a5d6f2', .8); q.wall(0, 1.42, 2.45, 2.75, 8, 20, '#8cb8ee', .8); q.on(0, 1.42, 2.6, 17, [['ww', 'ww'], { w: '#ffffff' }]); q.win(1, 2.82, .4, 1.1, 6, 21, { nx: 3 }); q.box(.5, .4, 36, .55, .4, 6, tin('#c5cfe3'));
  q.box(.3, 1.55, 0, .3, .25, 13, '#e4574a'); q.wall(0, 1.8, .34, .56, 6, 12, (u, v) => (u | 0) % 2 ? '#8cb8ee' : '#ffffff', 1); q.box(.72, 1.58, 0, .2, .2, 8, '#5b8fce'); q.box(.97, 1.58, 0, .2, .2, 8, '#7bab54'); q.box(2.35, 1.55, 0, .4, .2, 5, '#c98f5e');
}, null, { glow: 1 });

add('cakeshop', '蛋糕店', 'cake shop', '店家', 1400, 2, 2, 74, q => {
  q.yard(stone('#f3e6ea')(0)); const drip = (c, h, base) => (l, a, z) => { const t = h + Math.round(Math.sin(a * 22) * 1.6 + 1.6); return z > t ? (l > .6 ? '#ffffff' : l > .1 ? '#fff1f4' : '#ecd6de') : l > .7 ? li(c, .4) : l > .25 ? c : sh(c, .16); }; q.rev(.92, .92, 0, 3, .9, ramp('#dbe5f3')); q.rev(.92, .92, 3, 28, .78, drip('#f7b4c6', 22), '#ffffff'); q.rev(.92, .92, 28, 45, .54, drip('#ffe0a0', 40), '#ffffff'); q.rev(.92, .92, 45, 57, .32, drip('#b5dfcb', 53), '#ffffff');
  for (let i = 0; i < 8; i++) { const t = i / 8 * 6.283; q.ball(.92 + Math.cos(t) * .66, .92 + Math.sin(t) * .66, 30, 2.8, 2.6, ['#e3c6d0', '#ffffff', '#ffffff', '#ffffff']); } for (let i = 0; i < 6; i++) { const t = i / 6 * 6.283 + .4; q.ball(.92 + Math.cos(t) * .43, .92 + Math.sin(t) * .43, 47, 2.4, 2.4, ramp('#e4574a')); } q.stand([['...g.', '..g..', '.rrr.', 'rRrrr', 'rrrrr', '.rrr.'], { g: '#5fa04e', r: '#e4574a', R: '#ffc3bd' }], .92, .92, 57);
  q.wall(0, 1.68, .72, 1.12, 0, 20, (u, v) => u < 1.2 || u > 5.2 || v < 1.2 ? '#ffffff' : u > 3.8 && v > 9 && v < 11 ? '#ffe07a' : '#a9654f', 6); q.disc(0, .42, 1.55, 14, 3.4, r => r > 2.3 ? '#ffffff' : '#86bfe6', 6); q.disc(1, 1.6, .75, 14, 3.4, r => r > 2.3 ? '#ffffff' : '#86bfe6', 6); q.stand([['nnnnn', 'nwrwn', 'nyyyn', 'nnnnn', '.n.n.'], { n: '#a9794f', w: '#ffffff', r: '#e4574a', y: '#ffe0a0' }], 1.6, 1.7);
}, mk('蛋糕', 'cake', 62, 118, 4800, ['.....rr..', '....rRrr.', '..wwwrrww', '.wwwwwwww', 'wwwwwwwww', 'yyyyyyyyy', 'ppppppppp', 'yyyyyyyyy', 'yyyyyyyyy', 'ppppppppp'], { r: '#e4574a', R: '#ffc3bd', w: '#ffffff', y: '#ffe0a0', p: '#f08aa8' }), { glow: 1 });

// ── 風景 ─────────────────────────────────────────────
add('fountain', '噴水池', 'fountain', '風景', 700, 2, 2, 50, q => {
  q.yard(stone('#dfe6f1')(0)); const S = ['#98a6c2', '#c1cbdd', '#eef3fa', '#ffffff'], W = (nx, ny, z, X, Y) => nx * nx + ny * ny > .8 ? '#ffffff' : (X + Y * 3) % 11 < 1 ? '#ffffff' : hash(X >> 2, Y) > .8 ? '#b5e0f8' : '#7cc4ee'; q.rev(1, 1, 0, 9, .84, S, W); q.rev(1, 1, 7, 22, z => z < 12 ? .16 : .1, S); q.rev(1, 1, 20, 26, z => .16 + (z - 20) * .045, S, W); q.rev(1, 1, 26, 34, .08, S); q.rev(1, 1, 33, 37, z => .1 + (z - 33) * .03, S, W);
  const [X, Y] = q.P(1, 1, 0), fall = (x, a, b) => { for (let z = a; z > b; z--) q.put(X + x, Y - z, z + 12, (z + x * 3) % 5 < 1 ? '#a5d6f2' : '#e8f6ff'); }; for (const x of [-4, -1, 0, 3]) fall(x, 33, 24); for (const x of [-9, -8, -4, -1, 0, 4, 7, 8]) fall(x, 23 - Math.abs(x) * -.1, 6 + Math.abs(x) * .4); for (let z = 36; z < 48; z++) for (let x = z > 45 ? 0 : -1; x < 1; x++) q.put(X + x, Y - z, 60, x ? '#ffffff' : '#c6e6fb'); for (const [x, z] of [[-4, 43], [3, 43], [-5, 41], [4, 41]]) q.put(X + x, Y - z, 60, '#ffffff');
});

add('gazebo', '涼亭', 'gazebo', '風景', 750, 2, 2, 62, q => {
  q.yard(lawn); q.rev(1, 1, 0, 5, .88, ['#98a6c2', '#c1cbdd', '#eef3fa', '#ffffff'], (nx, ny, z, X, Y) => (X + Y * 2) % 8 < 1 ? '#cdb08a' : '#e6cda4'); const pt = i => [1 + Math.cos(i * 1.0472 + .26) * .74, 1 + Math.sin(i * 1.0472 + .26) * .74]; for (let i = 0; i < 6; i++) { const [a, b] = pt(i), [c, d] = pt(i + 1); q.post(a, b, 5, 33, '#ffffff', 3); if (i !== 0) { q.line([a, b, 13], [c, d, 13], '#ffffff', 1); q.line([a, b, 8], [c, d, 8], '#dbe5f3', 1); for (let k = 1; k < 4; k++) q.post(a + (c - a) * k / 4, b + (d - b) * k / 4, 5, 8, '#eef3fa', 1); } q.line([a, b, 37], [c, d, 37], '#dbe5f3', 3); }
  q.rev(1, 1, 5, 12, z => z > 10 ? .26 : .07, ramp('#d9a873')); q.rev(1, 1, 37, 58, z => .96 * Math.pow((59 - z) / 22, .85), (l, a, z) => Math.abs(a * 3 + 9.5) % 1 < .08 ? '#dff3f2' : (z % 5 === 0) ? '#3a8f97' : l > .72 ? '#9fdcd8' : l > .38 ? '#62b8bb' : l > .12 ? '#4fa8ae' : '#3a8f97'); q.ball(1, 1, 60, 3, 3, ramp('#f2c14a')); potted(q, 1.8, 1.8, 0, '#f08aa8', .8); shrub(q, .3, 1.75, 0, 5);
});

add('torii', '鳥居', 'torii gate', '風景', 360, 2, 1, 58, q => {
  q.yard(dirt('#dfe3ea')); const c = '#e4574a'; for (const x of [.4, 1.6]) { q.rev(x, .5, 0, 5, .14, ramp('#4b5678')); q.rev(x, .5, 5, 40, .095, ramp(c)); } q.box(.18, .44, 30, 1.64, .12, 5, c); q.box(.92, .43, 35, .16, .14, 6, '#4b3a4e'); q.box(.1, .4, 40, 1.8, .2, 5, c); q.box(.0, .37, 45, 2, .26, 4, '#4b5678'); q.box(-.06, .36, 48, .3, .28, 3, '#4b5678'); q.box(1.76, .36, 48, .3, .28, 3, '#4b5678'); q.top(.7, .1, 1.3, .92, .5, stone('#c5cfe3')(0)); for (const x of [.65, 1, 1.35]) q.stand([['w.', 'ww', '.w', 'w.'], { w: '#ffffff' }], x, .58, 24, 0, null); q.line([.4, .6, 29], [1.6, .6, 29], '#f1dcb4', 2, 1);
});

add('clocktower', '鐘樓', 'clock tower', '風景', 2200, 2, 2, 118, q => {
  q.yard(stone('#dfe6f1')(0)); q.box(.25, .25, 0, 1.35, 1.35, 6, stone('#aebcd4')); q.box(.35, .35, 6, 1.15, 1.15, 30, brick('#d98f74')); for (const a of [.35, 1.38]) { q.wall(0, 1.5, a, a + .12, 6, 36, '#fff6e4', .8); q.wall(1, 1.5, a, a + .12, 6, 36, '#e3d3bd', .8); } q.box(.27, .27, 34, 1.31, 1.31, 4, '#fff6e4'); q.box(.35, .35, 38, 1.15, 1.15, 24, plaster('#fff6e4', '#fff6e4')); const F = s => (r, x, y) => r > 7.6 ? '#f2c14a' : r > 6.6 ? '#ffffff' : (Math.abs(x) < .7 && y < .6 && y > -5) || (Math.abs(y) < .7 && x > -.6 && x < 3.8) ? INK : r > 5 && (Math.abs(x) < .8 || Math.abs(y) < .8) ? '#8595b5' : s ? '#e8eef7' : '#ffffff'; q.disc(0, .93, 1.5, 50, 8.6, F(0), 1); q.disc(1, 1.5, .93, 50, 8.6, F(1), 1);
  q.box(.27, .27, 62, 1.31, 1.31, 3, '#fff6e4'); q.hip(.33, .33, 1.52, 1.52, 65, 86, tiles('#5b86c4'), { ov: .06, edge: '#a9c8f0', rl: 0 }); q.ball(.93, .93, 87, 2.6, 2.6, ramp('#f2c14a')); q.door(0, 1.5, .72, 1.12, 21, '#4a7ac6', { arch: 1, z: 1 }); q.win(1, 1.5, .77, 1.07, 13, 28, { arch: 1 }); shrub(q, .3, 1.75, 0, 5); shrub(q, 1.5, 1.75, 0, 5); shrub(q, 1.8, 1.4, 0, 5);
}, null, { glow: 1 });

add('ferriswheel', '摩天輪', 'Ferris wheel', '風景', 2600, 4, 2, 116, q => {
  q.yard(stone('#e6e2f0')(0)); const cx = 1.95, cz = 47, R = 36, C = ['#e4674f', '#f2c14a', '#7bab54', '#5b8fce', '#b48fd0', '#f08aa8', '#62b8bb', '#f28f6a'], pt = (t, r, y) => [cx + Math.cos(t) * r / 19, y, cz + Math.sin(t) * r];
  for (const y of [.7, 1.25]) { for (const d of [-1, 1]) q.line([cx, y, cz], [cx + d * .85, y, 3], y > 1 ? '#ffffff' : '#c5cfe3', 3, y > 1 ? 1 : 0); for (let i = 0; i < 48; i++) q.line(pt(i / 48 * 6.283, R, y), pt((i + 1) / 48 * 6.283, R, y), y > 1 ? '#5b8fce' : '#9cbfe6', 2, 1); for (let i = 0; i < 8; i++) q.line([cx, y, cz], pt(i / 8 * 6.283 + .2, R, y), y > 1 ? '#ffffff' : '#c5cfe3', 1, .5); }
  q.disc(0, cx, 1.27, cz, 5, r => r > 3.4 ? '#f2c14a' : '#ffffff', 3); for (let i = 0; i < 8; i++) { const [x, , z] = pt(i / 8 * 6.283 + .2, R, 0); q.stand([['...nn...', '.cccccc.', 'cccccccc', 'cwwccwwc', 'cwwccwwc', 'cccccccc', 'dddddddd', '.dddddd.'], { n: '#5a6791', c: C[i], w: '#dff0fa', d: sh(C[i], .22) }], x, 1.3, z - 9); }
  q.box(.95, .5, 0, 2, .95, 4, plank('#8cb8ee', 9)); q.box(.2, 1.2, 0, .5, .5, 16, stripe('#ffffff', '#f08aa8', 2)); q.hip(.2, 1.2, .7, 1.7, 16, 24, stripe('#ffffff', '#e4674f', 3), { ov: .08, edge: '#ffffff' }); q.wall(0, 1.7, .3, .6, 7, 13, '#5b4038', .8); q.rail(.95, 1.8, 2.9, 1.8, '#ffffff', 8);
}, null, { glow: 1 });

add('swing', '鞦韆', 'swing', '風景', 200, 2, 1, 44, q => {
  q.yard(lawn); q.top(.35, .3, 1.65, .8, .3, dirt('#ecdcae')); for (const x of [.15, 1.85]) { q.line([x, .1, 0], [x, .5, 40], '#e4674f', 3); q.line([x, .9, 0], [x, .5, 40], '#f28f6a', 3); } q.line([.1, .5, 40], [1.9, .5, 40], '#e4674f', 3, 1); for (const [x, c] of [[.42, '#5b8fce'], [1.12, '#f2c14a']]) { for (const d of [.03, .4]) q.line([x + d, .5, 38], [x + d, .56, 12], '#8d99b4', 1, .5); q.box(x, .45, 9, .43, .24, 3, c); }
});

add('slide', '溜滑梯', 'slide', '風景', 240, 3, 1, 48, q => {
  q.yard(dirt('#f0dfb4')); for (const [a, b] of [[.25, .2], [.25, .8], [.9, .2], [.9, .8]]) q.post(a, b, 0, 44, '#5b8fce', 3); q.box(.2, .15, 22, .75, .7, 3, '#8cb8ee'); q.hip(.2, .15, .95, .85, 42, 54, tiles('#f2c14a'), { ov: .06, edge: '#fff3c4', rl: 0 }); const Q = (a, y, u) => { const x = .95 + a * 1.85, z = 24 - Math.min(1, a * 1.12) * 21 + Math.sin(a * 3.14) * -2; return [x, y, z + u]; };
  for (let i = 0; i < 24; i++) { const a = i / 24, b = (i + 1) / 24; q.poly([Q(a, .25, 0), Q(b, .25, 0), Q(b, .75, 0), Q(a, .75, 0)], [Q(a, .25, 0), Q(b, .25, 0), Q(a, .75, 0)], i % 6 < 1 ? '#ffb0a0' : '#f28f6a'); for (const y of [.25, .75]) q.poly([Q(a, y, 4), Q(b, y, 4), Q(b, y, -1), Q(a, y, -1)], [Q(a, y, 4), Q(b, y, 4), Q(a, y, -1)], (u, v) => v < .3 ? '#ff9f8c' : '#e4674f', 1, 1, .5); } q.post(1.95, .5, 0, 10, '#5b8fce', 3); for (const y of [.25, .75]) q.line([.2, y, 22], [.06, y, 0], '#ffffff', 2, 1); for (let i = 1; i < 5; i++) q.line([.2 - i * .028, .25, 22 - i * 4.4], [.2 - i * .028, .75, 22 - i * 4.4], '#dbe5f3', 1, 1); q.rail(.25, .8, .9, .8, '#ffffff', 0, 1); q.line([.25, .82, 32], [.9, .82, 32], '#ffffff', 2, 1); q.stand([['.yy.', 'yyyy', 'bbbb', '.bb.'], { y: '#ffe07a', b: '#e4674f' }], 2.6, .88);
});

add('lotuspond', '荷花池', 'lotus pond', '風景', 580, 3, 3, 28, q => {
  q.yard(lawn); const sup = e => (f) => (u, v, H, X, Y) => { const a = u / 44.8 * 2 - 1, b = v / 44.8 * 2 - 1; return Math.pow(Math.abs(a), 2.3) + Math.pow(Math.abs(b), 2.3) + (hash(X >> 2, Y >> 2) - .5) * .06 < e ? (typeof f === 'string' ? f : f(u, v, H, X, Y)) : null; }; q.top(.1, .1, 2.9, 2.9, 0, sup(.98)('#c5d2b0')); q.top(.1, .1, 2.9, 2.9, .2, sup(.8)('#3f8fb0')); q.top(.1, .1, 2.9, 2.9, .4, sup(.73)(water('#5fb4d0'))); for (let i = 0; i < 17; i++) { const t = i / 17 * 6.283, r = 1.36; q.ball(1.5 + Math.sign(Math.cos(t)) * Math.pow(Math.abs(Math.cos(t)), .87) * r, 1.5 + Math.sign(Math.sin(t)) * Math.pow(Math.abs(Math.sin(t)), .87) * r, 1.5, 4.6 + hash(i, 2) * 2, 3.4, ['#8595b5', '#aab7d0', '#cdd6e4', '#eef3fa'], i + 1); }
  for (const [x, y, r] of [[.85, .9, .26], [1.4, .75, .2], [1.95, 1.0, .28], [.8, 1.6, .22], [1.4, 1.45, .28], [2.05, 1.65, .24], [1.2, 2.1, .25], [1.75, 2.15, .2]]) q.rev(x, y, 1, 2, r, ['#3f7a45', '#4f9150', '#5fa04e', '#84be62'], (nx, ny) => nx > 0 && Math.abs(ny) < nx * .3 ? '#5fb4d0' : nx * nx + ny * ny > .75 ? '#4f9150' : nx + ny < -.3 ? '#9ccc6a' : '#72b35a'); const L = [['...p...', '.p.P.p.', 'ppPPPpp', 'PpPyPpP', '.PPPPP.'], { p: '#f08aa8', P: '#ffd0dc', y: '#ffe07a' }]; q.stand(L, .85, .95, 3); q.stand(L, 1.42, 1.5, 3); q.stand(L, 2.05, 1.05, 3); q.stand([['..p..', '.pPp.', 'pPPPp', '.ppp.', '..g..', '..g..'], { p: '#f08aa8', P: '#ffd0dc', g: '#4f9150' }], 1.2, 2.15, 3); q.stand([['.g.g.', 'gwgwg', 'ggggg', 'g.g.g'], { g: '#7bc05c', w: '#ffffff' }], 2.05, 1.72, 2);
});

add('hotspring', '露天溫泉', 'hot spring', '風景', 1150, 3, 3, 46, q => {
  q.yard(dirt('#d9d3c4')); const rk = ['#6f7f9f', '#94a3bf', '#b9c6da', '#e4eaf5'], P = [1.65, 1.65]; q.rev(...P, 0, 3, 1.12, ramp('#aebcd4')); q.rev(...P, 2, 4, .98, rk, (nx, ny, z, X, Y) => (X + Y * 3) % 13 < 1 ? '#ffffff' : nx * nx + ny * ny > .86 ? '#6fb4bd' : hash(X >> 2, Y) > .8 ? '#c9efec' : '#97d6d8'); for (let i = 0; i < 18; i++) { const t = i / 18 * 6.283; q.ball(P[0] + Math.cos(t) * 1.08, P[1] + Math.sin(t) * 1.08, 4 + (i % 3), 5.4 + hash(i, 1) * 3, 4.6 + hash(i, 3) * 2, rk, i + 1); }
  q.wall(0, .16, .1, 2.9, 0, 27, (u, v) => v < 2 || Math.abs(v - 13) < 1 ? '#a98a4c' : u % 3 < 1 ? '#c9ac62' : '#e3cb86'); q.wall(1, .16, .1, 2.9, 0, 27, (u, v) => v < 2 || Math.abs(v - 13) < 1 ? '#8a7040' : u % 3 < 1 ? '#a98f50' : '#c4ac6c'); const [X, Y] = q.P(1.65, 1.65, 6); for (const [dx, dy, h] of [[-15, -3, 15], [0, -8, 19], [13, -2, 14]]) for (let i = 0; i < h; i++) q.put(X + dx + Math.round(Math.sin(i / 2.4) * 1.6), Y + dy - i, 70, i % 7 === 6 ? null : '#ffffff'), q.put(X + dx + 1 + Math.round(Math.sin(i / 2.4) * 1.6), Y + dy - i, 70, i % 7 === 6 ? null : '#f1fafa');
  q.stand([['.n......n.', 'nnnnnnnnnn', 'nknnnnnnkn', 'nnnNNNNnnn', 'nnnNkkNnnn', '.nnnnnnnn.'], { n: '#b98a5e', N: '#8f6846', k: K }], 1.55, 2.0, 3); q.stand([['oo', 'OO'], { o: '#f5a53c', O: '#f5a53c' }], 1.55, 2.0, 9); q.stand([['..y..', 'wwwww', '.w.w.'], { y: '#ffe07a', w: '#d9a873' }], .5, 2.7); q.rev(.45, 2.55, 0, 6, .14, ramp('#d9a873'), '#97d6d8');
}, null, { glow: 1 });

add('campfire', '營火', 'campfire', '風景', 70, 1, 1, 34, q => {
  for (let i = 0; i < 10; i++) { const t = i / 10 * 6.283; q.ball(.5 + Math.cos(t) * .36, .5 + Math.sin(t) * .36, 1.5, 3.6, 2.8, ['#6f7f9f', '#94a3bf', '#b9c6da', '#e4eaf5'], i + 1); } q.top(.2, .2, .8, .8, 0, '#6b5560'); for (const [a, b, c, d] of [[.25, .5, .75, .5], [.5, .25, .5, .75], [.3, .3, .7, .7]]) q.line([a, b, 3], [c, d, 5], '#8a5d42', 3, 1); q.stand([['.....r.....', '....rr..r..', '..r.rrr.r..', '..rrroorr..', '.rrroooorr.', '.rroooooor.', 'rrooyyyoorr', 'rrooywyyorr', 'rrooywwyoor', '.rroywwyor.', '..rroyyor..'], { r: '#e4574a', o: '#f5923c', y: '#ffd24a', w: '#fff6dd' }], .5, .52, 4, 0);
}, null, { glow: 1 });

add('flowerarch', '花拱門', 'flower arch', '風景', 220, 2, 1, 50, q => {
  q.yard(lawn); q.top(.6, .05, 1.4, .95, .3, stone('#eef3fa')(0)); for (const y of [.3, .7]) { for (const x of [.3, 1.7]) q.post(x, y, 0, 26, '#ffffff', 2); } const pal = GREEN; for (let i = 0; i <= 22; i++) { const t = i / 22, a = Math.PI * (1.0 - t), x = i < 5 ? .3 : i > 17 ? 1.7 : 1 - Math.cos((i - 5) / 12 * Math.PI) * .7, z = i < 5 ? 5 + i * 5 : i > 17 ? 5 + (22 - i) * 5 : 27 + Math.sin((i - 5) / 12 * Math.PI) * 17; q.ball(x, .5, z, 5.4, 5, (l, a, b, X, Y) => { const h = hash(X >> 1, Y >> 1); return h > .84 ? '#f08aa8' : h > .7 ? '#ffd3dc' : h > .66 ? '#ffffff' : pal[l > .8 ? 3 : l > .4 ? 2 : l > 0 ? 1 : 0]; }); }
});

add('bunnystatue', '兔子石像', 'bunny statue', '風景', 170, 1, 1, 48, q => {
  q.box(.1, .1, 0, .8, .8, 4, stone('#b9c6da')); q.box(.2, .2, 4, .6, .6, 9, stone('#cdd6e4')); q.wall(0, .8, .32, .68, 6, 10, '#f2c14a', 1); const S = ['#8595b5', '#b9c6da', '#dbe5f3', '#ffffff']; q.ball(.5, .5, 20, 7.5, 8, S); q.ball(.5, .52, 31, 6, 5.4, S); const [X, Y] = q.P(.5, .5, 36); for (const d of [-4, 2]) for (let i = 0; i < 9; i++) for (let k = 0; k < (i > 7 ? 2 : 3); k++) q.put(X + d + k - .5, Y - i + 1, 60, k === 0 ? '#ffffff' : k === 1 && i > 1 && i < 7 ? '#b9c6da' : '#dbe5f3'); for (const d of [-3, 2]) q.put(X + d, Y + 5, 60, INK); q.put(X - .5, Y + 7, 60, '#8595b5'); q.ball(.36, .66, 21, 2.4, 3, S); q.ball(.66, .66, 21, 2.4, 3, S); q.stand([['y.p', 'g.g'], { y: '#ffe07a', p: '#f08aa8', g: '#5fa04e' }], .5, .86, 0, 0, null);
});

add('snowman', '雪人', 'snowman', '風景', 100, 1, 1, 44, q => {
  const S = ['#abc9e8', '#d3e4f5', '#ffffff', '#ffffff'], [X, Y] = q.P(.5, .5, 0), s = (x, y, c) => q.put(X + x, Y - y, 60, c); q.rev(.5, .5, 0, 2, .46, S); q.ball(.5, .5, 9, 10, 8.6, S); q.ball(.5, .5, 23, 7.4, 6.8, S); for (let x = -7; x <= 6; x++) { s(x, 18, '#e4574a'); s(x, 17, '#c9433f'); } for (let i = 0; i < 6; i++) { s(4, 16 - i, '#e4574a'); s(5, 16 - i, i > 4 ? '#ffffff' : '#c9433f'); } s(-3, 25, INK); s(-3, 24, INK); s(2, 25, INK); s(2, 24, INK); for (let i = 0; i < 4; i++) s(-1 - i, 22, '#f5923c'); s(-1, 21, '#f5923c'); for (const y of [12, 8, 5]) s(-1, y, INK); for (let x = -7; x <= 6; x++) s(x, 29, '#4473b3'); for (let y = 30; y < 37; y++) for (let x = -5; x <= 4; x++) s(x, y, y < 32 ? '#f2c14a' : x < -2 ? '#8cb8ee' : x > 2 ? '#4473b3' : '#5b8fce'); for (const k of [-1, 1]) { for (let i = 0; i < 6; i++) s(k * (9 + i), 12 + i, '#8a5d42'); s(k * 12, 17, '#8a5d42'); s(k * 14, 15, '#8a5d42'); }
});

add('balloon', '熱氣球', 'hot-air balloon', '風景', 2400, 2, 2, 118, q => {
  q.yard(lawn); q.box(.68, .68, 2, .62, .62, 14, s => (u, v) => v < 2.5 ? '#8a5d42' : ((u / 2 | 0) + (v / 2 | 0)) % 2 ? (s ? '#b07f52' : '#dcae7a') : (s ? '#976a42' : '#c9945e'), '#6b4a3a'); q.stand([['.r.', 'ror', 'oyo'], { r: '#e4574a', o: '#f5a53c', y: '#fff3c4' }], .98, .98, 19, 0, null); for (const [a, b] of [[.7, 1.28], [1.28, 1.28], [1.28, .7]]) q.line([a, b, 16], [.98 + (a - .98) * 1.3, .98 + (b - .98) * 1.3, 34], '#8a5d42', 1, 1);
  const C = ['#e4674f', '#ffffff', '#f2c14a', '#5b8fce', '#ffffff', '#7bab54'], R = z => z < 56 ? .24 + .98 * Math.sin((z - 30) / 26 * 1.571) : 1.22 * Math.sqrt(Math.max(0, 1 - ((z - 56) / 29) ** 2)); q.rev(.98, .98, 30, 84, R, (l, a, z) => { const k = Math.floor(a * 3.5 + 12.5) % 6, c = z > 52 && z < 59 ? (Math.floor(a * 14 + 60) % 2 ? '#ffffff' : '#4473b3') : C[k]; return l > .86 ? li(c, .35) : l > .3 ? c : l > .05 ? sh(c, .16) : sh(c, .3); }); q.rev(.98, .98, 28, 31, .25, ramp('#8a5d42')); for (const [x, y] of [[.3, 1.5], [1.5, .35], [1.6, 1.6]]) q.ball(x, y, 3, 3.6, 3.4, ramp('#d9b27c')); 
}, null, { glow: 1 });

add('carousel', '旋轉木馬', 'carousel', '風景', 2500, 3, 3, 78, q => {
  q.yard(stone('#f3e6ea')(0)); q.rev(1.5, 1.5, 0, 6, 1.3, (l, a, z) => z === 5 ? '#f2c14a' : l > .3 ? '#f7b4c6' : '#d98aa0', (nx, ny, z, X, Y) => (X + Y * 2) % 9 < 1 ? '#d9b98a' : '#f1dcb4'); q.rev(1.5, 1.5, 6, 42, .3, (l, a, z) => (a * 5 + 10 | 0) % 2 ? '#ffffff' : l > .4 ? '#8cb8ee' : '#5b8fce'); const hr = [['..n.y.....', '.nbb......', 'bkbbn.....', 'bbbbn.....', '..bbssbbb.', '..bbssbbbn', '..bbbbbbbn', '..b.b..b.b', '.b..b..b.b'], { b: '#ffffff', n: '#f08aa8', s: '#e4674f', k: K }];
  [[.55, 1.9, '#f08aa8', '#e4674f'], [1.15, 2.4, '#5b8fce', '#f2c14a'], [1.95, 2.35, '#b48fd0', '#62b8bb'], [2.4, 1.75, '#f2c14a', '#5b8fce'], [2.35, .9, '#f08aa8', '#7bab54'], [.6, 1.05, '#62b8bb', '#f08aa8']].forEach(([x, y, n, s], i) => { q.post(x, y, 6, 36, '#f2c14a', 1); q.stand([hr[0], { ...hr[1], n, s }], x, y + .02, 11 + (i % 2) * 4); });
  q.rev(1.5, 1.5, 42, 48, 1.32, (l, a, z) => z === 42 || z === 48 ? '#f2c14a' : Math.abs(a * 11 + 30) % 1 < .35 ? '#ffe07a' : l > .3 ? '#ffffff' : '#ead9e2'); q.rev(1.5, 1.5, 48, 70, z => 1.32 * Math.pow((71 - z) / 23, .9), (l, a) => { const c = Math.floor(a * 6 + 30.5) % 2 ? '#ffffff' : '#f08aa8'; return l > .4 ? c : sh(c, .14); }); q.ball(1.5, 1.5, 72, 3.4, 3.4, ramp('#f2c14a')); q.line([1.5, 1.5, 74], [1.5, 1.5, 81], '#a9794f', 1, 1); q.stand([['bbb.', 'bbbb', 'bbb.'], { b: '#5b8fce' }], 1.58, 1.5, 78);
}, null, { glow: 1 });

add('stonelantern', '石燈籠', 'stone lantern', '風景', 110, 1, 1, 42, q => {
  const S = stone('#c5cfe3'); q.ball(.2, .82, 2, 4, 3, GREEN, 3); q.box(.16, .16, 0, .68, .68, 4, S); q.rev(.5, .5, 4, 17, z => .15 + Math.abs(z - 10) * .006, ramp('#cdd6e4')); q.box(.2, .2, 17, .6, .6, 4, S); q.box(.27, .27, 21, .46, .46, 10, '#dbe5f3'); q.wall(0, .73, .35, .65, 22.5, 29.5, '#ffd982', 1); q.wall(1, .73, .35, .65, 22.5, 29.5, '#f2b85e', 1); q.hip(.27, .27, .73, .73, 31, 40, flat('#c5cfe3'), { ov: .2, edge: '#eef3fa', rl: 0 }); q.ball(.5, .5, 41, 2.6, 2.8, ramp('#dbe5f3')); q.ball(.82, .8, 1.5, 3, 2.4, GREEN, 6);
}, null, { glow: 1 });

add('picnic', '野餐墊', 'picnic mat', '風景', 130, 2, 2, 22, q => {
  q.top(.1, .1, 1.9, 1.9, .5, (u, v) => { const e = Math.min(u, v, 28.8 - u, 28.8 - v), a = (u / 3.6 | 0) % 2, b = (v / 3.6 | 0) % 2; return e < 1.2 ? '#ffffff' : a && b ? '#e4574a' : a || b ? '#f7a59c' : '#ffffff'; }); q.box(.35, .35, 1, .6, .45, 9, s => (u, v) => (u + (v / 2 | 0) * 2) % 4 < 2 ? (s ? '#b07f52' : '#dcae7a') : (s ? '#976a42' : '#c9945e'), '#f1dcb4'); q.line([.35, .58, 10], [.42, .58, 17], '#8a5d42', 2, 1); q.line([.42, .58, 17], [.88, .58, 17], '#8a5d42', 2, 1); q.line([.88, .58, 17], [.95, .58, 10], '#8a5d42', 2, 1); q.ball(.55, .5, 11, 3, 2.6, ramp('#dc9a4c')); q.ball(.78, .55, 11, 2.6, 2.4, ramp('#e4574a'));
  q.rev(1.4, .7, 1, 2, .22, ramp('#ffffff')); q.stand([['..www..', '.gggggg', 'rrrrrrr', '.wwwwww'], { w: '#fff1dc', g: '#7bb85c', r: '#e4574a' }], 1.4, .75, 1); q.rev(.75, 1.4, 1, 2, .22, ramp('#ffffff')); q.stand([['rrrrrrr', 'rkrrkrr', '.rrkrr.', '..gwg..'], { r: '#f0606a', k: K, g: '#7bb85c', w: '#ffffff' }], .75, 1.45, 1); q.stand([['.oo.', 'oooo', 'oOoo', 'oooo'], { o: '#f5a53c', O: '#ffd982' }], 1.4, 1.35, 1); q.stand([['..r', '.r.', 'www', 'yyy', 'yyy'], { r: '#e4574a', w: '#ffffff', y: '#ffd24a' }], 1.1, 1.65, 1);
});

add('stonebridge', '小拱橋', 'arch bridge', '風景', 480, 3, 1, 36, q => {
  q.yard(water()); const Z = x => 4 + Math.sin(x / 3 * Math.PI) * 15; for (let i = 0; i < 30; i++) { const a = i / 10, b = (i + 1) / 10; q.poly([[a, .14, Z(a)], [b, .14, Z(b)], [b, .86, Z(b)], [a, .86, Z(a)]], [[a, .14, Z(a)], [b, .14, Z(b)], [a, .86, Z(a)]], i % 3 < 1 ? '#c98f5e' : '#e6bd86'); }
  q.wall(0, .86, 0, 3, 0, 20, (u, v) => { const x = u / 16, z = 20 - v, r = Math.hypot((x - 1.5) * 16 / 15, z / 12); return z > Z(x) || r < 1 ? null : r < 1.22 ? '#eef3fa' : stone('#b9c3d4')(0)(u, v); }); for (const y of [.14, .86]) { for (let i = 0; i < 30; i++) q.line([i / 10, y, Z(i / 10) + 9], [(i + 1) / 10, y, Z((i + 1) / 10) + 9], '#e4574a', 2, 1); for (let i = 0; i <= 6; i++) { const x = .08 + i * .473; q.post(x, y, Z(x), 9, '#c9433f', 2); } } for (const x of [.08, 2.92]) for (const y of [.14, .86]) q.post(x, y, 4, 13, '#e4574a', 3); q.stand([['.oo..o', 'okwooo', '.oo..o'], { o: '#f2803c', w: '#ffffff', k: K }], 1.35, .97, 0, 0, null);
});

// ── 2 級、3 級的樣子：同一棟建築重畫一次，再加花叢、旗子和星星牌。要用到時才畫（下面的 levelArt） ─────────
const BLOOM = [['#f08aa8', '#ffe07a'], ['#ffffff', '#ffd24a'], ['#6f9fe8', '#ffffff'], ['#ffd24a', '#e4674f'], ['#b48fd0', '#ffe07a']];
const FLAG = (c, n) => [['y..........', 'pcccccc....', 'pccccccccc.', 'pccccccc...', 'pccccccccc.', 'pcccccc....', ...Array(n).fill('p..........')], { y: '#ffe07a', p: '#f1dcb4', c }];
const PLATE = n => { const w = n * 6 + 3, row = c => 'b' + c.repeat(n) + '.b'.slice(0, 0) + 'ddb'; const l = ['..y...', '.yyy..', 'yyyyy.', '.y.y..'].map(q => 'b' + 'n' + q.replace(/\./g, 'n').repeat(n).slice(0, n * 6 - 1) + 'n' + 'b'); const W = l[0].length; return [['b'.repeat(W), 'b' + 'n'.repeat(W - 2) + 'b', ...l, 'b' + 'n'.repeat(W - 2) + 'b', 'b'.repeat(W), '..p'.padEnd(W - 3, '.') + 'p..', '..p'.padEnd(W - 3, '.') + 'p..'], { b: '#d9a873', n: '#39407a', y: '#ffd24a', p: '#8a5d42' }]; };
const STAR = [['...y...', '...y...', '..yYy..', 'yyYYYyy', '.yYYYy.', '..yyy..', '.yy.yy.', '.y...y.'], { y: '#f5b82e', Y: '#ffe88a' }];
const near2 = (a, b) => Math.abs((a - b + 540) % 360 - 180);
// 沒有斜屋頂的建築（茶壺、起司屋…）：找出最主要的顏色，整片換一個色相
const tintAll = (p, lv) => {
  const n = Array(24).fill(0), H = new Map(), of = c => { if (!H.has(c)) H.set(c, hsl(c)); return H.get(c); }, soil = ([h, s, l]) => h > 70 && h < 165 || h > 12 && h < 46 && s < .62 && l < .78;
  for (const c of p.d) if (c && c[0] === '#' && c.length === 7) { const q = of(c); if (q[1] > .22 && q[2] < .93 && !soil(q)) n[q[0] / 15 | 0] += 1; }
  const top = n.map((v, i) => v + (n[(i + 1) % 24] + n[(i + 23) % 24]) * .6), m = Math.max(...top); if (m < 12) return; const h0 = top.indexOf(m) * 15 + 7, two = [176, 340, 34].find(k => near2(k, h0) > 55), to = lv === 2 ? two : [265, 40, 205].find(k => near2(k, h0) > 45 && near2(k, two) > 55);
  for (let i = 0; i < p.d.length; i++) { const c = p.d[i]; if (!c || c.length !== 7) continue; const q = of(c); if (q[1] > .15 && !soil(q) && near2(q[0], h0) < 34) p.d[i] = unhsl((to + (q[0] - h0) * .5 + 360) % 360, q[1] * .85, q[2]); }
}
levelArt = (id, lv) => {
  const [w, d, h, draw] = DRAW[id], q = new Iso(w, d, h + 14); LV = lv; roofs = 0; roofC = ''; try { draw(q); } finally { LV = 1; } if (!roofs && !['lotuspond', 'hotspring', 'stonebridge', 'torii'].includes(id)) tintAll(q.p, lv);
  const P = q.p, up = (a, x, y, dz = 0) => { const z0 = q.z; q.z = new Float32Array(z0.length).fill(-1e6); q.stand(a, x, y, dz); q.z = z0; };
  let tx = 0, ty = 0; find: for (let y = 0; y < P.h; y++) { const l = []; for (let x = 0; x < P.w; x++) if (P.d[y * P.w + x]) l.push(x); if (l.length) { tx = l[l.length >> 1]; ty = y; break find; } }
  const gap = lv > 2 ? .34 : .62, tuft = (x, y, i) => { const [a, b] = BLOOM[(i * 7 + id.length * 3 + lv) % BLOOM.length]; up([['.a.', 'aba', 'gag', 'ggg'], { a, b, g: '#5fa04e' }], x, y); };
  let i = 0; for (let x = .22; x < w - .3; x += gap) tuft(x, d - .02, i++); for (let y = .22; y < d - .3; y += gap) tuft(w - .02, y, i++);
  const c = lv > 2 ? '#e4574a' : '#5b8fce'; up(FLAG(c, lv > 2 ? 20 : 13), .16, d - .1); if (lv > 2) up(FLAG('#6a54b8', 20), w - .1, .16);
  up(PLATE(lv), w - .1, d - .1);
  if (lv > 2) { const [rows, pal] = STAR; rows.forEach((r, y) => [...r].forEach((k, x) => { const X = tx - 3 + x, Y = ty - 7 + y; if (pal[k] && Y > 0) P.d[Y * P.w + X] = pal[k]; })); }
  return q.done();
};
levelable = id => !!DRAW[id];
}
