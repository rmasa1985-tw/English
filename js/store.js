// 學習紀錄存在手機瀏覽器的 localStorage（只在這支手機上）。
const KEY = 'eng-pwa-v1';

export const DEFAULT_SETTINGS = {
  pace: 'fast',      // easy | fast | sprint（見 srs.js 的 PACE）
  focus: 'balanced', // balanced | toeic | travel | mice
  voice: '',         // 語音名稱（空白＝自動）
  rate: 0.9,         // 語速
  autoSpeak: true,   // 自動朗讀
  sound: true,       // 聽力題（沒戴耳機可關）
  typing: true,      // 拼字題
  theme: 'auto',     // auto | light | dark
  weekGoal: 5,       // 每週目標天數
  tipHidden: false,  // 不再顯示「加入主畫面」提示
};

/** 學習日編號。凌晨 4 點前算前一天（睡前過了午夜還是算當天）。 */
export function today(d = new Date()) {
  const t = new Date(d.getTime() - 4 * 3600e3);
  return Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5);
}
export function dayDate(n) { return new Date(n * 864e5); }
export function dayLabel(n) { const d = dayDate(n); return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`; }
/** 0 = Sunday */
export function weekday(n) { return dayDate(n).getUTCDay(); }

function fresh() {
  return {
    v: 1,
    created: today(),
    onboarded: false,
    level: 1,
    estimate: null,
    tests: [],
    items: {},
    world: {},
    reading: {},
    skill: {}, // 整句聽寫 d:、跟讀 s: 各做過幾次（不影響單字的複習時間）
    log: {},
    stamps: {},
    proof: {}, // 沒教過就考的成績，每一級 {n, c}（見 srs.ability）
    paid: 1,   // 程度獎金領到第幾級
    settings: { ...DEFAULT_SETTINGS },
  };
}

function normalize(s) {
  const out = { ...fresh(), ...s };
  out.settings = { ...DEFAULT_SETTINGS, ...(s.settings || {}) };
  for (const k of ['items', 'reading', 'skill', 'log', 'stamps', 'world', 'proof']) {
    out[k] = s[k] && typeof s[k] === 'object' && !Array.isArray(s[k]) ? s[k] : {};
  }
  if (!Array.isArray(out.tests)) out.tests = [];
  out.paid = Math.min(5, Math.max(1, Number(out.paid) || 1));
  out.level = Math.min(5, Math.max(1, Number(out.level) || 1));
  return out;
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalize(JSON.parse(raw));
  } catch (e) { /* storage unavailable or corrupt: start fresh */ }
  return fresh();
}

export let state = load();

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { return false; }
}

export function logDay(d = today()) {
  if (!state.log[d]) state.log[d] = { a: 0, c: 0, nw: 0, s: 0, lr: 0, lc: 0, ty: 0, nt: 0 };
  return state.log[d];
}

/** 實際學習時間（秒）。離開座位太久的部分不算，所以每一段都有上限。 */
export function addTime(ms, cap = 60) {
  if (ms > 0) logDay().sec = (logDay().sec || 0) + Math.min(cap, Math.round(ms / 1000));
}

// 花園和錢包跟著英文進度一起備份，換手機只要搬一個檔案
const GARDEN = 'seaside-garden-v1', WALLET = 'seaside-wallet-v1', MET = 'eng-met-v1', PET = 'seaside-pet-pack-v1';
const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const plain = (o) => !!o && typeof o === 'object' && !Array.isArray(o);

export function exportJSON() {
  return JSON.stringify({ app: 'eng-pwa', exported: new Date().toISOString(), state, garden: get(GARDEN), wallet: get(WALLET), met: get(MET), pet: get(PET) });
}

export function importJSON(text) {
  const o = JSON.parse(text);
  const pet = (p) => plain(p) && typeof p.k === 'string' && typeof p.name === 'string' && Array.isArray(p.dirs) && p.dirs.length === 8 && put(PET, p);
  if (o && o.app === 'garden-pet') { // 花園的寵物檔：只裝寵物，不動學習紀錄
    if (!pet(o.pet)) throw new Error('寵物檔讀不懂');
    return { pet: o.pet.name };
  }
  const s = o && o.state ? o.state : o;
  if (!s || typeof s !== 'object' || typeof s.items !== 'object') throw new Error('檔案格式不符');
  state = normalize(s);
  save();
  // 舊的備份檔沒有花園，就不動這支手機上的花園
  const w = o.wallet, g = o.garden;
  if (plain(g) && g.v === 1 && plain(g.items)) {
    const now = get(GARDEN);
    if (now) put(GARDEN + '-reset', now); // 原本的花園留一份，花園「玩法」裡可以換回來
    put(GARDEN, g);
  }
  if (plain(w) && typeof w.id === 'string' && w.in >= 0) {
    const old = get(WALLET);
    put(WALLET, old && old.id === w.id ? { ...w, in: Math.max(w.in, old.in || 0), sec: Math.max(w.sec || 0, old.sec || 0) } : w);
  }
  if (Array.isArray(o.met)) put(MET, o.met);
  if (o.pet) pet(o.pet);
  return { garden: plain(g) };
}

export function resetAll() {
  state = fresh();
  save();
}
