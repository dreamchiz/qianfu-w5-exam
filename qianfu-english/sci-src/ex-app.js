/* ==================== 期末考單字範圍 Week 10–15 ＋ 錯題訂正提醒 ====================
   期末考：W10–15（6 課 60 個單字＋W12–15 課文生字）。地圖上範圍內的課標「📌 期末考」。
   期末模擬考：分三段（W10–11、W12–13、W14–15），每段 20 題，100 分才通過；三段都過後開放「期末總模考」30 題。
   上次錯的字先考；上次錯的字還沒訂正完（還在錯題本），這一段先鎖住。
   錯題訂正提醒：每次測驗完，只要還有沒訂正的錯題，就跳出「訂正清單」，照順序一項一項訂正。 */
const EXAM={name:"期末考",weeks:[10,11,12,13,14,15],
  parts:[{id:"ex0",name:"W10–11",weeks:[10,11]},{id:"ex1",name:"W12–13",weeks:[12,13]},{id:"ex2",name:"W14–15",weeks:[14,15]},
         {id:"ex3",name:"總模考 W10–15",weeks:[10,11,12,13,14,15],n:30,big:true}]};
function exInRange(w){return EXAM.weeks.indexOf(w)>-1;}
function exLessons(weeks){return (weeks||EXAM.weeks).map(w=>LESSONS.find(x=>x.week===w)).filter(Boolean);}
function exWords(weeks){let out=[];exLessons(weeks).forEach(l=>out=out.concat(l.words.map(x=>({...x,lid:l.id}))));return out;}
function exWordSet(){const s=new Set();exWords().forEach(d=>s.add(d.w.toLowerCase()));return s;}
let EX_LIVE=0;
function EXP(id){S.prog=S.prog||{};const p=S.prog[id]||(S.prog[id]={});p.best=p.best||0;p.tries=p.tries||0;if(!Array.isArray(p.last))p.last=[];
  if(p.cur&&p.cur.d!==EX_LIVE)exAbandon(id,p);return p;}
/* 模擬考中途離開（返回、換頁、重新整理）：記成「沒考完」，答錯的字要先訂正才能再考 */
function exAbandon(id,p){
  const c=p.cur;delete p.cur;
  if(!c||!c.n){save();return;}
  p.tries++;p.last=(c.wrong||[]).slice();
  S.vhist=S.vhist||[];
  S.vhist.push({d:c.d,lid:id,kind:exPartName(id)+"（沒考完，答了 "+c.n+" 題）",score:Math.round(c.k/c.total*100),n:c.total,wrong:p.last.slice(),sec:c.sec||0});
  save();
}
function exLeave(){if(EX_LIVE){EX_LIVE=0;EXAM.parts.forEach(pt=>EXP(pt.id));}}
function exPartName(id){const pt=EXAM.parts.find(x=>x.id===id);return pt?"期末模擬 "+pt.name:id;}
/* 上次錯、還在錯題本裡的字（沒訂正完） */
function exOpen(pt){return EXP(pt.id).last.filter(w=>S.miss&&S.miss[w.toLowerCase()]);}
function exPartsPassed(){return EXAM.parts.filter(x=>!x.big).every(x=>EXP(x.id).pass);}
function exPct(){const ls=exLessons();if(!ls.length)return 0;let s=0;ls.forEach(l=>{const p=lessonProg(l);s+=NWSRC[l.id]?(p.all*2+nwPct(l))/3:p.all;});
  return .7*s/ls.length+.3*EXAM.parts.filter(x=>EXP(x.id).pass).length/EXAM.parts.length;}
