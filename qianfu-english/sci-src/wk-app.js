/* ==================== 週考複習：Weekly Vocabulary Review（12/23 講義） ====================
   老師的講義變成空白考題：看解釋 → 從字庫選單字 ＋ 選詞性，兩個都對才算對，一題 5 分，100 分才通關。
   錯的題目要「錯題練到會」（每題連續答對 2 次）才能再考；再考時上次錯的題目先出。
   每次分數存進 S.vhist；複習時間用 S.tl（單元 wk:1223）記，頁面上方顯示預估時間和實際時間。
   進度：S.prog.wk1223 = {best,tries,pass,passD,passTries,passSec,studied,todo:[],fix:{字:連續答對},last:[上次錯的字],est0,est1} */
const WK={id:"wk1223",u:"wk:1223",name:"週考複習 12/23",
 bank:["brutal","marsh","digest","behavioral","phasmid","annual","opposite","motionless","tundra","compact",
       "survive","predator","vibration","camouflaged","poisonous","prey","pounce","dribble","extraordinary","adaptation"],
 items:[
  {w:"compact",pos:"adj.",def:"packed, or arranged in such a way that it saves space"},
  {w:"motionless",pos:"adj.",def:"completely still, not moving at all"},
  {w:"camouflaged",pos:"adj.",def:"hidden by looking like its surroundings"},
  {w:"extraordinary",pos:"adj.",def:"very unusual or special"},
  {w:"phasmid",pos:"n.",def:"an insect that looks like a stick or a leaf"},
  {w:"dribble",pos:"v.",def:"to flow or let flow in small drops"},
  {w:"brutal",pos:"adj.",def:"extremely mean or cruel"},
  {w:"pounce",pos:"v.",def:"to jump suddenly onto something and grab it"},
  {w:"survive",pos:"v.",def:"to stay alive"},
  {w:"opposite",pos:"adj.",def:"something that is totally different from another thinking like night and day"},
  {w:"vibration",pos:"n.",def:"fast motions back and forth or up and down"},
  {w:"digest",pos:"v.",def:"to break down food and drink into smaller parts so that the body can use them"},
  {w:"marsh",pos:"n.",def:"a type of wetland with soil rich in minerals"},
  {w:"adaptation",pos:"n.",def:"a change that helps to fit different situations"},
  {w:"annual",pos:"adj.",def:"something that happens once a year"},
  {w:"prey",pos:"n.",def:"an animal that is hunted by another animal"},
  {w:"tundra",pos:"n.",def:"a place that is large, flat, cold and treeless where it's hard for plants and animals to survive"},
  {w:"poisonous",pos:"adj.",def:"harms or kills when something eats, breathes or touches it"},
  {w:"predator",pos:"n.",def:"an animal that lives by hunting other animals for food"},
  {w:"behavioral",pos:"adj.",def:"about how a person or thing should behave in certain situations"}
 ]};
const WK_POS=[["n.","名詞"],["v.","動詞"],["adj.","形容詞"]];
const WK_TRAP={
 opposite:"小心陷阱！解釋用 something 開頭，但 opposite 是形容詞 adj.（相反的）",
 annual:"小心陷阱！解釋用 something 開頭，但 annual 是形容詞 adj.（一年一次的）",
 vibration:"小心陷阱！前面沒有 a，但 motions（動作）是東西 → 名詞 n.",
 poisonous:"小心陷阱！解釋用 harms 開頭，但 poisonous 是形容詞 adj.（有毒的）"};
const WK_ROUND=8;          /* 錯題練習一輪最多幾個字（適量，不會練不完） */
const WK_NEED=2;           /* 錯題要連續答對幾次才算練會 */
const WK_ACT={home:"首頁",study:"先看一遍",test:"模擬考",drill:"錯題練到會"};
let WK_LIVE=0;             /* 正在考的那一場（開始時間）；中途離開時用來收尾 */
(function(){const fix=()=>{const n=document.querySelector("nav");if(n)document.documentElement.style.setProperty("--navh",n.offsetHeight+"px");};
  window.addEventListener("resize",fix);setTimeout(fix,0);setTimeout(fix,800);})();
