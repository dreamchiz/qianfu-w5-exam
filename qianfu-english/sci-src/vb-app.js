/* ==================== 動詞三態（考試版）：老師給一個字，寫出另外兩個 ====================
   紀錄放在 S.vb3（跟單字、文法同一份雲端紀錄），測驗分數放在 S.vhist（lid:"vb3"）
   S.vb3 = {rv:{組:true}, ok:{字:答對次數}, at:{字:最後考的時間}, lp:{字:上次給第幾態},
            miss:{字:{w:錯幾次,fx:訂正時的錯次數,st:連續答對}}, lastWrong:[上次測驗錯的字], best:最高分, passed:true/false}
   舊版動詞三態（S.prog.verbforms）完全不動 */
const VB_TEST_N=50;
/* 只看字會分不清的（lie/lay、wind/wound、grind/ground），測驗時也顯示中文 */
const VB_AMBI={v45:1,v49:1,v101:1,v111:1,v112:1,v114:1};
const VB_HEAD='<div class="vbtr vbth"><span></span><span>原形</span><span>過去式</span><span>過去分詞</span></div>';
function vbNoteFor(d){const n=VB_GROUPS[d.g].note||"";const b=d.f[0].replace(/\s*\(.*\)/,"").split("/")[0];
  return new RegExp("(^|[^a-z])"+b+"([^a-z]|$)").test(n)?n:"";}
window.addEventListener("popstate",()=>{
  if(!(V.n==="verbs"&&V.run))return;
  go({n:"verbs"});
  if(V.run){try{history.pushState({vb:1},"");}catch(e){}}
  else document.body.classList.remove("vbtesting");
});
function VB3(){
  if(!S.vb3)S.vb3={};
  const v=S.vb3;
  v.rv=v.rv||{};v.ok=v.ok||{};v.at=v.at||{};v.lp=v.lp||{};v.miss=v.miss||{};
  v.lastWrong=v.lastWrong||[];v.best=v.best||0;v.passed=!!v.passed;
  return v;
}
function verbPool(){return VB;}
function vbOldDone(){
  const p=S.prog&&S.prog.verbforms;if(!p)return false;
  const n=LESSONS.flatMap(l=>l.words).filter(w=>w.pos==="verb"&&w.forms&&w.forms.includes("·")).length;
  return n>0&&Object.keys(p.seen||{}).length>=n&&!!p.mixedDone&&(p.testBest||0)>=n;
}
function vbGroupsDone(){const v=VB3();let n=0;for(let g=1;g<VB_GROUPS.length;g++)if(v.rv[g])n++;return n;}
function vbCovered(){const v=VB3();return VB.filter(d=>v.ok[d.id]>0).length;}
function vbActiveMiss(){const v=VB3();return VB.filter(d=>{const m=v.miss[d.id];return m&&m.w>(m.fx||0);}).map(d=>d.id);}
function verbProg(){
  const v=VB3(),G=VB_GROUPS.length-1;
  const c=vbGroupsDone()/G,cov=vbCovered()/VB.length,t=v.passed?1:0;
  return {c,st:cov,t,all:.5*c+.2*cov+.3*t,done:v.passed,n:VB.length};
}
function verbDone(){return VB3().passed||vbOldDone();}

