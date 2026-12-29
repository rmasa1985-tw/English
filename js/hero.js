// 首頁最上面的海島風景：跟著現在的時間換成早晨、白天、黃昏、夜晚。全部用程式畫，不用下載圖片。
const SKY = {
  dawn: { sky: ['#ffd9b8', '#ffeedd', '#cfe6f5'], sea: ['#8fc6dc', '#5fa6c6'], sun: '#fff3d6', hill: '#8fb98a', hill2: '#6f9f78', land: '#e9d3a6' },
  day: { sky: ['#7cc3f0', '#bfe3f8', '#eef8fd'], sea: ['#5bb8d8', '#2f8fb8'], sun: '#fff6cf', hill: '#7fbf7a', hill2: '#5da26a', land: '#f0dcae' },
  dusk: { sky: ['#4b3f7d', '#c0617f', '#f7a86b'], sea: ['#a9657f', '#4d4a7e'], sun: '#ffd9a0', hill: '#5b5a7a', hill2: '#454668', land: '#b98d86' },
  night: { sky: ['#0f1a3a', '#1c2f5e', '#33508a'], sea: ['#23406f', '#142646'], sun: '#fdf6dc', hill: '#27406a', hill2: '#1c3156', land: '#4b5d84' },
};
export const partOfDay = (h = new Date().getHours()) => (h >= 5 && h < 10 ? 'dawn' : h >= 10 && h < 16 ? 'day' : h >= 16 && h < 19 ? 'dusk' : 'night');
export const GREET = { dawn: '早安', day: '午安', dusk: '傍晚好', night: '晚安' };

const tree = (x, y, k, c, t) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-2" y="-14" width="4" height="14" fill="${t}"/><circle cy="-22" r="11" fill="${c}"/><circle cx="-8" cy="-16" r="8" fill="${c}"/><circle cx="8" cy="-16" r="8" fill="${c}"/></g>`;

