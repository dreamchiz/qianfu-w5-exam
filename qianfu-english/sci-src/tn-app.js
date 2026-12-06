/* ==================== 8 大時態：時間線、四種遊戲題、變身機 ==================== */
const TN_WHO={mom:"👩",I:"🧒",bro:"👦👦",cat:"🐱",you:"🧒",dad:"👨"};
function tnWho(sk,ak){return TN_WHO[sk]+TA[ak].ic;}
function tnTokHtml(toks){return toks.map(x=>'<span class="at r'+x[1]+'">'+x[0]+"</span>").join("");}

/* ---------- 時間線（過去 ← 現在 → 未來），角色會跑到那個時間點 ---------- */
const TN_X={tn2:34,tn3:86,tn4:62,tn5:20};
function tlHTML(o){
  o=o||{};const k=o.mark;let m="";
  const mk=(x,ic,lab,cls)=>'<div class="tlmk'+(cls?" "+cls:"")+'" style="left:'+x+'%">'+(lab?'<span class="tlab tnc">'+lab+"</span>":"")+"<b>"+ic+"</b></div>";
  const who=o.who||"👩💥";
  if(k==="tn1")m=[10,30,50,74,94].map((x,i)=>mk(x,"💥",i===2?"天天":"","d"+i)).join("");
  else if(k==="tn6")m='<div class="tlrg" style="left:34%;width:28%"></div>'+mk(62,"✅"+who.slice(-2),"已經");
  else if(k==="tn7")m='<div class="tlrg" style="left:4%;width:14%"></div>'+mk(15,"✅","上學前已經")+mk(38,"🏫","");
  else if(k==="tn8")m='<div class="tlarc" style="left:34%;width:28%"></div>'+mk(34,"💬","昨天說")+mk(62,who,"今天要","late");
  else if(k&&TN_X[k]!=null)m=mk(TN_X[k],(k==="tn5"?"🕘":"")+who,TN[k].c);
  return '<div class="tl'+(o.small?" sm":"")+'"><div class="tlln"></div><div class="tlnow"></div>'+m+
    '<span class="tlax" style="left:3%">過去</span><span class="tlax" style="left:34%">昨天</span><span class="tlax now" style="left:62%">現在</span><span class="tlax" style="left:93%">未來</span></div>';
}
function tlSpots(keys,sel){
  return '<div class="tlsp">'+keys.map(k=>'<button class="tlbtn'+(sel===k?" on":"")+'" data-spot="'+k+'"><i>'+TN[k].ic+"</i>"+TN[k].c+"</button>").join("")+"</div>";
}

