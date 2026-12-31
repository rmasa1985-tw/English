// 出題：全部是英文題型（多益沒有英翻中、中翻英）。
// 單字以「句子填空選字」（Part 5）為主；熟了偶爾考拼字、聽寫。句子用聽力、排句子、填空。
import { ITEMS, plain, keyOf } from './content.js';
import { shuffle } from './srs.js';
import { CLOZE as CLOZE0 } from './cloze.js';
import { WORD_CLOZE } from './words/index.js';

const CLOZE = { ...WORD_CLOZE, ...CLOZE0 };

const VOC = ITEMS.filter((i) => i.kind === 'vocab');
const PHR = ITEMS.filter((i) => i.kind === 'phrase');
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export const tokens = (item) => plain(item.en).split(/\s+/).filter(Boolean);
const canOrder = (item) => { const n = tokens(item).length; return n >= 4 && n <= 12; };

// 中文意思的核心詞（去掉括號說明，用；、分開）。意思有重疊的不拿來當干擾選項，避免兩個都對。
const zhTerms = (zh) => zh.replace(/（[^）]*）/g, '').split(/[；;、，]/).map((t) => t.trim()).filter(Boolean);
const overlaps = (a, b) => { const A = zhTerms(a.zh); return zhTerms(b.zh).some((t) => A.includes(t)); };

/** prefer 可以是一個條件，或由嚴到寬的多個條件（陣列）。 */
function others(item, pool, keyFn, n, prefer) {
  const used = new Set([keyFn(item)]);
  const sh = shuffle(pool.filter((p) => p !== item && !overlaps(p, item)));
  const tiers = Array.isArray(prefer) ? prefer : [prefer];
  const ordered = [];
  const taken = new Set();
  for (const f of [...tiers, () => true]) for (const p of sh) if (!taken.has(p) && f(p)) { taken.add(p); ordered.push(p); }
  const out = [];
  for (const p of ordered) {
    const k = keyFn(p);
    if (!k || used.has(k)) continue;
    used.add(k);
    out.push(k);
    if (out.length >= n) break;
  }
  return out;
}
function mcFrom(correct, wrongs) {
  const choices = shuffle([correct, ...wrongs]);
  return { choices, answer: choices.indexOf(correct) };
}
/** 例句裡的形式：原形、-ed、-ing、-s、其他。 */
function formClass(it) {
  const f = keyOf(it.ex).toLowerCase();
  const w = it.w.toLowerCase();
  if (f === w) return 'base';
  if (/ing$/.test(f) && !/ing$/.test(w)) return 'ing';
  if (/ed$/.test(f) && !/ed$/.test(w)) return 'ed';
  if (/s$/.test(f) && !/s$/.test(w)) return 's';
  return 'other';
}
const near = (it) => (p) => p.pos === it.pos && Math.abs(p.lv - it.lv) <= 1;
const sameScene = (it) => (p) => p.scene === it.scene && Math.abs(p.lv - it.lv) <= 1;
// 空格用 [[…]] 標記，畫面上畫成格子：[[_]] 是一般空格；[[l___]] 是「l 開頭、共 4 個字母」的拼字提示
// （字母各佔一格，不會把 l 看成句子裡的 I）。
const blank = (s) => s.replace(/\{[^}]+\}/, '[[_]]');
const blankHint = (s) => s.replace(/\{([^}]+)\}/, (_, k) => '[[' + k[0] + [...k.slice(1)].map((c) => (/[a-z]/i.test(c) ? '_' : c)).join('') + ']]');
const matchCase = (form) => (w) => /^[A-Z]/.test(form) ? w[0].toUpperCase() + w.slice(1) : w[0].toLowerCase() + w.slice(1);

