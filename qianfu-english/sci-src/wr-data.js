/* ==================== 寫作小鎮 Writing：題庫 ====================
   來源：千賦 12/02 批改過的作文（83 分）、評分表、Language Use Word List（考卷上會印）。
   題目 id 永久不變；b＝第幾棟；core＝蓋樓時一定會出的題（其他留給再練、錯題加練、通行證考試）；mine＝他作文裡真的錯過的
   k：cut 切句子、cap 點大寫、pick 選一個、spot 找錯改錯、order 排句子、type 打出正確句子、stack 排樓層、fix 紅筆偵探 */
const WR_EXAM=new Date(2026,11,29);
const WR_WORDS=[["心情（開心）","人的感受",["amazed","cheerful","delighted","excited","glad","lucky","peaceful","thrilled"]],
  ["心情（不好）","人的感受",["bored","lonely","nervous","scared","sick","tired","upset","worried"]],
  ["形容事情","節日、旅行怎麼樣",["amazing","crowded","exciting","fun","memorable","special","unforgettable","wonderful"]]];
const WR_ZH={amazed:"很驚喜的",cheerful:"開心有活力的",delighted:"非常高興的",excited:"（人）感到興奮的",glad:"高興的",lucky:"幸運的",peaceful:"平靜的",thrilled:"超級興奮的",
  bored:"（人）覺得無聊的",lonely:"寂寞的",nervous:"緊張的",scared:"害怕的",sick:"不舒服的",tired:"累的",upset:"難過、不高興的",worried:"擔心的",
  amazing:"（事情）很棒、令人驚喜的",crowded:"擠滿人的",exciting:"（事情）令人興奮的",fun:"好玩的",memorable:"值得記住的",special:"特別的",unforgettable:"難忘的",wonderful:"很棒的"};
/* 八層樓：每一層＝一句話 */
const WR_FLOORS=[
  {ic:"⭐",zh:"我最喜歡什麼",q:"What is your favorite …?",f:"My favorite ___ is ___."},
  {ic:"📅",zh:"什麼時候＋在哪裡",q:"When and where is it celebrated?",f:"We celebrate it at ___ in / on ___."},
  {ic:"👕",zh:"穿什麼、帶什麼",q:"What do people usually wear or bring?",f:"People usually wear ___ and bring ___."},
  {ic:"🎉",zh:"做什麼活動",q:"What activities or events happen?",f:"During ___, people ___ and ___."},
  {ic:"✨",zh:"一件特別的事",q:"What is one special thing people do?",f:"A special thing people do is ___."},
  {ic:"❤️",zh:"最喜歡的部分＋為什麼",q:"What is your favorite part? Why?",f:"My favorite part is ___ing because ___."},
  {ic:"😀",zh:"大家的心情",q:"How do people feel or act?",f:"People feel ___ and ___."},
  {ic:"💭",zh:"我的心情",q:"How do you feel about it?",f:"I feel ___ because ___ is ___."}];
