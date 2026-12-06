/* ==================== 秒懂英語 8 大時態（你媽揍你版） ====================
   u5＝基本 5 個（①②③④⑥＋總表），u6＝進階 3 個（⑤⑦⑧＋8 大總表），u6 在 u5 單元測驗 100 分後打開
   題目 ID 永久不變（g5-…、g6-…），改版不影響已學的紀錄 */

/* ---------- 時態引擎：誰 × 做什麼 × 哪個時態 → 英文句子＋中文（照卡片的說法） ---------- */
const TS={
  mom:{en:"Your mom",lo:"your mom",zh:"你媽",p:"3s",pr:"she"},
  I:{en:"I",lo:"I",zh:"我",p:"1",pr:"I"},
  bro:{en:"My brothers",lo:"my brothers",zh:"我哥哥們",p:"pl",pr:"they"},
  cat:{en:"The cat",lo:"the cat",zh:"那隻貓",p:"3s",pr:"it"},
  you:{en:"You",lo:"you",zh:"你",p:"2",pr:"you"},
  dad:{en:"Dad",lo:"Dad",zh:"爸爸",p:"3s",pr:"he"}
};
const TA={
  spank:{b:"spank",s3:"spanks",p:"spanked",pp:"spanked",ing:"spanking",o:"you",zh:"揍你",zhp:"揍了你",zhd:"揍完你",ic:"💥"},
  eat:{b:"eat",s3:"eats",p:"ate",pp:"eaten",ing:"eating",o:"my cookies",zh:"吃我的餅乾",zhp:"吃了我的餅乾",zhd:"吃完我的餅乾",ic:"🍪"},
  sing:{b:"sing",s3:"sings",p:"sang",pp:"sung",ing:"singing",o:"in the shower",zh:"在浴室唱歌",zhp:"在浴室唱了歌",zhd:"在浴室唱完歌",ic:"🎤"},
  write:{b:"write",s3:"writes",p:"wrote",pp:"written",ing:"writing",o:"a letter",zh:"寫信",zhp:"寫了信",zhd:"寫完信",ic:"✍️"},
  run:{b:"run",s3:"runs",p:"ran",pp:"run",ing:"running",o:"in the park",zh:"在公園跑步",zhp:"在公園跑了步",zhd:"在公園跑完步",ic:"🏃"},
  swim:{b:"swim",s3:"swims",p:"swam",pp:"swum",ing:"swimming",o:"in the pool",zh:"在泳池游泳",zhp:"在泳池游了泳",zhd:"在泳池游完泳",ic:"🏊"},
  drink:{b:"drink",s3:"drinks",p:"drank",pp:"drunk",ing:"drinking",o:"my milk",zh:"喝我的牛奶",zhp:"喝了我的牛奶",zhd:"喝完我的牛奶",ic:"🥛"},
  do:{b:"do",s3:"does",p:"did",pp:"done",ing:"doing",o:"my homework",zh:"寫功課",zhp:"寫了功課",zhd:"寫完功課",ic:"📚"},
  play:{b:"play",s3:"plays",p:"played",pp:"played",ing:"playing",o:"video games",zh:"打電動",zhp:"打了電動",zhd:"打完電動",ic:"🎮"},
  clean:{b:"clean",s3:"cleans",p:"cleaned",pp:"cleaned",ing:"cleaning",o:"the room",zh:"打掃房間",zhp:"打掃了房間",zhd:"打掃完房間",ic:"🧹"}
};
/* 8 個時態：編號、名稱、公式、紅圈（中文）、時間線上的位置 */
const TN={
  tn1:{no:"①",name:"現在簡單式",f:"do / does",c:"天天",cen:"every day",core:1,ic:"🔁"},
  tn2:{no:"②",name:"過去簡單式",f:"did",c:"昨天",cen:"yesterday",core:1,ic:"⬅️"},
  tn3:{no:"③",name:"未來式",f:"will do",c:"等一下要",cen:"soon",core:1,ic:"➡️"},
  tn4:{no:"④",name:"現在進行式",f:"be doing",c:"正在",cen:"now",core:1,ic:"▶️"},
  tn5:{no:"⑤",name:"過去進行式",f:"was / were doing",c:"昨晚 9 點正在",cen:"at 9 last night",ic:"🕘"},
  tn6:{no:"⑥",name:"現在完成式",f:"have / has done",c:"已經",cen:"already",core:1,ic:"✅"},
  tn7:{no:"⑦",name:"過去完成式",f:"had done",c:"上學前已經",cen:"before school",ic:"🏫"},
  tn8:{no:"⑧",name:"過去未來式",f:"would do",c:"昨天說今天要",cen:"said … would",ic:"💬"}
};
const TN_KEYS=["tn1","tn2","tn3","tn4","tn5","tn6","tn7","tn8"];
const TN_CORE=["tn1","tn2","tn3","tn4","tn6"];
/* 時間 × 樣子 → 時態（變身機的兩個轉盤） */
const TN_TIME=[["now","現在"],["past","過去"],["fut","未來"],["pfut","過去說的未來"]];
const TN_ASP=[["plain","一般"],["ing","正在"],["done","已經"]];
const TN_GRID={"now|plain":"tn1","past|plain":"tn2","fut|plain":"tn3","now|ing":"tn4","past|ing":"tn5","now|done":"tn6","past|done":"tn7","pfut|plain":"tn8"};
const TN_POS={};Object.keys(TN_GRID).forEach(k=>{TN_POS[TN_GRID[k]]=k.split("|");});

