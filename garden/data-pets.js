// data-pets.js：更多寵物。在 art.js 之後、game.js 之前載入。
// 畫法：先用字元疊出身體、尾巴、頭（頭蓋住身體的地方自動加一圈暗部），最後才上色和描邊。
{
  const R = t => t[0].trim().split(/\s+/);
  const DARK = { a: 'c', b: 'a', w: 'v', o: 'c', m: 'M' };
  // parts：[字元圖, x, y, 模式]；模式 'on' 只染在已經有毛的地方（花紋），'flat' 不加暗部
  function pet(pal, ...parts) {
    const g = new Map(), key = (x, y) => x + ',' + y;
    for (const [art, ox, oy, mode] of parts) {
      const put = []; art.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.' && (mode !== 'on' || 'abcwv'.includes(g.get(key(x + ox, y + oy)) || '-'))) put.push([x + ox, y + oy, ch]); }));
      if (!mode) for (const [x, y] of put) for (const [i, j] of [[-1, 0], [1, 0], [0, 1]]) { const q = key(x + i, y + j), o = g.get(q); if (DARK[o] && !put.some(t => t[0] === x + i && t[1] === y + j)) g.set(q, DARK[o]); }
      for (const [x, y, ch] of put) g.set(key(x, y), ch);
    }
    const P = [...g.keys()].map(k => k.split(',').map(Number)), x0 = Math.min(...P.map(p => p[0])), y0 = Math.min(...P.map(p => p[1])), w = Math.max(...P.map(p => p[0])) - x0 + 1, h = Math.max(...P.map(p => p[1])) - y0 + 1;
    const rows = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => g.get(key(x + x0, y + y0)) || '.').join(''));
    return artSprite(rows, { e: INK, k: '#3b3450', p: '#f6a9a6', n: '#ee8f95', t: '#f27f8d', h: '#ffffff', w: '#fffaf0', v: '#e6d9cf', ...pal });
  }
  const add = (cat, k, name, en, cost, v, hop, s, zone) => { ANIMALS[k] = { name, en, cat, cost, v, hop, s, ...(zone ? { zone } : {}) }; };

  Object.assign(ANIMALS.rabbit, { en: 'white rabbit', cat: '兔子', cost: 120 });
  Object.assign(ANIMALS.brown, { en: 'brown rabbit', cat: '兔子', cost: 140 });
  Object.assign(ANIMALS.tit, { en: 'snow fairy', cat: '鳥', cost: 200 });
  Object.assign(ANIMALS.squirrel, { en: 'squirrel', cat: '其他', cost: 260, zone: 'forest' });
  Object.assign(ANIMALS.penguin, { en: 'penguin', cat: '鳥', cost: 480, zone: 'beach' });

  // ── 狗 ─────────────────────────────────────────
  const SHIBA = R`.aa.....aa. .apa...apa. .aaaaaaaaa. abbaaaaaaaa aaawaaaawaa aaaeaaaaeaa aaaewwwwewa awpwwkkwwpw .wwwkttkww. ..wwwwwww..`;
  const SMILE = R`.aa.....aa. .apa...apa. .aaaaaaaaa. abbaaaaaaaa aaaaaaaaaaa aaaeaaaaeaa aaewewwewew awpwwkkwwpw .wwwwttwww. ..wwwttww..`;
  const STAND = R`..aaaaaaaaaaa. .aabaaaaaaaww. aabaaaaaaaawww aaaaaaaaaaawww aaaaaaaaaaawww caaacwwwwaaaww .aa.cc..aa.cc. .ww.vv..ww.vv.`;
  const CURL = R`.aaaa. aawwaa aawaaa aaawwa .aaaaa ..aaaa`;
  const SIT = R`...aaaaaaaa ..aaaawwwwa .aaaawwwwww aaaaawwwwww aaaaaawwwwa aaacaaawwaa caaacaaaaaa .wwwwawwaww`;
  const RED = { a: '#e9a159', b: '#f8c68c', c: '#c97f42' }, BLK = { a: '#57516a', b: '#7a748f', c: '#403b53', e: '#1d1a30' }, WHT = { a: '#fffdf6', b: '#ffffff', c: '#dccfc4', w: '#ffffff', v: '#dfd6d0' };
  add('狗', 'shiba', '柴犬', 'shiba', 600, 2.6, 2, pet(RED, [STAND, 1, 7], [CURL, 0, 3], [SHIBA, 7, 0]));
  add('狗', 'blackshiba', '黑柴犬', 'black shiba', 680, 2.5, 2, pet({ ...BLK, o: '#e0a064' }, [R`.aa.. aaaa. awwaa aaaaa .aaaa ..aaa`, 0, 9], [SIT, 3, 9], [R`.aa.....aa. .aoa...aoa. .aaaaaaaaa. abbaaaaaaaa aaawaaaawaa aaaeaaaaeaa aoohwwwwhoo oopwwkkwwpo .owwwkkwwo. ..wwwwwww..`, 4, 0]));
  add('狗', 'whiteshiba', '白柴犬', 'white shiba', 720, 2.6, 2, pet({ ...WHT, a: '#fff6e4', c: '#dcc7ae' }, [STAND, 1, 7], [CURL, 0, 3], [SMILE, 7, 0]));
  add('狗', 'corgi', '柯基', 'corgi', 650, 2.3, 2, pet({ a: '#eda55a', b: '#fbcb90', c: '#cc8142' },
    [R`..aaaaaaaaaaaa. .aabaaaaaaaaww. aabaaaaaaaawwww waaaaaaaaaawwww wwaaaaaaaaawwww wwwwwwwwwwwwww. .ww.vv...ww.vv.`, 0, 8],
    [R`.aa......aa. .apa....apa. .appa..appa. .aaaawwaaaa. abbaawwaaaaa aaaaawwaaaaa aaaeawwaaeaa aawewwwwwewa wwpwwkkwwpww .wwwwttwwww. ..wwwttwww..`, 8, 0]));
  add('狗', 'golden', '黃金獵犬', 'golden retriever', 800, 2.6, 2, pet({ a: '#efbf6e', b: '#fbdc9f', c: '#c98f45' },
    [R`aa.... aaa... .aaa.. .baaa. ..baaa ...baa`, 0, 6], [R`..aaaaaaaaaaaa .aabaaaaaaabbb aabaaaaaaabbbb aaaaaaaaaabbbb aaaaaaaaaabbbb cabbbbbbbaabbb .aa.cc..aa.cc. .aa.cc..aa.cc. .bb.aa..bb.aa.`, 3, 7],
    [R`...aaaaaa... ..abbaaaaa.. .aabaaaaaaa. ccaaaaaaaacc ccaeaaaaeacc ccaebbbbeacc ccpbbkkbbpcc cc.bbkkbb.cc ....bttb....`, 8, 1]));
  add('狗', 'husky', '哈士奇', 'husky', 900, 3, 2, pet({ a: '#7c8aa8', b: '#a3b0ca', c: '#5b6785', i: '#3aa0e8', w: '#ffffff', v: '#d5ddea' },
    [R`..aaa. .aaaa. aaaww. aaww.. aaa... .aaa.. ..aaa.`, 0, 2], [R`..aaaaaaaaaaaa .aabaaaaaaawww aabaaaaaaawwww aaaaaaaaaawwww aaaaaawwwwwwww cwwacwwwwawwww .ww.vv..ww.vv. .ww.vv..ww.vv. .ww.vv..ww.vv.`, 2, 7],
    [R`.a.......a. .aa.....aa. .apa...apa. .aaaaaaaaa. abbaaaaaaaa aawwaaaawwa aawewaawewa wwwiwwwwiww .wwwwkkwww. ..wwwkkww.. ...wwwwww..`, 7, 0]));
  add('狗', 'poodle', '貴賓狗', 'poodle', 750, 2.4, 2, pet({ a: '#d4936a', b: '#eeb68d', c: '#ab6c49' },
    [R`.aa. abaa aaac .ac. ..c.`, 0, 4], [R`..aaaaaaaaa. .aaaaaaabaaa .aaaaaaaaaac .caaaaaaabaa ..aa.cc.aacc ..aa.cc.aacc .abaacaabaac .aacaccaacac`, 2, 8],
    [R`...abaaa... ..abaabaa.. ..aabaaaa.. .aabaabaaa. ccaaaaaaacc cacaeaaaeac ccaaebbbecc cacpbkkbpac ccc.bbbb.cc .cc..bb..cc`, 5, 0]));
  add('狗', 'dachshund', '臘腸狗', 'dachshund', 520, 2.2, 1.5, pet({ a: '#a9653f', b: '#dc9d66', c: '#7e4630' },
    [R`a........... .a........... .aa.aaaaaaaaa ..aabbaaaaaaaa ..aaaaaaaaaaaa ..aaaaaaaaaaab ..caaaaaaaaabb ..aabbbbbbbaa. ..aa.cc...aa.cc ..bb.aa...bb.aa`, 0, 4],
    [R`..aaaa... .aabaaa.. ccaaeaa.. cccaeaaakk cccaaaaakk cccpabbbb. ccc.bbb.. .c.......`, 10, 0]));
  add('狗', 'frenchie', '法國鬥牛犬', 'french bulldog', 850, 2, 1.5, pet({ a: '#6d6a80', b: '#918ea6', c: '#4c4960', w: '#ffffff', v: '#d8dbe6', e: '#1d1a30' },
    [R`.aaaaaaaaaa. aabaaaaaaawww aaaaaaaaawwww aaaaaaaaawwww caaaaaaaawww .aaa.cc.aaa.cc .ww..vv.ww..vv`, 1, 8],
    [R`.aa......aa. aapa....apaa aapa....apaa .aaaawwaaaa. abbaawwaaaaa aahaawwaahaa aaeawwwwaeaa aaawwkkwwaaa apwwwkkwwwpa .wwwcwwcwww. ..wwwwwwww..`, 5, 0]));
  add('狗', 'pug', '巴哥犬', 'pug', 700, 1.9, 1.5, pet({ a: '#e8c899', b: '#f8e2bd', c: '#bf986b', m: '#5b4b57', M: '#40343f', e: '#1d1a30' },
    [R`.aa. a..a aaa. ..aa`, 0, 6], [R`.aaaaaaaaaa. aabaaaaaaaaa aaaaaaaaaabb aaaaaaaaaabb caaaaaaaaab. .aa.cc.aa.cc .aa.cc.aa.cc`, 1, 8],
    [R`...aaaaaa... ..aacaacaaa. mmaaaccaaamm mmaaaaaaaamm mmahaaaahamm .aaemmmmeaa. aaammkkmmaaa aapmmmmmmpaa .aammttmmaa. ..aammmmaa..`, 4, 0]));
  add('狗', 'chihuahua', '吉娃娃', 'chihuahua', 420, 3.4, 2.5, pet({ a: '#e6b27c', b: '#f8d5a8', c: '#bd8552' },
    [R`a. a. aa .a`, 0, 7], [R`.aaaaaaaa aabaaaaww aaaaaawww .caaaaaww .a.c..a.c .a.c..a.c .w.v..w.v`, 1, 9],
    [R`aa.......aa apa.....apa appa...appa .appaaappa. ..aaawaaa.. .aaaawaaaa. .aheawahea. .aeewwweea. .apwwkwwpa. ...wwwww...`, 3, 0]));
  add('狗', 'dalmatian', '大麥町', 'dalmatian', 880, 3, 2, pet({ a: '#ffffff', b: '#ffffff', c: '#cdd5e4', s: '#47435a', w: '#ffffff', v: '#cdd5e4' },
    [R`s.... .a... .aa.. ..aa. ...aa`, 0, 5], [R`..aaaaaaaaaa. .aaaaaaaaaaaa aaaaaaaaaaaaa aaaaaaaaaaaaa caaacaaaaaaaa .aa.cc..aa.cc .aa.cc..aa.cc .aa.cc..aa.cc .aa.cc..aa.cc`, 3, 7],
    [R`...s..... .ss....s. ....s.... s.....s.. ...s....s .s...ss.. ......... ......... .s......s`, 4, 8, 'on'],
    [R`...aaaaaa.. ..aaaaasaa. .ssaaaaaass sssaasaaaass ssseaaaaesss sscewwwwecss ss.wwkkww.ss .p.wwkkww.. ....wttw...`, 6, 1]));
  add('狗', 'pomeranian', '博美犬', 'pomeranian', 560, 2.4, 2, pet({ a: '#f0a965', b: '#fcd09b', c: '#cd8148' },
    [R`..aaa. .abbba abaaab aaaaba .aaaaa`, 0, 5],
    [R`...aa....aa... ..apa....apa.. ..aaaaaaaaaa.. .abaaaaaaaaba. abaaaaaaaaaaba aaaaeaaaaeaaaa abaaebbbbeaaba aabpbbkkbbpbaa abaabbttbbaaba aabaabbbbaabaa .abaabaabaaba. .aabaaabaaaaa. ..acaabaaacaa. ...bb.cc.bb...`, 4, 0]));
  add('狗', 'schnauzer', '雪納瑞', 'schnauzer', 640, 2.4, 2, pet({ a: '#8b90a4', b: '#b0b5c6', c: '#646980', w: '#f6f7fb', v: '#cfd4e0' },
    [R`aa aa aa`, 1, 6], [R`.aaaaaaaaaaa. aabaaaaaaaaww aaaaaaaaaaaww aaaaaaaaaaaww caaacwwwaaaww .aa.cc..aa.cc .ww.vv..ww.vv wwwvvv.wwwvvv`, 1, 8],
    [R`........... .cc.....cc. .cccaaaccc. .cabaaaaac. .wwwaawwwa. .awewawewa. .aaewwweaa. .wwwkkkwww. wwwwwkwwwww wwwwwwwwwww .wwwwwwwww. ..www.www..`, 5, 0]));
  add('狗', 'samoyed', '薩摩耶', 'samoyed', 950, 2.4, 2, pet({ a: '#ffffff', b: '#ffffff', c: '#cbd6e8', w: '#ffffff', v: '#cbd6e8' },
    [R`.aaaa.. aaacaa. aaccaaa acaaaaa aaaaaca .aaaaaa ..aaaaa`, 0, 2], [R`..aaaaaaaaaaaa .aaaaaaaaaaaaa aaaacaaaaaaaaa aaaaaaacaaacaa acaacaaaaaaaaa caaaaaacaacaac .aaacaaaaacaaa .aaa.ccc.aaa.cc .aaa.ccc.aaa.cc`, 1, 7],
    [R`..aa.....aa.. ..apa...apa.. ..aaaaaaaaa.. .aaaaaaaaaaa. aaaaaaaaaaaaa aaaaeaaaaeaaa .aaeaeaaeaea. aaapaakkaapaa caakaaaaakaac .caakttkaaac. ...caaaaac...`, 6, 0]));
  add('狗', 'taiwandog', '臺灣犬', 'taiwan dog', 500, 3.2, 2.5, pet({ a: '#9a6a4c', b: '#bd8c68', c: '#6f4836' },
    [R`.aa... aa.... a..... aa.... .aa... ..aa..`, 2, 1], [R`.aaaaaaaaaaa. aabaaaaaaaaab aaaaaaaaaaabb aaaaaaaaaaaab ccaa.ccc.aaab .aa...cc..aa.c .aa...cc..aa.c .aa...cc..aa.c .bb...aa..bb.a`, 2, 7],
    [R`.a.....a.. .aa...aa.. .aca.aca.. .aaaaaaa.. abbaaaaaa. aaeaaaaea. aaeabbbeaa .aabbkkba. ..abbkkb.. ...bbbb...`, 9, 0]));

  // ── 貓 ─────────────────────────────────────────
  const CAT = R`.a.......a. .aa.....aa. .apa...apa. .aaaaaaaaa. abbaaaaaaaa aaaeaaaaeaa aaaeawwaeaa aapwwnnwwpa .aawwwwwaa.`;
  const CSTAND = R`.aaaaaaaaaaa. aabaaaaaaaaaa aaaaaaaaaaaaa caaaaaaaaaaaa caawwwwwwaaaa .aa.cc..aa.cc .ww.vv..ww.vv`;
  const TUP = R`.aa aa. aa. aa. .aa .aa ..a`;
  const CSIT = R`..aaaaaaa.. .aaaawwwaa. .aaaawwwaa. aaaaawwwaaa aaaaawwwaaa acaaawwwaca aacaaacaaca .wwwawwawww`;
  const TSIT = R`.aa.. aa... aa... aaa.. .aaaa ..aaa`;
  const LOAF = R`...aaaaaaaa.... .aabaaaaaaaaa.. aabaaaaaaaaaaa. aaaaaaaaaaaaaaa aaaaaaaaaaaaaaa caaaaaaaaaaaaac .ccaawwwwwwwac.`;
  const LONG = R`.aaaaaaaaaaaa. aabaaaaaaaaaaa aaaaaaaaaaaaaa caaaaaaaaaaaaa .aaaa.cc.aaa.cc .aa...cc.aa..cc ww...vv..ww..vv`;
  const TLOW = R`aa.... .aa... .aaa.. ..aaaa ....aa`;
  const eyes = (c, x = 3, y = 5) => [[c + '....' + c], x, y, 'flat'];
  add('貓', 'orangecat', '橘貓', 'orange cat', 300, 1.6, 1.5, pet({ a: '#f2a65a', b: '#fcc98d', c: '#cf8040', s: '#d9823c' },
    [R`aaa.... .aaaaaa`, 0, 13], [LOAF, 1, 7], [R`..s..s.. .s..s... .s..s..s ....s..s`, 3, 8, 'on'], [CAT, 6, 0], [R`..s.s ..s.s .....`, 9, 3, 'on'], [R`s.........s`, 6, 6, 'on']));
  add('貓', 'calico', '三花貓', 'calico cat', 360, 2.4, 2, pet({ a: '#fffaf0', b: '#ffffff', c: '#dccfc6', o: '#eb9d55', s: '#524c62' },
    [TSIT, 0, 11], [CSIT, 3, 9], [R`ss......oo ss.....ooo sss....ooo .ss.....o. ......... oo........ ooo.......`, 3, 10, 'on'], [CAT, 3, 0], [R`.s.......o. .ss.....oo. .s.s...o.oo .ssss..oooo sssss..oooo sss.....ooo ss.......oo`, 3, 0, 'on'], [R`ss oo`, 0, 11, 'on']));
  add('貓', 'tabby', '虎斑貓', 'tabby cat', 320, 2.7, 2, pet({ a: '#b8a288', b: '#d6c4ac', c: '#8b765f', s: '#6b594b' },
    [TUP, 0, 2], [R`... ss. ... ss. ... .ss`, 0, 2, 'on'], [CSTAND, 1, 8], [R`..s..s..s.. ..s..s..s.. ..s..s..s.. ..s..s..s..`, 1, 8, 'on'], [CAT, 6, 0], [R`..s.s.s.. ..s.s.s.. ....s....`, 7, 3, 'on'], [R`ss.......ss ........... s.........s`, 6, 5, 'on']));
  add('貓', 'blackcat', '黑貓', 'black cat', 340, 2.6, 2.5, pet({ a: '#524d68', b: '#746e8e', c: '#3a3650', y: '#ffd95c', e: '#1d1a30' },
    [R`.aa.. aa... aa... aa... aaa.. .aaaa ..aaa`, 0, 8], [R`...aaaaaa.. ..abaaaaaa. ..abaaaaaa. .aaaaaaaaaa .aaaaaaaaaa aacaaacaaca aaacaacaaca .aaaaaacaaa`, 3, 8], [R`.a.......a. .aa.....aa. .aca...aca. .aaaaaaaaa. abbaaaaaaaa aayyaaaayya aayeaaaayea aapaannaapa .aaaaaaaaa.`, 3, 0]));
  add('貓', 'tuxedo', '賓士貓', 'tuxedo cat', 380, 2.6, 2, pet({ a: '#565169', b: '#78728c', c: '#3e3a52', w: '#ffffff', v: '#d3d6e4', g: '#8fd67c', e: '#1d1a30' },
    [R`.ww aa. aa. aa. .aa .aa ..a`, 0, 2], [R`.aaaaaaaaaaa. aabaaaaaaaaww aaaaaaaaaawww caaaaaaaaawww caawwwwwwwwww .ww.vv..ww.vv .ww.vv..ww.vv`, 1, 8], [R`.a.......a. .aa.....aa. .apa...apa. .aaaawwaaa. abbaawwaaaa aagewwwwgea aagewwwwgea aapwwnnwwpa .wwwwwwwww.`, 6, 0]));
  add('貓', 'siamese', '暹羅貓', 'siamese cat', 620, 2.8, 2.5, pet({ a: '#f7ead3', b: '#fff8e8', c: '#d6bf9f', s: '#6f5349', i: '#3a9fe6' },
    [R`..s ..s .s. .s. s.. s.. ss. .ss`, 0, 1], [R`.aaaaaaaaaa. aabaaaaaaaaa aaaaaaaaaaaa .aaa.ccaaaa .aa..cc.aa.cc .sa..cs.sa.cs .ss..ss.ss.ss`, 2, 8], [R`.s.......s. .ss.....ss. .sps...sps. .ssaaaaass. .aaaaaaaaa. .aaissssia. .aaessssea. ..asskksa.. ...sssss...`, 6, 0]));
  add('貓', 'whitecat', '白貓', 'white cat', 330, 2.2, 1.5, pet({ ...WHT, a: '#ffffff', c: '#cfd8e8', w: '#ffffff', v: '#cfd8e8', i: '#4aa7ea', y: '#e8a92e' },
    [R`.....aa ....aaa aaaaaa. .aaaa..`, 13, 10], [LOAF, 1, 7], [CAT, 4, 0], [R`i....y e....e`, 7, 5, 'flat']));
  add('貓', 'graycat', '灰貓', 'gray cat', 420, 2.4, 2, pet({ a: '#8f9fbe', b: '#b4c2da', c: '#6a7999', g: '#a6e36f' },
    [R`...aa ..aa. ..aa. .aa.. aaa.. aa...`, 12, 9], [R`..aaaaaaa.. .aabaaaaaa. .aabaaaaaa. aaaaaaaaaaa aaaaaaaaaaa acaaacaaaca aacaacaaaca .aaaacaaaaa`, 3, 9], [R`.a.......a. .aa.....aa. .apa...apa. .aaaaaaaaa. abbaaaaaaaa aageaaaagea aageaaaagea aapaannaapa .aaaaaaaaa.`, 3, 0]));
  add('貓', 'cowcat', '乳牛貓', 'cow cat', 350, 2.7, 2, pet({ a: '#ffffff', b: '#ffffff', c: '#cdd5e4', w: '#ffffff', v: '#cdd5e4', s: '#4b465e' },
    [R`....s ...ss .sss. sss.. ss...`, 0, 5], [LONG, 1, 8], [R`.sss...... sssss..ss. .sss..ssss .......ss.`, 1, 8, 'on'], [CAT, 6, 0], [R`.s.......s. .ss.....ss. .s.s...s.s. .sss...sss. sss.....sss sss.....sss`, 6, 0, 'on'], [R`e....e`, 9, 5, 'flat']));
  add('貓', 'tortie', '玳瑁貓', 'tortoiseshell cat', 390, 2.8, 2, pet({ a: '#5d4d58', b: '#7c6974', c: '#42353f', o: '#d98b45', y: '#f7cf57', e: '#1d1a30' },
    [TLOW, 0, 6], [R`oo ... ..o`, 0, 6, 'on'], [LONG, 3, 8], [R`..oo...o.. .ooo..oo.. ..o..o...o .......oo. .oo.....`, 4, 8, 'on'], [R`.a.......a. .aa.....aa. .apa...apa. .aaaaaaaaa. aabaaaaaaaa aayeaaaayea aayeaaaayea aapaannaapa .aaaaaaaaa.`, 8, 0], [R`........o.. .......oo.. ......o.oo. .oo..oooo.. ooo..ooooo. .o...oo...o .....oo...o o.........o ..oo...o...`, 8, 0, 'on']));
  add('貓', 'persian', '波斯貓', 'persian cat', 780, 1.8, 1.5, pet({ a: '#f3e3cd', b: '#fff6e6', c: '#ceb192', y: '#e59a35' },
    [R`.aaa.. abaaa. aaaaaa aabaaa .aaaaa`, 0, 9], [R`..aaaaaaaaa.. .aabaababaaa. aaaabbbbbaaaa abaabbbbbaaba aaaaabbbaaaaa caabaabaabaac .aawwaaawwaa.`, 4, 9], [R`..a.......a.. ..aa.....aa.. ..aaaaaaaaa.. .aaaaaaaaaaa. abbaaaaaaaaaa aayeaaaaayeaa abeeaanaaeeba aapabwcwbapaa abaabwwwbaaba .aabawwwabaa. ..aa.....aa..`, 4, 0]));
  add('貓', 'fold', '摺耳貓', 'fold-eared cat', 660, 2.2, 1.5, pet({ a: '#b9b6c4', b: '#d8d6e0', c: '#8d8a9e', s: '#8d8a9e', y: '#f0a93c' },
    [R`aaa.. .aaaa ..aaa`, 0, 13], [CSIT, 3, 8], [R`.s.....s.. .......... s.......s. ss......ss`, 3, 10, 'on'], [R`..aaaaaaa.. .aaaaaaaaa. .scaaaaacs. ssccaaaccss accaaaaacca aabaaaaaaaa aaheaaaheaa aaeeawaeeaa aapwwnwwpaa .aawwwwwaa.`, 3, -1]));
  add('貓', 'ragdoll', '布偶貓', 'ragdoll cat', 880, 2.1, 2, pet({ a: '#f6eadb', b: '#fffaf0', c: '#d2bda9', s: '#8f7c7c', S: '#b09c98', i: '#4aa7ea' },
    [R`.sss. ssSs. sSsss ssSss .ssss ..sss`, 0, 2], [R`..aaaaaaaaaaa .aabaaaaabbbb aabaaaaabbbbb aaaaaaaabbbbb acaacaaaabbbb caaaaacaaabb. .aac.cc.aac.cc .ww..vv.ww..vv`, 2, 8], [R`.s.......s. .ss.....ss. .sps...sps. .ssswwwsss. sssswwwssss assiwwwwisa aasewwwwesa bapwwnnwwpb bbwwwwwwwbb .bb.www.bb.`, 6, 0]));
  add('貓', 'munchkin', '短腿貓', 'munchkin cat', 580, 1.9, 1.5, pet({ a: '#f0c08a', b: '#fcdcb4', c: '#cb945f', s: '#d99a5c', w: '#ffffff' },
    [R`.aa .aa aa. aa. aa. .aa`, 0, 4], [R`.aaaaaaaaaaaa. aabaaaaaaaaaaa aaaaaaaaaaaaww caawwwwwwwawww .ww.vv...ww.vv`, 1, 9], [R`..s..s..s. ..s..s..s.`, 1, 9, 'on'], [R`.a.......a. .aa.....aa. .apa...apa. .aasasasaa. abbaasaaaaa aaheaaaheaa aaeeawaeeaa aapwwnwwpaa .awwwwwwwa.`, 6, 1]));
  add('貓', 'sphynx', '無毛貓', 'sphynx cat', 820, 2.5, 2, pet({ a: '#f2bfae', b: '#fbdacb', c: '#d09484', p: '#ea8f8a', g: '#74c9a2' },
    [R`a... a... .a.. .a.. .aa. ..aa`, 0, 9], [R`...aaaaa... ..abaaaaa.. ..acccaaa.. .aaaaaaaaa. .aacaaacaa. aaacaacaaca aacaaacaaca .aaa.aa.aaa`, 3, 8], [R`aa.......aa apa.....apa appa...appa .appaaappa. ..aacccaa.. ..aaaaaaa.. .ageaaagea. .ageaaagea. ..apanapa.. ...acaaca..`, 3, -1]));
  add('貓', 'mainecoon', '緬因貓', 'maine coon cat', 980, 2.5, 2, pet({ a: '#a27c5c', b: '#caa27c', c: '#76553f', s: '#5f4436', w: '#fff4e2', y: '#f4cf58' },
    [R`..aaa. .aaaaa aasaaa aaaasa asaaaa .aasaa ..aaaa`, 0, 1], [R`..aaaaaaaaaaaa .aabaaaaawwwww aabaaaaawwwwww aaaaaaaaawwwww aaaaaaaaaawwww caacaaacaaaww. .aaa.cc.aaa.cc .aaa.cc.aaa.cc .ww..vv.ww..vv`, 2, 7], [R`...s..s... ..s..s..s. ..s..s..s. .....s....`, 3, 8, 'on'], [R`s.........s .a.......a. .aa.....aa. .apa...apa. .aasasasaa. aabasasaaaa aayeaaaayea wayewwwweaw wwpwwnnwwpw .wwwwwwwww. ..ww.w.ww..`, 7, -1]));
  add('貓', 'bengal', '孟加拉貓', 'bengal cat', 860, 3.2, 2.5, pet({ a: '#e8b871', b: '#f8d8a0', c: '#bd8947', s: '#7a4e33', g: '#6cc48b' },
    [R`a..... aa.... .aa... .aaa.. ..aaaa ....aa`, 0, 5], [R`s ... .s ... ...s`, 0, 5, 'on'], [LONG, 3, 8], [R`..s..s..s.. s..s..s..s. ..s..s..s.. s..s..s..s.`, 3, 8, 'on'], [CAT, 8, 0], [R`..s.s.s ...s.s.`, 9, 3, 'on'], [R`gg....gg ge....ge`, 10, 5, 'flat'], [R`s.........s`, 8, 7, 'on']));

  // ── 兔子 ───────────────────────────────────────
  add('兔子', 'lop', '垂耳兔', 'lop rabbit', 280, 2.2, 4, pet({ a: '#f3dcb8', b: '#fff0d6', c: '#cfa877' },
    [R`...aaaaaaa... ..aabaaaaaa.. .caaaaaaaaac. ccaaeaaaeaacc ccaaeaaaeaacc ccapwwnwwpacc ccaawwwwwaacc cc.aaaaaaa.cc .caaawwwaaac. ..aaawwwaaa.. ..acawwwaca.. ..wwwaaawww..`, 0, 0]));
  add('兔子', 'blackrabbit', '黑兔', 'black rabbit', 220, 2.6, 5, pet({ a: '#5a556e', b: '#7d7793', c: '#413c55', e: '#1d1a30' },
    [R`....aa.aa.. ....ap.ap.. ....ap.ap.. ....ap.ap.. ....aaaaa.. ...abaaaaa. ...aaaahaaa ...aaaaeaan ....aapaaa. ....caaac.. ...aaaaaaa. ..abaaaaccc .aabaaaaaa. .aaaacaaaa. waaacaaaa.. waaacaaaaa. .caaaacaaaa`, 0, 0]));
  add('兔子', 'dutch', '荷蘭兔', 'dutch rabbit', 320, 2.4, 5, pet({ a: '#6b5f73', b: '#8d8096', c: '#4b4153', w: '#ffffff', v: '#d3d8e6', e: '#1d1a30' },
    [R`..aa...aa.. ..apa.apa.. ..apa.apa.. ..aaa.aaa.. ..abawaaa.. .abaawaaaa. .aahawahaa. .aaewwweaa. .apwwnwwpa. ..wwwwwww.. .vwwwwwwwv. .aawwwwwaa. aaaawwwaaaa acaawwwaaca .wwwwvwwww.`, 0, 0]));
  add('兔子', 'lionhead', '獅子兔', 'lionhead rabbit', 460, 2.2, 4, pet({ a: '#f0c594', b: '#fbdfba', c: '#c8935e', m: '#c98a56', M: '#a56c3f', o: '#e2aa74' },
    [R`...aa...aa... ...apa.apa... ...aaa.aaa... ..mommmmmom.. .momoaaaommm. mommaaaaammom momaeaaaeamom mmoaeaaaeaomm mompwwnwwpmmo .mommwwwmmom. ..mommomommm. ..ammomommma. ..aamwwwmaa.. ..wwwaaawww..`, 0, 0]));
  add('兔子', 'hare', '野兔', 'hare', 380, 3.8, 6, pet({ a: '#b99572', b: '#d8b995', c: '#8c6a4e', s: '#4b3f4b' },
    [R`.........ss.ss... .........as.as... .........ap.ap... .........ap.ap... .........ap.ap... .........aaaaa... ........abaaaaa.. ...aaaa.aaaaeaaa. ..abbaaaaaaaeaan. .aabaaaaaaaapaww. waaaaaaaaaaaaww.. waaaacaaaaabb.... .aaaacaaaaabb.... .aaacc..aa.cc.... ..aaaa..aa.cc.... .bbbb...bb.aa....`, 0, 0]));
  add('兔子', 'angora', '安哥拉兔', 'angora rabbit', 700, 1.8, 3, pet({ a: '#ffffff', b: '#ffffff', c: '#cfd8ea', w: '#fff0ee' },
    [R`..aa......aa.. .aaaa....aaaa. .aapa....apaa. ..apaaaaaapa.. ..aaaaaaaaaa.. .aaaaaaaaaaaa. aacaaeaaaeaaca aaaaaeaaaeaaaa acaapaanaapaac aaacaaacaaacaa aaaaacaaacaaaa caacaaaaaaacac .caaacaacaaac. ..ccaaccaacc.. ...ppp..ppp...`, 0, 0]));
  add('兔子', 'dwarf', '侏儒兔', 'dwarf rabbit', 260, 2.8, 5, pet({ a: '#a9b4ca', b: '#cdd6e6', c: '#7d8aa6', w: '#ffffff' },
    [R`.....aa.aa. .....ap.ap. .....ap.ap. ...aaaaaaa. ..aabaaaaaa .aabaaaeaaa .aaaaaaeaan aaaaaapawww. waaaaaaaww. waacaaaaa.. .aaccaaac.. .wwww.www..`, 0, 0]));

  // ── 鳥 ─────────────────────────────────────────
  add('鳥', 'kingpenguin', '國王企鵝', 'king penguin', 900, 1.2, 1, pet({ a: '#8496b8', b: '#a9b8d4', c: '#61729a', s: '#3f3d57', y: '#ffc94a', o: '#f59a33', w: '#ffffff', v: '#d6deec' },
    [R`....sssss... ...sssssss.. ...ssssshsoo ...syysssss. ...soysssss. ...ssoyyyw.. ..aassyyww.. ..aaawwwwww. .abaaawwwww. .abaaawwwwww .abacawwwwww .aaacawwwwww .aaacawwwwww .aacawwwwwv. ..acwwwwwwv. ..aawwwwwv.. .ss.ss..ss..`, 0, 0]), 'beach');
  add('鳥', 'babypenguin', '企鵝寶寶', 'baby penguin', 520, 1.1, 1.5, pet({ a: '#aeb9cc', b: '#ced7e4', c: '#8492ab', s: '#46435c', w: '#ffffff' },
    [R`...ssss... ..ssssss.. .sswsswss. .swwwwwws. .swewwews. .swewwews. .spwsswps. ..awwwwa.. .abaaaaaa. abbaaaaaac aabaaaaaac aaaaaaaaac .aaaaaaac. .caaaaacc. ..ss..ss..`, 0, 0]), 'beach');
  add('鳥', 'rockhopper', '跳岩企鵝', 'rockhopper penguin', 780, 2.2, 5, pet({ a: '#4c4a66', b: '#6d6b8a', c: '#38364f', y: '#ffd84a', r: '#f0563f', o: '#ee7a3c', w: '#ffffff', v: '#d6deec' },
    [R`y...a.a.a...y yy.aaaaaaa.yy .yyyaaaaayyy. .y.yyaaayy.y. ..aaraaaraa.. ..aahaoahaa.. ..aaaoooaaa.. ...aaaoaaa... ..aawwwwwaa.. .aawwwwwwwaa. aa.wwwwwww.aa a..wwwwwww..a ...wwwwwwv... ...vwwwwvv... ...oo...oo...`, 0, 0]), 'beach');
  add('鳥', 'chinstrap', '帽帶企鵝', 'chinstrap penguin', 640, 1.5, 1.5, pet({ a: '#46506f', b: '#6b7798', c: '#343c58', o: '#f29a5a', w: '#ffffff', v: '#d3dcec' },
    [R`....aaaaa.... ...aabaaaa... ...awwwwwwa.. ...wwewwwew.. ...wwewaaew.. ...awwwaaww.. ...wawwwwa... aa.wwaaaaw.aa .aaawwwwwaaa. ..aawwwwwwa.. ..aawwwwwww.. ..aawwwwwww.. ..aawwwwwwv.. ...awwwwwv... .aaa.oo..oo..`, 0, 0]), 'beach');
  add('鳥', 'longtail', '長尾山雀', 'long-tailed tit', 240, 3, 6, pet({ a: '#ffffff', c: '#d3dcec', w: '#ffffff', v: '#d3dcec', s: '#544c61', r: '#e7a6b0' },
    [R`..........wwwww.. .........ssswwww. ........sswwswww. ........swwwewwwk .......sswwwewwkk ......rssspwwww.. .....rrsswwwwwww. ....ssrrswwwwwww. ...ssssrrwwwwwww. ..ssw.ssrwwwwww.. .ssw....vvwwwv... ssw.......k.k....`, 0, 0]));
  add('鳥', 'scarftit', '圍巾雪妖精', 'snow fairy in a scarf', 420, 2.8, 6, pet({ w: '#ffffff', c: '#d3dcec', r: '#e8635f', R: '#c5494e', s: '#6b5a66' },
    [R`...wwwwww... ..wwwwwwww.. .wwwwwwwwww. .wwewwwwewww .wwewwwwewww .wpwwkkwwpww .rrrrrrrrrr. wRrrRrrrrRrw wwwwwwwwrrww cwwwwwwwRrww .cwwwwwwrrw. ..ccwwwwRc.. ....k..k....`, 0, 0]));
  add('鳥', 'babytit', '雪妖精寶寶', 'baby snow fairy', 300, 2.2, 5, pet({ w: '#ffffff', c: '#d3dcec', s: '#6b5a66' },
    [R`...wwww... ..wwwwww.. .wwwwwwww. .wwwwwwww. wwwewwwewww wweweweweww wwpwwkwwpww wwwwwwwwwww cwwwwwwwwwc .cwwwwwwwc. ..ccwwwcc.. ...k...k...`, 0, 0]));
  add('鳥', 'sparrow', '麻雀', 'sparrow', 100, 3.2, 5, pet({ a: '#b07a4e', b: '#d29b69', c: '#82553a', s: '#4e3d40', q: '#7d6f78', w: '#fff6e8', v: '#dccbb8' },
    [R`.....aaaaa... ....abbaaaa.. ....aaaaaaa.. ....awwweww.. ....wwwwewwqq ....wsswwwwq. ..aaasswwss.. .asasabwwwww. .aasasbwwwww. .saasabwwwww. ssc.aawwwwv.. s....vvwvv... ......k..k...`, 0, 0]));
  add('鳥', 'javasparrow', '文鳥', 'java sparrow', 220, 2.8, 5, pet({ a: '#9fb0cc', b: '#c3d0e4', c: '#7487aa', s: '#3f3c55', r: '#ef6a6a', R: '#ff9c96', w: '#ffffff', q: '#f0c6c0' },
    [R`.....sssss.. ....sssssss. ....swwwssrr ....wwwwhsrRr ....wwwwesrr. ....swwwsss.. ...aassssa... ..abaaaaaaa.. .abbaaaaaaq.. .aabaaaaqqq.. .caaaaaqqqq.. .sc.aaqqqq... ss...qqqq.... s.....r.r....`, 0, 0]));
  add('鳥', 'cockatiel', '玄鳳鸚鵡', 'cockatiel', 480, 2.4, 4, pet({ a: '#a3aabb', b: '#c5cbd8', c: '#7a8296', y: '#ffe07a', Y: '#fff0b0', o: '#f58a4b', w: '#ffffff', q: '#8a8794' },
    [R`....y.y..... ....yy.y.... .....yyyy... ....yYyyyy.. ....yyyyeyq. ....yoyyeyqq ....yooyyyyq ....ayyyyy.. ...aaaaaaa.. ..wwaaaaaaa. ..wwaaaaaaa. ..wwaaaaaaa. ..wwcaaaaa.. ..acaaaaa... .aac.k.k.... .ac......... aa.......... a...........`, 0, 0]));
  add('鳥', 'lovebird', '愛情鳥', 'lovebird', 380, 2.6, 4, pet({ a: '#7cc46c', b: '#a8e08e', c: '#559a55', r: '#f2806a', R: '#ffab8d', o: '#ffd0a0', s: '#5b8fd0' },
    [R`...rrrrrr.. ..rRRrrrrr. ..rRrrrrrr. .arrwerrweoo .arrwerrweoo .aarrrrrrro. .aaarrrrrr. abbaabbbaa. abaaaabbbaa abaaaaaaaaa acaaaaaaaaa .acaaaaaaa. .scaaaaaa.. .ss.k..k... .s.........`, 0, 0]));
  add('鳥', 'owl', '貓頭鷹', 'owl', 760, 1.8, 3, pet({ a: '#a77b57', b: '#cba07a', c: '#7a553d', w: '#fff1da', v: '#e0c6a4', y: '#ffd35a', o: '#f0963e' },
    [R`a..........a aaa......aaa aaaaaaaaaaaa abwwwaawwwba awyyywwyyywa awyeywwyeywa awyyyooyyywa abwwwoowwwba aabaawwaabaa aawwcwwcwwaa aawcwwcwwcaa aawwcwwcwwaa cawcwwcwwcac .cawwcwwcac. ..ccwwwwcc.. ...oo..oo...`, 0, 0]), 'forest');
  add('鳥', 'chick', '小雞', 'chick', 90, 2.6, 3, pet({ a: '#ffdc6a', b: '#fff0a8', c: '#e6b03e', o: '#f58e3d' },
    [R`.....aa.a.. ......aa... ....aaaaa.. ...abbaaaa. ..aabaaaaaa ..aaaeaaaea ..aaaeaaaea ..aapaooapa .aaaaaooaaa aaaaaaaaaaa abbaaaaaaca aabaacaaaca .aaacaaaaa. .caaaaaaac. ..ccaaacc.. ...oo..oo..`, 0, 0]));
  add('鳥', 'duck', '小鴨', 'duck', 180, 1.8, 1.5, pet({ a: '#ffffff', b: '#ffffff', c: '#ccd6e6', o: '#f7a63c', O: '#dd8427' },
    [R`.......aaaaa... ......aaaaaaa.. ......aaaaeaa.. ......aaaaeaooo ......aaapaaOOo .......aaaaaaO. a......aaaaa... aaa.aaaaaaaa... aaaaaaaaaaaaa.. .aaaccccaaaaa.. .aaaaaaacaaaa.. .caaccccaaaaa.. ..caaaaaaaac... ...cccaaacc.... .....oO..oO.... .....ooo.ooo...`, 0, 0]), 'beach');
  add('鳥', 'puffin', '海鸚', 'puffin', 820, 2, 4, pet({ a: '#494762', b: '#6b6987', c: '#363450', w: '#ffffff', v: '#d3dcec', o: '#f4793b', y: '#ffd05a', i: '#6c83a8' },
    [R`....aaaaa.... ...aabaaaa... ...awwwwaa... ...awwewwiyo. ...awwewwiyoo ...awwwwwiyoo ...aawwwaiyo. ..aaaaaaaa... .abaaawwww... .abaaawwwww.. .abaaawwwww.. .aacaawwwww.. ..aacwwwwww.. .aa.cwwwwv... aa...vwvv.... .....oo.oo...`, 0, 0]), 'beach');
  add('鳥', 'flamingo', '紅鶴', 'flamingo', 1200, 1.8, 1.5, pet({ a: '#f7a3b4', b: '#ffc9d2', c: '#df7990', s: '#46415a', w: '#fff0ea' },
    [R`........aaaa... .......abaaea.. .......aaaaaww. .......aa..awws ........aa..ss. .........aa..s. ....aaa..aa.... ..aaaaaaaaaa... .abbaaaaaaaa... aabaaaaaaaa.... acaaacaaaa..... .cccaaaaa...... ...ccacc....... .....a.c....... .....a.c....... .....c.cc...... .....a......... ....aaa........`, 0, 0]), 'beach');

  // ── 其他 ───────────────────────────────────────
  add('其他', 'hedgehog', '刺蝟', 'hedgehog', 300, 1.6, 1.5, pet({ a: '#f7dcb8', b: '#fff0d8', c: '#d2aa80', s: '#7b5b4e', S: '#ad8a72' },
    [R`.....S.s.s..... ..S.sssSSss.... ...sSSsssSSs... .SSsssSSsssSS.. ..sSSsssSSssaa. SSsssSSsssaaaa. .sSSsssSSsaaeaa. SsssSSsssaaaeaakk .SSsssSSsapaaaak. sssSSsssaaaaaaa.. ..aaaaaaaaaaaa... ...cc.aa..cc.aa..`, 0, 0]), 'forest');
  add('其他', 'otter', '水獺', 'otter', 860, 2.4, 2, pet({ a: '#99694c', b: '#bb8a68', c: '#70493a', w: '#fbe6cb', v: '#dcbf9f', r: '#ffb3a4', R: '#fff0ea' },
    [R`..aa.....aa.. ..aaaaaaaaa.. ..abbaaaaaa.. .aaaeaaaaeaa. .aaaewwwweaa. .aawwwkkwwwa. .awpwwkkwwpw. ..wwwwwwwww.. ...aawwwaa... ..aaaawwwaa.. ..aaaRrRraaa. ..acarrrrca.. ..aawwrrwwa.. a.aaawwwwaa.. aaaaaawwwaaa. caaaaaaaaaaa. .ccaaaa..aaa.`, 0, 0]), 'beach');
  add('其他', 'fox', '狐狸', 'fox', 980, 3.2, 2.5, pet({ a: '#e8824a', b: '#f9ab73', c: '#bf5f35', s: '#4e4055' },
    [R`www..... wwwwa... .wwaaa.. .aaaaaa. ..abaaaa ..aabaaa ...aaaaa ....aaaa`, 0, 4], [R`.aaaaaaaaaa. aabaaaaaaaww aaaaaaaaawww aaaaaaaaawww caaa.ccaaaw. .aa..cc.aa.cc .ss..ss.ss.ss .ss..ss.ss.ss`, 5, 8], [R`.s.......s. .as.....sa. .aaa...aaa. .aaaaaaaaa. abbaaaaaaaa aaaeaaaaeaa wwaeaaaaeww wwwwwaawwww .wwwwkkwww. ...wwwww... .....w.....`, 9, 0]), 'forest');
  add('其他', 'raccoon', '浣熊', 'raccoon', 780, 2.6, 2, pet({ a: '#9298ad', b: '#b8bdce', c: '#6c7189', s: '#59556f', e: '#1d1a30', w: '#fbfbff', v: '#d0d5e2' },
    [R`.ss... aaaa.. ssss.. aaaa.. .ssss. ..aaaa`, 0, 5], [R`..aaaaaaaaa. .aabaaaaaaaa aabaaaaaaaaa aaaaaaaaaaaa caaaaaaaaaac .aaa.cc.aaa.cc .ss..ss.ss..ss`, 3, 8], [R`.aa.......aa. .awa.....awa. ..aaaaaaaaa.. .abbaasaaaaa. aawwwasawwwaa awssswwwssswa wsshswwwshssw wssesskssessw .wwwwkkkwwww. ...wwwwwww...`, 6, 0]), 'forest');
  add('其他', 'alpaca', '羊駝', 'alpaca', 1300, 1.8, 1.5, pet({ a: '#fbeed8', b: '#fffaf0', c: '#d9bf9c', f: '#f3d3ae' },
    [R`........aa.aa.. ........aa.aa.. .......aaaaaa.. ......aabaabaa. ......abaaaaaa. ......aafffffa. ......affeffef. ......affeffef. ......aafpkkff. ......aaafffp.. .aaaaaabaaaa... aabaabaaabaa... abaaaaabaaaa... aaabaaaaaaba... acaaabaacaaa... .caacaacaac.... ..ff.cc.ff.cc.. ..ff.cc.ff.cc..`, 0, 0]));
  add('其他', 'turtle', '烏龜', 'turtle', 350, 1, 1, pet({ a: '#a5cf78', b: '#c9e79c', c: '#77a553', s: '#a8794f', S: '#d3a673', d: '#7f573b' },
    [R`............aaaa. .....sssss.aabaaa ...sSSdSSssaaaeaa ..sSSSdSSSdaaaeaa .sddSdSdSddsapaaa .sSSdSSSdSSsaaca. sSSSdSSSdSSSsaa.. sddddddddddddaa.. .bbbbbbbbbbbbb... a.aaa.c..aaa.c... ..aaa.cc.aaa.cc..`, 0, 0]), 'beach');
  add('其他', 'capybara', '水豚', 'capybara', 1100, 1.4, 1, pet({ a: '#b98a60', b: '#d6ab80', c: '#8e6545', y: '#ffb63e', Y: '#ffd684', g: '#6cae55', s: '#6b4a3a' },
    [R`............gg... ...........yYy.... ..........yYyyy... .........cayyyac.. .........aaaaaaaa. ........aabaaaaaaa ..aaaaaaabaaaaaaaa .aabaaaaaaaeeaaasa aabaaaaaaaaaaaaass abaaaaaaaaapaaaaaa aaaaaaaaaaaaacaaca aaaaaaaaaaaaaacca. aaaaaaaaaaaaaaa... caaaaaaaaaaaac.... .aaa.cc.aaa.cc.... .ss..ss.ss..ss....`, 0, 0]), 'beach');
  add('其他', 'panda', '貓熊', 'panda', 2200, 1.3, 1, pet({ a: '#ffffff', b: '#ffffff', c: '#d0d8e6', s: '#4a465e', S: '#6d6985', g: '#7dbb58', G: '#a7dc80' },
    [R`.ss.......ss.. sSss.....sSss. ssaaaaaaaaass. .aaaaaaaaaaa.. aaaaaaaaaaaaa. aassaaaaassaa. asshsaaashssa. asssaakkaassa. caapaaaaapaac. .caaaaccaaac.. ..sscaaacss.g. .sSssssssssgG. .sSsaaaaasssg. .ssaaaaaaassg. sssaaaaaaasss. sSSsaaaaasSSs. .sss.ccc.sss..`, 0, 0]), 'forest');
  add('其他', 'redpanda', '小貓熊', 'red panda', 1600, 2.3, 2, pet({ a: '#cf6d43', b: '#ea9465', c: '#9c4a34', s: '#54404b', o: '#eeb183', w: '#fff6ea' },
    [R`.aaa.. ooooo. aaaaa. ooooo. .aaaaa .ooooo ..aaaa`, 0, 6], [R`..aaaaaaaaa. .aabaaaaaaaa aabaaaaaaaaa aaaaaaaaaaas csssssssssss .sss.ss.sss.ss .ss..ss.ss..ss`, 3, 8], [R`.ww.......ww. wwaw.....waww wwaaaaaaaaaww .aabaaaaaaaa. aawwaaaaawwaa aawaeaaaeawaa waaaewwweaaaw wwacwkkkwcaww .wwcwwkwwcww. ...wwwwwww...`, 6, 0]), 'forest');
  add('其他', 'koala', '無尾熊', 'koala', 1500, 1.2, 1, pet({ a: '#9aa6bd', b: '#bec8da', c: '#73809c', w: '#ffffff', v: '#d5dce8' },
    [R`.aaa......aaa. aawwa....awwaa awwwaaaaaawwwa awpwaaaaaawpwa aaaabbaaaaaaaa ..aaaaaaaaaa.. ..aaeakkaeaa.. ..aaeakkaeaa.. ..apaakkaapa.. ...aaakkaaa... ...caaaaaac... ..aaawwwwaaa.. .aaaawwwwaaaa. .aacawwwwacaa. .aaaawwwwaaaa. ..ccc....ccc..`, 0, 0]), 'forest');
  add('其他', 'hamster', '倉鼠', 'hamster', 160, 2.4, 2, pet({ a: '#eeb273', b: '#fcd3a0', c: '#c98948', y: '#6a5a50', Y: '#efe6da' },
    [R`.aa.....aa.. apa.....apa. .aaaawaaaa.. .abaawaaaaa. aabeawaaeaaa aaaewwwweaaa wwpwwnnwwpww wwwwwwwwwwww wwwwpyypwwww .awwwYywwwa. aaawwwwwwaaa .aawwwwwwaa. ..pp....pp..`, 0, 0]));
  add('其他', 'guineapig', '天竺鼠', 'guinea pig', 240, 2, 1.5, pet({ a: '#c98350', b: '#e7a973', c: '#9b5f3b', w: '#fff8ec', v: '#ddcdbd', s: '#6b5d70', e: '#1d1a30' },
    [R`....aaaawwwsss.... ..aaaaaawwwssssc.. .aabaaaawwwsssccs. .abaaaaawwwsssscww .aaaaaaawwwsshesww aaaaaaaawwwsssswwn aaaaaaaawwwssspwww aaaaaaaawwwsssswww caaaaaaawwwsssww.. .pp.pp....pp.pp...`, 0, 0]));
  add('其他', 'pig', '小豬', 'pig', 450, 1.9, 1.5, pet({ a: '#f7b6bb', b: '#ffd5d6', c: '#dc8b98', n: '#ee8f9f', s: '#b35f76' },
    [R`.a. a.a .aa`, 0, 7], [R`..aaaaaaaaaaa. .aabaaaaaaaaaa aabaaaaaaaaaaa aaaaaaaaaaaaaa aaaaaaaaaaaaaa caaaaaaaaaaaac .aaa.cc.aaa.cc .ss..ss.ss..ss`, 1, 6], [R`.cc.....cc. .cca...acc. .aaaaaaaaa. abbaaaaaaaa aaaeaaaaeaa aaaennnneaa aaannnnnnaa apansnnsnap .aannnnnna. ..aaaaaaa..`, 7, 1]));
  add('其他', 'seal', '小海豹', 'seal', 920, 1.2, 1.5, pet({ a: '#f7f9ff', b: '#ffffff', c: '#c3cfe4', s: '#8b9bba' },
    [R`..........aaaaaa.. .........aaaaaaaa. ........aaaaaaaaaa ........aaeeaaaeea ........aaeeaaaeea aa......aaaaakkaaa aaa....aaapaaaaapa .aaa.aaaaaasakasa. .aaaaaaaaaaaaaaaa. ..aaaaaaaaaaaaaa.. ..caaaaaaaaaaaac.. ...ccccaaacaaaccc. ......aaacc...aac.`, 0, 0]), 'beach');
  add('其他', 'deer', '梅花鹿', 'deer', 1800, 3.2, 3, pet({ a: '#cd8d57', b: '#e7b17c', c: '#9f6640', n: '#8b6148', s: '#fff2dc', m: '#8b6148' },
    [R`ww. waa .aa`, 0, 8], [R`..aaaaaaaaaaa .aabaaaaaaaaa aabaaaaaaaaaa caaaaaaaaaaaa .aaawwwwwaaaa .aa.cc..aa.cc .aa.cc..aa.cc .mm.mm..mm.mm`, 1, 9], [R`..s..s..s. s..s..s... ..s..s..s.`, 2, 10, 'on'], [R`.m.m....m.m. .mmm....mmm. aa.maaaam.aa apaaaaaaaapa .aabaaaaaaa. ..aaaaaaaa.. ..aeaaaaea.. ..aewwwwea.. ..pwwkkwwp.. ...wwkkww...`, 7, -1]), 'forest');
  add('其他', 'bear', '臺灣黑熊', 'black bear', 2500, 1.6, 1.5, pet({ a: '#565069', b: '#78718e', c: '#3d384f', w: '#fff6de', v: '#dfd0b0', o: '#c79a72', e: '#1d1a30' },
    [R`.aa.......aa. aaaa.....aaaa acaaaaaaaaaca .aabbaaaaaaa. .aaaaaaaaaaa. aaaahaaaahaaa aaaaeooooeaaa aapaookkoopaa .aaaoookooaa. ..aaaooooaa.. ..aaaaaaaaa.. .aaawaaawaaa. aaaawwawwaaaa aacaawwwaacaa aaaaaaaaaaaaa .aaaaaaaaaaa. .aooa...aooa.`, 0, 0]), 'forest');
  add('其他', 'frog', '青蛙', 'frog', 130, 2.2, 6, pet({ a: '#86cb63', b: '#b3e58a', c: '#5b9d4a', w: '#fdfbe0', v: '#dfe3b4' },
    [R`..aaa....aaa.. .aweea..aweea. .aeeea..aeeea. .aaaaaaaaaaaa. aabbaaaaaaaaaa apaaaaaaaaaapa aaccaaaaaaccaa .aaaccccccaaa. ..awwwwwwwwa.. aaawwwwwwwwaaa acaawwwwwwaaca aacaawwwwaacaa aaaaaa..aaaaaa`, 0, 0]), 'beach');
  add('其他', 'lamb', '小綿羊', 'lamb', 580, 1.9, 2, pet({ a: '#fffaf0', b: '#ffffff', c: '#d8d3dc', f: '#5e5468', F: '#82768c' },
    [R`..aa.aaa.aaa.. .aaaaaaaaaaaa. aaacaaaacaaaaa aaaaaacaaaacaa acaaaaaaaaaaaa aaaacaaaacaaac .caaaaacaaaac. ..cc.cc.cccc.. ..ff.ff.ff.ff. ..ff.ff.ff.ff.`, 0, 5], [R`....aa.aa... ...aaaaaaa.. ..aaaaaaaaa. ffaafffffaaff fffffFffffff. .pffhffffhf.. ...feffffef.. ...ffffffff.. ...fpfkkfpf.. ....ffffff...`, 6, 0]));
  add('其他', 'leopardcat', '石虎', 'leopard cat', 1700, 3.2, 2.5, pet({ a: '#c9a273', b: '#e4c496', c: '#977349', s: '#5d4434', w: '#fff8ea' },
    [R`.aaa. aasaa asaaa aaasa .saaa ..aaa ..aaa`, 0, 4], [R`.aaaaaaaaaaaa. aabaaaaaaaaaww aaaaaaaaaaaaww caaaaaaaaaaaww .aawwwwwwaaaa. .aaa.cc.aaa.cc .aaa.cc.aaa.cc`, 2, 8], [R`..ss..ss..s. .s..ss..ss.. ..ss..ss..s. .s..s..s....`, 3, 8, 'on'], [R`..ss.....ss.. .sppa...apps. .aaaaaaaaaaa. .aawsasaswaa. aaawsasaswaaa aaeewaaaweeaa aaeewwawweeaa aspwwwnwwwpsa .aswwwwwwwsa. ..aawwwwwaa..`, 6, 0]), 'forest');
}
