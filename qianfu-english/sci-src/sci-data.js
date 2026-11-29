/* ==================== 自然 Science 內容資料（Exploring Natural Resources 課本 p.3–14） ====================
   題目永久 ID：sci-<單元>-c<編號>（觀念題）、sci-<單元>-w-<字>-<題型>（單字題）。新增題目用新 ID，不重新編號。 */
const SCI_COLS=["F5B400","2E86DE","7F8C8D","E74C3C","27AE60","444444","E67E22","8D6E63"];
function svD(){return '<defs>'+SCI_COLS.map(c=>'<marker id="ah-'+c+'" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#'+c+'"/></marker>').join("")+"</defs>";}
function svW(bg,inner){return '<svg viewBox="0 0 360 240" xmlns="http://www.w3.org/2000/svg" role="img">'+svD()+'<rect width="360" height="240" fill="'+bg+'"/>'+inner+"</svg>";}
function svG(p,inner,cls,extra){return '<g data-p="'+p+'"'+(cls?' class="'+cls+'"':"")+(extra?" "+extra:"")+">"+inner+"</g>";}
function svE(x,y,e,s,cls){return '<text x="'+x+'" y="'+y+'" class="em'+(cls?" "+cls:"")+'" font-size="'+(s||28)+'">'+e+"</text>";}
function svL(x,y,t,s,a,cls){return '<text x="'+x+'" y="'+y+'" class="lb'+(cls?" "+cls:"")+'" font-size="'+(s||15)+'" text-anchor="'+(a||"middle")+'">'+t+"</text>";}
function svA(x1,y1,x2,y2,c,cls,w){return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="#'+c+'" stroke-width="'+(w||5)+'" stroke-linecap="round" marker-end="url(#ah-'+c+')" class="arw'+(cls?" "+cls:"")+'"/>';}
function svP(d,c,w,cls,mk){return '<path d="'+d+'" stroke="#'+c+'" stroke-width="'+(w||4)+'" fill="none" stroke-linecap="round"'+(mk?' marker-end="url(#ah-'+c+')"':"")+(cls?' class="'+cls+'"':"")+"/>";}
function svMv(p,x,y,e,dx,dy,s){return '<g data-p="'+p+'" class="mvit" style="--dx:'+dx+'px;--dy:'+dy+'px">'+svE(x,y,e,s||28)+"</g>";}

/* 100 杯水的格子 */
function svCups(){
  let salt="",fresh="",use="";
  for(let i=0;i<100;i++){
    const x=150+(i%10)*16,y=12+Math.floor(i/10)*16;
    if(i<97)salt+='<rect x="'+x+'" y="'+y+'" width="14" height="14" rx="3" fill="#1F5FA8"/>';
    else if(i<99)fresh+='<rect x="'+x+'" y="'+y+'" width="14" height="14" rx="3" fill="#FFFFFF" stroke="#64B5F6" stroke-width="1.5"/>';
    else use+='<rect x="'+x+'" y="'+y+'" width="14" height="14" rx="3" fill="#26C6DA" stroke="#00838F" stroke-width="1.5"/>';
  }
  return svG("salt",salt+'<rect x="150" y="196" width="12" height="12" rx="2" fill="#1F5FA8"/>'+svL(168,207,"97% saltwater 鹹水",13,"start"))+
    svG("fresh",fresh+'<rect x="150" y="216" width="12" height="12" rx="2" fill="#fff" stroke="#64B5F6"/>'+svL(168,227,"3% freshwater 淡水",13,"start"))+
    svG("usable",use+'<rect x="8" y="216" width="12" height="12" rx="2" fill="#26C6DA"/>'+svL(24,227,"under 1% usable",13,"start"));
}

const SCI_UNITS=[
/* ---------------- 0. Natural Resources ---------------- */
{id:"nr",icon:"🌍",en:"Natural Resources",zh:"自然資源是什麼",pg:"p.3",
 words:[
  {k:"natural-resource",w:"natural resource",pos:"n.",zh:"自然資源",pic:"🌍",a:"a-spin",def:"anything found in nature that humans can use",ex:"A natural resource is anything found in nature that humans can use."},
  {k:"renewable",w:"renewable",pos:"adj.",zh:"可再生的",pic:"♻️",a:"a-spin",def:"can be replaced quickly or never runs out",ex:"Sunlight, water, and air are renewable resources."},
  {k:"non-renewable",w:"non-renewable",pos:"adj.",zh:"不可再生的",pic:"⛔",a:"a-pulse",def:"cannot be replaced quickly and can run out",ex:"Fossil fuels are non-renewable resources."},
  {k:"replace",w:"replace",pos:"v.",zh:"補回來；取代",pic:"🔄",a:"a-spin",def:"to put something new where the old one was",ex:"Renewable resources replace themselves quickly."},
  {k:"run-out",w:"run out",pos:"phr.",zh:"用完",pic:"⌛",a:"a-wiggle",def:"to be all used up",ex:"Non-renewable resources can run out."},
  {k:"earth",w:"Earth",pos:"n.",zh:"地球",pic:"🌏",a:"a-float",def:"our planet",ex:"Everything we need comes from our planet, Earth."},
  {k:"scientist",w:"scientist",pos:"n.",zh:"科學家",pic:"🔬",a:"a-bounce",def:"a person who studies nature and how things work",ex:"A scientist splits natural resources into two main groups."}
 ],
 scenes:[{ti:"分成兩組",
  svg:svW("#EAF6FF",
   svG("earth",'<circle cx="180" cy="50" r="30" fill="#3D8FD6"/><path d="M160,38 q10,-8 18,2 q6,10 -6,14 q-10,2 -12,-16z M186,58 q12,-6 18,4 q-4,12 -16,8z M190,28 q8,0 10,6 q-6,4 -10,-6z" fill="#5DBB63"/>'+svL(180,100,"natural resources",15))+
   svG("binR",'<rect x="8" y="148" width="166" height="88" rx="12" fill="#DDF5E5" stroke="#27AE60" stroke-width="3"/>'+svL(91,168,"RENEWABLE",15,"middle","g")+svL(91,186,"可再生",14,"middle","g"))+
   svG("binN",'<rect x="186" y="148" width="166" height="88" rx="12" fill="#FFE8D6" stroke="#E67E22" stroke-width="3"/>'+svL(269,168,"NON-RENEWABLE",15,"middle","o")+svL(269,186,"不可再生",14,"middle","o"))+
   svMv("sun",40,40,"☀️",-10,176)+svMv("water",88,32,"💧",-26,184)+svMv("air",34,96,"🌬️",60,120)+svMv("plant",92,84,"🌱",34,132)+svMv("animal",136,120,"🐄",22,96)+
   svMv("oil",272,34,"🛢️",-62,182)+svMv("coal",322,40,"⚫",-76,176)+svMv("gas",326,96,"🔥",-44,120)+svMv("metal",268,86,"🔩",54,130)),
  nm:{earth:"Earth 地球",binR:"Renewable 可再生",binN:"Non-renewable 不可再生",sun:"Sunlight 陽光",water:"Water 水",air:"Air 空氣",plant:"Plants & Trees 植物",animal:"Animals 動物",oil:"Oil 石油",coal:"Coal 煤",gas:"Natural gas 天然氣",metal:"Minerals & metals 礦物金屬（金、銅、鐵）"},
  steps:[
   {f:"earth",en:"Earth gives us everything we need to live, grow, and play. We call these gifts natural resources.",zh:"你手上的木頭鉛筆、紙、桌上的水、呼吸的空氣，全都來自地球。",t:"natural resource 自然資源",k:"anything found in nature that humans can use 在大自然找到、人類可以用的東西"},
   {f:"binR",en:"Renewable resources can be replaced quickly or never run out.",zh:"可再生：很快就能補回來，或是永遠用不完。",t:"renewable 可再生的",k:"can be replaced quickly or never run out"},
   {f:"sun water air plant animal binR",mv:"sun water air plant animal",en:"Sunlight, water, air, plants and trees, and animals are renewable.",zh:"五個可再生資源：陽光、水、空氣、植物和樹、動物。",t:"5 renewables 五個可再生",k:"Sunlight · Water · Air · Plants & Trees · Animals"},
   {f:"binN",en:"Non-renewable resources cannot be replaced quickly and can run out.",zh:"不可再生：要很久很久才會形成，用完就沒有了。",t:"non-renewable 不可再生的",k:"cannot be replaced quickly and can run out"},
   {f:"oil coal gas metal binN",mv:"oil coal gas metal",en:"Fossil fuels like oil, coal, and natural gas, and minerals and metals like gold, copper, and iron are non-renewable.",zh:"化石燃料（石油、煤、天然氣）和礦物金屬（金、銅、鐵）都是不可再生的。",t:"non-renewables 不可再生的例子",k:"Fossil fuels (oil, coal, natural gas) · Minerals & metals (gold, copper, iron)"},
   {f:"binR binN",en:"Scientists split natural resources into two groups based on how quickly Earth can remake them.",zh:"分類的關鍵只有一個：地球能多快把它「再做出來」。",t:"How to sort? 怎麼分？",k:"how quickly Earth can remake them 地球多快能再做出來"}
  ],
  chant:[["陽光、水、空氣、植物、動物",2],["→ 可再生 ♻️",2],["石油、煤、天然氣、金銅鐵",4],["→ 會用完 ⛔",4]]
 }],
 qs:[
  {id:"c01",t:"pick",p:"A natural resource is anything found in ___ that humans can use.",o:["nature","a factory","a store","a computer"],why:"自然資源＝在大自然裡找到、人類可以用的東西。工廠、商店做出來的不算。"},
  {id:"c02",t:"pick",p:"What does renewable mean?",o:["It can be replaced quickly or never runs out.","It cannot be replaced and can run out.","It is made in a factory.","It is very expensive."],why:"renewable 可再生＝很快補回來或永遠用不完。"},
  {id:"c03",t:"sort",p:"把它們分到正確的組別",bins:["♻️ Renewable","⛔ Non-renewable"],items:[["Sunlight",0],["Coal",1],["Water",0],["Oil",1],["Animals",0],["Gold",1]],why:"陽光、水、空氣、植物、動物＝可再生；化石燃料和礦物金屬＝不可再生。"},
  {id:"c04",t:"pick",p:"Which one is NON-renewable?",o:["coal","sunlight","water","trees"],why:"煤是化石燃料，要幾百萬年才形成，會用完。"},
  {id:"c05",t:"pick",p:"Which one is renewable?",o:["air","oil","natural gas","iron"],why:"空氣永遠用不完，是可再生資源。"},
  {id:"c06",t:"tf",p:"Gold, copper, and iron are renewable resources.",a:false,why:"金、銅、鐵是礦物金屬，地球要很久才做得出來 → 不可再生。"},
  {id:"c07",t:"tf",p:"Scientists split natural resources into two groups based on how quickly Earth can remake them.",a:true,why:"對！分類看的是「地球多快能再做出來」。"},
  {id:"c08",t:"pick",p:"The wooden pencil in your hand comes from ___.",o:["trees","oil","gold","air"],why:"wooden＝木頭做的，木頭來自樹。"},
  {id:"c09",t:"robot",p:"Oil is renewable because we use it every day.",ok:false,fix:["Oil is non-renewable because it can run out.","Oil is renewable because it is a liquid.","Oil is renewable because it comes from Earth."],why:"每天用不代表可再生。石油要幾百萬年才形成，會用完 → 不可再生。"},
  {id:"c10",t:"pick",p:"為什麼陽光是可再生資源？",o:["It never runs out. 永遠用不完","It is hot. 它很熱","It is yellow. 它是黃色的","It is made in a factory. 工廠做的"],why:"陽光每天都有、永遠用不完，所以是可再生。"},
  {id:"c11",t:"pick",p:"Non-renewable resources cannot be replaced quickly and can ___.",o:["run out","grow back","never end","fly away"],why:"不可再生資源會用完（run out）。"},
  {id:"c13",t:"robot",p:"Sunlight is renewable because it never runs out.",ok:true,why:"對！陽光永遠用不完，是可再生資源。"},
  {id:"c12",t:"pick",p:"How many main groups of natural resources are there?",o:["two","three","five","ten"],why:"兩組：renewable 和 non-renewable。"}
 ]},

/* ---------------- 1. Sunlight ---------------- */
{id:"sun",icon:"☀️",en:"Sunlight",zh:"陽光",pg:"p.4–6",
 words:[
  {k:"sunlight",w:"sunlight",pos:"n.",zh:"陽光",pic:"☀️",a:"a-spin",def:"light from the Sun",ex:"Sunlight warms the Earth's air, land, and water.",x:["oxygen","carbon-dioxide"]},
  {k:"photosynthesis",w:"photosynthesis",pos:"n.",zh:"光合作用",pic:"🌿",a:"a-grow",def:"the way plants use sunlight, water, and air to make their own food",ex:"Plants make their own food. This process is called photosynthesis."},
  {k:"oxygen",w:"oxygen",pos:"n.",zh:"氧氣",pic:"💨",a:"a-float",def:"the gas humans and animals need to breathe",ex:"Plants release oxygen into the air.",x:["carbon-dioxide"]},
  {k:"carbon-dioxide",w:"carbon dioxide",pos:"n.",zh:"二氧化碳",pic:"☁️",a:"a-float",def:"a gas in the air that plants take in to make food",ex:"Plants take in carbon dioxide from the air.",x:["oxygen"]},
  {k:"glucose",w:"glucose",pos:"n.",zh:"葡萄糖（植物做的糖）",pic:"🍬",a:"a-bounce",def:"a kind of sugar that plants make as their food",ex:"The plant makes glucose, a kind of sugar."},
  {k:"chlorophyll",w:"chlorophyll",pos:"n.",zh:"葉綠素",pic:"🍃",a:"a-wiggle",def:"the green pigment in leaves that captures sunlight",ex:"Chlorophyll captures the sunlight."},
  {k:"release",w:"release",pos:"v.",zh:"釋放；放出",pic:"🎈",a:"a-float",def:"to let something go out",ex:"Plants release oxygen into the air."},
  {k:"survive",w:"survive",pos:"v.",zh:"生存；活下去",pic:"💪",a:"a-pulse",def:"to stay alive",ex:"Living things depend on sunlight to survive."},
  {k:"vitamin-d",w:"Vitamin D",pos:"n.",zh:"維生素 D",pic:"💊",a:"a-bounce",def:"something our body makes with sunlight that keeps our bones strong",ex:"The Sun helps our bodies produce Vitamin D."}
 ],
 scenes:[{ti:"光合作用",
  svg:svW("#F3FBE8",
   svG("sun",'<circle cx="44" cy="40" r="20" fill="#FFC93C"/>'+[0,45,90,135,180,225,270,315].map(a=>{const r=a*Math.PI/180;return '<line x1="'+(44+Math.cos(r)*25).toFixed(1)+'" y1="'+(40+Math.sin(r)*25).toFixed(1)+'" x2="'+(44+Math.cos(r)*32).toFixed(1)+'" y2="'+(40+Math.sin(r)*32).toFixed(1)+'" stroke="#FFB300" stroke-width="3" stroke-linecap="round"/>';}).join(""))+
   svG("leaf",'<path d="M118,128 C140,62 222,52 262,96 C232,160 160,174 118,128 Z" fill="#5CB85C" stroke="#2E7D32" stroke-width="3"/><path d="M118,128 C168,114 218,104 262,96" stroke="#2E7D32" stroke-width="3" fill="none"/><path d="M128,150 L140,222 M140,222 l-12,10 M140,222 l10,12 M140,222 l2,14" stroke="#8D6E63" stroke-width="4" fill="none" stroke-linecap="round"/>')+
   svG("chloro",'<circle cx="168" cy="110" r="6" fill="#1B5E20"/><circle cx="190" cy="98" r="6" fill="#1B5E20"/><circle cx="205" cy="122" r="6" fill="#1B5E20"/><circle cx="226" cy="104" r="6" fill="#1B5E20"/><circle cx="182" cy="132" r="6" fill="#1B5E20"/>',"hid pls")+
   svG("sunray",svA(70,58,138,98,"F5B400","flow")+svL(86,92,"sunlight",15),"hid")+
   svG("water",svA(70,226,128,168,"2E86DE","flow")+svE(48,222,"💧",24)+svL(80,200,"water H₂O",14,"end"),"hid")+
   svG("co2",'<circle cx="30" cy="140" r="14" fill="#B0BEC5"/><circle cx="48" cy="134" r="16" fill="#B0BEC5"/><circle cx="62" cy="144" r="12" fill="#B0BEC5"/>'+svL(46,145,"CO₂",14)+svA(76,138,116,128,"7F8C8D","flow"),"hid")+
   svG("o2",svA(250,84,296,48,"2E86DE","flow")+'<g class="rise"><circle cx="316" cy="36" r="16" fill="#BBDEFB" stroke="#2E86DE" stroke-width="2"/><circle cx="340" cy="60" r="7" fill="#BBDEFB" stroke="#2E86DE"/><circle cx="296" cy="18" r="5" fill="#BBDEFB" stroke="#2E86DE"/></g>'+svL(316,41,"O₂",14)+svL(316,78,"oxygen",14),"hid")+
   svG("glu",svA(238,140,286,178,"27AE60","flow")+svE(316,190,"🍬",30,"bob")+svL(316,226,"glucose",15),"hid")),
  nm:{sun:"Sun 太陽",leaf:"leaf 葉子",chloro:"chlorophyll 葉綠素",sunray:"sunlight 陽光",water:"water 水（H₂O）",co2:"carbon dioxide 二氧化碳",o2:"oxygen 氧氣",glu:"glucose 葡萄糖"},
  steps:[
   {f:"leaf",en:"Plants use sunlight, water, and air to make their own food. This process is called photosynthesis.",zh:"植物會自己做食物，這叫光合作用。photo＝光，synthesis＝合成：用光來做東西。",t:"photosynthesis 光合作用",k:"plants use sunlight, water, and air to make their own food"},
   {f:"sun sunray",show:"sunray",play:"sunray",en:"First, the leaf takes in sunlight.",zh:"材料 ①：陽光（提供能量）。",t:"IN ① sunlight 陽光",k:"gives the energy 提供能量"},
   {f:"water",show:"water",play:"water",en:"Second, water comes up from the roots.",zh:"材料 ②：水（H₂O），從根吸上來。",t:"IN ② water (H₂O) 水",k:"comes up from the roots 從根來"},
   {f:"co2",show:"co2",play:"co2",en:"Third, the leaf takes in carbon dioxide from the air.",zh:"材料 ③：空氣裡的二氧化碳（CO₂）。課本說的 air 就是指它。",t:"IN ③ carbon dioxide (CO₂)",k:"from the air 從空氣來"},
   {f:"chloro",show:"chloro",play:"chloro",en:"Chlorophyll, a green pigment inside the leaf, captures the sunlight.",zh:"葉綠素是葉子裡的綠色色素，負責「抓住」陽光。所以葉子是綠色的！",t:"chlorophyll 葉綠素",k:"green pigment that captures sunlight 抓住陽光的綠色色素"},
   {f:"o2",show:"o2",play:"o2",en:"The plant releases oxygen into the air. It is the gas humans and animals need to breathe.",zh:"產物 ①：氧氣（O₂）被釋放到空氣中——人和動物呼吸需要它。",t:"OUT ① oxygen (O₂) 氧氣",k:"released into the air — we breathe it 我們呼吸用"},
   {f:"glu",show:"glu",play:"glu",en:"The plant also makes glucose, a kind of sugar. This is its food. Without plants, animals and humans would have no food!",zh:"產物 ②：葡萄糖＝植物的食物（糖）。動物和人都靠吃植物，沒有光合作用就沒有食物！",t:"OUT ② glucose 葡萄糖",k:"sugar = the plant's food 植物的食物"}
  ],
  chant:[["陽光",1],["＋水",2],["＋二氧化碳",3],["→ 葉綠素抓光 →",4],["氧氣",5],["＋葡萄糖",6]]
 },{ti:"陽光的禮物",
  svg:svW("#0E1A3A",
   '<circle cx="120" cy="20" r="1.5" fill="#fff"/><circle cx="230" cy="30" r="1.5" fill="#fff"/><circle cx="300" cy="14" r="1.5" fill="#fff"/><circle cx="20" cy="200" r="1.5" fill="#fff"/><circle cx="350" cy="190" r="1.5" fill="#fff"/>'+
   svG("sun2",'<circle cx="46" cy="104" r="40" fill="#FFB300"/><circle cx="46" cy="104" r="48" fill="#FFB300" opacity=".25"/>')+
   svG("earth2",'<circle cx="318" cy="104" r="24" fill="#3D8FD6"/><path d="M304,96 q8,-8 16,0 q4,8 -6,10 q-8,0 -10,-10z M322,112 q8,-4 12,4 q-4,8 -12,4z" fill="#5DBB63"/>')+
   svG("dist",'<line x1="92" y1="104" x2="292" y2="104" stroke="#90A4AE" stroke-width="2" stroke-dasharray="6 6"/>'+svL(192,128,"150,000,000 km",14,"middle","w"))+
   svG("light",'<circle class="ldot" cx="92" cy="104" r="7" fill="#FFF59D"/>')+
   svG("timer",'<rect x="138" y="50" width="108" height="34" rx="8" fill="#000" fill-opacity=".45" stroke="#fff"/><text class="sct lb w" x="192" y="74" font-size="20" text-anchor="middle">⏱ 00:00</text>',"hid")+
   svG("warm",svE(90,190,"🌡️",30)+svE(140,190,"❄️",26,"fadeo")+svL(115,226,"warmth 溫暖",14,"middle","w"),"hid")+
   svG("vitd",svE(232,190,"💪",30)+svE(270,192,"💊",24)+svL(252,226,"Vitamin D",14,"middle","w"),"hid")),
  nm:{sun2:"the Sun 太陽",earth2:"Earth 地球",dist:"距離：約 1 億 5 千萬公里",light:"sunlight 陽光",timer:"8 分 20 秒",warm:"warmth 溫暖",vitd:"Vitamin D 維生素 D"},
  steps:[
   {f:"sun2",en:"Almost every living thing on Earth depends on sunlight to survive.",zh:"地球上幾乎所有生物，都要靠陽光才能活下去。",t:"depend on sunlight 依靠陽光",k:"almost every living thing 幾乎所有生物"},
   {f:"warm",show:"warm",play:"warm",en:"Sunlight warms the Earth's air, land, and water. Without the heat from the Sun, the Earth would be covered in ice!",zh:"溫暖與氣候：陽光讓空氣、陸地、水變暖。沒有太陽，地球會被冰蓋滿！",t:"Warmth & Climate 溫暖與氣候",k:"warms air, land, and water 沒有太陽→地球全是冰"},
   {f:"vitd",show:"vitd",play:"vitd",en:"The Sun helps our bodies produce Vitamin D, which keeps us healthy and prevents illnesses.",zh:"維生素 D：曬太陽讓身體做出維生素 D，骨頭強壯、比較不會生病。缺少它，骨頭會變弱、容易累。",t:"Vitamin D 維生素 D",k:"Sun helps our bodies produce it → healthy 健康"},
   {f:"light timer dist",show:"timer",fx:"light",en:"Light from the Sun takes about 8 minutes and 20 seconds to reach Earth.",zh:"太陽光要大約 8 分 20 秒才到地球，因為太陽離我們大約 1 億 5 千萬公里。每天看到的日出，其實是 8 分鐘前的光！",t:"8 min 20 s ⏱",k:"time for sunlight to reach Earth 陽光到地球要的時間"},
   {f:"light",fx:"light",en:"Light travels an incredible 300,000 kilometers every second!",zh:"光速：每秒大約 30 萬公里，一秒可以繞地球 7 圈半！",t:"300,000 km / second",k:"the speed of light 光速"},
   {f:"sun2 earth2",en:"Fun fact: the Sun gives Earth more energy in one hour than the whole world uses in a year!",zh:"太陽 1 小時給地球的能量，比全世界一整年用的還多！",t:"1 hour > 1 year",k:"Sun's energy in 1 hour > the world uses in 1 year"}
  ],
  chant:[["溫暖",1],["維生素 D",2],["8 分 20 秒",3],["每秒 30 萬公里",4]]
 }],
 qs:[
  {id:"c01",t:"pick",p:"Plants use sunlight, water, and ___ to make their own food.",o:["air","sand","milk","rocks"],why:"光合作用的材料：陽光、水、空氣（裡的二氧化碳）。"},
  {id:"c02",t:"pick",p:"What do plants RELEASE during photosynthesis?",o:["oxygen","carbon dioxide","sand","sunlight"],why:"植物吸進二氧化碳，放出（release）氧氣。"},
  {id:"c03",t:"pick",p:"What does chlorophyll do?",o:["It captures the sunlight.","It makes the leaf fall.","It drinks the rain.","It turns oxygen into rocks."],why:"葉綠素是綠色色素，負責抓住陽光。"},
  {id:"c04",t:"pick",p:"Glucose is a kind of ___.",o:["sugar","gas","rock","light"],why:"glucose 葡萄糖是一種糖，是植物的食物。"},
  {id:"c05",t:"sort",p:"光合作用：哪些是材料（IN），哪些是產物（OUT）？",bins:["⬇️ IN 材料","⬆️ OUT 產物"],items:[["sunlight",0],["water",0],["carbon dioxide",0],["oxygen",1],["glucose",1]],why:"IN：陽光、水、二氧化碳；OUT：氧氣、葡萄糖。"},
  {id:"c06",t:"tf",p:"Without plants using solar energy to grow, animals and humans would have no food to eat.",a:true,why:"對！動物和人都靠植物（或吃植物的動物）當食物。"},
  {id:"c07",t:"pick",p:"How long does light from the Sun take to reach Earth?",o:["about 8 minutes and 20 seconds","about 1 second","about 1 hour","about 8 days"],why:"大約 8 分 20 秒，因為太陽離地球約 1 億 5 千萬公里。"},
  {id:"c08",t:"pick",p:"Light travels about ___ kilometers every second.",o:["300,000","3,000","150,000,000","20,000"],why:"光速每秒約 30 萬公里（300,000 km）。1 億 5 千萬是太陽到地球的距離。"},
  {id:"c09",t:"pick",p:"The Sun helps our bodies produce ___.",o:["Vitamin D","oxygen","coal","glucose"],why:"曬太陽讓身體做出維生素 D。"},
  {id:"c10",t:"tf",p:"Without the heat from the Sun, the Earth would be covered in ice.",a:true,why:"對！陽光讓空氣、陸地、水變暖。"},
  {id:"c11",t:"robot",p:"Plants release carbon dioxide when they make food.",ok:false,fix:["Plants release oxygen when they make food.","Plants release water when they make food.","Plants release sunlight when they make food."],why:"植物吸收二氧化碳、放出氧氣，機器人說反了。"},
  {id:"c12",t:"pick",p:"Why do most leaves look green?",o:["Chlorophyll is a green pigment.","They are wet.","They are full of glucose.","The sky is blue."],why:"葉綠素（chlorophyll）是綠色的色素。"},
  {id:"c13",t:"pick",p:"缺少陽光、維生素 D 不夠，可能會怎樣？",o:["weak bones 骨頭變弱","stronger muscles 肌肉更強","more oxygen 氧氣變多","faster light 光變快"],why:"課本圖：缺少陽光 → 骨頭變弱、免疫力低、疲累、肌肉無力。"},
  {id:"c15",t:"robot",p:"Chlorophyll is green, and it captures the sunlight.",ok:true,why:"對！葉綠素是綠色的色素，負責抓住陽光。"},
  {id:"c14",t:"tf",p:"The Sun provides more energy to Earth in one hour than the entire world uses in a whole year.",a:true,why:"對！這是課本的 Fun Fact。"}
 ]},

/* ---------------- 2. Water ---------------- */
{id:"water",icon:"💧",en:"Water",zh:"水",pg:"p.7",
 words:[
  {k:"water-cycle",w:"water cycle",pos:"n.",zh:"水循環",pic:"🔄",a:"a-spin",def:"the way water moves from Earth's surface to the air and back again",ex:"Evaporation, condensation, precipitation, and collection make up the water cycle."},
  {k:"evaporation",w:"evaporation",pos:"n.",zh:"蒸發",pic:"♨️",a:"a-float",def:"when the sun heats water and turns it into water vapor",ex:"Evaporation turns water into water vapor."},
  {k:"condensation",w:"condensation",pos:"n.",zh:"凝結",pic:"☁️",a:"a-pulse",def:"when water vapor cools down and turns into tiny droplets, forming clouds",ex:"Condensation forms the clouds."},
  {k:"precipitation",w:"precipitation",pos:"n.",zh:"降水（雨、雪、冰雹）",pic:"🌧️",a:"a-drip",def:"when water falls back to the ground as rain, snow, hail, or sleet",ex:"Precipitation can be rain, snow, hail, or sleet."},
  {k:"collection",w:"collection",pos:"n.",zh:"匯集",pic:"🌊",a:"a-slide",def:"when water gathers in rivers, lakes, and oceans",ex:"Collection is when water gathers in rivers, lakes, and oceans."},
  {k:"transpiration",w:"transpiration",pos:"n.",zh:"蒸散作用",pic:"🌿",a:"a-wiggle",def:"when plants release water vapor through tiny openings in their leaves",ex:"Transpiration happens through tiny openings in leaves."},
  {k:"water-vapor",w:"water vapor",pos:"n.",zh:"水蒸氣",pic:"💨",a:"a-float",def:"water in the form of a gas",ex:"When the sun heats water, it turns into water vapor.",x:["freshwater","saltwater","evaporation"]},
  {k:"saltwater",w:"saltwater",pos:"n.",zh:"鹹水；海水",pic:"🌊",a:"a-slide",def:"water that is full of salt, like the ocean",ex:"Humans cannot drink saltwater.",x:["water-vapor","freshwater"]},
  {k:"freshwater",w:"freshwater",pos:"n.",zh:"淡水",pic:"🚰",a:"a-drip",def:"clean water that is not salty",ex:"Most freshwater is frozen ice.",x:["water-vapor","saltwater","glacier"]},
  {k:"glacier",w:"glacier",pos:"n.",zh:"冰河",pic:"🏔️",a:"a-float",def:"a huge, slow-moving mass of ice",ex:"Most freshwater is locked away in a glacier or an ice cap."}
 ],
 scenes:[{ti:"水循環",
  svg:svW("#E6F4FF",
   svG("sunw",'<circle cx="338" cy="24" r="16" fill="#FFC93C"/>')+
   svG("land",'<path d="M150,240 L150,196 L360,196 L360,240 Z" fill="#9CCC65"/><path d="M176,196 L250,92 L328,196 Z" fill="#90A4AE"/><path d="M238,110 L250,92 L262,110 L255,106 L250,112 L245,106 Z" fill="#fff"/>')+
   svG("ocean",'<path d="M0,186 Q40,178 80,186 T160,186 L160,240 L0,240 Z" fill="#2E86DE"/>'+svL(62,226,"ocean 海洋",15,"middle","w"))+
   svG("river",svP("M232,126 C220,150 204,162 190,176 C176,190 166,192 152,194","2E86DE",6,"flow",1)+svL(250,226,"④ Collection",15),"")+
   svG("evap",svP("M28,176 q8,-10 0,-20 q-8,-10 0,-20 q8,-10 0,-20","5DADE2",3,"",1)+svP("M58,176 q8,-10 0,-20 q-8,-10 0,-20 q8,-10 0,-20","5DADE2",3,"",1)+svP("M88,176 q8,-10 0,-20 q-8,-10 0,-20 q8,-10 0,-20","5DADE2",3,"",1)+svL(62,98,"① Evaporation",15),"hid rise2")+
   svG("cloud",'<g class="cl"><circle cx="160" cy="46" r="16" fill="#fff" stroke="#B0BEC5" stroke-width="2"/><circle cx="182" cy="36" r="20" fill="#fff" stroke="#B0BEC5" stroke-width="2"/><circle cx="206" cy="46" r="16" fill="#fff" stroke="#B0BEC5" stroke-width="2"/><rect x="160" y="40" width="46" height="22" fill="#fff"/></g>'+svL(84,36,"② Condensation",15),"hid")+
   svG("rain",'<g class="fall"><line x1="166" y1="68" x2="160" y2="86" stroke="#2E86DE" stroke-width="3"/><line x1="182" y1="70" x2="176" y2="88" stroke="#2E86DE" stroke-width="3"/><line x1="198" y1="68" x2="192" y2="86" stroke="#2E86DE" stroke-width="3"/><line x1="214" y1="70" x2="208" y2="88" stroke="#2E86DE" stroke-width="3"/></g>'+svL(282,62,"③ Precipitation",15),"hid")+
   svG("tree",svE(332,170,"🌳",44))+
   svG("trans",svP("M322,140 q6,-8 0,-16 q-6,-8 0,-16","66BB6A",3,"",1)+svP("M342,140 q6,-8 0,-16 q-6,-8 0,-16","66BB6A",3,"",1)+svL(356,100,"Transpiration",14,"end"),"hid rise2")),
  nm:{sunw:"Sun 太陽：提供熱，讓水蒸發",land:"land & mountain 陸地和山",ocean:"ocean 海洋",river:"river 河流（匯集）",evap:"evaporation 蒸發",cloud:"cloud 雲（凝結）",rain:"rain 雨（降水）",tree:"tree 樹",trans:"transpiration 蒸散作用"},
  steps:[
   {f:"ocean sunw",en:"The water cycle is the way water moves from the Earth's surface to the air and back again.",zh:"水循環：水從地面跑到空中，再回到地面，一直轉圈圈。",t:"water cycle 水循環",k:"surface → air → back again 地面→空中→回來"},
   {f:"evap sunw",show:"evap",play:"evap",en:"Evaporation: the sun heats up water in rivers, lakes, and oceans, turning it into water vapor.",zh:"① 蒸發：太陽把水曬熱，變成看不見的水蒸氣往上飄。",t:"① Evaporation 蒸發",k:"sun heats water → water vapor 水→水蒸氣"},
   {f:"cloud",show:"cloud",play:"cloud",en:"Condensation: water vapor in the air cools down and turns back into tiny droplets, forming clouds.",zh:"② 凝結：水蒸氣到高空變冷，變回小水滴，聚在一起變成雲。就像冰飲料杯子外面的小水珠！",t:"② Condensation 凝結",k:"vapor cools → tiny droplets → clouds"},
   {f:"rain",show:"rain",play:"rain",en:"Precipitation: the droplets get big and heavy enough to fall back to the ground as rain, snow, hail, or sleet.",zh:"③ 降水：水滴變大變重就掉下來——雨、雪、冰雹、雨夾雪都算。",t:"③ Precipitation 降水",k:"falls as rain, snow, hail, or sleet"},
   {f:"river ocean",play:"river",en:"Collection: the water gathers in rivers, lakes, and oceans. Then the cycle starts again.",zh:"④ 匯集：水流進河流、湖泊、海洋，又可以再蒸發，循環重新開始。",t:"④ Collection 匯集",k:"water gathers in rivers, lakes, oceans"},
   {f:"tree trans",show:"trans",play:"trans",en:"Transpiration: plants release water vapor into the air through tiny openings in their leaves, called stomata.",zh:"加分：蒸散作用——植物從葉子上的小孔（氣孔 stomata）放出水蒸氣。",t:"Transpiration 蒸散作用",k:"plants release water vapor through stomata 葉子的小孔"}
  ],
  chant:[["<u>E</u>very",1],["<u>C</u>loud",2],["<u>P</u>ours",3],["<u>C</u>arefully",4],["＝ Evaporation → Condensation → Precipitation → Collection（蒸發、凝結、降水、匯集）",4]]
 },{ti:"地球的水",
  svg:svW("#F0F8FF",
   svG("globe",'<circle cx="64" cy="64" r="44" fill="#2E86DE"/><path d="M40,46 q12,-10 22,0 q6,12 -8,16 q-12,2 -14,-16z M70,78 q12,-6 18,6 q-6,12 -18,6z" fill="#66BB6A"/>'+svL(64,70,"71%",22,"middle","w")+svL(64,128,"of the surface",13))+
   svCups()+
   svG("forms",svE(22,160,"🌊",24)+svL(22,186,"liquid",13)+svE(64,160,"❄️",24)+svL(64,186,"solid",13)+svE(106,160,"💨",24)+svL(106,186,"gas",13),"hid")),
  nm:{globe:"Earth 地球：71% 的表面是水",salt:"saltwater 鹹水 97%",fresh:"freshwater 淡水 3%",usable:"usable water 可用的水（不到 1%）",forms:"three forms 三態"},
  steps:[
   {f:"globe",en:"About 71 percent of Earth's surface is covered in water. That is why our planet looks like a bright blue marble from space.",zh:"地球表面大約 71% 是水，所以從太空看像一顆藍色彈珠。",t:"71% 🌍",k:"of Earth's surface is covered in water 地表被水覆蓋"},
   {f:"salt",en:"Saltwater is 97 percent of Earth's water. It is in the oceans, and humans and land animals cannot drink it.",zh:"如果地球的水是 100 杯：97 杯是海裡的鹹水，人和陸地動物不能喝。",t:"Saltwater 97% 鹹水",k:"in the oceans — cannot drink 不能喝"},
   {f:"fresh usable",en:"Freshwater is only 3 percent. But most of it is locked away as frozen ice in glaciers and ice caps!",zh:"只有 3 杯是淡水，而且大部分被冰在冰河和冰帽裡。",t:"Freshwater 3% 淡水",k:"most is frozen in glaciers & ice caps 大多結成冰"},
   {f:"usable",en:"Usable water is less than 1 percent. It is liquid freshwater in rivers, lakes, and underground wells.",zh:"真正能用的不到 1 杯：河流、湖泊、地下井裡的液態淡水。所以要省水！",t:"Usable: less than 1% 可用水",k:"rivers, lakes, underground wells 河、湖、地下井"},
   {f:"forms",show:"forms",play:"forms",en:"Water is the only natural resource found on Earth in three forms: liquid, solid, and gas.",zh:"水是唯一有三種樣子的自然資源：液體（河、海）、固體（冰、雪）、氣體（看不見的水蒸氣）。",t:"3 forms 三態",k:"liquid 液體 · solid 固體 · gas 氣體"}
  ],
  chant:[["71% 地表",0],["97 鹹",1],["3 淡",2],["不到 1 能用",3]]
 }],
 qs:[
  {id:"c01",t:"order",p:"把水循環排出正確順序",items:["Evaporation","Condensation","Precipitation","Collection"],why:"蒸發 → 凝結 → 降水 → 匯集（Every Cloud Pours Carefully）。"},
  {id:"c02",t:"pick",p:"Water vapor cools down and turns into tiny droplets, forming clouds. This is ___.",o:["condensation","evaporation","precipitation","collection"],why:"變冷變成小水滴、形成雲＝凝結 condensation。"},
  {id:"c03",t:"pick",p:"The sun heats water and turns it into water vapor. This is ___.",o:["evaporation","condensation","precipitation","transpiration"],why:"太陽把水曬成水蒸氣＝蒸發 evaporation。"},
  {id:"c04",t:"pick",p:"Rain, snow, hail, and sleet are all kinds of ___.",o:["precipitation","condensation","evaporation","collection"],why:"從雲掉下來的水都叫降水 precipitation。"},
  {id:"c05",t:"pick",p:"Plants release water vapor through tiny openings in their leaves. This is ___.",o:["transpiration","precipitation","collection","condensation"],why:"植物從葉子的小孔放出水蒸氣＝蒸散作用 transpiration。"},
  {id:"c06",t:"pick",p:"About ___ of Earth's surface is covered in water.",o:["71%","97%","3%","50%"],why:"地表約 71% 是水。97% 是「地球的水裡面鹹水的比例」，不要搞混。"},
  {id:"c07",t:"pick",p:"Most of Earth's water is ___.",o:["saltwater in the oceans","freshwater in rivers","ice in the fridge","water vapor in the air"],why:"97% 是海裡的鹹水。"},
  {id:"c08",t:"pick",p:"Where is most of Earth's FRESHWATER?",o:["frozen in glaciers and ice caps","in rivers","in the oceans","in the clouds"],why:"淡水只有 3%，而且大部分結成冰在冰河、冰帽裡。"},
  {id:"c09",t:"pick",p:"How much of Earth's water is usable liquid freshwater?",o:["less than 1%","3%","71%","97%"],why:"可以用的液態淡水不到 1%：河、湖、地下井。"},
  {id:"c10",t:"tf",p:"Humans can drink saltwater from the ocean.",a:false,why:"海水太鹹，人和陸地動物不能喝。"},
  {id:"c11",t:"pick",p:"Ice and snow are water in its ___ form.",o:["solid","liquid","gas","metal"],why:"冰和雪是固體 solid；河、海是液體；看不見的水蒸氣是氣體。"},
  {id:"c12",t:"robot",p:"Evaporation is when rain falls from the clouds.",ok:false,fix:["Precipitation is when rain falls from the clouds.","Condensation is when rain falls from the clouds.","Collection is when rain falls from the clouds."],why:"雨掉下來是降水 precipitation；蒸發是水變水蒸氣往上飄。"},
  {id:"c13",t:"tf",p:"The water cycle helps to provide fresh water for plants and animals.",a:true,why:"對！水循環一直把淡水送回陸地。"},
  {id:"c15",t:"robot",p:"Condensation is when water vapor cools down and forms clouds.",ok:true,why:"對！水蒸氣變冷變成小水滴，聚成雲。"},
  {id:"c14",t:"pick",p:"冰飲料杯子外面出現小水珠，跟水循環的哪一步一樣？",o:["Condensation 凝結","Evaporation 蒸發","Precipitation 降水","Collection 匯集"],why:"空氣裡的水蒸氣碰到冰杯變冷，變回小水滴＝凝結。"}
 ]},

/* ---------------- 3. Air ---------------- */
{id:"air",icon:"🌬️",en:"Air",zh:"空氣",pg:"p.8",
 words:[
  {k:"air",w:"air",pos:"n.",zh:"空氣",pic:"🌬️",a:"a-slide",def:"invisible gases that wrap around our planet",ex:"Air is a natural resource made of invisible gases.",x:["atmosphere","gas","ozone-layer"]},
  {k:"invisible",w:"invisible",pos:"adj.",zh:"看不見的",pic:"👻",a:"a-fade",def:"cannot be seen",ex:"We cannot see air because it is invisible."},
  {k:"gas",w:"gas",pos:"n.",zh:"氣體",pic:"🎈",a:"a-float",def:"something like air that is not solid or liquid",ex:"Oxygen is a gas.",x:["air"]},
  {k:"atmosphere",w:"atmosphere",pos:"n.",zh:"大氣層",pic:"🌏",a:"a-spin",def:"the layers of air around the Earth",ex:"The atmosphere burns up space rocks.",x:["ozone-layer","air"]},
  {k:"ozone-layer",w:"ozone layer",pos:"n.",zh:"臭氧層",pic:"🛡️",a:"a-pulse",def:"a layer of gas high above us that blocks harmful rays from the Sun",ex:"The ozone layer blocks harmful rays from the Sun.",x:["atmosphere"]},
  {k:"breathe",w:"breathe",pos:"v.",zh:"呼吸",pic:"👃",a:"a-pulse",def:"to take air in and out of your body",ex:"People and animals breathe in oxygen."},
  {k:"wind-turbine",w:"wind turbine",pos:"n.",zh:"風力發電機",pic:"🌀",a:"a-spin",def:"a giant machine that the wind spins to make electricity",ex:"Wind can spin a giant wind turbine."},
  {k:"electricity",w:"electricity",pos:"n.",zh:"電",pic:"⚡",a:"a-flash",def:"power for lights and machines",ex:"Wind turbines make clean electricity."},
  {k:"pollution",w:"pollution",pos:"n.",zh:"污染",pic:"🏭",a:"a-shake",def:"dirty things that harm the air, water, or land",ex:"Wind power makes electricity without any pollution."},
  {k:"harmful",w:"harmful",pos:"adj.",zh:"有害的",pic:"⚠️",a:"a-flash",def:"can hurt people or living things",ex:"The ozone layer blocks harmful rays."}
 ],
 scenes:[{ti:"大氣層五層",
  svg:svW("#A8DCF7",
   svG("exo",'<rect x="0" y="0" width="360" height="46" fill="#233F82"/>'+svE(284,22,"🛰️",22)+svL(8,28,"Exosphere 外氣層",15,"start","w"))+
   svG("thermo",'<rect x="0" y="46" width="360" height="48" fill="#2F5FB0"/><path d="M190,86 q15,-22 30,0 t30,0 t30,0" stroke="#69F0AE" stroke-width="4" fill="none" opacity=".85"/>'+svL(8,76,"Thermosphere 增溫層",15,"start","w"))+
   svG("meso",'<rect x="0" y="94" width="360" height="46" fill="#4A86D4"/>'+svL(8,122,"Mesosphere 中氣層",15,"start","w"))+
   svG("meteor",svE(272,116,"☄️",22,"bob"))+
   svG("strato",'<rect x="0" y="140" width="360" height="50" fill="#78B4EC"/>'+svL(8,184,"Stratosphere 平流層",15,"start","w"))+
   svG("ozone",'<rect x="0" y="146" width="360" height="16" fill="#F6C26B" opacity=".9"/>'+svL(354,159,"ozone layer O₃ 臭氧層",13,"end"))+
   svG("tropo",'<rect x="0" y="190" width="360" height="50" fill="#A8DCF7"/><path d="M0,240 L40,214 L70,226 L110,204 L150,240 Z" fill="#6D8E5A"/>'+svE(232,206,"✈️",18)+svE(292,212,"☁️",20)+svL(8,234,"Troposphere 對流層",15,"start"))+
   svG("rays3",svA(214,8,200,140,"E74C3C","flow",4)+svA(236,8,222,140,"E74C3C","flow",4)+svE(196,12,"☀️",18),"hid")),
  nm:{exo:"Exosphere 外氣層（衛星）",thermo:"Thermosphere 增溫層（極光）",meso:"Mesosphere 中氣層（流星）",meteor:"meteor 流星：太空岩石在大氣層燒掉",strato:"Stratosphere 平流層",ozone:"ozone layer 臭氧層 O₃",tropo:"Troposphere 對流層（我們住這裡）",rays3:"harmful rays 有害光線，被臭氧層擋住"},
  steps:[
   {f:"exo thermo meso strato tropo",en:"Air is made of invisible gases that wrap around our planet like a blanket. We could not live for more than a few minutes without it!",zh:"空氣是看不見的氣體，像毯子一樣包住地球。沒有空氣，我們只能活幾分鐘。地球外面的空氣分成五層，叫大氣層。",t:"air · atmosphere 空氣・大氣層",k:"invisible gases, like a blanket 看不見的氣體像毯子"},
   {f:"tropo",en:"The lowest layer is the troposphere. We live here, and our weather happens here.",zh:"① 最下層：對流層。我們住在這裡，雲、雨、飛機都在這一層。",t:"① Troposphere 對流層",k:"lowest layer · we live here, weather 天氣在這層"},
   {f:"strato ozone rays3",show:"rays3",play:"rays3",en:"Next is the stratosphere. The ozone layer is here. It blocks harmful rays from the Sun.",zh:"② 第二層：平流層。臭氧層（O₃）就在這裡，擋住太陽的有害光線。課本上紅色箭頭就是指這裡！",t:"② Stratosphere 平流層",k:"ozone layer O₃ blocks harmful rays 擋住有害光線"},
   {f:"meso meteor",play:"meteor",en:"Next is the mesosphere. Space rocks burn up here as meteors.",zh:"③ 第三層：中氣層。太空岩石在這裡燒掉，變成流星。",t:"③ Mesosphere 中氣層",k:"meteors burn up 流星燒掉"},
   {f:"thermo",en:"Then comes the thermosphere. Auroras happen here.",zh:"④ 第四層：增溫層，漂亮的極光在這裡。",t:"④ Thermosphere 增溫層",k:"aurora 極光"},
   {f:"exo",en:"The top layer is the exosphere. Satellites fly here.",zh:"⑤ 最外層：外氣層，人造衛星在這裡。",t:"⑤ Exosphere 外氣層",k:"satellites 人造衛星"}
  ],
  chant:[["<u>T</u>he",1],["<u>S</u>trong",2],["<u>M</u>an",3],["<u>T</u>akes",4],["<u>E</u>ggs",5],["＝ Troposphere → Stratosphere → Mesosphere → Thermosphere → Exosphere（對、平、中、增、外）",5]]
 },{ti:"空氣的四個工作",
  svg:svW("#F4FBFF",
   '<line x1="180" y1="6" x2="180" y2="234" stroke="#CFD8DC" stroke-width="2"/><line x1="6" y1="120" x2="354" y2="120" stroke="#CFD8DC" stroke-width="2"/>'+
   svG("lungs",svE(44,70,"👦",40)+svL(90,18,"① Breathing",14))+
   svG("plant3",svE(140,74,"🌱",36))+
   svG("o2arc",svP("M122,50 Q92,28 66,46","2E86DE",4,"flow",1)+svL(94,38,"O₂",14)+svP("M66,96 Q94,116 124,96","7F8C8D",4,"flow",1)+svL(96,114,"CO₂",14),"hid")+
   svG("turbine",'<line x1="268" y1="54" x2="268" y2="112" stroke="#78909C" stroke-width="5"/><g class="blades"><path d="M268,54 L264,22 L272,22 Z" fill="#ECEFF1" stroke="#78909C"/><path d="M268,54 L297,66 L292,73 Z" fill="#ECEFF1" stroke="#78909C"/><path d="M268,54 L240,68 L244,74 Z" fill="#ECEFF1" stroke="#78909C"/></g><circle cx="268" cy="54" r="5" fill="#546E7A"/>'+svP("M196,48 h26","90CAF9",3,"flow",1)+svP("M196,64 h26","90CAF9",3,"flow",1)+svE(326,96,"⚡",24)+svL(270,18,"② Wind Power",14))+
   svG("cloud3",'<circle cx="62" cy="160" r="14" fill="#fff" stroke="#90A4AE"/><circle cx="82" cy="152" r="18" fill="#fff" stroke="#90A4AE"/><circle cx="102" cy="160" r="14" fill="#fff" stroke="#90A4AE"/><rect x="62" y="156" width="40" height="18" fill="#fff"/><g class="fall"><line x1="66" y1="182" x2="62" y2="196" stroke="#2E86DE" stroke-width="3"/><line x1="82" y1="184" x2="78" y2="198" stroke="#2E86DE" stroke-width="3"/><line x1="98" y1="182" x2="94" y2="196" stroke="#2E86DE" stroke-width="3"/></g>'+svE(148,176,"🌡️",26)+svL(90,136,"③ Weather",14))+
   svG("shield",'<path d="M216,240 A54,54 0 0 1 324,240 Z" fill="#3D8FD6"/><path d="M200,240 A70,70 0 0 1 340,240" stroke="#F39C12" stroke-width="6" fill="none"/>'+svA(226,140,240,170,"E74C3C","",4)+svA(262,134,266,164,"E74C3C","",4)+svE(322,154,"☄️",22,"bob")+svL(270,136,"④ Protection",14,"end")))
  ,
  nm:{lungs:"people breathe 人呼吸",plant3:"plants 植物",o2arc:"O₂ 和 CO₂ 的交換",turbine:"wind turbine 風力發電機",cloud3:"weather 天氣",shield:"protective layer 保護層"},
  steps:[
   {f:"lungs plant3 o2arc",show:"o2arc",play:"o2arc",en:"Oxygen for breathing: people and animals breathe in oxygen and breathe out carbon dioxide, which plants then use to grow.",zh:"① 呼吸：人吸進氧氣、吐出二氧化碳；植物再用二氧化碳長大，又放出氧氣，互相幫忙！",t:"① Oxygen for Breathing 呼吸",k:"breathe in O₂ · out CO₂ → plants use CO₂"},
   {f:"turbine",play:"turbine",en:"Wind power: moving air, called wind, can spin giant wind turbines to make clean electricity without any pollution.",zh:"② 風力：流動的空氣叫風，能轉動巨大的風力發電機，做出乾淨、沒有污染的電。",t:"② Wind Power 風力",k:"wind spins turbines → clean electricity 乾淨的電"},
   {f:"cloud3",play:"cloud3",en:"Weather maker: air carries clouds, rain, and changing temperatures around the planet, which creates our weather.",zh:"③ 天氣製造者：空氣帶著雲、雨、溫度到處跑，就產生了天氣。",t:"③ Weather Maker 天氣製造者",k:"air carries clouds, rain, temperatures"},
   {f:"shield",play:"shield",en:"Protective layer: the ozone layer blocks harmful rays from the Sun, and the atmosphere burns up space rocks before they reach the ground.",zh:"④ 保護層：臭氧層擋住太陽的有害光線；大氣層把太空岩石燒掉，不會砸到地面。",t:"④ Protective Layer 保護層",k:"ozone blocks harmful rays; atmosphere burns space rocks"},
   {f:"lungs",en:"Fun fact: you breathe in and out about 20,000 times every single day, usually without even thinking about it!",zh:"你每天大約呼吸 2 萬次，而且都不用想！",t:"20,000 breaths a day",k:"每天呼吸約 2 萬次"}
  ],
  chant:[["呼吸",0],["發電",1],["天氣",2],["保護",3]]
 }],
 qs:[
  {id:"c01",t:"pick",p:"Air is made of ___ gases that wrap around our planet like a blanket.",o:["invisible","purple","solid","frozen"],why:"空氣是看不見的（invisible）氣體。"},
  {id:"c02",t:"pick",p:"People and animals breathe IN ___.",o:["oxygen","carbon dioxide","smoke","water"],why:"吸進氧氣、吐出二氧化碳。"},
  {id:"c03",t:"pick",p:"People breathe OUT carbon dioxide. What uses it to grow?",o:["plants","rocks","clouds","cars"],why:"植物用二氧化碳做光合作用、長大。"},
  {id:"c04",t:"pick",p:"Moving air is called ___.",o:["wind","rain","ice","light"],why:"流動的空氣叫風 wind。"},
  {id:"c05",t:"pick",p:"Wind turbines make clean electricity without any ___.",o:["pollution","air","wind","metal"],why:"風力發電不會造成污染。"},
  {id:"c06",t:"pick",p:"What blocks harmful rays from the Sun?",o:["the ozone layer","clouds in the troposphere","wind turbines","the oceans"],why:"臭氧層擋住有害光線。"},
  {id:"c07",t:"pick",p:"In which layer is the ozone layer?",o:["stratosphere","troposphere","exosphere","mesosphere"],why:"臭氧層在平流層（stratosphere），課本紅色箭頭指的地方。"},
  {id:"c08",t:"order",p:"從地面往上，排出大氣層的順序",items:["Troposphere","Stratosphere","Mesosphere","Thermosphere","Exosphere"],why:"對 → 平 → 中 → 增 → 外（The Strong Man Takes Eggs）。"},
  {id:"c09",t:"pick",p:"We live in the ___, where weather happens.",o:["troposphere","stratosphere","exosphere","thermosphere"],why:"我們住在最下層的對流層，天氣也在這層。"},
  {id:"c10",t:"tf",p:"The atmosphere burns up space rocks before they can reach the ground.",a:true,why:"對！太空岩石在大氣層燒掉，變成流星。"},
  {id:"c11",t:"pick",p:"Ozone is O₃. The oxygen we breathe is ___.",o:["O₂","O₃","CO₂","H₂O"],why:"我們呼吸的氧氣是 O₂；臭氧是 O₃。"},
  {id:"c12",t:"robot",p:"We can live for many days without air.",ok:false,fix:["We could not live for more than a few minutes without air.","We can live for many years without air.","We can live without air if we drink water."],why:"沒有空氣，我們只能活幾分鐘。"},
  {id:"c13",t:"pick",p:"About how many times do you breathe every day?",o:["20,000","200","2","2,000,000"],why:"每天大約 20,000 次。"},
  {id:"c15",t:"robot",p:"The ozone layer is in the stratosphere.",ok:true,why:"對！臭氧層在平流層，課本紅色箭頭指的地方。"},
  {id:"c14",t:"pick",p:"空氣為什麼叫 Weather Maker？",o:["It carries clouds, rain, and temperatures. 帶著雲、雨、溫度跑","It makes electricity. 它會發電","It blocks rays. 它擋光","It is invisible. 它看不見"],why:"空氣把雲、雨、冷熱帶到各地，就形成天氣。"}
 ]},

/* ---------------- 4. Trees and Plants ---------------- */
{id:"plant",icon:"🌳",en:"Trees and Plants",zh:"樹和植物",pg:"p.9",
 words:[
  {k:"wood",w:"wood",pos:"n.",zh:"木頭",pic:"🌲",a:"a-float",def:"the hard material that comes from trees",ex:"Wood from trees is used to build houses."},
  {k:"furniture",w:"furniture",pos:"n.",zh:"家具",pic:"🛋️",a:"a-bounce",def:"tables, chairs, beds, and sofas",ex:"Wood is used to build furniture."},
  {k:"wildlife",w:"wildlife",pos:"n.",zh:"野生動物",pic:"🐿️",a:"a-bounce",def:"animals that live in nature",ex:"Trees are homes for wildlife.",x:["mammal"]},
  {k:"mammal",w:"mammal",pos:"n.",zh:"哺乳動物",pic:"🐒",a:"a-wiggle",def:"an animal that feeds milk to its babies",ex:"A squirrel is a mammal that lives in trees.",x:["wildlife"]},
  {k:"branch",w:"branch",pos:"n.",zh:"樹枝",pic:"🌿",a:"a-wiggle",def:"the part of a tree that grows out like an arm",ex:"A bird builds its home on a branch.",x:["trunk","root"]},
  {k:"trunk",w:"trunk",pos:"n.",zh:"樹幹",pic:"🌳",a:"a-pulse",def:"the thick main stem of a tree",ex:"The trunk is the thick main part of a tree.",x:["root","branch"]},
  {k:"root",w:"root",pos:"n.",zh:"根",pic:"🌱",a:"a-grow",def:"the part of a plant that grows under the ground",ex:"A root grows under the ground.",x:["trunk","branch"]},
  {k:"grain",w:"grain",pos:"n.",zh:"穀物（米、麥）",pic:"🌾",a:"a-wiggle",def:"seeds like rice and wheat that we eat",ex:"Rice is a grain that comes from a plant."},
  {k:"mature",w:"mature",pos:"adj.",zh:"成熟的；長大的",pic:"🌳",a:"a-grow",def:"fully grown",ex:"A single mature tree can produce enough oxygen for two people."}
 ],
 scenes:[{ti:"一棵樹的四個工作",
  svg:svW("#EFFAF0",
   '<rect x="0" y="200" width="360" height="40" fill="#A1887F"/><rect x="0" y="196" width="360" height="6" fill="#7CB342"/>'+
   svG("rootp",svP("M180,202 C176,218 160,226 140,232","6D4C41",5)+svP("M180,202 C184,218 200,226 222,232","6D4C41",5)+svP("M180,202 L182,236","6D4C41",5))+
   svG("trunkp",'<rect x="166" y="110" width="28" height="92" fill="#8D6E63"/><ellipse cx="180" cy="150" rx="6" ry="8" fill="#4E342E"/>')+
   svG("leaves",'<circle cx="150" cy="80" r="40" fill="#4CAF50"/><circle cx="210" cy="80" r="40" fill="#4CAF50"/><circle cx="180" cy="50" r="42" fill="#66BB6A"/><circle cx="180" cy="98" r="36" fill="#43A047"/>')+
   svG("homes",svP("M168,118 L128,108","6D4C41",4)+'<ellipse cx="128" cy="106" rx="16" ry="6" fill="#8D6E63"/>'+svE(128,92,"🐦",22)+svE(208,150,"🐿️",22)+svE(236,224,"🐭",18)+svE(216,62,"🐛",16))+
   svG("co2in",svA(24,40,104,64,"7F8C8D","flow")+svL(32,28,"CO₂",15),"hid")+
   svG("o2out",svA(254,62,326,38,"2E86DE","flow")+svL(326,64,"O₂",15),"hid")+
   svG("wood",svA(198,176,262,176,"444444","flow")+svE(290,160,"🏠",26)+svE(332,160,"🛋️",24)+svE(312,196,"📄",22),"hid")+
   svG("fruit",svE(150,82,"🍎",20)+svE(206,58,"🍐",18)+svE(36,184,"🌰",22)+svE(70,184,"🌾",24),"hid")+
   svG("people2",svE(40,112,"👫",32)+svL(40,142,"2 people",14),"hid")),
  nm:{rootp:"roots 根",trunkp:"trunk 樹幹",leaves:"leaves 葉子",homes:"homes for wildlife 動物的家",co2in:"CO₂ 進入",o2out:"O₂ 放出",wood:"wood 木頭的用途",fruit:"food 食物",people2:"2 people 兩個人"},
  steps:[
   {f:"leaves trunkp rootp",en:"Trees and plants are a renewable resource. When one is cut down for wood or paper, a new one can be planted and grown to take its place.",zh:"樹和植物是可再生資源：砍了一棵，可以再種一棵補回來。",t:"renewable 可再生",k:"cut one down → plant a new one 砍了再種"},
   {f:"leaves co2in o2out",show:"co2in o2out",play:"co2in o2out",en:"Oxygen factories: through photosynthesis, trees and plants take in carbon dioxide and release the oxygen we breathe.",zh:"① 氧氣工廠：光合作用吸進二氧化碳、放出我們呼吸的氧氣。",t:"① Oxygen Factories 氧氣工廠",k:"take in CO₂ → release O₂"},
   {f:"homes",play:"homes",en:"Homes for wildlife: birds, insects, and many mammals build their homes in branches, trunks, and roots.",zh:"② 野生動物的家：鳥住樹枝、松鼠住樹幹、小動物住樹根旁邊。",t:"② Homes for Wildlife 動物的家",k:"branches · trunks · roots 樹枝、樹幹、樹根"},
   {f:"wood trunkp",show:"wood",play:"wood",en:"Useful materials: wood from trees is used to build houses and furniture and to make paper.",zh:"③ 有用的材料：木頭可以蓋房子、做家具、做紙。",t:"③ Useful Materials 有用的材料",k:"wood → houses, furniture, paper"},
   {f:"fruit",show:"fruit",play:"fruit",en:"Food source: fruits, vegetables, nuts, and grains all come from plants.",zh:"④ 食物來源：水果、蔬菜、堅果、穀物都來自植物。",t:"④ Food Source 食物來源",k:"fruits, vegetables, nuts, grains"},
   {f:"people2 leaves",show:"people2",play:"people2",en:"Fun fact: a single mature tree can produce enough oxygen in one year for two people to breathe!",zh:"一棵長大的樹，一年做出的氧氣夠兩個人呼吸！",t:"1 tree → 2 people",k:"enough oxygen for one year 一年的氧氣"}
  ],
  chant:[["Oxygen 氧氣",1],["Homes 家",2],["Materials 材料",3],["Food 食物",4]]
 }],
 qs:[
  {id:"c01",t:"tf",p:"Trees and plants are a non-renewable resource.",a:false,why:"樹砍了可以再種，是可再生資源。"},
  {id:"c02",t:"pick",p:"When a tree is cut down for wood or paper, what can we do?",o:["Plant a new one to take its place.","Wait one day for it to come back.","Make a tree from plastic.","Nothing."],why:"再種一棵新的樹補回來。"},
  {id:"c03",t:"pick",p:"Trees take in ___ and release oxygen.",o:["carbon dioxide","oxygen","sugar","salt"],why:"光合作用：吸 CO₂、放 O₂。"},
  {id:"c04",t:"pick",p:"Birds, insects, and mammals build homes in branches, trunks, and ___.",o:["roots","clouds","rocks","rivers"],why:"樹枝、樹幹、樹根都是動物的家。"},
  {id:"c05",t:"pick",p:"Wood from trees is used to build houses and furniture and to make ___.",o:["paper","glass","steel","plastic"],why:"木頭可以做紙。玻璃來自沙、鋼來自鐵、塑膠來自石油。"},
  {id:"c06",t:"pick",p:"Which food does NOT come from plants?",o:["eggs","rice","apples","nuts"],why:"蛋來自雞（動物）；米、蘋果、堅果都來自植物。"},
  {id:"c07",t:"pick",p:"A single mature tree can produce enough oxygen in one year for ___ people.",o:["two","ten","one hundred","zero"],why:"一棵成熟的樹，一年的氧氣夠兩個人呼吸。"},
  {id:"c08",t:"sort",p:"樹的哪一個工作？把例子分到對的組",bins:["🫧 Oxygen","🏠 Homes","🪵 Materials","🍎 Food"],items:[["release oxygen",0],["a bird's nest on a branch",1],["a wooden chair",2],["apples and rice",3]],why:"放氧氣＝氧氣工廠；鳥巢＝動物的家；木頭椅子＝材料；蘋果和米＝食物。"},
  {id:"c09",t:"robot",p:"Plants are called oxygen factories because they make carbon dioxide.",ok:false,fix:["Plants are called oxygen factories because they release the oxygen we breathe.","Plants are called oxygen factories because they are made in factories.","Plants are called oxygen factories because they eat oxygen."],why:"植物放出氧氣，所以叫氧氣工廠。"},
  {id:"c11",t:"robot",p:"Trees give homes to birds, insects, and mammals.",ok:true,why:"對！樹枝、樹幹、樹根都是動物的家。"},
  {id:"c10",t:"pick",p:"為什麼樹是「可再生」資源？",o:["可以再種新的樹補回來","樹永遠不會死","樹是工廠做的","樹不能被砍"],why:"砍了一棵，可以再種一棵長大。",say:"When one is cut down for wood or paper, a new one can be planted to take its place."}
 ]},

/* ---------------- 5. Animals ---------------- */
{id:"animal",icon:"🐝",en:"Animals",zh:"動物",pg:"p.10",
 words:[
  {k:"farm-animal",w:"farm animal",pos:"n.",zh:"農場動物",pic:"🐄",a:"a-bounce",def:"an animal that lives on a farm, like a cow or a chicken",ex:"A farm animal such as a cow gives us milk.",x:["cattle"]},
  {k:"wool",w:"wool",pos:"n.",zh:"羊毛",pic:"🐑",a:"a-bounce",def:"the soft hair of sheep",ex:"Wool from sheep is used to make clothing.",x:["leather"]},
  {k:"leather",w:"leather",pos:"n.",zh:"皮革",pic:"👞",a:"a-wiggle",def:"material made from the skin of cattle",ex:"Leather from cattle is used to make shoes.",x:["wool"]},
  {k:"cattle",w:"cattle",pos:"n.",zh:"牛（總稱）",pic:"🐂",a:"a-shake",def:"cows and bulls",ex:"Leather comes from cattle.",x:["farm-animal"]},
  {k:"pollinator",w:"pollinator",pos:"n.",zh:"授粉者",pic:"🐝",a:"a-slide",def:"an animal that carries pollen from flower to flower",ex:"A bee is a pollinator.",x:["insect"]},
  {k:"pollen",w:"pollen",pos:"n.",zh:"花粉",pic:"🌼",a:"a-spin",def:"the yellow powder inside flowers",ex:"Bees carry pollen from flower to flower."},
  {k:"insect",w:"insect",pos:"n.",zh:"昆蟲",pic:"🐞",a:"a-wiggle",def:"a small animal with six legs",ex:"Bees and other insects carry pollen.",x:["pollinator"]},
  {k:"ecosystem",w:"ecosystem",pos:"n.",zh:"生態系",pic:"🌍",a:"a-spin",def:"all the living things in a place and how they work together",ex:"Every animal helps keep the ecosystem healthy."},
  {k:"balance",w:"balance",pos:"n.",zh:"平衡",pic:"⚖️",a:"a-wiggle",def:"when things are even and work well together",ex:"Animals help keep nature in balance."},
  {k:"clothing",w:"clothing",pos:"n.",zh:"衣服",pic:"👕",a:"a-wiggle",def:"things we wear",ex:"Wool is used to make clothing."}
 ],
 scenes:[{ti:"動物的四個工作",
  svg:svW("#F6FBEA",
   '<rect x="0" y="206" width="360" height="34" fill="#C5E1A5"/>'+
   svG("cow",svE(36,46,"🐄",34))+svG("chick",svE(90,50,"🐔",28))+
   svG("foodp",svE(28,92,"🥛",22)+svE(62,92,"🥚",22)+svE(96,92,"🍖",22)+svL(62,120,"milk · eggs · meat",12),"hid")+
   svG("sheep",svE(34,154,"🐑",32))+svG("cattle",svE(100,154,"🐂",32))+
   svG("matp",svE(34,192,"👕",22)+svL(34,226,"wool",13)+svE(100,192,"👞",22)+svL(100,226,"leather",13),"hid")+
   svG("flowers",svE(200,196,"🌼",28)+svE(300,196,"🌸",28))+
   svG("bee",'<g class="beefly">'+svE(204,160,"🐝",26)+'<circle cx="214" cy="172" r="3" fill="#FBC02D"/><circle cx="208" cy="176" r="2.5" fill="#FBC02D"/></g>')+
   svG("fruit5",svE(336,160,"🍎",24),"hid")+
   svG("scale",svE(270,58,"⚖️",34)+svE(222,62,"🐝",16)+svE(322,62,"🐋",30)+svL(270,100,"bee → whale",13),"hid")),
  nm:{cow:"cow 牛",chick:"chicken 雞",foodp:"food 食物：牛奶、蛋、肉",sheep:"sheep 羊",cattle:"cattle 牛（總稱）",matp:"materials 材料：羊毛、皮革",flowers:"flowers 花",bee:"bee 蜜蜂（授粉者）",fruit5:"fruit 水果",scale:"balance 平衡"},
  steps:[
   {f:"cow chick sheep cattle bee",en:"Animals are a renewable resource that provide us with food and materials, and they help keep nature in balance.",zh:"動物也是可再生資源（會生寶寶），給我們食物和材料，還讓大自然保持平衡。",t:"renewable 可再生",k:"food · materials · balance 食物、材料、平衡"},
   {f:"cow chick foodp",show:"foodp",play:"foodp",en:"Food: farm animals such as cows and chickens give us milk, eggs, and meat.",zh:"① 食物：牛和雞給我們牛奶、蛋和肉。",t:"① Food 食物",k:"cows & chickens → milk, eggs, meat"},
   {f:"sheep cattle matp",show:"matp",play:"matp",en:"Materials: wool from sheep and leather from cattle are used to make clothing and other goods.",zh:"② 材料：羊毛（來自羊）做毛衣；皮革（來自牛）做鞋子、包包。",t:"② Materials 材料",k:"wool ← sheep · leather ← cattle"},
   {f:"bee flowers fruit5",show:"fruit5",play:"bee fruit5",en:"Pollinators: bees and other insects carry pollen from flower to flower, which helps grow the fruits and vegetables we eat.",zh:"③ 授粉者：蜜蜂把花粉從一朵花帶到另一朵花，花才會結出水果和蔬菜。",t:"③ Pollinators 授粉者",k:"carry pollen flower → flower → fruits grow"},
   {f:"scale",show:"scale",play:"scale",en:"Balance in nature: every animal, from the smallest bee to the largest whale, plays an important part in keeping ecosystems healthy.",zh:"④ 大自然的平衡：從最小的蜜蜂到最大的鯨魚，每種動物都有工作，生態系才健康。",t:"④ Balance in Nature 平衡",k:"from the smallest bee to the largest whale 每種都重要"},
   {f:"bee fruit5",play:"bee",en:"Fun fact: about one-third of all the food we eat exists because of pollinators like bees, butterflies, and hummingbirds!",zh:"我們吃的食物大約三分之一，要感謝蜜蜂、蝴蝶、蜂鳥這些授粉者！",t:"1/3 of our food",k:"because of pollinators 感謝授粉者"}
  ],
  chant:[["Food 吃",1],["Materials 穿",2],["Pollinators 花",3],["Balance 平衡",4]]
 }],
 qs:[
  {id:"c01",t:"pick",p:"Farm animals such as cows and chickens give us milk, eggs, and ___.",o:["meat","wool","wood","gold"],why:"牛和雞給我們牛奶、蛋、肉。"},
  {id:"c02",t:"pick",p:"Wool comes from ___.",o:["sheep","cattle","chickens","bees"],why:"羊毛來自羊。"},
  {id:"c03",t:"pick",p:"Leather comes from ___.",o:["cattle","sheep","bees","trees"],why:"皮革來自牛（cattle）。"},
  {id:"c04",t:"pick",p:"What do bees carry from flower to flower?",o:["pollen","water","oxygen","leather"],why:"蜜蜂帶著花粉（pollen）。"},
  {id:"c05",t:"pick",p:"Why are pollinators important?",o:["They help grow the fruits and vegetables we eat.","They make electricity.","They make wool.","They block harmful rays."],why:"授粉讓花結出水果和蔬菜。"},
  {id:"c06",t:"tf",p:"Only big animals like whales are important for ecosystems.",a:false,why:"從最小的蜜蜂到最大的鯨魚，每種動物都重要。"},
  {id:"c07",t:"pick",p:"About how much of our food exists because of pollinators?",o:["one-third","all of it","none of it","one-tenth"],why:"大約三分之一（one-third）。"},
  {id:"c08",t:"sort",p:"這是食物還是材料？",bins:["🍽️ Food 食物","🧵 Materials 材料"],items:[["milk",0],["wool",1],["eggs",0],["leather",1],["meat",0]],why:"牛奶、蛋、肉＝食物；羊毛、皮革＝材料。"},
  {id:"c09",t:"robot",p:"Bees carry oxygen from flower to flower.",ok:false,fix:["Bees carry pollen from flower to flower.","Bees carry wool from flower to flower.","Bees carry water from flower to flower."],why:"蜜蜂帶的是花粉 pollen。"},
  {id:"c11",t:"robot",p:"Wool comes from sheep, and leather comes from cattle.",ok:true,why:"對！羊毛來自羊，皮革來自牛。"},
  {id:"c10",t:"pick",p:"Which one is a pollinator?",o:["butterfly","cow","sheep","whale"],why:"蝴蝶、蜜蜂、蜂鳥都是授粉者。"}
 ]},

/* ---------------- 6. Fossil Fuels ---------------- */
{id:"fossil",icon:"🛢️",en:"Fossil Fuels",zh:"化石燃料",pg:"p.11",
 words:[
  {k:"fossil-fuel",w:"fossil fuel",pos:"n.",zh:"化石燃料",pic:"⛽",a:"a-pulse",def:"fuel formed deep underground from the remains of ancient plants and animals",ex:"Oil is a fossil fuel.",x:["petroleum","coal","natural-gas"]},
  {k:"remains",w:"remains",pos:"n.",zh:"遺骸（死後留下的部分）",pic:"🍂",a:"a-fall",def:"what is left after a plant or animal dies",ex:"Fossil fuels formed from the remains of ancient plants and animals."},
  {k:"ancient",w:"ancient",pos:"adj.",zh:"古老的；遠古的",pic:"🏺",a:"a-wiggle",def:"very, very old",ex:"Ancient plants and animals lived hundreds of millions of years ago."},
  {k:"underground",w:"underground",pos:"adv.",zh:"在地底下",pic:"⛏️",a:"a-shake",def:"under the ground",ex:"Fossil fuels formed deep underground."},
  {k:"pressure",w:"pressure",pos:"n.",zh:"壓力",pic:"⬇️",a:"a-bounce",def:"a strong pushing force",ex:"Heat and pressure slowly turned them into fuels."},
  {k:"petroleum",w:"petroleum",pos:"n.",zh:"石油",pic:"🛢️",a:"a-wiggle",def:"oil; a thick liquid pumped up from underground",ex:"Oil is also called petroleum.",alt:["oil"],x:["gasoline","fossil-fuel"]},
  {k:"coal",w:"coal",pos:"n.",zh:"煤",pic:"⚫",a:"a-pulse",def:"a solid black rock that is burned to make electricity",ex:"Coal is a solid black rock.",x:["fossil-fuel"]},
  {k:"natural-gas",w:"natural gas",pos:"n.",zh:"天然氣",pic:"🔥",a:"a-flash",def:"an invisible gas piped into homes for cooking and heating",ex:"Natural gas is an invisible gas piped into homes.",x:["fossil-fuel"]},
  {k:"refine",w:"refine",pos:"v.",zh:"提煉",pic:"⚗️",a:"a-wiggle",def:"to clean something and change it into useful things",ex:"Factories refine oil into gasoline and plastic.",x:["gasoline","petroleum"]},
  {k:"gasoline",w:"gasoline",pos:"n.",zh:"汽油",pic:"⛽",a:"a-bounce",def:"fuel for cars that is made from oil",ex:"Oil is refined into gasoline.",x:["petroleum","refine"]}
 ],
 scenes:[{ti:"化石燃料怎麼來的",
  svg:svW("#DDF0FF",
   '<rect x="0" y="40" width="360" height="8" fill="#6DBE45"/><rect x="0" y="48" width="360" height="42" fill="#C8A27A"/><rect x="0" y="90" width="360" height="45" fill="#B08860"/><rect x="0" y="135" width="360" height="50" fill="#8D6E4F"/><rect x="0" y="185" width="360" height="55" fill="#6D4C41"/>'+
   svG("ancient",svE(36,26,"🌴",26)+svE(84,28,"🌿",22)+svE(126,28,"🐚",20))+
   svMv("rem1",214,28,"🍂",0,84,18)+svMv("rem2",240,28,"🐚",0,84,16)+svMv("rem3",266,28,"🍂",0,84,18)+
   svG("press",svA(214,54,214,84,"444444","flow",4)+svA(240,54,240,84,"444444","flow",4)+svA(266,54,266,84,"444444","flow",4),"hid")+
   svG("heat",'<ellipse cx="180" cy="226" rx="160" ry="12" fill="#FF7043" opacity=".7" class="pls"/>'+svL(180,231,"heat 熱",13,"middle","w"),"hid")+
   svG("clock",svE(334,104,"⏳",24)+svL(334,130,"millions",12,"middle","w")+svL(334,144,"of years",12,"middle","w"),"hid")+
   svG("rig",'<path d="M58,40 L70,6 L82,40 M62,28 L78,28 M64,18 L76,18" stroke="#37474F" stroke-width="3" fill="none"/><line x1="70" y1="40" x2="70" y2="188" stroke="#263238" stroke-width="3"/>',"hid")+
   svG("oil",'<path d="M40,204 C40,188 100,186 104,202 C108,218 44,222 40,204 Z" fill="#111"/>'+svL(72,234,"oil 液體",13,"middle","w"),"hid")+
   svG("mine",svE(176,24,"⛏️",22),"hid")+
   svG("coal",'<path d="M156,170 L168,152 L188,156 L198,172 L180,182 Z" fill="#212121"/><path d="M190,176 L200,162 L212,170 L206,182 Z" fill="#212121"/>'+svL(184,200,"coal 固體",13,"middle","w"),"hid")+
   svG("gas",'<ellipse cx="294" cy="162" rx="36" ry="16" fill="#ECEFF1" stroke="#90A4AE" stroke-dasharray="4 3"/>'+svL(294,167,"gas 氣體",13),"hid")+
   svG("pipe",'<polyline points="294,146 294,34 318,34" stroke="#90A4AE" stroke-width="4" fill="none"/>'+svE(334,24,"🏠",22)+svE(350,36,"🔥",12),"hid")),
  nm:{ancient:"ancient plants & animals 古老的動植物",rem1:"remains 遺骸",rem2:"remains 遺骸",rem3:"remains 遺骸",press:"pressure 壓力",heat:"heat 熱",clock:"millions of years 幾百萬年",rig:"oil well 油井",oil:"oil 石油（液體）",mine:"mine 礦坑",coal:"coal 煤（固體）",gas:"natural gas 天然氣（氣體）",pipe:"pipe to homes 管線送到家"},
  steps:[
   {f:"ancient",en:"Hundreds of millions of years ago, ancient plants and animals lived on Earth.",zh:"好幾億年前，地球上住著古老的植物和動物。",t:"ancient plants & animals 古老的動植物",k:"hundreds of millions of years ago 好幾億年前"},
   {f:"rem1 rem2 rem3",mv:"rem1 rem2 rem3",en:"Their remains were buried deep underground.",zh:"牠們死掉後留下的遺骸，被一層一層的泥土蓋住，越埋越深。",t:"remains → deep underground",k:"遺骸被埋到地底深處"},
   {f:"press heat clock",show:"press heat clock",play:"press heat",en:"Heat and pressure slowly turned them into the fuels we use today.",zh:"地底的高熱＋上面重重的壓力，花了好幾百萬年，慢慢把遺骸變成燃料。",t:"heat + pressure 熱＋壓力",k:"slowly, over millions of years 好幾百萬年"},
   {f:"oil rig",show:"oil rig",play:"oil",en:"Oil, also called petroleum, is a thick liquid pumped up from underground and refined into gasoline, jet fuel, and even plastic.",zh:"石油：黏稠的液體，從地底抽上來，提煉成汽油、飛機燃料，甚至塑膠！",t:"Oil (Petroleum) 石油",k:"thick liquid → gasoline, jet fuel, plastic"},
   {f:"coal mine",show:"coal mine",play:"coal",en:"Coal is a solid black rock that is mined from the ground and burned to make electricity.",zh:"煤：黑色的固體石頭，從地下挖出來燒，用來發電。",t:"Coal 煤",k:"solid black rock → burned to make electricity"},
   {f:"gas pipe",show:"gas pipe",play:"gas",en:"Natural gas is an invisible gas piped into homes for cooking, heating, and generating power.",zh:"天然氣：看不見的氣體，用管線送到家裡煮飯、取暖，也能發電。",t:"Natural Gas 天然氣",k:"invisible gas → cooking, heating, power"},
   {f:"clock",play:"clock",en:"It can take millions of years for fossil fuels to form, which is why we cannot make more once they run out.",zh:"化石燃料要幾百萬年才形成，用完就沒有了 → 不可再生！",t:"non-renewable 不可再生",k:"millions of years to form 用完就沒了"}
  ],
  chant:[["石油＝液體",3],["煤＝固體",4],["天然氣＝氣體",5],["→ 用完就沒了",6]]
 }],
 qs:[
  {id:"c01",t:"pick",p:"Fossil fuels formed from the remains of ancient ___.",o:["plants and animals","rocks and metals","clouds","plastic toys"],why:"化石燃料來自古代動植物的遺骸。"},
  {id:"c02",t:"pick",p:"What slowly turned the remains into fuels?",o:["heat and pressure","sunlight and water","wind and rain","ice"],why:"地底的熱和壓力，花幾百萬年慢慢變成燃料。"},
  {id:"c03",t:"pick",p:"Which fossil fuel is a THICK LIQUID?",o:["oil","coal","natural gas","gold"],why:"石油是黏稠的液體。"},
  {id:"c04",t:"pick",p:"Which fossil fuel is a SOLID BLACK ROCK?",o:["coal","oil","natural gas","copper"],why:"煤是黑色的固體石頭。"},
  {id:"c05",t:"pick",p:"Which fossil fuel is an INVISIBLE GAS piped into homes?",o:["natural gas","oil","coal","iron"],why:"天然氣是看不見的氣體，用管線送到家。"},
  {id:"c06",t:"pick",p:"Oil can be refined into gasoline, jet fuel, and even ___.",o:["plastic","wool","paper","glass"],why:"石油可以提煉成汽油、飛機燃料、塑膠。"},
  {id:"c07",t:"pick",p:"Coal is burned to make ___.",o:["electricity","oxygen","water","pollen"],why:"燒煤來發電。"},
  {id:"c08",t:"pick",p:"Natural gas is used for cooking, heating, and ___.",o:["generating power","making wool","growing fruit","breathing"],why:"天然氣：煮飯、取暖、發電。"},
  {id:"c09",t:"tf",p:"We can make more fossil fuels quickly once they run out.",a:false,why:"要幾百萬年才形成，用完就沒有了。"},
  {id:"c10",t:"order",p:"化石燃料是怎麼形成的？排出順序",items:["Ancient plants and animals lived.","Their remains were buried deep underground.","Heat and pressure worked for millions of years.","They became oil, coal, and natural gas."],why:"活著 → 被埋 → 熱和壓力 → 變成燃料。"},
  {id:"c11",t:"robot",p:"Fossil fuels are renewable because they come from plants.",ok:false,fix:["Fossil fuels are non-renewable because they take millions of years to form.","Fossil fuels are renewable because they are black.","Fossil fuels are renewable because we can pump them up."],why:"雖然來自植物，但要幾百萬年才形成，所以不可再生。"},
  {id:"c13",t:"robot",p:"Coal is a solid, oil is a liquid, and natural gas is a gas.",ok:true,why:"對！煤＝固體、石油＝液體、天然氣＝氣體。"},
  {id:"c12",t:"sort",p:"三種化石燃料，各是什麼狀態？",bins:["💧 Liquid","🪨 Solid","💨 Gas"],items:[["oil",0],["coal",1],["natural gas",2]],why:"石油＝液體、煤＝固體、天然氣＝氣體。"}
 ]},

/* ---------------- 7. Minerals and Metals ---------------- */
{id:"metal",icon:"⛏️",en:"Minerals and Metals",zh:"礦物和金屬",pg:"p.12",
 words:[
  {k:"mineral",w:"mineral",pos:"n.",zh:"礦物",pic:"💎",a:"a-flash",def:"a solid material found in rocks",ex:"A mineral is mined from rocks deep inside the Earth.",x:["metal","iron","copper","gold","steel"]},
  {k:"metal",w:"metal",pos:"n.",zh:"金屬",pic:"🔩",a:"a-spin",def:"a hard, shiny material like iron, copper, or gold",ex:"Gold is a shiny metal.",x:["mineral","conductor","jewelry"]},
  {k:"mine",w:"mine",pos:"v.",zh:"開採；挖礦",pic:"⛏️",a:"a-shake",def:"to dig something out of the ground",ex:"People mine coal from the ground."},
  {k:"iron",w:"iron",pos:"n.",zh:"鐵",pic:"⚙️",a:"a-spin",def:"a strong metal that is turned into steel",ex:"Iron is turned into steel and used to build cars.",x:["steel"]},
  {k:"steel",w:"steel",pos:"n.",zh:"鋼",pic:"🏗️",a:"a-bounce",def:"a very strong metal made from iron",ex:"Iron is turned into steel.",x:["iron","concrete"]},
  {k:"copper",w:"copper",pos:"n.",zh:"銅",pic:"🔌",a:"a-flash",def:"a metal that is an excellent conductor of electricity",ex:"Copper is used to make wires and pipes.",x:["steel","iron","metal"]},
  {k:"conductor",w:"conductor",pos:"n.",zh:"導體（會讓電通過）",pic:"⚡",a:"a-flash",def:"something that lets electricity flow through it",ex:"Copper is an excellent conductor of electricity."},
  {k:"gold",w:"gold",pos:"n.",zh:"金",pic:"💍",a:"a-flash",def:"a shiny metal used in jewelry, phones, and computers",ex:"Gold is used in jewelry.",x:["metal","mineral","copper"]},
  {k:"jewelry",w:"jewelry",pos:"n.",zh:"珠寶",pic:"👑",a:"a-bounce",def:"rings, necklaces, and other things we wear to look pretty",ex:"Gold is used in jewelry as well as phones."},
  {k:"skyscraper",w:"skyscraper",pos:"n.",zh:"摩天大樓",pic:"🏙️",a:"a-grow",def:"a very, very tall building",ex:"Steel is used to build a skyscraper.",x:["concrete"]},
  {k:"concrete",w:"concrete",pos:"n.",zh:"混凝土",pic:"🏢",a:"a-pulse",def:"a hard building material made with sand and stone",ex:"Sand and stone are used to make concrete.",x:["steel"]}
 ],
 scenes:[{ti:"從地底挖出來",
  svg:svW("#E3F2FD",
   '<rect x="0" y="52" width="360" height="8" fill="#8BC34A"/>'+
   svG("rocks",'<rect x="0" y="60" width="360" height="180" fill="#9E9E9E"/><path d="M0,110 Q90,100 180,114 T360,108 M0,170 Q100,160 200,176 T360,166" stroke="#8A8A8A" stroke-width="3" fill="none"/>')+
   svG("miner",svE(24,34,"👷",24))+
   svG("clock2",svE(120,90,"⏳",22)+svL(120,112,"very long",12)+svL(120,126,"time",12),"hid")+
   svG("iron",'<circle cx="60" cy="148" r="7" fill="#8D4B32"/><circle cx="76" cy="140" r="6" fill="#8D4B32"/><circle cx="72" cy="158" r="7" fill="#8D4B32"/><circle cx="88" cy="152" r="5" fill="#8D4B32"/>'+svL(74,184,"iron 鐵",14,"middle","w"))+
   svG("copper",'<circle cx="150" cy="196" r="7" fill="#D9822B"/><circle cx="166" cy="188" r="6" fill="#D9822B"/><circle cx="164" cy="204" r="7" fill="#D9822B"/>'+svL(160,228,"copper 銅",14,"middle","w"))+
   svG("gold",'<circle cx="236" cy="140" r="7" fill="#F5C518"/><circle cx="252" cy="134" r="6" fill="#F5C518"/><circle cx="250" cy="150" r="7" fill="#F5C518"/>'+svL(246,174,"gold 金",14,"middle","w"))+
   svG("sand",'<circle cx="306" cy="204" r="5" fill="#E6D3A3"/><circle cx="318" cy="196" r="5" fill="#E6D3A3"/><circle cx="330" cy="206" r="5" fill="#E6D3A3"/><circle cx="316" cy="212" r="4" fill="#E6D3A3"/>'+svL(318,232,"sand & stone",12,"middle","w"))+
   svG("steelp",svA(74,132,84,48,"444444","flow",3)+svE(62,30,"🚗",18)+svE(92,28,"🏗️",22)+svE(120,30,"🌉",18),"hid")+
   svG("wire",svA(160,180,160,48,"E67E22","flow",3)+svE(160,28,"🔌",22),"hid")+
   svG("ring",svA(244,126,242,48,"F5B400","flow",3)+svE(230,28,"💍",20)+svE(258,28,"📱",18),"hid")+
   svG("road",svA(318,188,318,48,"8D6E63","flow",3)+svE(306,28,"🏢",20)+svE(336,30,"🛣️",18),"hid")+
   svG("phone",svE(22,206,"📱",24)+svL(38,211,"gold, copper, tin",12,"start","w"),"hid")),
  nm:{rocks:"rocks 岩石",miner:"miner 礦工",clock2:"a very long time 很久很久",iron:"iron 鐵",copper:"copper 銅",gold:"gold 金",sand:"sand & stone 沙和石頭",steelp:"steel 鋼：車、橋、大樓",wire:"wires 電線",ring:"jewelry & phones 珠寶和手機",road:"glass, concrete, roads 玻璃、混凝土、馬路",phone:"smartphone 手機"},
  steps:[
   {f:"rocks miner",en:"Minerals and metals are solid materials mined from rocks deep inside the Earth.",zh:"礦物和金屬是固體，從地底深處的岩石裡挖出來。",t:"minerals & metals 礦物和金屬",k:"solid, mined from rocks 從岩石挖出來"},
   {f:"rocks clock2",show:"clock2",play:"clock2",en:"Because it takes an incredibly long time for the Earth to form them, they are non-renewable.",zh:"地球要花超級久才做得出來，所以是不可再生的。",t:"non-renewable 不可再生",k:"an incredibly long time to form 超級久才形成"},
   {f:"iron steelp",show:"steelp",play:"steelp",en:"Iron is turned into steel and used to build cars, bridges, and skyscrapers.",zh:"鐵 → 煉成鋼 → 做汽車、蓋橋、蓋摩天大樓。",t:"Iron 鐵",k:"→ steel → cars, bridges, skyscrapers"},
   {f:"copper wire",show:"wire",play:"wire",en:"Copper is an excellent conductor of electricity, used to make wires and pipes.",zh:"銅：很會導電（導體），用來做電線和水管。",t:"Copper 銅",k:"conductor → wires & pipes 電線和水管"},
   {f:"gold ring",show:"ring",play:"ring",en:"Gold is a shiny metal used in jewelry as well as phones and computers.",zh:"金：亮晶晶的金屬，做珠寶，也用在手機和電腦裡。",t:"Gold 金",k:"jewelry, phones, computers"},
   {f:"sand road",show:"road",play:"road",en:"Sand and stone are mined and used to make glass, concrete, and roads.",zh:"沙和石頭：用來做玻璃、混凝土、馬路。",t:"Sand & Stone 沙和石頭",k:"glass, concrete, roads"},
   {f:"phone",show:"phone",play:"phone",en:"Fun fact: nearly every metal in your smartphone, including gold, copper, and tin, was once mined from deep inside the Earth!",zh:"你的手機裡有金、銅、錫，全部都是從地底挖出來的！",t:"smartphone 手機",k:"gold, copper, tin — all mined 都是挖出來的"}
  ],
  chant:[["鐵→鋼→大樓",2],["銅→電線",3],["金→戒指手機",4],["沙石→玻璃馬路",5]]
 }],
 qs:[
  {id:"c01",t:"pick",p:"Minerals and metals are mined from ___.",o:["rocks deep inside the Earth","the ocean water","trees","the air"],why:"從地底深處的岩石挖出來。"},
  {id:"c02",t:"pick",p:"Why are minerals and metals non-renewable?",o:["It takes an incredibly long time for Earth to form them.","They are too heavy.","They are shiny.","They are inside phones."],why:"地球要花超級久才做得出來。"},
  {id:"c03",t:"pick",p:"Iron is turned into ___.",o:["steel","glass","paper","plastic"],why:"鐵煉成鋼（steel）。"},
  {id:"c04",t:"pick",p:"Copper is used to make wires because it is an excellent ___ of electricity.",o:["conductor","blocker","maker","eater"],why:"銅很會導電，是導體 conductor。"},
  {id:"c05",t:"pick",p:"Gold is used in jewelry, phones, and ___.",o:["computers","roads","wool","food"],why:"金用在珠寶、手機、電腦。"},
  {id:"c06",t:"pick",p:"Sand and stone are used to make glass, concrete, and ___.",o:["roads","wires","jewelry","oxygen"],why:"沙石做玻璃、混凝土、馬路。"},
  {id:"c07",t:"pick",p:"Steel from iron is used to build cars, bridges, and ___.",o:["skyscrapers","sweaters","paper","clouds"],why:"鋼蓋摩天大樓。"},
  {id:"c08",t:"sort",p:"它是用什麼做的？",bins:["Iron 鐵","Copper 銅","Gold 金","Sand 沙"],items:[["a bridge",0],["wires",1],["a ring",2],["glass",3]],why:"橋＝鐵（鋼）、電線＝銅、戒指＝金、玻璃＝沙。"},
  {id:"c09",t:"tf",p:"Your smartphone has metals like gold, copper, and tin that were mined from the Earth.",a:true,why:"對！手機裡的金、銅、錫都是挖出來的。"},
  {id:"c11",t:"robot",p:"Iron is turned into steel to build bridges.",ok:true,why:"對！鐵煉成鋼，用來蓋橋、大樓、做汽車。"},
  {id:"c10",t:"robot",p:"Copper is used for wires because it is shiny.",ok:false,fix:["Copper is used for wires because it is an excellent conductor of electricity.","Copper is used for wires because it is soft like wool.","Copper is used for wires because it is renewable."],why:"重點是銅很會導電（conductor），不是因為亮。"}
 ]},

/* ---------------- 8. Greenhouse Effect（課本 p.13） ---------------- */
{id:"climate",icon:"🌡️",en:"Greenhouse Effect",zh:"溫室效應",pg:"p.13",
 words:[
  {k:"climate-change",w:"climate change",pos:"n.",zh:"氣候變遷",pic:"🌡️",a:"a-pulse",def:"big changes in Earth's weather and temperature over a long time",ex:"Too much of the greenhouse effect causes climate change.",x:["greenhouse-effect"]},
  {k:"greenhouse-effect",w:"greenhouse effect",pos:"n.",zh:"溫室效應",pic:"🌍",a:"a-pulse",def:"when gases trap heat close to the Earth, like a blanket",ex:"Gases trap heat like a blanket. This is called the greenhouse effect.",x:["climate-change"]},
  {k:"burn",w:"burn",pos:"v.",zh:"燃燒",pic:"🔥",a:"a-flash",def:"to set something on fire",ex:"When we burn fossil fuels, they release gases."},
  {k:"trap",w:"trap",pos:"v.",zh:"困住；留住",pic:"🔒",a:"a-shake",def:"to keep something from getting out",ex:"The gases trap heat close to the Earth."},
  {k:"escape",w:"escape",pos:"v.",zh:"逃走；跑出去",pic:"🏃",a:"a-slide",def:"to get out of a place",ex:"Some heat can escape into space."},
  {k:"temperature",w:"temperature",pos:"n.",zh:"溫度",pic:"🌡️",a:"a-bounce",def:"how hot or cold something is",ex:"The temperature of the Earth is rising."}
 ],
 scenes:[{ti:"溫室效應",widget:"gh",
  svg:svW("#101935",
   '<circle cx="140" cy="20" r="1.5" fill="#fff"/><circle cx="250" cy="12" r="1.5" fill="#fff"/><circle cx="330" cy="70" r="1.5" fill="#fff"/><circle cx="20" cy="110" r="1.5" fill="#fff"/>'+
   svG("sun8",'<circle cx="52" cy="36" r="22" fill="#FFC107"/><circle cx="52" cy="36" r="30" fill="#FFC107" opacity=".2"/>')+
   svG("rays",svA(72,56,142,180,"F5B400","flow",6)+svL(92,118,"sunlight",13,"end","w"))+
   svG("earthA",'<path d="M0,240 L0,214 Q180,160 360,214 L360,240 Z" fill="#2E86DE"/><path d="M60,224 q30,-14 60,-4 q-10,14 -60,4z M220,214 q40,-10 70,2 q-20,14 -70,-2z" fill="#66BB6A"/>')+
   svG("band",'<path d="M0,184 Q180,120 360,184" stroke="#F39C12" stroke-width="10" fill="none" opacity=".85"/>'+svL(292,198,"CO₂ CH₄ N₂O",12,"middle","w"))+
   svG("band2",'<path d="M0,184 Q180,120 360,184" stroke="#E67E22" stroke-width="28" fill="none" opacity=".55"/>',"hid")+
   svG("heatup",svA(188,170,208,112,"E74C3C","flow",4),"hid")+
   svG("escape",svA(212,98,236,36,"E74C3C","flow",4)+svL(250,24,"heat escapes",12,"middle","w"),"hid")+
   svG("esc2",svA(252,108,282,50,"E74C3C","flow",4)+svA(292,118,322,62,"E74C3C","flow",4),"hid")+
   svG("trapped",svA(234,128,252,174,"E74C3C","flow",4)+svA(272,134,294,182,"E74C3C","flow",4)+svA(150,132,130,176,"E74C3C","flow",4)+svL(150,104,"trapped heat",12,"middle","w"),"hid")+
   svG("factory",'<g class="rise"><circle cx="40" cy="170" r="8" fill="#90A4AE"/><circle cx="50" cy="154" r="10" fill="#90A4AE" opacity=".8"/><circle cx="92" cy="176" r="6" fill="#90A4AE"/></g>'+svE(40,196,"🏭",28)+svE(92,204,"🚗",22),"hid")+
   svG("therm",'<rect x="330" y="96" width="14" height="70" rx="7" fill="#fff"/><rect x="333" y="140" width="8" height="24" rx="4" fill="#E74C3C"/>'+svE(337,178,"🌡️",14))+
   svG("thhot",'<rect x="333" y="104" width="8" height="60" rx="4" fill="#E74C3C"/>',"hid")),
  nm:{sun8:"Sun 太陽",rays:"solar radiation 太陽光",earthA:"Earth 地球",band:"greenhouse gases 溫室氣體（CO₂、CH₄、N₂O）",band2:"more greenhouse gases 更多溫室氣體",heatup:"heat goes up 熱往上",escape:"heat escapes 熱逃到太空",esc2:"heat escapes 熱逃到太空",trapped:"trapped heat 被留住的熱",factory:"burning fossil fuels 燒化石燃料",therm:"thermometer 溫度計",thhot:"warmer 變熱"},
  steps:[
   {f:"sun8 rays earthA",play:"rays",en:"Sunlight comes to Earth and warms it up.",zh:"太陽光（solar radiation）照到地球，地球變暖。",t:"solar radiation 太陽光",k:"sunlight warms the Earth 讓地球變暖"},
   {f:"heatup escape esc2",show:"heatup escape esc2",play:"heatup escape esc2",en:"The Earth sends heat back up, and some heat escapes into space.",zh:"地球再把熱往上放，有一部分熱逃回太空。",t:"heat goes back up 熱往上跑",k:"some escapes into space 一部分逃到太空"},
   {f:"band",en:"Greenhouse gases trap some heat close to the Earth, kind of like a blanket. This is called the greenhouse effect.",zh:"溫室氣體（CO₂ 二氧化碳、CH₄ 甲烷、N₂O）像毯子一樣留住一些熱，這叫溫室效應。剛剛好的溫室效應，讓地球不會太冷。",t:"greenhouse effect 溫室效應",k:"gases trap heat like a blanket 像毯子留住熱"},
   {f:"factory band2",show:"factory band2",play:"factory",en:"When we burn fossil fuels like oil, coal, and natural gas, they release more of these gases into the air.",zh:"我們燒化石燃料（石油、煤、天然氣）→ 放出更多溫室氣體 → 毯子變厚了。",t:"burn fossil fuels 燒化石燃料",k:"→ more greenhouse gases 更多溫室氣體"},
   {f:"band2 trapped thhot escape",show:"trapped thhot",hide:"esc2",play:"trapped thhot",en:"With more gases, less heat escapes into space and more heat is trapped. Too much of it causes climate change.",zh:"毯子太厚 → 逃走的熱變少、留下的熱變多 → 地球越來越熱 → 氣候變遷。",t:"climate change 氣候變遷",k:"too much greenhouse effect 溫室效應太多"}
  ],
  chant:[["燒燃料",3],["→ 氣體多",3],["→ 毯子厚",4],["→ 熱跑不掉",4],["→ 地球變熱",4]]
 }],
 qs:[
  {id:"c01",t:"pick",p:"When we burn fossil fuels, they release gases that trap ___ close to the Earth.",o:["heat","water","light bulbs","rocks"],why:"溫室氣體把熱（heat）留在地球附近。"},
  {id:"c02",t:"pick",p:"Gases trapping heat close to the Earth, like a blanket, is called the ___.",o:["greenhouse effect","water cycle","photosynthesis","ozone layer"],why:"像毯子留住熱＝溫室效應 greenhouse effect。"},
  {id:"c03",t:"pick",p:"Too much of the greenhouse effect causes ___.",o:["climate change","photosynthesis","pollination","condensation"],why:"溫室效應太多 → 氣候變遷。"},
  {id:"c04",t:"pick",p:"When there are MORE greenhouse gases, ___ heat escapes into space.",o:["less","more","all of the","the same"],why:"氣體變多，毯子變厚 → 逃走的熱變少、留下的熱變多。"},
  {id:"c06",t:"pick",p:"Which one is a greenhouse gas?",o:["CO₂ (carbon dioxide)","gold","sand","wool"],why:"CO₂、CH₄、N₂O 都是溫室氣體。"},
  {id:"c12",t:"robot",p:"The greenhouse effect is when greenhouses grow too many plants.",ok:false,fix:["The greenhouse effect is when gases trap heat close to the Earth like a blanket.","The greenhouse effect is when plants release oxygen.","The greenhouse effect is when ice melts in a greenhouse."],why:"溫室效應是氣體像毯子一樣把熱留在地球附近，跟種花的溫室無關。"},
  {id:"c15",t:"robot",p:"Burning fossil fuels adds more greenhouse gases to the air.",ok:true,why:"對！燒石油、煤、天然氣會放出更多溫室氣體。"},
  {id:"c16",t:"tf",p:"Greenhouse gases trap heat close to the Earth, kind of like a blanket.",a:true,why:"對！這就是溫室效應。"},
  {id:"c17",t:"pick",p:"Which one adds MORE greenhouse gases to the air?",o:["burning coal","planting trees","wind turbines","saving water"],why:"燒煤（化石燃料）會放出溫室氣體；種樹、風力發電不會。"},
  {id:"c18",t:"order",p:"溫室效應：排出順序",items:["Sunlight warms the Earth.","The Earth sends heat back up.","Greenhouse gases trap some heat.","More gases: less heat escapes."],why:"陽光照地球 → 熱往上跑 → 氣體留住一些熱 → 氣體太多，熱跑不掉。"}
 ]},

/* ---------------- 9. Effects of Climate Change（課本 p.14） ---------------- */
{id:"impact",icon:"🌊",en:"Effects of Climate Change",zh:"氣候變遷的影響",pg:"p.14",
 words:[
  {k:"sea-level",w:"sea level",pos:"n.",zh:"海平面",pic:"🌊",a:"a-slide",def:"how high the sea is",ex:"Melting ice raises the sea level."},
  {k:"drought",w:"drought",pos:"n.",zh:"乾旱",pic:"🏜️",a:"a-pulse",def:"a long time with no rain",ex:"Climate change can lead to a longer drought.",x:["wildfire","storm"]},
  {k:"storm",w:"storm",pos:"n.",zh:"暴風雨",pic:"⛈️",a:"a-shake",def:"very bad weather with strong wind and heavy rain",ex:"Climate change can lead to stronger storms.",x:["drought","wildfire"]},
  {k:"acidic",w:"acidic",pos:"adj.",zh:"酸性的",pic:"🍋",a:"a-wiggle",def:"sour, like lemon juice",ex:"More CO₂ makes the oceans more acidic."},
  {k:"coral",w:"coral",pos:"n.",zh:"珊瑚",pic:"🐠",a:"a-slide",def:"small sea animals with hard shells that build reefs",ex:"Acidic oceans weaken the shells of animals and coral."},
  {k:"species",w:"species",pos:"n.",zh:"物種（生物的種類）",pic:"🐾",a:"a-bounce",def:"a group or kind of living thing",ex:"A healthy ecosystem needs many different types of species.",x:["biodiversity"]},
  {k:"extinct",w:"extinct",pos:"adj.",zh:"滅絕的",pic:"🦕",a:"a-fade",def:"no longer living anywhere on Earth",ex:"Some species become extinct."},
  {k:"biodiversity",w:"biodiversity",pos:"n.",zh:"生物多樣性",pic:"🦋",a:"a-float",def:"many different kinds of living things in one place",ex:"Biodiversity loss happens when species become extinct.",x:["species","extinct"]},
  {k:"wildfire",w:"wildfire",pos:"n.",zh:"野火（森林大火）",pic:"🔥",a:"a-flash",def:"a big fire that spreads in forests or grass",ex:"Higher temperatures increase the risk of a wildfire.",x:["drought","storm"]}
 ],
 scenes:[{ti:"氣候變遷的影響",
  svg:svW("#FFF8EC",
   svG("temp",svE(60,40,"🌡️",32)+svL(60,78,"Rising Temps",13))+
   svG("chain",svA(94,40,136,40,"444444","flow",3)+svA(214,40,256,40,"444444","flow",3))+
   svG("ice",svE(176,38,"🏔️",32)+'<g class="fall">'+svE(196,58,"💧",13)+"</g>"+svL(176,78,"Melting Ice",13))+
   svG("sea",svE(296,34,"🏠",26)+'<rect class="lvl" x="268" y="44" width="58" height="10" fill="#2E86DE" opacity=".8"/>'+svL(296,78,"Sea-Level Rise",13))+
   svG("storm",svE(42,120,"⛈️",28)+svE(80,124,"🏜️",22)+svL(60,158,"Severe Weather",13))+
   svG("ocean8",svE(162,120,"🐚",26)+svE(192,124,"🐠",20)+svL(176,158,"Ocean Acidic",13))+
   svG("bio",svE(282,120,"🦋",22)+svE(308,120,"🐸",22)+'<path d="M272,108 L318,134 M318,108 L272,134" stroke="#E74C3C" stroke-width="3"/>'+svL(296,158,"Biodiversity Loss",12))+
   svG("health",svE(46,198,"🔥",24)+svE(76,198,"😷",22)+svL(60,232,"Health Risks",13))+
   svG("fact",svE(190,198,"📅",24)+svL(282,204,"warmest 10 years",13))),
  nm:{temp:"Rising Temperatures 溫度上升",chain:"課本上鉛筆畫的箭頭：溫度上升→冰融化→海平面上升",ice:"Melting Ice 冰融化",sea:"Sea-Level Rise 海平面上升",storm:"Severe Weather 極端天氣",ocean8:"Ocean Warming & Acidification 海洋變暖變酸",bio:"Biodiversity Loss 生物多樣性減少",health:"Health Risks 健康風險",fact:"最近十年是最熱的十年"},
  steps:[
   {f:"temp",play:"temp",en:"Rising temperatures: extra trapped heat is slowly warming the air, land, and oceans around the world.",zh:"① 溫度上升：多留下來的熱，讓全世界的空氣、陸地、海洋慢慢變暖。",t:"① Rising Temperatures 溫度上升",k:"air, land, and oceans get warmer"},
   {f:"ice chain",play:"ice",en:"Melting ice: warmer temperatures are melting glaciers and polar ice, which raises sea levels.",zh:"② 冰融化：變暖讓冰河和極地的冰融化。",t:"② Melting Ice 冰融化",k:"glaciers and polar ice melt 冰河和極地的冰"},
   {f:"sea chain",play:"sea",en:"Sea-level rise: as land-based ice melts, more water goes into the sea and the sea level rises, threatening low-lying and coastal areas.",zh:"③ 海平面上升：陸地上的冰融化流進海裡，海變高，淹到海邊和低窪的地方。課本鉛筆箭頭：溫度↑→冰融化→海平面↑",t:"③ Sea-Level Rise 海平面上升",k:"threatens low-lying and coastal areas 淹海邊"},
   {f:"storm",play:"storm",en:"Severe weather: climate change can lead to stronger storms, longer droughts, and unusual weather patterns.",zh:"④ 極端天氣：更強的暴風雨、更久的乾旱、奇怪的天氣。",t:"④ Severe Weather 極端天氣",k:"stronger storms, longer droughts"},
   {f:"ocean8",play:"ocean8",en:"Ocean warming and acidification: more CO₂ in the oceans makes them more acidic, weakening the shells of animals and coral.",zh:"⑤ 海洋變暖變酸：海水吸了更多二氧化碳變酸，貝殼和珊瑚變脆弱。",t:"⑤ Ocean Acidification 海洋酸化",k:"more CO₂ → acidic → weak shells & coral"},
   {f:"bio",play:"bio",en:"Biodiversity loss: a healthy ecosystem needs many different types of species. As some species become extinct, the health of the environment suffers.",zh:"⑥ 生物多樣性減少：健康的生態系需要很多種生物；有些物種滅絕，環境就生病了。",t:"⑥ Biodiversity Loss 生物多樣性減少",k:"species become extinct → environment suffers"},
   {f:"health",play:"health",en:"Health risks: higher temperatures increase the risk of wildfires, which cause air pollution, and increase the places where dangerous insects can live.",zh:"⑦ 健康風險：野火變多造成空氣污染；危險的蚊蟲能住的地方變多。",t:"⑦ Health Risks 健康風險",k:"wildfires → air pollution; dangerous insects spread"},
   {f:"fact",play:"fact",en:"Fact: the last ten years have been the warmest ten years ever recorded on Earth.",zh:"事實：最近十年，是地球有紀錄以來最熱的十年。",t:"the warmest 10 years 最熱的十年",k:"the last ten years 最近十年"}
  ],
  chant:[["溫度↑",0],["→ 冰融化",1],["→ 海平面↑",2],["＋ 天氣、海洋、生物、健康",6]]
 }],
 qs:[
  {id:"c05",t:"order",p:"照課本鉛筆箭頭，排出順序",items:["Rising Temperatures","Melting Ice","Sea-Level Rise"],why:"溫度上升 → 冰融化 → 海平面上升。"},
  {id:"c07",t:"pick",p:"More CO₂ in the oceans makes them more ___, weakening shells and coral.",o:["acidic","salty","frozen","sweet"],why:"海水吸收更多 CO₂ 變酸（acidic）。"},
  {id:"c08",t:"pick",p:"When land-based ice melts, what happens?",o:["The sea level rises.","More glaciers grow.","The sea gets smaller.","The oceans freeze."],why:"冰融化的水流進海裡 → 海平面上升。"},
  {id:"c09",t:"tf",p:"Climate change can lead to stronger storms and longer droughts.",a:true,why:"對！這是極端天氣 severe weather。"},
  {id:"c10",t:"pick",p:"What does biodiversity loss mean?",o:["Some species become extinct.","More animals are born.","Plants grow faster.","The sea gets colder."],why:"生物多樣性減少：有些物種滅絕。"},
  {id:"c11",t:"pick",p:"Higher temperatures increase the risk of ___, which cause air pollution.",o:["wildfires","rainbows","glaciers","snowmen"],why:"天氣變熱 → 野火變多 → 空氣污染。"},
  {id:"c13",t:"tf",p:"The last ten years have been the coldest ten years ever recorded on Earth.",a:false,why:"錯！是最熱（warmest）的十年。"},
  {id:"c14",t:"pick",p:"為什麼海平面會上升？",o:["陸地上的冰融化，水流進海裡","下太多雪","海裡的魚太多","船太多"],why:"陸地上的冰（冰河）融化，水流進海裡。",say:"As land-based ice melts, more water goes into the sea and the sea level rises."},
  {id:"c19",t:"robot",p:"Melting ice raises sea levels.",ok:true,why:"對！冰融化的水流進海裡，海平面就上升。"},
  {id:"c20",t:"pick",p:"Which one is SEVERE weather?",o:["stronger storms","a rainbow","a sunny day","a cool breeze"],why:"更強的暴風雨、更久的乾旱都是極端天氣。"},
  {id:"c21",t:"robot",p:"Climate change makes the shells of animals and coral stronger.",ok:false,fix:["Climate change makes the shells of animals and coral weaker.","Climate change makes coral grow on land.","Climate change makes the oceans less salty."],why:"海水變酸，貝殼和珊瑚會變脆弱（weaker）。"}
 ]}
];

/* 補充字典：說明文字裡點字查詢用（原字典沒有的才加） */
const SCI_GLOSS_RAW=`photosynthesis|n.|光合作用
chlorophyll|n.|葉綠素
pigment|n.|色素
glucose|n.|葡萄糖
oxygen|n.|氧氣
carbon|n.|碳（carbon dioxide 二氧化碳）
dioxide|n.|二氧化物（carbon dioxide 二氧化碳）
evaporation|n.|蒸發
condensation|n.|凝結
precipitation|n.|降水
transpiration|n.|蒸散作用
collection|n.|匯集；收集
stomata|n.|氣孔（葉子上的小孔）
vapor|n.|蒸氣（water vapor 水蒸氣）
droplets|n.|小水滴
hail|n.|冰雹
sleet|n.|雨夾雪
glacier|n.|冰河
glaciers|n.|冰河
troposphere|n.|對流層
stratosphere|n.|平流層
mesosphere|n.|中氣層
thermosphere|n.|增溫層
exosphere|n.|外氣層
atmosphere|n.|大氣層
ozone|n.|臭氧
aurora|n.|極光
auroras|n.|極光
meteor|n.|流星
meteors|n.|流星
satellite|n.|人造衛星
satellites|n.|人造衛星
turbine|n.|渦輪；發電機
turbines|n.|渦輪；發電機
pollinator|n.|授粉者
pollinators|n.|授粉者
pollen|n.|花粉
ecosystem|n.|生態系
ecosystems|n.|生態系
cattle|n.|牛（總稱）
wool|n.|羊毛
leather|n.|皮革
hummingbirds|n.|蜂鳥
fossil|n.|化石
petroleum|n.|石油
refined|v.|提煉（refine 的過去分詞）
gasoline|n.|汽油
remains|n.|遺骸
ancient|adj.|古老的
pressure|n.|壓力
mineral|n.|礦物
minerals|n.|礦物
copper|n.|銅
conductor|n.|導體
skyscraper|n.|摩天大樓
skyscrapers|n.|摩天大樓
concrete|n.|混凝土
jewelry|n.|珠寶
tin|n.|錫
greenhouse|n.|溫室
acidic|adj.|酸性的
acidification|n.|酸化
coral|n.|珊瑚
biodiversity|n.|生物多樣性
extinct|adj.|滅絕的
species|n.|物種
wildfire|n.|野火
wildfires|n.|野火
drought|n.|乾旱
droughts|n.|乾旱
renewable|adj.|可再生的
resource|n.|資源
resources|n.|資源
natural|adj.|自然的
invisible|adj.|看不見的
harmful|adj.|有害的
pollution|n.|污染
electricity|n.|電
radiation|n.|輻射（solar radiation 太陽光）
solar|adj.|太陽的
mammals|n.|哺乳動物
wildlife|n.|野生動物
mature|adj.|成熟的
survive|v.|生存
release|v.|釋放
releases|v.|釋放
produce|v.|製造；產生
temperatures|n.|溫度
coastal|adj.|海邊的
threatening|v.|威脅
recorded|v.|有紀錄的
incredible|adj.|驚人的
incredibly|adv.|非常地；驚人地
captures|v.|抓住
equator|n.|赤道`;
