// 間隔複習（Spaced Repetition）
//
// 每個項目有一個「盒子」b：
//   b=1 → 1 天後再考   b=2 → 3 天   b=3 → 7 天   b=4 → 14 天   b=5 → 30 天 …
// 到期時答對 → 進下一盒；答錯 → 回到 b=1（明天再考）。
// 「長期記住」＝ b ≥ 4：代表隔了 7 天以上還答對（題目是全英文的填空選字，「早就會了」的字要拼得出來）。
// 提前練習（還沒到期）答對不加分，答錯會退一盒，避免「當下會」被誤算成學會。
import { state, today, logDay, weekday, addTime } from './store.js';
import { PHOTOS } from './part1/photos.js';
import { ITEMS, BY_ID, READING, CITIES, CITY_BY_ID } from './content.js';

export const INTERVALS = [0, 1, 3, 7, 14, 30, 60, 120];
export const MAX_BOX = INTERVALS.length - 1;
export const LONG_BOX = 4;
const KNOWN_BOX = 6;
const PIC_REST = 21;

/**
 * 學習速度。sets 一天大約練幾組（一組約 10 分鐘）；nw 每天新內容；rev 複習積到多少就先減少新的；scan 快篩一輪幾個字。
 * 新內容和複習量要一起放大，只加新的會讓複習越積越多，最後反而被迫停下來。
 */
export const PACE = {
  easy: { name: '輕鬆', sets: 1, nw: 8, rev: 25, scan: 20 },
  fast: { name: '加速', sets: 2, nw: 18, rev: 50, scan: 30 },
  sprint: { name: '衝刺', sets: 3, nw: 30, rev: 80, scan: 40 },
};
export const pace = () => PACE[state.settings.pace] || PACE.fast;
/** 幾秒內答對算「反射性就會」。 */
export const FAST_MS = 6000;

export function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * 記錄一次作答。
 * mode: 'new' 第一次學 | 'check' 低等級快速抽考 | 'review' 到期複習 | 'practice' 自由練習 | 'relearn' 同一輪答錯重來（不計分）
 * result: 'right' | 'close'（拼字差一點）| 'wrong'
 * fast: 很快就答對，而且這個字從來沒錯過 → 多跳一格，少考一次。每個字最多跳到第 3 格（7 天），
 *       之後一律照正常間隔走，避免猜對的字太久沒有再考。
 */
export function apply(id, result, mode, fast = false) {
  const t = today();
  let r = state.items[id];
  const before = r ? r.b : 0;
  if (mode === 'relearn' || mode === 'none') return { before, after: before };
  const lg = logDay(t);
  const it = BY_ID.get(id);
  lg.a++;
  if (result === 'right') lg.c++;
  if (!r) {
    if (mode === 'check') proof(id, result === 'right');
    r = state.items[id] = { b: 0, due: t, n: 0, c: 0, l: 0, last: 0, first: t, w: 0, a: ability() };
    if (mode !== 'check') { mode = 'new'; if (it?.kind !== 'listening') lg.nw++; } // 聽力題不佔每天新單字的名額
  }
  const gap = r.last ? t - r.last : 0;
  const isDue = r.b === 0 || r.due <= t;
  r.n++;
  if (result === 'right') r.c++;

  if (mode === 'new') {
    r.b = 1; r.due = t + 1;
    if (result !== 'right') r.l++;
  } else if (mode === 'check') {
    if (result === 'right') { r.b = 2; r.due = t + INTERVALS[2]; }
    else { r.b = 1; r.due = t + 1; r.l++; }
  } else if (isDue) {
    if (gap >= 7) { lg.lr++; if (result === 'right') lg.lc++; }
    if (result === 'right') {
      if (r.k && r.b === 3 && r.l === 0) {
        r.b = KNOWN_BOX; // 本來就會，隔一週又答對：60 天後再看一次就好，把時間留給生字
      } else {
        const skip = fast && r.l === 0 && r.b === 1 ? 1 : 0;
        r.b = Math.min(MAX_BOX, r.b + 1 + skip);
      }
      r.due = t + INTERVALS[r.b];
    }
    else if (result === 'close') { r.due = t + 1; }
    else {
      // 已經記過一週以上的字，忘了也比全新的字容易撿回來：退到第 2 格，明天先再看一次
      r.b = r.b >= LONG_BOX ? 2 : 1; r.due = t + 1; r.l++;
    }
  } else if (result === 'wrong') {
    r.b = Math.max(1, r.b - 1); r.due = t + 1; r.l++;
  }
  // 看圖題記得圖就會答，隔天再考沒有意義：答對至少隔 3 週，答錯隔 3 天
  if (it?.pic) r.due = Math.max(r.due, t + (result === 'right' ? PIC_REST : 3));
  r.last = t;
  r.w = result === 'right' ? 0 : 1;
  return { before, after: r.b };
}