function tnObj(sk,ak){return (ak==="spank"&&(sk==="you"))?"me":TA[ak].o;}
function tnObjZh(sk,ak,f){const z=TA[ak][f];return (ak==="spank"&&sk==="you")?z.replace("你","我"):z;}
/* 回傳字塊：[文字, 角色]；角色 S主詞 A助動詞 V動詞 O其他 C紅圈時間 */
function tnBuild(sk,ak,tk){
  const s=TS[sk],a=TA[ak],o=tnObj(sk,ak);
  const be=s.p==="1"?["am","was"]:s.p==="3s"?["is","was"]:["are","were"];
  const has=s.p==="3s"?"has":"have",v1=s.p==="3s"?a.s3:a.b;
  switch(tk){
    case "tn1":return [[s.en,"S"],[v1,"V"],[o,"O"],["every day","C"]];
    case "tn2":return [[s.en,"S"],[a.p,"V"],[o,"O"],["yesterday","C"]];
    case "tn3":return [[s.en,"S"],["will","A"],[a.b,"V"],[o,"O"],["soon","C"]];
    case "tn4":return [[s.en,"S"],[be[0],"A"],[a.ing,"V"],[o,"O"],["now","C"]];
    case "tn5":return [[s.en,"S"],[be[1],"A"],[a.ing,"V"],[o,"O"],["at 9 last night","C"]];
    case "tn6":return [[s.en,"S"],[has,"A"],["already","C"],[a.pp,"V"],[o,"O"]];
    case "tn7":return [[s.en,"S"],["had","A"],["already","C"],[a.pp,"V"],[o,"O"],["before school","C"]];
    case "tn8":return [["Yesterday,","C"],[s.lo,"S"],["said","O"],[s.pr,"S"],["would","A"],[a.b,"V"],[o,"O"],["today","C"]];
  }
}
function tnSent(sk,ak,tk){const t=tnBuild(sk,ak,tk).map(x=>x[0]).join(" ")+".";return t.charAt(0).toUpperCase()+t.slice(1);}
/* 動詞那一段（填空題的答案） */
function tnVP(sk,ak,tk){return tnBuild(sk,ak,tk).filter(x=>x[1]==="A"||x[1]==="V"||(x[0]==="already")).map(x=>x[0]).join(" ");}
/* 中文：照卡片的說法，紅圈包起來 */
function tnZh(sk,ak,tk,html){return tnZh0(sk,ak,tk,html).replace(/正在<\/span>在/,"正在</span>").replace(/正在在/,"正在");}
function tnZh0(sk,ak,tk,html){
  const S=TS[sk].zh,Z=tnObjZh(sk,ak,"zh"),P=tnObjZh(sk,ak,"zhp"),D=tnObjZh(sk,ak,"zhd");
  const c=w=>html?'<span class="tnc">'+w+"</span>":w;
  switch(tk){
    case "tn1":return S+c("天天")+Z+"。";
    case "tn2":return c("昨天")+S+P+"。";
    case "tn3":return S+c("等一下要")+Z+"。";
    case "tn4":return S+c("正在")+Z+"。";
    case "tn5":return S+c("昨晚 9 點正在")+Z+"。";
    case "tn6":return S+c("已經")+D+"了。";
    case "tn7":return S+c("上學前已經")+D+"了。";
    case "tn8":return S+c("昨天說今天要")+Z+"。";
  }
}
function tnWhy(tk){const t=TN[tk];return "紅圈「"+t.c+"」→ "+t.no+" "+t.name+"："+t.f+"。";}

