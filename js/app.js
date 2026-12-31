import { svgOf } from './part1/scene-kit.js';
import { PHOTOS } from './part1/photos.js';
import { BY_ID, ITEMS, READING, READING_BY_ID, LEVELS, MAX_LEVEL, SCENES, TOPICS, TOPIC_BY_ID, CITIES, CITY_BY_ID, HOME, LAND, plain } from './content.js';
import { state, save, today, logDay, dayLabel, exportJSON, importJSON, resetAll, DEFAULT_SETTINGS, addTime } from './store.js';
import * as srs from './srs.js';
import { docHTML } from './docs.js';
import { heroSVG, ringSVG, confetti, partOfDay, GREET } from './hero.js';
import * as Q from './quiz.js';
import * as T from './tests.js';
import * as coins from './coins.js';
import { speak as rawSpeak, speakSeq as rawSpeakSeq, configure, englishVoices, onVoices, onSilent, canSpeak } from './speech.js';

const app = document.getElementById('app');
const nav = document.getElementById('tabs');
const root = document.documentElement;

let view = state.onboarded ? 'home' : 'welcome';
let wordsFilter = { lv: 0, kind: 'vocab' };
let tripTopic = 'flight';
let worldCity = CITIES[0].id;
let hasGarden = false;
let S = null; // 進行中的練習／測驗

// ───────── helpers ─────────
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hl = (s) => esc(s).replace(/\{([^}]+)\}/g, '<b class="key">$1</b>');
const pct = (x) => Math.round(x * 100) + '%';
const spk = (text, cls = '') => `<button class="spk ${cls}" data-act="say" data-text="${esc(text)}" aria-label="朗讀">🔊</button>`;

function speak(text) {
  if (!state.settings.sound) return;
  configure(state.settings.voice, state.settings.rate);
  rawSpeak(text);
}
function sayForced(text) { configure(state.settings.voice, state.settings.rate); rawSpeak(text); }
function playLines(q, rate = state.settings.rate) { configure(state.settings.voice, rate); rawSpeakSeq(q.lines, rate, q.second); }
function speakSeq(list, rate, who) { configure(state.settings.voice, state.settings.rate); rawSpeakSeq(list, rate, who, nowSaying); } // who：每一句是第幾個人唸的。一定要傳下去，不然選項的聲音會不一樣

/** 全部重聽的時候，把正在唸的那一列亮起來。n 是第幾句，-1 是唸完了。 */
function nowSaying(n) {
  const rows = app.querySelectorAll('[data-line]');
  rows.forEach((el) => el.classList.toggle('saying', +el.dataset.line === n));
}

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.append(el);
  setTimeout(() => el.remove(), 2600);
}

