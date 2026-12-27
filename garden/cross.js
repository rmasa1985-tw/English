// cross.js：排填字格。給一串字，挑 n 個互相交叉，橫直都不超過 max 格。d：0 橫、1 直
'use strict';
function makeCross(words, n, max = 9, tries = 260, rnd = Math.random) {
  let best = null;
  for (let t = 0; t < tries; t++) {
    const pool = words.map(w => [w, w.length * .25 + rnd() * 3]).sort((a, b) => b[1] - a[1]).map(a => a[0]), cell = new Map(), out = []; let box = [0, 0, 0, 0], cuts = 0;
    const at = (x, y) => cell.get(x + ',' + y);
    const put = (w, x, y, d) => { out.push({ w, x, y, d }); [...w].forEach((ch, i) => { const k = (x + (d ? 0 : i)) + ',' + (y + (d ? i : 0)), c = cell.get(k); if (c) { c.d |= 1 << d; cuts++; } else cell.set(k, { ch, d: 1 << d }); }); };
    const grown = (w, x, y, d) => [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x + (d ? 0 : w.length - 1)), Math.max(box[3], y + (d ? w.length - 1 : 0))];
    const fits = (w, x, y, d) => {                                          // 字的前後要空著，旁邊不能貼著別的字
      const dx = d ? 0 : 1, dy = d ? 1 : 0; if (at(x - dx, y - dy) || at(x + dx * w.length, y + dy * w.length)) return 0; let hits = 0;
      for (let i = 0; i < w.length; i++) { const a = x + dx * i, b = y + dy * i, c = at(a, b); if (c) { if (c.ch !== w[i] || c.d & 1 << d) return 0; hits++; } else if (at(a + dy, b + dx) || at(a - dy, b - dx)) return 0; } return hits;
    };
    put(pool[0], 0, 0, rnd() < .5 ? 0 : 1); box = grown(pool[0], 0, 0, out[0].d);
    for (const w of pool.slice(1)) {
      if (out.length === n) break; let top = null;
      for (const o of out) for (let i = 0; i < w.length; i++) for (let j = 0; j < o.w.length; j++) {
        if (w[i] !== o.w[j]) continue; const d = 1 - o.d, x = o.x + (o.d ? 0 : j) - (d ? 0 : i), y = o.y + (o.d ? j : 0) - (d ? i : 0), g = grown(w, x, y, d), W = g[2] - g[0] + 1, H = g[3] - g[1] + 1;
        if (W > max || H > max) continue; const h = fits(w, x, y, d); if (!h) continue; const s = h * 12 - W * H * .3 + rnd() * 4; if (!top || s > top.s) top = { s, x, y, d, g };
      }
      if (top) { put(w, top.x, top.y, top.d); box = top.g; }
    }
    if (out.length < n) continue; const W = box[2] - box[0] + 1, H = box[3] - box[1] + 1, s = (cuts) * 6 - W * H * .35 - Math.abs(W - H); if (!best || s > best.s) best = { s, W, H, words: out.map(o => ({ ...o, x: o.x - box[0], y: o.y - box[1] })) };
  }
  if (!best) return null; best.words.sort((a, b) => a.y - b.y || a.x - b.x || a.d - b.d); let no = 0, last = ''; for (const o of best.words) { const k = o.x + ',' + o.y; if (k !== last) no++; last = k; o.no = no; } delete best.s; return best;
}