/* ---------- 遊戲題目產生器（ID 固定） ---------- */
function tnMorph(id,r,sk,ak,tk){return {id,s:"A",r,t:"morph",sk,ak,tk,q:tnZh(sk,ak,tk),f:tnSent(sk,ak,tk),zh:tnZh(sk,ak,tk),w:tnWhy(tk)};}
function tnTap(id,r,sk,ak,tk,adv){return {id,s:"C",r,t:"time",mode:"tap",adv:!!adv,sk,ak,tk,q:tnSent(sk,ak,tk),f:tnSent(sk,ak,tk),zh:tnZh(sk,ak,tk),w:tnWhy(tk)};}
function tnWrite(id,r,sk,ak,tk,adv){
  const toks=tnBuild(sk,ak,tk);let q=[],put=false;
  toks.forEach(x=>{const inVP=x[1]==="A"||x[1]==="V"||x[0]==="already";if(inVP){if(!put){q.push("___");put=true;}}else q.push(x[0]);});
  let qs=q.join(" ")+".";qs=qs.charAt(0).toUpperCase()+qs.slice(1);
  const hint=(tk==="tn6"||tk==="tn7")?"already / "+TA[ak].b:TA[ak].b;
  return {id,s:"C",r,t:"time",mode:"write",adv:!!adv,sk,ak,tk,q:qs+" ("+hint+")",a:tnVP(sk,ak,tk)+"||"+tnSent(sk,ak,tk),f:tnSent(sk,ak,tk),zh:tnZh(sk,ak,tk),w:tnWhy(tk)};
}
function tnBuildQ(id,r,sk,ak,tk,extra){
  const toks=tnBuild(sk,ak,tk);
  /* 字卡：主詞、動詞那段拆開、受詞、時間 */
  const tiles=toks.map(x=>x[0].replace(/,$/,""));
  const s=tnSent(sk,ak,tk);
  let alt=[s];
  if(["tn1","tn2","tn3","tn4","tn5"].indexOf(tk)>-1){const tw=toks[toks.length-1][0];alt.push(tw+" "+s.replace(" "+tw+".","").replace(/^./,m=>m.toLowerCase()));}
  if(tk==="tn6"||tk==="tn7"){const noAl=s.replace(" already ",' ');
    if(tk==="tn6")alt.push(noAl.replace(/\.$/," already."));
    else{alt.push(noAl.replace(" before school."," already before school."));alt.push("Before school "+s.replace(" before school.",".").replace(/^./,m=>m.toLowerCase()));}}
  return {id,s:"D",r,t:"build",sk,ak,tk,tiles,extra,q:tnZh(sk,ak,tk),a:alt.join("||"),f:s,zh:tnZh(sk,ak,tk),w:tnWhy(tk)};
}
/* 紅圈偵探：[題目, 時間線索, 正確, [錯1, 錯2], 時態, 中文] */
function tnDetect(id,x){return {id,s:"B",r:x[4],t:"detect",q:x[0],clue:x[1],a:x[2],o:[x[2]].concat(x[3]),f:x[0].replace(/___/,x[2]).replace(/\s*\([^)]*\)/,""),zh:x[5],w:"時間線索「"+x[1].replace(/[!,.]$/,"")+"」→ "+TN[x[4]].no+" "+TN[x[4]].name+"："+TN[x[4]].f+"。"};}
function tnMC(id,r,q,o,f,zh,w){return {id,s:"X",r,t:"mc",q,o,a:o[0],f,zh,w};}