function fmtDate() {
  const d = new Date();
  const w = '日一二三四五六'[d.getDay()];
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日 星期${w}`;
}

function applyTheme() {
  const th = state.settings.theme;
  if (th === 'auto') delete root.dataset.theme; else root.dataset.theme = th;
}

const isStandalone = () => window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;

// ───────── render ─────────
function render() {
  applyTheme();
  if (S) return;
  nav.hidden = view === 'welcome';
  const parent = { words: 'practice', trip: 'world', topic: 'world', city: 'world' }[view] || view;
  nav.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.v === parent));
  const fn = { welcome: vWelcome, home: vHome, practice: vPractice, words: vWords, trip: vTrip, topic: vTopic, world: vWorld, city: vCity, tests: vTests, me: vMe }[view] || vHome;
  app.innerHTML = fn();
  gardenIcon();
  window.scrollTo(0, 0);
}
/** 每一頁的右上角放一個小圖案，點了去花園。花園的右上角是「練英文」，兩邊互相切換。 */
function gardenIcon() {
  const top = hasGarden && !S && app.querySelector('.top');
  if (top && !top.querySelector('.togarden')) top.insertAdjacentHTML('beforeend', '<a class="togarden" href="./garden/" aria-label="去花園" title="去花園">🏡</a>');
}

// 在 LINE、FB、IG 裡面打開：可能沒有聲音，也不能加入主畫面，紀錄還會和 Safari 分開
const inLine = /\bLine\/\d/i.test(navigator.userAgent), inOther = /FBAN|FBAV|Instagram|MicroMessenger/i.test(navigator.userAgent);
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent), browserName = isIOS ? 'Safari' : '瀏覽器';
function outHTML() {
  if (!inLine && !inOther) return '';
  const did = Object.keys(state.items).length > 0;
  return `<div class="out"><b>你是在${inLine ? ' LINE ' : '別的 App '}裡面打開的</b><span>這裡可能沒有聲音，也不能加入主畫面。</span>${inLine
    ? `<a class="btn" href="${location.origin}${location.pathname}?openExternalBrowser=1">改用 ${browserName} 打開</a>`
    : `<span>請點畫面角落的選單，選「用${isIOS ? ' Safari' : '瀏覽器'}打開」。</span>`}<small class="muted">${did ? '在這裡練過的紀錄不會跟過去，剛開始練的話，直接換過去就好。' : '兩邊的紀錄是分開的，一開始就換過去最好。'}</small></div>`;
}
function hushTip() {
  if (state.settings.sound || !state.settings.hush || !canSpeak()) return '';
  return '<div class="tip"><span>🔇 聽力題先關著。方便聽的時候再打開。</span><button class="btn ghost" data-act="listen-on">打開</button></div>';
}
/** 聽不到聲音的說明。靜音模式網頁偵測不到，只能請使用者自己看。 */
function soundHelp() {
  document.getElementById('nosound')?.remove();
  const d = document.createElement('dialog'), out = outHTML();
  d.id = 'nosound';
  d.innerHTML = `<h3>🔇 聽不到聲音？</h3>${out}
    ${out ? '<p class="muted small">還是想在這裡用，就檢查這幾項：</p>' : ''}
    <ol><li><b>關掉靜音模式</b>${isIOS ? '：看手機側邊的靜音開關，或打開控制中心點鈴鐺圖示' : ''}</li><li><b>把音量調大</b>：點「再試一次」後，馬上按手機側邊的音量鍵</li><li><b>看看有沒有連著藍牙耳機</b>，聲音可能跑到那裡去了</li></ol>
    <button class="btn wide" data-act="sound-try">🔊 再試一次</button>
    ${S ? '<button class="btn ghost wide" data-act="no-listen">現在不方便聽，先跳過聽力題</button>' : ''}
    <button class="btn ghost wide" data-act="sound-close">關閉</button>`;
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
}
/** 關掉聽力題，正在做的這次也換掉：能改成用看的就改，不能的就拿掉。不算答錯。 */
function noListen() {
  state.settings.sound = false; state.settings.hush = true;
  save();
  document.getElementById('nosound')?.close();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  toast('聽力題先關掉了，首頁可以再打開');
  if (!S) { render(); return; }
  if (S.gen) S.gen.mute?.();
  const now = !S.answered && S.cur?.q?.listen;
  if (S.queue.length) {
    const at = now ? S.pos - 1 : S.pos;
    const rest = S.queue.slice(at).filter((x) => x.t !== 'skill' && !(x.t === 'read' && READING_BY_ID.get(x.pid)?.lines));
    for (const x of rest) if (x.q?.listen && !S.gen) delete x.q;
    S.queue = [...S.queue.slice(0, at), ...rest]; S.pos = at;
  }
  if (now) nextTask();
}
const NOSOUND = '<button class="nosound" data-act="sound-help">聽不到聲音？</button>';

function vWelcome() {
  return `
  ${outHTML()}
  <section class="welcome">
    <div class="hero-emoji">🧳</div>
    <h1>英文再出發</h1>
    <p class="lead">每天 10 分鐘，把英文一點一點找回來。</p>
    <ol class="steps">
      <li><b>先測程度</b><span>30 題自適應測驗，扣掉猜對的機率，估出你現在的多益分數區間與起點等級。</span></li>
      <li><b>照你的進度學</b><span>系統每天安排「要複習的」＋「新的」，複習太多時自動少給新的。</span></li>
      <li><b>真的記住才算數</b><span>同一個字會在 1、3、7、14、30 天後回來考你，而且越來越難。隔一週還拼得出來，才算「長期記住」。</span></li>
    </ol>
    <button class="btn big" data-act="placement">開始實力測驗（約 12 分鐘）</button>
    <button class="btn ghost wide" data-act="skip-onboard">先跳過，從 L1 基礎開始</button>
    <p class="muted small center">學習紀錄只存在這支手機裡，可以在「我的」匯出備份。</p>
  </section>`;
}

function dailyPhrase() {
  const pool = ITEMS.filter((it) => it.kind === 'phrase' && it.lv <= state.level);
  return pool[today() % pool.length];
}

function installTip() {
  if (isStandalone() || state.settings.tipHidden) return '';
  return `<div class="tip"><span>📲 在 Safari（或 Chrome）點 <b>分享</b> → <b>加入主畫面</b>，就能像 App 一樣全螢幕、離線使用。之後都從主畫面圖示打開，進度才會在同一個地方。</span><button class="x" data-act="hide-tip" aria-label="關閉">✕</button></div>`;
}

/** 學習里程：時數、長期記住的字、測驗分數放在一起看，時數高不等於實力。
    725 小時：Saegusa（1985）估計從 550 分到 850 分要的時數，研究對象是日本大學生，只當參考。 */
const MILES = [100, 300, 500, 725], GOLD = 860;
function hoursCard() {
  const sec = srs.totals().sec, h = sec / 3600, mem = srs.memoryStats(), tests = state.tests.filter((x) => x.kind === 'placement' && x.score);
  const first = tests[0]?.score, last = tests[tests.length - 1]?.score;
  const time = h >= 1 ? `${h.toFixed(1)} 小時` : `${Math.floor(sec / 60)} 分鐘`;
  const GOAL_H = MILES.find((m) => h < m) || Math.ceil((h + 1) / 250) * 250, step = MILES.filter((m) => h >= m).length;
  return `<section class="card">
    <div class="card-h"><h3>⏱️ 往金色證書的路</h3><span class="muted small">${time} / ${GOAL_H} 小時</span></div>
    <div class="bar"><i style="width:${Math.min(100, h / GOAL_H * 100).toFixed(1)}%"></i></div>
    <div class="legend"><span>今天 ${Math.round((state.log[today()]?.sec || 0) / 60)} 分鐘</span><span>長期記住 ${mem.long} 個</span>${last ? `<span>測驗 ${tests.length > 1 && first !== last ? `${first} → ${last}` : last} 分</span>` : ''}</div>
    <p class="muted small">${step ? `已經走過 ${MILES[step - 1]} 小時的里程碑。` : ''}目標是多益 ${GOLD} 分。一份較早的研究估計，從 550 分到 850 分大約要 725 小時，每個人不同。這裡只算真正在作答的時間。</p>
  </section>`;
}

function vHome() {
  const t = today();
  const due = srs.dueList().length;
  const allow = srs.newAllowance();
  const mem = srs.memoryStats();
  const ret = srs.retention(30);
  const wk = srs.weekInfo();
  const ready = srs.levelReadiness();
  const L = state.level;
  const pc = srs.pace();
  const scanLeft = srs.scanPool().length;
  const fc = srs.forecast();
  const done = due === 0 && allow === 0;
  const lastTest = state.tests.filter((x) => x.kind === 'placement').slice(-1)[0];
  const since = lastTest ? t - lastTest.day : null;
  const ph = dailyPhrase();
  const memTotal = Math.max(1, mem.seen);

  return `
  <div class="scene t-${partOfDay()}">${heroSVG()}
  <header class="top">
    <div><div class="eyebrow">${fmtDate()}</div><h1>${GREET[partOfDay()]}</h1></div>
    <button class="lvl" data-act="tab" data-v="tests" style="--lv:${LEVELS[L].color}">L${L} ${LEVELS[L].name}${state.estimate ? `<small>約 ${state.estimate} 分</small>` : ''}</button>
  </header></div>
  ${outHTML() || installTip()}
  ${hushTip()}
  <section class="card hero">
    ${done ? `
      <h2>今天的份量完成了 🎉</h2>
      <p class="muted">明天預計複習 ${srs.dueOn(t + 1)} 個。想多學一點也可以：</p>
      <button class="btn big" data-act="daily" data-type="daily">再練一組（聽力為主）</button>
      <div class="row"><button class="btn" data-act="extra">再學 5 個新的</button><button class="btn ghost" data-act="tab" data-v="practice">自由練習</button></div>
      <button class="btn ghost wide" data-act="daily" data-type="night">🌙 睡前溫習一下</button>`
    : `
      <div class="todo">${ringSVG(Math.round((state.log[t]?.sec || 0) / 60), srs.ROUND / 60)}
        <div><h2>今日任務</h2><p class="muted">要複習 <b>${due}</b> · 新內容 <b>${allow}</b><br>一組約 ${srs.ROUND / 60} 分鐘</p></div>
      </div>
      <button class="btn big" data-act="daily" data-type="daily">開始</button>
      <div class="row">
        <button class="btn ghost" data-act="daily" data-type="quick">⚡ 快速 5 分鐘</button>
        <button class="btn ghost" data-act="daily" data-type="night">🌙 睡前複習</button>
      </div>`}
  </section>

  ${scanLeft ? `
  <section class="card scan">
    <div class="card-h"><h3>⚡ 單字快篩</h3><span class="muted small">還有 ${scanLeft} 個沒看過</span></div>
    <p>已經會的字不用慢慢學。一輪 ${Math.min(pc.scan, scanLeft)} 題，會的直接跳過，不會的才排進學習。</p>
    <button class="btn wide" data-act="scan">開始快篩</button>
    ${fc.daysLeft ? `<p class="muted small">照你最近的速度（每天約 ${fc.perDay.toFixed(1)} 個），L1–L${L} 剩下的 ${fc.left} 個大約還要 <b>${fc.daysLeft > 60 ? `${(fc.daysLeft / 30).toFixed(1)} 個月` : `${fc.daysLeft} 天`}</b>。</p>` : ''}
  </section>` : ''}

  ${hoursCard()}

  ${journeyCard()}

  <section class="card">
    <div class="card-h"><h3>本週</h3><span class="muted small">目標 ${wk.goal} 天 · 已達成 <b>${wk.count}</b> 天${wk.count >= wk.goal ? ' ✅' : ''}</span></div>
    <div class="week">${wk.days.map((d, i) => `<div class="wd ${d.active ? 'on' : ''} ${d.today ? 'today' : ''} ${d.future ? 'future' : ''}"><i></i><span>${'一二三四五六日'[i]}</span></div>`).join('')}</div>
    <p class="muted small">漏掉一天沒關係，不會歸零。一週做到 ${wk.goal} 天就很棒。</p>
  </section>

  <section class="card">
    <div class="card-h"><h3>記憶狀況</h3><span class="muted small">學過 ${mem.seen} / ${mem.total}</span></div>
    <div class="membar">
      <i class="m1" style="flex:${mem.short}"></i><i class="m2" style="flex:${mem.mid}"></i><i class="m3" style="flex:${mem.long}"></i>
      ${mem.seen ? '' : '<i class="m0" style="flex:1"></i>'}
    </div>
    <div class="legend">
      <span><i class="m1"></i>短期 ${mem.short}</span>
      <span><i class="m2"></i>鞏固中 ${mem.mid}</span>
      <span><i class="m3"></i>長期記住 ${mem.long}</span>
    </div>
    <p class="muted small">「長期記住」＝隔了一週以上，還能自己拼出來或選對。${ret.rate !== null ? `<br>近 30 天隔週複習答對率：<b>${pct(ret.rate)}</b>（${ret.lc}/${ret.lr}）` : ''}</p>
  </section>

  ${ph ? `
  <section class="card phrase">
    <div class="card-h"><h3>今日一句</h3><span class="chip">${SCENES[ph.scene]}</span></div>
    <p class="en big-en">${hl(ph.en)} ${spk(plain(ph.en))}</p>
    <p class="muted">${esc(ph.zh)}</p>
  </section>` : ''}

  <section class="card">
    <div class="card-h"><h3>${L < MAX_LEVEL ? `升級進度 L${L} → L${L + 1}` : `L${L} ${LEVELS[L].name}`}</h3><span class="muted small">${ready.ok}/${ready.target}</span></div>
    <div class="bar"><i style="width:${pct(ready.ratio)}"></i></div>
    <p class="muted small">${L < MAX_LEVEL ? (ready.ratio >= 1 ? '準備好了！可以去「檢測」挑戰升級考。' : `這一級有 ${ready.target} 個內容撐過 3 天以上的間隔，就建議挑戰升級考。`) : '已經是最高等級，持續複習維持手感。'}</p>
    ${since === null || since >= 30 ? `<button class="btn ghost wide" data-act="placement">${since === null ? '📏 做一次實力測驗' : `📏 距上次實力測驗 ${since} 天，再測一次`}</button>` : ''}
  </section>`;
}

function vPractice() {
  const mis = srs.mistakes().length;
  const seenTyping = Object.keys(state.items).filter((id) => BY_ID.get(id)?.kind !== 'grammar' && BY_ID.has(id)).length;
  const card = (act, data, icon, name, desc, meta, off) => `<button class="tcard" data-act="${act}" ${data} ${off ? 'disabled' : ''}><span class="ic">${icon}</span><b>${name}</b><small>${desc}</small><small class="meta">${meta}</small></button>`;
  const cat = (id) => {
    const c = srs.CATS.find((x) => x.id === id), m = srs.memoryStats(c.filter), d = srs.dueList(c.filter).length;
    return card('practice', `data-c="${id}"`, c.icon, c.name, c.desc, `學過 ${m.seen}/${m.total}${d ? ` · <em>${d} 待複習</em>` : ''}`);
  };
  const read = (f) => { const l = READING.filter(f); return `${l.filter((p) => state.reading[p.id]).length}/${l.length}`; };
  const kind = (k, icon, name, desc) => card('practice-kind', `data-k="${k}"`, icon, name, desc, `${read((p) => p.kind === k)} 組做過`);
  const did = (k) => Object.values(state.log).reduce((n, l) => n + (l[k] || 0), 0);
  // 照多益的 Part 分組，想補哪一塊一眼就找得到
  const groups = [
    ['🎧 聽力', 'blue', [cat('picture'), cat('listening'),
      card('practice-talk', '', '🎙️', '短對話聽力', 'Part 3、4 題型', `${read((p) => p.lines)} 段聽過`),
      card('skill', 'data-k="d"', '✍️', '整句聽寫', '聽一句，打一句', `做過 ${did('di')} 句`),
      card('skill', 'data-k="s"', '🗣️', '跟讀', '跟著唸，練開口', `唸過 ${did('sh')} 句`)]],
    ['📖 閱讀', 'green', [cat('grammar'), kind('p6', '🧷', '段落填空', 'Part 6 題型'), kind('doc', '🪧', '圖形閱讀', 'Part 7・廣告公告訊息'), kind('doc2', '🔗', '雙篇對照', 'Part 7・兩份一起看'),
      card('practice-read', '', '📰', '短文閱讀', 'Part 7 題型', `${read((p) => !p.lines && !p.doc)} 篇讀過`), kind('multi', '🗂️', '多篇閱讀', 'Part 7 對照題')]],
    ['📘 單字', 'gold', [cat('vocab'), cat('life'), cat('voa'),
      card('mistakes', '', '📕', '錯題本', '答錯過的再練一次', `${mis} 個`, !mis),
      card('typing', '', '⌨️', '打字挑戰', '學過的字全部拼一次', seenTyping >= 4 ? '10 題' : '先學幾個字再來', seenTyping < 4)]],
    ['🧳 旅遊和工作', 'coral', [cat('travel'), cat('mice'), cat('email')]],
  ];
  return `
  <header class="top"><div><h1>自由練習</h1><p class="muted">想加強哪一塊就點哪一塊，每次約 10 題。</p></div></header>
  <button class="tripbar" data-act="tab" data-v="trip">
    <span class="ic">🧳</span><span><b>獨旅情境</b><small>機場、海關、轉機、住宿、餐廳、購物…10 個情境・附「給對方看」小抄</small></span><span class="go">›</span>
  </button>
  ${groups.map(([name, tone, cards]) => `<h3 class="sec">${name}</h3><div class="grid g-${tone}">${cards.join('')}</div>`).join('')}
  <section class="card">
    <div class="card-h"><h3>🗞️ VOA 選讀</h3><span class="muted small">${READING.filter((p) => p.src && state.reading[p.id]).length}/${READING.filter((p) => p.src).length} 篇讀過</span></div>
    ${READING.filter((p) => p.src).map((p) => `<button class="btn ghost wide" data-act="voa" data-p="${p.id}">${state.reading[p.id] ? '✓ ' : ''}L${p.lv}　${esc(p.title)}</button>`).join('')}
    <p class="muted small">短文改寫自 <a href="https://learningenglish.voanews.com" target="_blank" rel="noopener">VOA Learning English</a>，每篇下面都有原文連結。</p>
  </section>
  <button class="btn ghost wide" data-act="tab" data-v="words">📖 詞庫瀏覽（看全部內容與記憶狀態）</button>`;
}

const topicFilter = (t) => (it) => it.topic === t;

function vTrip() {
  const all = srs.memoryStats((it) => !!it.topic);
  return `
  <header class="top"><div><button class="back" data-act="tab" data-v="practice">‹ 練習</button><h1>獨旅情境</h1>
    <p class="muted">一個人出國會遇到的場面。從最基本、最救命的句子開始學，不受目前等級限制。</p></div></header>
  <p class="muted small">共 ${all.total} 個單字和句子，學過 ${all.seen}，長期記住 ${all.long}</p>
  <div class="grid">
    ${TOPICS.map((t) => {
      const f = topicFilter(t.id);
      const m = srs.memoryStats(f);
      const d = srs.dueList(f).length;
      return `<button class="tcard" data-act="topic" data-t="${t.id}">
        <span class="ic">${t.icon}</span><b>${t.name}</b><small>${t.desc}</small>
        <small class="meta">學過 ${m.seen}/${m.total}${d ? ` · <em>${d} 待複習</em>` : ''}</small></button>`;
    }).join('')}
  </div>`;
}

function vTopic() {
  const t = TOPIC_BY_ID[tripTopic] || TOPICS[0];
  const f = topicFilter(t.id);
  const list = ITEMS.filter(f).sort((a, b) => (a.kind === b.kind ? a.lv - b.lv : a.kind === 'phrase' ? -1 : 1));
  const row = (it) => {
    const [cls, label] = statusOf(it.id);
    const en = it.kind === 'phrase' ? plain(it.en) : it.w;
    const main = it.kind === 'phrase' ? `<span class="en">${hl(it.en)}</span>` : `<b class="en">${esc(it.w)}</b> <small class="muted">${esc(it.pos)}</small>`;
    return `<li><span class="dot ${cls}" title="${label}"></span>
      <button class="wl showbtn" data-act="show" data-id="${esc(it.id)}">${main}<div class="muted small">${esc(it.zh)}</div></button>${spk(en, 'sm')}</li>`;
  };
  const phr = list.filter((it) => it.kind === 'phrase');
  const voc = list.filter((it) => it.kind === 'vocab');
  return `
  <header class="top"><div><button class="back" data-act="tab" data-v="trip">‹ 獨旅情境</button><h1>${t.icon} ${t.name}</h1></div></header>
  <button class="btn big" data-act="topic-practice">開始練習（約 10 題）</button>
  <p class="muted small">📒 小抄：點句子會放大顯示，可以直接把手機拿給對方看；按 🔊 讓手機唸給對方聽。</p>
  <h3 class="sec">句子 <small class="muted">${phr.length}</small></h3>
  <ul class="wlist">${phr.map(row).join('')}</ul>
  <h3 class="sec">單字 <small class="muted">${voc.length}</small></h3>
  <ul class="wlist">${voc.map(row).join('')}</ul>`;
}

function showCard(it) {
  document.querySelector('.showcard')?.remove();
  const en = it.kind === 'phrase' ? plain(it.en) : it.w;
  const el = document.createElement('div');
  el.className = 'showcard';
  el.dataset.act = 'close-show'; // 點任何地方關閉（🔊 按鈕除外）
  el.innerHTML = `
    <div class="show-en">${esc(en)}</div>
    <div class="show-zh">${esc(it.zh)}</div>
    <div class="show-btns">
      <button class="btn" data-act="say" data-text="${esc(en)}">🔊 唸給對方聽</button>
      <button class="btn ghost" data-act="close-show">關閉</button>
    </div>`;
  document.body.append(el);
}

// ───────── 世界旅程 ─────────
const starsHTML = (n) => `<span class="stars" aria-label="${n} 顆星">${'★'.repeat(n)}${'☆'.repeat(3 - n)}</span>`;

function journeyCard() {
  const done = CITIES.filter((c) => state.world[c.id]?.cleared).length;
  const nx = srs.nextCity();
  return `
  <button class="card journey" data-act="tab" data-v="world">
    <span class="ic">🗺️</span>
    <span><b>世界旅程</b><small>已通關 ${done}/${CITIES.length} 個城市${nx ? ` · 下一站 ${nx.flag} ${nx.name}` : ' · 全部通關！'}</small></span>
    <span class="go">›</span>
  </button>`;
}

function worldMapSVG() {
  const { lon0, lat1, step, cols, rows, bits } = LAND;
  const raw = atob(bits);
  let dots = '';
  for (let i = 0; i < cols * rows; i++) {
    if (raw.charCodeAt(i >> 3) & (1 << (i & 7))) {
      dots += `M${((i % cols) + 0.5) * step} ${(Math.floor(i / cols) + 0.5) * step}h0`;
    }
  }
  const P = (c) => [c.lon - lon0, lat1 - c.lat];
  const route = [HOME, ...srs.clearedRoute()];
  let arcs = '';
  for (let i = 1; i < route.length; i++) {
    const [x1, y1] = P(route[i - 1]);
    const [x2, y2] = P(route[i]);
    const lift = Math.hypot(x2 - x1, y2 - y1) * 0.25;
    arcs += `<path class="arc" d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - lift} ${x2} ${y2}"/>`;
  }
  const nx = srs.nextCity();
  const pins = CITIES.map((c) => {
    const st = srs.cityStatus(c.id);
    const [x, y] = P(c);
    const cls = st.cleared ? 'done' : st.seen ? 'going' : '';
    return `<circle class="pin ${cls} ${c === nx ? 'next' : ''}" cx="${x}" cy="${y}" r="${c === nx ? 3.4 : 2.6}"><title>${c.name}</title></circle>`;
  }).join('');
  const [hx, hy] = P(HOME);
  return `<svg class="worldmap" viewBox="0 0 ${cols * step} ${rows * step}" role="img" aria-label="世界旅程地圖：已通關的城市會用航線連起來">
    <path class="land" d="${dots}" stroke-width="${step * 0.55}"/>${arcs}
    <circle class="home" cx="${hx}" cy="${hy}" r="2.8"><title>${HOME.name}</title></circle>${pins}</svg>`;
}