/**
 * 「早就會了／太簡單」：不用再慢慢從第 1 格爬。直接放到第 3 格，一週後考拼字；
 * 拼得出來就升到「長期記住」，拼不出來就回到第 1 格重新學。（還是要證明，不是自己說了算）
 */
export function markKnown(id) {
  const t = today();
  const r = state.items[id] || (state.items[id] = { b: 0, due: t, n: 0, c: 0, l: 0, last: 0, first: t, w: 0 });
  r.b = Math.max(r.b, 3);
  r.due = t + INTERVALS[3];
  r.last = t;
  r.w = 0;
  r.k = 1;
}

/** 沒教過就直接考的題目，一級一級記「考了幾題、對幾題」。這才看得出本來的程度。 */
function proof(id, right) {
  const lv = BY_ID.get(id)?.lv;
  if (!(lv >= 1 && lv <= 5)) return;
  const p = state.proof[lv] || (state.proof[lv] = { n: 0, c: 0 });
  p.n++; if (right) p.c++;
  if (p.n >= 60) { p.n /= 2; p.c /= 2; } // 舊的成績慢慢淡掉
}

/**
 * 證明過的程度 1–5，用來算金幣（不影響學習內容）。看最近兩次實力測驗、通過的升級考，
 * 還有沒教過就答對的比例：某一級考過 25 題以上、答對九成，就當作已經高過那一級。
 * 自己在設定裡改的等級不算，不然隨便選就能多拿錢。
 */
export function ability() {
  let a = 1;
  for (const x of state.tests.filter((x) => x.kind === 'placement').slice(-2)) a = Math.max(a, x.level || 1);
  for (const x of state.tests) if (x.kind === 'levelup' && x.passed) a = Math.max(a, x.from + 1);
  for (let lv = 1; lv < 5; lv++) { const p = state.proof[lv]; if (p && p.n >= 25 && p.c / p.n >= 0.9) a = Math.max(a, lv + 1); }
  return Math.min(5, a);
}
/** 這個字算錢時用的程度：學它的時候還不會，之後進步了，複習還是照原本的價錢。 */
export const fairLevel = (r) => Math.min(ability(), r?.a || 5);

/**
 * 快篩：一題定生死。答對 → 當作早就會了（一週後用拼字確認）；答錯或不確定 → 從明天開始正式學。
 * 快篩抓出來的生字也算今天的新內容，這樣複習量不會爆掉。
 */
export function applyScan(id, right) {
  if (state.items[id]) return;
  const t = today();
  const lg = logDay(t);
  lg.a++;
  lg.sc = (lg.sc || 0) + 1;
  proof(id, right);
  const a = ability();
  if (right) { lg.c++; markKnown(id); Object.assign(state.items[id], { n: 1, c: 1, k: 2, a }); return; } // k:2＝快篩認出來的
  lg.nw++;
  state.items[id] = { b: 1, due: t + 1, n: 1, c: 0, l: 0, last: t, first: t, w: 1, a };
}

/** 快篩還沒看過的字：目前等級和更簡單的先掃，掃完才往上一級。 */
export function scanPool() {
  const un = ITEMS.filter((it) => it.kind === 'vocab' && !it.city && !state.items[it.id]);
  const cur = un.filter((it) => it.lv <= state.level);
  return cur.length ? cur : un.filter((it) => it.lv === state.level + 1);
}
export function buildScan(n = pace().scan) {
  return wsample(scanPool(), n).map((it) => ({ t: 'q', id: it.id, mode: 'scan', kind: 'cloze-mc' }));
}

/** 照最近 14 天的實際速度，推估學完目前等級（含以下）的單字和句子還要幾天。資料不到 3 天就不估。 */
export function forecast() {
  const t = today();
  const target = ITEMS.filter((it) => it.lv <= state.level && !it.city && !it.topic);
  const left = target.filter((it) => !state.items[it.id]).length;
  let first = Infinity, seen = 0, days = 0;
  for (const it of target) { const r = state.items[it.id]; if (r && r.first > t - 14) { seen++; first = Math.min(first, r.first); } }
  for (let d = t - 13; d <= t; d++) if (state.log[d]?.a) days++;
  const span = first === Infinity ? 0 : t - first + 1;
  if (days < 3 || !seen) return { left, perDay: null, daysLeft: null };
  const perDay = seen / Math.max(span, 3);
  return { left, perDay, daysLeft: Math.ceil(left / perDay) };
}

