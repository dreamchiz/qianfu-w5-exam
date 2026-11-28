/* ==================== 自然 Science 主程式 ====================
   進度存在 S.sci（跟單字、文法同一份雲端紀錄 qf15/site），不動到其他科目的資料。
   每天建議 15 分鐘、25 分鐘提醒休息；一天開一關（家長可加開）。 */
const SCI_ORDER=SCI_UNITS.map(u=>u.id);
const SU=id=>SCI_UNITS.find(u=>u.id===id);
const SCI_DAY_MIN=15,SCI_REST_MIN=25;
const SCI_TTS=("speechSynthesis" in window)&&("SpeechSynthesisUtterance" in window);
const SCI_STEPS=[{k:"anim",ic:"🎬",nm:"看動畫",sub:"一步一步看圖、聽英文",min:4},{k:"cards",ic:"🃏",nm:"單字卡",sub:"看圖、發音、先猜意思",min:3},{k:"prac",ic:"✏️",nm:"練習",sub:"答錯會再出一次",min:5},{k:"quiz",ic:"📝",nm:"小測驗",sub:"10 題 100 分，90 分過關",min:4}];
(function(){
  SCI_GLOSS_RAW.split("\n").forEach(l=>{const p=l.split("|");if(p.length>=3&&!GLOSS[p[0]])GLOSS[p[0]]={pos:p[1],zh:p.slice(2).join("|")};});
  SCI_UNITS.forEach(u=>u.words.forEach(w=>{const k=w.w.toLowerCase();if(!k.includes(" ")&&!GLOSS[k])GLOSS[k]={pos:w.pos,zh:w.zh};}));
})();
function sciE(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}