function vWorld() {
  const sts = CITIES.map((c) => [c, srs.cityStatus(c.id)]);
  const cleared = sts.filter(([, st]) => st.cleared).length;
  const stars = sts.reduce((m, [, st]) => m + st.stars, 0);
  const nx = srs.nextCity();
  return `
  <header class="top"><div><h1>世界旅程</h1><p class="muted">從台北出發，每座城市是一關。通關的城市會在地圖上連成你的航線。</p></div></header>
  <section class="card mapcard">
    ${worldMapSVG()}
    <div class="legend"><span><i class="lg-home"></i>台北</span><span><i class="lg-next"></i>下一站</span><span><i class="lg-going"></i>進行中</span><span><i class="lg-done"></i>已通關</span></div>
    <p class="muted small">通關 <b>${cleared}</b>/${CITIES.length} 城市 · 星星 <b>${stars}</b>/${CITIES.length * 3}</p>
  </section>
  <ul class="citylist">${sts.map(([c, st]) => `
    <li><button class="cityrow ${c === nx ? 'isnext' : ''}" data-act="city" data-c="${c.id}">
      <span class="flag">${c.flag}</span>
      <span class="cmain"><b>${c.name}</b> <small class="muted">${c.en}</small><small>${c.theme}</small>
        <small class="muted">學過 ${st.seen}/${st.total}${st.best ? ` · 最佳 ${pct(st.best)}` : ''}</small></span>
      <span class="cside">${c === nx && !st.cleared ? '<span class="chip">下一站</span>' : ''}${starsHTML(st.stars)}</span>
    </button></li>`).join('')}
  </ul>
  <p class="muted small">⭐ 規則：★ 城市挑戰答對 80% 通關 · ★★ 這站內容全部撐過 3 天 · ★★★ 全部「長期記住」（隔一週還會）。第三顆星只能靠時間和複習拿到。</p>
  <button class="tripbar" data-act="tab" data-v="trip">
    <span class="ic">🧳</span><span><b>依場合練習</b><small>機場、海關、轉機、住宿、餐廳、購物…10 個場合・附「給對方看」小抄</small></span><span class="go">›</span>
  </button>`;
}

function vCity() {
  const c = CITY_BY_ID[worldCity] || CITIES[0];
  const st = srs.cityStatus(c.id);
  const list = ITEMS.filter(srs.cityFilter(c.id)).sort((a, b) => (a.kind === b.kind ? a.lv - b.lv : a.kind === 'phrase' ? -1 : 1));
  const row = (it) => {
    const [cls, label] = statusOf(it.id);
    const en = it.kind === 'phrase' ? plain(it.en) : it.w;
    const main = it.kind === 'phrase' ? `<span class="en">${hl(it.en)}</span>` : `<b class="en">${esc(it.w)}</b> <small class="muted">${esc(it.pos)}</small>`;
    return `<li><span class="dot ${cls}" title="${label}"></span>
      <button class="wl showbtn" data-act="show" data-id="${esc(it.id)}">${main}<div class="muted small">${esc(it.zh)}</div></button>${spk(en, 'sm')}</li>`;
  };
  const ready = st.seen === st.total;
  return `
  <header class="top"><div><button class="back" data-act="tab" data-v="world">‹ 世界旅程</button><h1>${c.flag} ${c.name}</h1><p class="muted">${c.en} · ${c.theme}</p></div></header>
  <section class="card">
    <p>${c.intro}</p>
    <div class="citystars">${starsHTML(st.stars)}</div>
    <div class="bar"><i style="width:${pct(st.total ? st.seen / st.total : 0)}"></i></div>
    <p class="muted small">學過 ${st.seen}/${st.total} · 長期記住 ${st.long}${st.best ? ` · 挑戰最佳 ${pct(st.best)}` : ''}</p>
    <button class="btn big" data-act="city-learn">${st.seen ? '繼續學這一站' : '開始學這一站'}（約 10 題）</button>
    <button class="btn wide ${ready ? '' : 'ghost'}" data-act="city-exam">🎫 城市挑戰（10 題，80% 通關）</button>
    <p class="muted small">${ready ? '這站都學過了，去挑戰吧！' : '覺得自己會的話，也可以直接挑戰。'}</p>
  </section>
  <p class="muted small">📒 小抄：點句子會放大顯示，可以直接拿給對方看；按 🔊 讓手機唸出來。</p>
  <ul class="wlist">${list.map(row).join('')}</ul>`;
}

function startCityExam(c) {
  startSession({
    title: `🎫 ${c.name}挑戰`, exam: true, tasks: srs.cityExamTasks(c.id, state.settings.typing, state.settings.sound && canSpeak()),
    onFinish: (s) => {
      const acc = s.n ? s.right / s.n : 0;
      const before = srs.cityStatus(c.id).stars;
      const first = s.n >= 8 && srs.recordCity(c.id, acc);
      const st = srs.cityStatus(c.id);
      const fresh = srs.checkStamps();
      save();
      const nx = srs.nextCity();
      return `
      <section class="card center summary">
        <div class="hero-emoji">${st.cleared ? c.flag : '💪'}</div>
        <h2>${first ? `${c.name}通關！` : st.cleared ? `${c.name}挑戰完成` : '還差一點'}</h2>
        <div class="citystars big">${starsHTML(st.stars)}</div>
        <p>答對 ${s.right}/${s.n}（${pct(acc)}）${acc >= 0.8 ? '' : '，需要 80%'}</p>
        ${st.stars > before && !first ? '<p>⭐ 拿到新的星星！</p>' : ''}
        ${st.cleared && st.stars < 3 ? `<p class="muted small">${st.stars === 1 ? '下一顆星：這站內容全部撐過 3 天。' : '最後一顆星：這站內容全部「長期記住」（隔一週還會）。'}每天的複習會幫你累積。</p>` : ''}
        ${!st.cleared ? '<p class="muted">先「學這一站」，答錯的會排進複習，幾天後再來挑戰。</p>' : ''}
        ${stampsHTML(fresh)}
        ${first && nx ? `<button class="btn big" data-act="city" data-c="${nx.id}">✈️ 下一站：${nx.flag} ${nx.name}</button>` : ''}
        <button class="btn ${first && nx ? 'ghost wide' : 'big'}" data-act="tab" data-v="world">回世界地圖</button>
      </section>`;
    },
  });
}

function statusOf(id) {
  const r = state.items[id];
  if (!r) return ['s0', '未學'];
  if (r.b >= srs.LONG_BOX) return ['s3', '長期'];
  if (r.b >= 2) return ['s2', '鞏固'];
  return ['s1', '短期'];
}

function vWords() {
  const { lv, kind } = wordsFilter;
  const list = ITEMS.filter((it) => it.kind === kind && (!lv || it.lv === lv));
  const chips = (arr, key, cur) => arr.map(([v, label]) => `<button class="chip ${cur === v ? 'on' : ''}" data-act="wf" data-k="${key}" data-v="${v}">${label}</button>`).join('');
  const rows = list.map((it) => {
    const [cls, label] = statusOf(it.id);
    if (it.kind === 'vocab') {
      return `<li><span class="dot ${cls}" title="${label}"></span><div class="wl"><b class="en">${esc(it.w)}</b> <small class="muted">${esc(it.pos)}</small><div class="muted small">${esc(it.zh)}</div></div>${spk(it.w, 'sm')}</li>`;
    }
    if (it.kind === 'phrase') {
      return `<li><span class="dot ${cls}" title="${label}"></span><div class="wl"><span class="en">${hl(it.en)}</span><div class="muted small">${esc(it.zh)} · ${it.topic ? TOPIC_BY_ID[it.topic].name : it.city ? CITY_BY_ID[it.city].name : SCENES[it.scene]}</div></div>${spk(plain(it.en), 'sm')}</li>`;
    }
    if (it.pic) {
      return `<li><span class="dot ${cls}" title="${label}"></span><div class="wl"><span class="en">${esc(it.q)}</span><div class="muted small">圖：${esc(it.alt)}</div></div>${spk(it.q, 'sm')}</li>`;
    }
    if (it.kind === 'listening') {
      return `<li><span class="dot ${cls}" title="${label}"></span><div class="wl"><span class="en">${esc(it.q)}</span><div class="en small">→ ${esc(it.o[it.a])}</div></div>${spk(it.q, 'sm')}</li>`;
    }
    return `<li><span class="dot ${cls}" title="${label}"></span><div class="wl"><span class="en">${esc(it.q.replace('___', it.o[it.a]))}</span><div class="muted small">${esc(it.zh)}</div></div></li>`;
  }).join('');
  return `
  <header class="top"><div><button class="back" data-act="tab" data-v="practice">‹ 練習</button><h1>詞庫</h1></div></header>
  <div class="chips">${chips([['vocab', '單字'], ['phrase', '句子'], ['grammar', '文法'], ['listening', '聽力']], 'kind', kind)}</div>
  <div class="chips">${chips([[0, '全部'], [1, 'L1'], [2, 'L2'], [3, 'L3'], [4, 'L4'], [5, 'L5']], 'lv', lv)}</div>
  <div class="legend"><span><i class="s0"></i>未學</span><span><i class="s1"></i>短期</span><span><i class="s2"></i>鞏固中</span><span><i class="s3"></i>長期記住</span></div>
  <ul class="wlist">${rows || '<li class="muted">沒有項目</li>'}</ul>`;
}