// ── 多益 Part 2：聽問句，選回應 ──
export const P2_KINDS = ['p2-text', 'p2-audio', 'p2-read'];
function listenKind(box, mode, ctx) {
  if (!ctx.sound) return 'p2-read'; // 沒開聲音：改成看文字選回應
  if (mode === 'new' || mode === 'check' || mode === 'relearn' || box <= 2) return 'p2-text';
  return 'p2-audio'; // 熟了以後跟正式考試一樣，回應也只用聽的
}
const ABC = ['A', 'B', 'C'];
function pictureQ(it, sound) {
  const order = shuffle([0, 1, 2, 3]), opts = order.map((i) => it.o[i]);
  const base = { item: it, type: 'mc', answer: order.indexOf(it.a), opts, choicesEn: true, pic: it.pic };
  if (!sound) return { ...base, kind: 'p1-read', label: '看圖，選出描述正確的一句（聲音關閉中，改用看的）', choices: opts };
  return { ...base, kind: 'p1-audio', label: '看圖，聽四句描述，選對的那一句', listen: true, speak: it.q, autoSpeak: true, audioOnly: true, seq: opts.map((o, i) => `${'ABCD'[i]}. ${o}`), voices: [0, 0, 0, 0], choices: ['(A)', '(B)', '(C)', '(D)'] };
}
function listeningQ(it, kind) {
  const order = shuffle([0, 1, 2]);
  const opts = order.map((i) => it.o[i]);
  const base = { kind, item: it, type: 'mc', answer: order.indexOf(it.a), opts, choicesEn: true };
  if (kind === 'p2-read') {
    return { ...base, label: '選出最適合的回應（聲音關閉中，改用看的）', main: it.q, mainEn: true, choices: opts };
  }
  if (kind === 'p2-text') {
    return { ...base, label: '聽問句，選出最適合的回應', listen: true, speak: it.q, autoSpeak: true, choices: opts };
  }
  return {
    ...base, label: '跟正式考試一樣：問句和三個回應都只用聽的', listen: true, speak: it.q, autoSpeak: true, audioOnly: true,
    seq: [it.q, ...opts.map((o, i) => `${ABC[i]}. ${o}`)], choices: ABC.map((l) => `(${l})`),
  };
}

// 「聽句子選字」只聽頭尾音就猜得到，多益也不考，所以只偶爾出一題換換口味。聽力改由看圖、選回應、短對話來練（srs.js 的 pickListen）。
const HEAR = 0.04;
// 'ph-zh-en'（看中文選英文）只在「沒開聲音、不能排句子、也沒開拼字」時當最後的備案。
const VOCAB_KINDS = ['cloze-mc', 'hear-cloze', 'recall', 'type-word', 'dictation'];
const PHRASE_KINDS = ['ph-hear', 'order', 'ph-type', 'ph-zh-en'];

function pickKind(item, box, mode, ctx) {
  // 片語中間夾了受詞（cheer him up）時不考拼字，整串打出來太為難
  const split = item.kind === 'vocab' && keyOf(item.ex).split(' ').length > item.w.split(' ').length;
  const T = ctx.typing && !split, A = ctx.sound;
  if (item.kind === 'vocab') {
    if (A && (mode === 'new' || box <= 1) && mode !== 'check' && mode !== 'relearn' && Math.random() < HEAR) return 'hear-cloze';
    if (mode === 'new') return ctx.mates?.length > 3 && Math.random() < 0.5 ? 'recall' : 'cloze-mc';
    if (mode === 'check' || mode === 'relearn' || box === 2) return 'cloze-mc';
    if (box <= 1) return 'cloze-mc';
    // 「早就會了」的字，一週後要拼得出來才算數；其他字偶爾考拼字
    if (box === 3) return T && (ctx.known || Math.random() < 0.3) ? 'type-word' : 'cloze-mc';
    return pick(['cloze-mc', 'cloze-mc', T ? 'type-word' : 'cloze-mc', T && A ? 'dictation' : 'cloze-mc']);
  }
  const ord = canOrder(item);
  const fall = (...ks) => ks.find(Boolean) || 'ph-zh-en';
  const hear = A && 'ph-hear', order = ord && 'order', type = T && 'ph-type';
  // 「聽句子選句子」也一樣，聽第一個字就猜得到：只有句子太長不能排的時候才用
  if (box < 3 || mode === 'check' || mode === 'new' || mode === 'relearn') return fall(order, hear, type);
  if (box === 3) return fall(type, order, hear);
  return pick([type, order].filter(Boolean)) || hear || 'ph-zh-en';
}

function validKind(item, kind, ctx) {
  if (!kind) return false;
  if (item.kind === 'vocab') {
    if (!VOCAB_KINDS.includes(kind)) return false;
    if (kind === 'hear-cloze') return ctx.sound;
    if (kind === 'dictation') return ctx.sound && ctx.typing;
    if (kind === 'type-word') return ctx.typing;
    return true;
  }
  if (!PHRASE_KINDS.includes(kind) || kind === 'ph-zh-en') return false;
  if (kind === 'order') return canOrder(item);
  if (kind === 'ph-hear') return ctx.sound;
  if (kind === 'ph-type') return ctx.typing;
  return true;
}

/** ctx: { typing, sound, box, known?, kind? } */
export function make(item, mode, ctx = {}) {
  if (item.kind === 'grammar') return grammarQ(item);
  if (item.pic) return pictureQ(item, ctx.sound && ctx.kind !== 'p2-read' && ctx.kind !== 'p1-read');
  if (item.kind === 'listening') {
    const ok = P2_KINDS.includes(ctx.kind) && (ctx.kind === 'p2-read' || ctx.sound);
    return listeningQ(item, ok ? ctx.kind : listenKind(ctx.box || 0, mode, ctx));
  }
  const kind = validKind(item, ctx.kind, ctx) ? ctx.kind : pickKind(item, ctx.box || 0, mode, ctx);
  return item.kind === 'vocab' ? vocabQ(item, kind, ctx.mates) : phraseQ(item, kind, ctx.mates);
}

