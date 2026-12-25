/* ==================== 寫作小鎮 Writing（12/29 期末考） ====================
   八棟樓一棟接一棟：①句點車站 ②襪子工廠 ③動詞車庫 ④心情咖啡館 ⑤八層大樓 ⑥紅筆偵探社 ⑦造句工地 → 🎫 通行證考試 → ⑧作文考場
   進度：S.prog.wr = {b:{棟:{d:完成時間,n:次數,best}}, miss:{題:{n,k,t,f}}, t:{best,tries,last}, g:{題目:{s:[8句],n,d}}, es:{時間:作文}, draft} ；分數進 S.vhist（lid wr1229） */
const WR_LID="wr1229",WR_ROUND=8;
let WR_TOK=0;
function WP(){
  S.prog=S.prog||{};const p=S.prog.wr||(S.prog.wr={});
  p.b=p.b||{};p.miss=p.miss||{};p.t=p.t||{best:0,tries:0,last:[]};if(!Array.isArray(p.t.last))p.t.last=[];p.g=p.g||{};p.es=p.es||{};
  return p;
}
function wrDays(){const t=new Date();t.setHours(0,0,0,0);return Math.round((WR_EXAM-t)/864e5);}
function wrDone(i){
  const p=WP();
  if(i<6)return !!(p.b[i]&&p.b[i].d);
  if(i===6)return Object.keys(p.g).some(k=>p.g[k].n);
  return Object.keys(p.es).length>0;
}
function wrFree(){return wrDays()<=1;} /* 考試前一天起全部打開，不會被鎖住 */
function wrOpen(i){if(i===0||wrDone(i)||wrFree())return true;if(i===7)return wrPass();return wrDone(i-1);}
function wrPass(){return WP().t.best>=90;}
function wrTestOpen(){return wrFree()||[0,1,2,3,4,5].every(wrDone);}
function wrActive(){const m=WP().miss;return Object.keys(m).filter(id=>WRQ[id]&&m[id].t>(m[id].f||0));}
function wrMiss(id,ok){
  const p=WP(),now=Date.now();let m=p.miss[id];
  if(!ok){m=m||(p.miss[id]={n:0,k:0,t:0,f:0});m.n++;m.k=0;m.t=now;}
  else if(m&&m.t>(m.f||0)){m.k=(m.k||0)+1;if(m.k>=2)m.f=now;}
  save();
}
function wrPct(){let n=0;for(let i=0;i<8;i++)if(wrDone(i))n++;return (n+(wrPass()?1:0))/9;}
function wrNext(){
  for(let i=0;i<7;i++)if(!wrDone(i))return {b:i};
  if(!wrPass())return wrActive().length?{drill:1}:{test:1};
  return {b:7};
}
function wrPlan(){
  const d=wrDays();
  if(d<0)return ["",[]];
  if(d===0)return ["今天考試！看一次小抄就好，加油 💪",[]];
  if(d===1)return ["明天考試！寫 1 篇模擬考，再看一次小抄，早點睡",[7]];
  /* 前 7 棟平均分到 12/27 以前；今天的目標定下來就不變 */
  const p=WP(),left=[0,1,2,3,4,5,6].filter(i=>!wrDone(i));
  if(!p.plan||p.plan.d!==d)p.plan={d:d,to:left.length?left[Math.min(left.length,Math.ceil(left.length/Math.max(1,d-2)))-1]:-1,fr:left.length?left[0]:0};
  const a=p.plan.fr,b=p.plan.to;
  if(b<0)return ["今天的目標：🎫 通行證考試 ＋ 寫 1 篇模擬考",[7]];
  let m=0;const L=[];for(let i=a;i<=b;i++){L.push(i);m+=WR_B[i].min;}
  return ["今天的目標：蓋好第 "+(a+1)+(b>a?"～"+(b+1):"")+" 棟（約 "+m+" 分鐘，可以分兩次）",L];
}
/* ---------- 小鎮夜景 ---------- */
const WR_COL=["#F2604C","#5AA9E6","#3FBF8F","#F5A443","#9B7BE8","#E8739B","#59C2C9","#F5C243"];
function wrTown(){
  const H=[52,66,58,74,104,80,70,116],nx=wrNext().b;let x=6,s="";
  for(let i=0;i<30;i++)s+='<circle cx="'+((i*73+17)%360)+'" cy="'+((i*31+7)%62)+'" r="'+(i%3?0.7:1.2)+'" fill="#fff" opacity="'+(0.25+(i%4)*.15)+'"/>';
  s+='<circle cx="326" cy="24" r="12" fill="#FFF1C9"/><circle cx="331" cy="20" r="11" fill="#2A1D55"/>';
  for(let i=0;i<8;i++){
    const w=38,h=H[i],y=146-h,on=wrDone(i),now=nx===i,c=WR_COL[i];
    s+='<g class="wrb'+(on?" on":now?" now":"")+'">';
    if(on){
      s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="'+c+'"/>';
      if(i%4===0)s+='<path d="M'+(x-3)+" "+y+"L"+(x+w/2)+" "+(y-15)+"L"+(x+w+3)+" "+y+'Z" fill="#FFFCF3"/>';
      else if(i%4===1)s+='<rect x="'+(x+w-13)+'" y="'+(y-14)+'" width="8" height="14" fill="'+c+'"/><rect x="'+(x-2)+'" y="'+(y-3)+'" width="'+(w+4)+'" height="4" fill="#FFFCF3"/>';
      else if(i%4===2)s+='<path d="M'+x+" "+y+"a"+(w/2)+" 13 0 0 1 "+w+' 0Z" fill="#FFFCF3"/>';
      else s+='<rect x="'+(x+7)+'" y="'+(y-8)+'" width="'+(w-14)+'" height="8" fill="#FFFCF3"/><path d="M'+(x+w/2)+" "+(y-8)+'v-13" stroke="#FFFCF3" stroke-width="2"/>';
      for(let r=0;r*14+10<h-20;r++)for(let k=0;k<2;k++)s+='<rect x="'+(x+7+k*15)+'" y="'+(y+9+r*14)+'" width="9" height="8" rx="1" fill="'+((r+k+i)%4?"#FFE9A0":"#FFF8DC")+'"/>';
      s+='<rect x="'+(x+w/2-5)+'" y="133" width="10" height="13" fill="#2A1E05" opacity=".55"/>';
    }else{
      s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="'+(now?"rgba(245,194,67,.12)":"rgba(255,255,255,.04)")+'" stroke="'+(now?"#F5C243":"rgba(255,255,255,.28)")+'" stroke-width="'+(now?2:1)+'" stroke-dasharray="4 4"/>';
      if(now)s+='<text x="'+(x+w/2)+'" y="'+(y+h/2+7)+'" font-size="20" text-anchor="middle">🏗️</text>';
    }
    s+='<text x="'+(x+w/2)+'" y="163" font-size="12" font-weight="800" text-anchor="middle" fill="'+(on||now?"#F5C243":"rgba(255,255,255,.55)")+'">'+(i+1)+"</text></g>";x+=44;
  }
  return '<svg class="wrtown" viewBox="0 0 360 170" role="img" aria-label="寫作小鎮，蓋好 '+[0,1,2,3,4,5,6,7].filter(wrDone).length+' 棟"><rect y="146" width="360" height="3" fill="rgba(255,255,255,.35)"/>'+s+"</svg>";
}
function wrTile(id){
  const d=wrDays();if(d<0)return "";
  const n=wrNext(),t=n.b!==undefined?"下一棟："+WR_B[n.b].ic+" "+WR_B[n.b].name:n.drill?"先練錯題，再考 🎫 通行證":"🎫 通行證考試";
  return '<button class="tile wrtile" id="'+id+'"><div class="h"><b>✍️ 寫作 Writing 期末考</b><span>'+(d===0?"今天考！":"還有 "+d+" 天")+"</span></div>"+
    '<div class="sub" style="margin-bottom:6px">12/29（二）第 2 節 · '+t+'</div><div class="bar"><i style="width:'+pct(wrPct())+'%"></i></div></button>';
}
/* ---------- 頁面入口 ---------- */
const WR_ACT={home:"首頁",b:"蓋樓",drill:"錯題加練",test:"通行證考試",guide:"造句工地",mock:"作文考場",es:"看作文",tip:"小抄"};
function wrGo(m,o){go(Object.assign({n:"wr",m:m,run:m!=="home"&&m!=="es"&&m!=="tip"},o||{}));}
function wrBack(){
  if(TEST_LOCK||!V.m||V.m==="home"){go({n:!V.m||V.m==="home"?"home":"wr"});return;}
  go({n:"wr"});
}
function renderWr(){
  WR_TOK++;
  const m=V.m||"home";
  setTop(m==="b"?WR_B[V.b].ic+" "+WR_B[V.b].name:m==="home"?"✍️ 寫作小鎮":"寫作 · "+WR_ACT[m],true);
  ({home:wrHome,b:()=>wrBuild(V.b),drill:wrDrill,test:wrTest,guide:wrGuide,mock:wrMock,es:()=>wrEssay(V.id),tip:wrTip})[m]();
}
function wrHome(){
  const p=WP(),d=wrDays(),nx=wrNext(),act=wrActive().length,plan=wrPlan();
  const goNext=()=>nx.b!==undefined?wrGoB(nx.b):nx.drill?wrGo("drill"):wrGo("test");
  const label=nx.b!==undefined?(nx.b===7?"🏆 寫一篇模擬考":"🏗️ 蓋第 "+(nx.b+1)+" 棟："+WR_B[nx.b].name):nx.drill?"🔁 先練 "+Math.min(act,WR_ROUND)+" 題錯題":"🎫 考通行證（20 題）";
  let h=wrTown()+(d>=0?'<div class="wrcount">'+(d===0?"今天考試！":"離寫作考試還有 <b>"+d+"</b> 天")+"</div>":"")+
    (plan[0]?'<div class="wrplan">'+(plan[1].length&&plan[1].every(wrDone)?"🎉 今天的目標完成了！可以休息，也可以多蓋一棟":"🎯 "+plan[0])+"</div>":"")+
    '<div class="row"><button class="btn gold wrgo" id="wrnx">'+label+"</button></div>";
  h+='<details class="paper wrwhy"><summary>📊 上次 83 分，只差在哪裡？</summary>'+
    '<div class="wrb4"><div><b>你已經很會的 👍</b><br>大綱 10/10、標題 5/5、切題 20/20、結構 20/20</div>'+
    '<div class="r"><b>要搶回來的 17 分</b></div>'+
    [["句點、大寫、文法","2 / 10","第 1、2、3、6 棟"],["用 5 個字表的字","4 / 10","第 4 棟"],["寫 when 和 why","18 / 20","第 5 棟"],["字和字中間空開","4 / 5","寫字時注意"]].map(x=>'<div class="wrl"><span>'+x[0]+"</span><i>"+x[1]+"</i><em>"+x[2]+"</em></div>").join("")+"</div></details>";
  h+='<div class="stops wrstops">';
  WR_B.forEach((b,i)=>{
    if(i===7)h+=wrTestTile();
    const on=wrDone(i),op=wrOpen(i),st=!on&&p.cur&&p.cur.b===i&&p.cur.ok.length?"🏗️ 蓋到一半":on?(i===7?"最高 "+wrBestEs()+" 分":i===6?"✓ 寫了 "+Object.values(p.g).filter(g=>g.n).length+" 篇":"✓ 蓋好了"):op?"約 "+b.min+" 分":"🔒";
    h+='<div class="stop '+(on?"done":op?"open":"")+'"><div class="dot">'+(on?"✓":i+1)+"</div>"+
      (op?'<button class="tile" data-b="'+i+'">':'<div class="tile lock" data-lk="'+i+'">')+'<div class="h"><b>'+b.ic+" "+b.name+"</b><span>"+st+'</span></div><div class="sub" style="margin-bottom:0">'+b.goal+"</div>"+(op?"</button>":"</div>")+"</div>";
  });
  h+="</div>"+
    (act?'<button class="tile" id="wrdr" style="background:#FFE3DE;margin-top:6px"><div class="h"><b>🔁 寫作錯題</b><span>'+act+' 題</span></div><div class="sub" style="margin-bottom:0">一輪最多 '+WR_ROUND+" 題，答對 2 次就會了</div></button>":"")+
    '<div class="row"><button class="btn" id="wrtip">📜 考前小抄</button><button class="btn" id="wrsc">📊 成績紀錄</button></div>';
  const es=Object.keys(p.es).sort((a,b)=>b-a);
  if(es.length)h+='<h3 style="margin-top:20px">📄 我寫過的作文</h3>'+es.slice(0,12).map(k=>{const e=p.es[k],T=wrT(e.topic),dt=new Date(+k);
    return '<button class="wrow" data-es="'+k+'"><b>'+T.ic+" "+T.name+"</b><i>"+(dt.getMonth()+1)+"/"+dt.getDate()+(e.rev?" 訂正版":"")+'</i><span style="margin-left:auto;font-weight:800">'+e.score+" 分</span></button>";}).join("");
  h+='<div id="wrhist" class="hide">'+vHistFor(WR_LID)+"</div>";
  app.innerHTML=h;
  $("#wrnx").onclick=goNext;
  app.querySelectorAll("[data-b]").forEach(t=>t.onclick=()=>wrGoB(+t.dataset.b));
  app.querySelectorAll("[data-lk]").forEach(t=>t.onclick=()=>toast(+t.dataset.lk===7?"先拿到 🎫 通行證（90 分）":"先蓋好前一棟，這棟就會打開"));
  if($("#wrts"))$("#wrts").onclick=()=>wrGo("test");
  if($("#wrdr"))$("#wrdr").onclick=()=>wrGo("drill");
  $("#wrtip").onclick=()=>wrGo("tip");
  $("#wrsc").onclick=()=>{$("#wrhist").classList.toggle("hide");if(!$("#wrhist").classList.contains("hide"))$("#wrhist").scrollIntoView({behavior:"smooth"});};
  app.querySelectorAll("[data-es]").forEach(t=>t.onclick=()=>wrGo("es",{id:t.dataset.es}));
}
function wrBestEs(){return Math.max(0,...Object.values(WP().es).map(e=>e.score||0));}
function wrTestTile(){
  const p=WP(),op=wrTestOpen(),ok=wrPass();
  return '<div class="stop '+(ok?"done":op?"open":"")+'"><div class="dot">🎫</div>'+(op?'<button class="tile" id="wrts" style="background:#FFF1C9">':'<div class="tile lock">')+
    '<div class="h"><b>🎫 通行證考試</b><span>'+(p.t.tries?"最高 "+p.t.best+" 分":op?"20 題":"🔒")+'</span></div><div class="sub" style="margin-bottom:0">'+(op?"90 分拿到通行證，打開作文考場":"蓋好前 6 棟就能考")+"</div>"+(op?"</button>":"</div>")+"</div>";
}
function wrGoB(i){if(i===6)return wrGo("guide");if(i===7)return wrGo("mock");wrGo("b",{b:i});}
function wrFirst(){return [[["第 5 句","A special thing people do is …"],"special"],[["第 6 句","… because it is fun."],"fun"],[["第 7 句","People feel excited and cheerful."],"excited、cheerful"],[["第 8 句","I feel lucky because … is wonderful."],"lucky、wonderful"]];}
/* ---------- 小抄 ---------- */
function wrTip(){
  app.innerHTML='<div class="paper" style="margin-top:14px"><h3>🏢 八層樓（換什麼題目都一樣）</h3>'+WR_FLOORS.map((f,i)=>'<div class="wrfl"><b>'+(i+1)+"</b><div>"+f.ic+" "+f.zh+'<div class="en">'+f.f+"</div></div></div>").join("")+"</div>"+
    '<div class="paper" style="margin-top:12px"><h3>📋 字表 5 個字放這裡</h3>'+wrFirst().map(x=>'<div class="wrl"><span>'+x[0][0]+"</span><i style=\"flex:2;text-align:left\">"+x[0][1]+"</i></div>").join("")+"</div>"+
    '<div class="paper" style="margin-top:12px"><h3>✈️ 先看題目！</h3><div class="en">每年都過的節日 → 現在式（celebrate、eat、is）<br>去過的那一次（My First Trip）→ 過去式（went、ate、was）</div></div>'+
    '<div class="paper" style="margin-top:12px"><h3>🔍 最後 3 分鐘檢查</h3><ol class="wrck">'+WR_CK.map(x=>"<li>"+x+"</li>").join("")+"</ol></div>"+
    '<div class="row"><button class="btn gold" id="wrh">回小鎮</button></div>';
  $("#wrh").onclick=()=>go({n:"wr"});
}
const WR_CK=["第一行有往右縮排","數一數：有 8 句嗎？","每一句最後都有句點","每一句開頭、節日名字都大寫","兩個以上的東西有加 s","用了 5 個字表的字","有寫 when（時間）和 why（because）"];
/* ---------- 小動畫課 ---------- */
function wrLesson(b,done){
  const L=b.les||[];let i=0;const tok=WR_TOK;
  const show=()=>{
    if(tok!==WR_TOK)return;
    const s=L[i];
    app.innerHTML='<div class="wrdots">'+L.map((_,k)=>'<i class="'+(k<=i?"on":"")+'"></i>').join("")+"</div>"+
      '<div class="paper wrles"><div class="wrstage">'+s.h+'</div><p class="wrsay">'+s.say+"</p></div>"+
      '<div class="row"><button class="btn slim" id="wrv" aria-label="唸給我聽">🔊</button><button class="btn gold" id="wrn">'+(i<L.length-1?"下一步":"開始蓋樓！")+"</button></div>";
    const tw=app.querySelector(".wrtower");
    if(tw)tw.innerHTML=WR_FLOORS.map((f,k)=>'<div style="animation-delay:'+(k*.28)+'s">'+(k+1)+" "+f.ic+" "+f.zh+"</div>").reverse().join("");
    $("#wrv").onclick=()=>sayZh(s.say);
    $("#wrn").onclick=()=>{try{speechSynthesis.cancel();}catch(e){}i++;if(i<L.length)show();else done();};
  };
  show();
}
/* ---------- 一題一題 ---------- */
const wrShow=s=>tokenize(s,[]);
function wrEnd(q,ok,html,cb){
  $("#toast").classList.remove("show");
  tAns(ok);wrMiss(q.id,ok);
  const full=q.good?[].concat(q.good)[0]:q.s?q.s.replace("___",q.o?q.o[0]:""):"";
  if(full&&/[A-Za-z]/.test(full))say(full);
  $("#vd").innerHTML='<div class="verdict '+(ok?"ok":"no")+'"><strong>'+(ok?["答對了！","漂亮！","太棒了！","完全正確！"][Math.floor(Math.random()*4)]:"差一點！看這裡 👇")+"</strong>"+
    (full?'<div class="wrfull">'+wrShow(full)+' <button class="wksay" id="wrsp" aria-label="唸一次">🔊</button></div>':"")+(html||"")+
    (q.zh?'<div class="wrzh">'+q.zh+"</div>":"")+(q.why?'<div class="wrwy">💡 '+q.why+"</div>":"")+"</div>"+
    '<div class="row"><button class="btn gold" id="nx">繼續</button></div>';
  if($("#wrsp"))$("#wrsp").onclick=()=>say(full);
  $("#nx").onclick=()=>cb(ok);
  try{$("#nx").focus({preventScroll:true});const r=$("#nx").getBoundingClientRect(),lim=innerHeight-(document.querySelector("nav")||{offsetHeight:0}).offsetHeight-12;
    if(r.bottom>lim)window.scrollBy({top:r.bottom-lim,behavior:"smooth"});}catch(e){}
}
const WR_INS={cut:"句子黏在一起了！點一個字，在它後面放句點",cap:"點出要大寫的字",pick:"選對的",spot:"點出錯的字，再改對",order:"照順序點，排成一句",type:"把這句改對，打出來",stack:"照順序，從第 1 層蓋到第 8 層",fix:"🔍 點出錯的地方，改成對的"};
function wrAsk(q,cb,test){
  const box=$("#qbox");
  box.innerHTML='<div class="paper wrq"><p class="qtype">'+(q.mine&&!test?'<span class="wrmine">📌 你上次作文的錯</span>':"")+WR_INS[q.k]+'</p><div id="wrc"></div></div><div id="wra"></div><div id="vd"></div>';
  const c=$("#wrc"),a=$("#wra");
  const btn=(t,f)=>{a.innerHTML='<div class="row"><button class="btn gold" id="wrok">'+t+"</button></div>";$("#wrok").onclick=f;};
  const fin=(ok,html)=>{a.innerHTML="";box.querySelectorAll(".wrq button").forEach(b=>b.disabled=true);wrEnd(q,ok,html,cb);};
  const opts=(o,right,f)=>{a.innerHTML='<div class="opts">'+shuffle(o.slice()).map(x=>'<button class="opt" data-o="'+x.replace(/"/g,"&quot;")+'">'+x+"</button>").join("")+"</div>";
    let lk=false;a.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{if(lk)return;lk=true;const ok=b.dataset.o===right;
      a.querySelectorAll(".opt").forEach(z=>{z.disabled=true;if(z.dataset.o===right)z.classList.add("right");else if(z===b)z.classList.add("wrong");});f(ok);});};
  if(q.k==="pick"){
    c.innerHTML=q.q?'<p class="qtext" style="font-size:18px">'+q.q+"</p>":'<p class="qtext">'+q.s.replace("___",'<span class="gap">＿＿＿</span>')+"</p>";
    opts(q.o,q.o[0],ok=>{wrEnd(q.q?Object.assign({},q,{s:"",good:/^[A-Z].*[.]$/.test(q.o[0])?q.o[0]:""}):q,ok,"",cb);});
  }else if(q.k==="cut"){
    const w=q.s.split(" "),ends=new Set();w.forEach((x,i)=>{if(/\.$/.test(x))ends.add(i);});
    const bare=w.map((x,i)=>{x=x.replace(/\.$/,"");return (i===0||ends.has(i-1))&&!WR_PROPER.test(x.toLowerCase())?x.charAt(0).toLowerCase()+x.slice(1):x;}),on=new Set();
    const draw=()=>{c.innerHTML='<div class="wrws">'+bare.map((x,i)=>{const h=i===0||on.has(i-1);return '<button data-i="'+i+'" class="'+(h?"hd":"")+'">'+(h?x.charAt(0).toUpperCase()+x.slice(1):x)+(on.has(i)?'<u>.</u>':"")+"</button>";}).join(" ")+"</div>"+
      '<p class="wrhint">裡面有 '+ends.size+" 句話，要放 "+ends.size+" 個句點（最後一句也要）。已放 "+on.size+" 個</p>";
      c.querySelectorAll("button").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(on.has(i))on.delete(i);else on.add(i);draw();});};
    draw();btn("檢查",()=>{if(!on.size){toast("先點一個字，放句點");return;}fin(on.size===ends.size&&[...ends].every(i=>on.has(i)));});
  }else if(q.k==="cap"){
    const w=q.s.split(" "),on=new Set();
    const draw=()=>{c.innerHTML='<div class="wrws">'+w.map((x,i)=>'<button data-i="'+i+'" class="'+(on.has(i)?"hd":"")+'">'+(on.has(i)?x.charAt(0).toUpperCase()+x.slice(1):x.toLowerCase())+"</button>").join(" ")+"</div>";
      c.querySelectorAll("button").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(on.has(i))on.delete(i);else on.add(i);draw();});};
    draw();btn("檢查",()=>{if(!on.size){toast("先點出要大寫的字");return;}fin(w.every((x,i)=>/^[A-Z]/.test(x)===on.has(i)));});
  }else if(q.k==="spot"){
    const w=q.s.split(" ");let tries=0;
    c.innerHTML='<div class="wrws">'+w.map((x,i)=>'<button data-i="'+i+'">'+x+"</button>").join(" ")+"</div>";
    const step2=()=>{c.querySelectorAll("button").forEach(z=>{z.disabled=true;});c.querySelector('[data-i="'+q.w+'"]').classList.add("bad");
      const l=document.createElement("p");l.className="wrhint";l.textContent="「"+w[q.w]+"」要改成什麼？";c.appendChild(l);
      opts(q.fix,q.fix[0],ok=>wrEnd(q,ok&&!tries,"",cb));};
    c.querySelectorAll("button").forEach(b=>b.onclick=()=>{if(+b.dataset.i===q.w)return step2();tries++;b.classList.add("shake");setTimeout(()=>b.classList.remove("shake"),400);
      if(tries>=2){toast("錯的字在這裡");step2();}else toast("這個字沒有錯，再找找看");});
  }else if(q.k==="order"){
    const w=q.s.split(" "),mix=shuffle(w.map((t,i)=>({t,i})));if(mix.every((x,i)=>x.i===i))mix.reverse();const sel=[];
    const draw=()=>{c.innerHTML='<div class="wrline">'+(sel.length?sel.map((k,j)=>'<button data-r="'+j+'">'+mix[k].t+"</button>").join(" "):'<span>點下面的字</span>')+'</div><div class="wrws tray">'+mix.map((x,k)=>'<button data-k="'+k+'"'+(sel.indexOf(k)>-1?' class="used" disabled':"")+">"+x.t+"</button>").join(" ")+"</div>"+(q.zh?'<p class="wrhint">'+q.zh+"</p>":"");
      c.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{sel.push(+b.dataset.k);draw();});c.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{sel.splice(+b.dataset.r,1);draw();});};
    draw();btn("檢查",()=>{if(sel.length<w.length){toast("還有字沒用到");return;}const s=sel.map(k=>mix[k].t).join(" ");fin(s===q.s||(q.alt||[]).indexOf(s)>-1);});
  }else if(q.k==="type"){
    c.innerHTML='<p class="wrbad">✗ '+q.bad+'</p>'+(q.zh?'<p class="wrhint">'+q.zh+"</p>":"")+'<textarea id="wrt" rows="2" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="在這裡打出正確的句子"></textarea>';
    let tr=0;const nm=s=>wrNorm(s).replace(/\s+/g," ").replace(/\s+([.,])/g,"$1").trim(),lo=s=>nm(s).toLowerCase().replace(/[.,]/g,"");
    btn("檢查",()=>{const v=nm($("#wrt").value);if(!v){toast("先打出句子");return;}
      const ok=q.good.indexOf(v)>-1;
      if(!ok&&!tr&&q.good.some(g=>lo(g)===lo(v))){tr++;const g=q.good.find(g=>lo(g)===lo(v));toast((g.match(/\./g)||[]).length!==(v.match(/\./g)||[]).length?"字都對了！再看看句點":"字都對了！再看看大寫");return;}
      $("#wrt").disabled=true;fin(ok,ok?"":'<div class="wrmyt">你打的：'+v.replace(/</g,"&lt;")+"</div>");});
    if(window.matchMedia&&matchMedia("(pointer:fine)").matches)$("#wrt").focus();
    $("#wrt").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();$("#wrok")&&$("#wrok").click();}};
  }else if(q.k==="stack"){
    let n=0,bad=0;const mix=shuffle(WR_FLOORS.map((f,i)=>i));
    const draw=()=>{c.innerHTML='<div class="wrtower2">'+[7,6,5,4,3,2,1,0].map(i=>'<div class="'+(i<n?"on":i===n?"now":"")+'">'+(i<n?(i+1)+" "+WR_FLOORS[i].ic+" "+WR_FLOORS[i].zh:i===n?"第 "+(i+1)+" 層？":"")+"</div>").join("")+"</div>";
      a.innerHTML='<div class="opts wrsm">'+mix.filter(i=>i>=n).map(i=>'<button class="opt" data-i="'+i+'">'+WR_FLOORS[i].ic+" "+WR_FLOORS[i].zh+"</button>").join("")+"</div>";
      a.querySelectorAll("button").forEach(b=>b.onclick=()=>{if(+b.dataset.i===n){n++;if(n===8){c.querySelectorAll(".wrtower2 div").forEach(z=>z.classList.add("on"));draw();a.innerHTML="";wrEnd(q,bad<=1,'<div class="wrwy">口訣：最愛、時地、穿帶、活動，特別、因為、大家、我！</div>',cb);}else draw();}
        else{bad++;b.classList.add("shake");setTimeout(()=>b.classList.remove("shake"),400);toast(["第 1 層先說最喜歡什麼","再說時間和地點","再說穿什麼、帶什麼","接著說做什麼活動","再說一件特別的事","再說最喜歡的部分和為什麼","快結束了，說大家的心情","最後是我的心情"][n]);}});};
    draw();
  }else if(q.k==="fix"){
    const st={},N=Object.keys(q.e).length;let bad=0,cur=-1;
    const draw=()=>{c.innerHTML='<div class="wrws fx">'+q.w.map((x,i)=>st[i]?(q.e[i][0]==="（拿掉）"?'<button class="ok gone" disabled>'+x+"</button>":'<button class="ok" disabled>'+q.e[i][0]+"</button>"):'<button data-i="'+i+'"'+(cur===i?' class="bad"':"")+">"+x+"</button>").join(" ")+"</div>"+
      '<p class="wrhint">'+(N?"這句有 "+N+" 個地方要改，改好 "+Object.keys(st).length+" 個":"這句有錯嗎？")+"</p>";
      c.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(!q.e[i]){bad++;b.classList.add("shake");setTimeout(()=>b.classList.remove("shake"),400);toast("這個字沒有錯喔");return;}cur=i;draw();ask(i);});};
    const ask=i=>{const o=q.e[i].slice(0,3);a.innerHTML='<div class="wklab">「'+q.w[i]+"」要改成：</div>"+'<div class="opts">'+shuffle(o).map(x=>'<button class="opt" data-o="'+x+'">'+x+"</button>").join("")+"</div>";
      a.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{if(b.dataset.o===q.e[i][0]){st[i]=1;cur=-1;draw();a.innerHTML="";if(Object.keys(st).length===N)done(q.e[i][3]);else{toast("🖊️ "+q.e[i][3]);none();}}
        else{bad++;b.classList.add("wrong");b.disabled=true;toast("💡 "+q.e[i][3]);}});
      try{const r=a.getBoundingClientRect();if(r.bottom>innerHeight-90)window.scrollBy({top:r.bottom-innerHeight+90,behavior:"smooth"});}catch(e){}};
    const none=()=>{if(!N)btn("這句沒有錯 ✓",()=>done());else a.innerHTML="";};
    const done=tip=>{const s=q.w.map((x,i)=>q.e[i]?q.e[i][0]:x).filter(x=>x!=="（拿掉）").join(" ");c.querySelectorAll("button").forEach(b=>b.disabled=true);a.innerHTML="";wrEnd(Object.assign({},q,{good:s}),bad<=1,tip?'<div class="wrwy">🖊️ '+tip+"</div>":"",cb);};
    draw();none();
  }
}
/* 練一輪：答錯的隔幾題再出，同一題最多 3 次；第一次就答對的算分 */
function wrRun(list,o){
  const c=o.cur||{};let q=list.filter(x=>!(c.ok||[]).includes(x.id)),first=c.f||0,combo=0;const total=list.length,seen={},left=new Set(),bad=new Set(c.bad||[]),okd=new Set(c.ok||[]),tok=WR_TOK;bad.forEach(x=>{if(!okd.has(x))seen[x]=1;});
  const step=()=>{
    if(tok!==WR_TOK)return;
    if(!q.length)return o.end({score:Math.round(first/total*100),bad:[...bad],left:[...left],total});
    const it=q.shift(),retry=!!seen[it.id];seen[it.id]=(seen[it.id]||0)+1;
    app.innerHTML='<div class="qhead"><span>'+o.name+(retry?" · 再試一次":"")+"</span><span>"+(combo>1?"🔥 連對 "+combo:"")+'</span></div><div class="wrbr">'+list.map(x=>'<i class="'+(okd.has(x.id)?"on":left.has(x.id)?"mid":x.id===it.id?"now":"")+'"></i>').join("")+'</div><div id="qbox"></div>';
    window.scrollTo(0,0);
    wrAsk(it,ok=>{
      if(tok!==WR_TOK)return;
      if(ok){combo++;if(!retry)first++;const act=o.twice&&wrActive().indexOf(it.id)>-1;
        if(act&&seen[it.id]<4)put(it);else okd.add(it.id);}
      else{combo=0;bad.add(it.id);if(seen[it.id]<3)put(it);else left.add(it.id);}
      if(o.keep)o.keep({ok:[...okd].concat([...left]),f:first,bad:[...bad]});
      step();
    });
  };
  const put=it=>{if(!q.length&&o.fill){const f=o.fill(it);if(f)q.push(f);}q.splice(Math.min(q.length,2),0,it);};
  step();
}
function wrBuild(i){
  const b=WR_B[i],p=WP(),again=wrDone(i),all=WRQ_LIST.filter(q=>q.b===i);
  let list;
  if(!again||i===5)list=all.filter(q=>q.core);
  else{const act=new Set(wrActive()),x=shuffle(all);list=x.filter(q=>act.has(q.id)).concat(x.filter(q=>!act.has(q.id)&&!q.core),x.filter(q=>!act.has(q.id)&&q.core)).slice(0,8);}
  const t0=Date.now(),cur=!again&&p.cur&&p.cur.b===i&&Array.isArray(p.cur.ok)&&p.cur.ok.length&&p.cur.ok.length<list.length?p.cur:null;
  const start=f=>{if(cur){toast("接著蓋！已經蓋好 "+cur.ok.length+" 塊磚");f();}else wrLesson(b,f);};
  start(()=>wrRun(list,{name:"第 "+(i+1)+" 棟 "+b.name,cur,keep:again?null:c=>{p.cur=Object.assign({b:i},c);save();},end:r=>{
    V.run=false;p.cur={b:-1,ok:[]};
    const q=p.b[i]||(p.b[i]={n:0,best:0}),firstTime=!q.d;q.d=q.d||Date.now();q.n++;q.best=Math.max(q.best||0,r.score);
    S.vhist=S.vhist||[];S.vhist.push({d:Date.now(),lid:WR_LID,kind:b.name,score:r.score,n:r.total,wrong:r.bad.map(x=>WRQ[x].t),sec:Math.round((Date.now()-t0)/1000)});save();
    const nx=wrNext();
    app.innerHTML=wrTown()+'<div class="paper result"><div class="badgebig">'+b.ic+'</div><div style="font-size:20px;font-weight:800">'+(firstTime?"「"+b.name+"」蓋好了！燈亮了 ✨":"又練了一次「"+b.name+"」！")+"</div>"+
      '<div class="score" style="font-size:40px">'+r.score+'<span> 分</span></div><p style="color:var(--soft);font-size:14px;margin:4px 0 0">第一次就答對的比例'+(r.bad.length?"；"+r.bad.length+" 題放進寫作錯題，之後再練":"，全對！")+"</p>"+(i===5?wrBA():"")+"</div>"+
      '<div class="row"><button class="btn gold" id="wrn2">'+(nx.b!==undefined?"下一棟："+WR_B[nx.b].ic+" "+WR_B[nx.b].name:nx.drill?"🔁 練錯題":"🎫 考通行證")+'</button></div><div class="row"><button class="btn" id="wrh">休息一下，回小鎮</button></div>';
    window.scrollTo(0,0);
    $("#wrn2").onclick=()=>nx.b!==undefined?wrGoB(nx.b):nx.drill?wrGo("drill"):wrGo("test");$("#wrh").onclick=()=>go({n:"wr"});
  }}));
}
function wrBA(){
  const F=WRQ_LIST.filter(q=>q.k==="fix");
  return '<div class="wrba"><b>✅ 你改好的作文</b><p>'+wrShow(F.map(q=>q.w.map((x,i)=>q.e[i]?q.e[i][0]:x).filter(x=>x!=="（拿掉）").join(" ")).join(" "))+'</p><div class="wrhint">💡 字表用了 fun、excited、lucky 3 個，還差 2 個。新作文裡再加 special 和 wonderful，就滿 5 個了！</div></div>';
}
/* ---------- 錯題加練 ---------- */
function wrDrill(){
  const p=WP(),ids=wrActive().sort((a,b)=>p.miss[b].n-p.miss[a].n).slice(0,WR_ROUND);
  if(!ids.length){toast("沒有寫作錯題了 🎉");V.run=false;setTimeout(()=>{if(V.n==="wr"&&V.m==="drill")go({n:"wr"});},0);return;}
  wrRun(ids.map(x=>WRQ[x]),{name:"寫作錯題",twice:true,fill:it=>{const c=shuffle(WRQ_LIST.filter(q=>q.b===it.b&&q.id!==it.id&&q.k!=="fix"&&q.k!=="stack"&&!p.miss[q.id]));return c[0];},end:r=>{
    V.run=false;const n=wrActive().length;save();
    app.innerHTML='<div class="paper result" style="margin-top:16px"><div class="badgebig">'+(n?"💪":"🎉")+'</div><div style="font-size:20px;font-weight:800">'+(n?"這一輪練完了！":"寫作錯題全部練會了！")+'</div><p style="color:var(--soft);font-size:14px">'+(n?"還有 "+n+" 題，可以先休息":"可以去考 🎫 通行證了")+"</p></div>"+
      '<div class="row"><button class="btn gold" id="wrn2">'+(n?"再練一輪":wrTestOpen()?"🎫 考通行證":"繼續蓋樓")+'</button></div><div class="row"><button class="btn" id="wrh">回小鎮</button></div>';
    $("#wrn2").onclick=()=>n?wrGo("drill"):wrTestOpen()?wrGo("test"):go({n:"wr"});$("#wrh").onclick=()=>go({n:"wr"});try{fixAfterGo();}catch(e){}
  }});
}
/* ---------- 🎫 通行證考試 20 題 ---------- */
function wrPaper(){
  const p=WP(),ok=q=>q.k!=="fix"&&q.k!=="stack",pool=WRQ_LIST.filter(ok),pick=[],has=new Set(),cnt=[0,0,0,0,0];let ty=0;
  const add=q=>{if(!q||has.has(q.id)||pick.length>=20||(q.k==="type"&&ty>=5))return;has.add(q.id);pick.push(q);cnt[q.b]++;if(q.k==="type")ty++;};
  p.t.last.concat(wrActive()).forEach(id=>{if(WRQ[id]&&ok(WRQ[id])&&pick.length<10)add(WRQ[id]);});
  const by=[0,1,2,3,4].map(b=>shuffle(pool.filter(q=>q.b===b&&!q.core)).concat(shuffle(pool.filter(q=>q.b===b&&q.core))));
  for(let g=0;g<200&&pick.length<20;g++){let b=0;for(let k=1;k<5;k++)if(by[k].length&&(cnt[k]<cnt[b]||!by[b].length))b=k;add(by[b].shift());}
  return pick;
}
function wrTest(){
  if(!wrTestOpen()){V.run=false;setTimeout(()=>go({n:"wr"}),0);return;}
  const p=WP(),qs=wrPaper(),tok=WR_TOK;let i=0,k=0,t0=0;const wrong=[];
  app.innerHTML='<div class="paper result" style="margin-top:16px"><div class="badgebig">🎫</div><div style="font-size:20px;font-weight:800">通行證考試 20 題</div><p style="color:var(--soft);font-size:14px;margin:8px 0 0">一題 5 分，約 8 分鐘。<b>90 分</b>就能打開作文考場。'+(p.t.last.length?"<br>上次錯的會先考。":"")+'</p></div><div class="row"><button class="btn gold" id="wrst">開始</button></div>';
  $("#wrst").onclick=()=>{TEST_LOCK=true;t0=Date.now();step();};
  const step=()=>{
    if(tok!==WR_TOK)return;
    if(i>=qs.length)return end();
    app.innerHTML='<div class="qhead"><span>通行證 · 第 '+(i+1)+" / 20 題</span><span>答對 <b>"+k+'</b></span></div><div class="bar" style="margin-bottom:12px"><i style="width:'+(i/qs.length*100)+'%"></i></div><div id="qbox"></div>';
    window.scrollTo(0,0);wrAsk(qs[i],ok=>{if(ok)k++;else wrong.push(qs[i].id);i++;step();},true);
  };
  const end=()=>{
    TEST_LOCK=false;V.run=false;const s=Math.round(k/qs.length*100),was=wrPass();
    p.t.tries++;p.t.best=Math.max(p.t.best,s);p.t.last=wrong;
    const go1=s>=90;
    app.innerHTML='<div class="paper result" style="margin-top:16px"><div class="badgebig">'+(go1?"🎫":"💪")+'</div><div class="score">'+s+'<span> 分</span></div><p style="color:var(--soft);font-size:14px;margin:4px 0 0">'+(go1?(was?"很穩！":"拿到通行證，作文考場打開了！"):"90 分就過關，把錯的練會再考一次")+"</p>"+
      (wrong.length?'<div style="text-align:left;border-top:1px solid var(--line);margin-top:12px;padding-top:10px">'+wrong.map(x=>'<div style="font-size:15px;margin-bottom:6px">✗ <b>'+WRQ[x].t+'</b> <span style="color:var(--soft)">'+(WRQ[x].why||"")+"</span></div>").join("")+"</div>":"")+"</div>"+
      '<div class="row"><button class="btn gold" id="wrn2">'+(go1?"🏆 去作文考場":"🔁 去練錯題")+'</button></div><div class="row"><button class="btn" id="wrh">回小鎮</button></div>';
    window.scrollTo(0,0);
    $("#wrn2").onclick=()=>go1?wrGo("mock"):wrGo("drill");$("#wrh").onclick=()=>go({n:"wr"});
    vRecord("通行證考試",WR_LID,s,qs.length,wrong.map(x=>WRQ[x].t),Math.round((Date.now()-t0)/1000));
  };
}
/* ---------- 共用：題目、字表 ---------- */
function wrT(id){return WR_TOPICS.find(t=>t.id===id)||WR_TOPICS[0];}
function wrFl(T,i){const f=WR_FLOORS[i];return {ic:f.ic,zh:T.fl?T.fl[i]:f.zh,q:T.fq?T.fq[i]:f.q};}
const wrEsc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
function wrListHtml(open){return '<details class="paper wrlist"'+(open?" open":"")+'><summary>📋 Language Use Word List（考卷上也有）</summary>'+WR_WORDS.map(g=>'<div class="wrg"><b>'+g[0]+"</b><small>"+g[1]+"</small><div>"+g[2].map(w=>'<button data-ww="'+w+'">'+w+"</button>").join("")+"</div></div>").join("")+'<p class="wrhint">點一下看中文；用過的會變綠色</p></details>';}
function wrListBind(){app.querySelectorAll("[data-ww]").forEach(b=>b.onclick=()=>toast(b.dataset.ww+"："+WR_ZH[b.dataset.ww]));}
function wrListMark(t){const u=wrWords(t);app.querySelectorAll("[data-ww]").forEach(b=>b.classList.toggle("on",u.indexOf(b.dataset.ww)>-1));return u;}
/* ---------- ⑦ 造句工地 ---------- */
function wrGuide(){
  const p=WP();
  if(!V.t){
    app.innerHTML='<div class="paper" style="margin-top:14px"><b>考試會換題目，別怕！</b><div class="wrhint" style="margin-top:4px">八層樓都一樣，換掉裡面的東西就好。選一個題目來蓋：</div></div>'+
      '<div class="wrtop">'+WR_TOPICS.map(T=>{const g=p.g[T.id];return '<button data-t="'+T.id+'"><span>'+T.ic+"</span><b>"+T.name+"</b><small>"+T.zh+"</small>"+(g&&g.n?"<i>✓ 蓋好 "+g.n+" 次</i>":g&&g.s&&g.s.some(Boolean)?"<i>蓋到一半</i>":"")+"</button>";}).join("")+"</div>";
    app.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{const T=b.dataset.t,g=p.g[T];if(g&&g.s&&g.s.length&&g.s.every(Boolean)&&g.n){g.s=[];save();}wrGo("guide",{t:T});});
    return;
  }
  const T=wrT(V.t),g=p.g[T.id]||(p.g[T.id]={s:[],n:0});if(!Array.isArray(g.s))g.s=[];
  let i=0;while(i<8&&g.s[i])i++;
  const tok=WR_TOK;let fails=0;
  const step=()=>{
    if(tok!==WR_TOK)return;
    if(i>=8)return end();
    fails=0;const f=wrFl(T,i);
    app.innerHTML='<div class="wrmini">'+[0,1,2,3,4,5,6,7].map(k=>'<i class="'+(k<i?"on":k===i?"now":"")+'">'+WR_FLOORS[k].ic+"</i>").join("")+"</div>"+
      '<div class="paper wrq"><p class="qtype">'+T.ic+" "+T.name+" · 第 "+(i+1)+" 層</p><b style=\"font-size:18px\">"+f.ic+" "+f.zh+'</b><div class="wrhint">'+wrShow(f.q)+"</div>"+
      '<textarea id="wrt" rows="2" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="點下面的字塊，或自己打"></textarea></div><div id="vd"></div>'+
      '<div class="wrpz">'+(()=>{const rows=[];let r="";T.g[i].forEach((x,k)=>{const o=x.split("/");r+=o.map(y=>'<button class="'+(o.length>1?"b":"")+'">'+y+"</button>").join("");if(o.length>1||k===T.g[i].length-1){rows.push(r);r="";}});return rows.map(z=>"<div>"+z+"</div>").join("");})()+'<div><button class="k" data-x=".">． 句點</button><button class="k" data-x="<">⌫ 退一塊</button></div></div>'+
      '<div class="wrstk"><button class="btn gold" id="wrok">蓋上這一層</button></div>';
    window.scrollTo(0,0);
    const t=$("#wrt"),hist=[];
    app.querySelectorAll(".wrpz button").forEach(b=>b.onclick=()=>{const x=b.dataset.x;
      if(x==="<"){t.value=hist.length?hist.pop():t.value.trim().split(" ").slice(0,-1).join(" ");return;}
      hist.push(t.value);t.value=x==="."?t.value.trim()+".":(t.value.trim()?t.value.trim()+" ":"")+b.textContent;});
    $("#wrok").onclick=()=>{
      const v=wrNorm(t.value).trim().replace(/\s+/g," ");if(!v){toast("先造一句");return;}
      const ss=wrSplit(v),iss=[];ss.forEach(s=>wrCheckSent(s,T.flex?Object.assign({noTense:1},T):T).forEach(x=>{if(x.k!=="soft")iss.push(x);}));
      const full=[...T.m];full[i]=v;const need=wrNeed(i,v,T);if(need)iss.unshift({k:"gram",m:need});
      if(v.split(" ").length<3&&!iss.length)iss.push({k:"gram",m:"這句太短了，再寫完整一點"});
      tAns(!iss.length);
      if(!iss.length){g.s[i]=v;save();say(v);i++;toast(["第 1 層蓋好！","有時間、有地點，讚！","穿得真好看！","好熱鬧！","超特別！","有 because，滿分！","大家都很開心！","封頂！🎉"][i-1]);step();return;}
      fails++;
      $("#vd").innerHTML='<div class="verdict no"><strong>快好了，改一下：</strong>'+iss.slice(0,3).map(x=>"<div>🔧 "+wrEsc(x.m)+(x.fix?" → <b>"+wrEsc(x.fix)+"</b>":"")+"</div>").join("")+
        (fails>1?'<div class="wrfull">參考：'+wrShow(T.m[i])+"</div>":"")+"</div>"+(fails>2?'<div class="row"><button class="btn" id="wrsk">用參考句，蓋下一層</button></div>':"");
      if($("#wrsk"))$("#wrsk").onclick=()=>{g.s[i]=T.m[i];save();i++;step();};
      $("#toast").classList.remove("show");window.scrollTo({top:0,behavior:"smooth"});
    };
  };
  const end=()=>{
    const first=!wrDone(6);if(!V.fin){g.n=(g.n||0)+1;g.d=Date.now();V.fin=1;save();}V.run=false;
    const tx=g.s.join(" "),u=wrWords(tx);
    app.innerHTML=(first?wrTown():"")+'<div class="paper result" style="margin-top:14px"><div class="badgebig">'+T.ic+'</div><div style="font-size:20px;font-weight:800">一整篇作文蓋好了！</div>'+
      '<div class="wrba"><b>'+T.title+"</b><p>"+wrShow(tx)+'</p></div><p style="font-size:14px;color:var(--soft)">字表用了 '+u.length+" 個："+u.join("、")+(u.length<5?"（考試要 5 個喔！）":" 👍")+"</p></div>"+
      '<div class="row"><button class="btn" id="wrs">🔊 聽一次</button><button class="btn" id="wrt2">換一個題目</button></div><div class="row"><button class="btn gold" id="wrn2">'+(wrPass()||wrFree()?"🏆 去作文考場":wrActive().length?"🔁 先練錯題":"🎫 考通行證")+'</button></div><div class="row"><button class="btn" id="wrh">回小鎮</button></div>';
    window.scrollTo(0,0);
    $("#wrs").onclick=()=>say(tx);$("#wrt2").onclick=()=>wrGo("guide");$("#wrn2").onclick=()=>wrPass()||wrFree()?wrGo("mock"):wrActive().length?wrGo("drill"):wrTestOpen()?wrGo("test"):go({n:"wr"});$("#wrh").onclick=()=>go({n:"wr"});
  };
  step();
}
/* 這一層一定要有的東西 */
function wrNeed(i,v,T){
  const c=wrContent(v,T),x=v.toLowerCase();
  if(i===0&&!T.past&&!T.key.test(v))return "題目是 "+T.name+"，第 1 層要寫到它";
  if(i===4&&!/special|one .*thing/.test(x))return "用 A special thing … 開頭，才看得出是特別的事";
  if(i===1){if(!c[2].ok&&!(T.past&&/with/.test(x)))return "還少了 where（在哪裡）";if(!c[1].ok)return "還少了 when（什麼時候）";}
  if(i===2&&!c[3].ok)return "要寫穿什麼（wear）或帶什麼（bring）";
  if(i===5&&!c[7].ok)return "還少了 because（為什麼）";
  if(i===6&&!c[8].ok&&!/\b(feel|feels|felt|are|is|were|was)\b/.test(x))return "要寫大家的心情（feel）";
  if(i===7&&!/\b(i|me)\b/.test(x))return "要寫「我」的心情（I feel）";
  return "";
}
/* ---------- ⑧ 作文考場 ---------- */
function wrMock(){
  const p=WP();
  if(!wrOpen(7)){V.run=false;setTimeout(()=>go({n:"wr"}),0);return;}
  const D=p.draft&&p.draft.topic?p.draft:null;
  const keep=()=>{if(p.draft)p.draft.t=Date.now();save();};
  const cnt=id=>Object.values(p.es).filter(e=>e.topic===id&&!e.rev).length;
  if(!D){
    app.innerHTML='<div class="paper result" style="margin-top:14px"><div class="badgebig" id="wrslot">🎲</div><div style="font-size:20px;font-weight:800" id="wrtn">抽一個新題目</div><p style="color:var(--soft);font-size:14px;margin:8px 0 0">跟學校一樣：先寫大綱，再寫 8 句。<br>寫一半離開也會自動存起來。</p></div>'+
      '<div class="row"><button class="btn gold" id="wrdraw">🎲 抽題目</button></div><h3 style="margin-top:18px">或自己選</h3><div class="wrtop">'+WR_TOPICS.map(T=>'<button data-t="'+T.id+'"><span>'+T.ic+"</span><b>"+T.name+"</b><small>"+T.zh+"</small>"+(cnt(T.id)?"<i>寫過 "+cnt(T.id)+" 次</i>":"")+"</button>").join("")+"</div>";
    const start=id=>{p.draft={topic:id,o:["","","","","","","",""],title:"",text:"",step:0,s:Date.now(),u:wrTime(),t:Date.now()};save();renderWr();};
    app.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>start(b.dataset.t));
    $("#wrdraw").onclick=()=>{const min=Math.min(...WR_TOPICS.map(T=>cnt(T.id))),T=shuffle(WR_TOPICS.filter(x=>cnt(x.id)===min&&!x.past).concat(min>0?WR_TOPICS.filter(x=>x.past&&cnt(x.id)===min):[]))[0]||WR_TOPICS[0];const tok=WR_TOK;let k=0;
      $("#wrdraw").disabled=true;const iv=setInterval(()=>{if(tok!==WR_TOK||!$("#wrslot")){clearInterval(iv);return;}k++;const x=k<14?WR_TOPICS[k%WR_TOPICS.length]:T;$("#wrslot").textContent=x.ic;$("#wrtn").textContent=x.name;if(k>=14){clearInterval(iv);setTimeout(()=>{if(tok===WR_TOK)start(T.id);},900);}},90);};
    return;
  }
  const T=wrT(D.topic);if(!Array.isArray(D.o))D.o=["","","","","","","",""];
  const head=n=>'<div class="wrsteps">'+["大綱","寫作文","檢查"].map((x,i)=>'<span class="'+(i===n?"now":i<n?"on":"")+'">'+(i+1)+" "+x+"</span>").join("")+'</div><div class="paper wrtopic"><b>'+T.ic+" "+T.title+"</b>"+(T.past||T.id==="bday"?"":'<div class="wrhint">你抽到的節日：'+T.name+"（"+T.zh+"）</div>")+(T.past?'<div class="wrhint">⚠️ 已經去過了，用過去式</div>':"")+(T.flex?'<div class="wrhint">寫「每年」用現在式；寫「去年那一次」用過去式，不要混在一起</div>':"")+"</div>";
  if(D.step===0){
    app.innerHTML=head(0)+'<div class="paper" style="margin-top:12px"><p class="wrhint" style="margin-top:0">寫幾個英文字就好，不用整句。</p>'+T.m.map((_,i)=>{const f=wrFl(T,i);return '<label class="wro"><span>'+(i+1)+" "+f.ic+" "+f.q+"</span><input data-i=\""+i+'" value="'+wrEsc(D.o[i])+'" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="'+f.zh+'"></label>';}).join("")+"</div>"+
      '<div class="row"><button class="btn" id="wridea">💡 想不到，看點子</button><button class="btn gold" id="wrok">寫作文 →</button></div><div class="row"><button class="btn" id="wrdrop">換題目</button></div>';
    app.querySelectorAll("[data-i]").forEach(b=>b.oninput=()=>{D.o[+b.dataset.i]=b.value;keep();});
    $("#wridea").onclick=()=>{D.hint=true;app.querySelectorAll("[data-i]").forEach(b=>{const ix=+b.dataset.i;if(!b.parentNode.querySelector("em")){const e=document.createElement("em");e.textContent="💡 "+T.g[ix].filter(x=>x.indexOf("/")>-1||T.g[ix].length<3).join(" ｜ ").replace(/\//g,"、");b.parentNode.appendChild(e);}});};
    $("#wrok").onclick=()=>{const n=D.o.filter(x=>!x.trim()).length;if(n&&!D.oNag){D.oNag=true;toast("還有 "+n+" 格空著，老師會扣分。再按一次就繼續");return;}D.step=1;keep();renderWr();};
    $("#wrdrop").onclick=()=>{if(confirm("要換題目嗎？現在寫的會不見。")){p.draft={topic:"",t:Date.now()};save();renderWr();}};
  }else if(D.step===1||D.step===2){
    const ck=D.step===2;D.ck=D.ck||{};
    app.innerHTML=head(D.step)+(ck?'<div class="paper" style="margin-top:12px;background:#FFF1C9"><b>🔍 先自己當老師，檢查一次</b><div class="wrckl">'+WR_CK.map((x,i)=>'<button data-c="'+i+'" class="'+(D.ck[i]?"on":"")+'">'+(D.ck[i]?"✅":"⬜")+" "+x+"</button>").join("")+"</div></div>":'<details class="paper wrlist"><summary>🗒️ 我的大綱</summary>'+D.o.map((x,i)=>'<div class="wrhint">'+(i+1)+" "+WR_FLOORS[i].ic+" "+(wrEsc(x)||"（空白）")+"</div>").join("")+"</details>")+wrListHtml(false)+
      '<div class="paper wrwr"><input id="wrti" value="'+wrEsc(D.title)+'" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="Title 標題" aria-label="標題"><textarea id="wrtx" rows="13" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="先按「縮排」，再寫 8 句…">'+wrEsc(D.text)+'</textarea><div class="wrcnt"><button id="wrin">⇥ 縮排</button><span id="wrn8"></span></div></div>'+
      '<div class="row">'+(ck?'<button class="btn" id="wrbk">再寫一下</button><button class="btn gold" id="wrok">交卷 📮</button>':'<button class="btn" id="wrbk">← 大綱</button><button class="btn gold" id="wrok">寫好了，檢查 →</button>')+"</div>";
    wrListBind();
    const tx=$("#wrtx"),up=()=>{D.text=tx.value;D.title=$("#wrti").value;const n=wrSplit(tx.value).length,u=wrListMark(tx.value).length;$("#wrn8").innerHTML="句子 <b>"+n+"</b> / 8 ｜ 字表 <b>"+u+"</b> / 5";};
    const inp=()=>{up();keep();};tx.oninput=inp;$("#wrti").oninput=inp;up();
    $("#wrin").onclick=()=>{if(!/^\s{2,}/.test(tx.value))tx.value="    "+tx.value.replace(/^\s+/,"");inp();tx.focus();};
    app.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{const i=b.dataset.c;D.ck[i]=!D.ck[i];b.classList.toggle("on",D.ck[i]);b.textContent=(D.ck[i]?"✅ ":"⬜ ")+WR_CK[i];keep();});
    $("#wrbk").onclick=()=>{D.step=ck?1:0;keep();renderWr();};
    $("#wrok").onclick=()=>{
      up();if(D.text.trim().split(/\s+/).length<15){toast("再多寫幾句");return;}
      if(!ck){D.step=2;keep();renderWr();return;}
      const left=WR_CK.filter((_,i)=>!D.ck[i]).length;if(left&&!D.cNag){D.cNag=true;keep();toast("還有 "+left+" 項沒檢查，再按一次就交卷");return;}
      const r=wrScore(D,T),id=Date.now(),sec=Math.max(0,Math.round(wrTime()-(D.u||0)));
      p.es[id]={topic:T.id,title:D.title,text:D.text,o:D.o.slice(),score:r.score,n:r.n,sec,rev:!!D.rev,hint:!!D.hint};
      p.draft={topic:"",t:id};V.run=false;
      const ks={};r.ss.forEach(s=>s.iss.forEach(x=>{if(x.k!=="soft")ks[WR_KN[x.k]]=(ks[WR_KN[x.k]]||0)+1;}));
      S.vhist=S.vhist||[];S.vhist.push({d:id,lid:WR_LID,kind:"作文 "+T.name+(D.rev?"（訂正版）":""),score:r.score,n:r.ss.length,wrong:Object.keys(ks).map(k=>k+"×"+ks[k]),sec});
      save();wrGo("es",{id:String(id),fresh:1});
    };
  }
}
function wrTime(){const t=TL();let s=t.old["wr:1229"]||0;Object.values(t.s).forEach(x=>s+=(x.u||{})["wr:1229"]||0);return s;}
/* ---------- 批改結果 ---------- */
function wrEssay(id){
  const p=WP(),e=p.es[id];if(!e){setTimeout(()=>go({n:"wr"}),0);return;}
  const T=wrT(e.topic),r=wrScore(e,T),cnt={};r.ss.forEach(s=>s.iss.forEach(x=>{const b=WR_K2B[x.k];if(b!==undefined)cnt[b]=(cnt[b]||0)+1;}));
  const mx=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0],miss=r.con.filter(x=>!x.ok),org=[[r.indent,"第一行沒有縮排"],[r.intro,"第一句沒說最喜歡什麼"],[r.mid,"中間的句子太少"],[r.concl,"最後一句要寫「我」的心情"]].filter(x=>!x[0]);
  app.innerHTML=(V.fresh&&Object.keys(p.es).length===1?wrTown():"")+'<div class="paper result" style="margin-top:14px"><div class="badgebig">'+(r.score>=95?"🏆":r.score>=85?"🌟":"💪")+'</div><div class="score">'+r.score+'<span> 分（電腦估分）</span></div><p style="color:var(--soft);font-size:14px;margin:4px 0 0">'+T.ic+" "+T.name+(e.rev?" · 訂正版":"")+" · "+(r.uq>r.ss.length?"大約 "+r.uq:r.ss.length)+" 句 · 找到 "+r.n+" 個錯"+(e.sec?" · "+ttFmt(e.sec):"")+"</p>"+
    (r.onTopic?"":'<div class="wroff">⚠️ 題目是「'+T.name+'」，這篇寫的不一樣！</div>')+'<div class="wrsc">'+r.parts.map(x=>"<div><span>"+x[0]+'</span><u><i style="width:'+(x[1]/x[2]*100)+'%;background:'+(x[1]===x[2]?"var(--mint)":x[1]/x[2]>=.8?"var(--gold)":"var(--coral)")+'"></i></u><b>'+x[1]+"/"+x[2]+"</b></div>").join("")+"</div></div>"+
    (miss.length||org.length||r.words.length<5||r.uq<8||!r.onTopic||r.miss.length?'<div class="paper wrfb"><b>🧱 還可以加分的</b>'+(r.uq<8?"<div>只有 "+r.uq+" 句"+(r.uq<r.ss.length?"不一樣的":"")+"，要寫 8 句</div>":"")+miss.map(x=>"<div>沒找到："+x.n+"</div>").join("")+org.map(x=>"<div>"+x[1]+"</div>").join("")+(r.words.length<5?"<div>字表只用了 "+r.words.length+" 個，再加 "+(5-r.words.length)+" 個</div>":"")+(!r.onTopic?"<div>沒看到題目「"+T.name+"」</div>":"")+(r.miss.length?"<div>大綱有 "+r.miss.length+" 格空白</div>":"")+"</div>":"")+
    '<div class="paper wrfb"><b>🖊️ 紅筆批改</b>'+(e.title?'<div class="wrs"><b>'+wrEsc(e.title)+"</b></div>":"<div>少了標題</div>")+r.ss.map((s,i)=>'<div class="wrs '+(s.iss.some(x=>x.k!=="soft")?"no":"ok")+'"><i>'+(s.iss.some(x=>x.k!=="soft")?i+1:"✓")+"</i><div>"+wrShow(wrEsc(s.t))+s.iss.map(x=>"<em>🔧 "+wrEsc(x.m)+(x.fix?" → <b>"+wrEsc(x.fix)+"</b>":"")+"</em>").join("")+"</div></div>").join("")+"</div>"+
    '<div class="row">'+(r.score<100&&!p.draft?.topic?'<button class="btn gold" id="wrre">✏️ 改一改，再交一次</button>':'<button class="btn gold" id="wrnew">🎲 寫下一篇</button>')+"</div>"+
    (mx!==undefined&&cnt[mx]>1?'<div class="row"><button class="btn" id="wrpr">最多的錯：回「'+WR_B[mx].name+"」練一下</button></div>":"")+
    '<details class="paper wrlist"><summary>📖 看參考範文</summary><p style="line-height:1.8">'+wrShow(T.m.join(" "))+"</p></details>"+
    '<div class="row"><button class="btn" id="wrcp">📋 複製作文（給家長）</button><button class="btn" id="wrh">回小鎮</button></div><p class="muted" style="font-size:13px">電腦只抓得到常見的錯，分數是估計的，跟老師給的會有一點不同。字跡（5 分）要寫在紙上才看得出來。</p>';
  if($("#wrre"))$("#wrre").onclick=()=>{p.draft={topic:e.topic,o:e.o.slice(),title:e.title,text:e.text,step:1,rev:true,s:Date.now(),u:wrTime(),t:Date.now()};save();wrGo("mock");};
  if($("#wrnew"))$("#wrnew").onclick=()=>wrGo("mock");
  if($("#wrpr"))$("#wrpr").onclick=()=>wrGo("b",{b:+mx});
  $("#wrh").onclick=()=>go({n:"wr"});
  $("#wrcp").onclick=()=>{const t="千賦的作文（"+T.name+"，電腦估 "+r.score+" 分）\n\n"+e.title+"\n"+e.text+"\n\n大綱："+e.o.join(" / ");
    const ok=()=>toast("複製好了，可以貼給家長");
    try{navigator.clipboard.writeText(t).then(ok,()=>prompt("長按複製：",t));}catch(x){prompt("長按複製：",t);}};
}