const WR_B=[
 {ic:"🚉",name:"句點車站",en:"Periods & Capitals",min:5,goal:"一句話講完，點句點；下一句開頭大寫",
  les:[{say:"一句話就像一列火車。",h:'<div class="wrtrain"><b>We</b><i>celebrate</i><i>it</i><i>at</i><i>home</i></div>'},
       {say:"講完一件事，火車要進站：點一個句點！",h:'<div class="wrtrain"><b>We</b><i>celebrate</i><i>it</i><i>at</i><i>home</i><u class="pop">.</u></div>'},
       {say:"下一列火車的車頭，一定是大寫。",h:'<div class="wrtrain"><b>We</b><i>celebrate</i><i>it</i><i>at</i><i>home</i><u>.</u></div><div class="wrtrain in"><b class="pop">P</b><i>eople</i><i>sing</i><i>songs</i><u>.</u></div>'},
       {say:"怎麼知道講完了？又出現新的「誰＋做什麼」，就是下一列車。",h:'<div class="wrbig">🚂 誰 ＋ 做什麼 ＋ <span class="r">.</span><br>🚂 誰 ＋ 做什麼 ＋ <span class="r">.</span></div>'}]},
 {ic:"🧦",name:"襪子工廠",en:"Plurals & the",min:5,goal:"兩個以上加 s；Christmas 前面不加 the",
  les:[{say:"一隻襪子 sock，很多隻要加 s：socks！",h:'<div class="wrbig">🧦 sock<br>🧦🧦🧦 sock<span class="r pop">s</span></div>'},
       {say:"衣服要寫 clothes。cloth 是「一塊布」！",h:'<div class="wrbig">🧻 cloth = 布<br>👕👖 cloth<span class="r pop">es</span> = 衣服</div>'},
       {say:"節日和人名自己就很有名，不用 the。",h:'<div class="wrbig"><s class="pop">the</s> Christmas 🎄<br><s class="pop">the</s> Santa Claus 🎅</div>'},
       {say:"只有後面還有東西，才可以用 the：the Christmas tree。",h:'<div class="wrbig">the Christmas <span class="r">tree</span> 🎄 ✓</div>'}]},
 {ic:"🔧",name:"動詞車庫",en:"Verbs",min:5,goal:"每年都做的事用現在式；My favorite part is 後面加 ing",
  les:[{say:"每年都會做的事，用現在式。不要 ed，也不要 will。",h:'<div class="wrbig">🔁 每年 → We <span class="r">celebrate</span><br><s>celebrated</s>　<s>will celebrate</s></div>'},
       {say:"只有一個人（他、她、Santa），動作要加 s。",h:'<div class="wrbig">👥 People put gifts.<br>🎅 Santa put<span class="r pop">s</span> gifts.</div>'},
       {say:"My favorite part is 後面的動作，要穿上 ing。",h:'<div class="wrbig">My favorite part is<br>decorat<span class="r pop">ing</span> the tree.</div>'},
       {say:"題目如果是「去過的那一次」，才用過去式。",h:'<div class="wrbig">✈️ My First Trip → We <span class="r">went</span></div>'}]},
 {ic:"☕",name:"心情咖啡館",en:"Feelings",min:5,goal:"人用 ed，事情用 ing；考卷字表挑 5 個",
  les:[{say:"人的心情，用 ed。",h:'<div class="wrbig">🧒 I feel excit<span class="r pop">ed</span>.</div>'},
       {say:"事情好不好玩，用 ing。",h:'<div class="wrbig">🎢 Christmas is excit<span class="r pop">ing</span>.</div>'},
       {say:"考卷會印字表，要用 5 個不一樣的字，少一個扣 2 分。",h:'<div class="wrbig">📋 5 個字 = 10 分<br><small>上次用 2 個，只拿到 4 分</small></div>'},
       {say:"固定放在這幾句，就一定夠 5 個！",h:'<div class="wrslots"><div>第 5 句 A <b>special</b> thing …</div><div>第 6 句 … because it is <b>fun</b></div><div>第 7 句 People feel <b>excited</b> and <b>cheerful</b></div><div>第 8 句 I feel <b>lucky</b> because … is <b>wonderful</b></div></div>'}]},
 {ic:"🏢",name:"八層大樓",en:"8 Sentences",min:6,goal:"換什麼題目都一樣：8 層樓，一層一句",
  les:[{say:"一篇作文就是一棟八層樓，一層寫一句。",h:'<div class="wrtower" data-n="8"></div>'},
       {say:"口訣：最愛、時地、穿帶、活動，特別、因為、大家、我！",h:'<div class="wrbig">最愛 → 時地 → 穿帶 → 活動<br>→ 特別 → 因為 → 大家 → 我</div>'},
       {say:"第 2 層要寫兩個：時間和地點。上次漏了時間！",h:'<div class="wrbig">📍 at home <span class="r">＋</span> 📅 on October 31</div>'},
       {say:"第 6 層一定要有 because。上次漏了為什麼！",h:'<div class="wrbig">❤️ My favorite part is …<br><span class="r pop">because</span> it is fun.</div>'}]},
 {ic:"🕵️",name:"紅筆偵探社",en:"Fix My Essay",min:6,goal:"把上次的作文，一句一句改正確",
  les:[{say:"偵探出動！這是你上次寫的作文，老師用紅筆改了好多地方。",h:'<div class="wrbig">📄 🔍 🕵️</div>'},
       {say:"點出錯的字，再選對的。看看你能不能比紅筆還快！",h:'<div class="wrbig">🖊️ <s>cloth</s> → <span class="r">clothes</span></div>'}]},
 {ic:"🏗️",name:"造句工地",en:"New Topic",min:10,goal:"換新題目，一層一層蓋出一整篇"},
 {ic:"🏆",name:"作文考場",en:"Mock Exam",min:25,goal:"抽新題目，自己寫 8 句，看能拿幾分"}];

