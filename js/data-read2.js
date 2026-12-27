// 閱讀第三批：自編短文，每篇 4 題（主旨、細節、推論、字義）。
// 選項順序在畫面上會打亂，解釋裡不要寫「A、B、C」。
export const READING2 = [
  {
    id: 's1', lv: 1, title: "尋貓啟事",
    text: `LOST CAT

Our cat, Momo, is missing. She is small and black, and she has one white foot. She is wearing a red collar with a bell. We last saw her on Sunday night near the park on Lake Street.

Momo is afraid of loud noises, so please do not run after her. If you see her, call Ben at 555-0142. You can call at any time, day or night. Thank you for your help!`,
    qs: [
      ["Why did Ben write this notice?", ["To invite people to a park", "To sell a cat", "To find a home for a cat", "To find his pet"], 3, "Our cat, Momo, is missing：貓不見了，貼啟事是為了把牠找回來。"],
      ["What does Momo look like?", ["She is big and red", "She is black with one white foot", "She is small and all black", "She is white with one black foot"], 1, "small and black, and she has one white foot：小隻、黑色、有一隻腳是白的，所以不是全黑。"],
      ["What should people do if they see Momo?", ["Phone Ben", "Give her some food", "Run after her", "Take her to the park"], 0, "If you see her, call Ben：看到牠就打電話給 Ben；文中還特別請大家不要追牠。"],
      ["The word 'afraid' in paragraph 2 is closest in meaning to", ["tired", "fond", "scared", "proud"], 2, "afraid of＝scared of，害怕。Momo 怕很大的聲音。"],
    ],
  },
  {
    id: 's2', lv: 1, title: "奶奶的明信片",
    text: `Dear Leo,

Hello from the beach! Grandpa and I got here on Tuesday. The weather is warm, but it is windy in the afternoon. Every morning, we walk by the sea and look for shells. I have a big bag of them for you!

Yesterday, Grandpa tried to surf. He fell into the water ten times, but he laughed every time. Today he is resting because his back hurts.

We will be home on Saturday.

Love,
Grandma`,
    qs: [
      ["What do Grandma and Grandpa do every morning?", ["Rest at the hotel", "Go surfing", "Walk by the sea", "Buy shells at a shop"], 2, "Every morning, we walk by the sea：每天早上在海邊散步，順便撿貝殼。"],
      ["What will Grandma probably give Leo?", ["A new bag", "Some shells", "A warm coat", "A surfboard"], 1, "I have a big bag of them for you：them 指前面的 shells，她撿了一大袋貝殼要給 Leo。"],
      ["How did Grandpa feel about falling into the water?", ["He was angry", "He was afraid", "He was angry with Grandma", "He thought it was funny"], 3, "he laughed every time：每次跌下水都在笑，表示他覺得好玩。"],
      ["Why is Grandpa resting today?", ["His back hurts", "He has a cold", "He lost his surfboard", "It is too windy"], 0, "he is resting because his back hurts：因為背痛所以休息。"],
    ],
  },
  {
    id: 's3', lv: 1, title: "冰箱上的紙條",
    text: `Hi Amy,

I have to work late tonight, so I can't cook dinner. There is some soup in the fridge. Please heat it for five minutes. The bread on the table is from this morning, and it is still soft.

Can you also feed the fish? Give them only a little food. Last time, you gave them too much!

I'll be home at about ten. Please leave the kitchen light on for me.

Thanks,
Kate`,
    qs: [
      ["Why did Kate write the note?", ["She wants Amy to buy soup", "She is sick today", "She wants Amy to come home at ten", "She will not be home for dinner"], 3, "I have to work late tonight, so I can't cook dinner：她要加班，晚餐時間不在家。"],
      ["What should Amy do with the soup?", ["Make it hot", "Put it in the fridge", "Give it to Kate", "Throw it away"], 0, "Please heat it for five minutes：heat 是加熱，也就是 make it hot。湯本來就在冰箱裡。"],
      ["What did Amy do last time?", ["She left the light on", "She came home at ten", "She gave the fish too much food", "She forgot to feed the fish"], 2, "Last time, you gave them too much：them 指魚，上次餵太多了。"],
      ["What does Kate want Amy to leave on?", ["The fridge", "A light", "The TV", "The oven"], 1, "Please leave the kitchen light on for me：幫她留一盞廚房的燈。"],
    ],
  },
  {
    id: 's4', lv: 1, title: "香蕉鬆餅",
    text: `EASY BANANA PANCAKES (for two people)

You need: two bananas, two eggs, and a little butter.

1. Put the bananas in a bowl and press them with a fork until they are soft.
2. Add the eggs and mix well.
3. Heat the butter in a pan.
4. Make small pancakes. Cook each side for about two minutes.

Do not make big pancakes. They break easily when you turn them. Eat them hot, with honey or fruit on top.`,
    qs: [
      ["What do you do first?", ["Mix the eggs", "Heat the butter", "Cut some fruit", "Press the bananas"], 3, "第一步是 Put the bananas in a bowl and press them with a fork：先把香蕉壓軟。"],
      ["What is NOT needed to make the pancakes?", ["Milk", "Butter", "Eggs", "Bananas"], 0, "材料只有香蕉、蛋和一點奶油，沒有提到牛奶。"],
      ["Why should you make small pancakes?", ["The pan is too small", "Big ones cook too fast", "Big ones break easily", "Small ones taste better"], 2, "Do not make big pancakes. They break easily when you turn them：大的翻面時容易破。"],
      ["How long do you cook one pancake in all?", ["About ten minutes", "About four minutes", "About one minute", "About two minutes"], 1, "Cook each side for about two minutes：每面約兩分鐘，兩面加起來約四分鐘。"],
    ],
  },
  {
    id: 's5', lv: 1, title: "坐錯公車",
    text: `Mr. Park was tired after work. He got on a bus, sat down, and fell asleep. When he woke up, he did not know the street outside. He was on the wrong bus!

"Where are we?" he asked the driver.

"This is the last stop," she said. "The next bus back is in thirty minutes."

Mr. Park got off and saw a small noodle shop. He ate a bowl of hot noodles there. It was the best meal of his week. Now he takes the "wrong" bus every Friday.`,
    qs: [
      ["What was Mr. Park's problem?", ["He missed the last bus", "He took the wrong bus", "He lost his bag", "He was late for work"], 1, "He was on the wrong bus：他坐錯公車了。"],
      ["What did he do while he was waiting?", ["He slept on the bus", "He talked to his boss", "He walked home", "He had a meal"], 3, "下一班要等三十分鐘，他去小麵店吃了一碗麵。"],
      ["Why does he take the \"wrong\" bus every Friday now?", ["To see the friendly bus driver again", "To get to work early", "To eat at the noodle shop", "To sleep longer"], 2, "It was the best meal of his week：那碗麵太好吃，所以他每週五特地再去。"],
      ["What does the driver say about the next bus?", ["It comes in half an hour", "It comes on Friday", "It is full", "It does not go back to the city"], 0, "The next bus back is in thirty minutes：三十分鐘就是半小時。"],
    ],
  },
  {
    id: 's6', lv: 1, title: "圖書館須知",
    text: `WELCOME TO GREEN HILL LIBRARY

- You can borrow five books at one time.
- You can keep the books for three weeks.
- Please do not eat in the library. Water is OK.
- Please turn off the sound on your phone.
- Children under eight must be with an adult.

Story time for children is every Saturday at 10 a.m. in the Blue Room. It is free, and you do not need a ticket. The library is closed on Mondays.`,
    qs: [
      ["How long can you keep a book?", ["Eight days", "One month", "Five days", "Three weeks"], 3, "You can keep the books for three weeks：可以借三週。"],
      ["What can people do in the library?", ["Drink water", "Visit on Monday", "Play music on a phone", "Eat lunch"], 0, "Water is OK：可以喝水。不能吃東西、手機要關聲音、週一休館。"],
      ["What is true about story time?", ["It is every day", "It costs nothing", "You need a ticket", "It is for adults only"], 1, "It is free：免費，而且不需要票。"],
      ["Who cannot come to the library alone?", ["A ten-year-old child", "A new teacher", "A six-year-old child", "A college student"], 2, "Children under eight must be with an adult：未滿八歲要有大人陪，六歲的孩子不能自己來。"],
    ],
  },
  {
    id: 's7', lv: 1, title: "約看電影",
    text: `Nina: Are you free tonight? I have two tickets for a movie.
Sam: Yes! What time?
Nina: It starts at 7:30. Let's meet at 7:00 in front of the theater.
Sam: I finish work at 6:45. I may be a little late. Is it a scary movie?
Nina: No, it's a funny one about a dog who drives a taxi.
Sam: Great. I'll buy the popcorn, then.
Nina: Good! Get a big one. I'm always hungry at the movies.`,
    qs: [
      ["What time does the movie start?", ["At 8:00", "At 7:30", "At 7:00", "At 6:45"], 1, "It starts at 7:30。7:00 是見面時間，6:45 是 Sam 下班時間。"],
      ["What kind of movie will they see?", ["A funny movie", "A movie about cooking", "A sad movie", "A scary movie"], 0, "it's a funny one about a dog who drives a taxi：是好笑的電影。"],
      ["Why does Sam offer to buy popcorn?", ["Nina does not like popcorn", "He is late for the movie", "He works at the theater", "Nina already has the tickets"], 3, "Nina 已經有兩張票，Sam 說 then（那麼）爆米花由他買，是回請的意思。"],
      ["Why may Sam be late?", ["He forgot the time", "He lives far away", "He has to work until 6:45", "He has to walk his dog"], 2, "I finish work at 6:45. I may be a little late：下班時間很接近見面時間。"],
    ],
  },
  {
    id: 's8', lv: 1, title: "長頸鹿的脖子",
    text: `The giraffe is the tallest animal on land. A tall male can be more than five meters high. With its long neck, it can eat leaves at the top of trees.

A giraffe's neck is very long, but it has only seven bones. That is the same number as in your neck! Each bone is just much bigger.

It is not easy for a giraffe to drink. It must open its front legs wide to reach the water. Luckily, it gets a lot of water from leaves.`,
    qs: [
      ["What is this text mainly about?", ["How to feed a giraffe", "Bones in the human body", "The best trees for animals", "A tall animal and its body"], 3, "全文介紹長頸鹿的身高、脖子和喝水方式。"],
      ["How many bones are in a giraffe's neck?", ["Five", "Seven", "Seventeen", "Seventy"], 1, "it has only seven bones：只有七塊，跟人一樣。"],
      ["Why is it hard for a giraffe to drink?", ["It does not like water", "It has a small mouth", "The water is far below its head", "Its legs are too short"], 2, "牠要把前腳張得很開才碰得到水，表示頭離水面很遠。"],
      ["Where does a giraffe get much of its water?", ["From leaves", "From other animals", "From its bones", "From rain on its neck"], 0, "it gets a lot of water from leaves：從葉子得到很多水分。"],
    ],
  },
  {
    id: 's9', lv: 1, title: "搬家大拍賣",
    text: `MOVING SALE!

We are moving to a small apartment, so we have to sell many things.

Saturday, May 9, 8 a.m. to 2 p.m.
27 Rose Street (the house with the yellow door)

- Sofa: $40
- Desk and chair: $25
- Kids' bicycle: $15
- Books: $1 each
- Plants: free, but please bring your own bag

Cash only, please. If it rains, the sale will be on Sunday at the same time.`,
    qs: [
      ["Why are these people selling their things?", ["Their house is old", "They want a new sofa", "They need money for a trip", "Their new home is small"], 3, "We are moving to a small apartment：要搬到小公寓，放不下。"],
      ["How much do three books cost?", ["$3", "$1", "$15", "$25"], 0, "Books: $1 each：一本一美元，三本三美元。"],
      ["What should people bring if they want plants?", ["A box of soil", "A bag", "A book", "Five dollars"], 1, "please bring your own bag：植物免費，但請自備袋子。"],
      ["What will happen if it rains on Saturday?", ["The sale will start at 2 p.m.", "The sale will be inside", "The sale will be on Sunday", "Everything will be free"], 2, "If it rains, the sale will be on Sunday at the same time：下雨就改到星期日。"],
    ],
  },
  {
    id: 's10', lv: 1, title: "六十二歲學游泳",
    text: `Today was my first swimming class. I am sixty-two years old, and I was the oldest person in the pool. The youngest was nine!

At first, I was afraid to put my face in the water. My teacher, Rosa, was very kind. She said, "Go slowly. The water will wait for you."

After twenty minutes, I could float on my back. I looked at the ceiling and smiled. My next class is on Thursday. I can't wait!`,
    qs: [
      ["What kind of writing is this?", ["A swimming rule", "A letter from a teacher", "A news report", "A diary page"], 3, "用 I 記錄「今天」發生的事和心情，是日記。"],
      ["What was hard for the writer at first?", ["Getting up early", "Finding the pool", "Putting his or her face in the water", "Talking to the nine-year-old child"], 2, "At first, I was afraid to put my face in the water：一開始不敢把臉放進水裡。"],
      ["What could the writer do after twenty minutes?", ["Stay under the water", "Lie on top of the water", "Teach a child", "Swim very fast"], 1, "I could float on my back：可以仰躺漂浮在水面上。"],
      ["How does the writer feel about the next class?", ["Excited", "Bored", "Sorry", "Worried"], 0, "I can't wait 是「等不及了」，表示很期待，不是「不能等」。"],
    ],
  },
  {
    id: 's11', lv: 2, title: "每天只買一個麵包的客人",
    text: `Every morning at seven, an old man came to Mina's bakery and bought one plain roll. He never bought anything else, and he never said more than "Good morning."

One day, Mina gave him a chocolate cake. "It's free," she said. "You are my best customer."

The man looked surprised. "Thank you," he said, "but I can't eat bread or cake. My doctor won't let me."

"Then who eats the rolls?" asked Mina.

He smiled and pointed at the window. Outside, about twenty small birds were waiting on the fence. "They are your best customers," he said. "I only carry the bag."`,
    qs: [
      ["What is the surprise in the story?", ["The man does not eat the rolls", "The man owns the bakery", "The man cannot pay for the cake", "The man is a doctor"], 0, "老先生說自己不能吃麵包，麵包其實是買給窗外的小鳥吃的。"],
      ["Why did Mina give the man a cake?", ["It was his birthday", "He asked her for one", "He came to her shop every day", "She had made too many cakes that day"], 2, "You are my best customer：他每天都來，所以 Mina 想謝謝這位老顧客。"],
      ["Who are \"They\" in the last paragraph?", ["The doctors", "The birds", "The bakers", "The neighbors"], 1, "他指著窗外，籬笆上有二十隻左右的小鳥，They 就是那些鳥。"],
      ["The word 'plain' in paragraph 1 is closest in meaning to", ["expensive", "fresh", "sweet", "simple"], 3, "plain roll 是沒有加料的原味小麵包，plain＝simple。"],
    ],
  },
  {
    id: 's12', lv: 2, title: "蜂蜜為什麼放不壞",
    text: `Most food goes bad after some time, but honey can stay good for many years if you keep it in a closed jar. Why?

First, honey has very little water in it. The tiny living things that make food go bad need water, so they cannot grow there. Second, honey is acidic, and most of them do not like that either.

However, you must keep the jar closed. Honey takes in water from the air, and then it can spoil. Also, old honey may become thick and white. Don't throw it away! Put the jar in warm water, and the honey will become clear again.

One warning: never give honey to babies under one year old. It can make them very sick.`,
    qs: [
      ["What is the text mainly about?", ["Why honey lasts so long", "How bees make honey", "Why babies like honey", "Where to buy good honey"], 0, "第一段就問：為什麼蜂蜜可以放很多年？後面都在說明原因。"],
      ["Why can't the tiny living things grow in honey?", ["There is no sugar", "There is not enough water", "It is too dark", "It is too cold"], 1, "honey has very little water in it：水分太少，微生物長不起來。"],
      ["What should you do if honey becomes thick and white?", ["Add cold water to it", "Leave the jar open", "Throw it away", "Warm it gently"], 3, "Put the jar in warm water：把整罐泡在溫水裡，就會變回透明。不是把水加進蜂蜜。"],
      ["The word 'spoil' in paragraph 3 is closest in meaning to", ["get hot", "turn sweet", "go bad", "dry out"], 2, "spoil＝go bad，壞掉。吸了空氣中的水分後就可能壞掉。"],
    ],
  },
  {
    id: 's13', lv: 2, title: "泡麵是怎麼來的",
    text: `After World War II, many people in Japan did not have enough food. Momofuku Ando wanted to make noodles that were cheap, tasty, and quick to cook. He worked alone in a small building behind his house for about a year.

The hard part was drying the noodles. One day, he watched his wife frying food in hot oil. He saw that the oil pushed the water out of the food. He tried the same thing with noodles, and it worked!

In 1958, he began to sell the first instant noodles. In 1971, his company put noodles in a cup, so people did not even need a bowl. Today, people around the world eat more than 100 billion servings of instant noodles every year.`,
    qs: [
      ["What did Ando want to make?", ["A new restaurant for families", "A better kind of cooking oil", "Food that was fast and not expensive", "Noodles that only rich people could buy"], 2, "cheap, tasty, and quick to cook：便宜、好吃、煮得快。"],
      ["How did Ando get the idea for drying noodles?", ["He read about it in a book", "A customer told him about it", "He visited a factory", "He watched his wife cook"], 3, "he watched his wife frying food in hot oil：看太太油炸食物得到靈感。"],
      ["What was new in 1971?", ["The noodles came in a cup", "The company opened in Japan", "The noodles became free", "The noodles were fried"], 0, "In 1971, his company put noodles in a cup：推出杯麵。"],
      ["What does the text suggest about hot oil?", ["It makes noodles longer", "It takes water out of food", "It was hard to find in Japan", "It is cheaper than water"], 1, "the oil pushed the water out of the food：熱油會把食物裡的水分逼出來，所以能讓麵條變乾。"],
    ],
  },
  {
    id: 's14', lv: 2, title: "貓咪咖啡店評論",
    text: `Whisker House Café
4 out of 5 stars, by Dana W.

I visited this cat café on a rainy Tuesday, and it was very quiet. There were eight cats and only three customers. A fat orange cat slept on my bag for an hour, so I couldn't leave. I didn't mind!

The staff are kind, and they really care about the cats. You must wash your hands first, and you can't pick the cats up. I think these are good rules.

The coffee is just OK, and a small cup costs $7. But the price includes one hour with the cats, so it's fair. I took away one star because there are only two tables near the window. Go on a weekday if you can. My friend went on Sunday and waited forty minutes.`,
    qs: [
      ["Why couldn't Dana leave?", ["It was raining too hard", "A cat was sleeping on her bag", "She was waiting for a friend to arrive", "The door was locked"], 1, "A fat orange cat slept on my bag for an hour, so I couldn't leave：貓睡在她的包包上。"],
      ["What does Dana think about the rules?", ["They are too strict", "There should be more of them", "They are hard to understand", "She agrees with them"], 3, "I think these are good rules：她覺得規定很好。"],
      ["Why did Dana NOT give five stars?", ["There are few seats by the window", "She had to wait forty minutes for a table", "The staff were not friendly", "The cats were not clean"], 0, "I took away one star because there are only two tables near the window：靠窗的座位太少。"],
      ["What does Dana suggest?", ["Going there with a friend", "Coming early on Sunday", "Visiting between Monday and Friday", "Bringing your own coffee"], 2, "Go on a weekday if you can：平日去比較好，星期日要等很久。"],
    ],
  },
  {
    id: 's15', lv: 2, title: "登山步道公告",
    text: `EAGLE ROCK TRAIL: PLEASE READ BEFORE YOU START

Length: 6 km (about three hours, up and back)
Level: Medium. The last part is steep.

- Bring at least one liter of water. There is no water on the trail.
- Start before 2 p.m. It gets dark quickly in the forest.
- Stay on the path. The plants here grow very slowly.
- Dogs are welcome, but they must be on a leash.
- Take your trash home. There are no trash cans.

The wooden bridge at Pine Creek is closed for repairs until May 30. Please follow the yellow signs. The other way is 800 meters longer.

In an emergency, call the park office at 555-0177. Phones may not work near the top.`,
    qs: [
      ["Who is this notice for?", ["People who sell plants", "People who want to hike", "Drivers looking for a road", "Workers who fix bridges"], 1, "Please read before you start，內容都是走步道要注意的事，寫給健行的人看。"],
      ["Why should people start before 2 p.m.?", ["The trail is very hot in the evening", "The bridge closes in the afternoon", "They need time to finish before dark", "The park office closes at 2 p.m."], 2, "來回約三小時，而且 It gets dark quickly in the forest：太晚出發會走到天黑。"],
      ["What should hikers do at Pine Creek before May 30?", ["Call the park office", "Walk slowly on the bridge", "Turn around and go home", "Take a longer way"], 3, "橋維修中，要跟著黃色標示走另一條路，會多 800 公尺。"],
      ["The word 'steep' in the notice describes a path that", ["goes up sharply", "has a lot of water", "is easy to walk on", "is very wide"], 0, "steep＝陡的，坡度很大。"],
    ],
  },
  {
    id: 's16', lv: 2, title: "借來的雨傘",
    text: `Owen: Hi, this is Owen from the third floor. Did you leave a green umbrella by the elevator?
Hana: Yes! I've been looking for it since Monday.
Owen: I'm so sorry. I used it this morning because it was raining hard. I thought it belonged to the building.
Hana: Ha! That's OK. Where is it now?
Owen: That's the problem. I left it on the train.
Hana: Oh no.
Owen: I called the station, and they have it. I'll pick it up after work and bring it to you tonight. And I'd like to buy you a coffee.
Hana: Make it a hot chocolate, and we're friends.`,
    qs: [
      ["Why does Owen send Hana a message?", ["To complain about a problem with the elevator", "To ask her for an umbrella", "To invite her to a party", "To tell her what happened to her umbrella"], 3, "Owen 先確認傘是她的，再說明自己拿去用、掉在火車上，已經找到了。"],
      ["Why did Owen use the umbrella?", ["He thought anyone could use it", "He bought the same one", "He wanted to play a joke on Hana", "Hana said he could"], 0, "I thought it belonged to the building：他以為是大樓的公用傘。"],
      ["Where is the umbrella now?", ["By the elevator", "At Owen's office", "At the station", "In Hana's apartment"], 2, "I called the station, and they have it：傘在車站。"],
      ["What does Hana mean when she says, \"Make it a hot chocolate\"?", ["She has a cold", "She wants a different drink", "She is still angry", "She will make a drink for Owen"], 1, "Owen 說要請喝咖啡，她說「改成熱巧克力吧」，表示接受，但想換一種飲料。"],
    ],
  },
  {
    id: 's17', lv: 2, title: "洗衣機使用說明",
    text: `HOW TO USE THE WASHING MACHINES (Basement, Room B1)

1. Put your clothes in. Do not fill the machine more than three-quarters full.
2. Add soap to the box on the left. Do not use too much. The machine will stop if there are too many bubbles.
3. Choose hot, warm, or cold water. If you are not sure, choose cold.
4. Pay with your resident card. One wash is $2. The machine does not take coins.
5. Press START. A wash takes 35 minutes.

Please come back on time. If your clothes are still in the machine after 15 minutes, another resident may take them out and put them in the blue basket.

Is a machine broken? Write its number on the list by the door.`,
    qs: [
      ["Where would you most likely see these instructions?", ["In an apartment building", "In a school classroom", "In a clothing store", "On a box of soap"], 0, "resident（住戶）、resident card、Basement：是公寓大樓地下室的洗衣間。"],
      ["What may happen if you use too much soap?", ["The wash will take 15 minutes", "The machine will stop", "The clothes will change color", "You will pay more"], 1, "The machine will stop if there are too many bubbles：泡泡太多機器會停。"],
      ["How do people pay?", ["With coins", "At the front desk", "By phone", "With a card"], 3, "Pay with your resident card … does not take coins：用住戶卡，不收硬幣。"],
      ["What can other residents do if you are 20 minutes late?", ["Use your card", "Write your name on the list by the door", "Move your clothes to a basket", "Throw your clothes away"], 2, "超過 15 分鐘，別的住戶可以把衣服拿出來放進藍色籃子。"],
    ],
  },
  {
    id: 's18', lv: 2, title: "便利貼的意外",
    text: `In 1968, a scientist named Spencer Silver was trying to make a very strong glue. He made a very weak one instead. It could hold paper, but you could pull the paper off easily, and the glue still worked. It was interesting, but no one knew how to use it.

A few years later, Art Fry, who worked at the same company, had a small problem. He sang in a group, and the paper bookmarks kept falling out of his song book. Then he remembered Silver's glue. It was perfect! The bookmark stayed in place, and it did not hurt the page.

The company began selling the small yellow notes across the United States in 1980. Now you can find them in almost every office.`,
    qs: [
      ["What is the best title for this text?", ["How to Make Strong Glue", "A Weak Glue Finds a Use", "The Life of a Singer", "Why Offices Need Paper"], 1, "全文講一種失敗的弱膠水後來怎麼變成便利貼。"],
      ["What was special about Silver's glue?", ["It was the strongest in the world", "It worked only on yellow paper", "Paper could be removed easily", "It dried very slowly"], 2, "you could pull the paper off easily, and the glue still worked：容易撕下來，還能再黏。"],
      ["What problem did Fry have?", ["He often forgot the words of his songs", "He could not find his song book", "His glue was too strong", "His bookmarks did not stay in his book"], 3, "the paper bookmarks kept falling out of his song book：書籤一直掉出來。"],
      ["What can we learn about the notes?", ["They were sold many years after the glue was made", "They were first used in schools", "They were made by two companies in different countries", "They were not popular in offices"], 0, "膠水是 1968 年做出來的，1980 年才在全美開賣，隔了十幾年。"],
    ],
  },
  {
    id: 's19', lv: 2, title: "民宿主人的訊息",
    text: `Hi Carlos! Welcome to Maple Cottage. Here is what you need to know for tomorrow.

Check-in is any time after 3 p.m. I won't be there, but the key is in a small box next to the front door. The code is 4826. Please push the door hard. It is old, just like the house!

The heater is in the living room. It takes about 20 minutes to warm up. There are eggs and bread for your breakfast in the kitchen.

You may hear a noise on the roof at night. Don't worry. It's only our squirrel.

There is no supermarket nearby, so please shop in town before you come. The last store closes at 6 p.m.

Enjoy your stay!
Ingrid`,
    qs: [
      ["Who is Ingrid?", ["The owner of the house", "A worker at a supermarket", "Carlos's roommate", "A guest at the house"], 0, "她歡迎 Carlos 入住，說明鑰匙、暖氣和早餐，是民宿主人。"],
      ["How will Carlos get into the house?", ["By calling Ingrid at the door", "Through the back door", "With a card from the town office", "By using a key from a box"], 3, "the key is in a small box next to the front door：用密碼開小盒子拿鑰匙。"],
      ["What makes the noise at night?", ["The old door", "The heater", "An animal", "The wind"], 2, "It's only our squirrel：是松鼠。"],
      ["What should Carlos do before he arrives?", ["Turn on the heater", "Buy what he needs in town", "Send Ingrid a code", "Eat breakfast"], 1, "There is no supermarket nearby, so please shop in town before you come：附近沒有超市，要先在鎮上買好。"],
    ],
  },
  {
    id: 's20', lv: 2, title: "夜市小吃導覽",
    text: `NIGHT MARKET FOOD WALK

Are you hungry? Join our three-hour walk and taste ten kinds of local food with a friendly guide!

When: Every Wednesday to Sunday, 6 p.m.
Where: Meet at Exit 2 of Riverside Station
Price: $45 (children under ten: $20)

The price includes all the food and one cold drink. Groups are never bigger than eight people, so you can ask many questions.

Can't eat meat? No problem! Tell us when you book. We are sorry, but this tour is not good for people who cannot eat nuts. Many stands use them.

Tip: Don't eat a big lunch! Wear comfortable shoes, and bring a light raincoat. We walk in the rain, too.

Book online at least one day before.`,
    qs: [
      ["What is being advertised?", ["A job at a market", "A new restaurant", "A cooking class", "A tour with food"], 3, "Join our three-hour walk and taste ten kinds of local food：是美食導覽。"],
      ["When can people NOT join the walk?", ["On Friday", "On Tuesday", "On Wednesday", "On Sunday"], 1, "Every Wednesday to Sunday：星期三到星期日才有，星期二沒有。"],
      ["Who should not take this tour?", ["Someone who gets sick from nuts", "Someone who has a child", "Someone who does not eat meat", "Someone who is traveling without friends"], 0, "this tour is not good for people who cannot eat nuts：很多攤位會用堅果。不吃肉的人只要預訂時先說就可以。"],
      ["What does the ad suggest about rainy days?", ["The tour starts later", "The guide gives out raincoats", "The tour still takes place", "The tour is cheaper"], 2, "We walk in the rain, too：下雨照樣走，所以請自己帶輕便雨衣。"],
    ],
  },
  {
    id: 's21', lv: 2, title: "睡前一小時",
    text: `Do you lie in bed for a long time before you fall asleep? Try changing the last hour of your day.

First, put your phone in another room. Its bright light can keep you awake, and one short video often becomes twenty. If you use your phone as an alarm, buy a cheap clock.

Next, keep your bedroom cool and dark. Your body gets a little cooler when it is ready to sleep, so a hot room makes it harder.

Be careful with coffee, too. A cup at four in the afternoon may still be working at ten at night.

Finally, don't stay in bed if you can't sleep. Get up, read something boring, and go back when you feel sleepy.`,
    qs: [
      ["What is the purpose of this text?", ["To tell people to drink less water", "To sell a new clock", "To help people sleep better", "To explain why phones are useful"], 2, "第一句就問是不是很久才睡著，接著給各種睡前建議。"],
      ["Why does the writer suggest buying a clock?", ["Because a clock is not as loud as a phone", "Because phones are too expensive", "So that you can wake up earlier", "So that your phone can stay in another room"], 3, "拿手機當鬧鐘的人，買個便宜的鐘，就能把手機放到別的房間。"],
      ["What does the text say about a hot room?", ["It makes falling asleep difficult", "It helps your body rest", "It keeps your phone warm", "It is good in winter"], 0, "a hot room makes it harder：it 指入睡，房間太熱會更難睡著。"],
      ["What should you do if you cannot sleep?", ["Keep your eyes closed until morning", "Leave the bed for a while", "Drink some coffee", "Watch a short video"], 1, "don't stay in bed if you can't sleep. Get up：先離開床，想睡了再回去。"],
    ],
  },
  {
    id: 's22', lv: 2, title: "邊跑步邊撿垃圾",
    text: `Some runners carry water. Others carry a trash bag. They are "plogging."

The idea started in Sweden around 2016. The word mixes the Swedish words for "pick up" and "jog." People run, stop to pick up trash, and run again. It is good for the street, and it is good exercise, because you bend down again and again.

Our town will have its first plogging day on Sunday, April 18. Meet at City Hall at 8 a.m. We will give you gloves and bags. You don't have to be fast. In fact, slow runners usually find more trash!

There will be a prize for the strangest thing you find. Last year, in the next town, the winner found a wedding shoe.`,
    qs: [
      ["What do people do when they go plogging?", ["Run and collect trash", "Run and sell bags", "Swim and clean the beach", "Walk and take photos"], 0, "People run, stop to pick up trash, and run again：邊跑邊撿垃圾。"],
      ["Why is plogging good exercise?", ["The bags are heavy", "People bend down many times", "It takes the whole day to finish", "People run very fast"], 1, "because you bend down again and again：要一直彎腰。"],
      ["What will people receive at City Hall?", ["A ticket for the race", "Water and food", "Gloves and bags", "Running shoes"], 2, "We will give you gloves and bags：會發手套和袋子。"],
      ["What does the writer suggest about slow runners?", ["They need more practice", "They will not get a prize", "They should start earlier", "They can do well at this event"], 3, "slow runners usually find more trash：跑得慢的反而撿得多，所以慢也沒關係。"],
    ],
  },
  {
    id: 's23', lv: 2, title: "改約看牙醫",
    text: `Bright Smile Dental: Hello, Mr. Tran. This is a reminder of your visit on Thursday, June 5, at 10:30 a.m. Please reply YES to confirm.
Mr. Tran: Sorry, I have a meeting then. Can I come on Friday instead?
Bright Smile Dental: Dr. Lopez is not here on Fridays. She is free on Thursday at 4:15 p.m. or on Monday at 9 a.m.
Mr. Tran: Thursday afternoon is fine. By the way, one of my teeth hurts when I drink something cold.
Bright Smile Dental: Thank you for telling us. We will plan 45 minutes for you, not 30. Please don't eat on that side for now.
Mr. Tran: OK. See you then.`,
    qs: [
      ["Why does Mr. Tran want to change the time?", ["His tooth stopped hurting", "He wants to see a different doctor", "He has to be at a meeting", "He does not like mornings"], 2, "I have a meeting then：那個時間要開會。"],
      ["When will Mr. Tran see the dentist?", ["On Thursday at 4:15 p.m.", "On Friday at 10:30 a.m.", "On Thursday at 10:30 a.m.", "On Monday at 9 a.m."], 0, "他選 Thursday afternoon，也就是星期四下午 4:15。"],
      ["Why will the visit be longer than planned?", ["The office is very busy on Thursday afternoon", "Dr. Lopez will be late", "Mr. Tran asked for more time", "Mr. Tran has a problem with a tooth"], 3, "他說喝冰的牙齒會痛，診所因此把時間從 30 分鐘改成 45 分鐘。"],
      ["What should Mr. Tran do before the visit?", ["Reply NO to the first message", "Eat on the other side of his mouth", "Drink more cold water", "Call Dr. Lopez at home"], 1, "Please don't eat on that side for now：先不要用痛的那一邊吃東西，也就是用另一邊。"],
    ],
  },
  {
    id: 's24', lv: 2, title: "一隻手套",
    text: `In December, I lost one red glove on my way to work. My grandmother made those gloves, so I was very sad.

The next morning, I saw it. Someone had put it on top of a fence, like a hand waving at me. I was so happy that I waved back.

After that, I began to do the same thing. When I find a glove, a hat, or a child's toy on the ground, I put it in a high place where people can see it.

Last week, I found a small blue sock on the street and hung it on a tree. This morning, the sock was gone. In its place was a piece of paper. It said, "Thank you. My baby's foot is warm again."`,
    qs: [
      ["Why was the glove important to the writer?", ["It was very expensive", "It was a gift from a child", "A family member made it", "It was new"], 2, "My grandmother made those gloves：是奶奶親手做的。"],
      ["How did the writer get the glove back?", ["It was in the office", "It was on a fence", "A neighbor brought it to the door", "It was on a tree"], 1, "Someone had put it on top of a fence：有人放在籬笆上。掛在樹上的是後來那隻襪子。"],
      ["What does the writer do now?", ["Puts lost things where people can see them", "Makes gloves for babies", "Leaves notes for the neighbors", "Takes everything he or she finds to the police"], 0, "I put it in a high place where people can see it：把撿到的東西放在顯眼的高處。"],
      ["What probably happened to the blue sock?", ["A bird took it", "The wind carried it away", "The writer took it home", "The baby's parent found it"], 3, "紙條寫著「我寶寶的腳又暖和了」，表示寶寶的家人找到了。"],
    ],
  },
  {
    id: 's25', lv: 2, title: "章魚的身體",
    text: `An octopus looks like an animal from another planet. It has eight arms, three hearts, and blue blood.

It also has no bones. The only hard part of its body is its beak, a mouth that looks like a bird's. Because of this, even a big octopus can pass through a very small hole.

An octopus is smart. It can open a jar to get food, and it can change its color in less than a second to hide. Most of its nerve cells are not in its head but in its arms, so each arm can feel, taste, and move almost by itself.

Sadly, an octopus's life is short. Many kinds live for only one or two years.`,
    qs: [
      ["What is the text mainly about?", ["Why the sea is blue", "How animals find food", "How to catch an octopus", "What makes the octopus unusual"], 3, "全文介紹章魚特別的地方：三顆心、藍色的血、沒有骨頭等。"],
      ["Why can a big octopus go through a small hole?", ["Its arms are very strong", "It can change its color", "It has no bones", "Its head is small"], 2, "Because of this 指前面的 no bones、只有嘴是硬的，所以能擠過小洞。"],
      ["What can an octopus's arms do?", ["Taste things", "Grow bones", "Make blood", "See colors"], 0, "each arm can feel, taste, and move：腕足可以感覺、嚐味道、自己動。"],
      ["The word 'hide' in paragraph 3 is closest in meaning to", ["move fast", "not be seen", "look for food", "make friends"], 1, "hide＝躲起來，不讓別人看到。改變顏色是為了不被發現。"],
    ],
  },
  {
    id: 's26', lv: 2, title: "健身房來信",
    text: `Subject: We miss you, Kevin!

Hi Kevin,

You joined Peak Gym on January 2, and you came every day for a week. That was great! But our computer tells us that you haven't been here since January 9.

It happens to many people. So here is an idea: come just once this week, for only 15 minutes. Small steps are easier to keep.

If you visit before March 31, you will get a free lesson with one of our trainers. She can help you make a plan that fits your life.

You can also pause your membership for up to three months at no cost. Just reply to this email.

We hope to see you soon.

Tess Morgan
Peak Gym`,
    qs: [
      ["Why did Tess write to Kevin?", ["He wants to work at the gym", "He has stopped going to the gym", "He left something at the gym", "He did not pay for January"], 1, "you haven't been here since January 9：他從一月九日後就沒去了。"],
      ["How many days did Kevin probably go to the gym?", ["About fifteen", "About two", "About thirty", "About seven"], 3, "you came every day for a week：連續去了一個星期，約七天。"],
      ["What will Kevin get if he visits before March 31?", ["A lesson for free", "A new gym bag", "Three months for free", "His money back"], 0, "you will get a free lesson with one of our trainers：免費教練課一堂。"],
      ["What does Tess mean by \"Small steps are easier to keep\"?", ["Kevin should buy smaller shoes", "Kevin should walk to the gym and not drive there", "Short visits are a good way to start again", "The gym's stairs are safe"], 2, "前一句請他先去 15 分鐘就好；small steps 是「小小的目標」，比較容易持續。"],
    ],
  },
  {
    id: 's27', lv: 2, title: "社區菜園規則",
    text: `SUNNY LANE COMMUNITY GARDEN

Would you like to grow your own tomatoes? We have 24 small gardens for people who live in our area. One garden costs $30 a year. Water and tools are free.

Please remember:
- Visit your garden at least once a week. If no one takes care of it for a month, we will give it to the next person on the list.
- Do not use chemicals to kill insects. Many families eat what they grow.
- Close the gate. The rabbits are cute, but they love our carrots!

Extra vegetables? Put them on the table by the gate. Anyone can take them.

All the gardens are taken now, but you can add your name to the waiting list. Ask for Mr. Osei on Saturday mornings.`,
    qs: [
      ["What does the $30 pay for?", ["A cooking class", "A basket of vegetables", "The use of a garden for one year", "A set of garden tools"], 2, "One garden costs $30 a year：一年的菜園使用費。水和工具免費。"],
      ["Why should people close the gate?", ["To keep the garden warm", "To stop people from taking vegetables", "To keep children safe", "To keep animals out"], 3, "The rabbits … love our carrots：免得兔子跑進來吃紅蘿蔔。"],
      ["What happens to a garden that no one visits for a month?", ["Another person gets it", "It costs more", "It becomes a table area", "Mr. Osei grows carrots there"], 0, "we will give it to the next person on the list：會讓給候補名單的下一位。"],
      ["What is true if you want a garden today?", ["You can start this Saturday", "You will have to wait", "You must bring some vegetables", "You need to buy tools first"], 1, "All the gardens are taken now：目前都有人租，只能登記候補。"],
    ],
  },
  {
    id: 's28', lv: 2, title: "披薩送錯了",
    text: `Tony's Pizza Chat

Jill: Hi. I ordered a large mushroom pizza, but I got one with fish on it.
Tony's: I'm very sorry, Jill. May I have your order number?
Jill: It's 318.
Tony's: Thank you. I see the problem. Your driver had two orders on the same street, and he mixed them up. We'll send you a new pizza now. It should arrive in 25 minutes.
Jill: Thanks. Do I have to give back the fish one?
Tony's: No, please keep it. And your next drink is on us.
Jill: That's kind. My cat is already looking at the box, so I think someone here is happy about the mistake!`,
    qs: [
      ["What is Jill's problem?", ["Her pizza was cold", "Her pizza never came", "She got the wrong pizza", "She paid too much"], 2, "她點的是蘑菇披薩，送來的卻有魚。"],
      ["Why did the mistake happen?", ["The cook had no mushrooms", "Jill gave the wrong order number", "Jill's street was closed", "The driver confused two orders"], 3, "he mixed them up：外送員把同一條街的兩份訂單搞混了。"],
      ["What does \"your next drink is on us\" mean?", ["Jill will not have to pay for a drink", "Jill should visit the shop", "A drink is inside the box", "The driver will drink with Jill"], 0, "on us＝由我們請客。下次的飲料免費。"],
      ["Who does Jill think is happy?", ["Her neighbor", "Her cat", "The driver", "The cook"], 1, "My cat is already looking at the box：貓盯著有魚的披薩，所以「有人」指的是貓。"],
    ],
  },
  {
    id: 's29', lv: 2, title: "四十歲學吉他",
    text: `I started to learn the guitar on my fortieth birthday. My son is eleven, and he started on the same day. He is much better than I am now.

For the first month, my fingers hurt all the time. I could play only one song, and it was a song for children. My wife began to take long walks in the evening.

But I made a rule: ten minutes a day, no more and no less. Ten minutes is so short that I can't say, "I'm too busy."

Now, a year later, I can play fifteen songs. Last night, my son and I played together after dinner. My wife didn't go for a walk. She sat down and sang.`,
    qs: [
      ["What is the main idea of the story?", ["The guitar is easy to learn", "A little practice every day brings results", "Walking is better than playing music", "Children should not learn music with parents"], 1, "每天十分鐘，一年後會彈十五首歌：少量但每天練習就有成果。"],
      ["Why did the wife probably take long walks at first?", ["She was learning a different song", "She had to walk the dog", "The playing did not sound good", "She wanted to lose weight"], 2, "作者那時只會一首兒歌，暗示太太受不了，才出門散步；彈得好以後她就留下來唱歌。"],
      ["Why did the writer choose ten minutes?", ["It is hard to find an excuse not to do it", "His teacher was very busy", "His son told him to", "The songs in his book were all ten minutes long"], 0, "Ten minutes is so short that I can't say, \"I'm too busy.\"：短到沒有藉口。"],
      ["What do we know about the son?", ["He is ten years old", "He stopped after a month", "He does not like playing with his father", "He plays better than his father"], 3, "He is much better than I am now：兒子彈得比爸爸好很多。"],
    ],
  },
  {
    id: 's30', lv: 2, title: "觀光火車時刻表",
    text: `SILVER VALLEY SCENIC TRAIN (April to October)

Train 1: leaves Oakford 9:00, arrives Silver Lake 10:40
Train 2: leaves Oakford 11:30, arrives Silver Lake 13:10
Train 3: leaves Oakford 14:00, arrives Silver Lake 15:40 (weekends only)
Last train back to Oakford: 17:15 every day

Round-trip ticket: $28
Window seat: $5 more

For the best view, sit on the right side when you go to Silver Lake and on the left side when you come back. The train slows down at the Red Bridge so that everyone can take photos.

Train 1 has a dining car. On other trains, you can buy only drinks and snacks. Bicycles are not allowed on weekends.`,
    qs: [
      ["How long does the trip to Silver Lake take?", ["One hour and forty minutes", "Two hours and thirty minutes", "Three hours", "One hour"], 0, "9:00 出發、10:40 抵達，都是一小時四十分鐘。"],
      ["Which train does NOT run on Wednesday?", ["Train 2", "Train 3", "The last train back", "Train 1"], 1, "Train 3 後面註明 weekends only：只有週末開。"],
      ["How much is a round trip with a window seat?", ["$56", "$28", "$23", "$33"], 3, "來回票 28 美元，靠窗加 5 美元，共 33 美元。"],
      ["What should a passenger do to have a full meal on the train?", ["Travel on a weekend", "Sit on the right side", "Take the 9:00 train", "Pay $5 more"], 2, "Train 1 has a dining car：只有九點的第一班有餐車。"],
    ],
  },
  {
    id: 's31', lv: 3, title: "飛機餐為什麼不好吃",
    text: `If your meal on a plane tastes dull, don't blame only the cook. The problem may be you, or at least your nose and tongue.

The air inside a plane is extremely dry, and the air pressure is lower than on the ground. Dry air makes it harder for your nose to do its job, and smell is a large part of what we call taste. In one German study, people in a room that copied the conditions of a flight found food much less salty and less sweet than usual.

Noise matters as well. Loud engines seem to make sweet things taste weaker. However, the rich, savory taste found in tomatoes and mushrooms is not affected in the same way. That may be one reason why so many passengers who never drink tomato juice at home ask for it in the sky.

So airlines often add extra spices to their meals. If you take the leftovers home, you might find them too strong.`,
    qs: [
      ["What is the article mainly about?", ["Why tomato juice is healthy", "How airline meals are cooked", "Why food tastes different on a plane", "Which airlines serve the best food to passengers"], 2, "全文說明乾燥、氣壓和噪音如何影響人在飛機上的味覺。"],
      ["According to the article, what does dry air affect?", ["The noise of the engines", "The sense of smell", "The price of the meals", "The color of the food"], 1, "Dry air makes it harder for your nose to do its job：乾空氣讓鼻子不靈，而嗅覺占味覺很大一部分。"],
      ["What is suggested about tomato juice?", ["It is the only drink that is free", "It tastes sweeter than orange juice on the ground", "It makes passengers sleepy", "It keeps its flavor well during a flight"], 3, "番茄那種鮮味 is not affected in the same way：不太受噪音影響，所以在飛機上還是好喝。"],
      ["The word 'dull' in paragraph 1 is closest in meaning to", ["lacking flavor", "burned", "too salty", "fresh"], 0, "tastes dull＝味道平淡、沒什麼滋味。"],
    ],
  },
  {
    id: 's32', lv: 3, title: "冰箱裡的神祕便當",
    text: `To: All staff
From: Priya Nair, Office Manager
Subject: The refrigerator on the fourth floor

Dear all,

Last Friday, something in our refrigerator began to smell so bad that the finance team moved its meeting to the parking lot. After a brave search, I found a lunch box dated last October.

Therefore, we will have some new rules:

1. Write your name and the date on everything you put in the fridge.
2. The fridge will be emptied every Friday at 4 p.m. Anything without a name will be thrown away, including the container.
3. Milk is for everyone. Birthday cake is not, unless it is your birthday or you are invited.

The owner of the October lunch box may pick it up at my desk. I have washed it twice. No questions will be asked.

Thank you for your cooperation,
Priya`,
    qs: [
      ["What is the purpose of the email?", ["To change the time and place of a team meeting", "To announce rules for a shared fridge", "To invite staff to a birthday party", "To report that a fridge is broken"], 1, "因為冰箱發臭，所以公布新的使用規定（new rules）。"],
      ["Why did the finance team leave the building?", ["There was a terrible smell", "The meeting room was locked", "The fridge was too noisy", "They were having lunch"], 0, "something … began to smell so bad：臭到財務組把會議搬到停車場開。"],
      ["What will happen to a box with no name on Friday afternoon?", ["It will be washed by staff", "It will be given to the finance team", "It will be kept at Priya's desk", "It will be thrown out"], 3, "Anything without a name will be thrown away, including the container：沒寫名字的連盒子一起丟。"],
      ["What does \"No questions will be asked\" suggest?", ["Staff should not send emails", "Priya is too busy to talk", "The owner will not be embarrassed", "The owner's name is already known"], 2, "意思是「不會追問」，讓便當主人放心來拿，不會難堪。"],
    ],
  },
  {
    id: 's33', lv: 3, title: "舊書裡的一封信",
    text: `Elena bought a used cookbook for three dollars. At home, a folded letter fell out from between the soups and the salads.

"Dear Ruth," it said, "if you are reading this, you have finally decided to make my onion soup. I always knew you would. Call me when it burns. Love, Vera."

There was a phone number under the name. Elena knew it was silly, but she called. An old woman answered.

"I'm not Ruth," Elena explained, "but I found your letter."

There was a long silence, and then the woman laughed until she coughed. "My sister sold that book? She told me the soup was delicious!"

"Maybe she never opened it," said Elena.

"She never did like onions," said Vera. "Well, someone should make that soup. Do you have a large pot? Good. Get a pen. The book leaves out the most important part."`,
    qs: [
      ["How did Elena find the letter?", ["It was under a pot", "It came in the mail", "It was inside a book she bought", "Her sister gave it to her"], 2, "a folded letter fell out：信夾在她買的二手食譜裡。"],
      ["What did Vera learn from the phone call?", ["Ruth had not told her the truth", "Elena was a relative", "The book was worth a lot of money", "Ruth had burned the soup"], 0, "Ruth 以前說湯很好喝，但書被賣掉、信也沒拆，表示她根本沒做過。"],
      ["What will Vera probably do next?", ["Ask Elena to return the book", "Call her sister and say sorry for the letter", "Invite Elena to a restaurant", "Teach Elena how to make the soup"], 3, "Get a pen. The book leaves out the most important part：叫 Elena 拿筆，準備告訴她食譜漏掉的重點。"],
      ["How does Vera feel during the call?", ["Jealous", "Amused", "Bored", "Frightened"], 1, "the woman laughed until she coughed：笑到咳嗽，覺得很好笑。"],
    ],
  },
  {
    id: 's34', lv: 3, title: "差點被拆掉的鐵塔",
    text: `Today, it is hard to imagine Paris without the Eiffel Tower. In fact, the tower was never meant to stay.

It was built for the World's Fair of 1889, and it took a little over two years to finish. Not everyone was pleased. A group of well-known writers and artists published an angry letter calling it useless and ugly.

The company of Gustave Eiffel had permission to keep the tower for only twenty years. After that, the city could take it down. Eiffel understood that the tower had to become useful, so he encouraged scientists to use it. They studied the weather there and carried out experiments. Most importantly, the tower was an excellent place for a radio antenna. The army could use it to send messages over long distances.

By the time the twenty years were over, the tower was too valuable to lose. The "useless" tower had been saved by its usefulness.`,
    qs: [
      ["What is the main idea of the article?", ["Artists helped to design the tower", "The tower was built too slowly", "The tower survived because it became useful", "The tower was moved to a new place after the fair"], 2, "最後一句點題：這座「沒用的」鐵塔，是因為有用才留下來。"],
      ["How did some writers and artists feel about the tower?", ["They disliked it", "They were proud of it", "They did not notice it", "They wanted it to be taller"], 0, "an angry letter calling it useless and ugly：寫公開信罵它又沒用又醜。"],
      ["What was the most important use of the tower?", ["Watching the river", "Training soldiers to climb", "Holding art shows", "Sending radio messages"], 3, "Most importantly, the tower was an excellent place for a radio antenna：最重要的是當無線電天線。"],
      ["What does \"take it down\" mean in paragraph 3?", ["sell tickets for it", "remove it", "paint it", "write about it"], 1, "take down＝拆除。期限到了市政府可以把塔拆掉。"],
    ],
  },
  {
    id: 's35', lv: 3, title: "退耳機的線上對話",
    text: `Agent (Marcus): Welcome to SoundNest support. How can I help?
Yuki: I bought a pair of wireless headphones on November 3. The left side stopped working yesterday.
Marcus: I'm sorry to hear that. Have you tried resetting them? Hold both buttons for ten seconds.
Yuki: I did it twice. Still nothing.
Marcus: Thanks for checking. You are past the 30-day return period, so I can't give you a refund. But all our headphones have a one-year warranty. We can repair them or send you a new pair.
Yuki: Which is faster?
Marcus: A new pair. It ships tomorrow and takes about three days. A repair takes two weeks.
Yuki: Then a new pair, please. Do I send the old one back first?
Marcus: No need to wait. We'll put a prepaid label in the box. Just send the old pair back within 14 days.
Yuki: Perfect. Will the new pair be the same color?
Marcus: Let me check. Black is sold out, I'm afraid. We have white and dark blue.
Yuki: Blue is fine.`,
    qs: [
      ["Why did Yuki contact SoundNest?", ["Her headphones are not working properly", "She wants to buy a second pair for a friend", "She was sent the wrong color", "Her order has not arrived"], 0, "The left side stopped working yesterday：左耳沒聲音了。"],
      ["Why can't Yuki get her money back?", ["The headphones were on sale when she bought them", "She lost the receipt", "Too much time has passed since she bought them", "She pressed the wrong buttons"], 2, "You are past the 30-day return period：超過 30 天的退貨期限。"],
      ["Why does Yuki choose a new pair?", ["It costs less than a repair", "She will get it sooner", "She wants a longer warranty", "The new model is better"], 1, "她問 Which is faster? 換新約三天，維修要兩週。"],
      ["What color were Yuki's headphones most likely?", ["Red", "Dark blue", "White", "Black"], 3, "她問新的是不是同色，Marcus 回答黑色缺貨，可見原本的是黑色。"],
    ],
  },
  {
    id: 's36', lv: 3, title: "番茄鐘的由來",
    text: `In the late 1980s, an Italian university student named Francesco Cirillo could not concentrate on his books. So he made a small bet with himself: could he keep his mind on his work for just a few minutes? To measure the time, he picked up a kitchen timer shaped like a tomato.

It wasn't easy, but he did it. He kept testing different lengths and finally settled on 25 minutes of work followed by a five-minute break. After four rounds, he took a longer rest. He named his method after the timer. In Italian, "pomodoro" means "tomato."

The method is popular because it is simple. You don't promise to finish a whole report. You promise only to work until the bell rings. If you suddenly remember that you need to buy milk, you write it down and go on.

It doesn't suit everyone. Some people hate being stopped when their work is going well. But if starting is your biggest problem, a cheap kitchen timer might be the best tool you ever buy.`,
    qs: [
      ["What was Cirillo's problem as a student?", ["He could not buy a timer", "He studied all day without any breaks", "He could not focus on studying", "He slept too much"], 2, "could not concentrate on his books：讀書無法專心。"],
      ["Where does the name of the method come from?", ["The shape of a timer", "The food he ate during breaks", "The name of a university", "The inventor's family name"], 0, "a kitchen timer shaped like a tomato … He named his method after the timer：用番茄造型計時器命名。"],
      ["What should you do if you think of something else while working?", ["Start the timer again", "Make a note of it and continue", "Do it at once", "Take a longer break"], 1, "you write it down and go on：記下來，繼續做。"],
      ["Who might NOT like this method?", ["A person who has many small jobs", "A person who likes simple tools", "A person who finds it hard to start working", "A person who hates to be interrupted"], 3, "Some people hate being stopped when their work is going well：正順的時候不喜歡被打斷的人不適合。"],
    ],
  },
  {
    id: 's37', lv: 3, title: "屋頂上的蜜蜂員工",
    text: `The Marlow Hotel has 212 rooms, 90 employees, and about 100,000 workers who are never paid. They live on the roof, and they are bees.

The project began three years ago, when the head chef, Luis Ortega, wanted fresh honey for the breakfast menu. The hotel manager was doubtful. What if a guest was stung? A local beekeeper explained that bees flying to and from a roof usually stay well above people's heads. So far, there has been only one accident: Mr. Ortega himself, who forgot to close his jacket.

City parks and balconies can be good places for bees, because flowers of many kinds bloom there from spring to autumn. Last year, the hotel collected 80 kilograms of honey. Some of it goes into cakes, and the rest is sold in small jars at the front desk.

The jars usually sell out in a week. "Guests used to steal our towels," says the manager. "Now they buy our honey."`,
    qs: [
      ["What is the article mainly about?", ["How to stop bees from entering a building", "A chef who is afraid of insects", "A hotel that keeps bees", "The high price of honey"], 2, "介紹飯店在屋頂養蜂的計畫。"],
      ["What was the manager worried about at first?", ["The noise on the roof", "The safety of the guests", "The taste of the honey", "The cost of the bees"], 1, "What if a guest was stung?：擔心客人被叮。"],
      ["The word 'doubtful' in paragraph 2 is closest in meaning to", ["very pleased", "very angry", "not busy", "not sure"], 3, "doubtful＝有疑慮、不太相信。經理接著就擔心：What if a guest was stung?（萬一客人被叮怎麼辦）"],
      ["What is suggested about the honey in jars?", ["It is popular with guests", "It is served only at breakfast", "It is free for employees", "It is made in the countryside"], 0, "The jars usually sell out in a week：一週就賣光，很受歡迎。"],
    ],
  },
  {
    id: 's38', lv: 3, title: "邊走邊開會",
    text: `To: Design Team
From: Grace Lindqvist
Subject: Let's try walking meetings

Hi team,

We sit for about nine hours a day, and by three o'clock most of our meetings are full of yawns. For the next four weeks, I'd like to try something different. Our short one-to-one meetings on Tuesdays and Thursdays will take place outside, on foot.

A few guidelines:
- Keep the group to two or three people. With more, those at the back can't hear.
- Walk for 20 to 30 minutes. The path around the canal is ideal.
- Don't bring your laptop. If something important comes up, record a short voice note.
- If the weather is bad, we'll meet indoors as usual.

Anything that needs a screen, such as a design review, will stay in the meeting room. And if walking is uncomfortable for you for any reason, just let me know. We'll sit on a bench instead.

At the end of the month, I'll ask everyone for honest feedback.

Grace`,
    qs: [
      ["What is Grace proposing?", ["Holding fewer meetings each week", "Starting work earlier in the day", "Having some meetings while walking", "Moving the office near a canal"], 2, "will take place outside, on foot：把部分小型會議改成邊走邊談。"],
      ["Why should the groups be small?", ["So that fewer people get tired", "So that everyone can hear", "So that meetings end early", "So that the path is not blocked"], 1, "With more, those at the back can't hear：人太多，後面的人聽不到。"],
      ["Which meeting will still be held indoors?", ["A review of a new design", "A 20-minute chat on Thursday", "A meeting with no computer", "A talk between two people on Tuesday"], 0, "Anything that needs a screen, such as a design review：需要看螢幕的（例如設計審查）還是在會議室開。"],
      ["What does the email suggest about the plan?", ["It will save money", "It is required by the company", "It has already been successful", "It is a trial"], 3, "For the next four weeks, I'd like to try…，月底再收意見，可見是試辦。"],
    ],
  },
  {
    id: 's39', lv: 3, title: "剩食 App 常見問題",
    text: `LASTBITE: SAVE FOOD, SAVE MONEY

What is LastBite?
Every evening, bakeries and restaurants have good food that they could not sell. With our app, you can buy it for about one-third of the usual price.

What will I get?
It's a surprise! Shops don't know until closing time what will be left. You choose the kind of shop, and they choose the food. If you have an allergy, please ask the staff before you eat.

How do I collect my bag?
Go to the shop during the pick-up time shown in the app, usually the last 30 minutes before closing. Show your order number to the staff.

Can I cancel?
Yes, up to two hours before the pick-up time. After that, we can't return your money.

What if the shop has nothing left?
Sometimes a shop sells everything. That's good news for them, but not for you! In that case, you'll get a full refund automatically, plus a $1 coupon.`,
    qs: [
      ["What does LastBite sell?", ["Special food for people who have allergies", "Food that shops did not sell that day", "Vegetables grown by families", "Meals cooked at home"], 1, "good food that they could not sell：店家當天沒賣完的食物。"],
      ["What can customers choose?", ["The size of the discount", "The food in the bag", "The person who packs the bag", "The type of shop"], 3, "You choose the kind of shop, and they choose the food：只能選店的類型，內容是驚喜。"],
      ["A customer's pick-up time starts at 8 p.m. When can the customer cancel and still get the money back?", ["At 5:30 p.m.", "At 8:15 p.m.", "At 7:30 p.m.", "At 6:30 p.m."], 0, "要在取貨時間兩小時前取消，也就是六點以前，只有五點半符合。"],
      ["What happens if a shop sells everything?", ["Customers pay one dollar more", "Customers must come the next day", "Customers get all their money back", "Customers can choose another bag"], 2, "you'll get a full refund automatically, plus a $1 coupon：全額退費，再加一美元折價券。"],
    ],
  },
  {
    id: 's40', lv: 3, title: "夜車旅客來信",
    text: `ASK THE SLOW TRAVELER

Q: My husband and I want to take a night train for the first time. He thinks it will be romantic. I think I won't sleep at all. Who is right?
- Nervous in Nantes

A: Probably both of you. A night train is a wonderful way to travel, but it isn't a hotel. The beds are narrow, the train stops and starts, and someone nearby will snore. It might be your husband.

Here's how to improve your chances. Choose a cabin in the middle of the car, away from the doors and the wheels. Bring earplugs, slippers, and your own water. Put the things you'll need at night in a small bag, so you don't have to open your suitcase in the dark. And don't plan anything important for the first morning.

As for the romance, it usually arrives around six o'clock, when you open the curtain and see mountains that weren't there the night before. You may be tired, but you won't be sorry.`,
    qs: [
      ["Why did the reader write to the columnist?", ["To ask how to stop her husband from snoring", "To complain about a hotel", "To recommend a train trip", "To ask for an opinion about night trains"], 3, "她和先生對搭夜車看法不同，想問誰說得對。"],
      ["Why should travelers pick a cabin in the middle of the car?", ["It is cheaper", "It is closer to the exit", "It is quieter there", "It has bigger beds"], 2, "away from the doors and the wheels：離車門和輪子遠，比較不吵、不晃。"],
      ["What does the writer say about the first morning?", ["Eat breakfast on the train", "Keep your plans light", "Go to the mountains", "Get up before six"], 1, "don't plan anything important for the first morning：第一個早上別排重要的事，因為可能沒睡好。"],
      ["What is the writer's attitude toward night trains?", ["They are worth it in spite of the problems", "They are better than most hotels for a good sleep", "They are only good for young people", "They are too uncomfortable to try"], 0, "You may be tired, but you won't be sorry：會累，但不會後悔，也就是值得。"],
    ],
  },
  {
    id: 's41', lv: 3, title: "追著夏天跑的鳥",
    text: `If you hate winter, you might envy the Arctic tern. This small gray and white bird, which weighs about as much as a bar of soap, sees two summers every year.

Arctic terns raise their young in the far north during the northern summer. When the days get shorter, they fly all the way to the seas around Antarctica, where summer is just beginning. Then they fly back again. By putting tiny devices on some birds, scientists found that a round trip can be more than 70,000 kilometers. The birds don't travel in a straight line. They follow the winds, which makes the trip longer but easier.

Because both polar regions have very long days in summer, the tern probably sees more daylight than any other animal. It can also live for up to about 30 years. Add up all its trips, and one bird may fly far enough to go to the moon and back almost three times.`,
    qs: [
      ["What is the article mainly about?", ["The weather at the North Pole", "How scientists build small devices", "A bird that makes a very long journey", "A bird that cannot live in cold places"], 2, "主角是北極燕鷗，重點是牠每年南北極來回的長途遷徙。"],
      ["Why do the birds NOT fly in a straight line?", ["They get lost at night", "They are looking for their young", "They want to avoid the sun", "They make use of the wind"], 3, "They follow the winds：順著風飛，路比較長但比較省力。"],
      ["What is suggested about the tern's year?", ["It has almost no winter", "It is spent mostly on land", "It begins in Antarctica", "It is divided into four long trips"], 0, "sees two summers every year：一年過兩個夏天，幾乎避開冬天。"],
      ["The word 'envy' in paragraph 1 is closest in meaning to", ["be afraid of", "want to be like", "feel sorry for", "take care of"], 1, "envy＝羨慕。討厭冬天的人會羨慕牠一年有兩個夏天。"],
    ],
  },
  {
    id: 's42', lv: 3, title: "辦公室搬家問答",
    text: `OUR MOVE TO HARBOR TOWER: QUESTIONS AND ANSWERS

When are we moving?
Our last day in this building is Thursday, August 20. Please work from home on Friday, August 21. The new office opens on Monday, August 24.

What do I have to pack?
Only your personal things. You'll get two boxes and some labels on August 17. Write your name and new desk number on every box. The movers will take the computers, so just turn yours off on Thursday evening.

What about my plants?
The movers won't carry plants or anything made of glass. Please take these home yourself.

Will I have my own desk?
Yes. The desks are a little smaller, but there are twice as many meeting rooms and a quiet room without phones.

How do I get there?
Harbor Tower is three minutes from Dock Street Station. There are only 15 parking spaces, and they are for visitors. Staff who drive can get a discount at the garage across the street.`,
    qs: [
      ["What should employees do on August 21?", ["Turn off their computers", "Pack their boxes", "Go to the new office", "Work at home"], 3, "Please work from home on Friday, August 21：那天在家上班。"],
      ["What must employees move by themselves?", ["A potted plant", "A box of books", "A desk", "A computer"], 0, "搬家公司不搬植物和玻璃製品，所以盆栽要自己帶回家。"],
      ["How is the new office different from the old one?", ["It has free parking for staff", "It has more meeting rooms", "It has bigger desks", "It has no desks for some workers"], 1, "there are twice as many meeting rooms：會議室是兩倍。桌子反而小一點。"],
      ["What is indicated about staff who come by car?", ["They must arrive before visitors", "They can use 15 spaces", "They have to park somewhere else", "They should share a car"], 2, "大樓的 15 個車位是給訪客的，員工要停對街的停車場，有折扣。"],
    ],
  },
  {
    id: 's43', lv: 3, title: "腳踏車出租規定",
    text: `BLUE COAST BIKE RENTAL: TERMS

Rates: $8 for two hours, $20 for a full day (9 a.m. to 6 p.m.). Electric bikes are double.

Deposit: We need a $50 deposit for each bike. You will get it back when you return the bike in good condition.

Late return: Up to 15 minutes late is free. After that, we charge $5 for each hour or part of an hour.

Helmets: Free for everyone. Riders under 16 must wear one.

Flat tires: Don't try to ride on a flat tire! Call us at 555-0186, and we'll come to you for free anywhere along the coast road. If you are in the hills, there is a $15 charge.

Not allowed: riding on the beach. Sand and salt water damage the chain, and the cleaning fee is $30.

Cancellations: Full refund until 6 p.m. the day before.`,
    qs: [
      ["How much does an electric bike cost for a full day?", ["$16", "$20", "$40", "$50"], 2, "一般腳踏車一天 20 美元，Electric bikes are double：電動的加倍，是 40 美元。"],
      ["A rider returns a bike 40 minutes late. How much is the late charge?", ["$5", "Nothing", "$10", "$15"], 0, "晚 15 分鐘以內免費，超過就按小時收 5 美元，不滿一小時也算一小時（part of an hour）；晚 40 分鐘收 5 美元。"],
      ["Why is riding on the beach not allowed?", ["It is dangerous for swimmers", "It is against the law", "It is too far from the shop", "It is bad for the bikes"], 3, "Sand and salt water damage the chain：沙和海水會傷鏈條。"],
      ["When would a rider with a flat tire have to pay for help?", ["When the rider is on the coast road", "When the rider is in the hills", "When the rider is under 16", "When the rider has no helmet"], 1, "If you are in the hills, there is a $15 charge：在山上才要付 15 美元。"],
    ],
  },
  {
    id: 's44', lv: 3, title: "電影評論：最後一座燈塔",
    text: `THE LAST LIGHT
Three and a half stars, reviewed by Omar Haddad

A lighthouse keeper learns that a computer will do his job starting next month. That's nearly the whole story of The Last Light, and for the first half hour I worried that nothing else would happen.

I was wrong to worry. Old Tomas, played beautifully by Henrik Dahl, decides to teach the computer engineer everything he knows: how fog smells, how birds behave before a storm, and which waves are lying. The engineer, who only came to install a machine, slowly stops checking her phone.

The film looks wonderful. You can almost taste the salt. The music, on the other hand, is too much. Every time someone looks at the sea, the violins begin to cry.

The ending will divide audiences. I won't give it away, but my wife loved it, and I'm still arguing with her. See it on a big screen, and bring a warm sweater. You'll feel cold just watching.`,
    qs: [
      ["What is the film about?", ["A family that buys a lighthouse", "A musician who writes songs about the ocean", "A man whose work will be done by a machine", "An engineer who gets lost at sea"], 2, "a computer will do his job starting next month：燈塔看守人的工作要被電腦取代。"],
      ["What does the reviewer dislike?", ["The acting", "The price of the ticket", "The pictures", "The music"], 3, "The music, on the other hand, is too much：配樂太過頭。演技和畫面他都稱讚。"],
      ["How does the engineer change?", ["She becomes interested in what Tomas teaches", "She gets angry about the job she was sent to do", "She begins to fear the sea", "She decides to become an actor"], 0, "slowly stops checking her phone：慢慢不再看手機，表示她被老人教的東西吸引了。"],
      ["What does \"I won't give it away\" mean?", ["I did not enjoy it", "I will not tell you what happens", "I cannot remember it", "I will not sell my ticket"], 1, "give away 在這裡是「洩漏、爆雷」，it 指結局。"],
    ],
  },
  {
    id: 's45', lv: 3, title: "狗毛上的發明",
    text: `One day in 1941, a Swiss engineer named George de Mestral came home from a walk with his dog. Both of them were covered in burrs, the small, prickly seed cases that stick to clothes and fur. Most people would have pulled them off and forgotten about them. De Mestral put one under a microscope.

He saw hundreds of tiny hooks that caught on anything with a loop, such as cloth or hair. Could he make something that worked the same way? It took him years. The hooks were hard to produce, and many experts didn't take the idea seriously. He finally found that nylon was strong enough to keep its shape.

He called his product Velcro, from the French words for "velvet" and "hook." At first, the fashion world thought it was ugly. Then it was used in space to stop things from floating away, and people began to see it differently. Today it is on children's shoes, bags, and jackets everywhere.`,
    qs: [
      ["What gave de Mestral his idea?", ["A pair of children's shoes", "A trip into space", "A hook in his kitchen", "Seeds that stuck to his dog"], 3, "散步後他和狗身上黏滿 burrs（帶刺的種子），他拿去用顯微鏡看。"],
      ["What does the article suggest about de Mestral?", ["He was more curious than most people", "He did not like walking", "He became rich quickly", "He knew a lot about the fashion business"], 0, "Most people would have … forgotten about them，他卻放到顯微鏡下看，表示他好奇心強。"],
      ["Why was nylon a good material?", ["It looked better than velvet", "The hooks made from it stayed in shape", "It was easy to find in forests and fields", "It was soft like dog hair"], 1, "nylon was strong enough to keep its shape：夠強韌，鉤子不會變形。"],
      ["What helped change people's opinion of the product?", ["A change of name", "Its low price", "Its use in space", "An article by a fashion expert"], 2, "it was used in space … and people began to see it differently：上了太空之後，大家改觀。"],
    ],
  },
  {
    id: 's46', lv: 3, title: "面試後的感謝信",
    text: `Email 1
From: Aisha Bello
To: Martin Reyes
Date: May 12

Dear Mr. Reyes,

Thank you for meeting with me yesterday about the position of event assistant. I enjoyed hearing how your team saved an outdoor concert from the rain with 500 shower curtains.

You asked whether I had worked with a large budget, and I'm afraid my answer wasn't clear. Last year I managed $20,000 for a student film festival, and we finished $600 under budget.

I look forward to hearing from you.

Sincerely,
Aisha Bello

Email 2
From: Martin Reyes
To: Aisha Bello
Date: May 14

Dear Aisha,

Thank you for your note, and especially for the numbers. That was the one question we still had. We'd like to offer you the job, starting on June 1. The details are attached. Please let me know your decision by May 21.

P.S. We still have 480 shower curtains. Your first task may be to find a use for them.

Best,
Martin`,
    qs: [
      ["Why did Aisha mention the film festival?", ["To ask for a larger budget", "To explain why she was late", "To invite Mr. Reyes to a student event", "To give a better answer to a question"], 3, "my answer wasn't clear：面試時預算那題沒答好，她在信裡補充。"],
      ["How much did the film festival actually spend?", ["$20,000", "$19,400", "$600", "$20,600"], 1, "預算兩萬美元，finished $600 under budget 是少花 600，所以花了 19,400。"],
      ["What must Aisha do by May 21?", ["Say whether she will take the job", "Send her school records", "Start working", "Come to a second interview"], 0, "Please let me know your decision by May 21：回覆要不要接受這份工作。"],
      ["What can be inferred about the shower curtains?", ["They were bought for the film festival", "Aisha paid for them", "Most of them are still at the company", "They were returned to the store"], 2, "原本 500 條，P.S. 說還有 480 條，所以大部分都還在。"],
    ],
  },
  {
    id: 's47', lv: 3, title: "會流汗的樹",
    text: `On a hot afternoon, walk from a wide parking lot into a street lined with trees. You will feel the difference at once. How do trees do it?

Shade is the simple part. Leaves stop sunlight before it reaches the road, so the ground stores less heat. But trees also work a little like people: they "sweat." Their roots take in water, which travels up to the leaves and escapes into the air as vapor. As the water changes into vapor, it takes heat from the air around it.

This matters because cities are often several degrees warmer than the countryside nearby. Roads and buildings take in heat all day and give it back at night, which is why a city evening can feel so warm.

Trees aren't a perfect answer. Young ones need years to grow and plenty of water in dry places. Still, few machines can cool a street, clean its air, and hold a bird's nest at the same time.`,
    qs: [
      ["What is the article mainly about?", ["Why birds like to live in cities", "How trees make cities cooler", "Why parking lots need more space", "How to grow trees at home"], 1, "說明樹蔭和蒸散作用怎麼幫城市降溫。"],
      ["What happens when water in the leaves turns into vapor?", ["The tree stops growing", "The roots stop working", "The ground becomes warmer", "The air loses some heat"], 3, "As the water changes into vapor, it takes heat from the air around it：水變成水氣時會帶走熱。"],
      ["Why can cities feel warm at night?", ["Buildings and roads release heat", "There is no wind after dark", "People use more machines", "Trees give off warm vapor"], 0, "Roads and buildings take in heat all day and give it back at night：白天吸熱，晚上放出來。"],
      ["What problem with trees is mentioned?", ["They bring too many birds", "They make streets darker at night", "They take a long time to grow", "They cost more than machines"], 2, "Young ones need years to grow：小樹要好幾年才長大，乾燥的地方還要很多水。"],
    ],
  },
  {
    id: 's48', lv: 3, title: "電梯裡的四十分鐘",
    text: `The elevator stopped between the sixth and seventh floors with six strangers inside. For a minute, everyone looked at the ceiling. Then a voice from the speaker said, "Help is on the way. Please stay calm."

"I have a job interview in ten minutes," said a young man in a new suit. He looked as if he might cry.

"Then let's practice," said a woman with a grocery bag. "Tell me about your greatest weakness."

"Elevators," he said, and everyone laughed.

For the next forty minutes, they asked him questions. A delivery driver fixed his tie. An old man told him to speak more slowly. The woman passed around her grapes.

When the doors finally opened, the young man ran. The gray-haired man in the corner, who had said almost nothing, picked up his briefcase and walked slowly after him.

"Aren't you in a hurry?" the woman asked.

"No," he said. "They can't start without me. And I've already heard his answers. He was very good."`,
    qs: [
      ["Who is the gray-haired man?", ["The young man's father", "The owner of the grocery store near the building", "The person who will interview the young man", "A worker who repairs elevators"], 2, "They can't start without me. And I've already heard his answers：沒有他面試不能開始，他就是面試官。"],
      ["How did the people in the elevator help the young man?", ["They let him practice answering questions", "They opened the elevator doors by hand for him", "They gave him a new suit", "They called his office"], 0, "they asked him questions：大家輪流當面試官讓他練習。"],
      ["What does the young man mean when he says \"Elevators\"?", ["He did not hear the question", "He is making a joke about the situation", "He wants to work for an elevator company", "He used to repair elevators"], 1, "被問最大的弱點，他回答「電梯」，因為正被困在電梯裡，是開玩笑，所以大家笑了。"],
      ["What will probably happen next?", ["The young man will take the stairs down", "The young man will miss his interview", "The young man will go home", "The young man will have a good interview"], 3, "面試官說 He was very good，而且還沒開始，所以結果應該不錯。"],
    ],
  },
  {
    id: 's49', lv: 3, title: "錯過末班車的晚上",
    text: `Day 9: The bus I didn't catch

I had one job today: be at the bus stop at 5:40. I arrived at 5:43, just in time to see the last bus disappear around the hill.

The village had one street, one café, and no hotel. I tried to stay calm and ordered tea. The café owner, Sofia, looked at my backpack and then at the clock. "Ah," she said. "Another one."

It turns out that this happens so often that the village has a system. Sofia rang a small bell outside, and in five minutes three neighbors had come to discuss me. One had a spare room. One had soup. The third had nothing to offer, but he didn't want to miss the fun.

I slept under a heavy blanket and woke up to the sound of goats. In the morning, I tried to pay. They let me wash the dishes instead.

My guidebook gives this village one line: "Change buses here." I'd like to correct that.`,
    qs: [
      ["What problem did the writer have?", ["The only hotel in the village was already full", "The writer lost a backpack", "The writer missed the last bus of the day", "The café was closed"], 2, "晚了三分鐘，眼睜睜看末班車開走。"],
      ["What did Sofia mean by \"Another one\"?", ["Another bus would come soon", "Other travelers had missed the bus before", "The writer had visited the same café before", "She would make another cup of tea"], 1, "this happens so often that the village has a system：常有旅客沒趕上車。"],
      ["How did the writer thank the villagers?", ["By doing some work", "By giving them money", "By buying soup", "By taking care of the goats"], 0, "They let me wash the dishes instead：他們不收錢，讓作者洗碗代替。"],
      ["What does the last paragraph suggest?", ["The guidebook shows the wrong bus times", "The village has changed its name", "The writer plans to write to the bus company to complain about it", "The village deserves more attention than the book gives it"], 3, "旅遊書只寫「在這裡換車」，作者想改正，意思是這個村子值得好好介紹。"],
    ],
  },
  {
    id: 's50', lv: 3, title: "記得住的複習法",
    text: `Have you ever studied hard for a test and then forgotten everything a week later? You are in good company. In 1885, the German researcher Hermann Ebbinghaus reported the results of experiments on his own memory. He learned lists of meaningless syllables and checked how much he could remember later. He forgot a great deal within the first day. After that, the forgetting slowed down.

The good news is that every review makes the memory stronger. The timing is important, though. Reviewing a word ten times in one evening feels productive, but reviewing it once a day, then after a few days, then after a few weeks, works better in the long run.

It also helps to test yourself. Reading a list again is comfortable because everything looks familiar. Closing the book and trying to recall the answer is harder, and that effort is exactly what helps you remember.

So the next time you can't remember a word, don't be discouraged. The struggle is part of the learning.`,
    qs: [
      ["What is the best title for the article?", ["How to Read Faster and Finish More Books Every Year", "The Life of a German Doctor", "Remembering More by Reviewing at the Right Time", "Why Tests Are Bad for Students"], 2, "重點是用間隔複習和自我測驗來對抗遺忘。"],
      ["What did Ebbinghaus find?", ["People forget the most soon after learning", "People remember words better at night", "People forget at the same speed every day", "People never forget syllables that have no meaning"], 0, "He forgot a great deal within the first day. After that, the forgetting slowed down：剛學完忘得最快，之後變慢。"],
      ["Why does the writer recommend testing yourself?", ["It feels more comfortable", "It takes less time than reading", "It shows you which books are the most useful", "The effort of recalling makes memory stronger"], 3, "that effort is exactly what helps you remember：努力回想的過程才會讓記憶變牢。"],
      ["What does \"You are in good company\" mean in paragraph 1?", ["You should study with friends", "Many other people have the same experience", "You work for a good business", "You have an excellent teacher"], 1, "這句話是安慰人的說法：「你不孤單，很多人也這樣」，跟公司無關。"],
    ],
  },
  {
    id: 's51', lv: 4, title: "週休三日試行報告",
    text: `FOUR DAYS, SAME PAY: WHAT WE LEARNED

Between February and July, Hartwell Printing let its 64 employees work four days a week without cutting their salaries. The company has now released its findings, and they are more complicated than the headlines suggest.

Output fell slightly in the first month and then recovered. By June, the company was producing as much as it had the year before. Sick days dropped by a third, and only one person resigned, compared with five in the same period last year.

The gains did not come for free. Meetings were cut to fifteen minutes, and the informal chats that used to follow them disappeared. "We became efficient," said one designer, "but I stopped knowing how my colleagues were." Customer service posed another difficulty. Because clients still called on Fridays, the team had to be split into two groups with different days off.

Management has decided to extend the trial for another year, with one adjustment. Every Wednesday, the whole company will have lunch together. Attendance is voluntary; so far, nobody has skipped it.`,
    qs: [
      ["What is the main purpose of the article?", ["To argue that salaries should be cut at printing companies", "To describe the results of an experiment at work", "To advertise printing services", "To announce that a company is closing"], 1, "報導一家公司試行每週上班四天的結果，有好有壞。"],
      ["What happened to production during the trial?", ["It doubled in June", "It stayed low until July", "It dropped at first but came back", "It rose steadily every month"], 2, "Output fell slightly in the first month and then recovered：先小跌再回升。"],
      ["The word 'voluntary' in the last paragraph is closest in meaning to", ["not popular", "not permitted", "not expensive", "not required"], 3, "voluntary＝自願的、不強迫。可以不參加，但到目前為止沒有人缺席，所以也不是「不受歡迎」。"],
      ["What problem is the Wednesday lunch most likely meant to solve?", ["Employees have less contact with one another", "Clients want to meet the staff", "Employees do not eat well at work", "Too many employees are taking sick days each month"], 0, "設計師說不再知道同事過得如何，一起吃午餐是為了補回少掉的互動。"],
    ],
  },
  {
    id: 's52', lv: 4, title: "改變世界的鐵箱子",
    text: `Few inventions look as boring as the shipping container. It is a metal box. Yet it changed the price of nearly everything you own.

Before the 1950s, cargo was loaded piece by piece. Sacks of coffee, barrels, and wooden cases were carried on and off by large crews, and a ship could spend as long in port as it did at sea. Goods were often damaged, and some simply vanished.

Malcom McLean, who ran an American trucking company, was frustrated by the waste. Why not move the whole box from the truck to the ship, without ever opening it? In April 1956, his ship, the Ideal X, sailed from New Jersey to Texas carrying 58 containers. The cost of loading fell dramatically.

The real breakthrough, however, was agreement rather than steel. During the 1960s, countries and companies settled on standard sizes, so that the same box could fit any ship, train, or truck. Ports that adapted grew rapidly; those that did not were left behind. The box itself has scarcely changed since.`,
    qs: [
      ["What is the article mainly about?", ["How a simple object transformed trade", "How coffee is transported today", "The life of a ship's captain", "Why trucks are better than ships"], 0, "主題是看似無聊的貨櫃如何改變全球運輸和物價。"],
      ["What problem existed before containers?", ["There were not enough ports along the coast of Texas", "Trucks could not carry coffee", "Loading and unloading took a very long time", "Ships were too small to cross the ocean"], 2, "貨物一件一件搬，船停在港口的時間可能跟航行一樣久。"],
      ["According to the article, what was the most important step?", ["Hiring larger crews at the ports", "Building the boxes from stronger steel", "Sailing from New Jersey to Texas", "Agreeing on the same container sizes"], 3, "The real breakthrough … was agreement rather than steel：真正的突破是大家同意統一規格。"],
      ["The word 'vanished' in paragraph 2 is closest in meaning to", ["broke", "disappeared", "became wet", "arrived late"], 1, "vanished＝消失不見，這裡暗示有些貨被偷或弄丟了。前半句已經用 damaged 說損壞。"],
    ],
  },
  {
    id: 's53', lv: 4, title: "熱水壺召回通知",
    text: `IMPORTANT SAFETY NOTICE
Product recall: Bramwell QuickBoil electric kettle, model QB-20

We have discovered that the handle of some QB-20 kettles may become loose after repeated use. If the handle comes off while the kettle is full, hot water could spill and cause burns. We have received eleven reports of loose handles. Fortunately, no one has been hurt.

Affected products were sold between March and September of this year. To check yours, look at the serial number on the bottom of the kettle. If it begins with the letter F, please stop using it immediately. Kettles with other serial numbers are safe.

You may choose either a full refund or a replacement with a stronger handle. A receipt is not necessary. Visit our website or call 555-0129, and we will send you a prepaid box. Please do not take the kettle back to the store, as retailers are unable to process returns under this program.

We sincerely apologize for the trouble and thank you for your patience.`,
    qs: [
      ["Why was this notice issued?", ["A new model has been released", "A store has changed its return policy", "A product is no longer sold", "A product may be dangerous to use"], 3, "把手可能鬆脫，熱水濺出會燙傷，所以召回。"],
      ["How can owners tell if their kettle is affected?", ["By asking the staff at the store where they bought it", "By checking the first letter of the serial number", "By looking at the date on the receipt", "By filling the kettle with hot water"], 1, "看壺底的序號，F 開頭的才有問題。"],
      ["What is stated about injuries?", ["None have been reported", "Eleven people have been burned", "They were caused by the lid", "They happened in March"], 0, "Fortunately, no one has been hurt。十一件通報是把手鬆動，沒有人受傷。"],
      ["What should a customer who wants a refund do?", ["Repair the handle first", "Find the receipt", "Contact the company", "Return the kettle to the shop"], 2, "Visit our website or call…：直接找公司；不要拿回店裡，也不需要收據。"],
    ],
  },
  {
    id: 's54', lv: 4, title: "讀者投書：夜市太吵了嗎",
    text: `LETTERS TO THE EDITOR

Too loud, too late
I have lived above Canal Street for thirty years. I like noodles as much as anyone, but the night market now runs until 1 a.m., and the loudspeakers begin well before dinner. My neighbor, a nurse, sleeps in her bathtub because it is the quietest place in her apartment. I'm not asking for the market to close. I'm asking for the music to stop at ten.
- R. Feldman

The street is alive again
Mr. Feldman forgets what Canal Street was like before the market: dark, empty, and lined with closed shops. My family's stand sells dumplings, and it paid for my sister's education. Most of our customers come after nine, so shorter hours would hurt us badly. That said, we don't need loudspeakers to sell dumplings. The smell does the job. If the city offered us a few rules about sound, I believe most sellers would follow them.
- Mei-Lin Zhou`,
    qs: [
      ["What are the two letters about?", ["A plan to build new apartments", "The effects of a night market", "The need for more nurses", "The price of food on Canal Street"], 1, "兩封信都在談夜市對附近居民和攤販的影響。"],
      ["What does Mr. Feldman want?", ["The market to move to another street", "His neighbor to find a new home", "Fewer noodle stands", "Music to end earlier in the evening"], 3, "I'm asking for the music to stop at ten：只要求音樂十點停，不是要關掉夜市。"],
      ["Why does Ms. Zhou oppose shorter hours?", ["Her stand is busiest late in the evening", "Her sister works at night", "She lives far from the market", "She needs time to prepare dumplings before dinner"], 0, "Most of our customers come after nine：客人大多九點後才來。"],
      ["On what point would the two writers most likely agree?", ["The street was better in the past", "The market should close at ten", "The loudspeakers are not necessary", "The city has too many rules"], 2, "Feldman 嫌喇叭吵；Zhou 說 we don't need loudspeakers：兩人都覺得可以不用喇叭。"],
    ],
  },
  {
    id: 's55', lv: 4, title: "冰層裡的種子倉庫",
    text: `Deep inside a mountain on a Norwegian island, about 1,300 kilometers from the North Pole, there is a room full of seeds. The Svalbard Global Seed Vault opened in 2008 and now protects more than a million samples of wheat, rice, beans, and other crops from almost every country.

The vault works like a safe-deposit box at a bank. The seeds still belong to the institutions that sent them, and only those institutions may take them out. Most countries have their own seed banks; Svalbard is the backup in case something goes wrong. Things do go wrong: freezers fail, buildings flood, budgets are cut.

The first withdrawal took place in 2015. Researchers who had been forced to leave their seed bank in Syria because of the war asked for their samples back. They planted them in Lebanon and Morocco, grew new seeds, and later returned fresh copies to the mountain.

The site was chosen partly because the ground there is naturally frozen. Even if the electricity failed, the seeds would stay cold for a long time.`,
    qs: [
      ["What is the purpose of the vault?", ["To sell seeds to farmers in cold areas", "To store enough food for everyone living in Norway", "To keep extra copies of the world's crop seeds", "To study how plants grow in ice"], 2, "Svalbard is the backup：各國種子的備份倉庫。"],
      ["Who can remove seeds from the vault?", ["The government of Norway only", "Any researcher who asks", "A bank that owns the building", "The organizations that sent them"], 3, "only those institutions may take them out：只有寄存的機構自己能領。"],
      ["What did the researchers do after they received their seeds?", ["They sold them to local farmers", "They grew more and sent some back", "They moved the vault to Lebanon", "They opened a new vault in Syria"], 1, "grew new seeds, and later returned fresh copies：種出新種子，再存回去。"],
      ["Why is the frozen ground an advantage?", ["The seeds would be safe during a power failure", "It makes the building easier to dig", "It keeps visitors away", "It helps the seeds grow faster once they are planted"], 0, "Even if the electricity failed, the seeds would stay cold：停電也能維持低溫。"],
    ],
  },
  {
    id: 's56', lv: 4, title: "閣樓上的小提琴",
    text: `When her uncle died, Ingrid inherited his house, his debts, and a violin in the attic. Inside the instrument was a yellowed label with a famous Italian name and the date 1721. She didn't sleep that night.

The next morning, she took it to a dealer in the city. He examined it for a long time, tapped the wood, and looked through the hole with a small light.

"The label is genuine paper," he said carefully, "but the violin isn't what it claims to be. Factories put labels like this in thousands of cheap instruments. It was made around 1900. As an antique, it's worth perhaps two hundred dollars."

Ingrid laughed, mostly to stop herself from crying. The dealer hesitated. Then he picked up a bow and began to play. The sound was warm and slightly rough, like a voice in the kitchen early in the morning. She recognized the tune. Her uncle used to play it after supper, badly, when she was six.

"Do you want to sell it?" the dealer asked.

"No," said Ingrid. "But could you recommend a teacher?"`,
    qs: [
      ["Why didn't Ingrid sleep that night?", ["She thought the violin might be worth a fortune", "She heard music coming from the attic", "She had to leave early for the city", "She was worried about paying all of her uncle's debts"], 0, "標籤上是有名的義大利名字和 1721 年，她以為挖到寶，興奮得睡不著。"],
      ["What did the dealer tell her?", ["The violin was too damaged to play", "The violin was not made in 1721", "The violin was made by her uncle", "The label had been written recently"], 1, "It was made around 1900：約 1900 年工廠製造，不是 1721 年的名琴。"],
      ["What changed the way Ingrid felt about the violin?", ["The beauty of the wood", "The dealer's offer of money", "The age of the label", "A memory of her uncle"], 3, "琴聲讓她想起六歲時舅舅晚飯後拉的那首曲子。"],
      ["What will Ingrid probably do?", ["Give the violin to the dealer", "Sell the house to a teacher", "Learn to play the violin", "Look for the violin's maker"], 2, "could you recommend a teacher?：請對方介紹老師，表示想學琴。"],
    ],
  },
  {
    id: 's57', lv: 4, title: "選擇越多越好嗎",
    text: `In a well-known experiment published in 2000, two psychologists set up a tasting table in a grocery store. On some days they offered 24 kinds of jam, and on other days only six. The large display drew more people. Yet about 30 percent of those who visited the small display went on to buy a jar, compared with only 3 percent at the large one.

The study became famous because it seemed to explain a common feeling. When there are too many options, choosing is tiring, and we worry about picking the wrong one. Many businesses responded by simplifying their menus.

Later research has made the picture less clear. When other scientists examined dozens of similar studies, they found that the effect was strong in some cases and absent in others. Having many choices seems to cause trouble mainly when we don't know what we want, or when the options are difficult to compare. A coffee lover may be delighted by forty kinds of beans.

Perhaps the lesson is not "offer less," but "help people choose."`,
    qs: [
      ["What did the experiment in 2000 show?", ["Most shoppers did not like jam", "People preferred the taste of expensive jam", "Fewer choices led to more purchases", "A large display attracted fewer visitors"], 2, "六種的那桌約三成的人買，二十四種的只有百分之三買。"],
      ["How did later research affect the idea?", ["It proved that the first study was invented", "It showed that the effect does not always appear", "It found the same result in every case", "It showed that most shoppers would rather visit small stores"], 1, "strong in some cases and absent in others：有時很明顯，有時完全沒有。"],
      ["Why does the writer mention a coffee lover?", ["To give an example of someone who enjoys many options", "To suggest that coffee sells better than jam", "To explain why beans are hard to compare", "To describe a person who took part in the jam experiment"], 0, "內行人知道自己要什麼，選項多反而開心，用來說明選擇多不一定是壞事。"],
      ["The word 'absent' in paragraph 3 is closest in meaning to", ["late", "surprising", "useful", "missing"], 3, "absent＝不存在、缺席。和前面的 strong in some cases 對比，指有些研究根本沒有這個效果。"],
    ],
  },
  {
    id: 's58', lv: 4, title: "續租談判",
    text: `From: Daniel Okafor
To: Rosalind Pike
Subject: Lease renewal, Apartment 4C

Dear Ms. Pike,

Thank you for the renewal offer. I've enjoyed living here for three years and would like to stay. However, the proposed increase from $1,400 to $1,600 is more than I had expected. Similar apartments on this street are listed at around $1,500. I would be willing to sign for two years at that price. I should also mention that the bathroom fan, which I reported in March, still doesn't work.

Best regards,
Daniel Okafor

From: Rosalind Pike
To: Daniel Okafor
Subject: Re: Lease renewal, Apartment 4C

Dear Mr. Okafor,

You have always paid on time, and the neighbors speak highly of your cooking, so I'd be sorry to lose you. I can accept $1,500, provided that you sign for two years as you suggest. The new lease will be ready on Monday.

As for the fan, I have no excuse. An electrician will come this Thursday between 1 and 3 p.m. If that doesn't suit you, please let me know by Tuesday.

Sincerely,
Rosalind Pike`,
    qs: [
      ["What is Mr. Okafor trying to do?", ["Rent an apartment to Ms. Pike", "Get a lower rent", "End his lease early", "Move to a different apartment"], 1, "他覺得漲到 1,600 太多，提出 1,500 簽兩年。"],
      ["How does Mr. Okafor support his request?", ["He promises to cook for the neighbors", "He says that he has lost his job", "He offers to repair the bathroom himself", "He mentions the prices of nearby apartments"], 3, "Similar apartments on this street are listed at around $1,500：用同一條街的行情當理由。"],
      ["The phrase 'provided that' in the second email is closest in meaning to", ["even though", "because", "only if", "in case"], 2, "provided that＝只要、在……的條件下。條件是他要簽兩年。"],
      ["What can be inferred about the bathroom fan?", ["Ms. Pike should have had it fixed earlier", "It will be repaired on Tuesday", "It was replaced in March", "Mr. Okafor broke it when he moved in"], 0, "三月就報修，到現在還沒好，她說 I have no excuse，承認是自己拖延。維修是星期四。"],
    ],
  },
  {
    id: 's59', lv: 4, title: "沒有陽光的花園",
    text: `In 1977, scientists in a small submarine were exploring the ocean floor near the Galápagos Islands, about 2,500 meters below the surface. They were looking for hot springs. They found them, but they also found something no one had predicted: crowds of large clams, crabs, and other animals living in total darkness.

At the time, it was generally believed that nearly all life depended on sunlight. Plants use it to make food, animals eat the plants, and other animals eat those animals. So what were these creatures living on?

The answer was in the water itself. Heated by hot rock beneath the sea floor, it comes out full of chemicals that would poison most living things. Certain bacteria, however, can use those chemicals as a source of energy, much as plants use light. Those bacteria support everything else in the community.

The discovery changed the way scientists think about life, and not only on Earth. Some moons in our solar system appear to have oceans beneath their ice. No sunlight reaches them, but perhaps that no longer matters as much as we once thought.`,
    qs: [
      ["What surprised the scientists?", ["Many animals were living without sunlight", "Plants were growing on the ocean floor", "The hot springs were very difficult to find", "The water near the islands was cold"], 0, "something no one had predicted：在完全黑暗的地方有成群的動物。"],
      ["What do the bacteria use to get energy?", ["The shells of clams", "Plants that sink to the bottom", "Chemicals in the hot water", "Light from the surface"], 2, "Certain bacteria … can use those chemicals as a source of energy：利用熱水裡的化學物質。"],
      ["Why are the moons mentioned?", ["Submarines have already explored their oceans", "They are covered with hot rock", "They provide light for the ocean", "Life might be possible in similar dark places"], 3, "那些衛星冰層下可能有海、沒有陽光，但這個發現表示沒有陽光也可能有生命。"],
      ["What did most scientists believe before 1977?", ["The ocean floor was completely flat", "Almost all living things needed the sun", "There was no water under the islands", "Bacteria were harmful to all animals"], 1, "it was generally believed that nearly all life depended on sunlight。當時普遍認為生命都要靠陽光。"],
    ],
  },
  {
    id: 's60', lv: 4, title: "一家不肯講人話的餐廳",
    text: `MARROW & MIST
Two stars out of five
By Celeste Aguirre

The menu at Marrow & Mist describes one dish as "a memory of carrot." I ordered it, and I can confirm that the carrot was mostly a memory.

It would be unfair to say that nothing works here. The bread, served warm with smoked butter, is superb, and our waiter, Jonas, was so charming that I wanted to order whatever he suggested. The dining room, formerly a post office, has been restored with real care.

But dinner for two came to $240, and we stopped for a sandwich on the way home. Portions are tiny, the explanations are long, and the room is so dark that my companion tried to eat a decorative stone. When I asked for salt, there was a silence, as though I had insulted someone's mother.

The young chef obviously has talent. I hope that one day he cooks something simply because it tastes good. Until then, go at lunchtime, when a soup, the wonderful bread, and a coffee cost $18. It's the best thing they do, and they seem almost ashamed of it.`,
    qs: [
      ["What is the reviewer's overall opinion of the dinner?", ["It is disappointing for the price", "It is perfect for a large family", "It is simple but satisfying", "It is the best meal available in the city"], 0, "兩人花了 240 美元，回家路上還要去買三明治吃，評價偏低。"],
      ["What does the reviewer suggest about \"a memory of carrot\"?", ["It tasted much too strongly of raw carrot", "It was the best dish of the evening", "There was very little food on the plate", "It reminded her of her childhood"], 2, "the carrot was mostly a memory：紅蘿蔔「幾乎只剩回憶」，諷刺份量少得可憐。"],
      ["What does the reviewer praise?", ["The long descriptions of the food", "The size of the portions", "The lighting and the music", "The bread and the service"], 3, "麵包 superb、服務生 Jonas 很有魅力。燈光、份量和冗長的說明都被批評。"],
      ["What does the reviewer recommend?", ["Asking the chef for more salt", "Having lunch there instead of dinner", "Buying a sandwich before you go", "Waiting until a new chef is hired"], 1, "go at lunchtime：中午去，湯、麵包加咖啡只要 18 美元。"],
    ],
  },
  {
    id: 's61', lv: 4, title: "釣魚郵件測試結果",
    text: `To: All employees
From: Tomasz Wieczorek, IT Security
Subject: About yesterday's "free lunch" email

Dear colleagues,

Yesterday morning, 180 of you received a message offering a free lunch voucher. There was no voucher. The message was a test sent by my team, and I apologize to anyone who skipped breakfast because of it.

Here is what happened. Forty-one people clicked the link, and twelve went on to enter their passwords. On the positive side, twenty-six people reported the message, the first of them within two minutes.

Nobody is in trouble, and I won't be sharing any names. The test exists because real attacks look exactly like this. Notice the clues: the sender's address was misspelled, the message demanded action "within one hour," and the link did not lead to our own website. Urgency is a favorite trick. People who are hurrying don't check.

If you entered your password, please change it today, even though this was only an exercise. If you are ever unsure, use the "Report" button. A false alarm costs us thirty seconds. A real attack could cost us weeks.

Tomasz`,
    qs: [
      ["Why did IT send the \"free lunch\" message?", ["To thank employees for the hard work they had done", "To see how employees would react to a fake email", "To advertise a new restaurant", "To collect everyone's passwords"], 1, "The message was a test sent by my team：是釣魚郵件測試。"],
      ["How many people gave away their passwords?", ["Twenty-six", "One hundred and eighty", "Twelve", "Forty-one"], 2, "twelve went on to enter their passwords：點連結的有 41 人，其中 12 人輸入了密碼。"],
      ["What is mentioned as a sign of a dangerous message?", ["It contains the company's website", "It is written by a colleague", "It is sent early in the morning", "It tells you to act very quickly"], 3, "demanded action \"within one hour\"，而且 Urgency is a favorite trick：催你快點動作就是警訊。"],
      ["What does Tomasz suggest about reporting messages?", ["It is better to report too often than not enough", "Reports should include the names of coworkers", "Only real attacks should be reported", "It takes weeks to check each report"], 0, "誤報只花三十秒，真的攻擊可能要花好幾週，所以有懷疑就回報。"],
    ],
  },
  {
    id: 's62', lv: 4, title: "暫時養一隻導盲犬",
    text: `COULD YOU RAISE A PUPPY AND THEN SAY GOODBYE?

Bright Path Guide Dogs is looking for volunteer families to raise puppies that will one day guide people who are blind. A puppy arrives at your home at eight weeks old and stays for about fourteen months. Your task is not to teach it to guide. Professional trainers will do that later. Your task is to show it the world: buses, crowds, elevators, thunderstorms, and other people's sandwiches.

We cover food and medical costs. You provide time, patience, and a home where someone is present for most of the day. You must also attend a class every two weeks. Previous experience with dogs is helpful but not essential.

The question we hear most often is, "How can you give the dog up?" Honestly, it's hard, and nearly everyone cries. But about a year later, you'll be invited to meet the person your dog now works with. Most families tell us that this is the moment when it all makes sense. More than half of them ask for another puppy.

Not every dog becomes a guide. Those that don't are offered first to the families who raised them.`,
    qs: [
      ["What is the main responsibility of the volunteer families?", ["To help puppies get used to everyday situations", "To find new owners for older dogs", "To pay for the puppies' food and medical treatment", "To teach puppies how to guide people"], 0, "Your task is to show it the world：讓小狗熟悉公車、人群、電梯等日常環境。"],
      ["What is required of volunteers?", ["Living near a training center", "Buying the dog's food", "Having owned a dog before", "Going to regular classes"], 3, "You must also attend a class every two weeks：每兩週上一次課。養狗經驗有幫助但不是必要。"],
      ["The word 'essential' in paragraph 2 is closest in meaning to", ["unusual", "necessary", "expensive", "enough"], 1, "not essential＝不是必要條件。"],
      ["What might happen if a dog does not become a guide?", ["It would live at the training center", "It would be trained again for a year", "The family that raised it could keep it", "The family would have to pay for it"], 2, "offered first to the families who raised them：會先問原來養牠的家庭要不要收養。"],
    ],
  },
  {
    id: 's63', lv: 4, title: "別丟，修理看看",
    text: `In 2009, a Dutch journalist named Martine Postma organized an unusual event in Amsterdam. She invited people to bring their broken belongings to a public place, where volunteers would help repair them for free. The "repair café" was born, and thousands of them now exist around the world.

The atmosphere is somewhere between a hospital and a party. You register at the door and describe the patient: a lamp, a zipper, a toaster that burns everything. Then you wait, with coffee, until a volunteer is free. The important rule is that you don't simply hand over the object and leave. You sit beside the volunteer and take part.

Not everything can be saved. Some products are glued shut, and spare parts can cost more than a new machine. Volunteers say that such cases are useful too, because owners begin to ask better questions before they buy.

Organizers like to weigh what they have kept out of the trash. But regular visitors often mention something that can't be put on a scale: an afternoon with neighbors they would otherwise never have met.`,
    qs: [
      ["What is the article mainly about?", ["Events where people fix things together", "A café that sells used furniture", "A hospital that welcomes volunteers", "The history of coffee in Amsterdam"], 0, "介紹 repair café：大家聚在一起、由志工協助修東西的活動。"],
      ["What are visitors expected to do?", ["Bring their own tools and parts", "Pay for the volunteer's time", "Join in the repair work", "Leave their things and come back later"], 2, "You sit beside the volunteer and take part：要坐在旁邊一起動手。"],
      ["What does \"the patient\" refer to in paragraph 2?", ["A person who waits calmly", "A sick visitor", "A tired volunteer", "A broken object"], 3, "作者把活動比喻成醫院，the patient（病人）就是壞掉的檯燈、拉鍊、烤麵包機。"],
      ["According to regular visitors, what is another benefit of the events?", ["Losing weight by staying active", "Getting to know people who live nearby", "Finding cheap machines to buy", "Learning how to run a small repair business"], 1, "an afternoon with neighbors they would otherwise never have met：認識平常不會碰到的鄰居。"],
    ],
  },
  {
    id: 's64', lv: 4, title: "遺失行李的保險理賠",
    text: `From: Claims Department, Northstar Travel Insurance
To: Ms. Leila Haddou
Re: Claim 77-3041

Dear Ms. Haddou,

We have reviewed your claim for the suitcase that failed to arrive with your flight to Lisbon on October 2.

We are pleased to approve the following:
- Clothing and toiletries bought during the delay: $185 (receipts received)
- The suitcase and its contents: $900, the maximum under your plan

Unfortunately, we cannot cover the camera, which you valued at $650. As stated in Section 5 of your policy, electronic devices are covered only when they are packed in carry-on luggage.

Before we can release the payment, we still need one document: a letter from the airline confirming that the suitcase is officially considered lost. Airlines usually issue this after 21 days. Please forward it to us by December 15.

If the suitcase is found after you have been paid, you must inform us. You would keep the $185, but the $900 would have to be returned.

If you disagree with this decision, you may request a review within 30 days.

Sincerely,
Peter Lindgren`,
    qs: [
      ["What is the main purpose of the letter?", ["To apologize for a late flight", "To sell a new insurance plan", "To announce that a suitcase has been found", "To explain a decision about a claim"], 3, "We have reviewed your claim：說明哪些賠、哪些不賠、還缺什麼文件。"],
      ["Why will the company not pay for the camera?", ["It was packed in the suitcase", "It was bought during the trip", "It cost more than $900", "There was no receipt for it"], 0, "電子產品只有放在手提行李（carry-on luggage）才理賠，可見相機放在託運行李裡。"],
      ["What must Ms. Haddou do to receive the money?", ["Buy a new suitcase", "Request a review of the decision", "Send a letter from the airline", "Return the clothing she bought"], 2, "we still need one document：航空公司確認行李遺失的信。"],
      ["If the suitcase is found after payment, how much could Ms. Haddou keep?", ["$650", "$185", "$900", "$1,085"], 1, "You would keep the $185, but the $900 would have to be returned：只能保留延誤期間買衣物的 185 美元。"],
    ],
  },
  {
    id: 's65', lv: 5, title: "失敗的藥，成功的顏色",
    text: `In 1856, an eighteen-year-old chemistry student named William Perkin spent his Easter holiday trying to save lives. His teacher had suggested that quinine, the standard treatment for malaria at the time, might be produced artificially from coal tar, a sticky waste product of the gas industry. Working in a simple laboratory at his family's London home, Perkin failed completely. All he had to show for his efforts was a dark sludge.

A more sensible student would have washed out the flask and started again. Perkin noticed, however, that when he tried to clean it with alcohol, the liquid turned a brilliant purple. He dipped a piece of silk into it. The color neither washed out nor faded in the light.

Until then, purple dyes had been costly, and many of them faded with time. Perkin left college, persuaded his father to invest the family's savings, and built a factory. Within a few years, his "mauve" was the height of fashion.

The consequences went far beyond clothing. By demonstrating that chemistry could be profitable, Perkin helped give birth to an entire industry, one that would eventually produce medicines as well. In a roundabout way, then, he may have reached his original goal after all.`,
    qs: [
      ["What is the main point of the passage?", ["Fashion has always depended on science", "Natural dyes are superior to artificial ones", "A failed experiment had far-reaching effects", "Students should not work without a teacher"], 2, "原本想做藥卻失敗，意外得到紫色染料，還帶動整個化學工業。"],
      ["What does the writer imply by \"A more sensible student\"?", ["Perkin was the weakest student in his class", "Perkin had cleaned the flask incorrectly", "Perkin should have followed his father's advice", "Perkin's curiosity mattered more than good sense"], 3, "「比較理智的學生」會洗掉重來；正因為 Perkin 沒有這麼做，才有這個發現，是反話式的稱讚。"],
      ["What was an advantage of the new color?", ["It lasted well when exposed to water and light", "It could be made from fresh flowers in any season", "It was darker than any other purple", "It was safe to use as a medicine"], 0, "The color neither washed out nor faded in the light：不掉色也不褪色。"],
      ["What does the last sentence suggest?", ["He had planned to sell dyes from the beginning", "His work indirectly contributed to the making of medicines", "He finally succeeded in producing quinine", "He regretted having chosen a career in business over science"], 1, "roundabout＝繞了一圈。他想做藥，雖然自己沒做成，但他帶動的產業後來做出了藥。"],
    ],
  },
  {
    id: 's66', lv: 5, title: "履歷交給演算法",
    text: `OPINION: The Résumé Nobody Read

A friend of mine, a warehouse supervisor with twenty years' experience, recently applied for forty jobs. Thirty-one rejections arrived within minutes, several of them after midnight. She is fairly sure that no human being ever saw her name.

I am not nostalgic for the old way. Human recruiters get tired, favor people who resemble themselves, and have bad days like everyone else. Software, its defenders say, is at least consistent. That is true, but consistency is a virtue only if the rule being applied is a good one. A system that learns from past hiring decisions will faithfully reproduce whatever was wrong with them, and it will do so ten thousand times a day.

What troubles me most is the silence. When a person turned you down, you could at least ask why. My friend's software-generated letters thanked her for her "interest" and offered no reason, presumably because nobody at the company knew it either.

I propose a modest rule: if a machine rejects you, someone must be able to explain the decision in one plain sentence. A company that cannot produce that sentence has not automated its judgment. It has abandoned it.`,
    qs: [
      ["What is the writer's main argument?", ["Companies should be able to explain automated rejections", "Human recruiters are always fairer than computer programs", "Applicants should send fewer applications", "Software should never be used in hiring"], 0, "最後一段的主張：機器拒絕了你，就要有人能用一句話說明原因。作者並沒有反對使用軟體。"],
      ["Why does the writer mention that some rejections came after midnight?", ["To criticize her friend for applying late", "To show how hard recruiters work", "To prove that the company is overseas", "To suggest that they were sent automatically"], 3, "半夜、幾分鐘內就回覆，暗示根本沒有人看過履歷。"],
      ["What concern does the writer raise about systems that learn from past decisions?", ["They work more slowly than people do", "They repeat earlier mistakes on a large scale", "They favor applicants who have very little experience", "They change their rules too frequently"], 1, "will faithfully reproduce whatever was wrong with them … ten thousand times a day：把過去的偏差大量複製。"],
      ["The word 'modest' in the last paragraph is closest in meaning to", ["shy", "old-fashioned", "not extreme", "secret"], 2, "a modest rule＝要求不高、不過分的規定。modest 也有「謙虛」的意思，但用在規定上不是形容人害羞。"],
    ],
  },
  {
    id: 's67', lv: 5, title: "給股東的一封壞消息",
    text: `Dear Shareholders,

It would be tempting to begin this letter with our record sales. I will begin instead with the mistake.

Two years ago, Fernhill Outdoor acquired a chain of eleven camping stores, a purchase I championed. I believed that owning shops would bring us closer to our customers. What it brought us closer to was other people's rent. The stores lost $6.2 million last year. In March, we closed seven of them, and the remaining four will operate as repair centers and showrooms.

The rest of the business is in good health. Revenue from tents and backpacks rose by 14 percent, and our repair program, which some analysts dismissed as a public relations exercise, turned a profit for the first time. Customers who have had an item repaired are twice as likely to buy from us again.

In light of these results, the board will not be paying executive bonuses this year, beginning with mine. The dividend remains unchanged.

You are entitled to ask what we have learned. My answer is this: we are good at making things that last, and we should be slower to buy things that don't.

Sincerely,
Harriet Vance
Chief Executive Officer`,
    qs: [
      ["What is the main purpose of the letter?", ["To take responsibility for a poor decision and report on results", "To ask shareholders to approve the purchase of new stores", "To persuade customers to repair their old equipment", "To announce the immediate resignation of the chief executive officer"], 0, "開頭就說 I will begin instead with the mistake，承認收購失敗，並報告公司現況。"],
      ["What does the phrase \"other people's rent\" suggest about the stores?", ["They were located too close together", "They were rented out for a profit", "They were expensive to operate", "They were owned by customers"], 2, "諷刺說法：沒有更貼近顧客，倒是背了一堆店租，也就是開銷很大。"],
      ["What is indicated about the repair program?", ["It has lost money again this year", "It is available only to shareholders", "It will be closed along with seven stores", "It performed better than some experts had expected"], 3, "有分析師認為只是做公關，結果 turned a profit for the first time：第一次賺錢。"],
      ["The word 'dismissed' in paragraph 3 is closest in meaning to", ["described in great detail", "regarded as unimportant", "allowed to leave early", "removed from a position"], 1, "dismiss 除了「解僱」，也有「不當一回事」的意思。分析師認為維修服務只是做公關，沒有認真看待。"],
    ],
  },
  {
    id: 's68', lv: 5, title: "把高架道路變回河",
    text: `For decades, an elevated highway carried traffic across central Seoul, more than 100,000 cars a day by the end. Beneath it, buried under concrete, lay a stream called the Cheonggyecheon. In 2003, the city took an extraordinary step: instead of repairing the aging highway, it began to tear it down and bring the stream back into the open. The project, nearly six kilometers long, was completed in 2005.

Many people had predicted gridlock. It did not materialize on the scale they had feared, partly because the city improved its bus system at the same time and partly because some drivers changed their habits. Researchers have also recorded lower summer temperatures along the stream than on nearby roads, and visitors have come in large numbers.

The project is not beyond criticism. Because the stream no longer had a reliable flow of its own, most of its water has to be pumped in, at considerable expense, and some environmentalists question how natural it really is. Many street vendors were also displaced.

Even so, planners from around the world continue to visit. What they come to see is perhaps less a stream than a proof: that a city can change its mind.`,
    qs: [
      ["What is the passage mainly about?", ["The history of bus travel in Seoul", "The reasons tourists prefer walking to driving", "The benefits and drawbacks of an urban project", "The dangers of building highways over water"], 2, "先講拆高架橋、讓溪流重見天日的好處，再談批評，正反都有。"],
      ["According to the passage, what helped prevent serious traffic problems?", ["A ban on private cars", "A second highway nearby", "A new bridge over the stream", "Better public transportation"], 3, "the city improved its bus system at the same time：同時改善公車系統，也有駕駛改變習慣。"],
      ["Why do some environmentalists criticize the stream?", ["It has made the surrounding streets hotter", "Its water does not flow there naturally", "It attracts too few visitors", "Its water is too dirty for fish"], 1, "most of its water has to be pumped in：水大多靠抽水機送進來，不是自然流動的，所以有人質疑它算不算天然的溪流。"],
      ["The word 'materialize' in paragraph 2 is closest in meaning to", ["actually happen", "become expensive", "end suddenly", "gradually improve"], 0, "materialize＝成真、真的發生。大家擔心的大塞車並沒有真的發生到那種程度。"],
    ],
  },
  {
    id: 's69', lv: 5, title: "口譯員的停頓",
    text: `In eleven years as an interpreter, Noor had never invented a sentence. She was proud of that. Words went in through her ears and came out of her mouth, and whatever happened between the two parties was not her concern.

The negotiation had lasted nine hours. Mr. Castellan, who owned the land, and Ms. Ito, who wanted to build on it, had stopped looking at each other. At last Mr. Castellan muttered something, more to the table than to anyone in the room.

Noor hesitated. Literally, he had said, "My father planted those olive trees, and she talks about them as if they were furniture." It was not meant to be translated. It was, however, the first honest thing anyone had said since lunch.

She translated it, word for word.

Ms. Ito put down her pen. Then she asked how old the trees were. Sixty years, he said. She turned her drawing around, studied it, and slowly moved the parking lot to the other side with a single line.

The agreement was signed before dinner. In the taxi, Noor went over the day in her head, looking for errors. She had not invented a sentence. She had merely declined to lose one.`,
    qs: [
      ["What had been preventing an agreement?", ["One side did not understand what the trees meant to the other", "Mr. Castellan wanted to build a parking lot himself", "The interpreter had translated several sentences incorrectly", "Ms. Ito was unwilling to pay the price that was asked for the land"], 0, "地主生氣的是對方把父親種的橄欖樹講得像家具；對方一知道，馬上改圖，協議就簽成了。"],
      ["Why did Noor hesitate?", ["She did not know the word for \"olive\"", "She was too tired to continue after nine hours of work", "The remark had not been intended for the other side", "She thought that the remark was untrue"], 2, "It was not meant to be translated：那句話是自言自語，不是要說給對方聽的。"],
      ["The word 'muttered' in paragraph 2 is closest in meaning to", ["wrote down quickly", "shouted angrily", "asked very politely", "said in a low voice"], 3, "mutter＝低聲嘟囔。後面說 more to the table than to anyone in the room：像是對著桌子自言自語。"],
      ["What does the last sentence mean?", ["Noor had forgotten part of the conversation", "Noor chose not to leave out something important", "Noor made up her mind to stop working as an interpreter", "Noor regretted having spoken at all"], 1, "declined to lose one：她沒有編造句子，只是「不願意漏掉一句」，也就是選擇照實翻出來。"],
    ],
  },
  {
    id: 's70', lv: 5, title: "沒有飛回來的飛機",
    text: `As the story is usually told, American officers in the Second World War wanted to add armor to their bombers. Armor is heavy, so it could be placed only where it mattered most. The planes that returned from missions had far more bullet holes in the body and wings than in the engines. The natural conclusion was to strengthen the areas with the most damage.

Abraham Wald, a statistician who had moved to the United States from Europe, saw the problem from the opposite direction. The officers were examining only the planes that had made it home. Holes in the wings showed where a plane could be hit and still fly. If few returning planes had damaged engines, it was because planes hit in the engine rarely returned. The armor belonged where the holes were not. Historians doubt some details of the story, but the reasoning is sound.

The officers' error, now known as survivorship bias, is remarkably common. We study successful entrepreneurs who left school early and overlook the many who did the same and failed. We admire old buildings and conclude that everything used to be better made, forgetting that the poorly made ones collapsed long ago.

The habit worth acquiring is simple to describe and difficult to practice. Whenever the evidence looks convincing, ask what is missing from the room.`,
    qs: [
      ["What is the passage mainly about?", ["The design of modern passenger aircraft", "The best way to repair old buildings", "A mistake caused by looking only at survivors", "The career of an entrepreneur who left school"], 2, "主題是 survivorship bias（倖存者偏差）：只看留下來的，忽略消失的。"],
      ["Why did few returning planes have holes in their engines?", ["The engines were already covered with armor", "The enemy did not aim at the engines", "The officers forgot to examine that part of the planes", "Planes that were hit there usually did not come back"], 3, "planes hit in the engine rarely returned：引擎中彈的飛機大多回不來。"],
      ["Why does the writer mention old buildings?", ["To argue that old methods are superior", "To give another example of the same error", "To explain where the planes were kept", "To describe the damage caused by war"], 1, "我們只看到留下來的好房子，忘了蓋得差的早就倒了，是同一種偏差的例子。"],
      ["What does \"ask what is missing from the room\" advise readers to do?", ["Consider the evidence they cannot see", "Check whether any documents were stolen", "Avoid making decisions based on evidence", "Invite more people to their meetings"], 0, "證據看起來很有力時，要想想「沒出現的資料」是什麼。"],
    ],
  },
  {
    id: 's71', lv: 5, title: "軟體服務合約節錄",
    text: `SERVICE AGREEMENT (excerpt)

4. Availability. The Provider shall make the Service available at least 99.5 percent of the time in each calendar month. Maintenance announced at least 48 hours in advance shall not be counted as downtime.

5. Credits. Should availability fall below this level, the Customer may claim a credit of 10 percent of the monthly fee. Claims must be submitted in writing within 15 days of the end of the month concerned. Credits shall be applied to the following invoice and may not be exchanged for cash.

6. Customer Data. All data entered by the Customer remains the property of the Customer. Upon termination, the Provider shall keep the data available for 60 days, after which it shall be deleted.

7. Renewal. This Agreement renews automatically for successive periods of twelve months unless either party gives written notice at least 90 days before the end of the current period.

8. Price Changes. The Provider may raise the monthly fee only at the time of renewal and shall inform the Customer no fewer than 120 days in advance. Any increase above 5 percent entitles the Customer to terminate this Agreement at any time within the first 60 days of the renewed period, without penalty.`,
    qs: [
      ["What must a customer do to receive a credit?", ["Call the provider within 48 hours", "Cancel the agreement first", "Pay the next invoice early", "Make a written request in time"], 3, "Claims must be submitted in writing within 15 days：要在當月結束後 15 天內以書面提出。"],
      ["Which situation would NOT count as downtime?", ["An unexpected problem at midnight", "Maintenance announced only one hour earlier", "Maintenance announced three days earlier", "A failure that lasts all weekend"], 2, "至少 48 小時前公告的維護不算停機，三天前公告符合。"],
      ["What happens if neither side takes any action before the current period ends?", ["The agreement ends after 60 days", "The agreement continues for another year", "The monthly fee goes down", "The customer's data is deleted"], 1, "renews automatically for successive periods of twelve months：自動續約十二個月。"],
      ["A customer's fee is raised by 8 percent at renewal. What may the customer do?", ["End the agreement during the first 60 days without paying a penalty", "Demand 120 more days to consider whether to accept the new price", "Exchange any credits for cash within 15 days of receiving the invoice", "Continue to pay the previous fee until the end of the renewed period"], 0, "漲幅超過 5%，續約後 60 天內可以隨時解約，不用付違約金。"],
    ],
  },
  {
    id: 's72', lv: 5, title: "帶著時間出海",
    text: `For centuries, sailors could work out how far north or south they were by measuring the height of the sun or the stars. East and west were another matter. Because the Earth turns fifteen degrees every hour, a captain who knew both the local time and the time at his home port could calculate the difference in longitude. The trouble was that no clock could keep accurate time on a rolling, damp, and constantly moving ship.

In 1714, after a series of disasters at sea, the British government offered a prize of up to £20,000, an enormous sum, for a solution. Many astronomers assumed that the answer would be found in the sky. John Harrison, a self-taught clockmaker, believed that it could be found in a box.

He devoted about forty years to the problem. His first three sea clocks were large and ingenious, and none of them satisfied him. The fourth resembled an oversized pocket watch. On a voyage to Jamaica that began in 1761, it lost only about five seconds.

The officials in charge were reluctant to believe it, demanding further tests and withholding much of the money. Harrison was eighty when he finally received the last large payment for his work.`,
    qs: [
      ["What is the passage mainly about?", ["A competition between two captains in the British navy", "The long struggle to solve a problem of navigation", "The invention of the first pocket watch", "The discovery of a new route to Jamaica"], 1, "主題是哈里森花了約四十年做出航海鐘，解決在海上測經度的難題。"],
      ["Why was it difficult to use clocks to find longitude?", ["They were too expensive for the navy", "Sailors did not know how to read them", "Conditions at sea made them inaccurate", "The Earth turns at different speeds"], 2, "no clock could keep accurate time on a rolling, damp, and constantly moving ship：船會搖晃又潮濕，鐘走不準。"],
      ["What does \"it could be found in a box\" mean?", ["The plans had been hidden by astronomers", "Sailors should measure the sun from indoors", "The prize money was kept in a safe place", "A mechanical device could solve the problem"], 3, "相對於「答案在天上」，box 指的是鐘：用機械時鐘就能解決。"],
      ["What is suggested about the officials?", ["They were unwilling to reward Harrison promptly", "They preferred his first three clocks", "They secretly built a more accurate clock of their own", "They supported Harrison from the beginning"], 0, "reluctant to believe it … withholding much of the money：不肯相信、扣住獎金，拖到他八十歲才拿到最後一大筆錢。"],
    ],
  },
];