const EXAM_DAYS=[["12/29（二）","寫作 Writing",new Date(2026,11,29)],["1/6（三）","閱讀 Reading（含單字）、自然發音 Phonics",new Date(2027,0,6)],["1/7（四）","文法 Grammar",new Date(2027,0,7)]];
function exDaysTo(d){const t=new Date();t.setHours(0,0,0,0);return Math.round((d-t)/864e5);}
function exTile(id){
  const done=EXAM.parts.filter(x=>EXP(x.id).pass).length;
  return '<button class="tile extile" id="'+id+'"><div class="h"><b>📌 期末考 單字 Week 10–15</b><span>'+pct(exPct())+"%</span></div>"+
    '<div class="sub" style="margin-bottom:6px">'+(exDaysTo(EXAM_DAYS[1][2])>0?"1/6（三）考，還有 "+exDaysTo(EXAM_DAYS[1][2])+" 天 · ":"")+"6 課 60 個單字 · 模擬考過了 "+done+" / "+EXAM.parts.length+"</div>"+
    '<div class="bar"><i style="width:'+pct(exPct())+'%"></i></div></button>';
}
function renderExam(){
  if(V.part!==undefined)return exRun(EXAM.parts[V.part]);
  setTop("📌 期末考 · 單字 W10–15",true);
  const ls=exLessons();
  let h='<div class="paper exhead"><b>📌 這次期末考的單字範圍：Week 10–15</b>'+
    '<div class="sub2">'+[...new Set(ls.map(l=>l.title))].join("、")+"</div>"+
    '<div class="sub2">考法：<b>單字與英文解釋配對</b>、<b>句子填空（文意字彙）</b>；模擬考和段考 3 都用這兩種題型。</div>'+
    '<div class="exdays">'+EXAM_DAYS.map(x=>{const n=exDaysTo(x[2]);return '<div><b>'+x[0]+"</b> "+x[1]+(n>0?' <i>還有 '+n+" 天</i>":n===0?" <i>今天</i>":"")+"</div>";}).join("")+"</div>"+
    '<div class="sub2">每一課：單字卡 → 複習 → 測驗（W12–15 還有課文生字，在各課的「課文生字」練）。各課做完，再做下面的模擬考（考 60 個重點單字）。Week 16–17 不在這次範圍。</div></div>'+
    '<h3 style="margin-top:16px">① 每一課</h3><div class="exweeks">';
  ls.forEach(l=>{const p=lessonProg(l),nw=NWSRC[l.id]?nwPct(l):null;
    h+='<button class="tile" data-lid="'+l.id+'"><div class="h"><b>Week '+l.week+"</b><span>"+(p.done&&(nw===null||nw>=1)?"✓ 完成":pct(p.all)+"%")+"</span></div>"+
      '<div class="sub" style="margin-bottom:4px">'+l.title+" · 單字 "+pct(p.all)+"%"+(nw!==null?" · 生字 "+pct(nw)+"%":"")+"</div>"+
      '<div class="bar"><i style="width:'+pct(p.all)+'%"></i></div></button>';});
  h+='</div><h3 style="margin-top:18px">② 期末模擬考（每段 100 分才通過）</h3><div class="exweeks">';
  EXAM.parts.forEach((pt,i)=>{
    const p=EXP(pt.id),open=exOpen(pt),n=pt.n||exWords(pt.weeks).length,lock=pt.big&&!exPartsPassed();
    if(lock){h+='<div class="tile lock"><div class="h"><b>🏆 '+pt.name+'</b><span>🔒</span></div><div class="sub" style="margin-bottom:0">上面三段都 100 分後打開 · '+n+" 題</div></div>";return;}
    if(open.length){h+='<button class="tile exfix" data-fix="'+i+'"><div class="h"><b>'+(pt.big?"🏆 ":"📝 ")+pt.name+'</b><span>先訂正 '+open.length+" 題</span></div>"+
      '<div class="sub" style="margin-bottom:0">上次錯的：'+open.join("、")+" ｜ 點這裡先訂正，訂正完才能再考</div></button>";return;}
    h+='<button class="tile" data-part="'+i+'"><div class="h"><b>'+(pt.big?"🏆 ":"📝 ")+pt.name+"</b><span>"+(p.pass?"✓ 100 分":p.tries?"最高 "+p.best+" 分":n+" 題")+"</span></div>"+
      '<div class="sub" style="margin-bottom:0">'+n+" 題 · 約 "+tEst(n,"exam")+" 分鐘"+(p.last.length?" · 上次錯的 "+p.last.length+" 題先考":"")+(p.tries?" · 考了 "+p.tries+" 次":"")+"</div></button>";
  });
  h+="</div>";
  const fl=fixList();
  h+='<button class="tile" id="exfl" style="margin-top:14px;background:#FFE3DE"><div class="h"><b>🔁 錯題訂正清單</b><span>'+(fl.length?fl.reduce((a,x)=>a+x.n,0)+" 題":"✓ 全部訂正完")+"</span></div>"+
    '<div class="sub" style="margin-bottom:0">'+(fl.length?"照順序：期末考範圍的先訂正":"目前沒有要訂正的錯題 👏")+"</div></button>";
  const hist=(S.vhist||[]).filter(x=>/^ex\d$/.test(x.lid));
  h+=hist.length?'<h3 style="margin-top:18px">📊 模擬考成績（'+hist.length+" 次）</h3>"+hist.slice().reverse().slice(0,20).map(vHistRow).join(""):"";
  app.innerHTML=h;
  app.querySelectorAll("[data-lid]").forEach(t=>t.onclick=()=>go({n:"lesson",lid:t.dataset.lid,tab:"card",i:0}));
  app.querySelectorAll("[data-part]").forEach(t=>t.onclick=()=>go({n:"exam",part:+t.dataset.part,run:true}));
  app.querySelectorAll("[data-fix]").forEach(t=>t.onclick=()=>{const pt=EXAM.parts[+t.dataset.fix];fixVocab(exOpen(pt),{n:"exam"});});
  $("#exfl").onclick=()=>fixPrompt(null,null,true);
}
/* 模擬考出題：上次錯的字先，再來錯題本裡的字，再來其他（總模考只取 n 題） */
function exQueue(pt){
  const p=EXP(pt.id),ws=exWords(pt.weeks),last=new Set(p.last.map(w=>w.toLowerCase()));
  const a=shuffle(ws.filter(d=>last.has(d.w.toLowerCase()))),
        b=shuffle(ws.filter(d=>!last.has(d.w.toLowerCase())&&S.miss[d.w.toLowerCase()])),
        c=shuffle(ws.filter(d=>!last.has(d.w.toLowerCase())&&!S.miss[d.w.toLowerCase()]));
  let q=a.concat(b,c);if(pt.n)q=q.slice(0,pt.n);
  /* 題型跟學校期末考一樣：看英文解釋選單字、句子填空（文意字彙），兩種輪流 */
  const k0=Math.random()<.5?0:1;
  return q.map((d,i)=>({d,type:EXAM_TYPES[(i+k0)%EXAM_TYPES.length]}));
}
function exRun(pt){
  setTop("📌 "+exPartName(pt.id),true);
  if(exOpen(pt).length||(pt.big&&!exPartsPassed())){go({n:"exam"});return;}
  const p=EXP(pt.id),qs=exQueue(pt),pool=exWords(pt.weeks);
  let i=0,score=0,combo=0,t0=0;const wrong=[];
  app.innerHTML='<div class="paper result" style="margin-top:16px"><div class="badgebig">'+(pt.big?"🏆":"📝")+"</div>"+
    '<div style="font-size:20px;font-weight:800">'+exPartName(pt.id)+"</div>"+
    '<p style="color:var(--soft);font-size:14px;margin:8px 0 0">共 '+qs.length+" 題，約 "+tEst(qs.length,"exam")+" 分鐘。<br><b>100 分才通過</b>"+(p.last.length?"；上次錯的 "+p.last.length+" 題會先考":"")+"。</p></div>"+
    '<div class="row"><button class="btn gold" id="exgo">開始考試</button></div>';
  $("#exgo").onclick=()=>{TEST_LOCK=true;t0=Date.now();EX_LIVE=t0;step();};
  const live=()=>{const q=EXP(pt.id);q.cur={d:t0,n:i,k:score,total:qs.length,wrong:wrong.slice(),sec:Math.round((Date.now()-t0)/1000)};save();};
  function step(){
    if(i>=qs.length)return done();
    const q=qs[i],d=q.d;
    app.innerHTML='<div class="qhead"><span>第 '+(i+1)+" / "+qs.length+' 題</span><span>答對 <b>'+score+"</b></span></div>"+
      '<div class="bar" style="margin-bottom:12px"><i style="width:'+(i/qs.length*100)+'%"></i></div><div id="qbox"></div>';
    window.scrollTo(0,0);
    renderQ(Object.assign(buildQ(d,q.type,pool),{nohint:1}),d,ok=>{
      if(ok){score++;combo++;}else{combo=0;wrong.push(d.w);addMiss(d);}
      i++;live();step();
    },combo>=3?'<div class="combo">🔥 連續答對 '+combo+" 題</div>":"");
  }
  function done(){
    TEST_LOCK=false;V.run=false;
    const pts=Math.round(score/qs.length*100),sec=Math.round((Date.now()-t0)/1000);
    const p=EXP(pt.id);delete p.cur;EX_LIVE=0;p.tries++;p.best=Math.max(p.best,pts);p.last=wrong.slice();if(pts===100&&!p.pass){p.pass=true;p.passD=Date.now();}
    save();
    app.innerHTML='<div class="paper result" style="margin-top:16px">'+(pts===100?'<div class="badgebig">🏆</div>':"")+
      '<div class="score">'+pts+'<span> 分</span></div><p style="color:var(--soft);font-size:14px;margin:4px 0 0">答對 '+score+" / "+qs.length+" 題"+(pts===100?" · 通過！":" · 100 分才通過")+"</p>"+
      (wrong.length?'<div style="text-align:left;border-top:1px solid var(--line);margin-top:14px;padding-top:12px"><h3 style="color:var(--soft)">要訂正的 '+wrong.length+" 個字</h3>"+
        wrong.map(w=>{const d=pool.find(x=>x.w===w)||{};return '<div style="font-size:15px;margin-bottom:6px"><b>'+w+'</b> <span style="color:var(--soft)">'+(d.zh||"")+"</span></div>";}).join("")+"</div>":"")+
      "</div>"+
      (wrong.length?'<div class="row"><button class="btn gold" id="exfx">🔁 馬上訂正這 '+wrong.length+" 個字</button></div>":"")+
      '<div class="row"><button class="btn" id="exbk">回期末考頁</button></div>';
    if($("#exfx"))$("#exfx").onclick=()=>fixVocab(wrong,{n:"exam"});
    $("#exbk").onclick=()=>go({n:"exam"});
    vRecord(exPartName(pt.id),pt.id,pts,qs.length,wrong,sec);
  }
}