/**
 * 收下在花園（釣魚）答的題目。學過的照複習或練習算；沒看過的當快速抽考：答對 3 天後再考，答錯明天開始學。
 * 花園只寫進信箱，不直接改學習紀錄，兩邊同時開著也不會互相蓋掉。
 */
const INBOX = 'eng-inbox-v1';
export function takeInbox() {
  let list = [];
  try { list = JSON.parse(localStorage.getItem(INBOX)) || []; if (list.length) localStorage.removeItem(INBOX); } catch (e) { return 0; }
  let n = 0;
  for (const x of Array.isArray(list) ? list : []) {
    if (!BY_ID.has(x?.id)) continue;
    const r = state.items[x.id];
    apply(x.id, x.ok ? 'right' : 'wrong', !r ? 'check' : r.due <= today() ? 'review' : 'practice');
    if (x.ms > 0) addTime(x.ms, 60);
    n++;
  }
  return n;
}

export function applyReading(pid, right) {
  const rec = state.reading[pid] || (state.reading[pid] = { n: 0, c: 0, last: 0 });
  rec.n++;
  if (right) rec.c++;
  rec.last = today();
  const lg = logDay();
  lg.a++;
  if (right) lg.c++;
}

const ALL = () => true;
/** 每日任務挑新內容時不拿城市關卡的內容（那些留給「世界旅程」去闖關）。 */
const DAILY_NEW = (it) => !it.city && it.kind !== 'listening'; // 聽力由 pickListen 固定出，不和幾千個單字一起抽籤
/** 每張圖最近一次出現是哪一天（同一張圖有好幾題，一起算）。 */
function shotDays() {
  const m = {};
  for (const it of ITEMS) if (it.pic && state.items[it.id]) m[it.shot] = Math.max(m[it.shot] || 0, state.items[it.id].last);
  return m;
}
export function dueList(filter = ALL, day = today()) {
  const seen = shotDays();
  // 剛出現過的圖先休息：答對過的隔一週、答錯的隔 3 天，才可能再出現
  const rested = (it, r) => !it.pic || day - seen[it.shot] >= (r.w ? 3 : 7);
  return Object.entries(state.items)
    .filter(([id, r]) => r.due <= day && BY_ID.has(id) && filter(BY_ID.get(id)) && rested(BY_ID.get(id), r))
    .sort((a, b) => a[1].due - b[1].due || a[1].b - b[1].b)
    .map(([id]) => id);
}
export const dueOn = (day) => dueList(ALL, day).length;

const FOCUS = {
  balanced: {},
  toeic: { b: 2, g: 2, e: 1.5, l: 2 },
  travel: { v: 3 },
  mice: { m: 2.5, e: 2 },
};
/** 在花園撿到、還沒學的單字：優先排進新內容。 */
let met = new Set();
function readMet() { try { met = new Set(JSON.parse(localStorage.getItem('eng-met-v1')) || []); } catch (e) { met = new Set(); } }
const weight = (it) => ((FOCUS[state.settings.focus] || {})[it.tag] || 1) * (met.has(it.id) ? 30 : 1);

function wsample(arr, k) {
  if (k <= 0) return [];
  return arr
    .map((it) => ({ it, key: Math.pow(Math.random(), 1 / weight(it)) }))
    .sort((a, b) => b.key - a.key)
    .slice(0, k)
    .map((x) => x.it);
}

/** 今天還能學幾個新的（複習太多時自動減量，避免越積越多）。 */
export function newAllowance() {
  const { nw: per, rev } = pace();
  let n = per - logDay().nw;
  const due = dueList().length;
  if (due > rev * 2.4) n = 0;
  else if (due > rev * 1.4) n = Math.min(n, Math.ceil(per / 2));
  return Math.max(0, n);
}

/**
 * 挑新內容：以目前等級為主；低於目前等級的用「快速抽考」(check)，會的直接跳過。
 * 目前等級學完了就預習下一級。
 */
export function pickNew(nNew, nCheck, filter = ALL) {
  readMet();
  const L = state.level;
  const unseen = ITEMS.filter((it) => !state.items[it.id] && filter(it));
  const lower = unseen.filter((it) => it.lv < L);
  const cur = unseen.filter((it) => it.lv === L);
  const next = unseen.filter((it) => it.lv === L + 1);
  const out = wsample(lower, nCheck).map((it) => ({ id: it.id, mode: 'check' }));
  const fresh = wsample(cur, nNew);
  if (fresh.length < nNew) fresh.push(...wsample(next, nNew - fresh.length));
  // 低等級以外的都學完時，用低等級補
  if (fresh.length < nNew) {
    const left = lower.filter((it) => !out.some((o) => o.id === it.id));
    out.push(...wsample(left, nNew - fresh.length).map((it) => ({ id: it.id, mode: 'check' })));
  }
  out.push(...fresh.map((it) => ({ id: it.id, mode: 'new' })));
  return out;
}

