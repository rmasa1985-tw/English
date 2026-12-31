// 實力測驗（自適應）與升級考
import { ITEMS, READING } from './content.js';
import { state } from './store.js';
import { shuffle } from './srs.js';
import * as Q from './quiz.js';

const avg = (a) => (a.length ? a.reduce((m, x) => m + x, 0) / a.length : 0);
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

// ── 實力測驗（自適應，IRT 估分）─────────────────────────
// 每一級題目的難度，用多益分數表示：分數剛好等於難度的人，「真的會」這級題目的機率是 50%。
export const DIFF = { 1: 400, 2: 535, 3: 665, 4: 795, 5: 910 };
const SLOPE = 70; // 能力每差 70 分，會的機率變化約一個 logit
const GRID = [];
for (let x = 10; x <= 990; x += 5) GRID.push(x);
// 猜對機率：四選一 25%，聽力 Part 2 三選一 33%
const GUESS = { cloze: 0.25, grammar: 0.25, listen: 1 / 3, read: 0.25 };

const pRight = (theta, lv, c) => c + (1 - c) / (1 + Math.exp(-(theta - DIFF[lv]) / SLOPE));
const round5 = (x) => Math.round(x / 5) * 5;

/**
 * 實力測驗：30 題，全英文、全選擇題，跟多益一樣（單字填空、文法、聽力 Part 2、閱讀）。
 * - 每題都挑在目前估計程度附近的難度（資訊量最大）。
 * - 優先出「還沒在 App 裡學過」的題目，測的是真實程度，不是背過幾題。
 * - 估分時扣掉「用猜的也會對」的機率，不美化。
 * opts: { sound, typing }
 */
export function placement(opts = {}) {
  let sound = opts.sound !== false;
  const N = 30;
  const PATTERN = ['cloze', 'grammar', 'cloze', 'grammar', 'listen', 'read'];
  let post = GRID.map((x) => Math.exp(-((x - 550) ** 2) / (2 * 400 ** 2))); // 很寬的起始猜測，避免把高分的人往中間拉
  const hist = [];
  const used = new Set();
  const usedRead = new Set();

  function stats() {
    const z = post.reduce((a, b) => a + b, 0);
    const mean = GRID.reduce((m, x, i) => m + x * post[i], 0) / z;
    const sd = Math.sqrt(GRID.reduce((m, x, i) => m + (x - mean) ** 2 * post[i], 0) / z);
    return { mean, sd };
  }
  function targetLevel() {
    const { mean } = stats();
    let best = 1;
    for (const L of [1, 2, 3, 4, 5]) if (Math.abs(DIFF[L] - mean) < Math.abs(DIFF[best] - mean)) best = L;
    return best;
  }
  function fromPool(filter, L) {
    for (const d of [0, -1, 1, -2, 2, -3, 3, -4, 4]) {
      const pool = ITEMS.filter((it) => filter(it) && it.lv === L + d && !used.has(it.id));
      if (!pool.length) continue;
      const fresh = pool.filter((it) => !state.items[it.id]);
      const it = shuffle(fresh.length ? fresh : pool)[0];
      used.add(it.id);
      return it;
    }
    return null;
  }
  function readingTask(L) {
    const doc = usedRead.size % 2 === 0; // 圖形閱讀和一般短文輪流
    for (const d of [0, -1, 1, -2, 2, -3, 3, -4, 4]) {
      const opts = [];
      READING.filter((p) => !p.lines && p.kind !== 'doc2' && !!p.doc === doc && p.lv === L + d).forEach((p) => p.qs.forEach((_, qi) => {
        if (!usedRead.has(p.id + qi)) opts.push([p, qi, !state.reading[p.id]]);
      }));
      if (!opts.length) continue;
      const fresh = opts.filter((o) => o[2]);
      const [p, qi] = shuffle(fresh.length ? fresh : opts)[0];
      usedRead.add(p.id + qi);
      return { q: Q.readingQ(p, qi), lv: p.lv };
    }
    return null;
  }
  const isVocab = (it) => it.kind === 'vocab' && !it.topic && !it.city;
  const isListening = (it) => it.kind === 'listening';
  const isGrammar = (it) => it.kind === 'grammar';

  return {
    total: N,
    count: () => hist.length,
    mute() { sound = false; }, // 測到一半發現聽不到：後面的聽力題換成單字題
    next() {
      if (hist.length >= N) return null;
      let cat = PATTERN[hist.length % PATTERN.length];
      if (cat === 'listen' && !sound) cat = 'cloze';
      const L = targetLevel();
      let q = null, lv = L;
      if (cat === 'read') {
        const r = readingTask(L);
        if (r) ({ q, lv } = r);
      } else {
        const it = fromPool(cat === 'grammar' ? isGrammar : cat === 'listen' ? isListening : isVocab, L);
        if (it) {
          lv = it.lv;
          const kind = { cloze: 'cloze-mc', listen: 'p2-text' }[cat];
          q = cat === 'grammar' ? Q.grammarQ(it) : Q.make(it, 'test', { kind, sound, typing: false });
        }
      }
      if (!q) return null;
      return { t: 'pq', q, level: lv, cat };
    },
    /** result：'right' | 'close' | 'wrong'（拼字差一個字母算對） */
    record(result, task) {
      const right = result === 'right' || result === 'close';
      hist.push({ level: task.level, right, cat: task.cat });
      const c = GUESS[task.cat] ?? 0.25;
      post = post.map((w, i) => w * (right ? pRight(GRID[i], task.level, c) : 1 - pRight(GRID[i], task.level, c)));
      const m = Math.max(...post);
      post = post.map((w) => w / m);
    },
    result() {
      const { mean, sd } = stats();
      const score = round5(clamp(mean, 10, 990));
      // 區間刻意放寬：題目難度是人工分級的，不是官方校準，所以至少 ±50
      const half = Math.max(50, 1.5 * sd);
      const lo = round5(clamp(mean - half, 10, 990));
      const hi = round5(clamp(mean + half, 10, 990));
      // 對齊證書顏色：綠色 470、（綠色中段 600）、藍色 730、金色 860
      const suggested = mean < 470 ? 1 : mean < 600 ? 2 : mean < 730 ? 3 : mean < 860 ? 4 : 5;
      const parts = {};
      for (const h of hist) {
        const p = parts[h.cat] || (parts[h.cat] = { n: 0, c: 0 });
        p.n++;
        if (h.right) p.c++;
      }
      return { score, lo, hi, sd: Math.round(sd), suggested, acc: avg(hist.map((h) => (h.right ? 1 : 0))), parts, n: hist.length };
    },
  };
}

