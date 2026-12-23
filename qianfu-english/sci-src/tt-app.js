/* ==================== 複習時間紀錄＋適量的一輪 ====================
   S.tl = {s:{場次ID:{s:開始,e:最後,a:有效秒數,q:答題,k:答對,u:{單元:秒},x:{單元|活動:{s:秒,q:題,v:輪}}}},
           lab:{單元:名稱}, cfg:{min:每輪目標分鐘}, old:{單元:秒}（太舊的場次併成總數）}
   有效時間：畫面開著、90 秒內有點擊或打字才算；超過 15 分鐘沒動作就算下一次複習 */
const TT={last:Date.now(),cur:null,tick:5,idle:90,gap:15*60,lastSave:0,lastX:"",tail:0,tailU:"",tailX:""};
function TL(){
  if(!S.tl)S.tl={};
  const t=S.tl;t.s=t.s||{};t.lab=t.lab||{};t.cfg=t.cfg||{};t.old=t.old||{};
  return t;
}
["click","keydown","touchstart","input"].forEach(ev=>document.addEventListener(ev,()=>{TT.last=Date.now();TT.tail=0;},{passive:true,capture:true}));
/* 最後一次操作 30 秒後還在算的時間，如果之後就沒再動（離開或發呆），把它扣回來 */
function ttDropTail(){
  if(!TT.tail)return;
  try{const t=TL(),s=t.s[TT.cur];if(s){s.a=Math.max(0,s.a-TT.tail);if(s.u[TT.tailU])s.u[TT.tailU]=Math.max(0,s.u[TT.tailU]-TT.tail);
    const x=s.x[TT.tailX];if(x)x.s=Math.max(0,x.s-TT.tail);s.e=TT.last+30000;}}catch(e){}
  TT.tail=0;
}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState!=="visible")ttDropTail();});
function ttClean(s){return String(s||"").replace(/第\s*\d+\s*\/\s*\d+\s*[題字個]?/g,"").replace(/(還剩|剩餘|已過|完成|還有|已訂正|這一輪)\s*\d+.*$/,"").replace(/\s+/g," ").trim();}
function ttCtx(){
  const n=V.n,title=($("#title")&&$("#title").textContent)||"";
  const qh=document.querySelector("#app .qhead span");
  const qa=qh?ttClean(qh.textContent.split(" · ")[0]):"";
  let u="menu",ul="選單／首頁",a=title;
  if(n==="lesson"){const l=L(V.lid);u="w:"+V.lid;ul="單字 Week "+(l?l.week:V.lid);a=({card:"單字卡",stage:"複習",dict:"默寫",nw:"課文生字",test:"測驗",recite:"背誦"})[V.tab]||V.tab||"單字卡";}
  else if(n==="term"){u="term"+(V.ti||0);ul="單字 段考 "+((V.ti||0)+1);a="段考";}
  else if(n==="final"){u="final";ul="單字 學期總模考";a="總模考";}
  else if(n==="verbs"){u="verbs";ul="動詞三態";a=V.run?title:"列表";}
  else if(n==="gunit"){const g=GUN(V.u);u="g:"+V.u;ul="文法 "+(g?g.title:V.u);
    a=V.run?(title.indexOf("·")>-1?title.replace(/^.*·\s*/,"").replace(/\s*\/\s*\d+$/,""):"練習"):(({path:"路線",type:"題型練習",test:"單元測驗",memo:"記憶卡",rule:"觀念",book:"課本練習"})[V.tab]||"路線");}
  else if(n==="gram"){u="g:home";ul="文法 首頁";a=V.run?title:"首頁";}
  else if(n==="sci"){u="sci:"+(V.u||"home");let nm=V.u||"首頁";try{const su=SU(V.u);if(su)nm=su.title||su.t||su.name||V.u;}catch(e){}ul="自然 "+nm;a=V.p||"首頁";}
  else if(n==="miss"){u="miss";ul="錯題本";a=title==="錯題本"?"列表":title;}
  else if(n==="book"){u="book";ul="生字本";a="生字本";}
  else if(n==="time"){u="menu";a="複習時間";}
  else if(n==="exam"){u="exam";ul="期末考 W10–15";a=V.part!==undefined?"模擬考 "+((EXAM.parts[V.part]||{}).name||""):"首頁";}
  else if(n==="wk"){u="wk:1223";ul="週考複習 12/23";a=WK_ACT[V.m||"home"]||"首頁";}
  if(qa&&qa!==a)a=a+" · "+qa;
  return {u,ul,a:String(a).slice(0,40)};
}
function ttSess(now){
  const t=TL();let s=TT.cur&&t.s[TT.cur];
  if(!s){/* 重新整理網頁：接續 15 分鐘內的上一場 */
    let best=null;Object.keys(t.s).forEach(k=>{if(!best||t.s[k].e>t.s[best].e)best=k;});
    if(best&&now-t.s[best].e<TT.gap*1000){TT.cur=best;s=t.s[best];}
  }
  if(!s||now-(s.e||0)>TT.gap*1000){
    TT.cur=String(now);s=t.s[TT.cur]={s:now,e:now,a:0,q:0,k:0,u:{},x:{}};TT.lastX="";
    const ks=Object.keys(t.s).sort((a,b)=>t.s[a].s-t.s[b].s);
    while(ks.length>240){const k=ks.shift(),o=t.s[k];Object.keys(o.u||{}).forEach(u=>{t.old[u]=(t.old[u]||0)+o.u[u];});delete t.s[k];}
  }
  s.u=s.u||{};s.x=s.x||{};
  return s;
}
function ttX(s,c){const k=c.u+"|"+c.a;return s.x[k]||(s.x[k]={s:0,q:0,v:0});}
setInterval(()=>{
  try{
    const now=Date.now();
    if(document.visibilityState!=="visible")return;
    if(now-TT.last>TT.idle*1000){ttDropTail();return;}
    const s=ttSess(now),c=ttCtx();
    if(now-TT.last>30000){TT.tail+=TT.tick;TT.tailU=c.u;TT.tailX=c.u+"|"+c.a;}
    s.a+=TT.tick;s.e=now;s.u[c.u]=(s.u[c.u]||0)+TT.tick;
    const xk=c.u+"|"+c.a+"#"+TT.cur,x=ttX(s,c);x.s+=TT.tick;
    if(TT.lastX!==xk){x.v++;TT.lastX=xk;}
    TL().lab[c.u]=c.ul;
    if(now-TT.lastSave>60000){TT.lastSave=now;save();}
  }catch(e){}
},5000);
/* 每答一題呼叫一次（答題數、答對數，用來算每題要幾秒） */
function tAns(ok){
  try{const now=Date.now();TT.last=now;TT.tail=0;const s=ttSess(now),c=ttCtx(),x=ttX(s,c);s.q++;x.q++;if(ok)s.k++;s.e=now;}catch(e){}
}
/* 最近 3 週，某個區塊平均每題幾秒（至少 30 題才算數） */
function ttSecPerQ(pre){
  const t=TL(),since=Date.now()-21*864e5;let sec=0,q=0;
  Object.values(t.s).forEach(se=>{if(se.s<since)return;Object.keys(se.x||{}).forEach(k=>{const x=se.x[k];if(k.indexOf(pre)===0&&x.q>0){sec+=x.s;q+=x.q;}});});
  return q>=30?sec/q:null;
}
function ttTarget(){return (TL().cfg.min||10)*60;}
/* 一輪幾題：目標時間 ÷ 他實際每題秒數（還沒資料時用 20 秒） */
function tRoundN(pre,min,max){max=Math.round((max||30)*1.4);const spq=ttSecPerQ(pre)||20;return Math.max(min||8,Math.min(max||30,Math.round(ttTarget()/spq)));}
function tEst(n,pre){const spq=ttSecPerQ(pre)||20;return Math.max(1,Math.round(n*spq/60));}
/* 同一輪裡，同一題最多出 3 次（答錯再考 2 次），之後先放進錯題本，下一輪先出 */
const RQ=new Map(),RQL=new Set();const RQ_MAX=3;
function rqReset(){RQ.clear();RQL.clear();}
function rqOK(k){const n=(RQ.get(k)||0)+1;RQ.set(k,n);if(n<RQ_MAX)return true;RQL.add(k);return false;}
function rqLeft(){return RQL.size;}
function rqKey(x){return x&&typeof x==="object"?(x.k||"")+"|"+x.wi+"|"+(x.m||x.t||""):String(x);}
function rqFirst(key,queue){const f=new Set((S.rqf||{})[key]||[]);if(!f.size)return queue;return queue.filter(x=>f.has(rqKey(x))).concat(queue.filter(x=>!f.has(rqKey(x))));}
function rqDone(key){if(S.rqf&&S.rqf[key]){delete S.rqf[key];}}
let RQ_OKN=null;
function rqEnd(name,back,key,okN){
  if(key){S.rqf=S.rqf||{};S.rqf[key]=[...RQL].map(rqKey);save();}
  RQ_OKN=okN==null?null:okN;
  app.querySelector("#pane")?($("#pane").innerHTML=rqEndHtml(name)):(app.innerHTML=rqEndHtml(name));
  $("#bk").onclick=back||(()=>go({...V,run:false}));
}
function rqEndHtml(name){
  return '<div class="paper result" style="margin-top:16px"><div class="badgebig">👍</div><div style="font-size:20px;font-weight:800">做得很好！'+name+"這一輪先到這裡</div>"+
    '<p style="color:var(--soft);font-size:14px;margin-top:8px">'+(RQ_OKN!=null?"答對 "+RQ_OKN+" 題。":"")+"有 "+RQL.size+" 題還不熟，已經放進錯題本，下次考的時候會先考它。<br>先去休息一下或練別的吧！</p></div>"+
    '<div class="row"><button class="btn gold" id="bk">回到列表</button></div>';
}
/* 單字：記下「哪個字的哪種題型」錯過，複習時錯的題型先出 */
function qwAdd(d,type){if(!d||!d.w||!type)return;S.qw=S.qw||{};const k=d.w.toLowerCase()+"|"+type;S.qw[k]=(S.qw[k]||0)+1;}
function qwN(w,type){return (S.qw||{})[String(w).toLowerCase()+"|"+type]||0;}
function missType(m){
  let best=null,n=0;ALL_TYPES.forEach(t=>{const c=qwN(m.w,t);if(c>n){n=c;best=t;}});
  if(best&&!(best==="listen"&&!("speechSynthesis" in window)))return best;
  return shuffle(ALL_TYPES)[0];
}
function missRound(list){
  const N=Math.min(list.length,tRoundN("miss",8,25));
  /* 期末考範圍（W10–15）的字先練，再來錯最多次的 */
  const ex=typeof exWordSet==="function"?exWordSet():new Set(),e=m=>ex.has(String(m.w).toLowerCase())?1:0;
  return shuffle(list.slice().sort((a,b)=>e(b)-e(a)||(b.n||0)-(a.n||0)||(a.streak||0)-(b.streak||0)).slice(0,N));
}
function mixedPrio(q,l){
  const mw=new Set(Object.keys(S.miss||{}));
  const sc=x=>{const d=l.words[x.wi];return qwN(d.w,x.type)*3+(mw.has(d.w.toLowerCase())?1:0);};
  return q.map((x,i)=>({x,i,s:sc(x)})).sort((a,b)=>b.s-a.s||a.i-b.i).map(o=>o.x);
}