/* ---------- 狀態 ---------- */
function SC(){
  if(!S.sci||typeof S.sci!=="object")S.sci={};
  const s=S.sci;
  s.u=s.u||{};s.wrong=s.wrong||{};s.hist=s.hist||[];s.day=s.day||{};s.early=s.early||{};
  s.fin=s.fin||{};if(s.fin.best===undefined)s.fin.best=0;
  return s;
}
function SUp(id){
  const s=SC();
  if(!s.u[id])s.u[id]={};
  const p=s.u[id];
  p.an=p.an||{};p.cards=p.cards||{};p.self=p.self||{};p.lq=p.lq||[];
  if(p.best===undefined)p.best=0;if(p.pr===undefined)p.pr=false;if(p.passed===undefined)p.passed=false;if(!p.passTs)p.passTs=0;
  return p;
}
function sciDk(t){const d=t?new Date(t):new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function sciDay(){const s=SC(),k=sciDk();if(!s.day[k])s.day[k]={sec:0,more:0};const d=s.day[k];d.sec=d.sec||0;d.more=d.more||0;return d;}
function sciMin(){return Math.floor(sciDay().sec/60);}

/* ---------- 題庫（永久 ID） ---------- */
const SCI_Q={};
SCI_UNITS.forEach(u=>{
  u.qs.forEach(q=>{const id="sci-"+u.id+"-"+q.id;SCI_Q[id]=Object.assign({},q,{id:id,u:u.id,kind:"concept"});});
  u.words.forEach(w=>["e2z","z2e","def","cloze","listen","spell"].forEach(t=>{
    const id="sci-"+u.id+"-w-"+w.k+"-"+t;SCI_Q[id]={id:id,u:u.id,kind:"word",t:"w-"+t,wk:w.k};
  }));
});
function sciW(uid,k){return SU(uid).words.find(w=>w.k===k);}
function sciWid(u,w,t){return "sci-"+u.id+"-w-"+w.k+"-"+t;}
function sciCid(u,q){return "sci-"+u.id+"-"+q.id;}
function sciQLabel(id){
  const q=SCI_Q[id];if(!q)return id;
  if(q.kind==="word"){const w=sciW(q.u,q.wk);return w.w+"（"+w.zh+"）"+({"w-e2z":"英翻中","w-z2e":"中翻英","w-def":"看定義選字","w-cloze":"句子填空","w-listen":"聽音選字","w-spell":"拼字"}[q.t]||"");}
  return q.t==="sort"||q.t==="order"?q.p:q.p.replace(/___/g,"____");
}

/* ---------- 單元狀態、解鎖 ---------- */
function sciAnimDone(u){const p=SUp(u.id);return u.scenes.every((s,i)=>p.an["s"+i]);}
function sciCardsDone(u){const p=SUp(u.id);return u.words.every(w=>p.cards[w.k]);}
function sciStepDone(u,k){const p=SUp(u.id);return k==="anim"?sciAnimDone(u):k==="cards"?sciCardsDone(u):k==="prac"?!!p.pr:!!p.passed;}
function sciStepOpen(u,i){return i===0||sciStepDone(u,SCI_STEPS[i-1].k)||sciStepDone(u,SCI_STEPS[i].k);}
function sciOpen(i){
  if(i===0)return {open:true};
  const id=SCI_ORDER[i],p=SUp(id),prev=SUp(SCI_ORDER[i-1]);
  if(p.opened||p.passed)return {open:true};
  if(!prev.passed)return {open:false,why:"先通過上一關"};
  if(sciDk(prev.passTs)<sciDk()||SC().early[id])return {open:true};
  return {open:false,tomorrow:true,why:"明天解鎖"};
}
function sciFinOpen(){
  if(!SCI_ORDER.every(id=>SUp(id).passed))return {open:false,why:"全部關卡都通過才開放"};
  const f=SC().fin;if(f.opened||f.passed)return {open:true};
  const last=Math.max.apply(null,SCI_ORDER.map(id=>SUp(id).passTs||0));
  if(sciDk(last)<sciDk()||SC().early.final)return {open:true};
  return {open:false,tomorrow:true,why:"明天解鎖"};
}
function sciUP(u){const p=SUp(u.id);
  const an=u.scenes.filter((s,i)=>p.an["s"+i]).length/u.scenes.length,cd=u.words.filter(w=>p.cards[w.k]).length/u.words.length;
  return .25*an+.2*cd+.25*(p.pr?1:0)+.3*(p.passed?1:0);}
function sciPct(){return .9*SCI_UNITS.reduce((a,u)=>a+sciUP(u),0)/SCI_UNITS.length+.1*(SC().fin.passed?1:0);}
function sciToday(){
  const i=SCI_ORDER.findIndex(id=>!SUp(id).passed);
  if(i>=0){const o=sciOpen(i);return o.open?{kind:"unit",i:i}:{kind:"wait",i:i,o:o};}
  if(!SC().fin.passed){const f=sciFinOpen();return f.open?{kind:"final"}:{kind:"waitfin",f:f};}
  return {kind:"all"};
}

/* ---------- 錯題 ---------- */
function sciMarkWrong(id){const W=SC().wrong;const w=W[id]||(W[id]={n:0,s:0,fx:0,d:0});w.n=(w.n||0)+1;w.s=0;w.d=Date.now();}
function sciMarkRight(id){const w=SC().wrong[id];if(!w||!((w.n||0)>(w.fx||0)))return;w.s=(w.s||0)+1;if(w.s>=2){w.fx=w.n;w.s=0;}}
function sciActiveWrong(){const W=SC().wrong;return Object.keys(W).filter(id=>SCI_Q[id]&&(W[id].n||0)>(W[id].fx||0));}

/* ---------- 聲音 ---------- */
function sciSnd(){try{return localStorage.getItem("sci_snd")!=="0";}catch(e){return true;}}
let SCI_SAYTOK=0;
function sciSay(text,onend){
  const tok=++SCI_SAYTOK;
  let done=false;const fin=()=>{if(done||tok!==SCI_SAYTOK)return;done=true;if(onend)onend();};
  const clean=String(text).replace(/₂/g," 2").replace(/₃/g," 3").replace(/_+/g," blank ");
  if(!SCI_TTS||!sciSnd()){if(onend)setTimeout(fin,Math.max(3500,clean.length*60));return;}
  try{
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(clean);u.lang="en-US";u.rate=.88;
    u.onend=()=>setTimeout(fin,500);u.onerror=()=>setTimeout(fin,800);
    speechSynthesis.speak(u);
    if(onend)setTimeout(fin,Math.max(6000,clean.length*125));
  }catch(e){if(onend)setTimeout(fin,3000);}
}
function sciHush(){SCI_SAYTOK++;try{speechSynthesis.cancel();}catch(e){}}
let SCI_AC=null;
function sciBeep(ok){
  if(!sciSnd())return;
  try{
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    if(!SCI_AC)SCI_AC=new C();
    const t=SCI_AC.currentTime;
    (ok?[[660,0],[880,.12]]:[[220,0],[180,.14]]).forEach(f=>{
      const o=SCI_AC.createOscillator(),g=SCI_AC.createGain();o.type=ok?"sine":"triangle";o.frequency.value=f[0];
      g.gain.setValueAtTime(.0001,t+f[1]);g.gain.exponentialRampToValueAtTime(.18,t+f[1]+.02);g.gain.exponentialRampToValueAtTime(.0001,t+f[1]+.22);
      o.connect(g);g.connect(SCI_AC.destination);o.start(t+f[1]);o.stop(t+f[1]+.25);
    });
  }catch(e){}
}
function sciConfetti(){
  try{if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;}catch(e){}
  const d=document.createElement("div");d.className="sci-conf";
  const em=["⭐","🌟","🎉","✨","🏅","💫"];
  for(let i=0;i<26;i++){const s=document.createElement("span");s.textContent=em[i%em.length];
    s.style.left=(Math.random()*100)+"%";s.style.animationDelay=(Math.random()*.8)+"s";s.style.fontSize=(18+Math.random()*16)+"px";d.appendChild(s);}
  document.body.appendChild(d);setTimeout(()=>d.remove(),3800);
}

/* ---------- 學習時間（只算自然） ---------- */
let SCI_ACT=Date.now(),SCI_ACC=0,SCI_RUNNING=false,SCI_RESTKEY="";
["pointerdown","touchstart","keydown"].forEach(ev=>document.addEventListener(ev,()=>{SCI_ACT=Date.now();},{passive:true}));
setInterval(()=>{
  if(V.n!=="sci"||V.p==="rest"||document.visibilityState==="hidden"||Date.now()-SCI_ACT>90000)return;
  const d=sciDay();d.sec+=5;SCI_ACC+=5;
  if(SCI_ACC>=60){SCI_ACC=0;save();}
  const tb=document.getElementById("scitime");if(tb)tb.outerHTML=sciTimeHtml();
  if(!SCI_RUNNING&&sciOver()&&SCI_RESTKEY!==sciDk()+":"+d.more){SCI_RESTKEY=sciDk()+":"+d.more;sciHush();go({n:"sci",p:"rest"});}
},5000);
function sciOver(){const d=sciDay();return d.sec>=(SCI_REST_MIN+d.more)*60;}
function sciTimeHtml(){
  const m=sciMin(),r=Math.min(1,m/SCI_DAY_MIN);
  return '<div class="sci-time" id="scitime"><span>⏱ 今天 <b>'+m+"</b> 分鐘</span>"+
    '<div class="bar mint" style="flex:1"><i style="width:'+Math.round(r*100)+'%"></i></div><span class="muted" style="font-size:13px">建議 '+SCI_DAY_MIN+" 分</span></div>";
}
/* 家長確認（三位數 × 兩位數） */
function sciGate(msg,ok){
  const a=120+Math.floor(Math.random()*780),b=12+Math.floor(Math.random()*80);
  const g=document.createElement("div");g.id="scigate";
  g.innerHTML='<div class="paper"><h3>👨‍👩‍👦 家長確認</h3><p style="font-size:15px;line-height:1.6;margin:6px 0">'+msg+"</p>"+
    '<p style="font-size:20px;font-weight:800;margin:10px 0">'+a+" × "+b+" = ?</p>"+
    '<input id="sgin" inputmode="numeric" autocomplete="off" style="width:100%;padding:12px;font-size:20px;border-radius:10px;border:1px solid #ccc">'+
    '<div class="row"><button class="btn" id="sgno" style="color:var(--ink);border-color:#ccc">取消</button><button class="btn gold" id="sgok">確定</button></div></div>';
  document.body.appendChild(g);
  const close=()=>g.remove();
  g.querySelector("#sgno").onclick=close;
  g.querySelector("#sgok").onclick=()=>{
    if(Number(g.querySelector("#sgin").value.trim())===a*b){close();ok();}
    else{g.querySelector("#sgin").value="";g.querySelector("#sgin").placeholder="不對喔，請家長再算一次";}
  };
}

/* ---------- 路由 ---------- */
function renderSci(){
  V.run=false;SCI_RUNNING=false;
  const p=V.p,u=V.u?SU(V.u):null;
  const act={anim:1,cards:1,prac:1,quiz:1,final:1,warm:1,drill:1};
  if(act[p]&&sciOver()){V={n:"sci",p:"rest"};return sciRestView();}
  if(p==="rest")return sciRestView();
  if(p==="hist")return sciHistView();
  if(p==="unit"&&u)return sciUnitView(u);
  if(p==="anim"&&u)return sciAnimView(u,V.si||0);
  if(p==="cards"&&u)return sciCardsView(u);
  if(p==="prac"&&u)return sciStartPrac(u);
  if(p==="quiz"&&u)return sciStartQuiz(u);
  if(p==="final")return sciStartFinal();
  if(p==="warm")return sciStartWarm();
  if(p==="drill")return sciStartDrill();
  return sciHomeView();
}
function sciBack(){
  sciHush();
  const p=V.p;
  if(p==="drill"){go({n:"miss",mt:"s"});return;}
  if(V.u&&p&&p!=="unit"){go({n:"sci",u:V.u,p:"unit"});return;}
  if(p){go({n:"sci"});return;}
  go({n:"home"});
}

/* ---------- 自然首頁 ---------- */
function sciHomeView(){
  setTop("自然 Science",true);
  const t=sciToday(),d=sciDay(),aw=sciActiveWrong().length;
  let mis="";
  if(t.kind==="unit"){
    const u=SU(SCI_ORDER[t.i]),done=SCI_STEPS.filter(s=>sciStepDone(u,s.k)).length;
    const left=SCI_STEPS.filter(s=>!sciStepDone(u,s.k)).reduce((a,s)=>a+s.min,0);
    mis='<button class="tile sci-mission nowtile" id="scigo"><div class="h"><b>🎯 今日任務：第 '+(t.i+1)+" 關 "+u.icon+" "+u.en+'</b><span>約 '+left+" 分</span></div>"+
      '<div class="sub">'+u.zh+" · 課本 "+u.pg+" ｜ 已完成 "+done+" / 4 步</div>"+
      '<div class="sci-dots">'+SCI_STEPS.map(s=>'<i class="'+(sciStepDone(u,s.k)?"on":"")+'">'+s.ic+"</i>").join("")+"</div></button>";
  }else if(t.kind==="wait"){
    const u=SU(SCI_ORDER[t.i]);
    mis='<div class="tile sci-mission done"><div class="h"><b>✅ 今天的自然任務完成了！</b><span>🎉</span></div>'+
      '<div class="sub">明天解鎖：第 '+(t.i+1)+" 關 "+u.icon+" "+u.en+" "+u.zh+"。今天可以複習學過的關卡或訂正錯題。</div>"+
      '<button class="linkbtn" id="sciearly" style="color:#6b5a3a;margin-top:4px">家長：今天再開一關</button></div>';
  }else if(t.kind==="final"){
    mis='<button class="tile sci-mission nowtile" id="scifin"><div class="h"><b>🏆 今日任務：Science 大挑戰</b><span>約 8 分</span></div><div class="sub">全部關卡混合 20 題，90 分以上就破關！</div></button>';
  }else if(t.kind==="waitfin"){
    mis='<div class="tile sci-mission done"><div class="h"><b>✅ 全部關卡都通過了！</b><span>🎉</span></div><div class="sub">明天解鎖 Science 大挑戰（全部關卡混合 20 題）。</div>'+
      '<button class="linkbtn" id="sciearlyf" style="color:#6b5a3a;margin-top:4px">家長：今天就開放大挑戰</button></div>';
  }else{
    mis='<div class="tile sci-mission done"><div class="h"><b>🏅 Science 全部破關！</b><span>'+SC().fin.best+' 分</span></div><div class="sub">之後可以重看動畫、重考小測驗，或訂正錯題。</div></div>';
  }
  const passedAny=SCI_ORDER.some(id=>SUp(id).passed);
  const warm=(!d.warm&&(aw||passedAny))?'<button class="tile" id="sciwarm" style="margin-top:10px;background:#FFF1C9"><div class="h"><b>☀️ 暖身 4 題</b><span>1 分鐘</span></div><div class="sub" style="margin-bottom:0">先複習以前學過的、答錯過的</div></button>':"";
  const miss=aw?'<button class="tile" id="scimiss" style="margin-top:10px;background:#FFE3DE"><div class="h"><b>🔁 自然錯題 '+aw+" 題</b><span>去訂正</span></div><div class=\"sub\" style=\"margin-bottom:0\">連續答對 2 次就訂正完成</div></button>":"";
  app.innerHTML='<div class="season"><span class="marq">SCIENCE · ROOTS AND SHOOTS</span><h1 style="font-size:26px">Exploring Natural Resources</h1><p>自然資源探險 · 課本 p.3–14</p></div>'+
    sciTimeHtml()+mis+warm+miss+
    '<h3 style="margin-top:20px">'+SCI_UNITS.length+' 個關卡</h3><div class="sci-units">'+SCI_UNITS.map((u,i)=>{
      const o=sciOpen(i),p=SUp(u.id),pc=sciUP(u);
      const chip=p.passed?(p.best>=100?'<span class="sci-chip gold">⭐ 100 分</span>':'<span class="sci-chip ok">✓ '+p.best+" 分</span>"):o.open?(pc>0?'<span class="sci-chip now">進行中</span>':'<span class="sci-chip now">可以開始</span>'):'<span class="sci-chip lock">🔒 '+o.why+"</span>";
      return '<button class="tile cat'+(o.open?"":" lock")+'" data-su="'+u.id+'"'+(o.open?"":" disabled")+'><div class="cic">'+u.icon+'</div><div class="h"><b>'+(i+1)+". "+u.en+"</b>"+chip+"</div>"+
        '<div class="sub">'+u.zh+" · "+u.pg+'</div><div class="bar mint"><i style="width:'+Math.round(pc*100)+'%"></i></div></button>';
    }).join("")+
    (function(){const f=sciFinOpen(),fb=SC().fin;return '<button class="tile cat'+(f.open?"":" lock")+'" id="scifin2"'+(f.open?"":" disabled")+'><div class="cic">🏆</div><div class="h"><b>Science 大挑戰</b>'+(fb.passed?'<span class="sci-chip gold">'+fb.best+" 分</span>":f.open?'<span class="sci-chip now">可以挑戰</span>':'<span class="sci-chip lock">🔒 '+f.why+"</span>")+'</div><div class="sub" style="margin-bottom:0">全部關卡混合 20 題 · 90 分破關</div></button>';})()+
    "</div>"+
    '<div class="row" style="margin-top:16px"><button class="btn" id="scihist">📊 成績紀錄</button><button class="btn" id="scibadge">🏅 探險徽章</button></div>'+
    '<div class="row"><button class="btn" id="scisnd">'+(sciSnd()?"🔊 聲音：開":"🔇 聲音：關")+"</button></div>"+
    '<p class="muted" style="margin-top:14px">📷 課本 p.15 以後（3.2 Overuse of Water 到 Glossary）拍照傳來，就會再加新關卡；現在的進度都會保留。</p>'+
    '<p class="muted">⏰ 每天建議 '+SCI_DAY_MIN+" 分鐘、一天一關；學到 "+SCI_REST_MIN+" 分鐘會提醒休息。</p>";
  app.querySelectorAll("[data-su]").forEach(b=>b.onclick=()=>go({n:"sci",u:b.dataset.su,p:"unit"}));
  if($("#scigo"))$("#scigo").onclick=()=>{const u=SU(SCI_ORDER[t.i]);const s=SCI_STEPS.find(x=>!sciStepDone(u,x.k));go({n:"sci",u:u.id,p:s?s.k:"unit"});};
  if($("#scifin"))$("#scifin").onclick=()=>go({n:"sci",p:"final"});
  if($("#scifin2"))$("#scifin2").onclick=()=>{if(sciFinOpen().open)go({n:"sci",p:"final"});};
  if($("#sciearly"))$("#sciearly").onclick=()=>sciGate("讓千賦今天再開下一關（第 "+(t.i+1)+" 關）。",()=>{SC().early[SCI_ORDER[t.i]]=true;save();go({n:"sci"});});
  if($("#sciearlyf"))$("#sciearlyf").onclick=()=>sciGate("今天就開放 Science 大挑戰。",()=>{SC().early.final=true;save();go({n:"sci"});});
  if($("#sciwarm"))$("#sciwarm").onclick=()=>go({n:"sci",p:"warm"});
  if($("#scimiss"))$("#scimiss").onclick=()=>go({n:"miss",mt:"s"});
  $("#scihist").onclick=()=>go({n:"sci",p:"hist"});
  $("#scibadge").onclick=()=>go({n:"badge"});
  $("#scisnd").onclick=()=>{try{localStorage.setItem("sci_snd",sciSnd()?"0":"1");}catch(e){}go({n:"sci"});};
}

/* ---------- 關卡頁 ---------- */
function sciUnitView(u){
  const i=SCI_ORDER.indexOf(u.id),o=sciOpen(i),p=SUp(u.id);
  setTop("第 "+(i+1)+" 關 · "+u.en,true);
  if(!o.open){app.innerHTML='<div class="empty" style="margin-top:30px">🔒 '+o.why+"</div>";return;}
  if(!p.opened){p.opened=true;save();}
  const hist=SC().hist.filter(h=>h.u===u.id);
  app.innerHTML='<div class="sci-uhead"><div class="vpic"><span class="a-bounce">'+u.icon+"</span></div><h2 style=\"margin:4px 0\">"+u.en+'</h2><p class="muted" style="margin:0">'+u.zh+" · 課本 "+u.pg+"</p></div>"+
    sciTimeHtml()+
    '<div class="sci-steps">'+SCI_STEPS.map((s,k)=>{
      const dn=sciStepDone(u,s.k),op=sciStepOpen(u,k);
      return '<button class="sstep'+(dn?" done":"")+(op&&!dn?" now":"")+'" data-st="'+s.k+'"'+(op?"":" disabled")+'><span class="ic">'+s.ic+'</span><span class="tx"><b>'+(k+1)+". "+s.nm+"</b><i>"+s.sub+" · 約 "+s.min+" 分</i></span><span class=\"stt\">"+(dn?"✓":op?"▶":"🔒")+"</span></button>";
    }).join("")+"</div>"+
    (p.best?'<p class="muted" style="text-align:center;margin-top:10px">小測驗最高分：<b style="color:var(--gold)">'+p.best+" 分</b>"+(p.passed?"（已過關）":"（90 分過關）")+"</p>":"")+
    '<h3 style="margin-top:18px">本關單字（點字聽發音、看意思）</h3><div class="sci-wchips">'+u.words.map(w=>'<span class="tk" data-w="'+sciE(w.w)+'">'+w.pic+" "+sciE(w.w)+"</span>").join("")+"</div>"+
    (hist.length?'<h3 style="margin-top:18px">本關成績</h3>'+hist.slice(-5).reverse().map(sciHistRow).join(""):"");
  app.querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>go({n:"sci",u:u.id,p:b.dataset.st}));
}

