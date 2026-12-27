// 使用手機內建的英文語音朗讀（iPhone 有美式、英式等多種聲音，離線也能用）。
let voices = [];
const listeners = new Set();
let pref = { name: '', rate: 0.9 };

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

function refresh() {
  if (!canSpeak()) return;
  voices = speechSynthesis.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang));
  listeners.forEach((f) => f());
}

if (canSpeak()) {
  refresh();
  try { speechSynthesis.addEventListener('voiceschanged', refresh); } catch (e) { speechSynthesis.onvoiceschanged = refresh; }
}

export const englishVoices = () => voices;
export const onVoices = (f) => listeners.add(f);
export function configure(name, rate) { pref = { name, rate }; }

function chooseVoice() {
  if (pref.name) {
    const v = voices.find((x) => x.name === pref.name);
    if (v) return v;
  }
  return (
    voices.find((v) => /en[-_]US/i.test(v.lang) && /Samantha|Ava|Allison|Google US/i.test(v.name)) ||
    voices.find((v) => /en[-_]US/i.test(v.lang)) ||
    voices[0]
  );
}

/** 和主要聲音不同口音的第二個聲音（多益聽力會混用美、英、澳、加口音）。 */
function altVoice(main) {
  const others = voices.filter((v) => v !== main);
  return (
    others.find((v) => /en[-_](GB|AU|CA|IE)/i.test(v.lang)) ||
    others.find((v) => /en[-_]US/i.test(v.lang)) ||
    main
  );
}

/** 三人對話的第三個聲音。手機上找不到第三種時，用第二個聲音調低音調。 */
function thirdVoice(a, b) { return voices.find((v) => v !== a && v !== b && /en[-_](AU|CA|IE|IN|ZA|US|GB)/i.test(v.lang)); }

/** 依序唸好幾段：第一段用主要聲音，其餘用第二個聲音（像 Part 2 的問句和回應由不同人說）。 */
export function speakSeq(texts, rate, second) {
  if (!canSpeak() || !texts.length) return;
  speechSynthesis.cancel();
  const v1 = chooseVoice();
  const v2 = altVoice(v1), v3 = thirdVoice(v1, v2);
  texts.forEach((t, i) => {
    const u = new SpeechSynthesisUtterance(t);
    const n = second ? Number(second[i]) : i ? 1 : 0; // second：每一句是第幾個人說的（對話用）
    const v = [v1, v2, v3 || v2][n] || v2;
    if (n === 2 && !v3) u.pitch = 0.7;
    if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = 'en-US'; }
    u.rate = rate ?? pref.rate;
    speechSynthesis.speak(u);
  });
}

export function speak(text, rate) {
  if (!canSpeak() || !text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = chooseVoice();
  if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = 'en-US'; }
  u.rate = rate ?? pref.rate;
  speechSynthesis.speak(u);
}