/* ---------- 單字混合複習：一輪一輪來，每輪約 10 分鐘，錯的先出 ---------- */
function runMixed(l){
  const p=P(l.id);
  if(p.mixedDone)return mixedFree();
  if(!p.mixedQueue||!p.mixedQueue.length){p.mixedQueue=mixedPrio(buildMixedQueue(l),l);p.mixedTotal=p.mixedQueue.length;save();}
  const N=Math.min(p.mixedQueue.length,tRoundN("w:",10,30));
  let asked=0,ok1=0;rqReset();
  step();
  function step(){
    if(!p.mixedQueue.length){
      p.mixedDone=true;p.mixedQueue=[];save();
      $("#pane").innerHTML='<div class="paper result" style="margin-top:16px"><div class="badgebig">🔀</div>'+
        '<div style="font-size:21px;font-weight:800">混合複習全部答對！</div>'+
        '<p class="muted" style="color:var(--soft);margin-top:6px">全課單字綜合複習已經完全掌握。</p></div>'+
        '<div class="row"><button class="btn gold" id="bk">回到複習列表</button></div>';
      $("#bk").onclick=()=>go({...V});toast("混合複習全對，完成！🎉");return;
    }
    if(asked>=N){
      $("#pane").innerHTML='<div class="paper result" style="margin-top:16px"><div class="badgebig">✅</div>'+
        '<div style="font-size:21px;font-weight:800">這一輪完成！</div>'+
        '<div class="score">'+ok1+"<span> / "+asked+"</span></div>"+
        '<p style="color:var(--soft);font-size:14px;margin-top:6px">混合複習還剩 '+p.mixedQueue.length+" 題，下次繼續（錯的題目會先出）。</p></div>"+
        '<div class="row"><button class="btn" id="bk">回到複習列表</button><button class="btn gold" id="again">再一輪（約 '+tEst(Math.min(N,p.mixedQueue.length),"w:")+" 分鐘）</button></div>";
      $("#bk").onclick=()=>go({...V});$("#again").onclick=()=>runMixed(l);return;
    }
    const item=p.mixedQueue[0],d=l.words[item.wi];
    $("#pane").innerHTML='<div class="qhead"><span>混合複習 · 這一輪 '+(asked+1)+" / "+N+'</span><span>全部還剩 '+p.mixedQueue.length+" 題</span></div>"+
      '<div class="bar" style="margin-bottom:12px"><i style="width:'+(asked/N*100)+'%"></i></div><div id="qbox"></div>';
    renderQ(buildQ(d,item.type,l.words,item.sIdx),d,ok=>{
      p.mixedQueue.shift();asked++;
      if(ok)ok1++;
      else{addMiss(d);
        if(rqOK(item)){p.mixedQueue.splice(Math.min(p.mixedQueue.length,2),0,item);toast("答錯了，這題等一下再考");}
        else{p.mixedQueue.splice(Math.max(0,Math.min(p.mixedQueue.length,N-asked)),0,item);toast("這題下一輪先考");}}
      save();step();
    });
  }
  function mixedFree(){
    const all=mixedPrio(shuffle(buildMixedQueue(l)),l),N2=Math.min(all.length,tRoundN("w:",10,30)),queue=all.slice(0,N2);
    let i=0,score=0;fstep();
    function fstep(){
      if(i>=queue.length){
        $("#pane").innerHTML='<div class="paper result" style="margin-top:16px"><div class="badgebig">🔀</div>'+
          '<div class="score">'+score+"<span>/"+queue.length+"</span></div>"+
          '<p style="color:var(--soft);font-size:14px;margin-top:8px">已經完全掌握過混合複習了，這是額外練習（錯過的題型先出），不影響進度。</p></div>'+
          '<div class="row"><button class="btn gold" id="bk">回到複習列表</button></div>';
        $("#bk").onclick=()=>go({...V});return;
      }
      const item=queue[i],d=l.words[item.wi];
      $("#pane").innerHTML='<div class="qhead"><span>混合複習（加練）· 第 '+(i+1)+" / "+queue.length+' 題</span><span>答對 <b>'+score+"</b></span></div>"+
        '<div class="bar" style="margin-bottom:12px"><i style="width:'+(i/queue.length*100)+'%"></i></div><div id="qbox"></div>';
      renderQ(buildQ(d,item.type,l.words,item.sIdx),d,ok=>{if(ok)score++;else addMiss(d);i++;fstep();});
    }
  }
}