function vTests() {
  const L = state.level;
  const ready = srs.levelReadiness();
  const tests = state.tests.slice().reverse();
  const last = state.tests.filter((x) => x.kind === 'placement').slice(-1)[0];
  const since = last ? today() - last.day : null;
  const lastMock = state.tests.filter((x) => x.kind === 'mock').slice(-1)[0];
  return `
  <header class="top"><div><h1>能力檢測</h1><p class="muted">知道自己在哪裡，才知道往哪裡走。</p></div></header>
  <section class="card">
    <div class="card-h"><h3>📏 實力測驗</h3>${last ? `<span class="muted small">上次 ${dayLabel(last.day)}</span>` : ''}</div>
    <p>30 題，全英文（單字填空、文法、聽力 Part 2、閱讀），有照片題和圖形閱讀，難度會跟著你的表現調整。估分會扣掉猜對的機率，題目優先挑你沒學過的，<b>不灌水</b>。建議<b>每個月</b>測一次。</p>
    ${last ? `<p class="score">${last.lo ? `${last.lo}–${last.hi}` : `約 ${last.score}`} 分 <span class="muted small">L${last.level} ${LEVELS[last.level].name}${since !== null ? ` · ${since} 天前` : ''}</span></p>` : ''}
    <button class="btn wide" data-act="placement">開始測驗（約 12 分鐘）</button>
  </section>
  <section class="card">
    <div class="card-h"><h3>📝 模擬考</h3>${lastMock ? `<span class="muted small">上次 ${dayLabel(lastMock.day)}</span>` : ''}</div>
    <p>照多益的順序，從 Part 1 看照片考到 Part 7 閱讀（廣告、公告、訊息都有）。約 55 題，中途不公布答案，<b>考完再一起檢討</b>。</p>
    ${lastMock ? `<p class="score">${lastMock.lo}–${lastMock.hi} 分 <span class="muted small">答對 ${lastMock.c}/${lastMock.n}</span></p>` : ''}
    <button class="btn wide" data-act="mock">開始模擬考（約 35 分鐘）</button>
    ${state.settings.sound && canSpeak() ? '' : '<p class="muted small">聽力題現在關著，所以只會考閱讀。</p>'}
  </section>
  <section class="card">
    <div class="card-h"><h3>🎓 升級考 ${L < MAX_LEVEL ? `L${L} → L${L + 1}` : ''}</h3></div>
    ${L < MAX_LEVEL ? `
      <p>考這一級學過的內容（含拼字、排句子）＋文法＋聽力＋閱讀，<b>答對 80%</b> 升級。</p>
      <div class="bar"><i style="width:${pct(ready.ratio)}"></i></div>
      <p class="muted small">準備度：L${L} 有 ${ready.ok}/${ready.target} 個內容撐過 3 天以上（L${L} 共 ${ready.total} 個；達到目標就建議挑戰，也可以先試試看）。</p>
      <button class="btn wide ${ready.ratio >= 1 ? '' : 'ghost'}" data-act="levelup">挑戰升級考（20 題左右）</button>`
    : '<p>你已經在最高等級了。持續每天複習，並用實力測驗追蹤分數。</p>'}
  </section>
  <section class="card">
    <h3>🧠 怎麼確認「真的學會」？</h3>
    <div class="ladder">
      ${['當天', '1 天後', '3 天後', '7 天後', '14 天後', '30 天後'].map((d, i) => `<div class="rung r${i}"><b>${d}</b><small>${['填空選字、看意思選字', '句子填空選字', '句子填空選字', '填空選字，偶爾拼字', '填空／拼字／聽寫', '填空／拼字／聽寫'][i]}</small></div>`).join('')}
    </div>
    <p class="muted small">題目全部是英文，跟多益一樣（中文只在答完後的解說出現）。每次到期都會回來考，答對才往下一格，答錯就回到「明天再考」。同一天提前練習答對不加分，所以「長期記住」的數字是騙不了人的。</p>
  </section>
  ${tests.length ? `
  <section class="card">
    <h3>紀錄</h3>
    <ul class="hist">${tests.map((x, i) => {
      if (x.kind === 'placement') {
        const prev = tests.slice(i + 1).find((y) => y.kind === 'placement');
        const same = prev && (prev.v || 1) === (x.v || 1); // 舊版測驗比較寬鬆，不跟新版比
        const diff = same ? x.score - prev.score : null;
        const range = x.lo ? `${x.lo}–${x.hi}` : `${x.score}`;
        return `<li><span>${dayLabel(x.day)}</span><span>實力測驗${x.v ? '' : '<small class="muted">（舊版）</small>'}</span><b>${range} 分${diff ? ` <small class="${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '+' : ''}${diff}</small>` : ''}</b></li>`;
      }
      if (x.kind === 'mock') return `<li><span>${dayLabel(x.day)}</span><span>模擬考${x.full ? '' : '<small class="muted">（只有閱讀）</small>'}</span><b>${x.lo}–${x.hi} 分 <small class="muted">${x.c}/${x.n}</small></b></li>`;
      return `<li><span>${dayLabel(x.day)}</span><span>升級考 L${x.from}</span><b>${x.passed ? '✅ 通過' : '再加油'} <small class="muted">${pct(x.acc)}</small></b></li>`;
    }).join('')}</ul>
  </section>` : ''}`;
}