/**
 * 排一輪練習：先把這輪所有的新內容預覽完（teach），看一次總表（ready），才開始出題。
 * 題目全部打散；最後預覽的幾個不會馬上考，不能靠「剛剛才看到」猜對。
 */
export function interleave(reviews, news) {
  const isCard = (n) => n.mode !== 'check' && !['grammar', 'listening'].includes(BY_ID.get(n.id).kind);
  const cards = shuffle(news.filter(isCard));
  const quiz = shuffle([...reviews, ...news.map((n) => ({ t: 'q', id: n.id, mode: n.mode }))]);
  const gap = Math.min(3, Math.floor(quiz.length / 2)); // 題目很少時，間隔跟著縮小
  const late = new Set(gap ? cards.slice(-gap).map((n) => n.id) : []);
  for (let i = 0; i < gap; i++) {
    if (!late.has(quiz[i].id)) continue;
    const j = quiz.findIndex((x, k) => k >= gap && !late.has(x.id));
    if (j > 0) [quiz[i], quiz[j]] = [quiz[j], quiz[i]];
  }
  if (!cards.length) return quiz;
  return [...cards.map((n, i) => ({ t: 'teach', id: n.id, i, of: cards.length })), { t: 'ready', ids: cards.map((n) => n.id) }, ...quiz];
}

/**
 * 每一輪固定出的聽力：看圖（Part 1）和選回應（Part 2）。先出沒做過的，等級從目前往下、再往上找；
 * 都做過了才輪到最久沒做的。同一輪的圖都不一樣，看圖題最多一題是複習；
 * 圖都看過一遍之後，再出現時會換一題沒考過的。
 */
export function pickListen(nPic, nP2) {
  const t = today(), L = state.level, rec = (it) => state.items[it.id];
  const far = (it) => (it.lv <= L ? L - it.lv : 1 + (it.lv - L) * 2) + Math.random() * 1.5;
  const got = nPic > 1 ? dueList((it) => !!it.pic).slice(0, 1).map((id) => BY_ID.get(id)) : [];
  const seen = shotDays(), shots = {};
  for (const it of ITEMS) if (it.pic && !got.some((x) => x.shot === it.shot)) (shots[it.shot] = shots[it.shot] || []).push(it);
  got.push(...Object.values(shots)
    .map((l) => ({ l, last: seen[l[0].shot] || 0, far: far(l[0]) - (PHOTOS.has(l[0].shot) ? 3 : 0) })) // 有照片的先出
    .sort((a, b) => a.last - b.last || a.far - b.far)
    .slice(0, Math.max(0, nPic - got.length))
    .map(({ l }) => l.map((it) => ({ it, last: rec(it)?.last || 0, k: far(it) })).sort((a, b) => a.last - b.last || a.k - b.k)[0].it));
  const p2 = ITEMS.filter((it) => it.kind === 'listening' && !it.pic && !(rec(it) && rec(it).due <= t)) // 到期的已經在複習裡
    .map((it) => ({ it, last: rec(it)?.last || 0, k: far(it) })).sort((a, b) => a.last - b.last || a.k - b.k).slice(0, nP2).map((x) => x.it);
  const task = (it) => ({ t: 'q', id: it.id, mode: rec(it) ? (rec(it).due <= t ? 'review' : 'practice') : it.lv < L ? 'check' : 'new' });
  return [...shuffle(got), ...shuffle(p2)].map(task);
}

// ── 一輪的時間 ──
/** 今日任務一輪大約幾秒。想多練就再練一組。 */
export const ROUND = 600;
const words = (p) => p.text.split(/\s+/).length;
const passageSecs = (p) => words(p) / (p.lines ? 2.3 : 2.6) + p.qs.length * 11;
/** 每一種題目大約要幾秒（含看解說）。估得不準沒關係，會用自己實際的速度修正（state.speed）。 */
function secsOf(x) {
  if (x.t === 'teach') return 7;
  if (x.t === 'ready') return 10;
  if (x.t === 'skill') return x.k === 'd' ? 40 : 12;
  if (x.t === 'read') { const p = READING.find((r) => r.id === x.pid); return passageSecs(p) / p.qs.length; }
  const it = BY_ID.get(x.id);
  return it.pic ? 28 : it.kind === 'listening' ? 15 : it.kind === 'vocab' ? 10 : 14;
}
export const roundSecs = (tasks) => tasks.reduce((n, x) => n + secsOf(x), 0);
export const speed = () => Math.min(1.8, Math.max(0.6, Number(state.speed) || 1));
/** 做完一輪，用實際花的時間慢慢修正自己的速度。 */
export function learnSpeed(est, sec) {
  if (est > 120 && sec > 60) state.speed = +(speed() * 0.7 + Math.min(1.8, Math.max(0.6, sec / est)) * 0.3).toFixed(3);
}

