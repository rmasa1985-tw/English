// data-dream.js：夢幻寵物。圖不在這個網站裡，要從自己的「寵物檔」裝進來（英文 App：我的 → 備份 → 匯入備份）。
// 寵物檔：{app:'garden-pet', pet:{k, name, en, cost, need, pal:{字元:顏色}, dirs:[八個方向的字元圖]}}。存在 seaside-pet-pack-v1，備份檔會一起帶走。
// 在 data-pets.js 之後、game.js 之前載入。DREAM 是解鎖時數，交給 game.js 的 EARLY。
const DREAM = {};
{
  try {
    const p = JSON.parse(localStorage.getItem('seaside-pet-pack-v1')), str = (s, n) => typeof s === 'string' && s.length > 0 && s.length <= n;
    const art = r => Array.isArray(r) && r.length > 0 && r.length <= 40 && r.every(l => str(l, 40) && /^[.a-zA-Z]+$/.test(l));
    if (p && /^[a-z]{1,12}$/.test(p.k) && str(p.name, 12) && str(p.en, 24) && p.cost >= 0 && p.need >= 0 && Object.values(p.pal).every(c => /^#[0-9a-f]{6}$/i.test(c)) && Array.isArray(p.dirs) && p.dirs.length === 8 && p.dirs.every(art)) {
      const dirs = p.dirs.map(r => artSprite(r, p.pal));
      ANIMALS['d_' + p.k] = { name: p.name, en: p.en, cat: '夢幻', cost: Math.round(p.cost), v: 2.4, hop: 3, s: dirs[0], dirs };
      DREAM['pd_' + p.k] = +p.need;
    }
  } catch {}
}
