/* ==================== 作文自動批改（規則式，不用網路） ====================
   wrCheck(文字, 題目) → {sents:[{t,iss:[{k,m,fix}]}], n:錯誤數, ...}；wrScore 依老師的評分表估分（字跡 5 分除外）。
   只抓有把握的錯，寧可漏抓也不要把對的說成錯的。 */
let WR_DICT=null;
function wrDict(){
  if(WR_DICT)return WR_DICT;
  const s=new Set();let p="";const re=/([0-9A-Z])([a-z]*)/g;let m;
  while((m=re.exec(WR_DICT_Z))){const c=m[1],n=c<="9"?+c:c.charCodeAt(0)-55;p=p.slice(0,n)+m[2];s.add(p);}
  try{Object.keys(GLOSS).forEach(k=>k.toLowerCase().split(/[^a-z']+/).forEach(x=>x&&s.add(x)));}catch(e){}
  (WR_MON.replace(/\|/g," ")+" monday tuesday wednesday thursday friday saturday sunday doorbell sunglasses trick stockings mistletoe a i i'm it's don't can't let's we're they're didn't doesn't isn't wasn't won't i've grandma's mom's dad's friend's santa claus halloween thanksgiving easter christmas valentine valentine's new year's taiwan japan korea tainan taipei taichung kaohsiung hualien kenting okinawa osaka tokyo seoul busan bangkok thailand vietnam singapore china america usa hong kong english western costume costumes yummy unforgettable grandma grandpa grandparents dumplings firecrackers fireworks envelope envelopes pumpkin pumpkins turkey lantern lanterns barbecue mooncake mooncakes pomelo pomelos tv videos selfie pajamas snowman snowmen gingerbread reindeer rooftop roommate classmates skateboard ipad youtube pizza bbq taiwanese japanese korean american chinese mandarin okay ok yay wow souvenirs souvenir disneyland sightseeing sushi ramen mochi tempura takoyaki hotpot tofu mahjong tangyuan cupcake cupcakes karaoke keychain keychains sandcastle sandcastles swimsuit swimsuits onsen udon matcha gyoza pokemon jack-o'-lantern jack-o'-lanterns jack-o-lantern rudolph legoland hokkaido kyoto nara taitung penghu yilan taoyuan hsinchu chiayi pingtung keelung nantou bali phuket guam paris london mcdonald's kfc starbucks costco popsicle popsicles bento lego legos nintendo minecraft kimchi bubble tea boba").split(" ").forEach(x=>s.add(x));
  return WR_DICT=s;
}
const WR_MON="january|february|march|april|may|june|july|august|september|october|november|december";
const WR_PROPER=new RegExp("^("+WR_MON.replace("|march","").replace("|may","")+"|monday|tuesday|wednesday|thursday|friday|saturday|sunday|christmas|halloween|thanksgiving|easter|santa|claus|taiwan|japan|korea|china|america|usa|taipei|taichung|tainan|kaohsiung|hualien|kenting|okinawa|osaka|tokyo|seoul|busan|bangkok|thailand|vietnam|singapore|lunar|western|english|chinese|japanese|valentine's|i)$");
const WR_NOUN="present|gift|sock|costume|egg|mask|candle|balloon|pumpkin|lantern|card|flower|envelope|firework|game|song|photo|hat|coat|bag|basket|friend|cousin|neighbor|house|door|toy|sweater|ghost|souvenir|snack|picture|star|light|book|dumpling|sticker|classmate|child|parent|animal|cookie|sister|brother";
const WR_NOUNRE=new RegExp("^("+WR_NOUN+")$");
const WR_PLU={child:"children",dish:"dishes"};
const WR_VERBS="put get give wear bring eat play sing make go feel like love have watch visit cook decorate celebrate look knock take buy dance open paint hide find say talk clean help ride see enjoy send write light dress share drink run bake wrap swim want think tell come wait hang hold do".split(" ");
const WR_3={go:"goes",do:"does",have:"has",watch:"watches",wash:"washes"};
const wr3=v=>WR_3[v]||(/(s|sh|ch|x)$/.test(v)?v+"es":v+"s");
const WR_ING={put:"putting",get:"getting",run:"running",swim:"swimming",wrap:"wrapping"};
const wrIng=v=>WR_ING[v]||(/e$/.test(v)&&!/ee$/.test(v)?v.slice(0,-1)+"ing":v+"ing");
const WR_V3={};WR_VERBS.forEach(v=>{WR_V3[wr3(v)]=v;});
const WR_PAST={celebrated:"celebrate",wore:"wear",brought:"bring",ate:"eat",went:"go",gave:"give",got:"get",played:"play",sang:"sing",made:"make",felt:"feel",decorated:"decorate",watched:"watch",took:"take",bought:"buy",visited:"visit",cooked:"cook",had:"have",was:"is",were:"are",liked:"like",loved:"love",saw:"see",said:"say",danced:"dance"};
const WR_TOPAST={};Object.keys(WR_PAST).forEach(k=>{WR_TOPAST[WR_PAST[k]]=k;});
const WR_ADV="(?:usually|always|often|really|also|all|sometimes|never)";
const wrLow=t=>t.toLowerCase().replace(/^[^a-z']+|[^a-z']+$/g,"");
function wrNorm(t){return String(t||"").replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/。/g,". ").replace(/，/g,", ").replace(/！/g,"! ").replace(/？/g,"? ").replace(/[\u3000\t]/g," ");}
function wrSplit(t){return (wrNorm(t).replace(/\s*\n+\s*/g," ").match(/[^.!?]+[.!?]*["')]*/g)||[]).map(x=>x.trim()).filter(x=>/[A-Za-z]/.test(x));}
function wrSuggest(w){
  /* 找最接近的字：先找字表與常用字 */
  const cand=Object.keys(WR_ZH).concat(WR_NOUN.split("|"),WR_NOUN.split("|").map(x=>x+"s"),WR_VERBS,WR_VERBS.map(wr3),WR_VERBS.map(wrIng),
    "because favorite festival western people usually everywhere during special christmas halloween thanksgiving easter celebrate december october november children clothes other together family families yummy wonderful each beautiful delicious something friends january february everyone candy chocolate turkey birthday party grandma school home".split(" "));
  const d=(a,b)=>{const p=[];for(let i=0;i<=a.length;i++){p[i]=[i];for(let j=1;j<=b.length;j++)p[i][j]=i?Math.min(p[i-1][j]+1,p[i][j-1]+1,p[i-1][j-1]+(a[i-1]===b[j-1]?0:1),(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])?p[i-2][j-2]+1:99):j;}return p[a.length][b.length];};
  let best="",bd=w.length>6?3:w.length>3?2:1.5;
  cand.forEach(c=>{if(Math.abs(c.length-w.length)>2)return;const x=d(w,c);if(x<bd){bd=x;best=c;}});
  return best;
}
/* 逗號前面那一段的開頭（When…, we… 這種逗號是對的） */
function wrL0(i,low){return /^(when|if|because|before|after|during|on|in|at|every|last)$/.test(low[0])&&i<9?"when":low[i];}
function wrCheckSent(raw,ctx){
  const t=raw.trim(),iss=[],past=ctx&&ctx.past;
  const add=(k,m,fix)=>{if(!iss.some(x=>x.m===m))iss.push({k,m,fix:fix||""});};
  const body=t.replace(/[.!?]+["')]*$/,"");
  const tok=body.split(/\s+/).filter(Boolean),low=tok.map(wrLow),lc=" "+low.join(" ")+" ";
  const Test=re=>lc.match(re);
  /* 標點、大寫 */
  if(!/[.!?]["')]*$/.test(t))add("dot","句子最後少了句點","");
  if(/^[^A-Za-z]*[a-z]/.test(t))add("cap","句子開頭要大寫："+tok[0],tok[0].charAt(0).toUpperCase()+tok[0].slice(1));
  tok.forEach((w,i)=>{
    const l=low[i];if(!l)return;
    if((i>0||l==="i")&&WR_PROPER.test(l)&&/[a-z]/.test(w.replace(/^[^A-Za-z]+/,"").charAt(0)))add("cap","專有名詞要大寫："+w,w.charAt(0).toUpperCase()+w.slice(1));
    if(i>0&&/^(March|May)$/i.test(l)&&/^(in|on)$/.test(low[i-1])&&/^[a-z]/.test(w))add("cap","月份要大寫："+w,w.charAt(0).toUpperCase()+w.slice(1));
    if(i>0&&l===low[i-1]&&!/^(that|had|very|so)$/.test(l))add("gram","同一個字寫了兩次："+w,l);
    /* 兩句黏在一起 */
    if(i>2&&!/[,;:"(]$/.test(tok[i-1])){
      const cap=/^(We|People|My|They|Many|During|The|In|On|It|One|A|There|Children|Everyone|Santa)$/.test(w)&&!(w==="My"&&/first|trip/i.test(tok[i+1]||""))&&!(w==="Santa");
      const run=/^(we|they|i|people|children)$/.test(l)&&i<tok.length-1&&(WR_VERBS.indexOf(low[i+1])>-1||/^(are|can|will|usually|always|went|ate|wore|played|felt)$/.test(low[i+1]))&&
        !/^(because|when|and|but|so|that|if|thing|things|where|many|other|some|before|after|young|all|most|the|which|what|how|why|for|of|to|or|make|makes|help|helps|lets|let|think|hope|know|with|by|than|like|love|see|say|part|while|until|since|as|every|food|games|clothes|costumes|place|places|day|time|year|week|night|summer|winter|spring|ago|holiday|morning)$/.test(low[i-1])&&
        !(i<=6&&/^(during|on|in|at|every|last|when|after|before)$/.test(low[0]));
      if(cap||(run&&!/^(i)$/.test(l))||(run&&l==="i"&&i>4))add("dot","「"+w+"」是新的一句，前面少了句點",tok[i-1]+". "+w.charAt(0).toUpperCase()+w.slice(1));
      if(run&&/^[a-z]/.test(w))add("cap","新的一句開頭要大寫："+w,w.charAt(0).toUpperCase()+w.slice(1));
    }
  });
  tok.forEach((w,i)=>{
    const fav=i>2&&/^my$/.test(w)&&low[i+1]==="favorite"&&!/^(is|because|and|about|of|that|think|was|but|so)$/.test(low[i-1])&&!/,$/.test(tok[i-1]);
    const com=i>5&&/,$/.test(tok[i-1])&&!/^(when|if|because|before|after|and|but|so)$/.test(wrL0(i,low))&&(/^(we|they|people|children|i)$/.test(low[i])||(low[i]==="many"&&/^(people|children|families)$/.test(low[i+1]||""))||(low[i]==="my"&&low[i+1]==="favorite"));
    if(fav||com)add("dot","「"+w+(low[i]==="my"||low[i]==="many"?" "+tok[i+1]:"")+"」是新的一句，前面要用句點",tok[i-1].replace(/,$/,"")+". "+w.charAt(0).toUpperCase()+w.slice(1));
  });
  if(/[.!?][A-Za-z]/.test(t))add("dot","句點後面要空一格","");
  if(tok.length>=24&&!iss.some(x=>x.k==="dot"))add("dot","這句太長了，看看是不是可以分成兩句","");
  /* the ＋ 節日／人名 */
  let m;
  const fest=/ the (christmas|halloween|thanksgiving|easter) (?=(is|are|because|and|in|at|on|we|people|children|santa|i|my|they|it) )| the (christmas|halloween|thanksgiving|easter) $| the (santa claus|santa) /;
  let rest=lc,cnt=0;
  while((m=rest.match(fest))){const n=m[1]||m[3]||m[4];cnt++;add("the","「"+n.replace(/\b[a-z]/g,c=>c.toUpperCase())+"」前面不加 the"+(cnt>1&&!m[4]?"（第 "+cnt+" 個）":""),"");rest=" "+rest.slice(m.index+5);}
  /* 複數 */
  if((m=Test(/ (cloth|clothe) /)))add("plu","cloth 是布；衣服要寫 clothes","clothes");
  low.forEach((l,i)=>{
    if(!WR_NOUNRE.test(l))return;
    const nx=/[,;:]$/.test(tok[i])?"":low[i+1]||"";
    if(/^(shop|shops|store|store|party|parties|hunt|hunts|show|house|houses|box|boxes|bag|bags|pie|pies|cake|cards?|paper|lanterns?|bread|dish|dishes|soup|games?|tree|trees|costumes?|lights?|up|bulb|sticks?|fair|book|books|club|time)$/.test(nx))return;
    if(/^(light|dress|star|hide|paint|egg|mask|hat|book|card|door|toy|picture|photo|snack|house)$/.test(l)&&i===0)return;
    if(l==="light"&&/^(we|they|people|i|and|to|families|the)$/.test(low[i-1]||""))return;
    if(l==="house"&&/^(open|white|haunted)$/.test(low[i-1]||""))return;
    if((low[i-1]==="from"&&nx==="to")||(low[i-1]==="to"&&low[i-3]==="from"))return;
    let det=false,plu=false;
    for(let j=i-1;j>=Math.max(0,i-4);j--){
      const x=low[j];
      if(/^(many|some|two|three|four|five|six|ten|these|those|few|lots|several|other)$/.test(x)||(x==="of"&&/^(lot|lots)$/.test(low[j-1]||""))){plu=true;break;}
      if(/^(a|an|the|my|our|his|her|their|your|its|one|this|that|every|each|another|no|any|first)$/.test(x)||/'s$/.test(x)){det=true;if(x==="each"&&low[j+1]==="other")det=false;break;}
      if(/^(and|or|with|in|on|for|to|of|from|because|is|are|people)$/.test(x)||WR_VERBS.indexOf(x)>-1||WR_V3[x]||WR_PAST[x]||/ing$/.test(x)&&x!=="interesting"&&x!=="exciting"&&x!=="amazing")break;
    }
    if(plu||!det)add("plu",(plu?"很多個要加 s：":"不只一個要加 s（一個要加 a）：")+l,WR_PLU[l]||l+"s");
  });
  if((m=Test(/ (many|some|two|three|a lot of) (person) /)))add("plu","很多人要寫 people","people");
  if((m=Test(/ (peoples|childrens|clotheses|childs|gooses|mans|womans) /)))add("plu","這個字的複數寫錯了："+m[1],({peoples:"people",childrens:"children",childs:"children",mans:"men",womans:"women"})[m[1]]||"");
  if((m=Test(new RegExp(" an? ([a-z]+ )?("+WR_NOUN.split("|").filter(x=>x!=="child").map(x=>x+"s").join("|")+"|children|clothes) "))))if(!/^(few|lot)/.test(m[1]||""))add("plu","a 後面只有一個，不能加 s："+m[2],"");
  if((m=Test(/ a ([aeio][a-z]+|un(?!i)[a-z]+) /))&&!/^(one|once|european)$/.test(m[1]))add("gram","a 後面是母音開頭，要用 an："+m[1],"an "+m[1]);
  if((m=Test(/ an ([bcdfgjklmnpqrstvwxyz][a-z]+) /)))add("gram",m[1]+" 前面用 a","a "+m[1]);
  /* 心情 ed / ing */
  const FE={exciting:"excited",amazing:"amazed",boring:"bored",tiring:"tired",thrilling:"thrilled",worrying:"worried",interesting:"interested"};
  if((m=Test(/ (?:people|we|i|you|he|she|everyone|everybody|children|kids|family|families|friends) (?:always |usually |also |all |really )?(?:feel|feels|felt|am|are) (?:very |so |really |both |a |happy and |glad and )?(exciting|amazing|boring|tiring|thrilling|worrying|interesting) (?!person|people|child)/)))
    add("feel","人的心情用 ed："+m[1],FE[m[1]]);
  else if((m=Test(/ (?:feel|feels|felt) (?:[a-z]+ and )?(exciting|boring|tiring|thrilling|amazing) /)))add("feel","人的心情用 ed："+m[1],FE[m[1]]);
  if((m=Test(/ (?:christmas|halloween|thanksgiving|easter|new year|it|festival|birthday|trip|party) (?:is|was) (?:very |so |really |an |a )?(excited|bored|thrilled|amazed|tired) /)))
    add("feel","事情用 ing（人才用 ed）："+m[1],({excited:"exciting",bored:"boring",thrilled:"thrilling",amazed:"amazing",tired:"tiring"})[m[1]]);
  /* 少了 be 動詞、句子少了「誰」、there is many */
  if((m=Test(/( (?:make|makes|made|keep|keeps|see|let|lets|find) | )(i|we|people|it|he|she|they|everyone|children|kids|christmas|halloween|easter|thanksgiving|my family) (?:also )?(?:very |so |really )?(happy|sad|fun|excited|exciting|amazing|amazed|cheerful|delighted|glad|lucky|peaceful|thrilled|bored|lonely|nervous|scared|tired|upset|worried|crowded|memorable|special|unforgettable|wonderful|yummy|hungry|beautiful) /))&&!m[1].trim()&&!/ (make|makes|made|keep|keeps|see|let|lets|find) $/.test(lc.slice(0,m.index+1))){
    const be=past?({i:"was",we:"were",they:"were",people:"were",children:"were",kids:"were"})[m[2]]||"was":({i:"am",we:"are",they:"are",people:"are",children:"are",kids:"are"})[m[2]]||"is";
    const wh=m[2]==="i"?"I":m[2];add("verb",wh+" 和 "+m[3]+" 中間少了 "+be,wh+" "+be+" "+m[3]);}
  if(/^\s*(is|are|was) /i.test(t)&&!/\?["')]*$/.test(t))add("gram","句子開頭少了「誰」","It "+low[0]);
  if((m=Test(/ there (is|was) (many|some|two|three|four|five|lots of|a lot of) (?!food|candy|snow|money|fun|water|music|rain|chocolate|cake|fruit)/)))add("verb","很多個，要用 there "+(m[1]==="is"?"are":"were"),"there "+(m[1]==="is"?"are":"were"));
  /* 動詞 */
  const PL="people|children|kids|we|they|families|friends|i|you|parents",s3=Object.keys(WR_V3).join("|");
  if((m=Test(new RegExp(" ("+PL+") (?:"+WR_ADV+" )?("+s3+") ")))&&!Test(new RegExp(" (one|each) of ")))add("verb",m[1]+" 後面的動作不加 s："+m[2],WR_V3[m[2]]);
  if((m=Test(/ (people|children|kids|we|they|families|friends) (?:usually |always |often |all )?(is|was) /)))add("verb",m[1]+" 是很多人，不用 "+m[2],m[2]==="is"?"are":"were");
  if((m=Test(/ (everyone|everybody|he|she|it|christmas|halloween|easter|thanksgiving) (are|were) /)))add("verb",m[1]+" 後面用 "+(m[2]==="are"?"is":"was"),m[2]==="are"?"is":"was");
  if(!past&&!(ctx&&ctx.noTense)&&(m=Test(new RegExp("( (?:help|helps|let|lets|make|makes|see|watch|with|and|does|did|can|will|to|do|when) | )(santa claus|santa|everyone|everybody|he|she|my (?:mom|dad|mother|father|sister|brother|grandma|grandpa|friend|teacher)) (?:"+WR_ADV+" )?("+WR_VERBS.join("|")+") ")))){
    const pre=lc.slice(0,m.index).trim().split(" ").pop();
    if(!m[1].trim()&&!/^(help|helps|let|lets|make|makes|see|watch|with|and|does|did|can|will|to|do|for)$/.test(pre))add("verb",m[2]+" 是一個人，動作要加 s："+m[3],wr3(m[3]));
  }
  if((m=Test(new RegExp(" part (?:of (?:[a-z']+ ){1,4})?(is|was) (to )?("+WR_VERBS.join("|")+"|decorated|decorates) "))))add("verb","My favorite part "+m[1]+" 後面的動作加 ing："+(m[2]||"")+m[3],wrIng(m[3].replace(/^decorate[ds]$/,"decorate")));
  if((m=Test(new RegExp(" (enjoy|enjoys|enjoyed|finish) (?:to )?("+WR_VERBS.join("|")+") "))))add("verb",m[1]+" 後面的動作加 ing："+m[2],wrIng(m[2]));
  if((m=Test(new RegExp(" (like|likes|love|loves|want|wants) (eat|play|sing|go|watch|get|make|see|wear|visit|buy|take|open|paint|find|decorate|celebrate|give|ride) "))))add("verb",m[1]+" 後面要加 to："+m[2],m[1]+" to "+m[2]);
  if((m=Test(new RegExp(" (will|can|to) ("+s3+") ")))&&!/ to (looks|dress|lights|shares) /.test(m[0]))add("verb",m[1]+" 後面的動作不加 s："+m[2],WR_V3[m[2]]);
  if((m=Test(/ (am|is|are|was|were) (like|want|love|feel|go|eat|play|celebrate|wear|get|have) /))&&!/ is (like|love) /.test(m[0])&&!/ things? /.test(lc)&&!iss.some(x=>x.k==="verb"))add("verb",m[1]+" 和動作不能這樣放在一起："+m[1]+" "+m[2],m[2]);
  if(ctx&&ctx.noTense){}else if(!past){
    if((m=Test(/ (?:people|we|they|santa claus|santa|children|kids|families|everyone|my family) will (?!never)([a-z]+) /))&&!/ (if|next|tomorrow|someday|never) /.test(lc))add("verb","每年都做的事用現在式，不用 will","");
    const pk=low.find((x,i)=>WR_PAST[x]&&!/^(is|are|am|be|been|get|gets|have|has)$/.test(low[i-1]||"")&&low[i+1]!=="born");
    if(pk&&!/ (last|ago|yesterday|when i was|once|because he|because she|jesus) /.test(lc))add("verb","每年都做的事用現在式："+pk,WR_PAST[pk]);
  }else{
    const re=new RegExp("(?:^| )(i|we|they|he|she|people|(?<!(?:help|helped|with|let|saw|watched|and|see) )my (?:family|mom|dad|brother|sister|grandma|grandpa|friend|cousin)) (?:"+WR_ADV+" )?(go|eat|see|buy|play|take|ride|visit|wear|bring|feel|have|make|get|sing|watch|goes|eats) ");
    if((m=lc.match(re)))add("verb","旅行已經過去了，用過去式："+m[2],WR_TOPAST[m[2]]||({ride:"rode",goes:"went",eats:"ate"})[m[2]]||"");
    if((m=Test(/ (part|trip|we) (is|are) /))&&!/ (now|today) /.test(lc))add("verb","旅行已經過去了，用過去式："+m[2],m[2]==="is"?"was":"were");
  }
  if((m=Test(/ because (is|are|was|were) /)))add("gram","because 後面少了「誰」：because "+m[1],"because it "+m[1]);
  if((m=Test(/ my (grandma|grandpa|mom|dad|friend|cousin|uncle|aunt|teacher) (house|home|birthday|car|room) /)))add("gram","「的」要加 's："+m[1]+" "+m[2],m[1]+"'s "+m[2]);
  /* 介系詞 */
  if((m=Test(new RegExp(" (in|at) ("+WR_MON+") (\\d|first|second|third)")))||(m=t.toLowerCase().match(new RegExp("\\b(in|at) ("+WR_MON+") \\d{1,2}\\b"))))add("gram","有「幾號」要用 on："+m[1]+" "+m[2],"on");
  if((m=t.toLowerCase().match(new RegExp("\\b(on|at) ("+WR_MON+")(?! *\\d)\\b"))))if(!/^\s*(the )?\d/.test(t.toLowerCase().slice(m.index+m[0].length)))add("gram","只有月份要用 in："+m[1]+" "+m[2],"in");
  if((m=Test(/ give (presents|gifts|cards|candy) each other /)))add("gram","順序：give each other "+m[1],"give each other "+m[1]);
  if((m=Test(/ favorite part (?:of [a-z ]+? )?(?:is|was) .* because (?=$| $)/))||/ because $/.test(lc))add("gram","because 後面要寫原因","");
  /* 拼字 */
  const D=wrDict();
  tok.forEach((w,i)=>{
    const l=low[i].replace(/^'+|'+$/g,"");if(l.length<2||/\d/.test(w))return;
    if(D.has(l)||D.has(l.replace(/'s$/,""))||D.has(l.replace(/s$/,""))||l.split("-").every(x=>D.has(x)))return;
    if(/^[A-Z]/.test(w)&&i>0&&!wrSuggest(l))return;
    const bp={goed:"went",eated:"ate",buyed:"bought",wored:"wore",weared:"wore",bringed:"brought",gived:"gave",maked:"made",singed:"sang",feeled:"felt",taked:"took",seed:"saw",swimmed:"swam",rided:"rode",getted:"got",putted:"put"}[l];
    if(bp){add("verb","這個動詞的過去式很特別："+w,ctx&&ctx.past?bp:WR_PAST[bp]||bp);return;}
    const sg=wrSuggest(l);
    add(sg?"spell":"soft",(sg?"拼字檢查一下：":"這個字電腦不認識，自己再看一次：")+w,sg);
  });
  if(/[\u4e00-\u9fff]/.test(t))add("spell","有中文字，要換成英文","");
  return iss;
}
const WR_KN={dot:"句點",cap:"大寫",the:"the",plu:"複數",feel:"ed / ing",verb:"動詞",gram:"文法",spell:"拼字",soft:"提醒"};
const WR_K2B={dot:0,cap:0,the:1,plu:1,verb:2,feel:3,gram:4,spell:3};
function wrWords(t){const l=" "+wrNorm(t).toLowerCase().replace(/[^a-z]+/g," ")+" ";return Object.keys(WR_ZH).filter(w=>l.indexOf(" "+w+" ")>-1);}
/* 八層樓：每一層有沒有寫到 */
function wrContent(t,T){
  const x=" "+wrNorm(t).toLowerCase().replace(/\s+/g," ")+" ",past=T&&T.past;
  const when=new RegExp("\\b("+WR_MON.replace("|may","").replace("|march","")+"|in may|on may|in march|on march|spring|summer|fall|autumn|winter|every year|last year|years? ago|months? ago|last week|last month|birthday i|on my birthday|birthday party|(?:19|20)\\d\\d|when i was|eve|night|weekend|holiday|vacation|\\d{1,2}/\\d{1,2}|yesterday|tuesday|wednesday|thursday|monday|friday|saturday|sunday)\\b").test(x);
  const where=/\b(at|in|to) (the |my |our |a |their )?([a-z']+ )?(home|house|houses|school|park|church|restaurant|garden|city|street|room|classroom|temple|beach|mountains?|taiwan|japan|korea|china|america|usa|taipei|taichung|tainan|kaohsiung|hualien|kenting|okinawa|osaka|tokyo|seoul|busan|bangkok|thailand|vietnam|singapore|zoo|museum|world|countries|country|theme park|hong kong|community|store|mall|hotel|hospital|library|island|airport|village|town|countryside|backyard|yard|living room)\b/.test(x)||wrPlace(t)||(past&&/\bthere\b/.test(x))||/\beverywhere\b|around the world/.test(x);
  return [
    {n:"最喜歡的是什麼",ok:/\bfavorite\b/.test(x)||(past&&/\bfirst trip\b/.test(x))},
    {n:"when 什麼時候",ok:when},{n:"where 在哪裡",ok:where},
    {n:"穿什麼、帶什麼",ok:/\b(wear|wears|wearing|wore|bring|brings|brought|carry|carried|dress|dressed|put on|costumes?)\b/.test(x)},
    {n:"做什麼活動",ok:(x.match(/\b(eat|ate|say|said|carve|carved|paint|painted|hide|light|clean|help|helped|hang|draw|find|found|bake|baked|write|buy|bought|swim|swam|ride|rode|see|saw|send|share|shared|drink|walk|walked|run|dress up|danced|made|exchange|play|played|sing|sang|knock|watch|watched|visit|visited|went|go|cook|dance|look for|get|give|put|puts|make|decorate|take|took|talk|open|tell|have a|had a)\b/g)||[]).length>=2},
    {n:"一件特別的事",ok:/\bspecial\b/.test(x)||/\bone thing\b/.test(x)},
    {n:"最喜歡的部分",ok:/\bfavorite part\b|\blike .* (best|most)\b/.test(x)},{n:"why 為什麼",ok:/\bbecause\b/.test(x)},
    {n:"大家的心情",ok:/\b(people|everyone|everybody|children|they|families|family|kids|friends|we) (all |usually |always |really )?(feel|feels|felt|are|is|were|was|look|looks|looked)\b|makes? (us|people|everyone|them) /.test(x)},
    {n:"我的心情",ok:/\bi (really |always )?(feel|felt|think|thought|love|loved|like|liked|am|was)\b|makes? me\b/.test(x)}];
}
/* at / in ＋ 大寫的地名、店名（月份、星期、節日不算） */
function wrPlace(t){return (wrNorm(t).match(/\b(?:at|in|to) (?:the )?[A-Z][A-Za-z']+/g)||[]).some(z=>!new RegExp("^("+WR_MON+"|halloween|christmas|easter|thanksgiving|lunar|chinese|my|our|\\w+day)$").test(z.split(" ").pop().toLowerCase()));}
/* 生日可以寫每年（現在式），也可以寫去年那一次（過去式）：看全文哪一種多 */
function wrTense(T,t){
  if(!T||!T.flex)return T;
  const w=wrNorm(t).toLowerCase().split(/[^a-z']+/),a=w.filter(x=>WR_PAST[x]).length,b=w.filter(x=>WR_VERBS.indexOf(x)>-1||WR_V3[x]||x==="is"||x==="are").length;
  return Object.assign({},T,{past:a>b});
}
function wrScore(e,T){
  T=wrTense(T,e.text);
  /* e={title,text,o:[8 個大綱]} */
  const raw=wrNorm(e.text),ss=wrSplit(raw).map(t=>({t,iss:wrCheckSent(t,T)}));
  const n=ss.reduce((a,x)=>a+x.iss.filter(z=>z.k!=="soft").length,0),uq=new Set(ss.map(x=>x.t.toLowerCase())).size+ss.reduce((a,x)=>a+x.iss.filter(z=>/是新的一句/.test(z.m)).length,0),need=Math.max(0,8-uq),words=wrWords(raw),con=wrContent(raw,T),first=ss[0]?ss[0].t.toLowerCase():"",last=ss.length?ss[ss.length-1].t.toLowerCase():"";
  const miss=(e.o||[]).map((x,i)=>x&&x.trim()?-1:i).filter(i=>i>-1);
  const outline=Math.max(0,10-miss.reduce((a,i)=>a+(i===0||i===7?2:1),0));
  const tt=(e.title||"").trim(),small=/^(a|an|the|of|in|on|to|and|at|with|for|by|from)$/;
  const tbad=tt?tt.split(/\s+/).filter((w,i)=>/^[a-z]/.test(w)&&(i===0||!small.test(w))).length+tt.split(/\s+/).filter(w=>{const l=wrLow(w);return l.length>1&&!wrDict().has(l)&&!wrDict().has(l.replace(/s$/,""));}).length:5;
  const title=Math.max(0,5-tbad);
  const onTopic=!T||T.key.test(raw)||(T.past&&/\b(went|trip|visited)\b/i.test(raw)),focus=raw.trim().split(/\s+/).length<15?0:onTopic?20:0;
  const mc=con.filter(x=>!x.ok),content=raw.trim().split(/\s+/).length<15?0:Math.max(4,20-mc.length*2-need*2);
  const indent=/^(\s{2,})\S/.test(raw.replace(/^\n+/,"")),intro=/favorite|first trip/.test(first),concl=/\b(i|my)\b.*\b(feel|felt|think|love|like|hope|am|is|was)\b/.test(last)&&uq>2,mid=uq>=5;
  const org=(indent?5:0)+(intro?5:0)+(mid?5:0)+(concl?5:0);
  const lang=Math.min(5,words.length)*2;
  const gram=ss.length<1?0:n===0?10:n<=5?8:n<=10?6:n<=15?4:n<=20?2:0;
  const sum=outline+title+focus+content+org+lang+gram;
  return {score:Math.round(sum/95*100),sum,uq,ss,n,words,con,indent,intro,concl,mid,onTopic,miss,
    parts:[["大綱 Outline",outline,10],["標題 Title",title,5],["切題 Focus",focus,20],["內容 Content",content,20],["結構 Organization",org,20],["字表 Language Use",lang,10],["文法標點 Grammar",gram,10]]};
}