function vMe() {
  const tot = srs.totals();
  const s = state.settings;
  const voices = englishVoices();
  const cells = srs.heatmap(12);
  const lvl = (a) => (a === 0 ? 0 : a < 20 ? 1 : a < 50 ? 2 : 3);
  const sel = (key, opts, num = true) => `<select data-setting="${key}" ${num ? 'data-num' : ''}>${opts.map(([v, l]) => `<option value="${v}" ${String(s[key]) === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  const tog = (key) => `<input type="checkbox" class="switch" data-setting="${key}" ${s[key] ? 'checked' : ''}>`;
  return `
  <header class="top"><div><h1>我的</h1></div></header>
  <section class="card">
    <h3>🛂 旅程護照</h3>
    <div class="stamps">${srs.STAMPS.map((st) => {
      const got = state.stamps[st.id];
      return `<div class="stamp ${got ? 'got' : ''}"><span>${st.icon}</span><b>${st.name}</b><small>${got ? dayLabel(got) : st.desc}</small></div>`;
    }).join('')}</div>
  </section>
  <section class="card">
    <div class="card-h"><h3>🌏 世界旅程</h3><span class="muted small">通關 ${CITIES.filter((c) => state.world[c.id]?.cleared).length}/${CITIES.length}</span></div>
    <div class="stamps">${CITIES.map((c) => {
      const st = srs.cityStatus(c.id);
      return `<button class="stamp ${st.cleared ? 'got' : ''}" data-act="city" data-c="${c.id}"><span>${c.flag}</span><b>${c.name}</b><small>${st.cleared ? starsHTML(st.stars) : '未通關'}</small></button>`;
    }).join('')}</div>
  </section>
  <section class="card">
    <div class="card-h"><h3>最近 12 週</h3><span class="muted small">學習 ${tot.days} 天 · 作答 ${tot.a} 題</span></div>
    <div class="heat">${cells.map((c) => `<i class="h${c.future ? 'f' : lvl(c.a)}" title="${dayLabel(c.d)}：${c.a} 題"></i>`).join('')}</div>
    <p class="muted small">累計答對率 ${tot.a ? pct(tot.c / tot.a) : '—'} · 完成 ${tot.s} 次練習</p>
  </section>
  <section class="card">
    <div class="card-h"><h3>🪙 花園金幣</h3><span class="muted small">累計賺到 ${coins.money(coins.earned())}</span></div>
    <p class="muted small">你證明過的程度是 <b>L${srs.ability()}</b>。這一級的題目給得最多，低一級只剩四成，低兩級不到兩成。做實力測驗或通過升級考，程度上升還有獎金。</p>
  </section>
  <section class="card settings">
    <h3>⚙️ 設定</h3>
    <label><span>學習速度<small>一組約 10 分鐘。越快，每天要練越多組</small></span>${sel('pace', Object.entries(srs.PACE).map(([k, p]) => [k, `${p.name}（一天約 ${p.sets} 組，新 ${p.nw} 個）`]), false)}</label>
    <label><span>學習重點</span>${sel('focus', [['balanced', '平均'], ['toeic', '多益優先'], ['travel', '旅遊優先'], ['mice', '會展優先']], false)}</label>
    <label><span>每週目標</span>${sel('weekGoal', [[3, '3 天'], [4, '4 天'], [5, '5 天'], [6, '6 天'], [7, '7 天']])}</label>
    <label><span>聽力題<small>搭車沒戴耳機可先關掉</small></span>${tog('sound')}</label>
    <label><span>自動朗讀</span>${tog('autoSpeak')}</label>
    <label><span>拼字題<small>關掉會用選擇題代替（睡前模式一律不考拼字）</small></span>${tog('typing')}</label>
    <label><span>語速</span>${sel('rate', [[0.7, '慢'], [0.8, '稍慢'], [0.9, '標準'], [1, '正常語速']])}</label>
    <label><span>聲音</span><select data-setting="voice"><option value="">自動</option>${voices.map((v) => `<option value="${esc(v.name)}" ${s.voice === v.name ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select></label>
    <button class="btn ghost wide" data-act="test-voice">🔊 試聽：Welcome to our booth!</button>
    <label><span>外觀</span>${sel('theme', [['auto', '跟隨系統'], ['light', '淺色'], ['dark', '深色']], false)}</label>
    ${canSpeak() ? '' : '<p class="muted small">這個瀏覽器不支援朗讀，聽力題已自動略過。</p>'}
  </section>
  <section class="card">
    <h3>💾 備份</h3>
    <p class="muted small">紀錄只存在這支手機的瀏覽器裡。備份會把英文進度、金幣和花園放在同一個檔案。建議每隔幾週匯出一次，存到「檔案」或傳給自己，換手機時可匯入。</p>
    <div class="row"><button class="btn ghost" data-act="export">匯出備份</button><button class="btn ghost" data-act="import">匯入備份</button></div>
    <input type="file" id="importFile" accept="application/json,.json" hidden>
    <button class="btn danger wide" data-act="reset">清除所有紀錄</button>
  </section>
  <p class="muted small center">英文再出發 · 內容 ${ITEMS.length} 項 · 閱讀 ${READING.filter((p) => !p.lines).length} 篇 · 短對話 ${READING.filter((p) => p.lines).length} 段<br>部分短文與單字取材自 VOA Learning English（learningenglish.voanews.com）<br>選字參考 NGSL 1.2 與 TOEIC Service List 1.2（Browne, C. &amp; Culligan, B.，CC BY-SA 4.0，newgeneralservicelist.com），例句和題目為自編<br>TOEIC 是 ETS 的註冊商標，本站與 ETS 無關，也未經其審核</p>`;
}

// ───────── session ─────────
function ctx() {
  return { typing: state.settings.typing && !(S && S.night), sound: state.settings.sound && canSpeak() };
}

function startSession(cfg) {
  if (!cfg.gen && (!cfg.tasks || !cfg.tasks.length)) { toast(cfg.empty || '目前沒有可以練習的內容'); return; }
  S = { ...cfg, queue: cfg.tasks ? [...cfg.tasks] : [], pos: 0, n: 0, right: 0, seen: new Set(), promoted: 0, newCount: 0, answered: false, cur: null, mates: (cfg.tasks || []).filter((x) => x.t === 'teach').map((x) => x.id) };
  if (cfg.night) root.dataset.mode = 'night';
  nav.hidden = true;
  nextTask();
}

function buildQ(task) {
  if (task.t === 'skill') return (task.k === 'd' ? Q.dictQ : Q.shadowQ)(BY_ID.get(task.id));
  if (task.t === 'read') return Q.readingQ(READING_BY_ID.get(task.pid), task.qi);
  const item = BY_ID.get(task.id);
  const r = state.items[task.id];
  return Q.make(item, task.mode, { ...ctx(), mates: task.mode === 'new' ? S.mates : undefined, box: r ? r.b : 0, known: !!(r && r.k === 1), kind: task.kind || (r && r.k === 2 && r.b === 3 ? 'cloze-mc' : undefined) });
}

/** 把從上一個動作到現在的時間記下來。閱讀題要看文章，上限放寬。 */
function tick() {
  if (!S) return;
  const now = Date.now();
  if (S.mark && S.cur) {
    const cap = S.cur.t === 'read' && !S.answered ? 240 : 60;
    addTime(now - S.mark, cap);
    S.sec = (S.sec || 0) + Math.min(cap, (now - S.mark) / 1000);
  }
  S.mark = now;
  coins.study(srs.totals().sec);
}

function nextTask() {
  tick();
  const task = S.gen ? S.gen.next() : S.queue[S.pos++];
  if (!task) return finishSession();
  if (task.t === 'ready') { // 按過「早就會了」的不列；都會了就不用看總表
    task.ids = task.ids.filter((id) => S.queue.some((x) => x.t === 'q' && x.id === id));
    if (!task.ids.length) return nextTask();
  }
  S.cur = task;
  S.answered = false;
  S.t0 = Date.now();
  if (task.t !== 'teach' && task.t !== 'ready' && !task.q) task.q = buildQ(task);
  renderSession();
  if (task.t === 'teach') {
    const it = BY_ID.get(task.id);
    if (state.settings.autoSpeak) speak(it.kind === 'vocab' ? it.w : plain(it.en));
  } else if (task.t === 'ready') { /* 總表不自動唸 */ } else if (task.q.autoSpeak && (state.settings.autoSpeak || task.q.listen)) {
    if (task.q.lines) playLines(task.q); else if (task.q.seq) { if (state.settings.sound) speakSeq(task.q.seq, undefined, task.q.voices); } else speak(task.q.speak);
  }
}

function progress() {
  if (S.gen) return S.gen.count() / S.gen.total;
  return Math.max(0, S.pos - 1) / S.queue.length;
}

/** 模擬考已經用了多久。 */
const clock = () => { const s = Math.floor((Date.now() - S.began) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
setInterval(() => { const el = document.getElementById('clock'); if (el && S?.mock) el.textContent = clock(); }, 1000);

function renderSession() {
  const task = S.cur;
  const head = `<div class="sbar"><button class="x" data-act="quit" aria-label="離開">✕</button><div class="prog"><i style="width:${pct(progress())}"></i></div><span class="stitle">${S.mock ? `${task.no}/${S.gen.total} · <span id="clock">${clock()}</span>` : esc(S.title)}</span></div>`;
  app.innerHTML = `<div class="session">${head}${task.t === 'teach' ? teachHTML(BY_ID.get(task.id), task) : task.t === 'ready' ? readyHTML(task) : qHTML(task.q)}</div>`;
  window.scrollTo(0, 0);
  const inp = app.querySelector('.type');
  if (inp) inp.focus();
}

const KNOWN_TIP = '一週後再考一次確認';
/** 預覽完的總表：全部再看一眼，準備好才開始考。 */
function readyHTML(task) {
  const l = task.ids.map((id) => BY_ID.get(id));
  return `<div class="card">
    <div class="chip">預覽完了 · 共 ${l.length} 個</div>
    <p class="muted small">再看一眼。開始練習後題目會打散，選項裡也會有其他剛看過的字，要真的記得才答得對。</p>
    <ul class="wlist ready">${l.map((it) => { const en = it.kind === 'vocab' ? it.w : plain(it.en); return `<li><div><b class="en">${esc(en)}</b><span class="muted">${esc(it.zh)}</span></div>${spk(en, 'sm')}</li>`; }).join('')}</ul>
  </div>
  <div class="foot"><button class="btn big" data-act="next">開始練習</button><button class="btn ghost wide" data-act="replay">再預覽一次</button></div>`;
}
function teachHTML(it, task = {}) {
  const at = task.of ? ` · 預覽 ${task.i + 1}/${task.of}` : '';
  const back = task.i > 0 ? '<button class="btn ghost wide" data-act="back">← 上一個</button>' : '';
  const knownBtn = `<button class="btn ghost wide" data-act="known">😎 早就會了，跳過（${KNOWN_TIP}）</button>`;
  if (it.kind === 'vocab') {
    return `<div class="card teach">
      <div class="chip">新單字 · L${it.lv}${at}</div>
      <div class="word en">${esc(it.w)} ${spk(it.w)}</div>
      <div class="muted">${esc(it.pos)}</div>
      <div class="zh">${esc(it.zh)}</div>
      <div class="ex en">${hl(it.ex)} ${spk(plain(it.ex), 'sm')}</div>
      <div class="muted">${esc(it.exZh)}</div>
    </div>
    <div class="foot"><button class="btn big" data-act="next">記住了，下一個</button>${knownBtn}${back}</div>`;
  }
  return `<div class="card teach">
    <div class="chip">新句子 · ${SCENES[it.scene]}${at}</div>
    <div class="sent en">${hl(it.en)} ${spk(plain(it.en))}</div>
    <div class="zh">${esc(it.zh)}</div>
    <p class="muted small">先唸一遍：點 🔊 跟著說，嘴巴動起來比較記得住。</p>
  </div>
  <div class="foot"><button class="btn big" data-act="next">記住了，下一個</button>${knownBtn}${back}</div>`;
}

function orderHTML(q) {
  const lane = q.picked.length
    ? q.picked.map((ti, k) => `<button class="tile on" data-act="untile" data-k="${k}">${esc(q.tokens[ti])}</button>`).join('')
    : '<span class="muted small">依序點下面的字</span>';
  return `<div class="olane en">${lane}</div>
  <div class="tiles en">${q.tokens.map((tk, i) => `<button class="tile" data-act="tile" data-i="${i}" ${q.picked.includes(i) ? 'disabled' : ''}>${esc(tk)}</button>`).join('')}</div>
  <div class="row"><button class="btn" data-act="check-order" ${q.picked.length === q.tokens.length ? '' : 'disabled'}>確認</button><button class="btn ghost" data-act="giveup">不會，看答案</button></div>`;
}

/** 句子裡的 [[…]] 畫成空格：[[_]] 是一般空格；[[l___]] 每個字母一格，第一格是提示的字母。 */
function sentHTML(s) {
  const m = s.match(/\[\[([^\]]*)\]\]/);
  if (!m) return esc(s).replace('___', '<span class="gap" aria-label="空格"></span>');
  const k = m[1];
  let gap;
  if (k === '_') gap = '<span class="gap" aria-label="空格"></span>';
  else {
    const n = [...k].filter((c) => /[a-z_]/i.test(c)).length;
    const cells = [...k].map((c) => (c === ' ' ? '<b class="sp"></b>' : `<i>${c === '_' ? '' : esc(c)}</i>`)).join('');
    gap = `<span class="gap hint" role="img" aria-label="空格：${esc(k[0])} 開頭，共 ${n} 個字母">${cells}</span>`;
  }
  return esc(s.slice(0, m.index)) + gap + esc(s.slice(m.index + m[0].length));
}

/** 看圖題的圖：有照片就用照片。沒網路又沒看過的照片載不到，就換回程式畫的圖（見下面的 error 監聽）。 */
const picHTML = (it) => `<div class="pic">${PHOTOS.has(it.shot) ? `<img class="photo" src="./pics/${it.shot}.webp" width="880" height="660" alt="題目圖片" data-shot="${esc(it.id)}">` : svgOf(it.pic())}</div>`;
app.addEventListener('error', (e) => {
  if (e.target?.dataset?.docpic) { e.target.remove(); return; }
  const it = BY_ID.get(e.target?.dataset?.shot);
  if (it) e.target.parentElement.innerHTML = svgOf(it.pic());
}, true);

/**
 * 選項只用聽的題目：一個選項一列。左邊大按鈕是「選這個當答案」，右邊的喇叭只負責再唸一次。
 * 畫面上只有一組 A、B、C、D，才不會想選答案卻按到播放。
 */
function abcHTML(q) {
  const skip = q.seq.length - q.choices.length; // Part 2 的第一句是問句
  return `<div class="abc-list">${q.choices.map((c, i) => { const L = 'ABCD'[i]; return `<div class="abc-row" data-line="${i + skip}">
    <button class="choice pick" data-act="choose" data-i="${i}"><b class="en">${L}</b><span>選 ${L}</span></button>
    <button class="hear" data-act="say" data-text="${esc(q.seq[i + skip])}" aria-label="再聽一次 ${L} 這句">🔊</button></div>`; }).join('')}</div>`;
}

function qHTML(q) {
  let h = `<div class="qlabel">${S.mock ? `<b class="part">Part ${S.cur.part}</b> ` : ''}${esc(q.label)}</div>`;
  if (q.doc) h += docHTML(q.doc, q.photo);
  else if (q.passage) h += `<details class="passage" open><summary>${esc(q.title)}</summary><div class="ptext en">${esc(q.passage).replace(/___\((\d)\)___/g, (m, n) => `<b class="bk${+n === q.blank ? ' now' : ''}">(${n})＿＿＿</b>`)}</div>${credit(q.src)}</details>`;
  if (q.pic) h += picHTML(q.item);
  if (q.lines) {
    h += `<button class="listen" data-act="play">🔊<span>再聽一次</span></button><button class="btn ghost wide" data-act="play" data-slow="1">🐢 慢慢唸一次</button>${graphicHTML(q.graphic)}<div class="qmain en qread">${esc(q.main)}</div>`;
  } else if (q.seq) {
    h += `<button class="again" data-act="say-seq">🔊 全部再聽一次</button>`;
    if (!q.pic) h += `<button class="again ask" data-line="0" data-act="say" data-text="${esc(q.seq[0])}">🔊 只聽問句</button>`;
  } else if (q.listen) h += `<button class="listen" data-act="say" data-text="${esc(q.speak)}" data-force="1">🔊<span>再聽一次</span></button>`;
  if (q.listen) h += NOSOUND;
  else if (q.main) h += `<div class="qmain ${q.mainEn ? 'en' : ''} ${q.passage ? 'qread' : ''}">${esc(q.main)} ${q.mainEn && q.speak ? spk(q.speak) : ''}</div>`;
  if (q.slow) h += `<button class="btn ghost wide" data-act="slow" data-text="${esc(q.speak)}">🐢 慢慢唸一次</button>`;
  if (q.sub) h += `<div class="muted center">${esc(q.sub)}</div>`;
  if (q.sentence) h += `<div class="sentence en">${sentHTML(q.sentence)}</div>`;
  if (q.hint) h += `<details class="hint"><summary>中文提示</summary>${esc(q.hint)}</details>`;
  if (q.type === 'mc' && q.seq) h += abcHTML(q);
  else if (q.type === 'mc') {
    h += `<div class="choices ${q.choicesEn ? 'en' : ''} ${q.audioOnly ? 'abc' : ''} ${q.pic ? 'four' : ''}">${q.choices.map((c, i) => `<button class="choice" data-act="choose" data-i="${i}"><kbd>${i + 1}</kbd>${esc(c)}</button>`).join('')}</div>`;
    if (S.scan) h += '<button class="btn ghost wide" data-act="giveup">🤔 不確定（不要用猜的）</button>';
  } else if (q.type === 'say') {
    h += `<div class="sentence en">${esc(q.main2)}</div>
      <p class="muted small center">盡量跟上聲音的節奏，唸兩三次再往下。</p>
      <div class="row"><button class="btn" data-act="said" data-ok="1">唸順了</button><button class="btn ghost" data-act="said">還不順</button></div>`;
  } else if (q.whole) {
    h += `<form class="typeform" data-form="type">
      <textarea class="type en" rows="3" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="輸入整句英文"></textarea>
      <div class="row"><button class="btn" type="submit">確認</button><button class="btn ghost" type="button" data-act="giveup">聽不出來，看答案</button></div>
    </form>`;
  } else if (q.type === 'type') {
    h += `<form class="typeform" data-form="type">
      <input class="type en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="輸入英文">
      <div class="row"><button class="btn" type="submit">確認</button><button class="btn ghost" type="button" data-act="giveup">不會，看答案</button></div>
    </form>`;
  } else if (q.type === 'order') {
    h += `<div id="order">${orderHTML(q)}</div>`;
  }
  h += '<div id="fb"></div>';
  return `<div class="qcard">${h}</div>`;
}

const graphicHTML = (g) => (g ? `<table class="graphic en"><caption>${esc(g.title)}</caption>${g.rows.map((r, i) => `<tr>${r.map((c) => (i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`)).join('')}</tr>`).join('')}</table>` : '');
const credit = (src) => (src ? `<p class="muted small credit">改寫自 VOA Learning English：<a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.title)}</a>（${esc(src.by)}，${esc(src.date)}）</p>` : '');

function explainHTML(task) {
  const q = task.q;
  if (q.kind === 'reading') return `<p class="muted">${esc(q.explain)}</p>${q.script ? `<details class="passage"><summary>看文字</summary><div class="ptext en">${esc(q.script)}</div></details>` : ''}`;
  const it = q.item;
  if (!it) return '';
  if (task.t === 'skill') return `<div class="mini"><div class="en">${esc(q.speak)} ${spk(q.speak, 'sm')}</div>${it.kind === 'listening' ? '' : `<div class="muted small">${esc(it.kind === 'vocab' ? it.exZh : it.zh)}</div>`}</div>`;
  if (it.kind === 'vocab') {
    return `<div class="mini"><div><b class="en">${esc(it.w)}</b> ${spk(it.w, 'sm')} <small class="muted">${esc(it.pos)}</small> ${esc(it.zh)}</div>
      <div class="en">${hl(it.ex)} ${spk(plain(it.ex), 'sm')}</div><div class="muted small">${esc(it.exZh)}</div>${it.from ? `<p class="muted small credit">單字選自 VOA Learning English〈${esc(READING_BY_ID.get(it.from).src.title)}〉</p>` : ''}</div>`;
  }
  if (it.pic) {
    return `<div class="mini"><div class="muted small">圖：${esc(it.alt)}</div>
      ${q.opts.map((o, i) => `<div class="en p2opt ${i === q.answer ? 'ok' : ''}">${'ABCD'[i]}. ${esc(o)}${i === q.answer ? ' ✓' : ''} ${spk(o, 'sm')}</div>`).join('')}
      <div class="muted small">${esc(it.zh)}</div></div>`;
  }
  if (it.kind === 'listening') {
    return `<div class="mini"><div class="en"><b>Q：</b>${esc(it.q)} ${spk(it.q, 'sm')}</div>
      ${q.opts.map((o, i) => `<div class="en p2opt ${i === q.answer ? 'ok' : ''}">${'ABC'[i]}. ${esc(o)}${i === q.answer ? ' ✓' : ''}</div>`).join('')}
      <div class="muted small">${esc(it.zh)}</div></div>`;
  }
  if (it.kind === 'phrase') {
    return `<div class="mini"><div class="en">${hl(it.en)} ${spk(plain(it.en), 'sm')}</div><div class="muted small">${esc(it.zh)}</div></div>`;
  }
  return `<div class="mini"><div class="en">${esc(q.full)} ${spk(q.full, 'sm')}</div><div class="muted small">${esc(q.explain)}</div></div>`;
}

/** 這題答對可以拿多少（單位 0.1 金幣）。 */
function coinFor(task) {
  if (S.gen) return coins.EXAM;
  if (task.t === 'read') return coins.reward(READING_BY_ID.get?.(task.pid)?.lv, state.reading[task.pid]?.c || 0, false, srs.ability());
  if (task.t === 'skill') return task.k === 'd' ? coins.reward(BY_ID.get(task.id)?.lv, state.skill['d:' + task.id] || 0, false, srs.fairLevel(state.items[task.id])) : coins.RETRY; // 跟讀是自己打分數，只給一點點
  if (task.t !== 'q') return 0;
  const r = state.items[task.id];
  if (S.exam && !r) return coins.EXAM;
  if (task.mode === 'relearn' || S.seen.has(task.id)) return coins.RETRY;
  return coins.reward(BY_ID.get(task.id)?.lv, r?.c || 0, S.scan || !!r?.k, srs.fairLevel(r));
}

/** 告訴花園現在的程度；第一次到新的程度，給一次獎金。回傳這次給了多少（單位 0.1 金幣）。 */
function levelPay() {
  const a = srs.ability();
  coins.level(a);
  let n = 0;
  while (state.paid < a) n += coins.LEVELUP[++state.paid] || 0;
  if (n) { coins.earn(n); save(); toast(`證明有 L${a} 的程度，獎金 ${coins.money(n)}`); }
  return n;
}

function answer(result, given = {}) {
  if (S.answered) return;
  tick();
  S.answered = true;
  const task = S.cur;
  const q = task.q;
  const counted = task.mode !== 'relearn';
  const pay = result === 'right' ? coinFor(task) : 0; // 要在記錄作答之前算，才知道以前答對幾次

  if (S.gen) {
    S.gen.record(result, task, given);
    if (S.mock) { // 模擬考：不公布對錯，標一下選了哪個就換下一題
      S.n++; if (result === 'right') S.right++;
      S.coin = (S.coin || 0) + (pay ? coins.earn(pay) : 0);
      save();
      app.querySelectorAll('.choice').forEach((b, i) => { b.disabled = true; b.classList.toggle('chosen', i === given.i); });
      const here = S;
      setTimeout(() => { if (S === here && S.cur === task) nextTask(); }, 220);
      return;
    }
  } else if (task.t === 'skill') {
    srs.applySkill(task.k, task.id, result === 'right');
  } else if (task.t === 'read') {
    srs.applyReading(task.pid, result === 'right');
  } else if (task.mode === 'scan') {
    srs.applyScan(task.id, result === 'right');
    if (result !== 'right') S.newCount++;
  } else if (task.t === 'q') {
    const first = !S.seen.has(task.id);
    S.seen.add(task.id);
    const wasNew = !state.items[task.id];
    if (!(S.exam && wasNew)) {
      const mode = first ? task.mode : 'relearn';
      if (first && wasNew && task.mode !== 'check') S.newCount++;
      const { before, after } = srs.apply(task.id, result, mode, Date.now() - S.t0 < srs.FAST_MS);
      if (before < srs.LONG_BOX && after >= srs.LONG_BOX) S.promoted++;
    }
    if (q.type === 'type' && result === 'right' && counted) logDay().ty++;
    if (result !== 'right' && !S.exam) {
      // 至少隔兩題才重考。後面不夠兩題時，先補這輪考過的題目墊著，免得剛看完答案馬上考同一題
      const pad = srs.shuffle([...S.seen].filter((id) => id !== task.id && !S.queue.slice(S.pos).some((x) => x.id === id)));
      while (S.queue.length - S.pos < 2 && pad.length) S.queue.push({ t: 'q', id: pad.pop(), mode: 'relearn', pad: 1 });
      // 看圖題記得圖就會答，同一輪最多重考一次
      if (!task.pad && !(q.pic && !first)) S.queue.splice(Math.min(S.queue.length, S.pos + 3), 0, { t: 'q', id: task.id, mode: 'relearn' });
    }
  }
  if (task.t === 'skill' && task.k === 's') S.said = (S.said || 0) + 1;
  else if (counted) { S.n++; if (result === 'right') S.right++; }
  S.pay = pay ? coins.earn(pay) : 0;
  S.coin = (S.coin || 0) + S.pay;
  save();
  if (S.scan && result === 'right') { // 會的字不停留，直接下一題
    app.querySelectorAll('.choice').forEach((b, i) => { b.disabled = true; if (i === q.answer) b.classList.add('correct'); });
    const here = S;
    setTimeout(() => { if (S === here && S.cur === task) nextTask(); }, 350);
    return;
  }
  showFeedback(result, given);
}

function showFeedback(result, given) {
  const task = S.cur;
  const q = task.q;
  if (q.type === 'mc') {
    app.querySelectorAll('.choice').forEach((b, i) => {
      b.disabled = true;
      if (i === q.answer) b.classList.add('correct');
      else if (i === given.i) b.classList.add('wrong');
    });
  }
  app.querySelectorAll('.typeform input, .typeform textarea, .typeform button, [data-act="said"], .tile, #order .btn, [data-act="giveup"]').forEach((el) => { el.disabled = true; });
  const title = q.type === 'say' ? (result === 'right' ? `👍 很好${S.pay ? `<span class="coin">＋${coins.money(S.pay)}</span>` : ''}` : '💪 下次再唸一次，會越來越順') : q.whole && result === 'close' ? '🟡 差一點！大部分都聽對了' : result === 'right' ? `✅ 答對了${S.pay ? `<span class="coin">＋${coins.money(S.pay)}</span>` : ''}` : result === 'close' ? '🟡 差一點！拼字再注意' : S.scan ? '📌 抓到一個生字，排進明天' : '❌ 沒關係，再記一次';
  let ans = '';
  if (q.whole) {
    if (result !== 'right' && given.marks) ans = `<p>聽對 ${given.marks.filter((m) => m[1]).length}／${given.marks.length} 個字，紅色是漏掉或打錯的：</p><p class="en dict">${given.marks.map(([w, ok]) => (ok ? esc(w) : `<b class="miss">${esc(w)}</b>`)).join(' ')}</p>`;
  } else if (q.type === 'type' && result !== 'right') {
    ans = `<p>正確答案：<b class="en">${esc(q.answer)}</b>${given.text ? `　你寫的是 <s class="en">${esc(given.text)}</s>` : ''}</p>`;
  } else if (q.type === 'order' && result !== 'right') {
    ans = `<p>正確句子：<b class="en">${esc(q.answerText)}</b></p>`;
  }
  const again = result !== 'right' && !S.exam && !S.gen && !S.scan && task.t === 'q' && !task.pad && !(q.pic && task.mode === 'relearn') ? '<p class="muted small">等一下會再考一次這題。</p>' : '';
  const r = task.t === 'q' ? state.items[task.id] : null;
  const easy = result === 'right' && !S.exam && !S.gen && r && r.b < 3 && !q.pic // 看圖題答對就會休息 3 週，不用再按
    ? `<button class="btn ghost wide" data-act="known">😎 太簡單，近期別再考（${KNOWN_TIP}）</button>` : '';
  app.querySelector('#fb').innerHTML = `
    <div class="fb ${result}"><div class="fbt">${title}</div>${ans}${explainHTML(task)}${again}</div>
    <div class="foot"><button class="btn big" data-act="next" id="nextBtn">繼續</button>${easy}</div>`;
  if (q.speakAfter && state.settings.autoSpeak) speak(q.speakAfter);
  const nb = app.querySelector('#nextBtn');
  nb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function finishSession() {
  tick();
  const s = S;
  S = null;
  delete root.dataset.mode;
  nav.hidden = false;
  if (state.onboarded) levelPay();
  if (s.onFinish) { app.innerHTML = s.onFinish(s); window.scrollTo(0, 0); return; }
  if (s.n > 0 || s.said) { const lg = logDay(); lg.s++; if (s.night) lg.nt++; }
  if (s.est) srs.learnSpeed(s.est, s.sec || 0);
  const fresh = srs.checkStamps();
  save();
  if (!s.n && s.said) { // 只做跟讀：沒有答對率
    app.innerHTML = `
  <section class="card center summary">
    <div class="hero-emoji">🗣️</div>
    <h2>開口唸了 ${s.said} 句！</h2>
    ${s.coin ? `<p>🪙 這輪賺到 <b>${coins.money(s.coin)}</b></p>` : ''}
    <p class="muted">不用唸得完美，敢開口就會進步。</p>
    ${stampsHTML(fresh)}
    <button class="btn big" data-act="tab" data-v="home">回首頁</button>
  </section>`;
    window.scrollTo(0, 0);
    return;
  }
  const rate = s.n ? s.right / s.n : 0;
  if (rate >= 0.8) confetti();
  app.innerHTML = `
  <section class="card center summary">
    <div class="hero-emoji pop">${rate >= 0.8 ? '🌟' : rate >= 0.5 ? '👍' : '💪'}</div>
    <h2>完成！</h2>
    <div class="stats3">
      <div><b>${s.n}</b><span>題</span></div>
      <div><b>${pct(rate)}</b><span>答對率</span></div>
      <div><b>${s.newCount}</b><span>新學</span></div>
    </div>
    ${s.coin ? `<p>🪙 這輪賺到 <b>${coins.money(s.coin)}</b></p>` : ''}
    ${s.promoted ? `<p>🎉 有 <b>${s.promoted}</b> 個進入「長期記住」</p>` : ''}
    <p class="muted">明天預計複習 ${srs.dueOn(today() + 1)} 個。答錯的明天會再出現，不用硬背。</p>
    ${stampsHTML(fresh)}
    ${s.est ? '<button class="btn big" data-act="daily" data-type="daily">再練一組</button><button class="btn ghost wide" data-act="tab" data-v="home">今天到這裡，回首頁</button>' : '<button class="btn big" data-act="tab" data-v="home">回首頁</button>'}
  </section>`;
  window.scrollTo(0, 0);
}

function stampsHTML(list) {
  if (!list.length) return '';
  return `<div class="newstamps"><p><b>護照新印章！</b></p>${list.map((st) => `<div class="stamp got"><span>${st.icon}</span><b>${st.name}</b><small>${st.desc}</small></div>`).join('')}</div>`;
}

// ───────── tests ─────────
function startPlacement() {
  const gen = T.placement({ sound: state.settings.sound && canSpeak(), typing: state.settings.typing });
  startSession({
    title: '實力測驗', gen, exam: true,
    onFinish: () => {
      const res = gen.result();
      if (res.n < 5) { render(); return app.innerHTML; }
      const first = !state.tests.some((x) => x.kind === 'placement');
      state.tests.push({ day: today(), kind: 'placement', v: 2, score: res.score, lo: res.lo, hi: res.hi, level: res.suggested, acc: res.acc });
      state.estimate = res.score;
      if (first || !state.onboarded) state.level = res.suggested;
      state.onboarded = true;
      levelPay();
      const fresh = srs.checkStamps();
      save();
      const names = { cloze: '單字填空', grammar: '文法', typed: '拼字', recall: '單字', listen: '聽力', read: '閱讀' };
      const parts = Object.entries(res.parts).map(([k, p]) => `<div><b>${p.c}/${p.n}</b><span>${names[k]}</span></div>`).join('');
      const diff = res.suggested !== state.level;
      return `
      <section class="card center summary">
        <div class="hero-emoji">📏</div>
        <h2>推估多益 ${res.lo}–${res.hi} 分</h2>
        <p class="muted">最可能落在 <b>${res.score}</b> 分左右（答對 ${res.n} 題中的 ${Math.round(res.acc * res.n)} 題）</p>
        <p class="muted small">已扣掉「用猜的也會對」的機率，題目也盡量挑你還沒在 App 學過的，所以分數不會因為背過題目而灌水。這不是正式成績：真正的多益有一半是聽力，這裡只測了幾題。</p>
        <div class="stats3">${parts}</div>
        <p>建議等級：<b>L${res.suggested} ${LEVELS[res.suggested].name}</b>（${LEVELS[res.suggested].band}，相當於${LEVELS[res.suggested].cert}）</p>
        ${first ? `<p class="muted">已從 L${state.level} 開始。比這級簡單的內容會用「快速抽考」帶過，會的就跳過。</p>` : ''}
        ${!first && diff ? `<p class="muted">你目前在 L${state.level}。</p><button class="btn ghost wide" data-act="setlevel" data-l="${res.suggested}">改到 L${res.suggested}</button>` : ''}
        ${stampsHTML(fresh)}
        <button class="btn big" data-act="tab" data-v="home">開始學習</button>
      </section>`;
    },
  });
}

function startMock() {
  const sound = state.settings.sound && canSpeak(), gen = T.mock({ sound });
  startSession({
    title: '模擬考', gen, exam: true, mock: true, began: Date.now(),
    onFinish: (s) => {
      const res = gen.result(), min = Math.max(1, Math.round((Date.now() - s.began) / 60000));
      const prev = state.tests.filter((x) => x.kind === 'mock' && x.full === res.full).slice(-1)[0];
      state.tests.push({ day: today(), kind: 'mock', score: res.score, lo: res.lo, hi: res.hi, c: res.c, n: res.n, full: res.full });
      logDay().s++;
      const fresh = srs.checkStamps();
      save();
      const diff = prev ? res.score - prev.score : 0;
      return `
      <section class="card center summary">
        <div class="hero-emoji">📝</div>
        <h2>推估多益 ${res.lo}–${res.hi} 分</h2>
        <p>答對 <b>${res.c}/${res.n}</b> 題 · 用了 ${min} 分鐘${prev ? ` · 比上次${diff >= 0 ? '多' : '少'} ${Math.abs(diff)} 分` : ''}</p>
        ${s.coin ? `<p>🪙 賺到 <b>${coins.money(s.coin)}</b></p>` : ''}
        <div class="parts">${Object.entries(res.parts).map(([k, p]) => `<div><span>Part ${k}<small>${T.PARTS[k]}</small></span><div class="bar"><i style="width:${pct(p.c / p.n)}"></i></div><b>${p.c}/${p.n}</b></div>`).join('')}</div>
        <p class="muted small">題數比正式考試少，分數只是估計，看趨勢就好。${res.full ? '' : '這次沒有考聽力，和正式考試差比較多。'}</p>
        ${stampsHTML(fresh)}
        <button class="btn big" data-act="tab" data-v="home">回首頁</button>
      </section>
      ${res.wrong.length ? `<h3 class="sec">錯題檢討 <small class="muted">${res.wrong.length} 題，點開看解說</small></h3>${res.wrong.map(reviewHTML).join('')}` : '<p class="center">全部答對，太厲害了！</p>'}`;
    },
  });
}
/** 考完的檢討：題目、自己選的、正確答案和解說。 */
function reviewHTML({ task, i, part }) {
  const q = task.q, right = q.seq ? q.opts[q.answer] : q.choices[q.answer], mine = q.seq ? q.opts[i] : q.choices[i];
  const head = q.main || q.item?.q || (q.sentence || '').replace(/\[\[[^\]]*\]\]/, '___') || q.label;
  return `<details class="card review"><summary><span class="chip">Part ${part}</span> <span class="en">${esc(q.pic ? q.item.alt : head)}</span></summary>
    ${q.pic ? picHTML(q.item) : ''}${q.doc ? docHTML(q.doc, q.photo) : q.passage ? `<div class="ptext en">${esc(q.passage)}</div>` : ''}${graphicHTML(q.graphic)}
    <p class="small">你選的：<span class="en">${esc(mine ?? '沒有作答')}</span></p><p>正確答案：<b class="en">${esc(right)}</b></p>${explainHTML(task)}</details>`;
}

function startLevelUp() {
  const from = state.level;
  startSession({
    title: `升級考 L${from}`, exam: true, tasks: T.levelUpTasks(state.settings.typing, state.settings.sound && canSpeak()),
    onFinish: (s) => {
      const acc = s.n ? s.right / s.n : 0;
      const passed = acc >= 0.8 && s.n >= 8;
      state.tests.push({ day: today(), kind: 'levelup', from, passed, acc });
      if (passed && state.level < MAX_LEVEL) state.level = from + 1;
      levelPay();
      const fresh = srs.checkStamps();
      save();
      return `
      <section class="card center summary">
        <div class="hero-emoji">${passed ? '🎉' : '💪'}</div>
        <h2>${passed ? `升級成功！現在是 L${state.level} ${LEVELS[state.level].name}` : '還差一點'}</h2>
        <p>答對 ${s.right}/${s.n}（${pct(acc)}）${passed ? '' : '，需要 80%'}</p>
        <p class="muted">${passed ? '新的等級內容會從明天的每日任務開始出現。' : '答錯的已經排進明天的複習。繼續每天練習，幾天後再來挑戰。'}</p>
        ${stampsHTML(fresh)}
        <button class="btn big" data-act="tab" data-v="home">回首頁</button>
      </section>`;
    },
  });
}

// ───────── actions ─────────
const actions = {
  tab(el) { view = el.dataset.v; render(); },
  'sound-help'() { soundHelp(); },
  'sound-try'() { sayForced('Hello! Can you hear me now?'); },
  'sound-close'() { document.getElementById('nosound')?.close(); },
  'no-listen'() { noListen(); },
  'listen-on'() { state.settings.sound = true; state.settings.hush = false; save(); render(); toast('聽力題打開了'); },
  placement() { startPlacement(); },
  'skip-onboard'() { state.onboarded = true; state.level = 1; save(); view = 'home'; render(); },
  'hide-tip'() { state.settings.tipHidden = true; save(); render(); },
  daily(el) {
    const type = el.dataset.type;
    const titles = { daily: '今日任務', quick: '快速 5 分鐘', night: '睡前複習' };
    const tasks = srs.buildDaily(type);
    startSession({
      title: titles[type], tasks, night: type === 'night', est: type === 'daily' ? srs.roundSecs(tasks) : 0,
      empty: type === 'night' ? '還沒有學過的內容，先做今日任務吧 🌙' : '今天沒有要做的了，可以去自由練習！',
    });
  },
  scan() {
    startSession({
      title: '⚡ 單字快篩', scan: true, tasks: srs.buildScan(), empty: '單字都看過了 👍',
      onFinish: (s) => {
        if (s.n) logDay().s++;
        const fresh = srs.checkStamps();
        save();
        return `
        <section class="card center summary">
          <div class="hero-emoji">⚡</div>
          <h2>這輪快篩完成</h2>
          <div class="stats3">
            <div><b>${s.right}</b><span>本來就會</span></div>
            <div><b>${s.newCount}</b><span>抓到生字</span></div>
            <div><b>${srs.scanPool().length}</b><span>還沒看過</span></div>
          </div>
          ${s.coin ? `<p>🪙 這輪賺到 <b>${coins.money(s.coin)}</b></p>` : ''}
          <p class="muted">會的字一週後再確認一次。生字明天開始出現在今日任務。${s.newCount >= srs.pace().nw ? '<br><b>今天的生字夠多了</b>，再篩下去，明天的複習會變多。' : ''}</p>
          ${stampsHTML(fresh)}
          ${s.newCount >= srs.pace().nw
    ? '<button class="btn big" data-act="tab" data-v="home">回首頁</button><button class="btn ghost wide" data-act="scan">還是再篩一輪</button>'
    : '<button class="btn big" data-act="scan">再篩一輪</button><button class="btn ghost wide" data-act="tab" data-v="home">回首頁</button>'}
        </section>`;
      },
    });
  },
  extra() {
    startSession({ title: '加碼學習', tasks: srs.interleave([], srs.pickNew(5, 0)), empty: '目前等級的新內容都學過了！' });
  },
  topic(el) { tripTopic = el.dataset.t; view = 'topic'; render(); },
  'say-seq'() { if (S?.cur?.q?.seq) speakSeq(S.cur.q.seq, undefined, S.cur.q.voices); },
  city(el) { worldCity = el.dataset.c; view = 'city'; render(); },
  'city-learn'() {
    const c = CITY_BY_ID[worldCity];
    startSession({ title: `${c.flag} ${c.name}`, tasks: srs.buildPractice(srs.cityFilter(c.id), 10, true) });
  },
  'city-exam'() { startCityExam(CITY_BY_ID[worldCity]); },
  'topic-practice'() {
    const t = TOPIC_BY_ID[tripTopic];
    startSession({ title: `${t.icon} ${t.name}`, tasks: srs.buildPractice(topicFilter(t.id), 10, true) });
  },
  known() {
    const id = S.cur.id;
    srs.markKnown(id);
    // 拿掉這一輪後面同一個項目的題目
    S.queue = S.queue.filter((x, i) => i < S.pos || x.id !== id);
    save();
    toast('好，一週後再考一次確認 👍');
    nextTask();
  },
  show(el) { const it = BY_ID.get(el.dataset.id); if (it) showCard(it); },
  'close-show'() { document.querySelector('.showcard')?.remove(); },
  practice(el) {
    const c = srs.CATS.find((x) => x.id === el.dataset.c);
    startSession({ title: c.name, tasks: srs.buildPractice(c.filter) });
  },
  voa(el) {
    const p = READING_BY_ID.get(el.dataset.p);
    startSession({ title: p.title, tasks: p.qs.map((_, qi) => ({ t: 'read', pid: p.id, qi })) });
  },
  'practice-read'() {
    const p = srs.pickReading(true, 'read');
    startSession({ title: '短文閱讀', tasks: p ? p.qs.map((_, qi) => ({ t: 'read', pid: p.id, qi })) : [] });
  },
  'practice-kind'(el) {
    const p = srs.pickReading(true, el.dataset.k);
    if (!p) { toast('等級再高一點就會出現'); return; }
    startSession({ title: p.title, tasks: p.qs.map((_, qi) => ({ t: 'read', pid: p.id, qi })) });
  },
  'practice-talk'() {
    if (!state.settings.sound || !canSpeak()) { toast('聽力題目前是關閉的，可以到「我的 → 設定」打開'); return; }
    const p = srs.pickReading(true, 'talk');
    startSession({ title: p ? p.title : '', tasks: p ? p.qs.map((_, qi) => ({ t: 'read', pid: p.id, qi })) : [] });
  },
  mistakes() {
    const ids = srs.mistakes().slice(0, 12);
    startSession({ title: '錯題本', tasks: srs.shuffle(ids.map((id) => ({ t: 'q', id, mode: 'practice' }))), empty: '目前沒有錯題 👍' });
  },
  typing() {
    if (!state.settings.typing) { toast('拼字題目前是關閉的，可以到「我的 → 設定」打開'); return; }
    const ids = srs.shuffle(Object.keys(state.items).filter((id) => BY_ID.has(id) && BY_ID.get(id).kind !== 'grammar')).slice(0, 10);
    startSession({
      title: '打字挑戰',
      tasks: ids.map((id) => ({ t: 'q', id, mode: 'practice', kind: BY_ID.get(id).kind === 'vocab' ? 'type-word' : 'ph-type' })),
    });
  },
  levelup() { startLevelUp(); },
  mock() { startMock(); },
  setlevel(el) { state.level = Number(el.dataset.l); save(); view = 'home'; render(); toast(`已改到 L${state.level}`); },
  wf(el) { const k = el.dataset.k; wordsFilter[k] = k === 'lv' ? Number(el.dataset.v) : el.dataset.v; render(); },
  say(el) { nowSaying(-1); sayForced(el.dataset.text); },
  'test-voice'() { sayForced('Welcome to our booth! Is there anything I can help you with?'); },
  next() {
    if (!S) return;
    if (S.cur.t !== 'teach' && S.cur.t !== 'ready' && !S.answered) return;
    nextTask();
  },
  back() { // 預覽時回上一張
    if (S?.cur?.t === 'teach' && S.pos > 1) { S.pos -= 2; nextTask(); } },
  replay() {
    if (S?.cur?.t !== 'ready') return;
    const { ids } = S.cur;
    S.queue = [...ids.map((id, i) => ({ t: 'teach', id, i, of: ids.length })), { t: 'ready', ids }, ...S.queue.slice(S.pos)];
    S.pos = 0;
    nextTask();
  },
  quit() {
    if ((S.exam || S.gen) && !confirm('離開會放棄這次測驗，確定嗎？')) return;
    tick();
    const s = S;
    S = null;
    delete root.dataset.mode;
    save();
    if (!s.exam && s.n >= 5) { logDay().s++; srs.checkStamps(); save(); }
    render();
  },
  play(el) { if (S?.cur?.q?.lines) playLines(S.cur.q, el.dataset.slow ? 0.65 : undefined); },
  slow(el) { configure(state.settings.voice, 0.6); rawSpeak(el.dataset.text); },
  said(el) { if (S && !S.answered) answer(el.dataset.ok ? 'right' : 'wrong'); },
  skill(el) {
    const k = el.dataset.k, s = state.settings;
    if (!s.sound || !canSpeak()) { toast('聽力題目前是關閉的，可以到「我的 → 設定」打開'); return; }
    if (k === 'd' && !s.typing) { toast('拼字題目前是關閉的，可以到「我的 → 設定」打開'); return; }
    startSession({ title: k === 'd' ? '整句聽寫' : '跟讀', tasks: srs.pickSkill(k, k === 'd' ? 6 : 8), empty: '先學幾個單字或句子再來' });
  },
  choose(el) {
    if (!S || S.answered) return;
    const i = Number(el.dataset.i);
    answer(i === S.cur.q.answer ? 'right' : 'wrong', { i });
  },
  giveup() {
    if (!S || S.answered) return;
    answer('wrong', { text: '' });
  },
  tile(el) {
    const q = S.cur.q;
    if (S.answered) return;
    q.picked.push(Number(el.dataset.i));
    app.querySelector('#order').innerHTML = orderHTML(q);
  },
  untile(el) {
    const q = S.cur.q;
    if (S.answered) return;
    q.picked.splice(Number(el.dataset.k), 1);
    app.querySelector('#order').innerHTML = orderHTML(q);
  },
  'check-order'() {
    const q = S.cur.q;
    if (S.answered) return;
    const said = q.picked.map((i) => q.tokens[i]).join(' ');
    answer(said === q.answerText ? 'right' : 'wrong', { text: said });
  },
  async export() {
    const text = exportJSON();
    const name = `english-backup-${new Date().toISOString().slice(0, 10)}.json`;
    try {
      const file = new File([text], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: '英文學習備份' });
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
  import() { document.getElementById('importFile').click(); },
  reset() {
    if (!confirm('確定要清除所有學習紀錄嗎？建議先匯出備份。')) return;
    if (!confirm('真的確定？這個動作無法復原。')) return;
    resetAll();
    view = 'welcome';
    render();
  },
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.act];
  if (fn) { e.preventDefault(); fn(el, e); }
});