export function pickReading(force = false, kind = '', max = Infinity) {
  const t = today();
  const recs = Object.values(state.reading);
  const lastAny = recs.reduce((m, r) => Math.max(m, r.last || 0), 0);
  if (!force && lastAny && t - lastAny < 1) return null;
  const L = state.level;
  const { sound } = state.settings;
  let pool = READING.filter((p) => p.lv <= L + (force ? 1 : 0) && (kind === 'talk' ? p.lines : kind === 'read' ? !p.lines && !p.doc : kind ? p.kind === kind : sound || !p.lines));
  const short = pool.filter((p) => passageSecs(p) <= max);
  if (short.length) pool = short;
  if (!pool.length) return null;
  const score = (p) => {
    const r = state.reading[p.id];
    return (r ? r.n * 10 + (r.last || 0) / 1e5 : 0) - (p.lv === L ? 5 : 0) + Math.random();
  };
  return [...pool].sort((a, b) => score(a) - score(b))[0];
}

/**
 * 今日任務的一輪：約 10 分鐘。固定有看圖 3 題、選回應 2 題、一段短對話或一篇閱讀（輪流）、聽寫和跟讀各 1；
 * 剩下的時間給新單字和到期的複習。複習越多，新單字越少。
 */
function buildRound() {
  const due = dueList((it) => !it.pic), allow = newAllowance(), budget = ROUND / speed();
  const listen = pickListen(3, 2), skill = [...pickSkill('d', 1), ...pickSkill('s', 1)];
  const talk = state.settings.sound && (today() + (logDay().s || 0)) % 2 === 0;
  const passage = (kind, max) => { const p = pickReading(true, kind, max); return p ? p.qs.map((_, qi) => ({ t: 'read', pid: p.id, qi })) : []; };
  const paper = () => (Math.random() < 0.5 ? 'doc' : 'read'); // 圖形閱讀和一般短文各半
  const read = passage(talk ? 'talk' : paper(), 170);
  const CHK = 2, NEW = 18.5, REV = 11.5; // 新的：預覽＋考一次；都含一點答錯重考的時間
  let left = budget - roundSecs([...listen, ...skill, ...read]) - 10 - CHK * REV;
  let nw = Math.min(allow, due.length >= 60 ? 2 : due.length >= 30 ? 4 : due.length >= 15 ? 6 : 8, Math.max(2, Math.floor(left / NEW)));
  left -= nw * NEW;
  const rev = Math.min(due.length, Math.max(6, Math.floor(left / REV)));
  left -= rev * REV;
  const extra = Math.max(0, Math.min(allow - nw, 4, Math.floor(left / NEW))); // 複習不多的日子，多學幾個
  nw += extra; left -= extra * NEW;
  if (left > 60 && state.settings.sound) read.push(...passage(talk ? paper() : 'talk', left + 30)); // 還有時間：閱讀和對話都做
  return { due, nw, rev, chk: CHK, listen, tail: [...read, ...skill] };
}

/** 每日任務。type: daily 一輪約 10 分鐘 | quick 快速 5 分鐘 | night 睡前 */
export function buildDaily(type) {
  const cfg = type === 'daily' ? buildRound() : {
    due: dueList((it) => !it.pic), tail: [],
    ...(type === 'quick' ? { rev: 12, nw: Math.min(3, newAllowance()), chk: 1, listen: pickListen(1, 1) } : { rev: 15, nw: 0, chk: 0, listen: [] }),
  };
  let reviews = shuffle(cfg.due.slice(0, cfg.rev).map((id) => ({ t: 'q', id, mode: 'review' })));
  if (type === 'night' && !reviews.length) {
    // 沒有到期的：溫習最近學的
    reviews = Object.entries(state.items)
      .filter(([id, r]) => BY_ID.has(id) && !BY_ID.get(id).pic && r.b < LONG_BOX)
      .sort((a, b) => b[1].last - a[1].last)
      .slice(0, 10)
      .map(([id]) => ({ t: 'q', id, mode: 'practice' }));
  }
  const tasks = interleave(reviews, pickNew(cfg.nw, cfg.chk, DAILY_NEW));
  // 聽力排在預覽完之後、單字題之前：每輪一定做得到，也讓剛預覽的單字隔一段時間才考
  const at = tasks.findIndex((x) => x.t === 'q');
  tasks.splice(at < 0 ? tasks.length : at, 0, ...cfg.listen);
  return [...tasks, ...cfg.tail];
}

