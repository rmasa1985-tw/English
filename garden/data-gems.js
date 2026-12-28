// data-gems.js：礦場的寶石、十字鎬、四層礦坑，和礦場入口的圖。都用程式畫。在 data-trader.js 之後載入。
'use strict';
const GEM_CUT = {
  round: ['...ccccc...', '.ccdddbbbb.', 'ccdddcbbbba', 'cdddccbbbaa', 'bbbbbbaaaaa', '.bccbbbaaa.', '..bccbbaa..', '...bcbba...', '....bba....', '.....b.....'],
  oval: ['...ccccc...', '.ccddccbbb.', 'ccddcccbbba', 'ccdccccbbba', 'cccccbbbbaa', 'bbbbbbbbbaa', '.bbbbbbaaa.', '...aaaaa...'],
  step: ['.ccccccc.', 'cdddddddb', 'cdcccccba', 'cdcdbbcba', 'cdcbbbcba', 'cdcbbacba', 'cdcccccba', 'cbbbbbbba', '.aaaaaaa.'],
  pear: ['.....c.....', '....cdb....', '...cddbb...', '..cddcbbb..', '.cddccbbba.', '.cdcccbbba.', '.ccccbbbaa.', '.bbbbbbaaa.', '..bbbaaaa..', '....aaa....'],
  point: ['....d....', '...cdb...', '..cddbb..', '.ccddbba.', '.ccdcbba.', '.ccdcbba.', '.ccdcbba.', '.ccdcbba.', '.cccbbba.', '..ccbba..'],
  group: ['.....d......', '....cdb.....', '....cdb..d..', '.d..cdb.cdb.', 'cdb.cdb.cdb.', 'cdb.cdbbcdb.', 'cdbbcdbbcdba', 'ccbbccbbccba', '.bbebbebbaa.', '..aaaaaaaa..'],
  rock: ['...cccc....', '..cddccbb..', '.cddcecbbb.', 'cdccccbbbba', 'ccecccbbeba', 'ccccbbbbbaa', '.bebbbbbaa.', '..baaaaaa..'],
  heart: ['..cc...bb..', '.cddc.cbbb.', 'cddcccbbbba', 'cdccccbbbba', 'ccccccbbbaa', '.cccccbbaa.', '..cccbbaa..', '...ccbaa...', '....bba....', '.....a.....'],
  tri: ['.....d.....', '....cdb....', '...cddbb...', '..cddcbbb..', '.cddcccbbb.', 'cddccccbbba', 'cbbbbbbbaaa', '.aaaaaaaaa.'],
  cube: ['.....d.....', '...ddddd...', '.ddddddddd.', 'cddddddddda', 'cccdddddaaa', 'cccccdaaaaa', 'cccccbaaaaa', 'cccccbaaaaa', '.ccccbaaaa.', '...ccbaa...', '.....b.....'],
  band: ['...ccccc...', '.cceeeeecb.', 'cceedddeebb', 'ceeddcddeeb', 'ceedcccdeeb', 'ceeddcddeea', 'bceedddeeaa', '.bceeeeeaa.', '...baaaa...'],
  lump: ['....ccc....', '..ccddccb..', '.cddccbcbb.', '.cdccbbccbb', 'cccbbcddcba', 'ccbbccdcbba', '.bbbbccbbaa', '..bbabbbaa.', '...aa.aaa..'],
  eye: ['...cedcc...', '.cccedbbbb.', 'ccccedbbbba', 'ccccedbbbba', 'ccccedbbbaa', 'bbbbedbbbaa', '.bbbedbaaa.', '...aeaaa...'],
  star: ['...ccecc...', '.eccceccce.', 'cccecebebbb', 'cccceeebbba', 'cccceeebbba', 'bbbebebebaa', '.ebbbebbae.', '...aaeaa...'],
};
const gemArt = (cut, col, spot) => { const n = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)), k = f => '#' + n.map(v => Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1)).toString(16).padStart(2, '0')).join(''); return artSprite(GEM_CUT[cut], { a: k(.62), b: k(.82), c: col, d: k(1.6), e: spot || k(.82) }); };
// 四層礦坑：lv 單字程度、n 幾個字、len 字母數、pick 要第幾支十字鎬。越深字越難、提示越少、寶石越貴
const MINES = [
  { name: '淺坑', lv: [1, 2], n: 4, len: [3, 6], pick: 1, hint: 10, tip: '附中文，沒學過的字會先給第一個字母' },
  { name: '礦道', lv: [3], n: 5, len: [3, 7], pick: 1, hint: 25, tip: '附中文，沒學過的字會先給第一個字母' },
  { name: '深礦', lv: [4], n: 6, len: [4, 8], pick: 2, hint: 60, tip: '附中文和例句' },
  { name: '水晶洞', lv: [5], n: 8, len: [4, 8], pick: 3, hint: 120, tip: '只有英文例句，看中文算一次提示' },
];
const pickArt = (g, G) => artSprite(['.gGGg....', 'g...ng...', '....nng..', '...n..g..', '..n...g..', '.n....g..', 'n........'], { n: '#a9794f', g, G });
const PICKS = [null, { name: '石鎬', cost: 100, s: pickArt('#8b93a8', '#c3cad9') }, { name: '鐵鎬', cost: 400, s: pickArt('#5b8fce', '#d3ecff') }, { name: '鑽石鎬', cost: 1000, s: pickArt('#4fc7c2', '#e6fffb') }];
const FOSSIL = '化石和雜物';
// 每一種：中文、英文、價錢、稀有度（越大越常見）、切工、顏色、花紋顏色
const GEMS = {}; [
  { quartz: ['石英', 'quartz', 60, 9, 'group', '#e6eef8'], agate: ['瑪瑙', 'agate', 85, 7, 'band', '#e8b58a', '#c8704a'], obsidian: ['黑曜石', 'obsidian', 90, 6, 'tri', '#4a4a62'], jasper: ['碧玉', 'jasper', 80, 7, 'rock', '#c25b45', '#e9a27a'], calcite: ['方解石', 'calcite', 60, 9, 'cube', '#f3dca6'],
    fluorite: ['螢石', 'fluorite', 95, 6, 'cube', '#8fcfa8'], malachite: ['孔雀石', 'malachite', 110, 5, 'band', '#3f9d72', '#1f6b4c'], hematite: ['赤鐵礦', 'hematite', 70, 8, 'lump', '#8a5a5e'], pyrite: ['黃鐵礦', 'pyrite', 85, 7, 'cube', '#d9b84a'], gypsum: ['石膏', 'gypsum', 50, 10, 'point', '#f1ece2'],
    salt: ['岩鹽', 'rock salt', 50, 10, 'cube', '#f6c9c4'], mica: ['雲母', 'mica', 60, 9, 'step', '#c3b6a0'], marble: ['大理石', 'marble', 65, 8, 'rock', '#eef1f6', '#a9b5cc'], jet: ['煤玉', 'jet', 85, 6, 'oval', '#3d3a4a'], copper: ['銅礦', 'copper ore', 75, 8, 'lump', '#d58a55'],
    iron: ['鐵礦', 'iron ore', 65, 9, 'rock', '#8d8f9c', '#c0785a'], rosequartz: ['粉晶', 'rose quartz', 105, 5, 'heart', '#f7b9c9'], smoky: ['茶晶', 'smoky quartz', 100, 5, 'point', '#9b7a62'], tigereye: ['虎眼石', "tiger's eye", 120, 4, 'eye', '#b9782f', '#ffe08a'], talc: ['滑石', 'talc', 50, 10, 'rock', '#cfe0d0', '#eef6ee'] },
  { amethyst: ['紫水晶', 'amethyst', 250, 5, 'group', '#a77be0'], citrine: ['黃水晶', 'citrine', 230, 6, 'round', '#f6c545'], lapis: ['青金石', 'lapis lazuli', 260, 5, 'rock', '#3557b8', '#f0cf62'], turquoise: ['綠松石', 'turquoise', 230, 6, 'oval', '#54c3c0'], moonstone: ['月光石', 'moonstone', 300, 3, 'oval', '#dbe8fb'],
    sunstone: ['太陽石', 'sunstone', 280, 4, 'oval', '#f0935a'], garnet: ['石榴石', 'garnet', 240, 6, 'step', '#b23048'], peridot: ['橄欖石', 'peridot', 240, 6, 'step', '#a5cf4c'], chalcedony: ['玉髓', 'chalcedony', 170, 8, 'oval', '#a9c4e6'], aventurine: ['東陵玉', 'aventurine', 170, 8, 'rock', '#6fb586', '#b9e3c0'],
    carnelian: ['紅玉髓', 'carnelian', 180, 8, 'oval', '#e0653a'], prehnite: ['葡萄石', 'prehnite', 200, 7, 'oval', '#c4e3a4'], labradorite: ['拉長石', 'labradorite', 280, 4, 'eye', '#5f7488', '#62d0e6'], amber: ['琥珀', 'amber', 260, 5, 'pear', '#eb9a2d'], rhodochrosite: ['紅紋石', 'rhodochrosite', 240, 5, 'band', '#f08a9c', '#ffd3da'],
    silver: ['銀塊', 'silver nugget', 220, 6, 'lump', '#c9d3e2'], amazonite: ['天河石', 'amazonite', 190, 7, 'step', '#69c9b4'], bloodstone: ['血石', 'bloodstone', 190, 7, 'rock', '#34664f', '#d14b45'], rhodonite: ['薔薇輝石', 'rhodonite', 190, 7, 'rock', '#e07a94', '#4a3a42'], kyanite: ['藍晶石', 'kyanite', 220, 6, 'point', '#5f8fd6'] },
  { aquamarine: ['海藍寶', 'aquamarine', 640, 5, 'step', '#8fd8ee'], topaz: ['拓帕石', 'topaz', 580, 6, 'round', '#f3b04a'], tourmaline: ['碧璽', 'tourmaline', 560, 6, 'point', '#3da67c'], zircon: ['鋯石', 'zircon', 480, 7, 'round', '#6fb4e8'], azurite: ['藍銅礦', 'azurite', 420, 8, 'group', '#2f58cf'],
    opal: ['蛋白石', 'opal', 760, 3, 'rock', '#eef0fa', '#8fd8c4'], jadeite: ['翡翠', 'jadeite', 740, 3, 'band', '#4fb873', '#86d99a'], spinel: ['尖晶石', 'spinel', 600, 5, 'round', '#e2506e'], tanzanite: ['丹泉石', 'tanzanite', 720, 4, 'pear', '#6a63d8'], kunzite: ['紫鋰輝石', 'kunzite', 520, 6, 'step', '#e6b0e8'],
    morganite: ['摩根石', 'morganite', 600, 5, 'heart', '#f8bfae'], iolite: ['堇青石', 'iolite', 440, 8, 'oval', '#5a62b0'], heliodor: ['金綠柱石', 'heliodor', 480, 7, 'step', '#e9de5a'], gold: ['金塊', 'gold nugget', 800, 3, 'lump', '#f7c531'], diopside: ['透輝石', 'diopside', 430, 8, 'tri', '#3f8f4c'],
    watermelon: ['西瓜碧璽', 'watermelon tourmaline', 700, 4, 'band', '#6cbf6a', '#f2839c'], chrysoberyl: ['金綠寶石', 'chrysoberyl', 580, 5, 'round', '#cfd860'], catseye: ['貓眼石', "cat's eye", 740, 3, 'eye', '#b7a043', '#fffbe0'], fireopal: ['火蛋白石', 'fire opal', 640, 5, 'pear', '#f2642e'], whitejade: ['白玉', 'white jade', 540, 6, 'oval', '#eef3ea'] },
  { diamond: ['鑽石', 'diamond', 2000, 3, 'round', '#cfeafc'], ruby: ['紅寶石', 'ruby', 1700, 5, 'step', '#dc2f4c'], sapphire: ['藍寶石', 'sapphire', 1700, 5, 'round', '#2f62d8'], emerald: ['祖母綠', 'emerald', 1700, 5, 'step', '#23a865'], alexandrite: ['亞歷山大石', 'alexandrite', 1800, 4, 'pear', '#4e9a8c'],
    pinkdiamond: ['粉紅鑽', 'pink diamond', 2400, 2, 'round', '#f9a8c8'], bluediamond: ['藍鑽', 'blue diamond', 2600, 1, 'round', '#6ea6f5'], yellowdiamond: ['黃鑽', 'yellow diamond', 2100, 3, 'round', '#fbe25a'], purplediamond: ['紫鑽', 'purple diamond', 2500, 1, 'heart', '#b07cf0'], blackdiamond: ['黑鑽', 'black diamond', 1500, 5, 'round', '#4d5068'],
    blackopal: ['黑蛋白石', 'black opal', 1900, 3, 'rock', '#34385c', '#5fe0c8'], paraiba: ['帕拉伊巴碧璽', 'Paraiba tourmaline', 1900, 3, 'pear', '#2fd6d6'], starsapphire: ['星光藍寶石', 'star sapphire', 1900, 3, 'star', '#4a72d0', '#eaf4ff'], starruby: ['星光紅寶石', 'star ruby', 1900, 3, 'star', '#c93c58', '#ffe4ea'], padparadscha: ['蓮花剛玉', 'padparadscha', 1800, 4, 'heart', '#fb8f78'],
    redberyl: ['紅色綠柱石', 'red beryl', 1600, 5, 'point', '#d8345a'], platinum: ['白金塊', 'platinum nugget', 1500, 6, 'lump', '#e3e8ee'], meteorite: ['隕石', 'meteorite', 1300, 7, 'rock', '#6a6674', '#d8a24a'], tsavorite: ['沙弗萊石', 'tsavorite', 1300, 7, 'tri', '#2cba5c'], demantoid: ['翠榴石', 'demantoid', 1300, 7, 'round', '#8fd64a'] },
].forEach((l, tier) => { for (const k in l) { const [name, en, v, w, cut, col, spot] = l[k], top = [40, 25, 14, 8][tier]; GEMS[k] = { name, en, tier, v, w, ct: [top / 10, top], cat: MINES[tier].name, col, s: gemArt(cut, col, spot) }; } });
// 每座島的礦洞比較容易挖到哪些寶石（四層各 3～5 種）。80 種剛好分完，別的洞和礦工頭頭那裡也都挖得到，只是比較少
const LODE = {
  home: { tone: '金色和土色', g: 'copper iron pyrite hematite silver amber garnet citrine gold topaz heliodor chrysoberyl platinum meteorite yellowdiamond redberyl' },
  coco: { tone: '綠色', g: 'malachite fluorite agate calcite turquoise amazonite aventurine peridot jadeite watermelon tourmaline diopside emerald paraiba demantoid tsavorite' },
  sakura: { tone: '粉紅色和紅色', g: 'rosequartz jasper marble talc rhodochrosite rhodonite sunstone carnelian morganite kunzite spinel fireopal pinkdiamond ruby padparadscha starruby' },
  snow: { tone: '白色和冰藍色', g: 'quartz gypsum salt mica chalcedony kyanite lapis prehnite aquamarine zircon azurite whitejade diamond bluediamond sapphire starsapphire' },
  moon: { tone: '紫色和黑色', g: 'obsidian jet smoky tigereye amethyst moonstone labradorite bloodstone opal tanzanite iolite catseye purplediamond blackdiamond blackopal alexandrite' },
};
for (const id in LODE) for (const k of LODE[id].g = LODE[id].g.split(' ')) GEMS[k].isl = id;
// 提示用太多，只會挖到這些
for (const [k, name, en, v, rows, pal] of [
  ['pebble', '小石頭', 'pebble', 2, ['..ccc..', '.cdccb.', 'cdcccbb', 'cccbbba', '.bbaaa.'], { a: '#7b8296', b: '#98a0b4', c: '#b5bccd', d: '#dfe4ee' }],
  ['coal', '煤塊', 'lump of coal', 4, ['..bbc..', '.bcdbb.', 'bbbbbab', 'abcbbaa', '.aabaa.'], { a: '#26242e', b: '#3c3a48', c: '#5a5868', d: '#8f8da0' }],
  ['nail', '生鏽的釘子', 'rusty nail', 1, ['ccccc....', '.cbc.....', '..bb.....', '...bb....', '....bb...', '.....bb..', '......b..'], { b: '#a5603c', c: '#cc8a5a' }],
  ['ammonite', '菊石化石', 'ammonite', 30, ['..ccccc..', '.cbbbbbc.', 'cbccccbbc', 'cbcbbccbc', 'cbcbcbcbc', 'cbbccbcbc', '.cbbbbcb.', '..cccccb.', '......bb.'], { b: '#8a6a4c', c: '#cfae84' }],
  ['trilobite', '三葉蟲化石', 'trilobite', 35, ['..ccc..', '.cbcbc.', 'ccbcbcc', 'bbccbbb', 'ccbcbcc', 'bbccbbb', '.cbcbc.', '..ccc..', '...c...'], { b: '#6d6458', c: '#a99c86' }],
  ['tooth', '恐龍牙齒', 'dinosaur tooth', 40, ['.nnnn..', 'nbbbbn.', '.wwwww.', '.wWwww.', '.wWwwo.', '..wwo..', '..wwo..', '...o...'], { n: '#8a6a4c', b: '#b08c66', w: '#f0e6cc', W: '#fffaf0', o: '#d3c29a' }],
  ['bone', '老骨頭', 'old bone', 6, ['.ww......', 'wwww.....', '.wwww....', '...wwww..', '.....wwww', '....wwwww', '......ww.'], { w: '#efe7d3' }],
  ['oldcoin', '舊銅幣', 'old copper coin', 12, ['..ccc..', '.cdccb.', 'cdcbccb', 'ccb.bcb', 'cccbcbb', '.ccbbb.', '..bbb..'], { b: '#8f5f3a', c: '#c98a55', d: '#f3c99a' }],
  ['lantern', '壞掉的油燈', 'broken lantern', 8, ['..nnn..', '.n...n.', '.nnnnn.', '.gyg.g.', '.gyyg..', '.g.yyg.', '.ggggg.', 'nnnnnnn'], { n: '#6d7186', g: '#bcd3e6', y: '#e9b84a' }],
  ['oldpick', '斷掉的十字鎬', 'broken pickaxe', 5, ['.gGGg...', 'g...ng..', '....nng.', '...n..g.', '..n...g.', '.n......'], { g: '#7b8296', G: '#b5bccd', n: '#8a5d42' }],
]) GEMS[k] = { name, en, tier: -1, v, w: v > 20 ? 3 : 8, cat: FOSSIL, s: artSprite(rows, pal) };