/** 升級考：目前等級的單字／句子 8 題（填空選字、拼字、排句）＋ 文法 4 題 ＋ 聽力 3 題 ＋ 一份圖形閱讀 ＋ 一篇短文。答對 80% 過關。 */
export function levelUpTasks(typing, sound = true) {
  const L = state.level;
  const items = ITEMS.filter((it) => it.lv === L && (it.kind === 'vocab' || it.kind === 'phrase') && !it.topic && !it.city);
  const seen = items.filter((it) => state.items[it.id]);
  const pool = seen.length >= 8 ? seen : items;
  const vocKinds = ['cloze-mc', 'cloze-mc', typing ? 'type-word' : 'cloze-mc'];
  const phKinds = ['order', typing ? 'ph-type' : 'order', sound ? 'ph-hear' : 'order'];
  let vi = 0, pi = 0;
  const main = shuffle(pool).slice(0, 8).map((it) => ({
    t: 'q', id: it.id, mode: 'practice',
    kind: it.kind === 'vocab' ? vocKinds[vi++ % 3] : phKinds[pi++ % 3],
  }));
  const gram = shuffle(ITEMS.filter((it) => it.kind === 'grammar' && it.lv === L)).slice(0, 4)
    .map((it) => ({ t: 'q', id: it.id, mode: 'practice' }));
  const hear = shuffle(ITEMS.filter((it) => it.kind === 'listening' && it.lv === L));
  const p2 = [...hear.filter((it) => it.pic).slice(0, 1), ...hear.filter((it) => !it.pic).slice(0, 2)] // 看圖 1 題、選回應 2 題
    .map((it) => ({ t: 'q', id: it.id, mode: 'practice', kind: sound ? 'p2-audio' : 'p2-read' }));
  const read = [true, false].flatMap((doc) => shuffle(READING.filter((p) => !p.lines && p.kind !== 'doc2' && !!p.doc === doc && p.lv === L)).slice(0, 1))
    .flatMap((p) => p.qs.map((_, qi) => ({ t: 'read', pid: p.id, qi })));
  return [...shuffle([...main, ...gram, ...p2]), ...read];
}

// ── 模擬考（精簡版）─────────────────────────
// 照多益的順序：Part 1～7，題數約是正式考試的三成。中途不公布答案，考完才檢討。
export const PARTS = { 1: '照片描述', 2: '應答問題', 3: '簡短對話', 4: '簡短獨白', 5: '句子填空', 6: '段落填空', 7: '閱讀測驗' };
const LV_MIX = [3, 2, 4, 3, 5, 4, 2, 4, 3, 5]; // 正式考試從簡單到難都有