/* ---------- 顯示與判分 ---------- */
function vbShow(s){return String(s).replace(/\//g," / ");}
function vbSayText(d){return d.f.map(x=>x.replace(/\s*\(.*\)/,"").split("/")[0]).join(", ");}
function vbAccept(field){return String(field).replace(/[()]/g,"/").split("/").map(x=>x.trim().toLowerCase()).filter(Boolean);}
function vbNorm(s){return String(s||"").normalize("NFKC").toLowerCase().replace(/[()]/g," ").replace(/[’‘]/g,"'").replace(/[.!?。！？;；]/g," ").trim();}
function vbCheck(field,input){
  const acc=vbAccept(field);
  const parts=vbNorm(input).split(/\s*(?:\/|,|，|、|\bor\b|\s)\s*/).filter(Boolean);
  return parts.length>0&&parts.every(p=>acc.indexOf(p)>-1);
}
function vbPickPos(id){const lp=VB3().lp[id];const c=[0,1,2].filter(p=>p!==lp);return c[Math.random()*c.length|0];}
/* 有變的地方標紅色：從第一個不一樣的字母開始 */
function vbMark(base,form){
  const b=base.replace(/\s*\(.*\)/,"").split("/")[0],f=form.split("/")[0];
  let i=0;while(i<b.length&&i<f.length&&b[i]===f[i])i++;
  if(i===b.length&&i===f.length)return esc3(vbShow(form));
  return esc3(f.slice(0,i))+'<span class="vbchg">'+esc3(f.slice(i))+"</span>"+(form.indexOf("/")>-1?esc3(vbShow(form.slice(form.indexOf("/")))):"");
}
function esc3(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");}

/* ---------- 一題：三格（給一格，寫兩格） ---------- */
function vbQuestion(box,d,pos,opt,onDone){
  /* opt: {help:顯示中文和圖, feedback:答完馬上看對錯, label:上方說明} */
  const cells=[0,1,2].map(k=>'<div class="vbc'+(k===pos?" given":"")+'"><div class="lb">'+VB_POS[k]+"</div>"+
    (k===pos?'<div class="gv">'+esc3(vbShow(d.f[k]))+"</div>"
      :'<input class="vbin" data-k="'+k+'" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="寫這裡" aria-label="寫'+VB_POS[k]+'" enterkeyhint="'+(k===(pos===2?1:2)?"done":"next")+'">')+
    '<div class="vbfix"></div></div>').join("");
  box.innerHTML='<div class="paper vbq">'+(opt.label?'<p class="qtype">'+opt.label+"</p>":"")+
    (opt.help?'<div class="vbhelp"><span class="vbpic">'+d.pic+"</span><span>"+d.zh+"</span></div>":(VB_AMBI[d.id]?'<div class="vbhelp"><span>（'+d.zh+'）</span></div>':""))+
    '<p class="vbask">👉 老師給的是「'+VB_POS[pos]+'」，寫出另外兩個</p>'+
    '<div class="vb3row">'+cells+"</div></div>"+
    '<div class="row"><button class="btn gold" id="vbgo">'+(opt.feedback?"送出答案":(opt.last?"交卷 ✓":"下一題 →"))+"</button></div>"+
    '<div id="vbvd"></div>';
  const ins=[...box.querySelectorAll(".vbin")];
  const t0=Date.now();
  ins.forEach((el,i)=>el.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();if(e.repeat)return;if(i<ins.length-1)ins[i+1].focus();else $("#vbgo").click();}}));
  setTimeout(()=>{if(ins[0])ins[0].focus();},60);
  let locked=false;
  $("#vbgo").onclick=()=>{
    if(locked||Date.now()-t0<450)return;
    if(ins.some(el=>!el.value.trim())){
      if(!confirm("還有空格沒寫，確定要送出嗎？")){const e=ins.find(el=>!el.value.trim());if(e)e.focus();return;}
    }
    locked=true;
    const ans={},res={};
    ins.forEach(el=>{const k=+el.dataset.k;ans[k]=el.value.trim();res[k]=vbCheck(d.f[k],el.value);});
    const ok=ins.every(el=>res[+el.dataset.k]);tAns(ok);
    if(!opt.feedback){onDone(ok,ans);return;}
    ins.forEach(el=>{const k=+el.dataset.k;el.disabled=true;el.classList.add(res[k]?"right":"wrong");
      if(!res[k])el.parentNode.querySelector(".vbfix").innerHTML="✓ "+esc3(vbShow(d.f[k]));});
    say(vbSayText(d));
    const gtip=VB_GROUPS[d.g];
    $("#vbvd").innerHTML='<div class="verdict '+(ok?"ok":"no")+'"><strong>'+(ok?"答對了！":"再記一次：")+"</strong>"+
      '<span class="vbans">'+d.f.map(vbShow).map(esc3).join(" · ")+"</span>（"+d.zh+"）"+
      (ok?"":'<div class="vbtip">💡 '+gtip.t+"："+gtip.tip+"</div>"+(vbNoteFor(d)?'<div class="vbtip">📌 '+vbNoteFor(d)+"</div>":""))+
      '<div style="margin-top:6px"><button class="spk" id="vbsay">🔊 再聽一次</button></div></div>'+
      '<div class="row"><button class="btn gold" id="vbnx">繼續</button></div>';
    $("#vbgo").parentNode.classList.add("hide");
    $("#vbsay").onclick=()=>say(vbSayText(d));
    const t1=Date.now();
    $("#vbnx").onclick=()=>{if(Date.now()-t1<450)return;onDone(ok,ans);};$("#vbnx").focus();
  };
}
function vbAddMiss(id){const v=VB3();const m=v.miss[id]||{w:0,fx:0,st:0};
  if(m.w<=(m.fx||0))m.st=0;m.w=(m.w||0)+1;m.st=0;v.miss[id]=m;}