const PICKI = PICKS[1].s, GEMI = gemArt('round', '#8fd0f2');
const HAY = artSprite(['..nn.nn..', '...nnn...', '..ooooo..', '.oooyooO.', '.ooyyyoO.', '.oyyyyyO.', '.ooyyyoO.', '.ooogooO.', '..ooooo..'], { o: '#e79a4c', O: '#bd7030', n: '#8a5d42', y: '#ffe07a', g: '#4f9a4a' });      // 飼料袋：橘色，袋上是玉米；肥料是米色
const BACKPACK = artSprite(['...nnn...', '..n...n..', '.rrrrrrr.', 'rrRRRRRrr', 'rrrrrrrrr', 'nrnnnnnrn', 'nrrryrrrn', 'nroooooRn', 'nroooooRn', '.rrrrrrr.'], { r: '#d0683f', R: '#f09a6c', n: '#7d4a2c', o: '#b5532e', y: '#ffe07a' });
const MAPI = artSprite(['.gg.bb.g.', 'gggbbbgg.', 'ggbbbbbgg', 'gbbrbbbbg', 'bbrrrbbbb', 'bbbrbbggb', 'ggbbbgggb', '.gbbbggg.'], { g: '#7bab54', b: '#62bfe0', r: '#e4574a' });
// 礦工頭頭：在家鄉島閒晃，找他就能直接挖礦
const BOSS = { name: '礦工頭頭', look: { sex: 0, skin: 1, eyes: 3, clothes: 7, color: 3, hair: 0, hairColor: 5, hat: 7, beard: 1 },
  hi: ['來得正好！今天想挖哪一層？', '頭燈戴好，字拼對了，石頭就會開。', '別急，慢慢敲，好寶石不會跑。', '我聽得出來，下面有亮晶晶的東西。', '拼錯沒關係，石頭又不會笑你。', '我這裡什麼都挖得到。想找冰藍色的，去雪之島的礦洞碰運氣。', '每座島的石頭顏色都不一樣，走遠一點才看得到。'],
  poor: ['空手可不行，先跟我買一支十字鎬吧。', '沒有十字鎬？我這裡有，便宜賣你。'], more: ['你上次還有一坑沒挖完，繼續吧！', '那條礦脈我幫你顧著，接著挖。'] };