const WRQ_LIST=[
/* ---- 1 句點車站 ---- */
{id:"a1",b:0,k:"cut",core:1,mine:1,t:"兩句黏在一起",s:"We celebrate this festival in our house. People usually wear green and red clothes.",zh:"我們在家裡慶祝這個節日。大家通常穿綠色和紅色的衣服。",why:"People 是新的「誰」，前面要先點句點。"},
{id:"a2",b:0,k:"cut",core:1,mine:1,t:"三句黏在一起",s:"Santa Claus puts gifts in our socks. Many people put socks in their houses. My favorite part is decorating the Christmas tree.",zh:"聖誕老人把禮物放進襪子。很多人在家裡放襪子。我最喜歡的部分是裝飾聖誕樹。",why:"Santa Claus、Many people、My favorite part 是三個開頭，所以有三句。"},
{id:"a3",b:0,k:"cap",core:1,mine:1,t:"句首、節日大寫",s:"My favorite Western festival is Halloween.",zh:"我最喜歡的西方節日是萬聖節。",why:"句子開頭、Western、節日名字都要大寫。"},
{id:"a4",b:0,k:"cut",core:1,mine:1,t:"People 前面的句點",s:"People feel excited during Christmas. I feel lucky.",zh:"聖誕節大家很興奮。我覺得很幸運。",why:"I 是新的開頭，前面要點句點。"},
{id:"a5",b:0,k:"cap",core:1,t:"月份大寫",s:"We celebrate Christmas on December 25.",zh:"我們在 12 月 25 日慶祝聖誕節。",why:"句首、節日、月份都要大寫。"},
{id:"a6",b:0,k:"pick",core:1,t:"整句寫對",q:"哪一個寫對了？",o:["People sing songs. They eat cake.","People sing songs they eat cake.","people sing songs. they eat cake."],why:"每句有句點，每句開頭大寫。"},
{id:"a7",b:0,k:"cut",core:1,t:"萬聖節三句",s:"Halloween is on October 31. Children wear funny costumes. They knock on doors.",zh:"萬聖節在 10 月 31 日。小孩穿好笑的服裝。他們去敲門。",why:"Halloween、Children、They 是三個開頭。"},
{id:"a8",b:0,k:"type",core:1,mine:1,t:"打出兩句",bad:"people feel excited they sing songs",good:["People feel excited. They sing songs."],zh:"大家很興奮。他們唱歌。（要變成兩句）",why:"兩句話，兩個大寫、兩個句點。"},
{id:"a9",b:0,k:"cap",t:"人名、國家大寫",s:"Many children in Taiwan love Santa Claus.",zh:"很多台灣的小孩喜歡聖誕老人。",why:"句首、國家、人名都要大寫。"},
{id:"a10",b:0,k:"cut",t:"感恩節兩句",s:"My family eats turkey at home. We say thank you to each other.",zh:"我們家在家裡吃火雞。我們互相說謝謝。",why:"We 是新的開頭。"},
{id:"a11",b:0,k:"pick",t:"句點位置",q:"哪一個寫對了？",o:["We play games. My favorite part is singing.","We play games my favorite part is singing.","We play games my favorite. Part is singing."],why:"「We play games」講完了，先點句點，再寫 My favorite part。"},
{id:"a12",b:0,k:"type",t:"打出大寫",bad:"we celebrate halloween in october",good:["We celebrate Halloween in October."],zh:"我們在十月慶祝萬聖節。",why:"句首、節日、月份大寫，最後要有句點。"},
/* ---- 2 襪子工廠 ---- */
{id:"b1",b:1,k:"pick",core:1,mine:1,t:"clothes",s:"People wear red and green ___.",o:["clothes","cloth","clothe"],zh:"大家穿紅色和綠色的衣服。",why:"cloth 是布，clothes 才是衣服。"},
{id:"b2",b:1,k:"pick",core:1,mine:1,t:"presents",s:"They give each other ___.",o:["presents","present","a presents"],zh:"他們互相送禮物。",why:"不只一個禮物，要加 s。"},
{id:"b3",b:1,k:"pick",core:1,mine:1,t:"socks",s:"Santa Claus puts gifts in our ___.",o:["socks","sock","a sock"],zh:"聖誕老人把禮物放進我們的襪子。",why:"我們有好多隻襪子，要加 s。"},
{id:"b4",b:1,k:"pick",core:1,mine:1,t:"不加 the",s:"People sing songs during ___.",o:["Christmas","the Christmas"],zh:"大家在聖誕節唱歌。",why:"節日名字前面不加 the。"},
{id:"b5",b:1,k:"spot",core:1,mine:1,t:"The Santa Claus",s:"The Santa Claus puts gifts in our socks.",w:0,fix:["（拿掉）","A","An"],good:"Santa Claus puts gifts in our socks.",zh:"聖誕老人把禮物放進我們的襪子。",why:"Santa Claus 是人名，前面不加 the。"},
{id:"b6",b:1,k:"spot",core:1,mine:1,t:"houses",s:"Many people put socks in their house.",w:6,fix:["houses.","housees.","a house."],good:"Many people put socks in their houses.",zh:"很多人在他們的家裡放襪子。",why:"很多人有很多間房子 → houses。"},
{id:"b7",b:1,k:"order",core:1,mine:1,t:"give each other",s:"People give each other presents.",zh:"大家互相送禮物。",why:"give ＋ each other（給誰）＋ presents（給什麼）。"},
{id:"b8",b:1,k:"order",core:1,mine:1,t:"everywhere 的位置",s:"Many people put socks everywhere in their houses.",alt:["Many people put socks in their houses everywhere."],zh:"很多人在家裡到處放襪子。",why:"先說「到處」everywhere，再說「在他們家裡」。"},
{id:"b9",b:1,k:"type",core:1,t:"costumes、不加 the",bad:"Children wear funny costume during the Halloween.",good:["Children wear funny costumes during Halloween."],zh:"萬聖節時小孩穿好笑的服裝。",why:"很多小孩、很多套 → costumes；Halloween 前不加 the。"},
{id:"b10",b:1,k:"pick",t:"I love Halloween",s:"I love ___.",o:["Halloween","the Halloween","a Halloween"],zh:"我愛萬聖節。",why:"節日名字前面不加 the。"},
{id:"b11",b:1,k:"pick",t:"the Christmas tree",s:"We decorate ___.",o:["the Christmas tree","the Christmas"],zh:"我們裝飾聖誕樹。",why:"後面有 tree，才可以用 the。"},
{id:"b12",b:1,k:"spot",t:"eggs",s:"Children look for egg in the park.",w:3,fix:["eggs","a eggs","egges"],good:"Children look for eggs in the park.",zh:"小孩在公園找彩蛋。",why:"找很多顆蛋 → eggs。"},
{id:"b13",b:1,k:"type",t:"presents",bad:"We give each other present.",good:["We give each other presents."],zh:"我們互相送禮物。",why:"不只一個禮物，要加 s。"},
{id:"b14",b:1,k:"spot",t:"during the Easter",s:"We paint eggs during the Easter.",w:4,fix:["（拿掉）","a","an"],good:"We paint eggs during Easter.",zh:"我們在復活節畫彩蛋。",why:"Easter 是節日名字，不加 the。"},
/* ---- 3 動詞車庫 ---- */
{id:"c1",b:2,k:"pick",core:1,mine:1,t:"celebrate",s:"We ___ this festival every year.",o:["celebrate","celebrated","will celebrate"],zh:"我們每年都慶祝這個節日。",why:"每年都做 → 現在式，不加 ed。"},
{id:"c2",b:2,k:"pick",core:1,mine:1,t:"puts",s:"Every year, Santa Claus ___ gifts in our socks.",o:["puts","put","putting"],zh:"每年，聖誕老人把禮物放進我們的襪子。",why:"只有 Santa 一個人、每年都做 → puts。"},
{id:"c3",b:2,k:"pick",core:1,mine:1,t:"decorating",s:"My favorite part is ___ the tree.",o:["decorating","decorate","decorated"],zh:"我最喜歡的部分是裝飾樹。",why:"My favorite part is 後面的動作加 ing。"},
{id:"c4",b:2,k:"pick",core:1,t:"people wear",s:"People ___ funny costumes.",o:["wear","wears","wearing"],zh:"大家穿好笑的服裝。",why:"People 是很多人，動作不加 s。"},
{id:"c5",b:2,k:"spot",core:1,t:"eating",s:"My favorite part is eat turkey.",w:4,fix:["eating","eats","ate"],good:"My favorite part is eating turkey.",zh:"我最喜歡的部分是吃火雞。",why:"My favorite part is 後面的動作加 ing。"},
{id:"c6",b:2,k:"pick",core:1,t:"看題目選時態",q:"題目：My First Trip（以前去過的那一次）要寫哪一句？",o:["We went to Japan.","We go to Japan.","We will go to Japan."],why:"已經去過了 → 過去式 went。"},
{id:"c7",b:2,k:"spot",core:1,t:"children get",s:"Children gets candy from their neighbors.",w:1,fix:["get","geting","getting"],good:"Children get candy from their neighbors.",zh:"小孩從鄰居那裡拿到糖果。",why:"Children 是很多人，不加 s。"},
{id:"c8",b:2,k:"type",core:1,mine:1,t:"is decorating",bad:"My favorite part is decorate the tree.",good:["My favorite part is decorating the tree."],zh:"我最喜歡的部分是裝飾樹。",why:"My favorite part is 後面的動作加 ing。"},
{id:"c9",b:2,k:"pick",t:"mom cooks",s:"My mom ___ a big dinner.",o:["cooks","cook","cooking"],zh:"我媽媽煮一頓大餐。",why:"媽媽一個人 → cooks。"},
{id:"c10",b:2,k:"spot",t:"will → 現在式",s:"People will celebrate Easter every year.",w:1,fix:["（拿掉）","are","did"],good:"People celebrate Easter every year.",zh:"大家每年慶祝復活節。",why:"每年都做的事，不用 will。"},
{id:"c11",b:2,k:"pick",t:"finding eggs",s:"My favorite part is ___ eggs.",o:["finding","find","finds"],zh:"我最喜歡的部分是找彩蛋。",why:"My favorite part is 後面的動作加 ing。"},
{id:"c12",b:2,k:"type",t:"Santa puts",bad:"Santa Claus put gifts in our socks every year.",good:["Santa Claus puts gifts in our socks every year."],zh:"聖誕老人每年把禮物放進我們的襪子。",why:"Santa 一個人、每年都做 → puts。"},
{id:"c13",b:2,k:"pick",t:"旅行用過去式",s:"Last summer, we ___ yummy food in Japan.",o:["ate","eat","eating"],zh:"去年夏天，我們在日本吃了好吃的食物。",why:"Last summer 是以前 → 過去式 ate。"},
/* ---- 4 心情咖啡館 ---- */
{id:"d1",b:3,k:"pick",core:1,mine:1,t:"feel excited",s:"People feel ___ during Christmas.",o:["excited","exciting"],zh:"聖誕節大家很興奮。",why:"人的心情用 ed。"},
{id:"d2",b:3,k:"pick",core:1,mine:1,t:"is amazing",s:"I think Christmas is ___.",o:["amazing","amazed"],zh:"我覺得聖誕節很棒。",why:"Christmas 是事情，用 ing。"},
{id:"d3",b:3,k:"pick",core:1,t:"cheerful",q:"哪個字是「開心有活力的」？",o:["cheerful","crowded","nervous"],why:"cheerful ＝ 開心有活力的。"},
{id:"d4",b:3,k:"pick",core:1,t:"is exciting",s:"Halloween is an ___ festival.",o:["exciting","excited"],zh:"萬聖節是一個令人興奮的節日。",why:"節日是事情，用 ing。"},
{id:"d5",b:3,k:"pick",core:1,t:"unforgettable",q:"哪個字是「難忘的」？",o:["unforgettable","peaceful","delighted"],why:"forget 是忘記，un…able 是不能 → 忘不了。"},
{id:"d6",b:3,k:"pick",core:1,t:"crowded",s:"The park is ___ because there are many people.",o:["crowded","lonely","tired"],zh:"公園很擠，因為有很多人。",why:"很多人 → crowded 擠滿人的。"},
{id:"d7",b:3,k:"spot",core:1,mine:1,t:"feel amazing",s:"I feel exciting on this day.",w:2,fix:["excited","excite","excites"],good:"I feel excited on this day.",zh:"這一天我覺得很興奮。",why:"I 是人，心情用 ed。"},
{id:"d8",b:3,k:"pick",core:1,t:"thrilled",q:"哪個字最適合？ I feel ___! I got a new bike!",o:["thrilled","worried","lonely"],why:"thrilled ＝ 超級興奮，比 excited 更開心。"},
{id:"d9",b:3,k:"type",core:1,mine:1,t:"feel excited",bad:"People feel exciting.",good:["People feel excited."],zh:"大家很興奮。",why:"人的心情用 ed。"},
{id:"d10",b:3,k:"pick",t:"delighted",q:"哪個字是「非常高興的」？",o:["delighted","upset","crowded"],why:"delighted ＝ 非常高興的。"},
{id:"d11",b:3,k:"pick",t:"memorable",q:"哪個字是「值得記住的」？",o:["memorable","worried","glad"],why:"memorable 和 memory（記憶）是同一家的字。"},
{id:"d12",b:3,k:"pick",t:"peaceful",s:"The night is quiet, so I feel ___.",o:["peaceful","crowded","exciting"],zh:"夜晚很安靜，所以我覺得很平靜。",why:"安靜 → peaceful 平靜的。"},
{id:"d13",b:3,k:"pick",t:"bored",s:"I never feel ___ at a party.",o:["bored","boring"],zh:"我在派對上從來不覺得無聊。",why:"人的心情用 ed。"},
{id:"d14",b:3,k:"type",t:"is amazing",bad:"Halloween is excited.",good:["Halloween is exciting."],zh:"萬聖節很令人興奮。",why:"Halloween 是事情，用 ing。"},
/* ---- 5 八層大樓 ---- */
{id:"e1",b:4,k:"stack",core:1,t:"八層樓順序"},
{id:"e2",b:4,k:"pick",core:1,mine:1,t:"when＋where",q:"第 2 層要有「時間」和「地點」。哪一句兩個都有？",o:["We celebrate it at home on December 25.","We celebrate it in our house.","We celebrate it every year."],why:"at home ＝ 地點，on December 25 ＝ 時間。"},
{id:"e3",b:4,k:"pick",core:1,mine:1,t:"why",q:"第 6 層要有「為什麼」。哪一句有？",o:["My favorite part is singing because it is fun.","My favorite part is singing.","My favorite part is singing songs with friends."],why:"because 後面就是為什麼。"},
{id:"e4",b:4,k:"pick",core:1,t:"第 3 層",q:"「People usually wear funny costumes and bring bags.」是第幾層？",o:["👕 第 3 層：穿什麼、帶什麼","🎉 第 4 層：做什麼活動","😀 第 7 層：大家的心情"],why:"wear 和 bring ＝ 穿、帶。"},
{id:"e5",b:4,k:"pick",core:1,t:"第 5 層",q:"「A special thing people do is paint eggs.」是第幾層？",o:["✨ 第 5 層：一件特別的事","❤️ 第 6 層：最喜歡的部分","💭 第 8 層：我的心情"],why:"看到 special thing，就是第 5 層。A special thing people do is 後面直接寫動作（paint），不用加 ing。"},
{id:"e6",b:4,k:"order",core:1,mine:1,t:"because 句",s:"My favorite part is getting candy because it is fun.",zh:"我最喜歡的部分是拿糖果，因為很好玩。",why:"先寫最喜歡的部分，再用 because 說為什麼。"},
{id:"e7",b:4,k:"pick",core:1,t:"換題目",q:"題目換成 Easter，第 1 層怎麼寫？",o:["My favorite Western festival is Easter.","My favorite Western festival is Christmas.","Easter favorite is my festival."],why:"換題目，只要換節日名字，樓層都一樣。"},
{id:"e8",b:4,k:"order",core:1,mine:1,t:"時間地點句",s:"We celebrate it at school on October 31.",alt:["We celebrate it on October 31 at school."],zh:"我們 10 月 31 日在學校慶祝。",why:"地點 at school ＋ 時間 on October 31。"},
{id:"e9",b:4,k:"type",core:1,mine:1,t:"加上 because",bad:"My favorite part is singing.　（加上：因為很好玩 it is fun）",good:["My favorite part is singing because it is fun."],zh:"我最喜歡的部分是唱歌，因為很好玩。",why:"句點搬到最後面，中間加 because。"},
{id:"e10",b:4,k:"pick",t:"第 8 層",q:"最後一層要寫什麼？",o:["I feel lucky because Easter is wonderful.","We celebrate it in spring.","People usually wear hats."],why:"最後寫「我」的心情，作文才有結尾。"},
{id:"e11",b:4,k:"pick",t:"on / in",s:"We celebrate Halloween ___ October 31.",o:["on","in","at"],zh:"我們在 10 月 31 日慶祝萬聖節。",why:"有「幾號」用 on；只有月份用 in。"},
{id:"e12",b:4,k:"pick",t:"in＋月份",s:"We celebrate Thanksgiving ___ November.",o:["in","on","at"],zh:"我們在十一月慶祝感恩節。",why:"只有月份用 in；有「幾號」才用 on。"},
{id:"e13",b:4,k:"type",t:"加上時間",bad:"We celebrate it at home.　（加上：在 12 月 in December）",good:["We celebrate it at home in December.","We celebrate it in December at home.","In December, we celebrate it at home."],zh:"我們十二月在家裡慶祝。",why:"地點 at home ＋ 時間 in December。"},
/* ---- 6 紅筆偵探社（他自己的作文） ---- e:{原本的字:[正確,錯,錯,提示]} */
{id:"f1",b:5,k:"fix",core:1,t:"第 1 句",w:["My","favorite","Western","festival","is","Christmas."],e:{},zh:"我最喜歡的西方節日是聖誕節。"},
{id:"f2",b:5,k:"fix",core:1,mine:1,t:"第 2 句",w:["We","celebrated","this","festival","in","our","house"],e:{1:["celebrate","celebrates","will celebrate","每年都做 → 現在式"],6:["house on December 25.","house,","houses","少了句點，也少了「什麼時候」（老師圈了 when）"]},zh:"我們 12 月 25 日在家裡慶祝這個節日。"},
{id:"f3",b:5,k:"fix",core:1,mine:1,t:"第 3 句",w:["people","usually","wear","green","and","red","cloth","and","give","present"],e:{0:["People","peoples","Peoples","句子開頭要大寫"],6:["clothes","cloths","clothe","cloth 是布"],8:["give each other","gives","giving","要說「互相」送"],9:["presents.","present.","a present","很多個禮物，還要有句點"]},zh:"大家通常穿綠色和紅色的衣服，互相送禮物。"},
{id:"f4",b:5,k:"fix",core:1,mine:1,t:"第 4 句",w:["during","the","Christmas,","the","Santa Claus","will put","something","in","the sock"],e:{0:["During","during a","The","句子開頭要大寫"],1:["（拿掉）","a","this","節日前面不加 the"],3:["（拿掉）","a","this","人名前面不加 the"],5:["puts","put","putting","Santa 一個人、每年都做"],8:["our socks.","our sock","a socks.","很多隻襪子，還要有句點"]},zh:"聖誕節時，聖誕老人把東西放進我們的襪子。"},
{id:"f5",b:5,k:"fix",core:1,mine:1,t:"第 5 句",w:["many","people","put","sock","in","their","house everywhere"],e:{0:["Many","much","A many","句子開頭要大寫"],3:["socks everywhere","sock everywhere","a sock","很多隻襪子；「到處」放在這裡"],6:["houses.","house.","house","很多人的家，還要有句點"]},zh:"很多人在他們的家裡到處放襪子。"},
{id:"f6",b:5,k:"fix",core:1,mine:1,t:"第 6 句",w:["My","favorite","part","of","the","Christmas","is","decorate","the","Christmas","tree"],e:{4:["（拿掉）","a","this","節日前面不加 the"],7:["decorating","decorates","decorated","My favorite part is 後面加 ing"],10:["tree because it is fun.","tree,","trees","少了句點，也少了「為什麼」（老師圈了 why）"]},zh:"我最喜歡聖誕節的部分是裝飾聖誕樹，因為很好玩。"},
{id:"f7",b:5,k:"fix",core:1,mine:1,t:"第 7 句",w:["people","feel","exciting","during","the","Christmas"],e:{0:["People","peoples","The people","句子開頭要大寫"],2:["excited","excite","excites","人的心情用 ed"],4:["（拿掉）","a","this","節日前面不加 the"],5:["Christmas.","christmas.","Christmas,","句子講完要點句點"]},zh:"聖誕節大家很興奮。"},
{id:"f8",b:5,k:"fix",core:1,mine:1,t:"第 8 句",w:["I","feel","amazing","about this","Christmas."],e:{2:["lucky","exciting","boring","amazing 是形容事情的；人的心情換一個字"],3:["because I love","because the","because I loves","說出為什麼"]},zh:"我覺得很幸運，因為我愛聖誕節。"}
];
const WRQ={};WRQ_LIST.forEach(q=>{WRQ[q.id]=q;});