document.addEventListener('submit', (e) => {
  const form = e.target.closest('[data-form="type"]');
  if (!form) return;
  e.preventDefault();
  if (!S || S.answered) return;
  const val = form.querySelector('.type').value;
  if (!val.trim()) return;
  if (S.cur.q.whole) { const r = Q.checkSentence(val, S.cur.q.answer); answer(r.result, { text: val, marks: r.marks }); return; }
  answer(Q.checkTyped(val, S.cur.q), { text: val });
});

document.addEventListener('change', async (e) => {
  const el = e.target;
  if (el.id === 'importFile' && el.files[0]) {
    try {
      const got = importJSON(await el.files[0].text());
      el.value = '';
      if (got.pet) { toast(`${got.pet}裝好了，到花園的圖鑑找牠`); return; }
      coins.study(srs.totals().sec);
      levelPay();
      toast(got.garden ? '匯入完成，花園也搬過來了' : '匯入完成');
      view = 'home';
      render();
    } catch (err) {
      toast('匯入失敗：' + err.message);
    }
    return;
  }
  const key = el.dataset.setting;
  if (!key || !(key in DEFAULT_SETTINGS)) return;
  if (key === 'sound') state.settings.hush = false; // 自己在設定關的，不用提醒
  state.settings[key] = el.type === 'checkbox' ? el.checked : 'num' in el.dataset ? Number(el.value) : el.value;
  save();
  if (key === 'theme') applyTheme();
});