/* ---------- 動畫（逐步圖解） ---------- */
let SA=null;
function sciAnimView(u,si){
  const sc=u.scenes[si],p=SUp(u.id);
  setTop(u.icon+" "+u.en+" · 動畫",true);
  V.run=true;
  SA={u:u,si:si,sc:sc,i:-1,auto:false,self:null,tok:0,all:false,seen:{}};
  const tabs=u.scenes.length>1?'<div class="tabs2">'+u.scenes.map((s,k)=>'<button data-sc="'+k+'" aria-pressed="'+(k===si)+'">'+(k+1)+". "+s.ti+(p.an["s"+k]?" ✓":"")+"</button>").join("")+"</div>":"";
  app.innerHTML=tabs+'<div class="sciscn" id="scn">'+sc.svg+"</div>"+
    '<div id="scpanel"></div>'+
    '<div class="sc-ctl"><button class="btn" id="scprev">⏮ 上一步</button><button class="btn gold" id="scplay">▶ 播放</button><button class="btn" id="scnext">下一步 ⏭</button></div>'+
    '<div class="sc-ctl2"><button class="btn" id="scall">👀 全部顯示</button><button class="btn" id="scre">🔁 重來</button><button class="btn" id="scself">🙈 自己背</button><button class="btn" id="scskip">⏩ 略過動畫</button></div>'+
    (sc.chant?'<div class="sc-chant" id="scchant">🎵 '+sc.chant.map((c,k)=>'<b data-k="'+k+'">'+c[0]+"</b>").join(" ")+"</div>":"")+
    (sc.widget==="gh"?sciGhWidget():"")+
    '<h3 style="margin-top:16px">📒 背誦卡（動畫到哪，背到哪）</h3><div class="sc-cards" id="sccards"></div>'+
    '<button class="btn gold big" id="scdone" style="margin-top:16px"></button>';
  app.querySelectorAll("[data-sc]").forEach(b=>b.onclick=()=>{sciHush();go({n:"sci",u:u.id,p:"anim",si:Number(b.dataset.sc)});});
  const svg=$("#scn svg");
  svg.querySelectorAll("[data-p]").forEach(el=>el.addEventListener("click",ev=>{ev.stopPropagation();sciPartClick(el.getAttribute("data-p"));}));
  $("#scprev").onclick=()=>{sciStop();if(SA.self)return;sciGo(Math.max(0,SA.i-1),true);};
  $("#scnext").onclick=()=>{sciStop();if(SA.self)return;
    if(SA.i>=sc.steps.length-1&&!SA.all&&SUp(u.id).an["s"+si]){$("#scdone").click();return;}
    if(SA.all){sciGo(0,true);return;}
    sciGo(Math.min(sc.steps.length-1,SA.i+1),true);};
  $("#scplay").onclick=()=>{if(SA.self)return;if(SA.auto){sciStop();return;}SA.auto=true;$("#scplay").textContent="⏸ 暫停";
    sciGo(SA.i>=sc.steps.length-1||SA.all?0:SA.i+1,true);};
  $("#scall").onclick=()=>{sciStop();SA.self=null;sciShowAll();};
  $("#scre").onclick=()=>{sciStop();SA.self=null;sciGo(0,true);};
  $("#scself").onclick=()=>{sciStop();sciSelfStart();};
  $("#scskip").onclick=()=>{sciStop();SA.self=null;sciShowAll();toast(SUp(u.id).an["s"+si]?"已全部顯示，可以直接看背誦卡":"已全部顯示。要每一步都看過一次，才算完成喔");};
  $("#scdone").onclick=()=>{sciStop();
    if(si<u.scenes.length-1)go({n:"sci",u:u.id,p:"anim",si:si+1});
    else go({n:"sci",u:u.id,p:sciCardsDone(u)?"unit":"cards"});};
  sciDoneBtn();
  sciGo(0,true);
  if(sc.widget==="gh")sciGhBind();
}
function sciStop(){SA.tok++;SA.auto=false;sciHush();const b=$("#scplay");if(b)b.textContent="▶ 播放";}
function sciSet(str){return new Set((str||"").split(/\s+/).filter(Boolean));}
function sciApply(i,all){
  const sc=SA.sc,svg=$("#scn svg");if(!svg)return;
  const shown=new Set(),mv=new Set();
  const upto=all?sc.steps.length-1:i;
  for(let k=0;k<=upto;k++){const s=sc.steps[k];sciSet(s.show).forEach(x=>shown.add(x));sciSet(s.hide).forEach(x=>shown.delete(x));sciSet(s.mv).forEach(x=>mv.add(x));}
  const st=sc.steps[i]||{},focus=all?new Set():sciSet(st.f),play=all?new Set():sciSet(st.play);
  svg.querySelectorAll("[data-p]").forEach(el=>{
    const p=el.getAttribute("data-p");
    let lit=!focus.size||focus.has(p);
    if(!lit){let a=el.parentElement;while(a&&a!==svg){if(a.getAttribute&&focus.has(a.getAttribute("data-p"))){lit=true;break;}a=a.parentElement;}}
    el.classList.toggle("on",!!focus.size&&focus.has(p));
    el.classList.toggle("dim",!lit);
    if(el.classList.contains("hid"))el.classList.toggle("shown",shown.has(p));
    el.classList.toggle("mv",mv.has(p));
    el.classList.remove("play");
  });
  if(play.size){void svg.getBoundingClientRect();svg.querySelectorAll("[data-p]").forEach(el=>{if(play.has(el.getAttribute("data-p")))el.classList.add("play");});}
  if(st.fx&&!all&&SCI_FX[st.fx])SCI_FX[st.fx](svg,SA.tok);else sciFxRest(svg);
}
function sciGo(i,speak){
  const sc=SA.sc;SA.i=i;SA.all=false;SA.tok++;const tok=SA.tok;
  sciApply(i,false);
  const st=sc.steps[i];
  $("#scpanel").innerHTML='<div class="sc-cap"><div class="stp">步驟 '+(i+1)+" / "+sc.steps.length+"</div>"+
    '<p class="en">'+tokenize(st.en)+' <button class="spk" id="scspk" aria-label="再聽一次">🔊</button></p><p class="zh">'+st.zh+"</p></div>";
  $("#scspk").onclick=e=>{e.stopPropagation();sciSay(st.en);};
  sciCards(i,false);sciChant(i,false);
  SA.seen[i]=1;
  if(Object.keys(SA.seen).length>=sc.steps.length)sciSceneDone();
  sciNextBtn();
  if(speak){
    sciSay(st.en,()=>{if(SA&&SA.tok===tok&&SA.auto){if(i<sc.steps.length-1)sciGo(i+1,true);else sciStop();}});
  }
}
function sciShowAll(){
  const sc=SA.sc;SA.all=true;SA.i=sc.steps.length-1;SA.tok++;
  sciApply(SA.i,true);
  $("#scpanel").innerHTML='<div class="sc-cap"><div class="stp">全部顯示</div><p class="zh">點圖上的任何東西，會跳到那一步再看一次。下面的背誦卡就是整份重點。</p></div>';
  sciCards(sc.steps.length-1,true);sciChant(sc.steps.length-1,true);sciDoneBtn();sciNextBtn();
  const svg=$("#scn svg");if(svg)sciFxRest(svg);
}
function sciNextBtn(){
  const b=$("#scnext");if(!b||!SA)return;
  const last=SA.i>=SA.sc.steps.length-1&&!SA.all&&SUp(SA.u.id).an["s"+SA.si];
  b.textContent=SA.all?"從頭看 ⏮":last?"完成 ✓":"下一步 ⏭";
  b.classList.toggle("gold",!!last);
}
function sciSceneDone(){const p=SUp(SA.u.id);if(!p.an["s"+SA.si]){p.an["s"+SA.si]=true;save();sciBeep(true);}sciDoneBtn();}
function sciDoneBtn(){
  const b=$("#scdone");if(!b)return;const u=SA.u,si=SA.si,dn=SUp(u.id).an["s"+si];
  b.disabled=!dn;
  b.textContent=!dn?"每一步都看過就完成（看過 "+Object.keys(SA.seen||{}).length+" / "+SA.sc.steps.length+"）":si<u.scenes.length-1?"下一段動畫：「"+u.scenes[si+1].ti+"」 →":"動畫完成！去看單字卡 →";
}
function sciCards(i,all){
  const sc=SA.sc,box=$("#sccards");if(!box)return;
  box.innerHTML=sc.steps.slice(0,i+1).map((s,k)=>'<div class="sc-card'+(k===i&&!all?" now":"")+'" data-k="'+k+'"><span class="n">'+(k+1)+'</span><div><b>'+s.t+"</b><span>"+s.k+"</span></div></div>").join("");
  box.querySelectorAll("[data-k]").forEach(c=>c.onclick=()=>{sciStop();SA.self=null;sciGo(Number(c.dataset.k),true);});
}
function sciChant(i,all){const c=$("#scchant");if(!c)return;c.querySelectorAll("b").forEach(b=>{const k=Number(b.dataset.k);b.classList.toggle("on",all||SA.sc.chant[k][1]<=i);});}
function sciPartClick(p){
  const sc=SA.sc,nm=(sc.nm&&sc.nm[p])||"";
  if(SA.self){if(nm)toast(nm);return;}
  const k=sc.steps.findIndex(s=>sciSet(s.f).has(p));
  sciStop();
  if(k>=0){sciGo(k,true);if(nm)toast(nm);}
  else toast(nm||"這不在這一份要背的清單裡");
}
/* 自己背 */
function sciSelfStart(){
  const sc=SA.sc;SA.self={k:0,ok:0,rev:false};
  sciSelfStep();
  $("#sccards").innerHTML='<div class="empty">自己背的時候，背誦卡先藏起來 🙈</div>';
}
function sciSelfStep(){
  const sc=SA.sc,s=SA.self,st=sc.steps[s.k];
  if(s.k>=sc.steps.length){
    const p=SUp(SA.u.id);p.self["s"+SA.si]=Math.max(p.self["s"+SA.si]||0,s.ok);save();
    $("#scpanel").innerHTML='<div class="sc-cap" style="text-align:center"><div style="font-size:40px">'+(s.ok===sc.steps.length?"🏆":"💪")+'</div><b style="font-size:20px">自己背：答對 '+s.ok+" / "+sc.steps.length+"</b>"+
      '<p class="zh">'+(s.ok===sc.steps.length?"全部背起來了，太厲害！":"沒背起來的，再看一次動畫就會了。")+'</p><div class="row"><button class="btn" id="sfagain" style="color:var(--ink);border-color:#ccc">再背一次</button><button class="btn gold" id="sfback">回到動畫</button></div></div>';
    if(s.ok===sc.steps.length){sciConfetti();sciBeep(true);}
    $("#sfagain").onclick=()=>sciSelfStart();
    $("#sfback").onclick=()=>{SA.self=null;sciGo(0,false);};
    return;
  }
  sciApply(s.k,false);
  $("#scpanel").innerHTML='<div class="sc-cap"><div class="stp">🙈 自己背 '+(s.k+1)+" / "+sc.steps.length+'</div><p class="zh" style="font-weight:700">看圖上發亮的地方，先說出「名稱」和「一句重點」，再看答案。</p>'+
    '<div class="sf-ans" id="sfans">'+(s.rev?"<b>"+st.t+"</b><br>"+st.k:"？？？")+"</div>"+
    (s.rev?'<div class="row"><button class="btn" id="sfno" style="color:var(--ink);border-color:#ccc">✗ 還要再背</button><button class="btn gold" id="sfok">✓ 我答對了</button></div>':'<button class="btn gold" id="sfrev" style="margin-top:10px">👀 看答案</button>')+"</div>";
  if(s.rev){
    $("#sfok").onclick=()=>{s.ok++;s.k++;s.rev=false;sciBeep(true);sciSelfStep();};
    $("#sfno").onclick=()=>{s.k++;s.rev=false;sciSelfStep();};
  }else $("#sfrev").onclick=()=>{s.rev=true;sciSay(st.t.replace(/[^\x00-\x7F₂₃]+/g," "));sciSelfStep();};
}
/* 特效：光從太陽跑到地球 */
const SCI_FX={
  light:function(svg,tok){
    const dot=svg.querySelector(".ldot"),txt=svg.querySelector(".sct");if(!dot)return;
    const t0=Date.now(),dur=5000;
    (function f(){
      if(!SA||SA.tok!==tok||!document.body.contains(dot))return;
      const r=Math.min(1,(Date.now()-t0)/dur);
      dot.setAttribute("cx",String(92+200*r));
      if(txt){const s=Math.round(500*r);txt.textContent="⏱ "+String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");}
      if(r<1)requestAnimationFrame(f);
    })();
  }
};
function sciFxRest(svg){const dot=svg.querySelector(".ldot"),txt=svg.querySelector(".sct");if(dot)dot.setAttribute("cx","292");if(txt)txt.textContent="⏱ 08:20";}
/* 溫室氣體拉桿 */
function sciGhWidget(){
  return '<div class="sci-gh"><b>🎚️ 拉拉看：溫室氣體變多會怎樣？</b>'+
    '<svg viewBox="0 0 360 150" id="ghsvg"><rect width="360" height="150" fill="#101935"/>'+
    '<path d="M0,150 L0,128 Q180,84 360,128 L360,150 Z" fill="#2E86DE"/>'+
    '<path id="ghband" d="M0,104 Q180,52 360,104" stroke="#F39C12" stroke-width="8" fill="none" opacity=".8"/>'+
    '<g id="ghesc">'+[0,1,2].map(k=>'<line x1="'+(150+k*40)+'" y1="96" x2="'+(170+k*40)+'" y2="18" stroke="#E74C3C" stroke-width="4" marker-end="url(#ah-E74C3C)"/>').join("")+"</g>"+
    '<g id="ghtrap">'+[0,1,2].map(k=>'<line x1="'+(110+k*50)+'" y1="78" x2="'+(124+k*50)+'" y2="118" stroke="#FF8A65" stroke-width="4" marker-end="url(#ah-E74C3C)"/>').join("")+"</g>"+
    '<rect x="326" y="20" width="16" height="90" rx="8" fill="#fff"/><rect id="ghth" x="330" y="80" width="8" height="28" rx="4" fill="#E74C3C"/>'+
    '<text id="ghtx" x="14" y="26" class="lb w" font-size="15">剛剛好 Just right 🙂</text>'+svD()+"</svg>"+
    '<div style="display:flex;gap:8px;align-items:center;font-size:13px"><span>少 Less</span><input type="range" id="ghr" min="0" max="100" value="20" style="flex:1"><span>多 More</span></div></div>';
}
function sciGhBind(){
  const r=$("#ghr");if(!r)return;
  const upd=()=>{
    const v=Number(r.value);
    $("#ghband").setAttribute("stroke-width",String(6+v*.26));
    const esc=v<34?3:v<67?2:1,trap=v<25?0:v<50?1:v<75?2:3;
    $("#ghesc").querySelectorAll("line").forEach((l,k)=>l.style.opacity=k<esc?1:.08);
    $("#ghtrap").querySelectorAll("line").forEach((l,k)=>l.style.opacity=k<trap?1:.06);
    const h=24+v*.6;$("#ghth").setAttribute("y",String(108-h));$("#ghth").setAttribute("height",String(h));
    $("#ghtx").textContent=v<40?"剛剛好 Just right 🙂":v<70?"變熱了 Warmer 😓":"太熱了 Too hot! 🔥";
  };
  r.oninput=upd;r.onchange=upd;upd();
}

/* ---------- 單字卡 ---------- */
function sciCardsView(u){
  setTop(u.icon+" "+u.en+" · 單字卡",true);V.run=true;
  const p=SUp(u.id);let i=V.ci||0;let rev=false;
  draw();
  function draw(){
    const w=u.words[i];
    app.innerHTML='<div class="qhead"><span>單字卡 '+(i+1)+" / "+u.words.length+'</span><b>看過 '+u.words.filter(x=>p.cards[x.k]).length+" / "+u.words.length+"</b></div>"+
      '<div class="sci-dots c">'+u.words.map((x,k)=>'<i class="'+(p.cards[x.k]?"on":"")+(k===i?" cur":"")+'"></i>').join("")+"</div>"+
      '<div class="fc sci-fc"><div class="vpic" id="cpic"><span class="'+w.a+'">'+w.pic+"</span></div>"+
      '<div class="word">'+sciE(w.w)+'</div><div class="metarow"><button class="spk" id="cspk">🔊 發音</button><span class="pos">'+w.pos+"</span></div>"+
      (rev?'<div class="zh" style="margin-top:12px">'+w.zh+'</div><div class="blk"><div class="lab">意思 Meaning</div><div class="en">'+tokenize(w.def)+"</div></div>"+
        '<div class="blk"><div class="lab">課本句子 <button class="spk" id="cexs">🔊</button></div><div class="en">'+tokenize(w.ex,[w.w])+"</div></div>"
        :'<p class="muted" style="color:var(--soft);margin-top:14px">先看圖、聽發音，猜猜看是什麼意思？</p><button class="btn gold" id="crev" style="margin-top:6px">👀 看意思</button>')+
      "</div>"+
      '<div class="row"><button class="btn slim" id="cprev"'+(i===0?" disabled":"")+'>◀</button><button class="btn'+(!rev&&!p.cards[w.k]?"":" gold")+'" id="cnext">'+(!rev&&!p.cards[w.k]?"先看意思 👀":i<u.words.length-1?"下一張 ▶":"完成單字卡 ✓")+"</button></div>";
    $("#cspk").onclick=()=>sciSay(w.w);
    $("#cpic").onclick=()=>sciSay(w.w);
    if($("#crev"))$("#crev").onclick=()=>{rev=true;if(!p.cards[w.k]){p.cards[w.k]=true;save();}draw();sciSay(w.w);};
    if(rev)sciReveal($("#cnext"));
    if($("#cexs"))$("#cexs").onclick=()=>sciSay(w.ex);
    $("#cprev").onclick=()=>{i=Math.max(0,i-1);rev=!!p.cards[u.words[i].k];draw();};
    $("#cnext").onclick=()=>{
      if(!rev&&!p.cards[w.k]){rev=true;p.cards[w.k]=true;save();draw();sciSay(w.w);return;}
      if(i<u.words.length-1){i++;rev=false;draw();sciSay(u.words[i].w);}
      else{if(sciCardsDone(u)){sciBeep(true);go({n:"sci",u:u.id,p:"unit"});}}
    };
  }
  setTimeout(()=>sciSay(u.words[i].w),300);
}

/* 讓按鈕露出來（不被底部選單蓋住） */
function sciReveal(el){
  if(!el)return;
  setTimeout(()=>{try{const r=el.getBoundingClientRect(),need=r.bottom-(window.innerHeight-96);if(need>0)window.scrollBy({top:need+8,behavior:"smooth"});}catch(e){}},60);
}
/* ---------- 出題 ---------- */
function sciOptsWords(u,w){
  const ex=w.x||[];
  let pool=u.words.filter(x=>x.k!==w.k&&!ex.includes(x.k));
  if(pool.length<3)pool=pool.concat(SCI_UNITS.flatMap(x=>x.words).filter(x=>x.k!==w.k&&!ex.includes(x.k)));
  return [w].concat(shuffle(pool).slice(0,3));
}
function sciHint(word,n){return word.split("").map((c,k)=>/[a-zA-Z]/.test(c)?(k<n?c:"_"):c===" "?"  ":c).join(" ");}
function sciNorm(s){return String(s).toLowerCase().replace(/[^a-z]/g,"");}
function sciQHtml(q){
  if(q.kind==="word"){
    const u=SU(q.u),w=sciW(q.u,q.wk),pic='<div class="vpic sm"><span class="'+w.a+'">'+w.pic+"</span></div>";
    if(q.t==="w-e2z")return pic+'<p class="qtext big">'+sciE(w.w)+' <button class="spk" data-say="'+sciE(w.w)+'">🔊</button></p><p class="muted" style="text-align:center">是什麼意思？</p>';
    if(q.t==="w-z2e")return pic+'<p class="qtext big">「'+w.zh+'」</p><p class="muted" style="text-align:center">英文是哪一個？</p>';
    if(q.t==="w-def")return '<p class="muted" style="text-align:center">哪一個字的意思是：</p><p class="qtext">'+tokenize(w.def)+"</p>";
    if(q.t==="w-cloze"){const re=new RegExp("\\b"+w.w.replace(/[-\/\\^$*+?.()|[\]{}]/g,"\\$&")+"[a-z]*","i");return '<p class="muted" style="text-align:center">課本句子填空</p><p class="qtext">'+tokenize(w.ex.replace(re,"_____")).replace(/_____/,'<span class="gap">_____</span>')+"</p>";}
    if(q.t==="w-listen")return '<p class="muted" style="text-align:center">聽一聽，選出你聽到的字</p><div style="text-align:center"><button class="btn gold" style="width:auto;padding:14px 26px;font-size:20px" data-say="'+sciE(w.w)+'">🔊 再聽一次</button></div>';
    if(q.t==="w-spell")return pic+'<p class="qtext big">「'+w.zh+'」</p><p class="muted" style="text-align:center">'+sciE(w.def)+"</p>";
  }
  if(q.t==="robot")return '<div class="sci-robot"><div style="font-size:40px">🤖</div><div><b>小賦機器人說：</b><p class="en" style="margin:6px 0 0;font-size:18px">'+tokenize(q.p)+'</p></div></div>';
  if(q.t==="sort"||q.t==="order")return '<p class="qtext">'+q.p+"</p>";
  const en=/[A-Za-z]{3}/.test(q.p);
  return '<p class="qtext">'+(en?tokenize(q.p).replace(/___/g,'<span class="gap">____</span>'):sciE(q.p))+(en?' <button class="spk" data-say="'+sciE(q.p)+'">🔊</button>':"")+"</p>";
}
/* 一題：cb(firstTryCorrect)；mode=prac 可以再試一次 */
function sciAsk(box,q,mode,cb){
  const tries=mode==="prac"||mode==="warm"?2:1;
  let n=0,over=false;
  const u=SU(q.u),w=q.kind==="word"?sciW(q.u,q.wk):null;
  let ans,opts=null,showAns,sayAns;
  if(q.kind==="word"){
    const os=sciOptsWords(u,w);
    if(q.t==="w-e2z"){opts=shuffle(os.map(x=>x.zh));ans=w.zh;}
    else if(q.t!=="w-spell"){opts=shuffle(os.map(x=>x.w));ans=w.w;}
    else ans=w.w;
    showAns=w.w+"（"+w.zh+"）";sayAns=w.w;
  }else if(q.t==="pick"){opts=shuffle(q.o);ans=q.a||q.o[0];showAns=ans;sayAns=/[A-Za-z]/.test(ans)?q.p.replace("___",ans):"";}
  else if(q.t==="tf"){opts=["✅ True 對","❌ False 錯"];ans=q.a?opts[0]:opts[1];showAns=q.a?"True 對":"False 錯";sayAns="";}
  box.innerHTML=sciQHtml(q)+'<div id="qa"></div><div id="qv"></div>';
  box.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>sciSay(b.dataset.say));
  if(q.t==="w-listen")setTimeout(()=>sciSay(w.w),350);
  const qa=box.querySelector("#qa"),qv=box.querySelector("#qv");
  const why=q.kind==="word"?w.w+"（"+w.pos+"）＝"+w.zh+"。意思是 "+w.def+"。":q.why;
  function verdict(ok,final){
    over=final;
    sciBeep(ok);
    qv.innerHTML='<div class="verdict '+(ok?"ok":"no")+'"><strong>'+(ok?(n===1?"答對了！🎉":"這次對了 👍"):final?"正確答案："+sciE(showAns):"再想想 💪 還有一次機會")+"</strong>"+
      (ok||final?sciE(why):(q.kind==="word"&&q.t==="w-spell"?"提示："+sciHint(w.w,Math.max(1,Math.ceil(w.w.replace(/[^a-z]/gi,"").length/3))):"看清楚題目，再選一次。"))+
      ((ok||final)&&sayAns?' <button class="spk" id="qsay">🔊</button>':"")+"</div>"+
      (ok||final?'<button class="btn gold" id="qnext" style="margin-top:12px" disabled>下一題 ▶</button>':"");
    if($("#qsay"))$("#qsay").onclick=()=>sciSay(sayAns);
    if(ok||final){const b=$("#qnext");setTimeout(()=>{if(b)b.disabled=false;},700);b.onclick=()=>{sciHush();cb(firstOk);};}
    sciReveal(ok||final?$("#qnext"):qv);
  }
  let firstOk=null;
  function judge(ok){n++;if(firstOk===null)firstOk=ok;
    if(ok){verdict(true,true);return true;}
    if(n>=tries){verdict(false,true);return true;}
    verdict(false,false);return false;}
  if(opts){
    qa.innerHTML='<div class="opts">'+opts.map(o=>'<button class="opt" data-o="'+sciE(o)+'">'+sciE(o)+"</button>").join("")+"</div>";
    qa.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
      if(over||b.disabled)return;
      const ok=b.dataset.o===ans;
      b.classList.add(ok?"right":"wrong");b.disabled=true;
      if(judge(ok))qa.querySelectorAll(".opt").forEach(x=>{x.disabled=true;if(x.dataset.o===ans)x.classList.add("right");else if(!x.classList.contains("wrong"))x.classList.add("fade");});
    });
    return;
  }
  if(q.t==="w-spell"){
    const hintN=(mode==="prac"||mode==="warm"||mode==="drill")&&sciLen(w)>9?3:1;
    qa.innerHTML='<p class="muted" style="text-align:center;letter-spacing:1px;font-size:18px;color:#fff">'+sciHint(w.w,hintN)+'</p><div class="spellbox"><input id="spin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="拼出英文"><button class="btn gold slim" id="spgo">✓</button></div>';
    const inp=qa.querySelector("#spin");setTimeout(()=>{try{inp.focus();}catch(e){}},200);
    const go2=()=>{if(over)return;const v=sciNorm(inp.value);if(!v)return;
      const ok=v===sciNorm(w.w)||(w.alt||[]).some(a=>sciNorm(a)===v);
      const fin=judge(ok);if(fin){inp.disabled=true;qa.querySelector("#spgo").disabled=true;}else{inp.value="";inp.focus();}};
    qa.querySelector("#spgo").onclick=go2;inp.onkeydown=e=>{if(e.key==="Enter")go2();};
    return;
  }
  if(q.t==="robot"){
    showAns=q.ok?"機器人說得對":q.fix[0];sayAns=q.ok?q.p:q.fix[0];
    qa.innerHTML='<p class="muted" style="text-align:center">他說得對嗎？</p><div class="opts two"><button class="opt" data-r="1">⭕ 對</button><button class="opt" data-r="0">❌ 不對</button></div>';
    qa.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{
      if(over)return;const say=b.dataset.r==="1";
      if(q.ok){b.classList.add(say?"right":"wrong");if(!say)b.disabled=true;if(judge(say))qa.querySelectorAll(".opt").forEach(x=>x.disabled=true);return;}
      if(say){b.classList.add("wrong");b.disabled=true;if(judge(false))qa.querySelectorAll(".opt").forEach(x=>x.disabled=true);return;}
      const fx=shuffle(q.fix);
      qa.innerHTML='<p class="muted" style="text-align:center">沒錯，他說錯了！要怎麼改才對？</p><div class="opts">'+fx.map(o=>'<button class="opt" data-o="'+sciE(o)+'">'+sciE(o)+"</button>").join("")+"</div>";
      qa.querySelectorAll(".opt").forEach(x=>x.onclick=()=>{
        if(over||x.disabled)return;const ok=x.dataset.o===q.fix[0];x.classList.add(ok?"right":"wrong");x.disabled=true;
        if(judge(ok))qa.querySelectorAll(".opt").forEach(y=>{y.disabled=true;if(y.dataset.o===q.fix[0])y.classList.add("right");});
      });
    });
    return;
  }
  if(q.t==="order"){
    const pool=shuffle(q.items.map((t,k)=>({t:t,k:k}))),pick=[];
    showAns=q.items.join(" → ");sayAns="";
    const draw=()=>{
      qa.innerHTML='<div class="chips ans">'+(pick.length?pick.map((x,j)=>'<button class="chip" data-j="'+j+'">'+(j+1)+". "+sciE(x.t)+"</button>").join(""):'<span class="ph">依序點下面的卡片 👇</span>')+"</div>"+
        '<div class="chips">'+pool.map((x,j)=>'<button class="chip" data-i="'+j+'"'+(pick.includes(x)?" disabled":"")+">"+sciE(x.t)+"</button>").join("")+"</div>"+
        '<button class="btn gold" id="ordok" style="margin-top:10px"'+(pick.length===pool.length&&!over?"":" disabled")+">確定</button>";
      qa.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{if(over)return;const x=pool[Number(b.dataset.i)];if(!pick.includes(x)){pick.push(x);draw();}});
      qa.querySelectorAll("[data-j]").forEach(b=>b.onclick=()=>{if(over)return;pick.splice(Number(b.dataset.j),1);draw();});
      const ok=$("#ordok");if(ok)ok.onclick=()=>{const good=pick.every((x,j)=>x.k===j);if(judge(good)){over=true;qa.querySelectorAll("button").forEach(b=>b.disabled=true);}else{pick.length=0;draw();}};
    };
    draw();return;
  }
  if(q.t==="sort"){
    const items=shuffle(q.items.map(x=>({t:x[0],b:x[1]}))),sel={};
    showAns=q.items.map(x=>x[0]+" → "+q.bins[x[1]]).join("；");sayAns="";
    const draw=()=>{
      qa.innerHTML='<div class="sci-sort">'+items.map((x,j)=>'<div class="srow"><div class="it">'+sciE(x.t)+'</div><div class="bins">'+q.bins.map((bn,k)=>'<button data-j="'+j+'" data-k="'+k+'" class="'+(sel[j]===k?"sel":"")+'">'+sciE(bn)+"</button>").join("")+"</div></div>").join("")+"</div>"+
        '<button class="btn gold" id="sortok" style="margin-top:10px"'+(Object.keys(sel).length===items.length?"":" disabled")+">確定</button>";
      qa.querySelectorAll("[data-j]").forEach(b=>b.onclick=()=>{if(over)return;sel[Number(b.dataset.j)]=Number(b.dataset.k);draw();});
      $("#sortok").onclick=()=>{
        const good=items.every((x,j)=>sel[j]===x.b);
        qa.querySelectorAll("[data-j]").forEach(b=>{const j=Number(b.dataset.j),k=Number(b.dataset.k);b.disabled=true;if(sel[j]===k)b.className=k===items[j].b?"right":"wrong";else if(k===items[j].b&&sel[j]!==k&&n+1>=tries)b.className="right";});
        $("#sortok").disabled=true;
        if(!judge(good)){setTimeout(()=>{if(!over){items.forEach((x,j)=>{if(sel[j]!==x.b)delete sel[j];});draw();}},1100);}
      };
    };
    draw();return;
  }
}