/* ---------- 四種新題型（接在文法 gAsk 裡） ---------- */
const TN_TYPES={
 /* 🎛️ 變身機：轉「時間」和「樣子」兩個轉盤 */
 morph(box,it,c){
  let tm=null,as=null;
  const times=it.adv?TN_TIME:TN_TIME.slice(0,3);
  box.innerHTML=c.head+'<div class="paper"><div class="qtype">'+c.ins+'</div><div class="tnaim">🎯 '+tnZh(it.sk,it.ak,it.tk,true)+"</div></div>"+
    '<div class="paper tnmach"><div class="tnpv" id="tnpv"></div>'+
    '<div class="tndial"><span>⏰ 時間</span>'+times.map(x=>'<button class="tnd" data-tm="'+x[0]+'">'+x[1]+"</button>").join("")+"</div>"+
    '<div class="tndial"><span>🎭 樣子</span>'+TN_ASP.map(x=>'<button class="tnd" data-as="'+x[0]+'">'+x[1]+"</button>").join("")+"</div></div>"+
    '<div class="row"><button class="btn gold" id="tnok" disabled>確定</button></div><div id="gvd"></div>';
  const draw=()=>{
    box.querySelectorAll("[data-tm]").forEach(b=>b.classList.toggle("on",b.dataset.tm===tm));
    box.querySelectorAll("[data-as]").forEach(b=>b.classList.toggle("on",b.dataset.as===as));
    const k=tm&&as?TN_GRID[tm+"|"+as]:null;
    if(!tm||!as){$("#tnpv").innerHTML='<div class="tnsent">'+tnTokHtml([[TS[it.sk].en,"S"],["("+TA[it.ak].b+")","V"],[tnObj(it.sk,it.ak),"O"]])+'</div><div class="tnhint">轉兩個轉盤，句子就會變身</div>';$("#tnok").disabled=true;return;}
    if(!k){$("#tnpv").innerHTML='<div class="tnhint" style="padding:14px 0">這一格要上國中才會學 🤫<br>換一個轉盤試試</div>';$("#tnok").disabled=true;return;}
    if(!it.adv&&TN_CORE.indexOf(k)<0){$("#tnpv").innerHTML='<div class="tnhint" style="padding:14px 0">'+TN[k].no+" "+TN[k].name+' 是進階單元才會學的 🔒<br>這一題用不到它，換一個轉盤試試</div>';$("#tnok").disabled=true;return;}
    $("#tnpv").innerHTML='<div class="tnsent">'+tnTokHtml(tnBuild(it.sk,it.ak,k))+'</div><div class="tnlab">'+TN[k].no+" "+TN[k].name+"　<b>"+TN[k].f+"</b></div>";
    $("#tnok").disabled=false;
  };
  box.querySelectorAll("[data-tm]").forEach(b=>b.onclick=()=>{if(b.disabled)return;tm=b.dataset.tm;draw();});
  box.querySelectorAll("[data-as]").forEach(b=>b.onclick=()=>{if(b.disabled)return;as=b.dataset.as;draw();});
  draw();
  $("#tnok").onclick=()=>{
    const k=TN_GRID[tm+"|"+as];if(!k)return;
    box.querySelectorAll(".tnd").forEach(b=>b.disabled=true);$("#tnok").disabled=true;
    c.finish(k===it.tk,TN[k].no+" "+TN[k].name+"："+tnSent(it.sk,it.ak,k));
  };
 },
 /* 🔍 紅圈偵探：先圈時間線索，再選動詞 */
 detect(box,it,c){
  const words=it.q.split(" ");
  const cw=it.clue.split(" ").map(w=>w.toLowerCase().replace(/[^a-z0-9']/g,""));
  let st=-1;
  for(let i=0;i<words.length&&st<0;i++){let ok=true;for(let j=0;j<cw.length;j++){if((words[i+j]||"").toLowerCase().replace(/[^a-z0-9']/g,"")!==cw[j]){ok=false;break;}}if(ok)st=i;}
  const inClue=i=>i>=st&&i<st+cw.length;
  let clueOk=null,tapped="";
  const sent=words.map((w,i)=>w.indexOf("___")>-1?'<span class="gap">______</span>'+w.replace("___",""):
    /^\(.*\)?$/.test(w)||/^\(/.test(w)?'<span class="tnvh">'+w+"</span>":'<button class="tw" data-w="'+i+'">'+w+"</button>").join(" ");
  box.innerHTML=c.head+'<div class="paper"><div class="qtype">'+c.ins+'</div><div class="aq" style="text-align:left;margin-top:0">🔍 第 1 步：點出<b>時間線索</b>（點一個字就好）</div>'+
    '<div class="tapline tnline">'+sent+'</div><div id="tnst2"></div></div><div id="gvd"></div>';
  box.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{
    if(clueOk===true||(c.test&&clueOk!==null))return;
    const i=+b.dataset.w;
    if(inClue(i)){
      if(clueOk===null)clueOk=true;
      box.querySelectorAll("[data-w]").forEach(x=>{if(inClue(+x.dataset.w))x.classList.add("tnc");x.disabled=true;});
      step2();
    }else if(c.test){
      clueOk=false;tapped=b.textContent;b.classList.add("sel");box.querySelectorAll("[data-w]").forEach(x=>x.disabled=true);step2();
    }else{
      tapped=b.textContent;
      b.classList.add("miss");b.disabled=true;
      $("#tnst2").innerHTML='<div class="ahint">💡 找跟「時間」有關的字：什麼時候發生的？</div>';
    }
  });
  function step2(){
    const opts=shuffle(it.o);
    $("#tnst2").innerHTML='<div class="aq" style="text-align:left">✏️ 第 2 步：選出正確的動詞</div><div class="opts">'+opts.map((x,k)=>'<button class="opt" data-k="'+k+'">'+x+"</button>").join("")+"</div>";
    $("#tnst2").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
      if(b.disabled)return;
      const got=opts[+b.dataset.k],ok=got===it.a;
      $("#tnst2").querySelectorAll(".opt").forEach(x=>{x.disabled=true;
        if(c.test){x.classList.add(x===b?"sel":"fade");return;}
        if(x.textContent===it.a)x.classList.add("right");else if(x===b)x.classList.add("wrong");else x.classList.add("fade");});
      c.finish(ok&&clueOk,(clueOk?"":"時間線索圈成「"+tapped+"」；")+got);
    });
    gReveal($("#tnst2"));
  }
 },
 /* ⏳ 時光機：看句子把角色送到時間線上／看時間線寫動詞 */
 time(box,it,c){
  const keys=it.adv?TN_KEYS:TN_CORE;
  if(it.mode==="tap"){
    let sel=null;
    box.innerHTML=c.head+'<div class="paper"><div class="qtype">'+c.ins+'</div><p class="qtext" style="font-size:19px">'+it.q+
      ' <button class="spk" id="tnsy">🔊</button></p><div id="tntl">'+tlHTML({})+"</div>"+'<div id="tnsp">'+tlSpots(keys,null)+"</div></div>"+
      '<div class="row"><button class="btn gold" id="tnok" disabled>確定</button></div><div id="gvd"></div>';
    $("#tnsy").onclick=()=>say(it.f);
    const bind=()=>box.querySelectorAll("[data-spot]").forEach(b=>b.onclick=()=>{
      if($("#tnok").dataset.done)return;
      sel=b.dataset.spot;$("#tntl").innerHTML=tlHTML({mark:sel,who:tnWho(it.sk,it.ak)});$("#tnsp").innerHTML=tlSpots(keys,sel);bind();$("#tnok").disabled=false;});
    bind();
    $("#tnok").onclick=()=>{if(!sel)return;$("#tnok").dataset.done=1;$("#tnok").disabled=true;
      box.querySelectorAll("[data-spot]").forEach(b=>{b.disabled=true;if(!c.test&&b.dataset.spot===it.tk)b.classList.add("right");else if(!c.test&&b.dataset.spot===sel)b.classList.add("wrong");});
      c.finish(sel===it.tk,TN[sel].c);};
  }else{
    box.innerHTML=c.head+'<div class="paper"><div class="qtype">⏳ 時光機停在這裡，寫出動詞那一段</div>'+tlHTML({mark:it.tk,who:tnWho(it.sk,it.ak)})+
      '<p class="qtext" style="font-size:18px;text-align:left;margin-top:6px">'+it.q.replace("___",'<span class="gap">______</span>')+"</p>"+
      '<input class="bl gin" id="tnin" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="'+(it.tk==="tn6"||it.tk==="tn7"?"already 放中間，例：has already eaten":"寫動詞那一段")+'" style="width:100%;font-size:18px;padding:10px;box-sizing:border-box"></div>'+
      '<div class="row"><button class="btn gold" id="tnok">'+(c.test?"下一題":"送出答案")+"</button></div><div id=\"gvd\"></div>";
    const inp=$("#tnin");setTimeout(()=>inp.focus(),60);
    inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();$("#tnok").click();}});
    $("#tnok").onclick=()=>{const v=inp.value.trim();if(!v){toast("先寫寫看");return;}
      const ok=gMatch(v,it.a);inp.disabled=true;$("#tnok").disabled=true;if(!c.test)inp.classList.add(ok?"ok":"bad");c.finish(ok,v);};
  }
 },
 /* ✏️ 自己造句：字卡排出中文的意思（有假字卡） */
 build(box,it,c){
  const all=it.tiles.concat(it.extra||[]);
  let pool=shuffle(all.map((_,i)=>i)),ans=[],locked=false;
  const draw=()=>{
    box.innerHTML=c.head+'<div class="paper"><div class="qtype">'+c.ins+'</div><div class="tnaim">🗣️ '+tnZh(it.sk,it.ak,it.tk,true)+"</div>"+
      '<div class="chips ans" style="padding:0;box-shadow:none;min-height:56px">'+(ans.length?ans.map((i,k)=>'<button class="chip" data-a="'+k+'">'+all[i]+"</button>").join(""):'<span class="ph">依序點下面的字卡（點上面的字卡可以退回）</span>')+"</div></div>"+
      '<div class="chips">'+pool.map((i,k)=>'<button class="chip" data-p="'+k+'">'+all[i]+"</button>").join("")+"</div>"+
      '<div class="row"><button class="btn gold" id="tnok"'+(ans.length<3||locked?" disabled":"")+">"+(c.test?"下一題":"送出答案")+"</button></div><div id=\"gvd\"></div>";
    if(locked){box.querySelectorAll(".chip").forEach(b=>b.disabled=true);return;}
    box.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{ans.push(pool.splice(+b.dataset.p,1)[0]);draw();});
    box.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{pool.push(ans.splice(+b.dataset.a,1)[0]);draw();});
    $("#tnok").onclick=()=>{const got=ans.map(i=>all[i]).join(" ");locked=true;draw();c.finish(gMatch(got,it.a),got);};
  };
  draw();
 }
};

/* ---------- 🎛️ 時態變身機（自由玩） ---------- */
function tnToy(){
  const st=tnToy.st||(tnToy.st={sk:"mom",ak:"spank",tm:"now",as:"plain"});
  setTop("🎛️ 時態變身機",true);window.scrollTo(0,0);
  const row=(lab,key,list)=>'<div class="tndial wrap"><span>'+lab+"</span>"+list.map(x=>'<button class="tnd'+(st[key]===x[0]?" on":"")+'" data-'+key+'="'+x[0]+'">'+x[1]+"</button>").join("")+"</div>";
  app.innerHTML='<p class="muted" style="margin:14px 0 8px">自己轉轉看！口訣：<b style="color:#fff">動詞的第一個字管時間，後面管樣子</b></p>'+
    '<div class="paper tnmach"><div id="tnpv"></div></div>'+
    '<div class="paper">'+row("⏰ 時間","tm",TN_TIME)+row("🎭 樣子","as",TN_ASP)+
    row("🙋 誰","sk",Object.keys(TS).map(k=>[k,TS[k].zh]))+row("🎬 做什麼","ak",Object.keys(TA).map(k=>[k,TA[k].ic+" "+TA[k].zh]))+"</div>"+
    '<h3 style="margin-top:16px">📋 8 大時態總表</h3><div class="paper"><table class="tngrid"><tr><th></th><th>現在</th><th>過去</th><th>未來</th></tr>'+
    TN_ASP.map(a=>"<tr><th>"+a[1]+"</th>"+["now","past","fut"].map(t=>{const k=TN_GRID[t+"|"+a[0]];return "<td>"+(k?'<button class="tncell" data-cell="'+t+"|"+a[0]+'"><b>'+TN[k].no+"</b> "+TN[k].f+"<i>"+TN[k].c+"</i></button>":"<span class=\"muted\">—</span>")+"</td>";}).join("")+"</tr>").join("")+
    '</table><p style="font-size:13px;color:var(--soft);margin:8px 0 0">⑧ 過去說的未來：<b>would do</b>（昨天說今天要）</p></div>';
  const draw=()=>{
    app.querySelectorAll(".tnd").forEach(b=>{const k=Object.keys(b.dataset)[0];b.classList.toggle("on",st[k]===b.dataset[k]);});
    const k=TN_GRID[st.tm+"|"+st.as];
    if(!k){$("#tnpv").innerHTML='<div class="tnhint" style="padding:18px 0">這一格要上國中才會學 🤫<br>8 大時態裡沒有它，換一個轉盤試試</div>';return;}
    $("#tnpv").innerHTML='<div class="tnlab">'+TN[k].no+" "+TN[k].name+"　<b>"+TN[k].f+"</b></div>"+
      '<div class="tnsent big">'+tnTokHtml(tnBuild(st.sk,st.ak,k))+'</div><div class="tnzh">'+tnZh(st.sk,st.ak,k,true)+' <button class="spk" id="tnsy">🔊</button></div>'+
      tlHTML({mark:k,who:tnWho(st.sk,st.ak)});
    $("#tnsy").onclick=()=>say(tnSent(st.sk,st.ak,k));
  };
  app.querySelectorAll(".tnd").forEach(b=>b.onclick=()=>{const k=Object.keys(b.dataset)[0];st[k]=b.dataset[k];draw();
    const t=TN_GRID[st.tm+"|"+st.as];if(t)say(tnSent(st.sk,st.ak,t));});
  app.querySelectorAll("[data-cell]").forEach(b=>b.onclick=()=>{const p=b.dataset.cell.split("|");st.tm=p[0];st.as=p[1];draw();
    say(tnSent(st.sk,st.ak,TN_GRID[b.dataset.cell]));window.scrollTo({top:0,behavior:"smooth"});});
  draw();
}
function tnToyFrom(v){V=Object.assign(v,{run:true});document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v==="gram"));tnToy();}