/* ==================== 錯題訂正清單（照順序一項一項訂正） ==================== */
let FIX_PEND=false,FIX_CHAIN=false,FIX_AGAIN=false,FIX_TIMER=null,FIX_SKIP=false,FIX_FOCUS=null,FIX_LASTAUTO=0,FIX_SHOWALL=false;
/* 單字訂正：同一輪裡每個字要連續答對 2 次（中間隔幾題），一輪就能訂正完；back：練完回哪裡 */
function fixVocab(words,back){
  const list=words.map(w=>S.miss[String(w).toLowerCase()]).filter(Boolean);
  FIX_CHAIN=true;FIX_FOCUS={words:list.map(m=>m.w),back:back||null};
  if(!list.length){FIX_FOCUS=null;toast("這些字都訂正好了 ✓");go(back||{n:"miss",mt:"v"});return;}
  go({n:"miss",mt:"v"});drill(missRound(list),back);
}
function missFull(m){for(const l of LESSONS){const d=l.words.find(x=>x.w.toLowerCase()===String(m.w).toLowerCase());if(d)return d;}return m;}
function missQType(m,d){
  const can=t=>(t!=="def_mc"&&t!=="def_fill"&&t!=="def_word"||d.def)&&(t!=="sentence_fill"||(d.ex&&d.ex.length))&&(t!=="listen"||("speechSynthesis" in window));
  const t=typeof missType==="function"?missType(m):shuffle(ALL_TYPES)[0];
  return can(t)?t:shuffle(ALL_TYPES.filter(can).concat(["e2c","c2e"]).filter(can))[0];
}
function drill(queue,back){
  setTop("錯題訂正",false);
  const words=queue.map(m=>m.w),cnt={},done=[],left=new Set();
  let q=queue.slice();
  const pool=LESSONS.flatMap(l=>l.words);
  const later=w=>{const k=Math.min(q.length,3);q.splice(k,0,w);};
  step();
  function step(){
    q=q.filter(w=>S.miss[String(w.w||w).toLowerCase()]&&!left.has(w.w||w));
    if(!q.length)return end();
    const m=S.miss[String(q[0].w).toLowerCase()],d=Object.assign({},missFull(m)),need=2-(m.streak||0);
    app.innerHTML='<div class="qhead"><span>錯題訂正 · 這個字還要答對 '+need+" 次</span><span>訂正好 <b>"+done.length+" / "+words.length+"</b></span></div>"+
      '<div class="bar mint" style="margin-bottom:12px"><i style="width:'+(done.length/words.length*100)+'%"></i></div><div id="qbox"></div>';
    window.scrollTo(0,0);
    renderQ(buildQ(d,missQType(m,d),pool),d,ok=>{
      const k=String(m.w).toLowerCase(),cur=q.shift();
      if(S.miss[k]){
        if(ok){S.miss[k].streak=(S.miss[k].streak||0)+1;
          if(S.miss[k].streak>=2){delete S.miss[k];done.push(m.w);toast(m.w+" 訂正好了 ✓");}else later(cur);}
        else{S.miss[k].streak=0;cnt[k]=(cnt[k]||0)+1;if(cnt[k]<3)later(cur);else{left.add(m.w);toast("這個字先放著，下次先練");}}
        save();
      }
      step();
    });
  }
  function end(){
    const rest=words.filter(w=>S.miss[w.toLowerCase()]);
    if(!rest.length&&FIX_FOCUS)FIX_FOCUS=null;
    app.innerHTML='<div class="paper result" style="margin-top:20px"><div class="badgebig">'+(rest.length?"💪":"🎉")+"</div>"+
      '<div style="font-size:20px;font-weight:800">'+(rest.length?"這一輪練完了！":"這一輪全部訂正好了！")+"</div>"+
      '<p style="color:var(--soft);font-size:14px;margin-top:8px">'+(done.length?"訂正好："+done.join("、")+"<br>":"")+
      (rest.length?"還不熟、要再練一輪："+rest.join("、"):"每個字都連續答對 2 次了 👏")+"</p></div>"+
      '<div class="row"><button class="btn gold" id="bk">'+(rest.length?"再練一輪":back&&back.n==="exam"?"回期末考頁":"下一步")+"</button></div>";
    $("#bk").onclick=()=>{if(rest.length){drill(missRound(rest.map(w=>S.miss[w.toLowerCase()]).filter(Boolean)),back);return;}go(back||{n:"miss"});};
  }
}
/* first：剛剛考的是哪一種（v 單字、wk 週考、g 文法、vb 動詞、s 自然、nw:課 生字）；words：剛剛錯的字 */
function fixList(first,words){
  const L=[],exS=exWordSet(),miss=Object.values(S.miss||{});
  let just=new Set();
  if(first==="v"&&words&&words.length)just=new Set(words.map(w=>String(w).toLowerCase()).filter(w=>S.miss[w]));
  else if(FIX_FOCUS)just=new Set(FIX_FOCUS.words.map(w=>w.toLowerCase()).filter(w=>S.miss[w]));
  if(!just.size)FIX_FOCUS=null;
  const back=FIX_FOCUS&&FIX_FOCUS.back;
  if(just.size)L.push({k:"vj",ic:"🔤",name:first==="v"?"剛剛錯的單字":"剛剛在練的單字（繼續）",n:just.size,pr:1,run:()=>fixVocab([...just],back)});
  const mx=miss.filter(m=>!just.has(m.w.toLowerCase())&&exS.has(m.w.toLowerCase())),mo=miss.filter(m=>!just.has(m.w.toLowerCase())&&!exS.has(m.w.toLowerCase()));
  try{const t=WKP().todo.length;if(t)L.push({k:"wk",ic:"📝",name:"週考複習 12/23 錯題",n:t,pr:1,run:()=>{FIX_CHAIN=true;go({n:"wk",m:"drill",run:true});}});}catch(e){}
  if(mx.length)L.push({k:"vx",ic:"🔤",name:"單字錯題（期末考 W10–15）",n:mx.length,pr:1,run:()=>fixVocab(mx.map(m=>m.w))});
  const nwL=LESSONS.filter(l=>NWSRC[l.id]).map(l=>({l,n:Object.keys(NWP(l).wrong).length})).filter(x=>x.n).sort((a,b)=>a.l.week-b.l.week);
  const nwRun=x=>()=>{FIX_CHAIN=true;go({n:"lesson",lid:x.l.id,tab:"nw"});nwDrill(x.l);};
  nwL.filter(x=>exInRange(x.l.week)).forEach(x=>L.push({k:"nw:"+x.l.id,ic:"🖼️",name:"Week "+x.l.week+" 課文生字（期末考）",n:x.n,pr:1,run:nwRun(x)}));
  try{const g=gActiveWrong().length;if(g)L.push({k:"g",ic:"🧩",name:"文法錯題",n:g,run:()=>{FIX_CHAIN=true;go({n:"miss",mt:"g"});if($("#gdall"))$("#gdall").click();}});}catch(e){}
  try{const v=vbActiveMiss().length;if(v)L.push({k:"vb",ic:"🔤",name:"動詞三態錯題",n:v,run:()=>{FIX_CHAIN=true;go({n:"miss",mt:"vb"});if($("#vbdall"))$("#vbdall").click();}});}catch(e){}
  if(mo.length)L.push({k:"vo",ic:"🔤",name:"其他單字錯題",n:mo.length,run:()=>fixVocab(mo.map(m=>m.w))});
  nwL.filter(x=>!exInRange(x.l.week)).forEach(x=>L.push({k:"nw:"+x.l.id,ic:"🖼️",name:"Week "+x.l.week+" 課文生字",n:x.n,run:nwRun(x)}));
  try{const s=sciActiveWrong().length;if(s)L.push({k:"s",ic:"🔬",name:"自然錯題",n:s,run:()=>{FIX_CHAIN=true;go({n:"sci",p:"drill"});}});}catch(e){}
  /* 剛剛考的那一科（這次有錯題）排最前面 */
  if(first&&first!=="v"){const k=L.findIndex(x=>x.k===first);if(k>0)L.unshift(L.splice(k,1)[0]);}
  return L;
}
function fixTotal(){try{return fixList().reduce((a,x)=>a+x.n,0);}catch(e){return 0;}}
function fixClose(){const m=document.getElementById("fixm");if(m)m.remove();}
function fixPrompt(first,words,manual){
  fixClose();clearTimeout(FIX_TIMER);FIX_PEND=false;
  if(TEST_LOCK)return;
  const L=fixList(first,words);
  if(!L.length){if(FIX_CHAIN)toast("錯題全部訂正完了 🎉");else if(manual)toast("目前沒有要訂正的錯題 👏");FIX_CHAIN=false;return;}
  const total=L.reduce((a,x)=>a+x.n,0),nw=words&&words.length,SHOW=3;
  const li=(x,i)=>'<li class="'+(i?"":"now")+'"><span>'+x.ic+" "+x.name+"</span><b>"+x.n+" 題</b>"+(i?"":'<em>👉 先做這個</em>')+"</li>";
  const more=L.length-SHOW;
  const m=document.createElement("div");m.id="fixm";m.className="fixm";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");
  m.innerHTML='<div class="fixbox"><button class="fixx" id="fixx" aria-label="關閉">✕</button><div class="fixt">🔁 還有 '+total+" 題錯題要訂正</div>"+
    '<p class="fixp">'+(nw?"剛剛錯了 "+nw+" 題。":"")+"照順序一項一項訂正，先做第 1 項：</p>"+
    '<ol class="fixol">'+L.slice(0,SHOW).map(li).join("")+'</ol>'+
    (more>0?'<ol class="fixol hide" id="fixmore" start="'+(SHOW+1)+'">'+L.slice(SHOW).map((x,i)=>li(x,i+SHOW)).join("")+'</ol><button class="fixexp" id="fixexp">還有 '+more+" 項（"+L.slice(SHOW).reduce((a,x)=>a+x.n,0)+" 題）▾</button>":"")+
    '<div class="fixbtns"><button class="btn gold" id="fixgo">現在去訂正：'+L[0].name+"</button>"+
    '<div class="fixrow"><button class="btn" id="fixlater">'+(nw&&!manual?"先看成績":"等一下")+'</button><button class="btn" id="fixlist">看錯題本</button></div></div></div>';
  document.body.appendChild(m);
  const later=()=>{fixClose();FIX_CHAIN=false;FIX_AGAIN=!!nw&&!manual;document.removeEventListener("keydown",esc);};
  const esc=e=>{if(e.key==="Escape")later();};
  document.addEventListener("keydown",esc);
  $("#fixgo").onclick=()=>{document.removeEventListener("keydown",esc);fixClose();FIX_AGAIN=false;FIX_SKIP=true;try{L[0].run();}finally{FIX_SKIP=false;}};
  $("#fixlater").onclick=later;$("#fixx").onclick=later;
  m.onclick=e=>{if(e.target===m)later();};
  $("#fixlist").onclick=()=>{later();FIX_AGAIN=false;go({n:"miss",mt:"v"});};
  if($("#fixexp"))$("#fixexp").onclick=()=>{$("#fixmore").classList.remove("hide");$("#fixexp").remove();};
  setTimeout(()=>{const b=$("#fixgo");if(b)try{b.focus({preventScroll:true});}catch(e){}},60);
}
/* 測驗結束時呼叫：成績畫面停一下再跳；這期間換頁或開始練習就不跳（改成之後再提醒） */
function fixSoon(first,words){
  clearTimeout(FIX_TIMER);
  words=words||[];
  if(!words.length)first=null;
  /* 這次全對：只有還有週考／期末考範圍的錯題時才提醒，而且 20 分鐘內最多一次 */
  if(!words.length){
    const pr=fixList().some(x=>x.pr);
    if(!pr||Date.now()-FIX_LASTAUTO<20*60*1000)return;
  }
  let snap=null;FIX_PEND=true;
  setTimeout(()=>{snap=app.innerHTML;},0);
  FIX_TIMER=setTimeout(()=>{
    FIX_PEND=false;
    if(TEST_LOCK||V.run||snap===null||app.innerHTML!==snap){FIX_AGAIN=true;return;}
    FIX_LASTAUTO=Date.now();fixPrompt(first,words);
  },words.length?1500:3500);
}
function fixCancel(){if(FIX_PEND){clearTimeout(FIX_TIMER);FIX_PEND=false;FIX_AGAIN=true;}}
/* 換頁後：訂正一輪做完回來，或剛剛按了「等一下」，再提醒一次下一項 */
const FIX_VIEWS={home:1,map:1,miss:1,vscore:1,verbs:1};
function fixAfterGo(force){
  if(FIX_SKIP||TEST_LOCK||V.run)return;
  const ok=force||FIX_VIEWS[V.n]||(V.n==="wk"&&(!V.m||V.m==="home"))||(V.n==="exam"&&V.part===undefined);
  if(!ok||!(FIX_CHAIN||FIX_AGAIN))return;
  const again=FIX_AGAIN;FIX_AGAIN=false;
  setTimeout(()=>{if(!TEST_LOCK&&!V.run&&!document.querySelector("#qbox"))fixPrompt(null,null,!again);},350);
}
/* 每次測驗存分數時判斷剛剛考的是哪一科 */
function fixFrom(kind,lid,wrong){
  if(!wrong||!wrong.length){fixSoon(null,[]);return;}
  if(lid==="wk1223")return fixSoon("wk",wrong);
  if(lid==="vb3")return fixSoon("vb",wrong);
  if(kind==="生字測驗")return fixSoon("nw:"+lid,wrong);
  fixSoon("v",wrong);
}
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("#fixord"))fixPrompt(null,null,true);});