function wkWhy(it){
  if(WK_TRAP[it.w])return WK_TRAP[it.w];
  if(/^to /.test(it.def))return "解釋用 to 開頭（to + 動作）→ 動詞 v.";
  if(/^an? /.test(it.def))return "解釋用 a / an 開頭（一個東西）→ 名詞 n.";
  return "解釋在說「怎麼樣的」→ 形容詞 adj.";
}
function wkD(w){for(const l of LESSONS){const d=l.words.find(x=>x.w===w);if(d)return d;}return {w:w,zh:"",def:""};}
function wkIt(w){return WK.items.find(x=>x.w===w);}
function WKP(){
  S.prog=S.prog||{};
  const p=S.prog[WK.id]||(S.prog[WK.id]={});
  p.best=p.best||0;p.tries=p.tries||0;p.fix=p.fix||{};
  if(!Array.isArray(p.todo))p.todo=[];if(!Array.isArray(p.last))p.last=[];
  p.todo=p.todo.filter(w=>wkIt(w));
  if(p.cur&&p.cur.d!==WK_LIVE)wkAbandon(p);
  return p;
}
/* 中途離開（按返回、換頁、關掉或重新整理）：記成「沒考完」，答錯的題目一樣要先練 */
function wkAbandon(p){
  const c=p.cur;delete p.cur;
  if(!c||!c.n){save();return;}
  const wrong=(c.wrong||[]).filter(w=>wkIt(w));
  p.tries++;p.last=wrong.concat(p.last.filter(w=>wrong.indexOf(w)<0));p.lastPts=Math.round(c.k/WK.items.length*100);
  wrong.forEach(w=>{if(p.todo.indexOf(w)<0)p.todo.push(w);p.fix[w]=0;});
  S.vhist=S.vhist||[];
  S.vhist.push({d:c.d,lid:WK.id,kind:WK.name+"（沒考完，答了 "+c.n+" 題）",score:p.lastPts,n:WK.items.length,wrong:wrong,sec:c.sec||0});
  save();
}
function wkLeave(){if(WK_LIVE){WK_LIVE=0;WKP();}}
/* ---------- 時間：預估（用千賦自己每題的秒數）與實際（S.tl 有效時間） ---------- */
function wkFmt(sec){sec=Math.max(0,Math.round(sec));const m=Math.floor(sec/60),s=sec%60;return m?m+" 分"+(s?" "+s+" 秒":""):s+" 秒";}
function wkMin(sec){return Math.max(sec>0?1:0,Math.round(sec/60))+" 分";}
function wkSpq(){return Math.max(15,(ttSecPerQ(WK.u)||((ttSecPerQ("w:")||20)+6)));}
function wkEst(){
  const spq=wkSpq(),q=WK.items.length,p=WKP();
  const study=3,test=Math.max(1,Math.round(q*spq/60));
  const wrongN=p.tries?p.todo.length:5;
  const drill=wrongN?Math.max(2,Math.round(wrongN*(WK_NEED+1)*spq/60)):0;
  const lo=study+test,hi=study+test*2+Math.max(2,Math.round(5*(WK_NEED+1)*spq/60));
  if(!p.est0){p.est0=lo;p.est1=hi;}
  return {spq,study,test,drill,lo,hi,lo0:p.est0,hi0:p.est1,left:p.pass?0:(p.todo.length?drill+test:p.tries?test:(p.studied?test:study+test))};
}
function wkTime(){
  const t=TL();let sec=t.old[WK.u]||0,n=0;const act={};
  Object.values(t.s).forEach(s=>{
    const v=(s.u||{})[WK.u]||0;if(v>0){sec+=v;n++;}
    Object.keys(s.x||{}).forEach(k=>{if(k.indexOf(WK.u+"|")===0){const a=k.slice(WK.u.length+1).split(" · ")[0];act[a]=(act[a]||0)+(s.x[k].s||0);}});
  });
  return {sec,n,act};
}
function wkHead(mini){
  const p=WKP(),e=wkEst(),t=wkTime();
  if(mini)return '<div class="wkmini">⏱️ 預估約 '+e.lo+"～"+e.hi+" 分 ｜ 已複習 "+(t.sec>=5?wkFmt(t.sec):"0 分")+"</div>";
  const actTxt=["先看一遍","模擬考","錯題練到會"].filter(a=>t.act[a]).map(a=>a+" "+wkMin(t.act[a])).join(" ｜ ");
  return '<div class="paper wkhead">'+
    '<div class="wkt">📝 Weekly Vocabulary Review <small>12/23 講義 · 下週要考</small></div>'+
    '<div class="wkr"><span>⏱️ 預估</span><b>約 '+e.lo+"～"+e.hi+" 分鐘</b></div>"+
    '<div class="wks">看一遍 '+e.study+" 分 ＋ 模擬考 "+e.test+" 分（第一次就 100 分）；有錯題再加：錯題練到會＋再考一次。建議分兩天做。"+(e.lo0!==e.lo||e.hi0!==e.hi?"（第一次的預估："+e.lo0+"～"+e.hi0+" 分）":"")+"</div>"+
    (!p.pass&&p.tries?'<div class="wks">👉 現在大約還要 <b>'+e.left+" 分鐘</b></div>":"")+
    '<div class="wkr"><span>⏱️ 實際</span><b>'+(t.sec>=5?"已複習 "+wkFmt(t.sec)+"（分 "+Math.max(1,t.n)+" 段做）":"還沒開始")+"</b></div>"+
    (actTxt?'<div class="wks">'+actTxt+"</div>":"")+
    (p.pass?'<div class="wkr"><span>🏆 通關</span><b>'+new Date(p.passD).toLocaleDateString("zh-TW",{month:"numeric",day:"numeric"})+" · 考了 "+p.passTries+" 次 · 從開始到通關共 "+wkFmt(p.passSec||0)+"</b></div>"+
      '<div class="wks">第一次的預估是 '+p.est0+"～"+p.est1+" 分鐘</div>":"")+
    "</div>";
}
function wkTile(id){
  const p=WKP(),e=wkEst(),t=wkTime();
  return '<button class="tile wktile" id="'+id+'"><div class="h"><b>📝 週考複習 Weekly Vocabulary</b><span>'+
    (p.todo.length?"要練 "+p.todo.length+" 題":p.pass?"🏆 已通關":p.best?"最高 "+p.best+" 分":"🆕")+"</span></div>"+
    '<div class="sub" style="margin-bottom:0">12/23 講義 · 20 題 · 100 分才通關 · 預估 '+e.lo+"～"+e.hi+" 分"+
    (t.sec>=60?" · 已花 "+wkMin(t.sec):"")+"</div></button>";
}
/* ---------- 頁面 ---------- */
function renderWk(){
  const m=V.m||"home";
  setTop(m==="home"?"📝 週考複習 12/23":"週考 · "+WK_ACT[m],true);
  if(m==="study")return wkStudy();
  if(m==="test")return wkTest();
  if(m==="drill")return wkDrill();
  const p=WKP(),e=wkEst(),todo=p.todo.length;
  app.innerHTML=wkHead()+
    '<p class="muted" style="margin:12px 0 4px">跟老師的講義一樣：看英文解釋，從字庫選出<b style="color:#fff">單字</b>，再選<b style="color:#fff">詞性</b>（n. / v. / adj.）。兩個都對才算對，一題 5 分。</p>'+
    '<div class="wksteps">'+
    '<button class="tile" id="wks1"><div class="h"><b>① 👀 先看一遍</b><span>'+(p.studied?"✓ 看過了":"約 "+e.study+" 分")+'</span></div><div class="sub" style="margin-bottom:0">20 個解釋＋答案，還有「詞性小訣竅」</div></button>'+
    (todo?'<div class="tile lock"><div class="h"><b>② 📝 模擬考</b><span>🔒</span></div><div class="sub" style="margin-bottom:0">先把下面 '+todo+" 題錯題練會，才能再考</div></div>"
      :'<button class="tile" id="wks2"><div class="h"><b>② 📝 模擬考 20 題</b><span>'+(p.pass?"🏆 100 分":p.best?"最高 "+p.best+" 分":"約 "+e.test+" 分")+'</span></div><div class="sub" style="margin-bottom:0">'+
        (p.last.length&&!p.pass?"上次錯的 "+p.last.length+" 題會先考 · ":"")+"100 分才通關"+(p.tries?" · 已考 "+p.tries+" 次":"")+"</div></button>")+
    (todo?'<button class="tile wkhot" id="wks3"><div class="h"><b>③ 🔁 錯題練到會</b><span>還有 '+todo+" 題</span></div>"+
      '<div class="sub" style="margin-bottom:0">每題連續答對 '+WK_NEED+" 次就練會了 · 這一輪 "+Math.min(todo,WK_ROUND)+" 題，約 "+e.drill+" 分</div></button>":"")+
    "</div>"+
    (p.pass?'<div class="paper result" style="margin-top:14px"><div class="badgebig">🏆</div><div style="font-size:19px;font-weight:800">'+(todo?"之前考過 100 分":"已經 100 分通關！")+'</div><p style="color:var(--soft);font-size:14px;margin:6px 0 0">'+
      (todo?"最近一次有錯題，先把錯題練會，再考一次確認。":"考試前想再確認，可以再考一次模擬考。")+"</p></div>":"")+
    vHistFor(WK.id);
  $("#wks1").onclick=()=>go({n:"wk",m:"study",run:true});
  if($("#wks2"))$("#wks2").onclick=()=>go({n:"wk",m:"test",run:true});
  if($("#wks3"))$("#wks3").onclick=()=>go({n:"wk",m:"drill",run:true});
}
/* ---------- ① 先看一遍 ---------- */
function wkStudy(){
  const opened=new Set();
  app.innerHTML=wkHead(true)+
    '<p class="muted" style="margin:10px 0 0">先自己想想是哪個字，再按「看答案」。解釋裡不會的英文字，點一下就有中文。</p>'+
    '<div class="row"><button class="btn" id="wkall">全部打開答案</button><button class="btn" id="wktip">💡 詞性小訣竅</button></div>'+
    '<div class="paper wktip hide" id="wktipbox"><b>💡 詞性小訣竅（看解釋的第一個字）</b>'+
    "<div><code>to</code> 開頭（to + 動作）→ <b>v. 動詞</b>　例：to stay alive</div>"+
    "<div><code>a / an</code> 開頭（一個東西）→ <b>n. 名詞</b>　例：an animal…</div>"+
    "<div>在說「怎麼樣的」→ <b>adj. 形容詞</b>　例：very unusual</div>"+
    '<div class="wktrap">⚠️ 4 個陷阱：<b>annual</b>、<b>opposite</b>（something 開頭，卻是 adj.）、<b>poisonous</b>（harms 開頭，卻是 adj.）、<b>vibration</b>（沒有 a，卻是 n.）</div>'+
    '<div style="margin-top:6px;font-size:13px;color:var(--soft)">✏️ 真的考試時：寫過的字在字庫上劃掉，剩下的字就好找了。</div></div>'+
    '<div class="paper wklist">'+WK.items.map((it,k)=>'<div class="wkc" data-k="'+k+'"><div class="wkn">'+(k+1)+"</div>"+
      '<div class="wkcd"><div>'+tokenize(it.def,[])+'</div><div class="wkca hide"></div></div><button class="wkshow" data-k="'+k+'">看答案</button></div>').join("")+"</div>"+
    '<div class="row"><button class="btn gold" id="wkdone">看完了 ✓ 回週考首頁</button></div>';
  const row=k=>app.querySelector('.wkc[data-k="'+k+'"]');
  const open=(k,quiet)=>{
    const it=WK.items[k],d=wkD(it.w),r=row(k);if(!r)return;
    const a=r.querySelector(".wkca");
    a.innerHTML=picHtml(it.w,"sm")+'<b>'+it.w+"</b> <i>("+it.pos+")</i> "+(d.zh||"")+' <button class="wksay" aria-label="唸一次">🔊</button>'+
      (d.defZh?'<div class="wkzh">'+d.defZh+"</div>":"")+'<div class="wkwhy">'+wkWhy(it)+"</div>";
    a.classList.remove("hide");r.querySelector(".wkshow").textContent="蓋住";opened.add(k);
    a.querySelector(".wksay").onclick=e=>{e.stopPropagation();say(it.w);};
    if(!quiet)say(it.w);
  };
  const close=k=>{const r=row(k);r.querySelector(".wkca").classList.add("hide");r.querySelector(".wkshow").textContent="看答案";};
  const allOpen=()=>app.querySelectorAll(".wkca.hide").length===0;
  const sync=()=>{$("#wkall").textContent=allOpen()?"全部蓋住":"全部打開答案";};
  app.querySelectorAll(".wkshow").forEach(b=>b.onclick=()=>{const k=+b.dataset.k;
    if(row(k).querySelector(".wkca").classList.contains("hide"))open(k);else close(k);sync();});
  $("#wkall").onclick=()=>{if(allOpen())WK.items.forEach((_,k)=>close(k));else WK.items.forEach((_,k)=>open(k,true));sync();};
  $("#wktip").onclick=()=>$("#wktipbox").classList.toggle("hide");
  $("#wkdone").onclick=()=>{const p=WKP();if(opened.size>=WK.items.length)p.studied=true;save();
    if(!p.studied)toast("還有 "+(WK.items.length-opened.size)+" 題沒看答案，下次再看完");go({n:"wk"});};
}
/* ---------- 一題：選單字＋選詞性 ---------- */
function wkAsk(it,onDone,mix,hint){
  const bank=mix?shuffle(WK.bank.slice()):WK.bank;
  let sw="",sp="";
  $("#qbox").innerHTML='<div class="paper wkq"><p class="qtype">這個解釋是哪一個字？詞性是什麼？</p><div class="wkdef">'+it.def+"</div>"+(hint?'<div class="wkhint">💡 中文提示：'+(wkD(it.w).defZh||"")+"</div>":"")+"</div>"+
    '<div class="wklab">① 從字庫選單字</div><div class="wkbank">'+bank.map(w=>'<button data-w="'+w+'">'+w+"</button>").join("")+"</div>"+
    '<div class="wkbar"><div class="wklab" style="margin-top:0">② 選詞性</div><div class="wkpos">'+WK_POS.map(x=>'<button data-p="'+x[0]+'">'+x[0]+"<small>"+x[1]+"</small></button>").join("")+"</div>"+
    '<div class="wkbar2"><div class="wkans">我的答案：<b id="wkmy">＿＿＿ ( ＿ )</b></div>'+
    '<button class="btn gold" id="wkgo" disabled>送出答案</button></div></div><div id="vd"></div>';
  const upd=()=>{$("#wkmy").textContent=(sw||"＿＿＿")+" ( "+(sp||"＿")+" )";$("#wkgo").disabled=!(sw&&sp);
    $("#wkgo").textContent=sw&&sp?"送出答案":!sw?"先選單字":"再選詞性";};
  upd();
  $("#qbox").querySelectorAll(".wkbank button").forEach(b=>b.onclick=()=>{sw=b.dataset.w;
    $("#qbox").querySelectorAll(".wkbank button").forEach(x=>x.classList.toggle("sel",x===b));upd();});
  $("#qbox").querySelectorAll(".wkpos button").forEach(b=>b.onclick=()=>{sp=b.dataset.p;
    $("#qbox").querySelectorAll(".wkpos button").forEach(x=>x.classList.toggle("sel",x===b));upd();});
  let locked=false;
  $("#wkgo").onclick=()=>{
    if(locked||!sw||!sp)return;locked=true;
    const okW=sw===it.w,okP=sp===it.pos,ok=okW&&okP;
    tAns(ok);
    $("#qbox").querySelectorAll(".wkbank button,.wkpos button").forEach(b=>{b.disabled=true;
      const v=b.dataset.w||b.dataset.p,right=v===it.w||v===it.pos,mine=v===sw||v===sp;
      b.classList.remove("sel");if(right)b.classList.add("right");else if(mine)b.classList.add("wrong");else b.classList.add("fade");});
    $("#qbox .wkbar").classList.add("done");
    say(it.w);
    const d=wkD(it.w);
    $("#vd").innerHTML=picHtml(it.w,"sm")+'<div class="verdict '+(ok?"ok":"no")+'"><strong>'+
      (ok?"答對了！ "+it.w+" ("+it.pos+")":"正確答案："+it.w+" ("+it.pos+")")+"</strong>"+
      (!ok&&okW?"單字對了 ✓，詞性錯了。<br>":"")+(!ok&&okP?"詞性對了 ✓，單字錯了。<br>":"")+
      '<span class="wkvdef">「'+it.def+"」</span><br>＝ <b>"+it.w+"</b> "+(d.zh||"")+
      (!okW?'<br>你選的 <b>'+sw+"</b> ＝ "+(wkD(sw).zh||"")+"（"+(wkIt(sw)||{}).pos+"）":"")+
      '<br><span style="opacity:.85">💡 '+wkWhy(it)+"</span></div>"+
      '<div class="row"><button class="btn gold" id="nx">繼續</button></div>';
    $("#nx").onclick=()=>onDone(ok);
    try{$("#nx").focus({preventScroll:true});const r=$("#nx").getBoundingClientRect(),lim=innerHeight-(document.querySelector("nav")||{offsetHeight:0}).offsetHeight-12;
      if(r.bottom>lim)window.scrollBy({top:r.bottom-lim,behavior:"smooth"});}catch(e){}
  };
}
/* ---------- ② 模擬考 ---------- */
function wkTest(){
  let p=WKP();
  if(p.todo.length){go({n:"wk"});return;}
  const last=new Set(p.last);
  const items=shuffle(WK.items.filter(x=>last.has(x.w))).concat(shuffle(WK.items.filter(x=>!last.has(x.w))));
  let i=0,score=0,t0=0,e0=0;const wrong=[];
  app.innerHTML=wkHead()+'<div class="paper result" style="margin-top:14px"><div class="badgebig">📝</div>'+
    '<div style="font-size:20px;font-weight:800">模擬考 20 題</div>'+
    '<p style="color:var(--soft);font-size:14px;margin:8px 0 0">單字和詞性都對才算對，一題 5 分。<br><b>100 分才通關</b>'+
    (last.size?"；上次錯的 "+last.size+" 題會先考":"")+"。<br>大約 "+wkEst().test+" 分鐘。</p></div>"+
    '<div class="row"><button class="btn gold" id="wkstart">開始考試</button></div>';
  $("#wkstart").onclick=()=>{TEST_LOCK=true;t0=Date.now();e0=wkTime().sec;WK_LIVE=t0;step();};
  const live=()=>{const q=WKP();q.cur={d:t0,n:i,k:score,wrong:wrong.slice(),sec:Math.max(0,Math.round(wkTime().sec-e0))};save();};
  function step(){
    if(i>=items.length)return done();
    app.innerHTML='<div class="qhead"><span>模擬考 · 第 '+(i+1)+" / "+items.length+' 題</span><span>答對 <b>'+score+"</b></span></div>"+
      '<div class="bar" style="margin-bottom:12px"><i style="width:'+(i/items.length*100)+'%"></i></div><div id="qbox"></div>';
    window.scrollTo(0,0);
    wkAsk(items[i],ok=>{if(ok)score++;else wrong.push(items[i].w);i++;live();step();},false);
  }
  function done(){
    TEST_LOCK=false;V.run=false;
    p=WKP();delete p.cur;WK_LIVE=0;
    const pts=Math.round(score/items.length*100),wall=Math.round((Date.now()-t0)/1000),sec=Math.max(0,Math.round(wkTime().sec-e0))||wall;
    p.tries++;p.best=Math.max(p.best,pts);p.last=wrong.slice();p.lastPts=pts;
    wrong.forEach(w=>{if(p.todo.indexOf(w)<0)p.todo.push(w);p.fix[w]=0;});
    vRecord(WK.name,WK.id,pts,items.length,wrong,sec);
    const t=wkTime(),first=pts===100&&!p.pass;
    if(first){p.pass=true;p.passD=Date.now();p.passTries=p.tries;p.passSec=Math.round(t.sec);}
    save();
    const e=wkEst();
    app.innerHTML='<div class="paper result" style="margin-top:16px">'+(pts===100?'<div class="badgebig">🏆</div>':"")+
      '<div class="score">'+pts+'<span> 分</span></div><p style="color:var(--soft);font-size:14px;margin:4px 0 0">答對 '+score+" / "+items.length+" 題"+(pts===100?" · 100 分通關！":"")+"</p>"+
      '<div class="wktime"><div>⏱️ 這次考試實際作答 <b>'+wkFmt(sec)+"</b>"+(wall-sec>90?"（中間停了 "+wkMin(wall-sec)+"，不算）":"")+"</div><div>⏱️ 到現在總共複習 <b>"+wkFmt(t.sec)+"</b>（預估 "+e.lo+"～"+e.hi+" 分）</div>"+
      (first?"<div>🏆 從開始到通關：<b>"+wkFmt(p.passSec)+"</b>，考了 "+p.passTries+" 次</div>":"")+"</div>"+
      (wrong.length?'<div style="text-align:left;border-top:1px solid var(--line);margin-top:14px;padding-top:12px"><h3 style="color:var(--soft)">要練到會的 '+wrong.length+" 題</h3>"+
        wrong.map(w=>{const it=wkIt(w);return '<div style="font-size:15px;margin-bottom:8px"><b>'+w+"</b> ("+it.pos+') <span style="color:var(--soft)">'+(wkD(w).zh||"")+'</span><div style="font-size:13px;color:var(--soft)">'+it.def+"</div></div>";}).join("")+"</div>":"")+
      "</div>"+
      (wrong.length?'<div class="row"><button class="btn gold" id="wkd">🔁 去練錯題（'+wrong.length+" 題，約 "+e.drill+" 分）</button></div>":"")+
      '<div class="row"><button class="btn" id="wkh">回週考首頁</button></div>';
    if($("#wkd"))$("#wkd").onclick=()=>go({n:"wk",m:"drill",run:true});
    $("#wkh").onclick=()=>go({n:"wk"});
    if(pts===100)toast("100 分通關 🎉");
  }
}
/* ---------- ③ 錯題練到會 ---------- */
function wkDrill(){
  const p0=WKP();
  const words=p0.todo.slice(0,WK_ROUND);
  if(!words.length){go({n:"wk"});return;}
  const t0=Date.now(),e0=wkTime().sec,cnt={},left=new Set(),learned=[];
  let queue=shuffle(words).map(w=>({w}));
  step();
  /* 插一題「複習一下學過的」：先找不在錯題裡的，沒有就用其他錯題（不計分） */
  function filler(not){
    const p=WKP(),inQ=w=>queue.some(q=>q.w===w);
    let pool=WK.items.filter(x=>x.w!==not&&p.todo.indexOf(x.w)<0&&!inQ(x.w));
    if(!pool.length)pool=WK.items.filter(x=>x.w!==not&&!inQ(x.w));
    return pool.length?{w:shuffle(pool)[0].w,f:1}:null;
  }
  /* 再出一次同一個字：排到後面，前面至少隔 3 題（不夠就補學過的字） */
  function later(w){
    while(queue.length<3){const f=filler(w);if(!f)break;queue.push(f);}
    queue.push({w});
  }
  function step(){
    const p=WKP();
    queue=queue.filter(q=>q.f||(p.todo.indexOf(q.w)>-1&&!left.has(q.w)));
    if(!queue.some(q=>!q.f))return end();
    while(queue.length&&queue[0].f&&!queue.some((q,k)=>k>0&&!q.f))queue.shift();
    const q=queue[0],it=wkIt(q.w),need=WK_NEED-(p.fix[q.w]||0);
    app.innerHTML='<div class="qhead"><span>錯題練到會 · '+(q.f?"複習一下學過的":"這題還要答對 "+need+" 次")+'</span><span>練會 <b>'+learned.length+" / "+words.length+"</b></span></div>"+
      '<div class="bar mint" style="margin-bottom:12px"><i style="width:'+(learned.length/words.length*100)+'%"></i></div><div id="qbox"></div>';
    window.scrollTo(0,0);
    wkAsk(it,ok=>{
      const p=WKP();queue.shift();
      if(q.f){
        if(!ok&&p.todo.indexOf(q.w)<0){p.todo.push(q.w);p.fix[q.w]=0;if(words.indexOf(q.w)<0)words.push(q.w);later(q.w);toast("這題也要練一下");}
      }else if(ok){
        p.fix[q.w]=(p.fix[q.w]||0)+1;
        if(p.fix[q.w]>=WK_NEED){p.todo=p.todo.filter(x=>x!==q.w);delete p.fix[q.w];learned.push(q.w);toast("✓ "+q.w+" 練會了！");}
        else later(q.w);
      }else{
        p.fix[q.w]=0;cnt[q.w]=(cnt[q.w]||0)+1;
        if(cnt[q.w]<3)later(q.w);
        else{left.add(q.w);toast("這題錯三次了，先休息，下一輪先練");}
      }
      save();step();
    },true,(cnt[q.w]||0)>=2||(WKP().miss2||{})[q.w]);
  }
  function end(){
    V.run=false;
    const p=WKP(),wall=Math.round((Date.now()-t0)/1000),sec=Math.max(0,Math.round(wkTime().sec-e0))||wall,todo=p.todo.length,e=wkEst();
    /* 這一輪錯三次的字，下一輪一開始就給中文提示 */
    p.miss2={};left.forEach(w=>{p.miss2[w]=true;});p.todo=[...left].concat(p.todo.filter(w=>!left.has(w)));save();
    app.innerHTML='<div class="paper result" style="margin-top:16px"><div class="badgebig">'+(todo?"💪":"🎉")+"</div>"+
      '<div style="font-size:20px;font-weight:800">'+(todo?"這一輪練完了！":"錯題都練會了！")+"</div>"+
      '<p style="color:var(--soft);font-size:14px;margin:8px 0 0">'+(learned.length?"練會了："+learned.join("、")+"<br>":"")+
      (left.size?"還不熟（下一輪先練，會有中文提示）："+[...left].join("、")+"<br>":"")+
      (todo?"還有 "+todo+" 題要練，可以休息一下再練下一輪。":"現在可以再考一次模擬考，上次錯的題目會先考。")+"</p>"+
      '<div class="wktime"><div>⏱️ 這一輪實際練習 <b>'+wkFmt(sec)+"</b></div><div>⏱️ 到現在總共複習 <b>"+wkFmt(wkTime().sec)+"</b>（預估 "+e.lo+"～"+e.hi+" 分）</div></div></div>"+
      (todo?'<div class="row"><button class="btn gold" id="wkd">🔁 再練一輪（'+Math.min(todo,WK_ROUND)+" 題）</button></div>"
        :'<div class="row"><button class="btn gold" id="wkt">📝 再考一次模擬考</button></div>')+
      '<div class="row"><button class="btn" id="wkh">回週考首頁</button></div>';
    if($("#wkd"))$("#wkd").onclick=()=>go({n:"wk",m:"drill",run:true});
    if($("#wkt"))$("#wkt").onclick=()=>go({n:"wk",m:"test",run:true});
    $("#wkh").onclick=()=>go({n:"wk"});
  }
}
