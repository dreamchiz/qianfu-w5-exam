/* ==================== 動詞三態（老師的 Irregular Verbs 表 1–115） ====================
   每行：編號|原形|過去式|過去分詞|中文|圖|組別
   「/」＝兩個都對（例：was/were、beat/beaten、sewed/sewn、do/does）
   原形欄的括號只是顯示用，不用寫（be (is/am/are) 只要寫 be） */
const VB_RAW=`
1|be (is/am/are)|was/were|been|是；在|🙋|15
2|beat|beat|beat/beaten|打敗；打|🥊|2
3|become|became|become|變成|🐛🦋|2
4|begin|began|begun|開始|🏁|3
5|bend|bent|bent|彎曲|🥄|7
6|bite|bit|bitten|咬|🦷|12
7|blow|blew|blown|吹|🌬️|6
8|break|broke|broken|打破|💔|13
9|bring|brought|brought|帶來|🎁|5
10|build|built|built|建造|🏗️|7
11|burn|burnt|burnt|燃燒；燒傷|🔥|7
12|buy|bought|bought|買|🛒|5
13|catch|caught|caught|接住；抓到|⚾|5
14|choose|chose|chosen|選擇|👉|13
15|come|came|come|來|🚶|2
16|cost|cost|cost|花費（錢）|💰|1
17|cut|cut|cut|切；剪|✂️|1
18|dig|dug|dug|挖|⛏️|4
19|do/does|did|done|做|✅|15
20|draw|drew|drawn|畫|✏️|6
21|drink|drank|drunk|喝|🥤|3
22|drive|drove|driven|開車|🚗|12
23|eat|ate|eaten|吃|🍔|14
24|fall|fell|fallen|掉落；跌倒|🍂|14
25|feed|fed|fed|餵|🐟|9
26|feel|felt|felt|感覺|🤗|8
27|fight|fought|fought|打架；奮鬥|🤺|5
28|find|found|found|找到|🔍|10
29|fly|flew|flown|飛|✈️|6
30|forget|forgot|forgotten|忘記|🤔|13
31|forgive|forgave|forgiven|原諒|🤝|12
32|get|got|got|得到|📦|10
33|give|gave|given|給|🎁|12
34|go/goes|went|gone|去|🏃|15
35|grow|grew|grown|長大；種植|🌱|6
36|hang|hung|hung|掛|🖼️|4
37|have/has|had|had|有；吃|🎒|11
38|hear|heard|heard|聽到|👂|11
39|hide|hid|hidden|躲藏|🙈|12
40|hit|hit|hit|打；撞|🏏|1
41|hold|held|held|拿著；握|✊|10
42|hurt|hurt|hurt|受傷；弄痛|🤕|1
43|keep|kept|kept|保持；保存|🔒|8
44|know|knew|known|知道|💡|6
45|lay|laid|laid|放置；下（蛋）|🥚|11
46|leave|left|left|離開；留下|🚪|8
47|lend|lent|lent|借出|📚|7
48|let|let|let|讓|🙆|1
49|lie|lay|lain|躺|🛌|14
50|lose|lost|lost|遺失；輸|😢|8
51|make|made|made|做；製造|🧁|11
52|meet|met|met|遇見；見面|👋|9
53|mistake|mistook|mistaken|弄錯；誤認|❌|14
54|pay|paid|paid|付錢|💳|11
55|put|put|put|放|📥|1
56|quit|quit|quit|放棄；停止|🛑|1
57|read|read|read|讀|📖|1
58|ride|rode|ridden|騎|🚲|12
59|ring|rang|rung|（鈴）響；打電話|🔔|3
60|rise|rose|risen|上升；升起|🌅|12
61|run|ran|run|跑|🏃‍♂️|2
62|say|said|said|說|💬|11
63|see|saw|seen|看見|👀|14
64|seek|sought|sought|尋找|🧭|5
65|sell|sold|sold|賣|🏷️|11
66|send|sent|sent|寄；送|📮|7
67|set|set|set|設定；放置|⏰|1
68|sew|sewed|sewed/sewn|縫|🧵|6
69|shake|shook|shaken|搖動|🤝|14
70|shine|shone|shone|發光；照耀|☀️|9
71|shoot|shot|shot|射擊；射門|🎯|9
72|show|showed|shown|給…看；展示|📺|6
73|shrink|shrank|shrunk|縮小|👕|3
74|shut|shut|shut|關上|🚪|1
75|sing|sang|sung|唱歌|🎤|3
76|sink|sank|sunk|下沉|⚓|3
77|sit|sat|sat|坐|💺|10
78|sleep|slept|slept|睡覺|😴|8
79|smell|smelt|smelt|聞；有…氣味|👃|7
80|speak|spoke|spoken|說（話）|🗣️|13
81|spell|spelt|spelt|拼字|🔤|7
82|spend|spent|spent|花（時間、錢）|⌛|7
83|spill|spilt|spilt|灑出|🥛|7
84|stand|stood|stood|站|🗽|10
85|steal|stole|stolen|偷|🦹|13
86|stick|stuck|stuck|黏；卡住|📌|4
87|strike|struck|struck|打；敲擊|⚡|4
88|sweep|swept|swept|掃|🧹|8
89|swim|swam|swum|游泳|🏊|3
90|swing|swung|swung|搖擺；盪|🐒|4
91|take|took|taken|拿；帶走|🤲|14
92|teach|taught|taught|教|👩‍🏫|5
93|tear|tore|torn|撕破|📄|13
94|tell|told|told|告訴|🗨️|11
95|think|thought|thought|想；認為|💭|5
96|throw|threw|thrown|丟；投|🏀|6
97|understand|understood|understood|了解；懂|👍|10
98|wake|woke|woken|醒來；叫醒|⏰|13
99|wear|wore|worn|穿；戴|🧥|13
100|win|won|won|贏|🏆|4
101|wind|wound|wound|上發條；纏繞|🧶|10
102|write|wrote|written|寫|✍️|12
103|deal|dealt|dealt|處理；發（牌）|🃏|8
104|bleed|bled|bled|流血|🔴|9
105|flee|fled|fled|逃走|🏃‍♀️|9
106|lead|led|led|帶領|🚩|9
107|mean|meant|meant|意思是|❓|8
108|sting|stung|stung|（蜂）螫；刺痛|🐝|4
109|spin|spun|spun|旋轉|🌀|4
110|bind|bound|bound|綁；捆|🎀|10
111|grind|ground|ground|磨碎|☕|10
112|ground|grounded|grounded|禁足；（飛機）停飛|🚫|15
113|spring|sprang|sprung|跳；彈起|🐸|3
114|wound|wounded|wounded|使受傷|🏥|15
115|weep|wept|wept|哭泣|😭|8
`;
/* 15 組：依「怎麼變」分組，同一組的變法一樣，比較好記
   f = 動畫示範的字；tip = 一句話口訣 */