export function heroSVG(part = partOfDay()) {
  const c = SKY[part], dark = part === 'night' || part === 'dusk', lit = dark ? '#ffd879' : '#cfeaf6';
  const stars = part === 'night' ? [[30, 30], [78, 18], [120, 48], [165, 24], [214, 40], [250, 16], [338, 70], [372, 28], [56, 72], [190, 74], [300, 22], [142, 84]].map(([x, y], i) => `<circle class="tw" style="animation-delay:${(i % 5) * 0.7}s" cx="${x}" cy="${y}" r="${i % 3 ? 0.9 : 1.4}" fill="#fff"/>`).join('') : '';
  const [sx, sy] = { dawn: [186, 116], day: [196, 52], dusk: [190, 122], night: [196, 54] }[part];
  const cloud = (x, y, k, o) => `<g class="drift" opacity="${o}" transform="translate(${x} ${y}) scale(${k})"><ellipse rx="26" ry="8" fill="#fff"/><ellipse cx="-9" cy="-6" rx="12" ry="8" fill="#fff"/><ellipse cx="8" cy="-8" rx="14" ry="10" fill="#fff"/></g>`;
  const waves = [[176, 0.55], [190, 0.4], [206, 0.3]].map(([y, o], i) => `<path class="wave w${i}" d="M-40 ${y}q20 -5 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" fill="none" stroke="#fff" stroke-opacity="${o * (dark ? 0.45 : 1)}" stroke-width="1.6" stroke-linecap="round"/>`).join('');
  return `<svg class="heroart" viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c.sky[0]}"/><stop offset=".55" stop-color="${c.sky[1]}"/><stop offset="1" stop-color="${c.sky[2]}"/></linearGradient>
  <linearGradient id="hw" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c.sea[0]}"/><stop offset="1" stop-color="${c.sea[1]}"/></linearGradient>
  <radialGradient id="hg"><stop stop-color="${c.sun}" stop-opacity=".75"/><stop offset="1" stop-color="${c.sun}" stop-opacity="0"/></radialGradient></defs>
  <rect width="400" height="162" fill="url(#hs)"/>${stars}
  <circle cx="${sx}" cy="${sy}" r="58" fill="url(#hg)"/><circle cx="${sx}" cy="${sy}" r="17" fill="${c.sun}"/>${part === 'night' ? `<circle cx="${sx - 5}" cy="${sy - 4}" r="3" fill="#e9dfba"/><circle cx="${sx + 6}" cy="${sy + 5}" r="2.2" fill="#e9dfba"/>` : ''}
  ${part === 'night' ? '' : cloud(258, 96, 0.8, dark ? 0.35 : 0.85) + cloud(66, 92, 0.6, dark ? 0.25 : 0.7)}
  <path d="M0 160q46 -34 98 -14q40 -30 92 0q30 14 60 14z" fill="${c.hill}" opacity=".55"/>
  <rect y="158" width="400" height="62" fill="url(#hw)"/>
  <ellipse cx="${sx}" cy="164" rx="34" ry="3" fill="${c.sun}" opacity=".5"/><ellipse cx="${sx}" cy="174" rx="20" ry="2" fill="${c.sun}" opacity=".35"/>
  ${waves}
  <path d="M206 178q30 -30 84 -30q62 0 98 30q-90 12 -182 0z" fill="${c.land}"/><path d="M226 168q28 -26 68 -25q52 1 74 25q-70 8 -142 0z" fill="${c.hill2}"/>
  <g transform="translate(296 150)"><rect x="-17" y="-20" width="34" height="22" fill="${dark ? '#8c8aa8' : '#fff4e2'}"/><path d="M-22 -19L0 -36L22 -19z" fill="${dark ? '#7a3f55' : '#d8674f'}"/><rect x="9" y="-35" width="5" height="10" fill="${dark ? '#6a3a4c' : '#b9543f'}"/><rect x="-4" y="-11" width="8" height="13" fill="${dark ? '#4c3a4c' : '#9a6a43'}"/><rect x="-14" y="-14" width="7" height="7" fill="${lit}"/><rect x="7" y="-14" width="7" height="7" fill="${lit}"/></g>
  ${tree(258, 156, 0.95, c.hill, dark ? '#3a3550' : '#8f623c')}${tree(332, 157, 1.1, c.hill, dark ? '#3a3550' : '#8f623c')}${tree(350, 162, 0.75, c.hill2, dark ? '#3a3550' : '#8f623c')}
  <g class="boat"><path d="M92 180h40l-7 11h-26z" fill="${dark ? '#6d4a5c' : '#c8553d'}"/><path d="M111 177v-28l19 25z" fill="#fff" opacity="${dark ? 0.75 : 1}"/><path d="M108 177v-20l-13 18z" fill="#fff" opacity="${dark ? 0.6 : 0.85}"/></g>
  </svg>`;
}

/** 今天的進度環：中間是分鐘數。 */
export function ringSVG(min, goal) {
  const r = 34, len = 2 * Math.PI * r, k = Math.min(1, min / goal);
  return `<svg class="ring" viewBox="0 0 84 84" role="img" aria-label="今天練了 ${min} 分鐘"><circle cx="42" cy="42" r="${r}" class="rbg"/><circle cx="42" cy="42" r="${r}" class="rfg" stroke-dasharray="${(len * k).toFixed(1)} ${len.toFixed(1)}" transform="rotate(-90 42 42)"/><text x="42" y="44" class="rn">${min}</text><text x="42" y="58" class="rt">分鐘</text></svg>`;
}

/** 練得好的時候撒一點彩紙。系統設定「減少動態效果」就不撒。 */
export function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  const cs = ['#f5b82e', '#2f6fde', '#2fae73', '#e86a5c', '#9b7ae0'];
  box.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${cs[i % 5]};animation-delay:${(Math.random() * 0.5).toFixed(2)}s;animation-duration:${(1.8 + Math.random() * 1.4).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg;--x:${Math.round(Math.random() * 80 - 40)}px"></i>`).join('');
  document.body.append(box); setTimeout(() => box.remove(), 4000);
}