/* ---------- 觀念（每個時態一張卡） ---------- */
function tnRule(tk,extra){
  const t=TN[tk];
  return Object.assign({id:tk,tl:tk,name:t.no+" "+t.name+"（"+t.c+"）",
    formula:'<b>'+t.f+'</b>　紅圈：<span class="tnc">'+t.c+'</span><br><i>'+tnSent("mom","spank",tk)+"</i><br>"+tnZh("mom","spank",tk,true),
    why:"",ex:[[tnSent("mom","spank",tk),tnZh("mom","spank",tk)]],trap:[],demo:[]},extra||{});
}
const TN_RULES={
  tn1:tnRule("tn1",{why:"天天、每次、總是會發生的事（習慣）用現在簡單式。主詞是一個人（你媽、He、The cat）動詞要加 s：spanks；I、you、很多人用原形：spank。",
    trap:["你媽是一個人 → spanks（不是 spank）","I / You / My brothers → spank（不加 s）","紅圈：every day、always、usually、often、every Sunday"]}),
  tn2:tnRule("tn2",{why:"昨天、上禮拜、以前已經結束的事用過去簡單式，動詞變成過去式（第二態）。過去式不管主詞是誰都一樣：spanked、ate、ran。",
    trap:["不規則動詞要背：eat → ate、run → ran、swim → swam（動詞三態的第二格）","過去式不用加 s","紅圈：yesterday、last night、last week、two days ago"]}),
  tn3:tnRule("tn3",{why:"等一下、明天、以後才會發生的事用未來式：will ＋ 原形。will 後面一定是原形，誰都一樣。",
    trap:["will 後面用原形：will spank（不是 will spanks、will spanked）","紅圈：soon、tomorrow、later、next week"]}),
  tn4:tnRule("tn4",{why:"現在這一刻正在做的事用現在進行式：be ＋ 動詞-ing。be 跟著主詞變：I am、He / She / 你媽 is、You / We / They are。",
    trap:["不要忘了 be：Your mom is spanking（不是 Your mom spanking）","-ing 拼字：swim → swimming、run → running、write → writing","紅圈：now、right now、Look!、Listen!"]}),
  tn5:tnRule("tn5",{why:"過去某一個時間點「正在」做的事用過去進行式：was / were ＋ 動詞-ing。把現在進行式的 am / is 換成 was、are 換成 were，就跑到過去了。",
    trap:["I / He / She / 你媽 → was；You / We / They → were","紅圈：at 9 last night、at this time yesterday、when …"]}),
  tn6:tnRule("tn6",{why:"已經做完、跟現在有關的事用現在完成式：have / has ＋ 過去分詞（動詞三態的第三格）。你媽是一個人用 has，I、you、很多人用 have。",
    trap:["has 後面是第三態：has eaten（不是 has ate）","already 放在 has 和第三態中間：has already spanked","紅圈：already、just、never、ever、yet"]}),
  tn7:tnRule("tn7",{why:"在過去某件事「之前」就已經做完的事用過去完成式：had ＋ 過去分詞。把 have / has 換成 had，就跑到過去了。had 誰都一樣。",
    trap:["had 後面也是第三態：had eaten（不是 had ate）","紅圈：before …、by the time …、when …（發生在更早之前）"]}),
  tn8:tnRule("tn8",{why:"站在過去（昨天）說「之後要做」的事用過去未來式：would ＋ 原形。把 will 換成 would，就是「過去說的未來」。常常跟 said、told 一起出現。",
    trap:["would 後面用原形：would spank（不是 would spanked）","紅圈：said / told … would"]})
};
const TN_SUM5={id:"tnA",name:"總表：動詞的第一個字管時間，後面管樣子",
  formula:'<b>動詞的第一個字管時間</b>：spanks / is / has（現在）→ spanked（過去）→ will（未來）<br><b>後面管樣子</b>：doing＝正在、done＝已經',
  why:"5 個時態不用死背。先問兩個問題：① 什麼時候？（現在、過去、未來）② 什麼樣子？（一般、正在、已經）。兩個答案拼起來就是時態。",
  ex:[["Your mom is spanking you now.","你媽正在揍你。"]],trap:["正在 → be ＋ doing","已經 → have / has ＋ done"],demo:[]};
