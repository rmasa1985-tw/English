// 答對題目賺金幣，帶去「海邊像素小花園」花。以銀幣計算，10 銀幣＝1 金幣。
// 規則：越難的字給越多；同一題以前答對過越多次，給得越少。答錯不扣。
// 錢包只記「累計賺了多少」，花園自己記領到哪裡，所以不會重複領，兩邊的進度也不會互相蓋掉。
const KEY = 'seaside-wallet-v1';
const BASE = { 1: 120, 2: 200, 3: 300, 4: 450, 5: 600 };
const TIMES = [1, 0.7, 0.5, 0.3, 0.15, 0.08]; // 以前答對 0、1、2…5 次以上

const GAP = [1, 0.4, 0.15, 0.05]; // 題目比自己的程度低 0、1、2、3 級以上
/** 第一次證明自己到了某一級，一次給的獎金（銀幣）。這樣從高等級開始的人，不會輸給從 L1 慢慢爬的人。 */
export const LEVELUP = { 2: 5000, 3: 15000, 4: 30000, 5: 50000 };

/** lv：題目等級 1–5。times：這題以前答對幾次。easy：本來就會的字（快篩認出來的）。able：考試證明過的程度（srs.ability）。
 *  題目太簡單就打折；太難的最多只算高一級，不能靠亂猜難題賺錢。 */
export function reward(lv, times = 0, easy = false, able = 1) {
  const l = BASE[lv] ? lv : 2;
  const n = BASE[Math.min(l, able + 1)] * TIMES[Math.min(times, TIMES.length - 1)] * GAP[Math.min(3, Math.max(0, able - l))] * (easy ? 0.2 : 1);
  return Math.max(2, Math.round(n));
}
export const RETRY = 2; // 同一輪答錯後再答對
export const EXAM = 5; // 測驗題：不看熟悉度，固定給一點

function read() {
  try { const w = JSON.parse(localStorage.getItem(KEY)); if (w && w.id && w.in >= 0) return w; } catch (e) { /* 沒有錢包就開新的 */ }
  return { id: Math.random().toString(36).slice(2, 10), in: 0 };
}
export const earned = () => read().in;
export function earn(silver) {
  const w = read();
  w.in += silver;
  try { localStorage.setItem(KEY, JSON.stringify(w)); } catch (e) { return 0; }
  return silver;
}
/** 把累計學習時間（秒）告訴花園，用來解鎖新東西。只會變多：換手機匯入備份後也對得上。 */
export function study(sec) {
  const w = read();
  if (!(sec > (w.sec || 0))) return;
  w.sec = sec;
  try { localStorage.setItem(KEY, JSON.stringify(w)); } catch (e) { /* 存不了就下次再說 */ }
}
/** 把目前的程度告訴花園，花園的題目難度跟著走。 */
export function level(lv) {
  const w = read();
  if (w.lv === lv) return;
  w.lv = lv;
  try { localStorage.setItem(KEY, JSON.stringify(w)); } catch (e) { /* 下次再說 */ }
}
export function money(silver) {
  const g = Math.floor(silver / 10), s = silver % 10;
  return [g ? `${g.toLocaleString()} 金幣` : '', s || !g ? `${s} 銀幣` : ''].filter(Boolean).join(' ');
}