document.addEventListener('keydown', (e) => {
  if (!S) return;
  if (e.key === 'Enter' && !S.answered && !e.isComposing && e.target.matches?.('textarea.type')) { e.preventDefault(); e.target.form.requestSubmit(); return; }
  if (e.key === 'Enter' && (S.answered || S.cur.t === 'teach' || S.cur.t === 'ready') && !e.isComposing) {
    e.preventDefault();
    nextTask();
    return;
  }
  if (!S.answered && S.cur.q && S.cur.q.type === 'mc' && /^[1-4]$/.test(e.key) && document.activeElement?.tagName !== 'INPUT') {
    const i = Number(e.key) - 1;
    if (i < S.cur.q.choices.length) answer(i === S.cur.q.answer ? 'right' : 'wrong', { i });
    // keep the UI in sync with keyboard answers
  }
});

onSilent(() => { document.querySelectorAll('.nosound').forEach((b) => { b.textContent = '好像沒有唸出來，點這裡看怎麼辦'; b.classList.add('warn'); }); });
onVoices(() => { if (!S && view === 'me') render(); });

// ───────── boot ─────────
// 在花園釣魚答的題目，收進學習紀錄。練習途中不收，等回到其他畫面再收
function mail() { if (!S && state.onboarded && srs.takeInbox()) { save(); render(); } coins.study(srs.totals().sec); if (state.onboarded && !S) levelPay(); }
window.addEventListener('pageshow', mail);
window.addEventListener('storage', mail);
document.addEventListener('visibilitychange', () => { if (!document.hidden) mail(); });
// 花園和這個 App 放在同一個網站時，才顯示入口
fetch('./garden/index.html').then((r) => { hasGarden = r.ok; gardenIcon(); }).catch(() => {});
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  // 有新版：在背景下載好就跳出按鈕，點了才換。練習途中不打擾，等練完再出現
  const sw = navigator.serviceWorker; let had = !!sw.controller, at = Date.now();
  const look = () => { if (document.hidden || Date.now() - at < 6e5) return; at = Date.now(); sw.getRegistration().then((r) => r && r.update()).catch(() => {}); };
  document.addEventListener('visibilitychange', look); window.addEventListener('pageshow', look);
  const show = () => { if (S) { setTimeout(show, 3000); return; } if (document.getElementById('newer')) return; const b = document.createElement('button'); b.id = 'newer'; b.textContent = '有新版，點一下更新'; b.onclick = () => { save(); location.reload(); }; document.body.append(b); };
  sw.addEventListener('controllerchange', () => { if (had) show(); had = true; });
}
// 看圖題的照片在背景慢慢下載好，沒網路時也看得到。省流量模式就不先抓
if ('caches' in window) setTimeout(async () => {
  if (!navigator.serviceWorker?.controller || navigator.connection?.saveData) return;
  try {
    const c = await caches.open('pics-v1');
    for (const id of PHOTOS) { const u = `./pics/${id}.webp`; if (!(await c.match(u))) await fetch(u); }
  } catch (e) { /* 沒網路，下次再抓 */ }
}, 8000);
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

render();
