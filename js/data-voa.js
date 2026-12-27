// VOA Learning English 選讀。短文由我們依文章內容改寫，單字例句是另外寫的。
// VOA 自製的文章屬於公有領域，要註明出處（https://learningenglish.voanews.com/p/6861.html）。
// 新增時先看文章最後一段：改寫自 AP、Reuters、AFP 的不能用。圖片也不要用。
export const VOA_HOME = 'https://learningenglish.voanews.com';
const A = VOA_HOME + '/a/';

export const VOA_READING = [
  {
    id: 'voa1', lv: 2, title: '世界第一座國家公園',
    src: { title: "Yellowstone: The World's First National Park", by: 'Andrew Smith', date: '2025-02-16', url: A + 'yellowstone-the-world-s-first-national-park/7974034.html' },
    text: `Yellowstone, in the western United States, became the world's first national park in 1872. Most of it is in the state of Wyoming.

The park sits on top of a very old volcano that is still active. Hot liquid rock lies about six kilometers under the ground. Its heat and pressure push hot water into the air through more than 300 geysers. The most famous one, Old Faithful, erupts about every 90 minutes.

Winters are very cold because the park is high above the sea, but some areas stay open all year. Yellowstone is also home to bears, wolves, and about 4,500 bison, the largest wild group in the world.`,
    qs: [
      ['What makes the hot water shoot out of the ground?', ['Heavy winter snow', 'Heat and pressure under the park', 'A machine built in 1872', 'Water from the sea'], 1, 'Its heat and pressure push hot water into the air：地下的熱和壓力。'],
      ['How often does Old Faithful erupt?', ['About once a day', 'About every six hours', 'About every 90 minutes', 'Only in summer'], 2, 'erupts about every 90 minutes。'],
      ['What is indicated about the park in winter?', ['It closes completely', 'It is warm because of the volcano', 'Some areas are still open', 'The bison leave the park'], 2, 'some areas stay open all year：有些區域整年開放。'],
      ["The word 'active' in paragraph 2 is closest in meaning to", ['busy with visitors', 'still able to erupt', 'easy to climb', 'newly made'], 1, 'active volcano＝活火山，還有可能噴發。'],
    ],
  },
  {
    id: 'voa2', lv: 3, title: '現代火箭之父',
    src: { title: 'American Inventors: Rocket Scientist Robert Goddard', by: 'Shirley Griffith、Bryan Lynn', date: '2025-02-24', url: A + 'american-inventors-rocket-scientist-robert-goddard/7979682.html' },
    text: `In the early 1900s, traveling into space seemed like a dream. American scientist Robert Goddard helped make it real.

Goddard first worked with rockets that burned solid fuel. In 1925, he tested an engine that used liquid fuel instead, and a year later he launched the world's first liquid-fuel rocket. Many historians say this flight was as important as the Wright brothers' first airplane flight.

Goddard also wrote that a rocket might one day reach the moon. At the time, many people thought the idea was foolish. Today, his ideas are still used in rocket design, and NASA calls him the father of modern rocket propulsion.`,
    qs: [
      ['What did Goddard do in 1926?', ['He traveled to the moon', 'He launched a liquid-fuel rocket', 'He met the Wright brothers', 'He started NASA'], 1, '1925 年測試引擎，a year later（1926 年）發射。'],
      ['How did many people react to his idea about the moon?', ['They thought it was silly', 'They paid for the trip', 'They had already tried it', 'They asked him to build an airplane'], 0, 'many people thought the idea was foolish。'],
      ['What is suggested about his work today?', ['It has been forgotten', 'It was proved wrong', 'It still influences rockets', 'It is used only in museums'], 2, 'his ideas are still used in rocket design。'],
      ['Why is the Wright brothers’ flight mentioned?', ['To show how important Goddard’s launch was', 'To explain why airplanes are slow', 'To say Goddard was their student', 'To compare prices'], 0, '拿來比較，說明 Goddard 的發射一樣重要。'],
    ],
  },
  {
    id: 'voa3', lv: 2, title: '十二秒的第一次飛行',
    src: { title: 'Wilbur and Orville Wright: The First Airplane', by: 'Marilyn Rice Christiano、John Russell', date: '2025-03-17', url: A + 'wilbur-and-orville-wright-the-first-airplane/7998765.html' },
    text: `Wilbur and Orville Wright were brothers who loved machines. They got ideas for a flying machine from kites, bicycles, and a toy helicopter.

They needed a windy place for their tests, so they chose a sandy area near Kitty Hawk, North Carolina. There they learned a lot from gliders, which have no engine. Then they built a plane with a gasoline engine.

On December 17, 1903, Orville flew it for 12 seconds and traveled 36 meters. The brothers made three more flights that day. Few newspapers wrote about it, and almost five years passed before the brothers became famous.`,
    qs: [
      ['Why did the brothers go to Kitty Hawk?', ['It had good wind', 'Their family lived there', 'It had a large airport', 'A newspaper invited them'], 0, 'They needed a windy place for their tests。'],
      ['How many flights did they make on December 17, 1903?', ['One', 'Three', 'Four', 'Twelve'], 2, 'Orville 第一次，加上 three more flights，一共四次。'],
      ['What is indicated about the newspapers?', ['Most of them ran the story', 'Few of them reported the flight', 'They paid for the plane', 'They sent many photographers'], 1, 'Few newspapers wrote about it：很少報紙報導。'],
      ['What is true about a glider?', ['It has two engines', 'It flies without an engine', 'It is heavier than a plane', 'It needs gasoline'], 1, 'gliders, which have no engine。'],
    ],
  },
  {
    id: 'voa4', lv: 3, title: '五千美元開始的化妝品公司',
    src: { title: 'Mary Kay: A Leader in the Beauty Product Industry', by: 'Nancy Steinbach、Anna Matteo', date: '2025-02-18', url: A + 'mary-kay-a-leader-in-the-beauty-product-industry/7972740.html' },
    text: `Mary Kay Cosmetics began in Dallas, Texas, in 1963 with an investment of $5,000. Its founder, Mary Kay, had raised three children while selling products in people's homes. At one of those sales visits, she tried a homemade skin cream, liked it, and later paid $500 for the rights to it.

Independent representatives bought products from the company and sold them at a higher price. Anyone who brought in a new representative also received part of that person's earnings, so experienced sellers were willing to train others.

Mary Kay told her staff to compete against their own records, not against each other. By 1965, sales had almost reached one million dollars.`,
    qs: [
      ['How did Mary Kay discover the skin cream?', ['She read about it in a magazine', 'She tried it at a customer’s home', 'She made it in a laboratory', 'Her children gave it to her'], 1, 'At one of those sales visits, she tried a homemade skin cream。'],
      ['Why were experienced sellers willing to train new people?', ['They were required to by law', 'They earned part of the new person’s earnings', 'They wanted to change jobs', 'They received a free house'], 1, 'received part of that person’s earnings：可以分到新人的部分收入。'],
      ['What did Mary Kay encourage her staff to do?', ['Lower their prices', 'Compete with one another', 'Try to beat their own records', 'Work only in offices'], 2, 'compete against their own records。'],
      ['How much did she pay for the rights to the cream?', ['$500', '$5,000', '$1,963', 'One million dollars'], 0, 'paid $500 for the rights。$5,000 是創業的投資。'],
    ],
  },
  {
    id: 'voa5', lv: 3, title: '寫中國故事的美國作家',
    src: { title: 'Pearl S. Buck: The First American Woman to Win a Nobel Prize in Literature', by: 'Jim Tedder、John Russell', date: '2025-02-25', url: A + 'pearl-s-buck-the-first-american-woman-to-win-a-nobel-prize-in-literature-/7980858.html' },
    text: `Pearl S. Buck was an American writer, but China was her home for nearly 40 years. Her parents were religious workers there. She went to college in the United States and then returned to China, where she lived for a time in a small, poor village in the north.

Life in that village gave her material for many books. The best known is The Good Earth, the story of a poor farmer who works hard with his wife until they can buy land. It was the top-selling book in the United States in 1931.

In 1938, Buck became the first American woman to win the Nobel Prize in Literature. She wrote more than one hundred books.`,
    qs: [
      ['Where did Buck get ideas for many of her books?', ['From her college in Virginia', 'From life in a Chinese village', 'From newspapers', 'From her own farm business'], 1, 'Life in that village gave her material for many books。'],
      ['What is The Good Earth about?', ['A religious worker', 'A student in America', 'A poor farmer and his wife', 'A Nobel Prize winner'], 2, 'the story of a poor farmer who works hard with his wife。'],
      ['When did Buck win the Nobel Prize?', ['1931', '1938', '1940', '1973'], 1, 'In 1938。1931 是書最暢銷的那一年。'],
      ["The word 'material' in paragraph 2 is closest in meaning to", ['cloth', 'money', 'ideas and stories', 'building tools'], 2, '這裡的 material 是寫作的題材，不是布料。'],
    ],
  },
  {
    id: 'voa6', lv: 4, title: '火星為什麼是紅色的',
    src: { title: 'New Discovery Could Explain What Gives Mars its Red Color', by: 'Bryan Lynn', date: '2025-03-02', url: A + 'new-discovery-could-explain-what-gives-mars-its-red-color/7990107.html' },
    text: `Why is Mars red? Earlier studies pointed to a mineral called hematite, but an international team now suggests a different answer: ferrihydrite, an iron mineral that forms where there is plenty of water.

The team combined data from several spacecraft and rovers with laboratory tests on man-made dust that is similar to the dust on Mars. The results suggest that ferrihydrite is spread widely across the planet. If so, Mars probably once had liquid water, and conditions there were very different from the cold, dry environment of today.

The researchers admit that more work is needed. Their theory can be confirmed only when samples collected by NASA's Perseverance rover are brought back to Earth.`,
    qs: [
      ['What does the presence of ferrihydrite suggest about Mars?', ['It was always dry', 'It once had liquid water', 'It is getting warmer', 'It has no iron'], 1, '這種礦物在水多的地方形成，所以火星以前可能有液態水。'],
      ['What did the team use in the laboratory?', ['Dust brought back from Mars', 'Man-made dust similar to that on Mars', 'Rocks from a volcano', 'Water from a spacecraft'], 1, 'man-made dust that is similar to the dust on Mars。真正的樣本還沒帶回來。'],
      ['What is needed to confirm the theory?', ['A new telescope', 'More money from NASA', 'Samples returned from Mars', 'A second rover'], 2, 'only when samples … are brought back to Earth。'],
      ['How does the new idea differ from earlier studies?', ['It names a different mineral', 'It says Mars is not red', 'It uses no spacecraft data', 'It denies there was water'], 0, '以前認為是 hematite，現在認為是 ferrihydrite。'],
    ],
  },
];