/* ---------- 家長：複習時間紀錄 ---------- */
const TT_WD="日一二三四五六";
function ttFmt(sec){const m=Math.round(sec/60);return m<60?m+" 分":Math.floor(m/60)+" 小時 "+(m%60)+" 分";}
function ttHM(t){const d=new Date(t);return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");}
function ttMD(t){const d=new Date(t);return (d.getMonth()+1)+"/"+d.getDate()+"（"+TT_WD[d.getDay()]+"）";}
function ttDay0(t){const d=new Date(t);return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();}
function ttSessions(days){const t=TL(),since=days?ttDay0(Date.now())-(days-1)*864e5:0;return Object.values(t.s).filter(s=>s.a>=30&&s.s>=since).sort((a,b)=>b.s-a.s);}
function ttLab(u){return TL().lab[u]||u;}
function ttAgg(ss){
  const U={},X={};
  ss.forEach(s=>{
    Object.keys(s.u||{}).forEach(u=>{const o=U[u]||(U[u]={s:0,n:0,last:0});o.s+=s.u[u];o.n++;o.last=Math.max(o.last,s.e);});
    Object.keys(s.x||{}).forEach(k=>{const x=s.x[k],o=X[k]||(X[k]={s:0,q:0,v:0});o.s+=x.s;o.q+=x.q;o.v+=Math.max(1,x.v);});
  });
  return {U,X};
}
function ttHomeLine(){
  const ss=ttSessions(1);if(!ss.length)return "";
  const sec=ss.reduce((a,s)=>a+s.a,0),first=ss[ss.length-1].s;
  return '<button class="tile" id="htime" style="margin:10px 0 4px;background:#E9F7EF"><div class="h"><b>⏱️ 今天複習 '+ttFmt(sec)+"</b><span>"+ttHM(first)+" 開始</span></div>"+
    '<div class="sub" style="margin-bottom:0">'+ss.length+" 次 · 點這裡看每個單元花多少時間</div></button>";
}
function renderTime(){
  setTop("⏱️ 複習時間",true);
  const t=TL(),tgt=ttTarget()/60,all=ttSessions(0),wk=ttSessions(7),td=ttSessions(1),two=ttSessions(14);
  const sum=a=>a.reduce((x,s)=>x+s.a,0);
  let h="<h2>複習時間紀錄</h2>"+
    '<p class="muted">網頁開著、90 秒內有作答或點擊才算時間；超過 15 分鐘沒動作，就算下一次複習。</p>'+
    '<div class="paper"><div class="vbstat" style="display:flex;gap:8px">'+
    [["今天",sum(td)],["最近 7 天",sum(wk)],["平均每次",wk.length?sum(wk)/wk.length:0]].map(x=>'<div style="flex:1;text-align:center;background:rgba(36,28,26,.05);border-radius:10px;padding:8px 2px"><b style="display:block;font-size:18px;color:var(--ink)">'+ttFmt(x[1])+'</b><span style="font-size:12px;color:var(--soft)">'+x[0]+"</span></div>").join("")+"</div>";
  /* 最近 7 天每天 */
  const d0=ttDay0(Date.now());let bars="";
  for(let i=6;i>=0;i--){const a=d0-i*864e5,b=a+864e5,sec=all.filter(s=>s.s>=a&&s.s<b).reduce((x,s)=>x+s.a,0);
    bars+='<div class="ttbar"><span>'+ttMD(a)+'</span><i style="width:'+Math.min(100,sec/60/60*100)+'%;'+(sec?"":"display:none")+'"></i><b>'+(sec?ttFmt(sec):"—")+"</b></div>";}
  h+='<div style="margin-top:10px">'+bars+"</div></div>";
  /* 設定：一輪多久 */
  h+='<div class="paper" style="margin-top:12px"><div style="font-weight:800;color:var(--ink);margin-bottom:4px">每一輪的目標時間</div>'+
    '<p style="font-size:13px;color:var(--soft);margin:0 0 8px">混合複習、錯題本等練習會依千賦實際每題花的秒數，自動決定一輪幾題，做完一輪就停，不會一直寫不完。</p>'+
    '<div class="tndial" style="margin:0;flex-wrap:nowrap">'+[6,8,10,12,15].map(m=>'<button class="tnd'+(m===tgt?" on":"")+'" style="min-width:0;padding:10px 2px" data-tmin="'+m+'">'+m+" 分</button>").join("")+"</div>"+
    '<p style="font-size:13px;color:var(--ink);margin:8px 0 0">目前一輪：單字混合複習 '+tRoundN("w:",10,30)+" 題、單字錯題本 "+tRoundN("miss",8,25)+" 字、文法錯題 "+tRoundN("g:",6,15)+" 題、動詞錯題 "+Math.max(5,Math.min(10,Math.round(tRoundN("verbs",10,20)/2)))+" 字</p>"+
    '<p style="font-size:13px;color:var(--soft);margin:8px 0 0">目前每題平均：單字 '+(ttSecPerQ("w:")?Math.round(ttSecPerQ("w:"))+" 秒":"資料還不夠")+"、文法 "+(ttSecPerQ("g:")?Math.round(ttSecPerQ("g:"))+" 秒":"資料還不夠")+"、動詞三態 "+(ttSecPerQ("verbs")?Math.round(ttSecPerQ("verbs"))+" 秒":"資料還不夠")+"</p></div>";
  /* 每次複習 */
  h+='<h3 style="margin-top:18px">🕘 每次複習（何時開始、多久、做了什麼）</h3>';
  if(!all.length)h+='<div class="empty">還沒有紀錄<br>千賦下次打開網站練習，就會開始記錄</div>';
  h+=all.slice(0,30).map(s=>{const us=Object.keys(s.u||{}).filter(u=>u!=="menu"&&s.u[u]>=30).sort((a,b)=>s.u[b]-s.u[a]);
    return '<div class="item"><div class="top"><b>'+ttMD(s.s)+" "+ttHM(s.s)+"–"+ttHM(s.e)+"</b><i>"+ttFmt(s.a)+"</i></div>"+
      "<p>"+(us.length?us.slice(0,4).map(u=>ttLab(u)+" "+ttFmt(s.u[u])).join("、"):"只有瀏覽選單")+(s.q?" ｜ 答 "+s.q+" 題，對 "+Math.round(s.k/s.q*100)+"%":"")+"</p></div>";}).join("");
  /* 各單元 */
  const A=ttAgg(all);
  const us=Object.keys(A.U).filter(u=>u!=="menu"&&A.U[u].s>=60).sort((a,b)=>A.U[b].s-A.U[a].s);
  if(us.length){
    h+='<h3 style="margin-top:18px">📚 各單元累計</h3><div class="paper"><table class="tttab"><tr><th>單元</th><th>總時間</th><th>次數</th><th>平均每次</th><th>最近</th></tr>'+
      us.map(u=>{const o=A.U[u];return "<tr><td>"+ttLab(u)+"</td><td>"+ttFmt(o.s+(t.old[u]||0))+"</td><td>"+o.n+"</td><td>"+ttFmt(o.s/o.n)+"</td><td>"+ttMD(o.last).replace(/（.）/,"")+"</td></tr>";}).join("")+"</table></div>";
  }
  /* 各活動：一輪多久、每題幾秒 */
  const xs=Object.keys(A.X).filter(k=>k.indexOf("menu|")!==0&&A.X[k].s>=60).sort((a,b)=>A.X[b].s-A.X[a].s).slice(0,30);
  if(xs.length){
    h+='<h3 style="margin-top:18px">⏳ 每一種練習：做一次多久？（用來調整設計）</h3><p class="muted">目標一輪約 '+tgt+" 分鐘。⚠️ 偏長＝平均一次超過 "+Math.round(tgt*1.5*10)/10+" 分鐘；💨 偏短＝不到 "+Math.round(tgt*0.25*10)/10+" 分鐘就結束。</p>"+
      '<div class="paper"><table class="tttab"><tr><th>練習</th><th>平均一次</th><th>每題</th><th>次數</th></tr>'+
      xs.map(k=>{const o=A.X[k],u=k.split("|")[0],act=k.slice(u.length+1),per=o.s/o.v;
        const flag=o.q>0&&per>tgt*90?" ⚠️ 偏長":o.q>0&&per<tgt*15?" 💨 偏短":"";
        return "<tr><td>"+ttLab(u)+"<br><i>"+act+"</i></td><td>"+ttFmt(per)+flag+"</td><td>"+(o.q?Math.round(o.s/o.q)+" 秒":"—")+"</td><td>"+o.v+"</td></tr>";}).join("")+"</table></div>";
  }
  h+='<div class="row"><button class="btn gold" id="ttcopy">📋 複製最近 14 天摘要（貼給 Claude 調整用）</button></div><textarea class="rc-ta hide" id="ttta" readonly></textarea>';
  app.innerHTML=h;
  app.querySelectorAll("[data-tmin]").forEach(b=>b.onclick=()=>{TL().cfg.min=+b.dataset.tmin;save();toast("每一輪目標改成 "+b.dataset.tmin+" 分鐘");renderTime();});
  $("#ttcopy").onclick=()=>{
    const A2=ttAgg(two),s2=two;
    let txt="千賦複習時間摘要（最近 14 天，至 "+ttMD(Date.now())+"）\n總計 "+ttFmt(sum(s2))+"，"+s2.length+" 次，平均每次 "+ttFmt(s2.length?sum(s2)/s2.length:0)+"；每輪目標 "+tgt+" 分\n";
    txt+="\n[每次] "+s2.slice(0,20).map(s=>ttMD(s.s)+ttHM(s.s)+" "+ttFmt(s.a)+(s.q?"/"+s.q+"題":"")).join("；")+"\n";
    txt+="\n[單元] "+Object.keys(A2.U).filter(u=>u!=="menu"&&A2.U[u].s>=60).sort((a,b)=>A2.U[b].s-A2.U[a].s).map(u=>ttLab(u)+" "+ttFmt(A2.U[u].s)+"/"+A2.U[u].n+"次").join("；")+"\n";
    txt+="\n[練習] "+Object.keys(A2.X).filter(k=>k.indexOf("menu|")!==0&&A2.X[k].s>=60).sort((a,b)=>A2.X[b].s-A2.X[a].s).slice(0,25).map(k=>{const o=A2.X[k],u=k.split("|")[0];return ttLab(u)+"·"+k.slice(u.length+1)+" 一輪"+ttFmt(o.s/o.v)+(o.q?" 每題"+Math.round(o.s/o.q)+"秒":"")+" ×"+o.v;}).join("；");
    const ta=$("#ttta");ta.value=txt;ta.classList.remove("hide");ta.focus();ta.select();
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(()=>toast("已複製，可以貼給 Claude")).catch(()=>toast("請長按文字手動複製"));
    else toast("請長按文字手動複製");
  };
}