function vbHitMiss(id,ok){const v=VB3(),m=v.miss[id];if(!m||m.w<=(m.fx||0))return false;
  if(!ok){m.st=0;return false;}
  m.st=(m.st||0)+1;if(m.st>=2){m.fx=m.w;m.st=0;return true;}return false;}

/* ---------- 主頁 ---------- */
function vbNext(){
  for(let g=1;g<VB_GROUPS.length;g++)if(!VB3().rv[g])return {k:"g",g};
  return {k:"test"};
}
function renderVerbs(){
  setTop("動詞三態",true);
  const v=VB3(),G=VB_GROUPS.length-1,gd=vbGroupsDone(),cov=vbCovered(),miss=vbActiveMiss(),nx=vbNext();
  const ready=gd>=G;
  const tests=(S.vhist||[]).filter(x=>x.lid==="vb3");
  const nxLabel=nx.k==="g"?"▶ 繼續複習：第 "+nx.g+" 組 "+VB_GROUPS[nx.g].t:(v.passed?"▶ 再考一次 50 題（保持 100 分）":"▶ 開始測驗 50 題");
  app.innerHTML=
    '<div class="paper vbhead"><div class="vbtitle">🔤 動詞三態 <small>老師的 Irregular Verbs 表 · 115 個</small></div>'+
    '<p class="vbhow">考試方式：老師給一個字（可能是<b>原形</b>、<b>過去式</b>或<b>過去分詞</b>），寫出另外兩個。</p>'+
    '<div class="vbstat"><div><b>'+gd+"/"+G+"</b><span>複習組</span></div><div><b>"+cov+"/"+VB.length+"</b><span>已經會的字</span></div><div><b>"+(tests.length?v.best:"—")+"</b><span>最高分</span></div></div>"+
    (v.passed?'<div class="vbpass">🏅 已經通過！考前每天再考一次，保持 100 分。</div>':
      '<p class="vbrule">🎯 目標：測驗考到 <b>100 分</b>，而且 115 個字每個都答對過一次。</p>')+
    "</div>"+
    '<div class="row"><button class="btn gold" id="vbnext">'+nxLabel+"</button></div>"+
    (miss.length?'<button class="tile" id="vbmiss" style="margin-top:12px;background:#FFE3DE"><div class="h"><b>🔁 錯題 '+miss.length+" 個</b><span>去訂正</span></div>"+
      '<div class="sub" style="margin-bottom:0">'+miss.slice(0,8).map(id=>VBI[id].f[0].replace(/\s*\(.*\)/,"")).join("、")+(miss.length>8?"…":"")+"</div></button>":"")+
    '<h3 style="margin-top:20px">① 複習（15 組，照變化規則分好了）</h3>'+
    '<div class="vbgrid">'+VB_GROUPS.slice(1).map((gr,i)=>{const g=i+1,n=VB.filter(d=>d.g===g).length;
      return '<button class="vbg'+(v.rv[g]?" done":"")+(nx.k==="g"&&nx.g===g?" now":"")+'" data-g="'+g+'"><span class="ic">'+(v.rv[g]?"✅":gr.ic)+"</span>"+
        "<b>"+g+". "+gr.t+"</b><i>"+n+" 個字</i></button>";}).join("")+"</div>"+
    '<h3 style="margin-top:20px">② 測驗（50 題 · 每題 2 分）</h3>'+
    (ready?'<button class="tile" id="vbtest"><div class="h"><b>📝 動詞三態測驗</b><span>'+(v.passed?"🏅 已通過":"目標 100 分")+"</span></div>"+
      '<div class="sub" style="margin-bottom:0">'+(v.lastWrong.length?"上次錯 "+v.lastWrong.length+" 個字，這次會先考":"每次 50 題，沒考過的字會優先出")+"</div></button>"
      :'<div class="tile lock"><div class="h"><b>📝 動詞三態測驗</b><span>🔒</span></div><div class="sub" style="margin-bottom:0">15 組複習做完就打開（還有 '+(G-gd)+" 組）</div></div>")+
    '<div class="row"><button class="btn" id="vblist">📋 115 個動詞總表</button></div>'+
    vHistFor("vb3");
  $("#vbnext").onclick=()=>{if(nx.k==="g")vbGroup(nx.g);else vbTest();};
  if($("#vbmiss"))$("#vbmiss").onclick=()=>vbDrill(vbActiveMiss());
  if($("#vbtest"))$("#vbtest").onclick=vbTest;
  $("#vblist").onclick=vbList;
  app.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>vbGroup(+b.dataset.g));
}
function vbRun(title){if(!(V.n==="verbs"&&V.run)){try{history.pushState({vb:1},"");}catch(e){}}document.body.classList.remove("vbtesting");V={n:"verbs",run:true};setTop(title,true);window.scrollTo(0,0);
  document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v==="map"));}