/** 填空的 4 個選項：答案＋人工檢查過的 3 個錯誤選項（js/cloze.js）。沒有的話才臨時挑。 */
function clozeChoices(it) {
  const form = keyOf(it.ex);
  let wrongs = CLOZE[it.w];
  if (!wrongs || wrongs.length < 3) {
    // 干擾選項要和答案「同一種變化」（都加 -ed、都加 -s…），不能只靠文法就猜出答案
    const fc = formClass(it);
    const same = (p) => formClass(p) === fc && !p.w.includes(' ') === !it.w.includes(' ');
    wrongs = others(it, VOC, (x) => keyOf(x.ex).toLowerCase(), 3, [(p) => near(it)(p) && same(p), (p) => p.pos === it.pos && same(p), same, near(it)]);
  }
  return mcFrom(form, wrongs.map(matchCase(form)));
}

/**
 * 同一輪預覽過的字拿來當錯誤選項：每個選項都眼熟，就不能靠「剛剛看過」猜。
 * 只用在聽句子（聲音會決定答案）和看意思選字，不用在一般填空，免得有兩個字都說得通。
 */
function mateWords(it, mates, form) {
  const l = mates.map((id) => ITEMS_BY.get(id)).filter((m) => m && m.kind === 'vocab' && m !== it);
  return l.length ? others(it, l, form, 3, near(it)).slice(0, 3) : [];
}
function mateChoices(it, mates, form) {
  const right = form(it), got = mateWords(it, mates, form), low = (w) => w.toLowerCase();
  for (const w of clozeChoices(it).choices) if (got.length < 3 && low(w) !== low(right) && !got.some((g) => low(g) === low(w))) got.push(w);
  return mcFrom(right, form(it) === keyOf(it.ex) ? got.map(matchCase(right)) : got);
}
const ITEMS_BY = new Map(ITEMS.map((i) => [i.id, i]));

function vocabQ(it, kind, mates = []) {
  const base = { kind, item: it };
  switch (kind) {
    case 'hear-cloze':
      return { ...base, type: 'mc', label: '聽句子，選出空格裡的字', listen: true, speak: plain(it.ex), autoSpeak: true, sentence: blank(it.ex), choicesEn: true, speakAfter: null, ...(mates.length ? mateChoices(it, mates, (x) => keyOf(x.ex)) : clozeChoices(it)) };
    case 'recall':
      return { ...base, type: 'mc', label: '剛才預覽過的字：哪一個是這個意思？', main: it.zh, sub: it.pos, choicesEn: true, speakAfter: it.w, ...mcFrom(it.w, others(it, mates.map((id) => ITEMS_BY.get(id)).filter((m) => m && m.kind === 'vocab'), (x) => x.w, 3, near(it))) };
    case 'type-word':
      return { ...base, type: 'type', label: '拼出空格裡的字', sentence: blankHint(it.ex), sub: it.pos, hint: it.zh, answer: keyOf(it.ex), alts: [it.w], speakAfter: plain(it.ex) };
    case 'dictation':
      return { ...base, type: 'type', label: '聽寫：聽發音，拼出單字', listen: true, speak: it.w, autoSpeak: true, sub: it.pos, answer: it.w, alts: [], speakAfter: null };
    case 'cloze-mc':
    default:
      return { ...base, kind: 'cloze-mc', type: 'mc', label: '選出最適合填入空格的字', sentence: blank(it.ex), choicesEn: true, speakAfter: plain(it.ex), ...clozeChoices(it) };
  }
}

function phraseQ(it, kind, mates = []) {
  const base = { kind, item: it };
  const en = plain(it.en);
  switch (kind) {
    case 'ph-hear': {
      const m = mcFrom(en, others(it, PHR, (x) => plain(x.en), 3, [(x) => mates.includes(x.id), sameScene(it)]));
      return { ...base, type: 'mc', label: '聽句子，選出你聽到的那一句', listen: true, speak: en, autoSpeak: true, choicesEn: true, speakAfter: null, ...m };
    }
    case 'order': {
      const tk = tokens(it);
      let sh = shuffle(tk);
      for (let i = 0; i < 5 && sh.join(' ') === tk.join(' '); i++) sh = shuffle(tk);
      return { ...base, type: 'order', label: '把字排成正確的句子', hint: it.zh, tokens: sh, answerText: tk.join(' '), picked: [], speakAfter: en };
    }
    case 'ph-type':
      return { ...base, type: 'type', label: '拼出空格裡的字', sentence: blankHint(it.en), hint: it.zh, answer: keyOf(it.en), alts: [], speakAfter: en };
    case 'ph-zh-en':
    default: {
      // 備案：聲音關閉、句子太短不能排、拼字也關閉時才會用到
      const m = mcFrom(en, others(it, PHR, (x) => plain(x.en), 3, sameScene(it)));
      return { ...base, kind: 'ph-zh-en', type: 'mc', label: '英文怎麼說？', main: it.zh, choicesEn: true, speakAfter: en, ...m };
    }
  }
}