/** 整句聽寫（d）和跟讀（s）：只用學過的內容，做得少的先出現。不影響單字本身的複習時間。 */
const sentenceOf = (it) => (it.kind === 'vocab' ? it.ex : it.kind === 'phrase' ? it.en : it.kind === 'listening' ? it.q : '').replace(/[{}]/g, '');
export function skillPool(k) {
  const max = k === 'd' ? 10 : 16;
  return Object.keys(state.items).filter((id) => {
    const it = BY_ID.get(id); if (!it) return false;
    const s = sentenceOf(it), n = s.split(/\s+/).length;
    return s && n >= 4 && n <= max && !/\d/.test(s);
  });
}
export function pickSkill(k, n) {
  const { sound, typing } = state.settings;
  if (!sound || (k === 'd' && !typing)) return [];
  const done = (id) => state.skill[k + ':' + id] || 0;
  return shuffle(skillPool(k)).sort((a, b) => done(a) - done(b)).slice(0, n).map((id) => ({ t: 'skill', k, id }));
}
export function applySkill(k, id, right) {
  const lg = logDay();
  if (k === 'd') { lg.a++; if (right) lg.c++; }
  lg[k === 'd' ? 'di' : 'sh'] = (lg[k === 'd' ? 'di' : 'sh'] || 0) + 1;
  if (right) state.skill[k + ':' + id] = (state.skill[k + ':' + id] || 0) + 1;
}

const PICS = (it) => !!it.pic;
export const CATS = [
  { id: 'travel', icon: '✈️', name: '旅遊英文', desc: '所有旅遊單字與句子', filter: (it) => it.tag === 'v' },
  { id: 'mice', icon: '🎪', name: '會展英文', desc: '攤位接待・現場溝通', filter: (it) => (it.kind === 'phrase' && it.scene === 'mice') || (it.kind === 'vocab' && it.tag === 'm') },
  { id: 'email', icon: '✉️', name: '商務書信', desc: 'Email 常用句', filter: (it) => it.kind === 'phrase' && it.scene === 'email' },
  { id: 'vocab', icon: '📘', name: '多益單字', desc: '依等級出題', filter: (it) => it.kind === 'vocab' && !it.topic && !it.city && it.tag !== 'n' && it.tag !== 'd' },
  { id: 'life', icon: '🌱', name: '生活與時事', desc: '新聞、健康、自然、家庭', filter: (it) => it.tag === 'd' },
  { id: 'voa', icon: '🗞️', name: 'VOA 單字', desc: '科學・歷史・人物', filter: (it) => it.tag === 'n' },
  { id: 'picture', icon: '🖼️', name: '看圖聽力', desc: 'Part 1 題型', filter: PICS },
  { id: 'listening', icon: '🎧', name: '聽力 Part 2', desc: '聽問句，選回應', filter: (it) => it.kind === 'listening' && !it.pic },
  { id: 'grammar', icon: '🧩', name: '文法快問', desc: 'Part 5 題型', filter: (it) => it.kind === 'grammar' },
];

/** 由淺入深挑新內容（不看目前等級）：情境練習用，最基本的救命句先學。 */
export function pickEasy(n, filter = ALL) {
  return shuffle(ITEMS.filter((it) => !state.items[it.id] && filter(it)))
    .sort((a, b) => a.lv - b.lv)
    .slice(0, n)
    // 比目前等級簡單的：先考再說（快速抽考），會的直接跳過，不用看教學卡
    .map((it) => ({ id: it.id, mode: it.lv < state.level ? 'check' : 'new' }));
}

/**
 * 自由練習：先到期的，再新的（最多 5 個），不夠就拿學過的來練。
 * easyFirst：新內容從 L1 開始挑（獨旅情境用）。
 */
export function buildPractice(filter, size = 10, easyFirst = false) {
  if (filter === PICS) return pickListen(size, 0);
  const due = dueList(filter).slice(0, size).map((id) => ({ t: 'q', id, mode: 'review' }));
  const room = size - due.length;
  const nNew = Math.min(room, 5);
  const news = room > 0 ? (easyFirst ? pickEasy(nNew, filter) : pickNew(nNew, 0, filter)) : [];
  const count = due.length + news.length;
  let extra = [];
  if (count < size) {
    const used = new Set([...due, ...news].map((x) => x.id));
    extra = Object.entries(state.items)
      .filter(([id]) => BY_ID.has(id) && !used.has(id) && filter(BY_ID.get(id)))
      .sort((a, b) => a[1].b - b[1].b || b[1].l - a[1].l)
      .slice(0, size - count)
      .map(([id]) => ({ t: 'q', id, mode: 'practice' }));
  }
  return interleave([...due, ...extra], news);
}