/* ---------- 題目清單 ---------- */
function sciCon(u){return u.qs.map(q=>sciCid(u,q));}
function sciLen(w){return w.w.replace(/[^a-z]/gi,"").length;}
function sciShortFirst(ws){return ws.filter(w=>sciLen(w)<=9).concat(ws.filter(w=>sciLen(w)>9));}
function sciSpecial(id){return /^(order|sort|robot)$/.test(SCI_Q[id].t);}
function sciPracList(u){
  const cs=sciCon(u),sp=shuffle(cs.filter(sciSpecial)),pl=shuffle(cs.filter(id=>!sciSpecial(id)));
  const ws=shuffle(u.words);
  const sw=sciShortFirst(ws.slice(4)).concat(ws.slice(0,4));
  const L=[sciWid(u,ws[0],"e2z"),sciWid(u,ws[1],"def")].concat(pl.slice(0,3),[sciWid(u,ws[2],SCI_TTS?"listen":"z2e"),sciWid(u,ws[3],"cloze")],sp.slice(0,2),[sciWid(u,sw[0],"spell"),sciWid(u,ws.length>5?ws[5]:sw[1],"spell")]);
  return L;
}
function sciQuizList(u){
  const p=SUp(u.id),cs=sciCon(u),last=new Set(p.lq||[]);
  const fresh=a=>shuffle(a.filter(id=>!last.has(id))).concat(shuffle(a.filter(id=>last.has(id))));
  const sp=fresh(cs.filter(sciSpecial)),pl=fresh(cs.filter(id=>!sciSpecial(id)));
  let con=sp.slice(0,1).concat(pl.slice(0,4));
  /* 上次錯的觀念題放回來（換掉沒錯過的） */
  const aw=sciActiveWrong().filter(id=>SCI_Q[id].u===u.id);
  aw.filter(id=>SCI_Q[id].kind==="concept"&&!con.includes(id)).slice(0,2).forEach((id,k)=>{con[con.length-1-k]=id;});
  const ws=shuffle(u.words);
  /* 錯過的單字換另一種題型再考 */
  const ww=aw.filter(id=>SCI_Q[id].kind==="word").map(id=>SCI_Q[id].wk).filter((k,j,a)=>a.indexOf(k)===j);
  const wl=ww.map(k=>u.words.find(w=>w.k===k)).filter(Boolean).concat(ws.filter(w=>!ww.includes(w.k)));
  const sp2=sciShortFirst(wl.slice(3)).concat(sciShortFirst(wl.slice(0,3)));
  const spl=sp2.filter(w=>sciLen(w)<=9);
  const s1=spl[0]||wl[3],s2=spl[1]||wl[4];
  const rest=wl.filter(w=>w!==s1&&w!==s2);
  const L=con.concat([sciWid(u,rest[0],"def"),sciWid(u,rest[1],Math.random()<.5?"e2z":"z2e"),sciWid(u,rest[2],"cloze"),sciWid(u,s1,sciLen(s1)<=9?"spell":"z2e"),sciWid(u,s2,sciLen(s2)<=9?"spell":"z2e")]);
  p.lq=con.slice();
  return shuffle(L.slice(0,5)).concat(shuffle(L.slice(5)));
}
function sciFinalList(){
  const spellU=shuffle(SCI_UNITS.map(u=>u.id)).slice(0,2);
  let L=[];
  SCI_UNITS.forEach(u=>{const cs=sciCon(u),sp=shuffle(cs.filter(sciSpecial)),pl=shuffle(cs.filter(id=>!sciSpecial(id)));
    if(spellU.includes(u.id)){const w=shuffle(u.words.filter(x=>sciLen(x)<=9))[0]||u.words[0];L.push(pl[0],sciWid(u,w,sciLen(w)<=9?"spell":"z2e"));}
    else L.push(sp[0]||pl[1],pl[0]);});
  return shuffle(L);
}