const VB_GROUPS=[
 null,
 {t:"三態都一樣",ic:"🟰",f:["cut","cut","cut"],tip:"三個長得一模一樣！",note:"read 拼法一樣，但過去式、過去分詞唸成「red」。"},
 {t:"頭尾一樣",ic:"🔁",f:["come","came","come"],tip:"原形和過去分詞一樣，只有中間的過去式不同。",note:"beat 比較特別：beat · beat · beat 或 beaten 都可以。"},
 {t:"i → a → u",ic:"🎵",f:["sing","sang","sung"],tip:"像唱歌一樣：i、a、u。sing · sang · sung",note:"swim → swam → swum 也是喔。"},
 {t:"變成 u、u",ic:"🐝",f:["sting","stung","stung"],tip:"過去式和過去分詞都變成 u。",note:"win 比較特別：win · won · won（是 o）。hang → hung。"},
 {t:"-ought / -aught",ic:"💭",f:["think","thought","thought"],tip:"後面兩個都是 -ought 或 -aught，唸起來都是「ɔt」。",note:"有 a 的只有 catch → caught、teach → taught，其他都是 -ought。"},
 {t:"-ew → -own",ic:"🌬️",f:["blow","blew","blown"],tip:"過去式 -ew，過去分詞 -own（或 -awn）。",note:"show、sew 比較特別：過去式是 showed、sewed。draw → drew → drawn。"},
 {t:"最後變成 t",ic:"🔨",f:["send","sent","sent"],tip:"字尾的 d 變成 t，或直接加 t，後兩個一樣。",note:"burn、smell、spell、spill 要照老師的表寫 burnt、smelt、spelt、spilt（不是 -ed）。"},
 {t:"變短再加 t",ic:"😴",f:["sleep","slept","slept"],tip:"長長的 ee / ea 變短成 e，再加 t。",note:"leave → left、lose → lost 也是加 t。mean → meant、deal → dealt 拼法只多一個 t。"},
 {t:"變短短",ic:"🐟",f:["feed","fed","fed"],tip:"兩個 e 變一個 e（或 ea → e），後兩個一樣。",note:"shoot → shot、shine → shone 也是變短。lead → led。"},
 {t:"換母音",ic:"🔍",f:["find","found","found"],tip:"中間的母音換掉，後兩個一樣。",note:"-ind 都變 -ound：find、bind、grind、wind。stand / understand → stood / understood。get → got → got（老師的表是 got，不是 gotten）。"},
 {t:"變 -aid / -ade / -old",ic:"💬",f:["say","said","said"],tip:"後兩個一樣，字尾換成 d：said、paid、made、had、told、sold。",note:"lay（放）→ laid，不要跟 lie（躺）搞混。"},
 {t:"過去分詞 -en（i 的字）",ic:"✍️",f:["write","wrote","written"],tip:"三個都不一樣，過去分詞加 -en。",note:"bite、hide 是 bit、hid → bitten、hidden（兩個 t、兩個 d）。give → gave → given。"},
 {t:"-o- 再加 -en",ic:"💔",f:["break","broke","broken"],tip:"過去式變成 o，過去分詞是 o 再加 -en（或 -n）。",note:"wear → wore → worn、tear → tore → torn 沒有 e。forget → forgot → forgotten。"},
 {t:"-en 結尾（其他）",ic:"🍔",f:["eat","ate","eaten"],tip:"過去分詞是原形加 -en（或 -n）。",note:"take、shake、mistake → took、shook、mistook。lie（躺）→ lay → lain。"},
 {t:"超特別＋易混淆",ic:"⭐",f:["go","went","gone"],tip:"長得完全不一樣，要特別記！",note:"ground（禁足）→ grounded；wound（使受傷）→ wounded。小心不要跟 grind → ground、wind → wound 搞混。"}
];
const VB=[];const VBI={};
VB_RAW.trim().split("\n").forEach(l=>{
  const a=l.split("|");
  const d={id:"v"+a[0],no:+a[0],f:[a[1],a[2],a[3]],zh:a[4],pic:a[5],g:+a[6]};
  VB.push(d);VBI[d.id]=d;
});
const VB_POS=["原形","過去式","過去分詞"];