// 第 8 欄空著（沒有旅遊情境），第 9 欄是選自哪一篇
const words = {
  voa1: [
    ['geyser', 'n.', '間歇泉', 'The {geyser} shoots hot water into the air every ninety minutes.', '這座間歇泉每九十分鐘就會噴出熱水。', 4],
    ['volcano', 'n.', '火山', 'Hot rock came out of the {volcano} during the night.', '夜裡，炙熱的岩石從火山噴出來。', 3],
    ['canyon', 'n.', '峽谷', 'A river runs through the bottom of the deep {canyon}.', '一條河流過深谷的谷底。', 3],
    ['wildlife', 'n.', '野生動物', 'Please do not feed the {wildlife} in the park, especially the bears.', '請不要餵食公園裡的野生動物，尤其是熊。', 2],
    ['ancient', 'adj.', '古老的', 'The {ancient} temple was built more than two thousand years ago.', '這座古廟建於兩千多年前。', 2],
    ['steam', 'n.', '蒸氣', '{Steam} rises from the pot when the water boils.', '水滾的時候，蒸氣從鍋子冒出來。', 3],
  ],
  voa2: [
    ['rocket', 'n.', '火箭', 'The {rocket} carried three astronauts to the space station.', '火箭載著三名太空人前往太空站。', 2],
    ['scientist', 'n.', '科學家', 'The {scientist} tested her idea in the lab for ten years.', '這位科學家在實驗室花了十年測試她的想法。', 2],
    ['altitude', 'n.', '高度；海拔', 'The plane is now flying at an {altitude} of ten thousand meters.', '飛機目前飛行高度是一萬公尺。', 4],
    ['theory', 'n.', '理論', 'Her {theory} explains why the ice is melting so fast.', '她的理論說明了冰為什麼融化得這麼快。', 3],
    ['planet', 'n.', '行星', 'Earth is the third {planet} from the sun.', '地球是離太陽第三近的行星。', 2],
    ['ridicule', 'v.', '嘲笑', 'Newspapers {ridiculed} his plan, but later it proved to be right.', '報紙嘲笑他的計畫，但後來證明他是對的。', 5],
  ],
  voa3: [
    ['inventor', 'n.', '發明家', 'The {inventor} received a patent for his new machine.', '這位發明家的新機器拿到了專利。', 3],
    ['glider', 'n.', '滑翔機', 'A {glider} has no engine, so it needs wind to stay in the air.', '滑翔機沒有引擎，要靠風才能留在空中。', 5],
    ['wing', 'n.', '翅膀；機翼', 'The bird hurt its {wing} and could not fly.', '那隻鳥傷了翅膀，飛不起來。', 2],
    ['engine', 'n.', '引擎', 'The bus stopped because its {engine} was too hot.', '公車停下來，因為引擎過熱。', 2],
    ['gasoline', 'n.', '汽油', 'The car ran out of {gasoline} on the highway.', '車子在高速公路上沒油了。', 2],
    ['runway', 'n.', '跑道', 'Our plane waited on the {runway} for twenty minutes before takeoff.', '我們的飛機起飛前在跑道上等了二十分鐘。', 3],
  ],
  voa4: [
    ['childhood', 'n.', '童年', 'He spent his {childhood} on a small farm with his grandparents.', '他的童年是和祖父母在小農場度過的。', 2],
    ['widow', 'n.', '寡婦', 'The {widow} raised three children alone after her husband died.', '丈夫過世後，這名寡婦獨自養大三個孩子。', 4],
    ['ambition', 'n.', '抱負；志向', 'Her {ambition} is to open her own restaurant before she turns forty.', '她的志向是在四十歲前開一家自己的餐廳。', 3],
    ['generation', 'n.', '世代', 'This song is popular with the younger {generation}.', '這首歌很受年輕世代歡迎。', 3],
    ['poverty', 'n.', '貧窮', 'The family lived in {poverty} and often had nothing to eat.', '這家人生活貧困，常常沒有東西吃。', 3],
  ],
  voa5: [
    ['novel', 'n.', '小說', 'She is reading a {novel} about a farmer in China.', '她在讀一本關於中國農夫的小說。', 2],
    ['literature', 'n.', '文學', 'He won a prize in {literature} for his stories and poems.', '他以故事和詩作贏得文學獎。', 3],
    ['biography', 'n.', '傳記', 'I read a {biography} of the president to learn about his early life.', '我讀了總統的傳記，想了解他的早年生活。', 4],
    ['peasant', 'n.', '（舊時的）貧農', 'The {peasant} worked in the rice fields from morning to night.', '這名貧農從早到晚在稻田裡工作。', 5],
    ['famine', 'n.', '饑荒', 'During the {famine}, many people died because there was no food.', '饑荒期間，很多人因為沒有食物而死。', 5],
    ['orphan', 'n.', '孤兒', 'After both his parents died, the {orphan} lived with his aunt.', '父母都過世後，這名孤兒和阿姨同住。', 4],
  ],
  voa6: [
    ['mineral', 'n.', '礦物', 'Salt is a {mineral} that people take from the ground.', '鹽是人們從地下開採的礦物。', 3],
    ['iron', 'n.', '鐵', 'The old gate is made of {iron}, so it is very heavy.', '那扇舊大門是鐵做的，所以很重。', 2],
    ['rust', 'v.', '生鏽', 'If you leave the bike in the rain, it will {rust}.', '腳踏車放在雨中會生鏽。', 4],
    ['dust', 'n.', '灰塵', 'The shelf was covered with {dust} because nobody cleaned it.', '架子上都是灰塵，因為沒有人打掃。', 2],
    ['spacecraft', 'n.', '太空船', 'The {spacecraft} landed on Mars after a seven-month trip.', '太空船經過七個月的旅程，降落在火星。', 3],
    ['oxygen', 'n.', '氧氣', 'Humans need {oxygen} to breathe.', '人類需要氧氣才能呼吸。', 3],
  ],
};
export const VOA_WORDS = Object.entries(words).flatMap(([id, l]) => l.map((w) => [...w, 'n', undefined, id]));