/* ---------- 跑一輪題目 ---------- */
function sciRun(cfg){
  const st={q:cfg.list.slice(),i:0,first:{},wrongIds:[],t0:Date.now(),req:{}};
  const total=cfg.list.length;
  SCI_RUNNING=true;V.run=true;
  if(cfg.scored)TEST_LOCK=true;
  next();
  function next(){
    if(st.i>=st.q.length){finish();return;}
    const id=st.q[st.i],q=SCI_Q[id];
    const doneN=Object.keys(st.first).length,remain=Math.max(0,st.q.length-st.i);
    app.innerHTML='<div class="qhead"><span>'+cfg.title+'</span><b>'+(st.first[id]===undefined?"第 "+(doneN+1)+" / "+total+" 題":"🔁 再一次")+"</b></div>"+
      '<div class="bar mint" style="margin:-2px 0 12px"><i style="width:'+Math.round(doneN/total*100)+'%"></i></div>'+
      '<div id="sciq" data-qid="'+id+'"></div><p class="muted" style="text-align:center;margin-top:10px;font-size:13px">還有 '+remain+" 題 · 約 "+Math.max(1,Math.round(remain*25/60))+" 分鐘</p>";
    sciAsk($("#sciq"),q,cfg.mode,ok=>{
      if(st.first[id]===undefined){
        st.first[id]=ok;
        if(ok)sciMarkRight(id);else{sciMarkWrong(id);st.wrongIds.push(id);}
        if(cfg.mode==="drill"&&ok){}
        save();
      }
      if(!ok&&cfg.mode==="prac"){st.req[id]=(st.req[id]||0)+1;if(st.req[id]<=2)st.q.push(id);}
      st.i++;next();
    });
  }
  function finish(){
    SCI_RUNNING=false;TEST_LOCK=false;V.run=false;
    const right=Object.values(st.first).filter(Boolean).length,sec=Math.round((Date.now()-st.t0)/1000);
    cfg.onEnd({right:right,total:total,sec:sec,wrong:st.wrongIds});
  }
}
function sciStartPrac(u){
  setTop(u.icon+" "+u.en+" · 練習",true);
  sciRun({title:"✏️ 練習",mode:"prac",list:sciPracList(u),onEnd:r=>{
    const p=SUp(u.id);p.pr=true;save();
    sciBeep(true);if(r.right===r.total)sciConfetti();
    app.innerHTML='<div class="paper result" style="margin-top:20px"><div class="badgebig">✏️</div><div style="font-size:21px;font-weight:800">練習完成！</div>'+
      '<p style="font-size:16px;margin:8px 0;color:var(--soft)">第一次就答對 <b style="color:var(--ink)">'+r.right+" / "+r.total+"</b> 題</p>"+
      (r.wrong.length?'<p style="font-size:14px;color:var(--soft)">答錯的已經放進錯題本，之後會再練。</p>':"")+"</div>"+
      '<button class="btn gold big" id="tq">下一步：小測驗 📝</button><button class="linkbtn" id="tb">回到關卡</button>';
    $("#tq").onclick=()=>go({n:"sci",u:u.id,p:"quiz"});$("#tb").onclick=()=>go({n:"sci",u:u.id,p:"unit"});
  }});
}
function sciResultHtml(title,score,r,extra){
  return '<div class="paper result" style="margin-top:20px"><div class="badgebig">'+(score>=100?"🏆":score>=90?"🏅":"💪")+'</div><div style="font-size:15px;color:var(--soft);font-weight:700">'+title+"</div>"+
    '<div class="score">'+score+'<span> 分</span></div><p style="font-size:14px;color:var(--soft);margin:6px 0 0">'+sciDk()+" · 用時 "+Math.floor(r.sec/60)+" 分 "+(r.sec%60)+" 秒 · 答對 "+r.right+" / "+r.total+"</p>"+extra+"</div>"+
    (r.wrong.length?'<h3 style="margin-top:18px">答錯的題目（已放進錯題本）</h3>'+r.wrong.map(id=>{const q=SCI_Q[id];let a="";
      if(q.kind==="word"){const w=sciW(q.u,q.wk);a=w.w+"（"+w.zh+"）";}else if(q.t==="pick")a=q.a||q.o[0];else if(q.t==="tf")a=q.a?"True 對":"False 錯";else if(q.t==="robot")a=q.ok?"機器人說得對":q.fix[0];else if(q.t==="order")a=q.items.join(" → ");else if(q.t==="sort")a=q.items.map(x=>x[0]+"→"+q.bins[x[1]]).join("、");
      return '<div class="item"><div class="top"><b style="font-size:15px">'+sciE(sciQLabel(id))+'</b></div><p>✅ '+sciE(a)+"<br>"+sciE(q.kind==="word"?sciW(q.u,q.wk).def:q.why)+"</p></div>";}).join(""):"");
}
function sciStartQuiz(u){
  const p=SUp(u.id);
  if(!p.pr){go({n:"sci",u:u.id,p:"unit"});toast("先完成練習，才能考小測驗");return;}
  setTop(u.icon+" "+u.en+" · 小測驗",true);
  const list=sciQuizList(u);save();
  sciRun({title:"📝 小測驗",mode:"quiz",scored:true,list:list,onEnd:r=>{
    const score=Math.round(r.right/r.total*100),wasPassed=p.passed;
    SC().hist.push({d:Date.now(),u:u.id,k:"quiz",score:score,n:r.total,sec:r.sec,wrong:r.wrong});
    p.best=Math.max(p.best||0,score);
    if(score>=90&&!p.passed){p.passed=true;p.passTs=Date.now();}
    save();
    if(score>=90){sciConfetti();sciBeep(true);}
    const nxt=SCI_ORDER.indexOf(u.id)+1;
    const extra=score>=90?(!wasPassed?'<p style="font-size:17px;font-weight:800;margin-top:12px;color:#17804F">🎉 第 '+nxt+" 關過關！獲得 "+u.icon+" 探險徽章</p>"+
        (nxt<SCI_UNITS.length?'<p style="font-size:14px;color:var(--soft)">今天的任務完成了！明天解鎖：'+SCI_UNITS[nxt].icon+" "+SCI_UNITS[nxt].en+"</p>":'<p style="font-size:14px;color:var(--soft)">全部關卡都通過了！明天挑戰 Science 大挑戰 🏆</p>')
        :score>=100?'<p style="font-size:16px;font-weight:800;margin-top:12px;color:#8A5A00">⭐ 滿分！</p>':'<p style="font-size:14px;color:var(--soft);margin-top:10px">再考一次會換題目，挑戰 100 分！</p>')
      :'<p style="font-size:15px;margin-top:12px;color:var(--coral);font-weight:700">90 分過關，差一點點！先看下面答錯的題目，再考一次（題目會換）。</p>';
    app.innerHTML=sciResultHtml(u.icon+" "+u.en+" 小測驗",score,r,extra)+
      '<div class="row"><button class="btn" id="rq">🔁 再考一次</button><button class="btn gold" id="rb">'+(score>=90?"完成 ✓":"回到關卡")+"</button></div>";
    $("#rq").onclick=()=>go({n:"sci",u:u.id,p:"quiz"});
    $("#rb").onclick=()=>go(score>=90?{n:"sci"}:{n:"sci",u:u.id,p:"unit"});
  }});
}
function sciStartFinal(){
  const f=sciFinOpen();if(!f.open){go({n:"sci"});return;}
  setTop("🏆 Science 大挑戰",true);
  const fin=SC().fin;if(!fin.opened){fin.opened=true;save();}
  sciRun({title:"🏆 大挑戰",mode:"final",scored:true,list:sciFinalList(),onEnd:r=>{
    const score=Math.round(r.right/r.total*100);
    SC().hist.push({d:Date.now(),u:"final",k:"final",score:score,n:r.total,sec:r.sec,wrong:r.wrong});
    fin.best=Math.max(fin.best||0,score);
    const first=score>=90&&!fin.passed;if(score>=90){fin.passed=true;fin.passTs=fin.passTs||Date.now();}
    save();if(score>=90){sciConfetti();sciBeep(true);}
    app.innerHTML=sciResultHtml("Science 大挑戰",score,r,score>=90?'<p style="font-size:17px;font-weight:800;margin-top:12px;color:#17804F">'+(first?"🏆 Science 破關！":"🏅 又過關了！")+"</p>":'<p style="font-size:15px;margin-top:12px;color:var(--coral);font-weight:700">90 分破關，再挑戰一次（題目會換）。</p>')+
      '<div class="row"><button class="btn" id="rq">🔁 再挑戰</button><button class="btn gold" id="rb">回到自然</button></div>';
    $("#rq").onclick=()=>go({n:"sci",p:"final"});$("#rb").onclick=()=>go({n:"sci"});
  }});
}
function sciStartWarm(){
  setTop("☀️ 暖身",true);
  const aw=shuffle(sciActiveWrong());
  const passed=SCI_UNITS.filter(u=>SUp(u.id).passed);
  let L=aw.slice(0,4);
  const pool=shuffle(passed.flatMap(u=>sciCon(u).concat(u.words.map(w=>sciWid(u,w,"def")))));
  pool.forEach(id=>{if(L.length<4&&!L.includes(id))L.push(id);});
  if(!L.length){go({n:"sci"});return;}
  sciRun({title:"☀️ 暖身",mode:"warm",list:L,onEnd:r=>{
    sciDay().warm=true;save();
    app.innerHTML='<div class="paper result" style="margin-top:20px"><div class="badgebig">☀️</div><div style="font-size:21px;font-weight:800">暖身完成！</div><p style="color:var(--soft)">第一次就答對 '+r.right+" / "+r.total+"</p></div>"+
      '<button class="btn gold big" id="wb">回到自然</button>';
    $("#wb").onclick=()=>go({n:"sci"});
  }});
}
function sciStartDrill(){
  setTop("🔁 自然錯題訂正",true);
  const L=shuffle(sciActiveWrong()).slice(0,12);
  if(!L.length){go({n:"miss",mt:"s"});return;}
  sciRun({title:"🔁 錯題訂正",mode:"drill",list:L,onEnd:r=>{
    const left=sciActiveWrong().length;
    app.innerHTML='<div class="paper result" style="margin-top:20px"><div class="badgebig">🔁</div><div style="font-size:21px;font-weight:800">這一輪練完了</div>'+
      '<p style="color:var(--soft)">答對 '+r.right+" / "+r.total+"。連續答對 2 次的題目會訂正完成。</p><p style=\"color:var(--soft)\">還有 "+left+" 題要訂正</p></div>"+
      '<button class="btn gold big" id="db">回到錯題本</button>';
    $("#db").onclick=()=>go({n:"miss",mt:"s"});
  }});
}