/* ---------- 總表 ---------- */
function vbList(){
  vbRun("115 個動詞總表");
  app.innerHTML='<h2>動詞總表</h2><p class="muted">點一列聽三態發音。紅色是變化的地方。</p>'+
    VB_GROUPS.slice(1).map((gr,i)=>'<h3 style="margin-top:16px">'+gr.ic+" "+(i+1)+". "+gr.t+"</h3>"+
      '<div class="vbtab">'+VB_HEAD+VB.filter(d=>d.g===i+1).map(d=>'<button class="vbtr" data-s="'+d.id+'"><span class="no">'+d.no+"</span>"+
        "<span>"+esc3(vbShow(d.f[0]))+"</span><span>"+vbMark(d.f[0],d.f[1])+"</span><span>"+vbMark(d.f[0],d.f[2])+"</span><em>"+d.zh+"</em></button>").join("")+"</div>").join("");
  app.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>say(vbSayText(VBI[b.dataset.s])));
}

/* ---------- 複習：先看規則動畫和這組的字，再練到全對 ---------- */
function vbGroup(g){
  const gr=VB_GROUPS[g],list=VB.filter(d=>d.g===g);
  vbRun("複習 第 "+g+" 組");
  const f=gr.f;
  app.innerHTML='<div class="paper vbintro"><p class="qtype">第 '+g+" 組 · "+list.length+" 個字</p>"+
    '<div class="vbtitle" style="text-align:center">'+gr.ic+" "+gr.t+"</div>"+
    '<div class="vbanim" id="vbanim">'+
      '<span class="ch c1">'+esc3(f[0])+'<small>原形</small></span><span class="ar a1">→</span>'+
      '<span class="ch c2">'+vbMark(f[0],f[1])+'<small>過去式</small></span><span class="ar a2">→</span>'+
      '<span class="ch c3">'+vbMark(f[0],f[2])+"<small>過去分詞</small></span></div>"+
    '<p class="vbtipbig">'+gr.tip+"</p>"+(gr.note?'<p class="vbnote">📌 '+gr.note+"</p>":"")+
    '<div class="row" style="margin-top:6px"><button class="btn" id="vbreplay">🔁 再看一次</button><button class="btn gold" id="vbstart1">開始練習 ▶</button></div></div>'+
    '<h3 style="margin-top:16px">這一組的字（點一下聽發音）</h3>'+
    '<div class="vbtab">'+VB_HEAD+list.map(d=>'<button class="vbtr" data-s="'+d.id+'"><span class="no">'+d.pic+"</span>"+
      "<span>"+esc3(vbShow(d.f[0]))+"</span><span>"+vbMark(d.f[0],d.f[1])+"</span><span>"+vbMark(d.f[0],d.f[2])+"</span><em>"+d.zh+"</em></button>").join("")+"</div>"+
    '<div class="row"><button class="btn gold" id="vbstart">開始練習（'+list.length+" 題，錯的會再出現）</button></div>";
  const sayForms=()=>{try{speechSynthesis.cancel();}catch(e){}setTimeout(()=>say(f.join(", ")),900);};
  sayForms();
  $("#vbreplay").onclick=()=>{const a=$("#vbanim");a.classList.remove("go");void a.offsetWidth;a.classList.add("go");sayForms();};
  $("#vbanim").classList.add("go");
  app.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>say(vbSayText(VBI[b.dataset.s])));
  $("#vbstart").onclick=$("#vbstart1").onclick=()=>vbPractice(g);
}
function vbPractice(g){
  const list=VB.filter(d=>d.g===g),v=VB3();
  let queue=shuffle(list).map(d=>({id:d.id,pos:vbPickPos(d.id)}));
  let total=queue.length;const first={};let firstOk=0,cleared=0;
  vbRun("複習 第 "+g+" 組");rqReset();
  step();
  function step(){
    if(!queue.length)return finish();
    const it=queue[0],d=VBI[it.id];
    app.innerHTML='<div class="qhead"><span>第 '+g+" 組 · 還剩 "+queue.length+" 題</span><span>已過 "+cleared+" / "+total+"</span></div>"+
      '<div class="bar" style="margin-bottom:12px"><i style="width:'+(cleared/total*100)+'%"></i></div><div id="qbox"></div>';
    vbQuestion($("#qbox"),d,it.pos,{help:true,feedback:true,label:"複習"},ok=>{
      queue.shift();
      const isFirst=!first[it.id];first[it.id]=1;
      v.lp[it.id]=it.pos;
      if(ok){cleared++;if(isFirst)firstOk++;if(vbHitMiss(it.id,true))toast(d.f[0]+" 訂正完成 ✓");}
      else{vbAddMiss(it.id);
        if(rqOK("vb"+it.id)){const np=[0,1,2].filter(p=>p!==it.pos);queue.splice(Math.min(queue.length,2),0,{id:it.id,pos:np[Math.random()*2|0]});total++;toast("這個字等一下會再出現");}
        else toast("這個字先記在錯題本，之後再練");}
      save();step();
    });
  }
  function finish(){
    v.rv[g]=true;save();
    const sc=Math.round(firstOk/total*100),nx=vbNext();
    app.innerHTML='<div class="paper result" style="margin-top:16px"><div class="badgebig">'+VB_GROUPS[g].ic+"</div>"+
      '<div style="font-size:20px;font-weight:800">第 '+g+" 組複習完成！</div>"+
      '<div class="score">'+sc+"<span> 分</span></div>"+
      '<p style="color:var(--soft);font-size:14px;margin-top:6px">第一次就答對 '+firstOk+" / "+total+" 題</p></div>"+
      '<div class="row"><button class="btn" id="vbhome">回動詞三態</button><button class="btn gold" id="vbgo2">'+
      (nx.k==="g"?"下一組：第 "+nx.g+" 組":"開始測驗 50 題")+"</button></div>";
    $("#vbhome").onclick=()=>go({n:"verbs"});
    $("#vbgo2").onclick=()=>{if(nx.k==="g")vbGroup(nx.g);else vbTest();};
  }
}