export function grammarQ(it) {
  const correct = it.o[it.a];
  const choices = shuffle(it.o);
  return {
    kind: 'grammar', item: it, type: 'mc', label: '文法：選出正確答案',
    sentence: it.q, choices, answer: choices.indexOf(correct), choicesEn: true,
    full: it.q.replace('___', correct), explain: it.zh, speakAfter: it.q.replace('___', correct),
  };
}

/** 每一句是第幾個說話的人：0、1、2 */
const whoSpeaks = (lines) => { const who = [...new Set(lines.map((l) => l[0]))]; return lines.map((l) => who.indexOf(l[0])); };

export function readingQ(p, qi) {
  const [q, o, a, zh] = p.qs[qi];
  const choices = shuffle(o);
  if (p.lines) { // 短對話、短獨白：先只用聽的，作答後才看得到文字
    return {
      kind: 'reading', type: 'mc', label: `${p.kind === 'talk' ? '聽一段話' : '聽對話'} ${qi + 1}/${p.qs.length}`, title: p.title, script: p.text, listen: true, autoSpeak: qi === 0,
      lines: p.lines.map((l) => l[1]), second: whoSpeaks(p.lines), graphic: p.graphic, main: q, mainEn: true, choicesEn: true, choices, answer: choices.indexOf(o[a]), explain: zh,
    };
  }
  return {
    kind: 'reading', type: 'mc', label: `${{ p6: '段落填空', multi: '多篇閱讀', doc: '圖形閱讀', doc2: '雙篇對照' }[p.kind] || '閱讀'} ${qi + 1}/${p.qs.length}`, title: p.title, passage: p.text, doc: p.doc, photo: p.photo, src: p.src, blank: p.kind === 'p6' ? qi + 1 : 0,
    main: q, mainEn: true, choicesEn: true, choices, answer: choices.indexOf(o[a]), explain: zh,
  };
}

const sentenceOf = (it) => plain(it.kind === 'vocab' ? it.ex : it.kind === 'phrase' ? it.en : it.q);
/** 整句聽寫：聽一句，把整句打出來。 */
export function dictQ(it) {
  const s = sentenceOf(it);
  return { kind: 'dict', item: it, type: 'type', whole: true, label: '整句聽寫：聽完把整句打出來（標點不用管）', listen: true, slow: true, speak: s, autoSpeak: true, answer: s, alts: [], speakAfter: s };
}
/** 跟讀：聽一句，照著唸出聲，自己判斷順不順。 */
export function shadowQ(it) {
  const s = sentenceOf(it);
  return { kind: 'shadow', item: it, type: 'say', label: '跟讀：先聽一次，再跟著大聲唸', listen: true, slow: true, speak: s, autoSpeak: true, main2: s, speakAfter: null };
}

const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9'\- ]/g, '').replace(/\s+/g, ' ').trim();

function lev(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return dp[a.length][b.length];
}

const words = (s) => norm(s.replace(/[-–—]/g, ' ')).split(' ').filter(Boolean);
/** 整句比對：找出聽對的字。全對＝right；八成以上＝close。marks 是正確句子的每個字有沒有寫對。 */
export function checkSentence(val, answer) {
  const show = answer.split(/\s+/).flatMap((w) => w.split(/(?<=[-–—])/)).filter((w) => words(w).length), a = show.map((w) => words(w).join(' ')), b = words(val);
  const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const marks = []; let i = 0, j = 0;
  while (i < a.length) {
    if (j < b.length && a[i] === b[j]) { marks.push([show[i], true]); i++; j++; }
    else if (j < b.length && L[i][j + 1] >= L[i + 1][j]) j++;
    else { marks.push([show[i], false]); i++; }
  }
  const hit = marks.filter((m) => m[1]).length;
  return { result: hit === a.length && b.length === a.length ? 'right' : hit / a.length >= 0.8 ? 'close' : 'wrong', marks, hit, n: a.length };
}

/** 'right' | 'close'（差一個字母，或拼出原形但句子要變化）| 'wrong' */
export function checkTyped(val, q) {
  const v = norm(val);
  if (!v) return 'wrong';
  const a = norm(q.answer);
  if (v === a) return 'right';
  if ((q.alts || []).some((x) => norm(x) === v)) return 'close';
  if (a.length >= 5 && lev(v, a) <= 1) return 'close';
  return 'wrong';
}