export function mistakes() {
  return Object.entries(state.items)
    .filter(([id, r]) => BY_ID.has(id) && r.l > 0)
    .sort((a, b) => b[1].w - a[1].w || b[1].l - a[1].l || b[1].last - a[1].last)
    .map(([id]) => id);
}

export function memoryStats(filter = ALL) {
  const s = { short: 0, mid: 0, long: 0, seen: 0, total: 0 };
  for (const it of ITEMS) {
    if (!filter(it)) continue;
    s.total++;
    const r = state.items[it.id];
    if (!r) continue;
    s.seen++;
    if (r.b >= LONG_BOX) s.long++;
    else if (r.b >= 2) s.mid++;
    else s.short++;
  }
  return s;
}

/** 隔週複習答對率：只看「距離上次作答 ≥ 7 天」的到期複習。 */
export function retention(days = 30) {
  const t = today();
  let lr = 0, lc = 0;
  for (let d = t - days + 1; d <= t; d++) {
    const l = state.log[d];
    if (l) { lr += l.lr || 0; lc += l.lc || 0; }
  }
  return { lr, lc, rate: lr ? lc / lr : null };
}

/** 升級準備度：目前等級的單字與句子，有幾成已撐過 3 天以上的間隔（b ≥ 3）。 */
export function levelReadiness(L = state.level) {
  // 獨旅情境另外計算，不影響多益等級的升級進度
  const items = ITEMS.filter((it) => it.lv === L && (it.kind === 'vocab' || it.kind === 'phrase') && !it.topic && !it.city);
  const ok = items.filter((it) => (state.items[it.id]?.b || 0) >= 3).length;
  // 每一級的內容很多（數百個），所以目標是「60%，但最多 200 個」撐過 3 天以上，不用全部學完才能升級。
  const target = Math.max(1, Math.min(Math.round(items.length * 0.6), 200));
  return { ok, total: items.length, target, ratio: Math.min(1, ok / target) };
}

const isActive = (l) => !!l && (l.s >= 1 || l.a + (l.sh || 0) >= 10);

export function weekInfo() {
  const t = today();
  const start = t - ((weekday(t) + 6) % 7); // Monday
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = start + i;
    days.push({ d, active: isActive(state.log[d]), today: d === t, future: d > t });
  }
  return { days, count: days.filter((x) => x.active).length, goal: state.settings.weekGoal };
}

function weeksMet() {
  const goal = state.settings.weekGoal;
  const byWeek = {};
  for (const [d, l] of Object.entries(state.log)) {
    if (!isActive(l)) continue;
    const n = Number(d);
    const wk = n - ((weekday(n) + 6) % 7);
    byWeek[wk] = (byWeek[wk] || 0) + 1;
  }
  return Object.values(byWeek).filter((c) => c >= goal).length;
}

export function heatmap(weeks = 12) {
  const t = today();
  const start = t - ((weekday(t) + 6) % 7) - (weeks - 1) * 7;
  const cells = [];
  for (let d = start; d < start + weeks * 7; d++) {
    cells.push({ d, a: state.log[d]?.a || 0, future: d > t });
  }
  return cells;
}

export function totals() {
  let a = 0, c = 0, s = 0, ty = 0, nt = 0, days = 0, sec = 0;
  for (const l of Object.values(state.log)) {
    a += l.a || 0; c += l.c || 0; s += l.s || 0; ty += l.ty || 0; nt += l.nt || 0; sec += l.sec || 0;
    if (isActive(l)) days++;
  }
  const readCorrect = Object.values(state.reading).reduce((m, r) => m + (r.c || 0), 0);
  return { a, c, s, ty, nt, days, sec, readCorrect };
}