// 礦場入口：岩山、木框、鐵軌和一台裝寶石的礦車。和店面一樣佔 2×2 格
const mineOf = cols => {
  const p = new Pix(76, 86), W = ['#c99a6b', '#a9794f', '#8a5d42'], R = ['#6b7288', '#8a92a8', '#aab2c6', '#ccd3e2'];
  lobes(p, [[36, 34, 19, 20], [21, 45, 16, 15], [53, 46, 18, 16], [36, 50, 24, 17], [45, 30, 11, 11], [60, 56, 10, 8]], R, 4); lobes(p, [[33, 14, 6, 3], [18, 31, 6, 3], [58, 31, 7, 3], [48, 19, 5, 3]], GREEN, 7);
  for (let y = 40; y < 70; y++) for (let x = 12; x < 34; x++) { const u = x - 12, base = 59 + (u >> 1), top = 44 + (u >> 1) - (u > 3 && u < 18 ? 3 : 0) - (u > 6 && u < 15 ? 2 : 0); if (y >= top && y < base) p.set(x, y, y < top + 4 ? '#1f1c2c' : '#2c2940'); }
  for (let i = 0; i < 24; i++) { const y = 40 + (i >> 1); p.rect(11 + i, y - (i > 4 && i < 20 ? 2 : 0), 1, 4, i % 6 === 5 ? W[2] : W[0]); } for (const [x, y] of [[11, 41], [32, 51]]) { p.rect(x, y, 2, 18, W[0]); p.rect(x + 2, y, 1, 18, W[2]); }      // 木框
  p.rect(21, 50, 3, 4, '#ffd76a'); p.set(22, 49, '#6d7186'); p.row(54, 21, 23, '#6d7186');                       // 掛燈
  for (let i = 0; i < 5; i++) { const x = 20 - i * 3, y = 66 + i * 2; p.rect(x, y, 9, 1, W[2]); } p.line(20, 64, 6, 74, '#8b93a8'); p.line(28, 67, 14, 77, '#8b93a8');      // 鐵軌
  for (const [i, [x, y]] of [[47, 58], [52, 56], [57, 58], [50, 60], [55, 60]].entries()) { p.rect(x, y, 4, 4, cols[i]); p.set(x, y, '#ffffff'); }
  p.rect(44, 63, 20, 2, '#c3cad9'); for (let y = 65; y < 73; y++) p.row(y, 45 + ((y - 65) >> 2), 62 - ((y - 65) >> 2), y < 67 ? '#7f88a0' : '#656d85'); for (const x of [48, 57]) { p.rect(x, 72, 4, 4, '#3f4458'); p.set(x + 1, 73, '#aab2c6'); }      // 礦車
  return { name: '礦場', stall: sprite(p.outline(), 36, 46) };
};
// 礦車裡裝的就是那座島比較多的寶石
const MINE_AT = Object.fromEntries(Object.entries(LODE).map(([id, { g }]) => [id, mineOf([4, 12, 8, 9, 5].map(i => GEMS[g[i]].col))]));