const TN_SUM8={id:"tnB",name:"8 大時態總表：is→was、have→had、will→would",
  formula:'把第一個字換成過去：<b>is → was</b>（正在）、<b>has → had</b>（已經）、<b>will → would</b>（要）<br>後面的 doing / done / 原形 都不用動',
  why:"⑤⑦⑧ 都是把 ④⑥③ 的第一個字換成過去式：is spanking → was spanking、has spanked → had spanked、will spank → would spank。動詞的第一個字管時間，後面管樣子。",
  ex:[["Your mom was spanking you at 9 last night.","你媽昨晚 9 點正在揍你。"]],trap:["was / were 跟著主詞：I / he → was；you / they → were","had、would 誰都一樣"],demo:[]};

/* ---------- 單元 u5：基本 5 個 ---------- */
const TN_SECS={A:{name:"🎛️ 時態變身機",ins:"轉兩個轉盤，把句子變成上面那句中文"},
  B:{name:"🔍 紅圈偵探",ins:"先圈出時間線索，再選對的動詞"},
  C:{name:"⏳ 時光機",ins:"這句話發生在時間線的哪裡？"},
  D:{name:"✏️ 自己造句",ins:"用字卡排出這句中文（小心多出來的假字卡）"}};
GU.push({id:"u5",tn:1,week:"8 大時態",title:"秒懂 8 大時態（基本 5 個）",en:"Tenses ①②③④⑥",page:"你媽揍你口訣卡",icon:"🕰️",
rules:[TN_RULES.tn1,TN_RULES.tn2,TN_RULES.tn3,TN_RULES.tn4,TN_RULES.tn6,TN_SUM5],
secs:TN_SECS,
items:[
 ...[["mom","spank","tn1"],["mom","spank","tn2"],["mom","spank","tn3"],["mom","spank","tn4"],["mom","spank","tn6"],["cat","eat","tn2"],["bro","play","tn4"],["I","do","tn6"],["dad","sing","tn1"],["bro","swim","tn3"],["cat","drink","tn4"],["dad","write","tn6"]]
   .map((x,i)=>tnMorph("g5-A"+(i+1),x[2],x[0],x[1],x[2])),
 ...[["Grandma ___ (bake) cookies every Sunday.","every Sunday","bakes",["baked","is baking"],"tn1","奶奶每個星期天都烤餅乾。"],
     ["My brother always ___ (forget) his lunch box.","always","forgets",["forgot","will forget"],"tn1","我哥哥總是忘了帶便當。"],
     ["My dad usually ___ (drink) coffee in the morning.","usually","drinks",["drank","is drinking"],"tn1","我爸早上通常喝咖啡。"],
     ["We ___ (go) to the zoo last Saturday.","last Saturday","went",["go","have gone"],"tn2","我們上星期六去了動物園。"],
     ["The cat ___ (break) my cup two days ago.","two days ago","broke",["breaks","has broken"],"tn2","那隻貓兩天前打破了我的杯子。"],
     ["It ___ (rain) a lot last night.","last night","rained",["rains","will rain"],"tn2","昨晚雨下很大。"],
     ["I ___ (call) you tomorrow.","tomorrow","will call",["called","have called"],"tn3","我明天會打電話給你。"],
     ["Dad ___ (buy) a new car next year.","next year","will buy",["bought","buys"],"tn3","爸爸明年會買新車。"],
     ["Don't worry. I ___ (help) you later.","later","will help",["helped","help"],"tn3","別擔心，我等一下會幫你。"],
     ["Look! The baby ___ (eat) your homework!","Look!","is eating",["eats","ate"],"tn4","你看！寶寶正在吃你的功課！"],
     ["Shh! Mom ___ (sleep) right now.","right now","is sleeping",["sleeps","slept"],"tn4","噓！媽媽現在正在睡覺。"],
     ["Listen! My sister ___ (sing) in the shower.","Listen!","is singing",["sings","sang"],"tn4","你聽！我姐姐正在浴室唱歌。"],
     ["The dog has already ___ (eat) my sandwich.","already","eaten",["ate","eating"],"tn6","狗已經把我的三明治吃掉了。"],
     ["Oh no! Tom has just ___ (break) the window!","just","broken",["broke","breaking"],"tn6","糟了！Tom 剛剛把窗戶打破了！"],
     ["I have never ___ (see) a real panda.","never","seen",["saw","see"],"tn6","我從來沒看過真的貓熊。"]]
   .map((x,i)=>tnDetect("g5-B"+(i+1),x)),
 ...[["mom","spank","tn1"],["bro","play","tn2"],["cat","eat","tn3"],["dad","sing","tn4"],["I","do","tn6"]].map((x,i)=>tnTap("g5-C"+(i+1),x[2],x[0],x[1],x[2],false)),
 ...[["cat","drink","tn2"],["bro","run","tn1"],["mom","clean","tn4"],["I","eat","tn3"],["dad","write","tn6"],["bro","swim","tn2"]].map((x,i)=>tnWrite("g5-C"+(i+6),x[2],x[0],x[1],x[2],false)),
 ...[["mom","spank","tn1",["spanked","is"]],["mom","spank","tn2",["spanks","has"]],["cat","eat","tn6",["ate","is"]],["bro","swim","tn4",["is","swim"]],["dad","drink","tn3",["drinks","drank"]],["I","write","tn2",["writed","will"]],["cat","run","tn1",["run","ran"]],["mom","clean","tn6",["have","cleaning"]]]
   .map((x,i)=>tnBuildQ("g5-D"+(i+1),x[2],x[0],x[1],x[2],x[3])),
 tnMC("g5-X1","tnA","「正在」要用哪個公式？",["be + doing","have / has + done","will + do"],"Your mom is spanking you now.","你媽正在揍你。","正在 → be＋doing。"),
 tnMC("g5-X2","tnA","「已經」要用哪個公式？",["have / has + done","be + doing","did"],"Your mom has already spanked you.","你媽已經揍完你了。","已經 → have / has＋done（第三態）。"),
 tnMC("g5-X3","tnA","Your mom spanks you every day. 紅圈換成「昨天」，動詞要變成？",["spanked","spanks","is spanking"],"Your mom spanked you yesterday.","昨天你媽揍了你。","動詞的第一個字管時間：昨天 → 過去式 spanked。"),
 tnMC("g5-X4","tnA","I ___ already eaten my cookies.",["have","has","am"],"I have already eaten my cookies.","我已經吃完我的餅乾了。","已經＋I → have。"),
 tnMC("g5-X5","tnA","Your mom ___ spanking you now.",["is","are","has"],"Your mom is spanking you now.","你媽正在揍你。","正在＋你媽一個人 → is。"),
 tnMC("g5-X6","tnA","「你媽等一下要揍你」要用？",["will spank","spanks","has spanked"],"Your mom will spank you soon.","你媽等一下要揍你。","等一下要 → will＋原形。")
]});