export const STAMPS = [
  { id: 'start', icon: '🛫', name: '出發', desc: '完成第一次練習', test: (c) => c.s >= 1 },
  // id 沿用舊的（已拿到的印章不會不見），名稱改成記憶里程碑，城市留給「世界旅程」
  { id: 'tokyo', icon: '🌱', name: '發芽', desc: '長期記住 20 個', test: (c) => c.long >= 20 },
  { id: 'kyoto', icon: '🌿', name: '長葉', desc: '長期記住 50 個', test: (c) => c.long >= 50 },
  { id: 'osaka', icon: '🌳', name: '成樹', desc: '長期記住 100 個', test: (c) => c.long >= 100 },
  { id: 'london', icon: '🏞️', name: '成林', desc: '長期記住 300 個', test: (c) => c.long >= 300 },
  { id: 'paris', icon: '⛰️', name: '登山', desc: '長期記住 600 個', test: (c) => c.long >= 600 },
  { id: 'rome', icon: '🏔️', name: '攻頂', desc: '長期記住 1000 個', test: (c) => c.long >= 1000 },
  { id: 'world3', icon: '🧳', name: '背包客', desc: '世界旅程通關 3 個城市', test: (c) => c.cities >= 3 },
  { id: 'world8', icon: '🌏', name: '環遊世界', desc: '世界旅程通關 8 個城市', test: (c) => c.cities >= 8 },
  { id: 'week1', icon: '📅', name: '規律旅人', desc: '達成一次每週目標', test: (c) => c.weeks >= 1 },
  { id: 'week4', icon: '🧭', name: '長途旅人', desc: '累計 4 週達成目標', test: (c) => c.weeks >= 4 },
  { id: 'lv2', icon: '🎫', name: '展場通行證', desc: '到達 L2 進階', test: (c) => c.level >= 2 },
  { id: 'lv3', icon: '🪪', name: '參展商證', desc: '到達 L3 中高', test: (c) => c.level >= 3 },
  { id: 'lv4', icon: '🎤', name: '大會講者', desc: '到達 L4 高級', test: (c) => c.level >= 4 },
  { id: 'lv5', icon: '🏅', name: '金色證書', desc: '到達 L5 金色', test: (c) => c.level >= 5 },
  { id: 'typist', icon: '⌨️', name: '打字達人', desc: '拼字題答對 50 次', test: (c) => c.ty >= 50 },
  { id: 'night', icon: '🌙', name: '夜讀者', desc: '完成 7 次睡前複習', test: (c) => c.nt >= 7 },
  { id: 'reader', icon: '📰', name: '讀報人', desc: '閱讀題答對 20 題', test: (c) => c.readCorrect >= 20 },
];

export function checkStamps() {
  const c = { ...totals(), long: memoryStats().long, weeks: weeksMet(), level: state.level, cities: Object.values(state.world).filter((w) => w.cleared).length };
  const fresh = [];
  for (const st of STAMPS) {
    if (!state.stamps[st.id] && st.test(c)) {
      state.stamps[st.id] = today();
      fresh.push(st);
    }
  }
  return fresh;
}

// ───────── 世界旅程 ─────────
export const cityFilter = (id) => (it) => it.city === id;

/**
 * 每個城市最多 3 顆星：
 * ★ 城市挑戰答對 80% 以上（通關）
 * ★★ 通關，而且這站的內容全部「鞏固中」以上（撐過 3 天）
 * ★★★ 通關，而且全部「長期記住」（隔一週還會）——騙不了人
 */
export function cityStatus(id) {
  const m = memoryStats(cityFilter(id));
  const w = state.world[id] || {};
  const stars = !w.cleared ? 0 : m.long === m.total ? 3 : m.mid + m.long === m.total ? 2 : 1;
  return { ...m, stars, best: w.best || 0, cleared: w.cleared || 0, order: w.order || 0 };
}

/** 通關順序（畫航線用）。 */
export function clearedRoute() {
  return CITIES.filter((c) => state.world[c.id]?.cleared)
    .sort((a, b) => state.world[a.id].order - state.world[b.id].order);
}

/** 建議的下一站：還沒通關、照路線順序的第一個。 */
export const nextCity = () => CITIES.find((c) => !state.world[c.id]?.cleared) || null;

/** 記錄城市挑戰成績。回傳是否第一次通關。 */
export function recordCity(id, acc) {
  const w = state.world[id] || (state.world[id] = {});
  w.best = Math.max(w.best || 0, acc);
  if (acc >= 0.8 && !w.cleared) {
    w.cleared = today();
    w.order = Object.values(state.world).filter((x) => x.cleared).length;
    return true;
  }
  return false;
}

/** 城市挑戰：這站的內容 10 題，全英文（填空選字、拼字、排句子、聽句子）。 */
export function cityExamTasks(id, typing, sound = true) {
  const items = shuffle(ITEMS.filter(cityFilter(id))).slice(0, 10);
  const vk = ['cloze-mc', typing ? 'type-word' : 'cloze-mc', 'cloze-mc'];
  const pk = ['order', typing ? 'ph-type' : 'order', sound ? 'ph-hear' : 'order'];
  let vi = 0, pi = 0;
  return items.map((it) => ({ t: 'q', id: it.id, mode: 'practice', kind: it.kind === 'vocab' ? vk[vi++ % vk.length] : pk[pi++ % pk.length] }));
}
export { CITY_BY_ID };