/* ---------- 測驗：50 題，上次錯的先考，再來是錯題本、沒考過的、最久沒考的 ---------- */
function vbBuildTest(){
  const v=VB3(),pick=[],used={};
  const add=id=>{if(!used[id]&&VBI[id]&&pick.length<VB_TEST_N){used[id]=1;pick.push(id);}};
  shuffle(v.lastWrong).forEach(add);
  const head=pick.length;
  shuffle(vbActiveMiss()).forEach(add);
  shuffle(VB.filter(d=>!(v.ok[d.id]>0)).map(d=>d.id)).forEach(add);
  VB.map(d=>d.id).sort((a,b)=>(v.at[a]||0)-(v.at[b]||0)||Math.random()-.5).forEach(add);
  const ids=pick.slice(0,head).concat(shuffle(pick.slice(head)));
  return ids.map(id=>({id,pos:vbPickPos(id)}));
}
function vbTest(){
  if(vbGroupsDone()<VB_GROUPS.length-1){toast("先把 15 組複習做完");go({n:"verbs"});return;}
  const v=VB3(),Q=vbBuildTest(),res=[],t0=Date.now(),lastN=v.lastWrong.length;rqReset();
  let i=0;
  vbRun("動詞三態測驗");TEST_LOCK=true;document.body.classList.add("vbtesting");
  step();
  function step(){
    if(i>=Q.length)return finish();
    const it=Q[i],d=VBI[it.id];
    app.innerHTML='<div class="qhead"><span>測驗 · 第 '+(i+1)+" / "+Q.length+" 題</span><span>"+(i<lastN?"🔁 上次錯的":"每題 2 分")+"</span></div>"+
      '<div class="bar" style="margin-bottom:12px"><i style="width:'+(i/Q.length*100)+'%"></i></div><div id="qbox"></div>'+
      '<p class="muted" style="font-size:13px;margin-top:10px">考完才會告訴你對錯。兩個寫法都可以的字（例如 was / were），寫一個就好。</p>';
    vbQuestion($("#qbox"),d,it.pos,{help:false,feedback:false,last:i===Q.length-1},(ok,ans)=>{
      res.push({id:it.id,pos:it.pos,ok,ans});i++;step();
    });
  }
  function finish(){
    TEST_LOCK=false;document.body.classList.remove("vbtesting");
    const n=res.length,c=res.filter(r=>r.ok).length,score=Math.round(c/n*100),sec=Math.round((Date.now()-t0)/1000);
    const wrong=res.filter(r=>!r.ok);
    res.forEach(r=>{v.at[r.id]=Date.now();v.lp[r.id]=r.pos;
      if(r.ok){v.ok[r.id]=(v.ok[r.id]||0)+1;if(vbHitMiss(r.id,true))toast(VBI[r.id].f[0]+" 訂正完成 ✓");}
      else vbAddMiss(r.id);});
    v.lastWrong=wrong.map(r=>r.id);
    v.best=Math.max(v.best||0,score);
    const cov=vbCovered(),passNow=score===100&&cov>=VB.length;
    if(passNow)v.passed=true;
    vRecord("測驗 50 題","vb3",score,n,wrong.map(r=>VBI[r.id].f[0].replace(/\s*\(.*\)/,"")),sec);
    save();
    const msg=passNow?"🏅 100 分，而且 115 個字都考過了：動詞三態通過！":
      score===100?"💯 100 分！還有 "+(VB.length-cov)+" 個字沒在測驗裡考過，下次會考它們，再拿一次 100 分就通過。":
      "錯的 "+wrong.length+" 個字已經放進錯題本，下次測驗會先考。";
    app.innerHTML='<div class="paper result" style="margin-top:16px"><div class="badgebig">'+(score===100?"💯":"📝")+"</div>"+
      '<div class="score">'+score+"<span> 分</span></div>"+
      '<p style="color:var(--soft);font-size:14px;margin-top:6px">答對 '+c+" / "+n+" 題 ｜ 用時 "+Math.floor(sec/60)+" 分 "+(sec%60)+" 秒</p>"+
      '<p style="font-size:15px;font-weight:700;margin-top:8px;color:var(--ink)">'+msg+"</p>"+
      '<p style="color:var(--soft);font-size:13px">測驗答對過 '+cov+" / "+VB.length+" 個字</p></div>"+
      (wrong.length?'<h3 style="margin-top:16px">❌ 錯的 '+wrong.length+" 個字</h3>"+wrong.map(r=>{const d=VBI[r.id];
        return '<div class="vbwrong"><div class="vbwt"><span>'+d.pic+"</span> <b>"+d.zh+"</b> <i>（老師給"+VB_POS[r.pos]+"）</i></div>"+
          '<div class="vb3row small">'+[0,1,2].map(k=>'<div class="vbc'+(k===r.pos?" given":"")+'"><div class="lb">'+VB_POS[k]+"</div>"+
            (k===r.pos?'<div class="gv">'+esc3(vbShow(d.f[k]))+"</div>":
              (vbCheck(d.f[k],r.ans[k])?'<div class="okv">'+esc3(vbShow(d.f[k]))+" ✓</div>":
                '<div class="badv">'+(r.ans[k]?esc3(r.ans[k]):"（沒寫）")+'</div><div class="okv">'+esc3(vbShow(d.f[k]))+"</div>"))+"</div>").join("")+"</div></div>";}).join(""):"")+
      '<div class="row">'+(wrong.length?'<button class="btn gold" id="vbfix">🔁 馬上訂正錯的 '+wrong.length+" 個</button>":"")+
      '<button class="btn" id="vbagain">再考一次</button></div>'+
      '<div class="row"><button class="btn" id="vbhome">回動詞三態</button></div>';
    if($("#vbfix"))$("#vbfix").onclick=()=>vbDrill(wrong.map(r=>r.id));
    $("#vbagain").onclick=vbTest;
    $("#vbhome").onclick=()=>go({n:"verbs"});
    if(score===100)toast(passNow?"動詞三態通過 🏅":"100 分 💯");
  }
}