/* ---------- 單元 u6：進階 3 個（u5 單元測驗 100 分後打開） ---------- */
GU.push({id:"u6",tn:1,lockBy:"u5",week:"8 大時態",title:"秒懂 8 大時態（進階 3 個）",en:"Tenses ⑤⑦⑧",page:"你媽揍你口訣卡",icon:"🚀",
rules:[TN_RULES.tn5,TN_RULES.tn7,TN_RULES.tn8,TN_SUM8],
secs:TN_SECS,
items:[
 ...[["mom","spank","tn5"],["mom","spank","tn7"],["mom","spank","tn8"],["bro","play","tn5"],["cat","eat","tn7"],["dad","sing","tn8"],["I","do","tn5"],["mom","drink","tn6"],["cat","run","tn2"],["bro","write","tn7"]]
   .map((x,i)=>Object.assign(tnMorph("g6-A"+(i+1),x[2],x[0],x[1],x[2]),{adv:true})),
 ...[["At 8 o'clock last night, I ___ (watch) TV.","At 8 o'clock last night","was watching",["am watching","were watching"],"tn5","昨晚 8 點我正在看電視。"],
     ["The kids ___ (play) football when it started to rain.","when it started to rain","were playing",["are playing","was playing"],"tn5","開始下雨的時候，孩子們正在踢足球。"],
     ["At this time yesterday, my brothers ___ (swim) in the sea.","At this time yesterday","were swimming",["are swimming","was swimming"],"tn5","昨天這個時候，我哥哥們正在海裡游泳。"],
     ["The cake was gone. The dog ___ (eat) it before we got home.","before we got home","had eaten",["has eaten","is eating"],"tn7","蛋糕不見了。我們回家前，狗已經把它吃掉了。"],
     ["By the time Dad woke up, I ___ (finish) breakfast.","By the time Dad woke up","had finished",["have finished","finish"],"tn7","等爸爸起床的時候，我已經吃完早餐了。"],
     ["Mom said she ___ (buy) me a puppy.","said","would buy",["would buys","will bought"],"tn8","媽媽說她會買一隻小狗給我。"],
     ["Tom told me he ___ (come) to my party.","told","would come",["would came","coming"],"tn8","Tom 跟我說他會來我的派對。"],
     ["Look! The cat ___ (climb) the tree.","Look!","is climbing",["climbs","climbed"],"tn4","你看！貓正在爬樹。"],
     ["I have already ___ (write) the letter.","already","written",["wrote","write"],"tn6","我已經寫好信了。"]]
   .map((x,i)=>tnDetect("g6-B"+(i+1),x)),
 ...[["mom","spank","tn5"],["mom","spank","tn7"],["mom","spank","tn8"],["cat","eat","tn4"],["bro","swim","tn6"],["dad","sing","tn2"]].map((x,i)=>tnTap("g6-C"+(i+1),x[2],x[0],x[1],x[2],true)),
 ...[["bro","play","tn5"],["cat","drink","tn7"],["dad","clean","tn8"],["I","run","tn5"],["mom","write","tn7"]].map((x,i)=>tnWrite("g6-C"+(i+7),x[2],x[0],x[1],x[2],true)),
 ...[["mom","spank","tn5",["is","spanked"]],["mom","spank","tn7",["has","spank"]],["mom","spank","tn8",["wills","spanked"]],["I","swim","tn5",["were","swam"]],["cat","eat","tn7",["ate","has"]],["dad","do","tn8",["wills","did"]]]
   .map((x,i)=>tnBuildQ("g6-D"+(i+1),x[2],x[0],x[1],x[2],x[3])),
 tnMC("g6-X1","tnB","Your mom is spanking you. 把 is 換成 was，變成？",["你媽昨晚 9 點正在揍你","你媽正在揍你","你媽已經揍完你了"],"Your mom was spanking you at 9 last night.","你媽昨晚 9 點正在揍你。","is → was：⑤ 過去進行式。"),
 tnMC("g6-X2","tnB","Your mom has spanked you. 把 has 換成 had，變成？",["你媽上學前已經揍完你了","昨天你媽揍了你","你媽正在揍你"],"Your mom had already spanked you before school.","你媽上學前已經揍完你了。","has → had：⑦ 過去完成式。"),
 tnMC("g6-X3","tnB","Your mom will spank you. 把 will 換成 would，變成？",["你媽昨天說今天要揍你","你媽等一下要揍你","你媽天天揍你"],"Yesterday, your mom said she would spank you today.","你媽昨天說今天要揍你。","will → would：⑧ 過去未來式。"),
 tnMC("g6-X4","tnB","動詞的「第一個字」管什麼？",["時間（現在、過去、未來）","樣子（正在、已經）","主詞是誰"],"Your mom was spanking you at 9 last night.","你媽昨晚 9 點正在揍你。","動詞的第一個字管時間，後面管樣子。"),
 tnMC("g6-X5","tnB","doing 和 done 管什麼？",["樣子：doing 正在、done 已經","時間","人數"],"Your mom has already spanked you.","你媽已經揍完你了。","後面管樣子：doing＝正在，done＝已經。"),
 tnMC("g6-X6","tnB","Yesterday, Dad said he ___ take me to the zoo today.",["would","was","has"],"Yesterday, Dad said he would take me to the zoo today.","爸爸昨天說今天要帶我去動物園。","昨天說今天要 → would＋原形。")
]});
