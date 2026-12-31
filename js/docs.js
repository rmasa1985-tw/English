// 圖形閱讀：把一份文件（廣告、公告、訊息、票券…）畫成看起來像真的樣子。資料在 data-docs.js
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const DOC_NAMES = { ad: '廣告', notice: '公告', memo: '公司通知', email: '電子郵件', chat: '文字訊息', ticket: '票券行程', menu: '菜單', coupon: '優惠券', form: '表單', schedule: '時間表', review: '評論', web: '網頁', label: '標籤說明', poster: '海報' };

/** 文件的純文字：算閱讀時間、答完看文字都用這個。雙篇對照的第二份放在 d.also。 */
export function docText(d) {
  return (d.also ? docText({ blocks: d.blocks }) + '\n\n' + docText(d.also) : '') || d.blocks.map(([k, ...v]) => {
    if (k === 'list') return v[0].map((x) => '• ' + x).join('\n');
    if (k === 'kv') return v[0].map((r) => r.join(': ')).join('\n');
    if (k === 'table') return v[0].map((r) => r.join(' | ')).join('\n');
    if (k === 'msg') return `${v[0]} (${v[1]}): ${v[2]}`;
    if (k === 'stars') return `${v[1]} (${v[0]}/5): ${v[2]}`;
    return v[0];
  }).join('\n');
}

function block([k, ...v], d, first) {
  switch (k) {
    case 'h': return `<h4 class="d-h">${esc(v[0])}</h4>`;
    case 'sub': return `<p class="d-sub">${esc(v[0])}</p>`;
    case 'big': return `<p class="d-big">${esc(v[0])}</p>`;
    case 'fine': return `<p class="d-fine">${esc(v[0])}</p>`;
    case 'btn': return `<p class="d-btn"><span>${esc(v[0])}</span></p>`;
    case 'list': return `<ul class="d-list">${v[0].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    case 'kv': return `<dl class="d-kv">${v[0].map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
    case 'table': return `<div class="d-tw"><table${v[0][0].length > 3 ? ' class="c4"' : ''}>${v[0].map((r, i) => `<tr>${r.map((c) => (i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`)).join('')}</tr>`).join('')}</table></div>`;
    case 'msg': return `<div class="d-msg p${first.indexOf(v[0]) % 4}${first.indexOf(v[0]) === 1 ? ' me' : ''}"><small><i>${esc(v[0][0])}</i>${esc(v[0])} · ${esc(v[1])}</small><p>${esc(v[2])}</p></div>`;
    case 'stars': return `<div class="d-rev"><b aria-label="${v[0]} stars">${'★'.repeat(v[0])}<i>${'★'.repeat(5 - v[0])}</i></b><small>${esc(v[1])}</small><p>${esc(v[2])}</p></div>`;
    default: return `<p>${esc(v[0])}</p>`;
  }
}

/** photo：有照片時放在最上面；載不到就整塊拿掉（app.js 的 error 監聽）。 */
export function docHTML(d, photo) {
  if (d.also) {
    const tag = (n, x) => `<p class="doc-no"><b>${n}</b>${DOC_NAMES[x.type]}</p>`;
    return `<div class="doc-pair">${tag(1, d)}${docHTML({ ...d, also: null }, photo)}${tag(2, d.also)}${docHTML(d.also)}</div>`;
  }
  const first = [...new Set(d.blocks.filter((b) => b[0] === 'msg').map((b) => b[1]))]; // 聊天的人，照出現順序
  return `<article class="doc d-${d.type} c-${d.color} en" lang="en">${photo ? `<img class="d-photo" src="./pics/${photo}.webp" width="880" height="440" alt="" data-docpic="1">` : ''}<div class="d-body">${d.blocks.map((b) => block(b, d, first)).join('')}</div></article>`;
}