/** 用作答結果估分（和實力測驗同一套算法）。 */
function estimate(hist) {
  let post = GRID.map((x) => Math.exp(-((x - 550) ** 2) / (2 * 400 ** 2)));
  for (const h of hist) {
    post = post.map((w, i) => w * (h.right ? pRight(GRID[i], h.lv, h.guess) : 1 - pRight(GRID[i], h.lv, h.guess)));
    const m = Math.max(...post); post = post.map((w) => w / m);
  }
  const z = post.reduce((a, b) => a + b, 0), mean = GRID.reduce((m, x, i) => m + x * post[i], 0) / z;
  const sd = Math.sqrt(GRID.reduce((m, x, i) => m + (x - mean) ** 2 * post[i], 0) / z), half = Math.max(45, 1.5 * sd);
  return { score: round5(clamp(mean, 10, 990)), lo: round5(clamp(mean - half, 10, 990)), hi: round5(clamp(mean + half, 10, 990)) };
}

export function mock({ sound = true } = {}) {
  let k = 0;
  const near = (list, lv) => shuffle(list).sort((a, b) => Math.abs(a.lv - lv) - Math.abs(b.lv - lv));
  const freshFirst = (list, seen) => { const f = list.filter((x) => !seen(x)); return f.length ? f : list; };
  /** 挑 n 個，難度照 LV_MIX 輪流；同一張圖只出一次，沒做過的先出。 */
  const pick = (list, n, seen) => {
    const out = [], shots = new Set();
    for (let i = 0; i < n; i++) {
      const left = list.filter((x) => !out.includes(x) && !(x.shot && shots.has(x.shot))); if (!left.length) break;
      const want = LV_MIX[k++ % LV_MIX.length], close = left.filter((x) => Math.abs(x.lv - want) <= 1);
      const got = near(freshFirst(close.length ? close : left, seen), want)[0];
      out.push(got); if (got.shot) shots.add(got.shot);
    }
    return out;
  };
  const did = (it) => !!state.items[it.id], read = (p) => !!state.reading[p.id], of = (f) => ITEMS.filter(f), sets = (f) => READING.filter(f);
  const one = (part, list, make, guess = 0.25) => list.map((it) => ({ t: 'pq', part, lv: it.lv, guess, build: () => make(it) }));
  const many = (part, list) => list.flatMap((p) => p.qs.map((_, qi) => ({ t: 'pq', part, lv: p.lv, guess: 0.25, build: () => Q.readingQ(p, qi) })));
  const tasks = [
    ...(sound ? [
      ...one(1, pick(of((it) => it.pic), 4, did), (it) => Q.make(it, 'test', { sound: true })),
      ...one(2, pick(of((it) => it.kind === 'listening' && !it.pic), 8, did), (it) => Q.make(it, 'test', { sound: true, kind: 'p2-audio' }), 1 / 3),
      ...many(3, pick(sets((p) => p.lines && p.kind !== 'talk'), 3, read)),
      ...many(4, pick(sets((p) => p.lines && p.kind === 'talk'), 2, read)),
    ] : []),
    ...one(5, shuffle([...pick(of((it) => it.kind === 'grammar'), 7, did), ...pick(of((it) => it.kind === 'vocab' && !it.topic && !it.city), 5, did)]), (it) => (it.kind === 'grammar' ? Q.grammarQ(it) : Q.make(it, 'test', { kind: 'cloze-mc', sound: false, typing: false }))),
    ...many(6, pick(sets((p) => p.kind === 'p6'), 1, read)),
    ...many(7, [...pick(sets((p) => p.kind === 'doc'), 2, read), ...pick(sets((p) => !p.lines && !p.doc && p.kind !== 'p6' && p.kind !== 'multi'), 1, read), ...pick(sets((p) => p.kind === 'multi' || p.kind === 'doc2'), 1, read)]),
  ];
  const hist = [];
  let pos = 0;
  return {
    total: tasks.length,
    count: () => pos,
    next() { const x = tasks[pos++]; if (!x) return null; x.q = x.build(); x.no = pos; return x; },
    record(result, task, given) { hist.push({ part: task.part, lv: task.lv, guess: task.guess, right: result === 'right', task, i: given.i }); },
    result() {
      const parts = {};
      for (const h of hist) { const p = parts[h.part] || (parts[h.part] = { n: 0, c: 0 }); p.n++; if (h.right) p.c++; }
      return { ...estimate(hist), n: hist.length, c: hist.filter((h) => h.right).length, parts, wrong: hist.filter((h) => !h.right), full: sound };
    },
  };
}
