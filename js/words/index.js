// 第三批單字（L2–L5，約 2000 字）。依等級分檔，方便之後增修。
import l2a from './l2a.js';
import l2b from './l2b.js';
import l3a from './l3a.js';
import l3b from './l3b.js';
import l3c from './l3c.js';
import l4a from './l4a.js';
import l4b from './l4b.js';
import l4c from './l4c.js';
import l5a from './l5a.js';
import l5b from './l5b.js';
import v2a from './v2a.js';
import w5a, { CLOZE as C5a } from './w5a.js';
import w5b, { CLOZE as C5b } from './w5b.js';
import w6a, { CLOZE as C6a } from './w6a.js';
import w6b, { CLOZE as C6b } from './w6b.js';
import w6c, { CLOZE as C6c } from './w6c.js';
import w6d, { CLOZE as C6d } from './w6d.js';

export const WORDS = [...l2a, ...l2b, ...l3a, ...l3b, ...l3c, ...l4a, ...l4b, ...l4c, ...l5a, ...l5b, ...v2a, ...w5a, ...w5b, ...w6a, ...w6b, ...w6c, ...w6d];
/** 這幾批的錯誤選項寫在單字檔裡，由 quiz.js 合併。 */
export const WORD_CLOZE = { ...C5a, ...C5b, ...C6a, ...C6b, ...C6c, ...C6d };