/* ---------- 錯題訂正：每個字要用兩種不同的給法各答對一次 ---------- */
function vbDrill(ids){
  const vm=VB3().miss;
  ids=ids.filter(id=>VBI[id]).sort((a,b)=>((vm[b]||{}).w||0)-((vm[a]||{}).w||0)).slice(0,Math.max(5,Math.min(10,Math.round(tRoundN("verbs",10,20)/2))));
  if(!ids.length){go({n:"verbs"});return;}
  let queue=[];
  shuffle(ids).forEach(id=>{queue.push({id,pos:vbPickPos(id),r:1});});
  shuffle(ids).forEach(id=>{queue.push({id,pos:-1,r:2});});
  const v=VB3(),done={};let cleared=0,total=queue.length;
  vbRun("動詞三態錯題");rqReset();
  step();
  function step(){
    if(!queue.length)return finish();
    const it=queue[0],d=VBI[it.id];
    if(it.pos<0){const c=[0,1,2].filter(p=>p!==v.lp[it.id]);it.pos=c[Math.random()*c.length|0];}
    app.innerHTML='<div class="qhead"><span>錯題訂正 · 還剩 '+queue.length+" 題</span><span>已過 "+cleared+" / "+total+"</span></div>"+
      '<div class="bar" style="margin-bottom:12px"><i style="width:'+(cleared/total*100)+'%"></i></div><div id="qbox"></div>';
    vbQuestion($("#qbox"),d,it.pos,{help:true,feedback:true,label:"錯題訂正（每個字要答對 2 次）"},ok=>{
      queue.shift();v.lp[it.id]=it.pos;
      if(ok){cleared++;if(vbHitMiss(it.id,true)){done[it.id]=1;toast(d.f[0].replace(/\s*\(.*\)/,"")+" 訂正完成 ✓");}}
      else if(!rqOK("vbd"+it.id)){vbHitMiss(it.id,false);vbAddMiss(it.id);queue=queue.filter(x=>x.id!==it.id);toast("這個字先休息，下次再訂正");}
      else{vbHitMiss(it.id,false);vbAddMiss(it.id);
        const before=queue.length;queue=queue.filter(x=>x.id!==it.id);
        const np=[0,1,2].filter(p=>p!==it.pos);
        queue.splice(Math.min(queue.length,2),0,{id:it.id,pos:np[0],r:1});queue.push({id:it.id,pos:-1,r:2});total+=queue.length-before;}
      save();step();
    });
  }
  function finish(){
    const left=vbActiveMiss().length;
    app.innerHTML='<div class="paper result" style="margin-top:16px"><div class="badgebig">🔁</div>'+
      '<div style="font-size:20px;font-weight:800">這一輪練完了！</div>'+
      '<p style="color:var(--soft);font-size:14px;margin-top:8px">'+(left?"錯題本還有 "+left+" 個字":"錯題本清空了 👏")+"</p></div>"+
      '<div class="row">'+(left?'<button class="btn gold" id="vbmore">繼續訂正</button>':"")+'<button class="btn" id="vbhome">回動詞三態</button></div>';
    if($("#vbmore"))$("#vbmore").onclick=()=>vbDrill(vbActiveMiss());
    $("#vbhome").onclick=()=>go({n:"verbs"});
  }
}
/* 錯題本的「動詞」分頁 */
function vbMissHtml(){
  const ids=vbActiveMiss(),v=VB3();
  return '<p class="muted">動詞三態寫錯的字都在這裡，每個字要答對 2 次（老師給的字會換）才會移除。</p>'+
    (ids.length?'<div class="row"><button class="btn gold" id="vbdall">開始訂正（'+ids.length+" 個字）</button></div>"+
      "<div style='margin-top:14px'>"+ids.map(id=>{const d=VBI[id],m=v.miss[id];
        return '<div class="item"><div class="top"><b>'+esc3(vbShow(d.f[0]))+"</b><i>"+d.pic+"</i><em>"+d.zh+"</em></div>"+
          "<p>"+d.f.map(vbShow).map(esc3).join(" · ")+" ｜ 錯過 "+(m.w-(m.fx||0))+" 次 ｜ 連續答對 "+(m.st||0)+" / 2</p></div>";}).join("")+"</div>"
    :'<div class="empty" style="margin-top:16px">動詞三態目前沒有錯題 👏</div>');
}