/* ---------- 休息、成績 ---------- */
function sciRestView(){
  setTop("休息一下",true);
  const d=sciDay();
  app.innerHTML='<div class="paper result" style="margin-top:24px"><div class="badgebig">🌙</div><div style="font-size:21px;font-weight:800">今天的自然學了 '+sciMin()+" 分鐘，很棒！</div>"+
    '<p style="font-size:15px;line-height:1.7;color:var(--soft);margin-top:8px">大腦要休息，才記得住今天學的東西。<br>明天再來，會解鎖新的關卡！</p></div>'+
    '<button class="btn gold big" id="rh">回首頁</button>'+
    '<button class="linkbtn" id="rmore">家長：讓他再學 10 分鐘</button>';
  $("#rh").onclick=()=>go({n:"home"});
  $("#rmore").onclick=()=>sciGate("今天的自然已經學 "+sciMin()+" 分鐘。確定讓千賦再學 10 分鐘嗎？",()=>{d.more=(d.more||0)+10;save();go({n:"sci"});});
}
function sciHistRow(x){
  const d=new Date(x.d),u=x.u==="final"?null:SU(x.u);
  return '<div class="item"><div class="top"><b>'+x.score+' 分</b><i>'+(u?u.icon+" "+u.en+" 小測驗":"🏆 Science 大挑戰")+'</i><em style="font-size:13px;color:var(--soft)">'+(d.getMonth()+1)+"/"+d.getDate()+" "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")+"</em></div>"+
    "<p>用時 "+Math.floor((x.sec||0)/60)+" 分 "+((x.sec||0)%60)+" 秒 ｜ "+(x.wrong&&x.wrong.length?"錯 "+x.wrong.length+" 題："+x.wrong.map(id=>sciE(sciQLabel(id).slice(0,40))).join("、"):"全對 🎉")+"</p></div>";
}
function sciHistView(){
  setTop("自然成績紀錄",true);
  const h=SC().hist,days=Object.keys(SC().day).sort().slice(-7);
  app.innerHTML="<h2>📊 自然成績紀錄</h2>"+
    '<div class="paper" style="margin-top:8px"><b>最近 7 天自然學習時間</b>'+(days.length?days.map(k=>{const m=Math.floor((SC().day[k].sec||0)/60);return '<div style="display:flex;gap:8px;align-items:center;margin-top:6px;font-size:14px"><span style="width:84px">'+k.slice(5)+'</span><div class="bar" style="flex:1;background:#eee"><i style="width:'+Math.min(100,m/30*100)+'%;background:var(--mint)"></i></div><span style="width:52px;text-align:right">'+m+" 分</span></div>";}).join(""):'<p class="muted" style="color:var(--soft)">還沒有紀錄</p>')+"</div>"+
    '<h3 style="margin-top:18px">每一次測驗</h3>'+(h.length?h.slice().reverse().map(sciHistRow).join(""):'<div class="empty">還沒有考過<br>每關做完練習就可以考小測驗</div>');
}