/* 新題目：g＝造句工地的字塊（一組一行，用 / 分開）；m＝參考範文；key＝題目關鍵字 */
const WR_TOPICS=[
 {id:"hallo",ic:"🎃",title:"My Favorite Western Festival",name:"Halloween",zh:"萬聖節",key:/halloween/i,
  g:[["My favorite Western festival is","Halloween"],["We celebrate it","at school/at home/in the park","on October 31/in October"],["People usually wear","scary costumes/funny hats/black clothes","and bring","bags/pumpkins/candy"],["During Halloween,","children","knock on doors/play games/tell stories","and","get candy/say trick or treat/have a party"],["A special thing people do is","make pumpkin lanterns/decorate their houses/dress up as ghosts"],["My favorite part is","getting candy/wearing costumes/playing games","because","it is fun/it is exciting/I love candy"],["People feel","excited/cheerful/thrilled/scared","and","excited/cheerful/thrilled/scared"],["I feel","lucky/thrilled/glad","because Halloween is","wonderful/unforgettable/memorable"]],
  m:["My favorite Western festival is Halloween.","We celebrate it at school on October 31.","People usually wear scary costumes and bring bags.","During Halloween, children knock on doors and get candy.","A special thing people do is make pumpkin lanterns.","My favorite part is getting candy because it is fun.","People feel excited and cheerful.","I feel thrilled because Halloween is wonderful."]},
 {id:"thanks",ic:"🦃",title:"My Favorite Western Festival",name:"Thanksgiving",zh:"感恩節",key:/thanksgiving/i,
  g:[["My favorite Western festival is","Thanksgiving"],["People celebrate it","at home/in America","in November"],["People usually wear","nice clothes/warm sweaters","and bring","pies/flowers/yummy food"],["During Thanksgiving,","families","eat turkey/cook a big dinner","and","talk together/play games/watch TV"],["A special thing people do is","say thank you/write thank you cards/help other people"],["My favorite part is","eating pumpkin pie/eating turkey/seeing my cousins","because","it is yummy/it is fun/I love my family"],["People feel","peaceful/glad/lucky/cheerful","and","peaceful/glad/lucky/cheerful"],["I feel","lucky/delighted/glad","because Thanksgiving is","memorable/wonderful/unforgettable"]],
  m:["My favorite Western festival is Thanksgiving.","People celebrate it at home in November.","People usually wear nice clothes and bring pies.","During Thanksgiving, families eat turkey and talk together.","A special thing people do is say thank you.","My favorite part is eating pumpkin pie because it is yummy.","People feel peaceful and glad.","I feel lucky because Thanksgiving is memorable."]},
 {id:"easter",ic:"🐣",title:"My Favorite Western Festival",name:"Easter",zh:"復活節",key:/easter/i,
  g:[["My favorite Western festival is","Easter"],["People celebrate it","in the park/at home/at church","in spring/in April"],["Children usually wear","colorful clothes/rabbit ears/pretty hats","and bring","baskets/eggs/candy"],["During Easter,","children","look for eggs/play games","and","eat chocolate/have a picnic/sing songs"],["A special thing people do is","paint eggs/hide eggs in the garden/make rabbit cards"],["My favorite part is","finding eggs/painting eggs/eating chocolate","because","it is exciting/it is fun/I love eggs"],["People feel","cheerful/delighted/excited/peaceful","and","cheerful/delighted/excited/peaceful"],["I feel","lucky/glad/thrilled","because Easter is","wonderful/memorable/amazing"]],
  m:["My favorite Western festival is Easter.","People celebrate it in the park in spring.","Children usually wear colorful clothes and bring baskets.","During Easter, children look for eggs and eat chocolate.","A special thing people do is paint eggs.","My favorite part is finding eggs because it is exciting.","People feel cheerful and delighted.","I feel lucky because Easter is wonderful."]},
 {id:"lny",ic:"🧧",title:"My Favorite Festival",name:"Lunar New Year",zh:"農曆新年",key:/new year/i,
  g:[["My favorite festival is","Lunar New Year"],["We celebrate it","at my grandma's house/at home","in January or February/in winter"],["People usually wear","red clothes/new clothes","and bring","gifts/fruit/red envelopes"],["During Lunar New Year,","families","eat a big dinner/visit temples","and","play games/watch fireworks/talk together"],["A special thing people do is","give red envelopes/clean their houses/put red paper on doors"],["My favorite part is","getting red envelopes/watching fireworks/seeing my cousins","because","it is exciting/it is fun/I love my family"],["People feel","cheerful/lucky/excited/delighted","and","cheerful/lucky/excited/delighted"],["I feel","thrilled/glad/lucky","because Lunar New Year is","unforgettable/special/wonderful"]],
  m:["My favorite festival is Lunar New Year.","We celebrate it at my grandma's house in January or February.","People usually wear red clothes and bring gifts.","During Lunar New Year, families eat a big dinner and play games.","A special thing people do is give red envelopes.","My favorite part is getting red envelopes because it is exciting.","People feel cheerful and lucky.","I feel thrilled because Lunar New Year is unforgettable."]},
 {id:"bday",ic:"🎂",title:"My Birthday Party",name:"my birthday",zh:"我的生日",flex:true,key:/birthday/i,
  g:[["My favorite day is","my birthday"],["We celebrate it","at home/at a restaurant","in May/in July/in October"],["My friends usually wear","party hats/nice clothes","and bring","presents/cards/balloons"],["On my birthday,","we","sing songs/eat cake","and","play games/take photos/watch a movie"],["A special thing we do is","make a cake/make a wish/play music"],["My favorite part is","opening presents/eating cake/playing games","because","it is exciting/it is fun/it is yummy"],["Everyone feels","excited/cheerful/glad/delighted","and","excited/cheerful/glad/delighted"],["I feel","lucky/thrilled","because my birthday is","wonderful/special/unforgettable"]],
  m:["My favorite day is my birthday.","We celebrate it at home in May.","My friends usually wear party hats and bring presents.","On my birthday, we sing songs and play games.","A special thing we do is make a cake.","My favorite part is opening presents because it is exciting.","Everyone feels cheerful and glad.","I feel lucky because my birthday is wonderful."]},
 {id:"trip",ic:"✈️",title:"My First Trip",name:"My First Trip",zh:"我的第一次旅行（過去式）",past:true,key:/trip/i,
  fl:["我第一次去哪裡","什麼時候、跟誰去","穿什麼、帶什麼","做了什麼","一件特別的事","最喜歡的部分＋為什麼","大家的心情","我的心情"],
  fq:["Where was your first trip?","When did you go? Who went with you?","What did you wear or bring?","What fun things did you do?","What special thing happened?","What was your favorite part? Why?","How did people feel?","How did you feel about the trip?"],
  g:[["My first trip was to","Japan/Tainan/Hualien/Korea"],["I went there","with my family/with my mom and dad","last summer/last winter/two years ago"],["We wore","warm coats/cool hats/sunglasses","and brought","a camera/big bags/snacks"],["We","visited famous places/went to a theme park/went to the beach","and","ate yummy food/took many photos/bought cool souvenirs"],["A special thing we did was","ride a roller coaster/see a cool live show/feed the deer"],["My favorite part was","seeing the snow/swimming in the sea/eating local food","because","it was amazing/it was fun/it was exciting"],["My family felt","excited/cheerful/tired/glad","and","excited/cheerful/tired/glad"],["I felt","lucky/thrilled/delighted","because the trip was","unforgettable/memorable/wonderful"]],
  m:["My first trip was to Japan.","I went there with my family last winter.","We wore warm coats and brought a camera.","We visited famous places and ate yummy food.","A special thing we did was ride a roller coaster.","My favorite part was seeing the snow because it was amazing.","My family felt excited and cheerful.","I felt lucky because the trip was unforgettable."]}
];
/* 點字查詢補充（原本字典沒有的才加） */
(function(){const add=(pos,s)=>s.split(",").forEach(x=>{const [w,zh]=x.split(":");if(!GLOSS[w])GLOSS[w]={pos:pos,zh:zh};});
add("n.","april:四月,february:二月,july:七月,october:十月,november:十一月,easter:復活節,halloween:萬聖節,thanksgiving:感恩節,santa:聖誕老人（Santa Claus）,claus:聖誕老人（Santa Claus）,hualien:花蓮,korea:韓國,tainan:台南,taiwan:台灣,basket:籃子,baskets:籃子（很多個）,camera:相機,candy:糖果,card:卡片,cards:卡片（很多張）,chocolate:巧克力,church:教堂,cloth:布,coat:外套,coats:外套（很多件）,deer:鹿,ear:耳朵,ears:耳朵（兩個以上）,egg:蛋,eggs:蛋（很多顆）,families:家庭（很多個）,flower:花,flowers:花（很多朵）,fruit:水果,ghost:鬼,ghosts:鬼（很多個）,hats:帽子（很多頂）,lantern:燈籠,lanterns:燈籠（很多個）,movie:電影,neighbors:鄰居（很多個）,paper:紙,pumpkin:南瓜,pumpkins:南瓜（很多個）,rabbit:兔子,snacks:點心,sock:襪子（一隻）,socks:襪子（很多隻）,songs:歌（很多首）,spring:春天,sunglasses:太陽眼鏡,sweaters:毛衣（很多件）,temples:廟（很多間）,theme:主題（theme park 主題樂園）,trick:惡作劇（trick or treat 不給糖就搗蛋）,turkey:火雞");
add("v.","bring:帶來,celebrate:慶祝,celebrated:慶祝（過去式）,clothe:給…穿衣服,cook:煮,cooking:煮（ing）,decorate:裝飾,decorated:裝飾（過去式）,decorating:裝飾（ing）,ate:吃（過去式）,feed:餵,knock:敲,paint:畫、塗顏色,painting:畫（ing）,put:放,puts:放（一個人做）,sing:唱,singing:唱（ing）,wore:穿（過去式）");
add("adj.","lunar:農曆的,western:西方的,first:第一次的,funny:好笑的,local:當地的,pretty:漂亮的,scary:可怕的,yummy:好吃的,boring:（事情）無聊的");
add("adv.","ago:以前（two years ago 兩年前）");
Object.keys(WR_ZH).forEach(w=>{if(!GLOSS[w])GLOSS[w]={pos:"adj.",zh:WR_ZH[w]};});})();