/* ---------- 錯題本（自然分頁） ---------- */
function sciMissHtml(){
  const W=SC().wrong,act=sciActiveWrong(),fixed=Object.keys(W).filter(id=>SCI_Q[id]&&!act.includes(id));
  return '<p class="muted">練習、小測驗、大挑戰答錯的題目都在這裡，連續答對 2 次才算訂正完成（一次最多練 12 題）。</p>'+
    (act.length?'<div class="row"><button class="btn gold" id="sdgo">開始訂正（'+act.length+" 題）</button></div>":'<div class="empty" style="margin-top:16px">目前沒有自然錯題 👏<br>答錯的題目會自動收進這裡</div>')+
    SCI_UNITS.map(u=>{const a=act.filter(id=>SCI_Q[id].u===u.id);if(!a.length)return "";
      return '<h3 style="margin-top:16px">'+u.icon+" "+u.en+"（"+a.length+"）</h3>"+a.map(id=>{const w=W[id];return '<div class="item"><div class="top"><b style="font-size:15px">'+sciE(sciQLabel(id))+"</b></div><p>錯過 "+w.n+" 次 ｜ 連續答對 "+(w.s||0)+" / 2</p></div>";}).join("");}).join("")+
    (fixed.length?'<p class="muted" style="margin-top:16px">✅ 已訂正完成 '+fixed.length+" 題</p>":"");
}
function sciMissBind(){if($("#sdgo"))$("#sdgo").onclick=()=>go({n:"sci",p:"drill"});}
function sciBadgeHtml(){
  const f=SC().fin;
  return '<h3 style="margin-top:22px">自然 Science 探險徽章</h3><div class="bgrid">'+SCI_UNITS.map(u=>{const p=SUp(u.id);
    return '<div class="bcell '+(p.passed?"got":"")+'"><div class="ic">'+u.icon+'</div><div class="nm">'+u.en+"<br>"+(p.passed?(p.best>=100?"⭐ 100 分":"已過關"):"未過關")+"</div></div>";}).join("")+
    '<div class="bcell '+(f.passed?"got":"")+'"><div class="ic">🏆</div><div class="nm">Science 大挑戰<br>'+(f.passed?"已破關":"未通過")+"</div></div></div>";
}
