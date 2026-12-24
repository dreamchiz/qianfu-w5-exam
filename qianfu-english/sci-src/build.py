#!/usr/bin/env python3
"""把自然 Science 模組、動詞三態（考試版）、8 大時態合併進千賦英文網站（qianfu-english）。
來源：repo 裡的 qianfu-english/index.html（Netlify 上線版存檔）＋ sci-data.js / sci-app.js / sci.css
輸出：/home/claude/sci/out/index.html"""
import re, sys, os
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "base.html")
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "..", "index.html")
D = HERE + "/"
h = open(SRC, encoding="utf-8").read()

# 1) 拿掉 Netlify 自動插入的註解與 HUD（上線時 Netlify 會自己再加）
h = re.sub(r"<!-- This site is hosted on Netlify\..*?-->\n", "", h, flags=re.S)
h = re.sub(r'\n?<script async src="/\.netlify/scripts/hud[^>]*></script>\s*$', "\n", h)

if "SCI_UNITS" in h:
    sys.exit("來源已經含有自然模組，請用乾淨的上線版當來源")

def rep(a, b, n=1):
    global h
    c = h.count(a)
    if c != n:
        sys.exit("找不到或不唯一（%d）：%s" % (c, a[:80]))
    h = h.replace(a, b)

css = open(D + "sci.css", encoding="utf-8").read()
js = open(D + "sci-data.js", encoding="utf-8").read() + "\n" + open(D + "sci-app.js", encoding="utf-8").read()

rep("</style>", css + "</style>")
rep("async function boot(){", js + "\nasync function boot(){")

# 2) 掛鉤：首頁分類、路由、返回鍵、同步、錯題本、徽章
rep('{k:"sci",ic:"🔬",name:"自然 Science",sub:"即將加入"}',
    '{k:"sci",ic:"🔬",name:"自然 Science",sub:"🆕 Natural Resources 自然資源 · 每關約 10 分鐘",go:"sci"}')
rep('const p=c.k==="vocab"?pv:c.k==="gram"?pg:null;',
    'const p=c.k==="vocab"?pv:c.k==="gram"?pg:c.k==="sci"?sciPct():null;')
rep('  const vw=Object.keys(S.miss||{}).length,gw=gActiveWrong().length;\n  const pv=seasonPct(),pg=gramPct();',
    '  const vw=Object.keys(S.miss||{}).length,gw=gActiveWrong().length,sw=sciActiveWrong().length;\n  const pv=seasonPct(),pg=gramPct();')
rep("((vw+gw)?'<button class=\"tile\" id=\"hmiss\"", "((vw+gw+sw)?'<button class=\"tile\" id=\"hmiss\"")
rep("錯題本還有 '+(vw+gw)+\" 題</b>", "錯題本還有 '+(vw+gw+sw)+\" 題</b>")
rep("'<div class=\"sub\" style=\"margin-bottom:0\">單字 '+vw+\" ｜ 文法 \"+gw+\"</div></button>\"",
    "'<div class=\"sub\" style=\"margin-bottom:0\">單字 '+vw+\" ｜ 文法 \"+gw+(sw?\" ｜ 自然 \"+sw:\"\")+\"</div></button>\"")
rep('if(vw+gw)$("#hmiss").onclick=()=>go({n:"miss",mt:gw&&!vw?"g":"v"});',
    'if(vw+gw+sw)$("#hmiss").onclick=()=>go({n:"miss",mt:vw?"v":gw?"g":"s"});')
rep('ghist:"gram",miss:"miss",book:"book",set:"set"};', 'ghist:"gram",miss:"miss",book:"book",set:"set",sci:"home"};')
rep('gram:"home",gunit:"gram",ghist:"gram"};', 'gram:"home",gunit:"gram",ghist:"gram",sci:"home"};')
rep('miss:renderMiss,badge:renderBadge,set:renderSet,home:renderHome,',
    'miss:renderMiss,badge:()=>{renderBadge();app.insertAdjacentHTML("beforeend",sciBadgeHtml());},set:renderSet,home:renderHome,sci:renderSci,')
rep('$("#back").onclick=()=>{\n  $("#pop").classList.add("hide");\n',
    '$("#back").onclick=()=>{\n  $("#pop").classList.add("hide");\n  if(V.n==="sci"){sciBack();return;}\n')
rep('const SYNC_UNION={"vhist":1,"book":1,"gram.hist":1,"gram.rlog":1};',
    'const SYNC_UNION={"vhist":1,"book":1,"gram.hist":1,"gram.rlog":1,"sci.hist":1};')
rep('const SYNC_SAFE={vscore:1,home:1,map:1,gram:1,miss:1,book:1,badge:1,ghist:1,set:1};',
    'const SYNC_SAFE={vscore:1,home:1,map:1,gram:1,miss:1,book:1,badge:1,ghist:1,set:1,sci:1};')
rep("""    '<button data-mt="g" aria-pressed="'+(mt==="g")+'">文法（'+gw+"）</button></div>";
  if(mt==="g"){""",
    """    '<button data-mt="g" aria-pressed="'+(mt==="g")+'">文法（'+gw+"）</button>"+
    '<button data-mt="s" aria-pressed="'+(mt==="s")+'">自然（'+sciActiveWrong().length+"）</button></div>";
  if(mt==="s"){
    app.innerHTML="<h2>錯題本</h2>"+mtabs+sciMissHtml();
    app.querySelectorAll("[data-mt]").forEach(b=>b.onclick=()=>go({n:"miss",mt:b.dataset.mt}));
    sciMissBind();
    return;
  }
  if(mt==="g"){""")

# 3) 動詞三態（考試版）：換掉舊的動詞三態模組，舊紀錄 S.prog.verbforms 不動
a = h.index("/* ==================== 動詞三態總複習（獨立於課程，橫跨全學期） ==================== */")
b = h.index("/* ==================== 背誦模式")
vbjs = open(D + "vb-data.js", encoding="utf-8").read() + "\n" + open(D + "vb-app.js", encoding="utf-8").read() + "\n"
h = h[:a] + vbjs + h[b:]
rep("</style>", open(D + "vb.css", encoding="utf-8").read() + "</style>")
rep("""'<div class="sub">全學期 '+verbPool().length+" 個動詞的三態學習、複習與測驗（獨立計分）</div>\"""",
    """'<div class="sub">老師的 '+verbPool().length+" 個不規則動詞：給一個寫另外兩個 · 測驗 50 題 100 分過關</div>\"""")
rep("function vLessonName(lid){", 'function vLessonName(lid){\n  if(lid==="vb3")return "動詞三態";')
rep('  if(V.n==="sci"){sciBack();return;}\n', '  if(V.n==="sci"){sciBack();return;}\n  if(V.n==="verbs"&&V.run){go({n:"verbs"});return;}\n')
rep('const SYNC_SAFE={vscore:1,home:1,map:1,gram:1,miss:1,book:1,badge:1,ghist:1,set:1,sci:1};',
    'const SYNC_SAFE={vscore:1,home:1,map:1,gram:1,miss:1,book:1,badge:1,ghist:1,set:1,sci:1,verbs:1};')
rep("""'<button data-mt="s" aria-pressed="'+(mt==="s")+'">自然（'+sciActiveWrong().length+"）</button></div>";
  if(mt==="s"){""",
    """'<button data-mt="s" aria-pressed="'+(mt==="s")+'">自然（'+sciActiveWrong().length+"）</button>"+
    '<button data-mt="vb" aria-pressed="'+(mt==="vb")+'">動詞（'+vbActiveMiss().length+"）</button></div>";
  if(mt==="vb"){
    app.innerHTML="<h2>錯題本</h2>"+mtabs+vbMissHtml();
    app.querySelectorAll("[data-mt]").forEach(b=>b.onclick=()=>go({n:"miss",mt:b.dataset.mt}));
    if($("#vbdall"))$("#vbdall").onclick=()=>vbDrill(vbActiveMiss());
    return;
  }
  if(mt==="s"){""")
rep("""'<div class="cats">'+CATS.map(c=>{""",
    """(()=>{const vp=verbProg(),vm=vbActiveMiss().length;return '<button class="tile" id="hverb" style="margin:12px 0 4px;background:#E7F0FF"><div class="h"><b>🔤 動詞三態（考試範圍 115 個）</b><span>'+(vp.done?"🏅 已通過":pct(vp.all)+"%")+"</span></div>"+
      '<div class="sub" style="margin-bottom:6px">老師給一個字，寫出另外兩個'+(vm?" ｜ 錯題 "+vm+" 個":"")+'</div><div class="bar"><i style="width:'+pct(vp.all)+'%"></i></div></button>';})()+
    '<div class="cats">'+CATS.map(c=>{""")
rep('app.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>go({n:b.dataset.go}));',
    'app.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>go({n:b.dataset.go}));\n  $("#hverb").onclick=()=>go({n:"verbs"});')
rep("全學期動詞三態<br>", "動詞三態 115 個<br>")

# 4) 秒懂 8 大時態（文法 u5 基本 5 個、u6 進階 3 個）
rd = lambda f: open(D + f, encoding="utf-8").read()
rep("/* ==================== 文法 Grammar 模組 ==================== */", rd("tn-data.js") + "\n/* ==================== 文法 Grammar 模組 ==================== */")
rep("const GSTEPS=[", rd("tn-flow.js") + "\n" + rd("tn-app.js") + "\nconst GSTEPS=[")
rep("</style>", rd("tn.css") + "</style>")
rep('  if(it.t==="mc"){', '  if(TN_TYPES[it.t]){TN_TYPES[it.t](box,it,{head,ins,test,finish});return;}\n  if(it.t==="mc"){')
rep("const g=G(),allPassed=GU.every(u=>GUp(u.id).testPassed);", "const g=G(),allPassed=GU.filter(u=>!u.tn).every(u=>GUp(u.id).testPassed);")
rep("  GU.slice().sort((a,b)=>(b.exam?1:0)-(a.exam?1:0)).forEach(u=>{",
    "  GU.slice().sort((a,b)=>(b.exam?1:0)-(a.exam?1:0)).forEach(u=>{\n    if(u.lockBy&&!GUp(u.lockBy).testPassed){h+='<div class=\"stop\"><div class=\"dot\"></div><div class=\"tile lock\"><div class=\"h\"><b>'+u.icon+\" \"+u.title+'</b><span>🔒</span></div><div class=\"sub\" style=\"margin-bottom:0\">'+GUN(u.lockBy).title+' 單元測驗 100 分後打開</div></div></div>';return;}")
rep("（金框的兩個單元）</div></div>';",
    "（金框的兩個單元）</div></div>';\n  h+='<button class=\"tile tntile\" id=\"gtn\"><div class=\"h\"><b>🕰️ 秒懂英語 8 大時態</b><span>'+(GUp(\"u5\").testPassed?\"✓ 基本過關\":\"🆕\")+'</span></div><div class=\"sub\" style=\"margin-bottom:6px\">你媽<span class=\"tnc\">天天</span>揍你、<span class=\"tnc\">昨天</span>揍了你、<span class=\"tnc\">正在</span>揍你…</div><div class=\"sub\" style=\"margin-bottom:0\">動詞的第一個字管時間，後面管樣子 ▶</div></button>'+\n    '<div class=\"row\" style=\"margin-top:-4px\"><button class=\"btn\" id=\"gtoy\">🎛️ 時態變身機（自由玩）</button></div>';")
rep('if($("#gwarm"))$("#gwarm").onclick=()=>gWarmup();',
    'if($("#gwarm"))$("#gwarm").onclick=()=>gWarmup();\n  $("#gtn").onclick=()=>go({n:"gunit",u:GUp("u5").testPassed?"u6":"u5",tab:"path"});\n  $("#gtoy").onclick=()=>tnToyFrom({n:"gram"});')
rep('nodes.push({ic:"📘",name:"課本 "+u.secs[k].name,', 'nodes.push({ic:u.tn?"🎮":"📘",name:(u.tn?"":"課本 ")+u.secs[k].name,')
rep("const pool=GU.flatMap(u=>u.items);", "const pool=GU.filter(u=>!u.tn).flatMap(u=>u.items);")
rep("const a=GU.reduce((x,u)=>x+gUnitProg(u.id).all,0)/GU.length;", "const GT=GU.filter(u=>!u.tn),a=GT.reduce((x,u)=>x+gUnitProg(u.id).all,0)/GT.length;")
rep("  h+='<div class=\"stops\" style=\"margin-top:14px\">';",
    "  if(u.tn)h+='<div class=\"row\" style=\"margin-top:8px\"><button class=\"btn\" id=\"gtoy2\">🎛️ 時態變身機（自由玩）</button></div>';\n  h+='<div class=\"stops\" style=\"margin-top:14px\">';")
rep('$("#gdeck").onclick=()=>go({n:"gunit",u:u.id,tab:"memo"});',
    '$("#gdeck").onclick=()=>go({n:"gunit",u:u.id,tab:"memo"});\n  if($("#gtoy2"))$("#gtoy2").onclick=()=>tnToyFrom({n:"gunit",u:u.id,tab:"path"});')
rep("'<div class=\"paper\" id=\"cbox\"></div>'+",
    "(r.tl&&st[0]===\"anim\"?'<div class=\"paper\" style=\"padding:8px 10px\">'+tlHTML({mark:r.tl})+'</div>':'')+'<div class=\"paper\" id=\"cbox\"></div>'+")

# 5) 複習時間紀錄＋每一輪適量（錯題先出、同一題一輪最多 3 次）
rep("</style>", rd("tt.css") + "</style>")
rep("function runMixed(l){", "function runMixedOld(l){")
rep("const GSTEPS=[", rd("tt-app.js") + "\nconst GSTEPS=[")
rep('if(ok){p.stage[wi][s]=true;s++;save();}else{addMiss(d);toast("這一關再試一次");}',
    'if(ok){p.stage[wi][s]=true;s++;save();}else{addMiss(d);if(rqOK("st"+wi+"_"+s))toast("這一關再試一次");else{toast("這一關錯三次了，先換別的，下次再練");return go({...V});}}')
rep("const firstWrong=new Set();", "const firstWrong=new Set(),left=new Set();rqReset();")
rep('else{if(firstTime)firstWrong.add(key);queue.push(q);addMiss(q.d);wrongWords.add(q.d.w);toast("答錯了，這題會再考一次");}',
    'else{if(firstTime)firstWrong.add(key);addMiss(q.d);wrongWords.add(q.d.w);if(rqOK(key)){queue.push(q);toast("答錯了，這題會再考一次");}else{left.add(key);toast("這題錯三次了，先放進錯題本，下次先考");}}')
rep("const pass=t<2||first>=FINAL_PASS;", "const pass=t<2?left.size===0:first>=FINAL_PASS;")
rep("if(t===2)queue=finalOrder(queue,p.finWrong);", "queue=finalOrder(queue,t===2?p.finWrong:p[\"tw\"+t]);")
rep("if(t===2){p.finWrong=[...firstWrong];p.finLast=first;}", "if(t===2){p.finWrong=[...firstWrong];p.finLast=first;}else p[\"tw\"+t]=[...firstWrong];")
rep('const msg=t<2?"錯的題目重考到全對，本關已通過。":', 'const msg=t<2?(left.size?"有 "+left.size+" 題錯了三次，先放進錯題本，本關還沒通過；下次再考時這些題會先出。":"錯的題目重考到全對，本關已通過。"):')
rep("每一關都要全部答對才能過關；答錯的題目會重新排進本場考試，直到全對為止。", "每一關都要全部答對才能過關；答錯的題目本場最多再考 2 次，還是錯就先放進錯題本，下次先考。")
h = h.replace("const x=queue.shift();if(!ok)queue.push(x);", "const x=queue.shift();if(!ok&&rqOK(x))queue.push(x);")
h = h.replace("else{queue.push(x);wrongSet.add(d.w);}", "else{if(rqOK(x))queue.push(x);else addMiss(d);wrongSet.add(d.w);}")
rep("const total=queue.length,wrongSet=new Set();let firstOk=0;const seen=new Set();", "const total=queue.length,wrongSet=new Set();let firstOk=0;const seen=new Set();rqReset();queue=rqFirst(\"rc\"+l.id,queue);")
rep("const total=queue.length,seen=new Set(),wrongSet=new Set();let firstOk=0;", "const total=queue.length,seen=new Set(),wrongSet=new Set();let firstOk=0;rqReset();queue=rqFirst(\"mg\"+l.id,queue);")
rep("rc.test=true;save();", "if(rqLeft()){rqEnd(\"背誦測驗\",null,\"rc\"+l.id,total-rqLeft());return;}rqDone(\"rc\"+l.id);rc.test=true;save();")
rep("mg.testDone=true;save();", "if(rqLeft()){rqEnd(\"綜合測驗\",null,\"mg\"+l.id,total-rqLeft());return;}rqDone(\"mg\"+l.id);mg.testDone=true;save();")
rep("const queue=list.slice(),first={},total=list.length;", "const queue=list.slice(),first={},total=list.length;rqReset();")
rep("if(ok)done++;else queue.splice(Math.min(queue.length,2),0,it);", "if(ok)done++;else if(rqOK(it.id||it))queue.splice(Math.min(queue.length,2),0,it);else{done++;toast(\"這題先放進錯題本，下次再練\");}")
rep("let queue=list.slice();const total=list.length;let done=0;", "let queue=list.slice();const total=list.length;let done=0;rqReset();")
rep("if(ok)done++;else queue.splice(Math.min(queue.length,3),0,it);", "if(ok)done++;else if(rqOK(it))queue.splice(Math.min(queue.length,3),0,it);else done++;")
rep("let queue=shuffle(ids.filter(id=>w[id]&&!w[id].fixed));", "let queue=shuffle(ids.filter(id=>w[id]&&!w[id].fixed).sort((a,b)=>(w[b].n||0)-(w[a].n||0)).slice(0,tRoundN(\"g:\",6,15)));rqReset();")
rep("else queue.splice(Math.min(queue.length,2),0,id);}", "else if(rqOK(id))queue.splice(Math.min(queue.length,2),0,id);}")
rep("else{rec.streak=0;rec.n++;queue.splice(Math.min(queue.length,2),0,id);}", "else{rec.streak=0;rec.n++;if(rqOK(id))queue.splice(Math.min(queue.length,2),0,id);}")
rep("'+total+\" 題都已經連續答對 2 次。</p></div>\"", "'+(gActiveWrong().length?\"這一輪練了 \"+total+\" 題；還有 \"+gActiveWrong().length+\" 題沒訂正，下次再練。\":total+\" 題都訂正完了 👏\")+\"</p></div>\"")
rep("let queue=shuffle((only||Object.keys(np.wrong)).filter(w=>w in np.wrong).map(w=>ws.find(x=>x.w===w)).filter(Boolean));",
    "let queue=shuffle((only||Object.keys(np.wrong)).filter(w=>w in np.wrong).map(w=>ws.find(x=>x.w===w)).filter(Boolean)).slice(0,tRoundN(\"w:\",6,15));rqReset();")
rep("else queue.splice(Math.min(queue.length,2),0,x);}", "else if(rqOK(x.w))queue.splice(Math.min(queue.length,2),0,x);}")
rep("else{np.wrong[x.w]=0;queue.splice(Math.min(queue.length,2),0,x);}", "else{np.wrong[x.w]=0;if(rqOK(x.w))queue.splice(Math.min(queue.length,2),0,x);}")
rep("錯的生字都訂正完了！", "'+(Object.keys(np.wrong).length?\"這一輪練完了，還有 \"+Object.keys(np.wrong).length+\" 個下次再練\":\"錯的生字都訂正完了！\")+'")
rep('$("#go").onclick=()=>drill(shuffle(list));', '$("#go").onclick=()=>drill(missRound(list));')
rep("'<div class=\"row\"><button class=\"btn gold\" id=\"go\">開始反覆練習（'+list.length+\" 字）</button></div>\"",
    "'<div class=\"row\"><button class=\"btn gold\" id=\"go\">練一輪（'+Math.min(list.length,tRoundN(\"miss\",8,25))+\" 字，約 \"+tEst(Math.min(list.length,tRoundN(\"miss\",8,25)),\"miss\")+\" 分鐘）</button></div>\"+(list.length>tRoundN(\"miss\",8,25)?'<p class=\"muted\" style=\"font-size:13px\">錯最多次的字先練；一輪練完就可以停，剩下的下次再練。</p>':\"\")")
rep("連續答對兩次的字已經移除。", "'+\"錯題本還有 \"+Object.keys(S.miss).length+\" 個字，下次再練。每個字連續答對 2 次就會移出。\"+'")
rep("'<div style=\"font-size:18px;font-weight:800\">'+TIER_NAME[t]+(t===2?", "(pass?\"\":'<div style=\"font-size:20px;font-weight:800;color:#C2410C\">差一點就過關！</div>')+'<div style=\"font-size:18px;font-weight:800\">'+TIER_NAME[t]+(t===2?")
rep("這一輪錯題訂正完了", "這一輪練完了！")
rep("renderQ(buildQ(m,shuffle(ALL_TYPES)[0],pool),m,ok=>{", "renderQ(buildQ(m,missType(m),pool),m,ok=>{")
rep('const sp=$("#sp");if(sp){sp.disabled=true;sp.style.borderColor=ok?"var(--mint)":"var(--coral)";}',
    'const sp=$("#sp");if(sp){sp.disabled=true;sp.style.borderColor=ok?"var(--mint)":"var(--coral)";}\n    tAns(ok);if(!ok)qwAdd(d,q.type);')
rep("function finish(ok,got){", "function finish(ok,got){\n    tAns(ok);")
rep("try{speechSynthesis.cancel();}catch(e){}if(typeof gAnimTok", "RQ.clear();RQL.clear();try{speechSynthesis.cancel();}catch(e){}if(typeof gAnimTok")
rep("set:renderSet,home:renderHome,sci:renderSci,", "set:renderSet,home:renderHome,sci:renderSci,time:renderTime,")
rep('ghist:"gram",miss:"miss",book:"book",set:"set",sci:"home"};', 'ghist:"gram",miss:"miss",book:"book",set:"set",sci:"home",time:"set"};')
rep('gram:"home",gunit:"gram",ghist:"gram",sci:"home"};', 'gram:"home",gunit:"gram",ghist:"gram",sci:"home",time:"set"};')
rep("ghist:1,set:1,sci:1,verbs:1};", "ghist:1,set:1,sci:1,verbs:1,time:1};")
rep("<h1>千賦的英文學習</h1><p>華盛頓小學四年級 · 2026 Fall</p></div>'+", "<h1>千賦的英文學習</h1><p>華盛頓小學四年級 · 2026 Fall</p></div>'+ttHomeLine()+")
rep('$("#hverb").onclick=()=>go({n:"verbs"});', '$("#hverb").onclick=()=>go({n:"verbs"});\n  if($("#htime"))$("#htime").onclick=()=>go({n:"time"});')
rep("'<h3 style=\"margin-top:20px\">備份進度</h3>'+", "'<div class=\"row\"><button class=\"btn gold\" id=\"tset\">⏱️ 複習時間紀錄（家長看）</button></div>'+\n    '<h3 style=\"margin-top:20px\">備份進度</h3>'+")
rep('  $("#ex").onclick=()=>{', '  $("#tset").onclick=()=>go({n:"time"});\n  $("#ex").onclick=()=>{')
rep("'<div class=\"row\"><button class=\"btn\" id=\"vsg\">🧩 看文法成績紀錄</button></div>';", "'<div class=\"row\"><button class=\"btn\" id=\"vsg\">🧩 看文法成績紀錄</button><button class=\"btn\" id=\"vst\">⏱️ 複習時間</button></div>';")
rep('$("#vsg").onclick=()=>go({n:"ghist"});', '$("#vsg").onclick=()=>go({n:"ghist"});$("#vst").onclick=()=>go({n:"time"});')

# 6) 週考複習（12/23 講義）：空白考題、100 分通關、錯題練到會、預估／實際複習時間
rep("</style>", rd("wk.css") + "</style>")
rep("const GSTEPS=[", rd("wk-app.js") + "\nconst GSTEPS=[")
rep("time:renderTime,", "time:renderTime,wk:renderWk,")
rep('if(!confirm("考試還沒考完！現在離開，這次就不算分數。確定要離開嗎？"))return;TEST_LOCK=false;}',
    'if(!confirm(WK_LIVE?"考試還沒考完！現在離開會記成「沒考完」，答錯的題目還是要先練。確定要離開嗎？":"考試還沒考完！現在離開，這次就不算分數。確定要離開嗎？"))return;TEST_LOCK=false;wkLeave();}')
rep('sci:"home",time:"set"};', 'sci:"home",time:"set",wk:"home"};', 2)
rep("ghist:1,set:1,sci:1,verbs:1,time:1};", "ghist:1,set:1,sci:1,verbs:1,time:1,wk:1};")
rep('  if(V.n==="verbs"&&V.run){go({n:"verbs"});return;}\n', '  if(V.n==="verbs"&&V.run){go({n:"verbs"});return;}\n  if(V.n==="wk"&&V.m&&V.m!=="home"){go({n:"wk"});return;}\n')
rep('if(lid==="vb3")return "動詞三態";', 'if(lid==="vb3")return "動詞三態";\n  if(lid==="wk1223")return "週考複習 12/23";')
rep("<h1>千賦的英文學習</h1><p>華盛頓小學四年級 · 2026 Fall</p></div>'+ttHomeLine()+", "<h1>千賦的英文學習</h1><p>華盛頓小學四年級 · 2026 Fall</p></div>'+ttHomeLine()+wkTile(\"hwk\")+")
rep('  if($("#htime"))$("#htime").onclick=()=>go({n:"time"});', '  if($("#htime"))$("#htime").onclick=()=>go({n:"time"});\n  if($("#hwk"))$("#hwk").onclick=()=>go({n:"wk"});')
rep("""    '<div class="vtools"><button class="btn" id="tverb">""", """    wkTile("mwk")+'<div class="vtools"><button class="btn" id="tverb">""")
rep('  $("#tverb").onclick=()=>go({n:"verbs",vtab:"study",vi:0});', '  $("#tverb").onclick=()=>go({n:"verbs",vtab:"study",vi:0});\n  $("#mwk").onclick=()=>go({n:"wk"});')

# 7) 期末考單字範圍 W10–15（範圍標示、分段模擬考）＋每次測驗後的錯題訂正清單
rep("</style>", rd("ex.css") + "</style>")
rep("const GSTEPS=[", rd("ex-app.js") + "\nconst GSTEPS=[")
rep("time:renderTime,wk:renderWk,", "time:renderTime,wk:renderWk,exam:renderExam,")
rep('sci:"home",time:"set",wk:"home"};', 'sci:"home",time:"set",wk:"home",exam:"map"};', 2)
rep("time:1,wk:1};", "time:1,wk:1,exam:1};")
rep('  if(V.n==="wk"&&V.m&&V.m!=="home"){go({n:"wk"});return;}\n', '  if(V.n==="wk"&&V.m&&V.m!=="home"){go({n:"wk"});return;}\n  if(V.n==="exam"&&V.part!==undefined){go({n:"exam"});return;}\n')
rep('if(lid==="wk1223")return "週考複習 12/23";', 'if(lid==="wk1223")return "週考複習 12/23";\n  if(/^ex\\d$/.test(lid))return exPartName(lid);')
rep("  S.vhist.push({d:Date.now(),lid:lid,kind:kind,score:score,n:total,wrong:(wrong||[]).slice(0,60),sec:sec||0});\n  save();\n}",
    "  S.vhist.push({d:Date.now(),lid:lid,kind:kind,score:score,n:total,wrong:(wrong||[]).slice(0,60),sec:sec||0});\n  save();\n  try{fixFrom(kind,lid,wrong);}catch(e){}\n}")
rep("gunit:renderGUnit,ghist:renderGHist}[v.n])();\n}", "gunit:renderGUnit,ghist:renderGHist}[v.n])();\n  try{fixAfterGo();}catch(e){}\n}")
rep('G().hist.push({d:Date.now(),u:u.id,kind:"單元測驗",score:res.score,sec:res.sec,wrong:res.wrong,ans:res.ans});',
    'G().hist.push({d:Date.now(),u:u.id,kind:"單元測驗",score:res.score,sec:res.sec,wrong:res.wrong,ans:res.ans});try{fixSoon("g",res.wrong);}catch(e){}')
rep('g.hist.push({d:Date.now(),u:"big",kind:"文法大考",score:res.score,sec:res.sec,wrong:res.wrong,ans:res.ans});',
    'g.hist.push({d:Date.now(),u:"big",kind:"文法大考",score:res.score,sec:res.sec,wrong:res.wrong,ans:res.ans});try{fixSoon("g",res.wrong);}catch(e){}')
rep("ttHomeLine()+wkTile(\"hwk\")+", "ttHomeLine()+exTile(\"hex\")+wkTile(\"hwk\")+")
rep('  if($("#hwk"))$("#hwk").onclick=()=>go({n:"wk"});', '  if($("#hwk"))$("#hwk").onclick=()=>go({n:"wk"});\n  if($("#hex"))$("#hex").onclick=()=>go({n:"exam"});')
rep('if(vw+gw+sw)$("#hmiss").onclick=()=>go({n:"miss",mt:vw?"v":gw?"g":"s"});', 'if($("#hmiss"))$("#hmiss").onclick=()=>fixPrompt(null,null,true);')
rep("((vw+gw+sw)?'<button class=\"tile\" id=\"hmiss\"", "(fixTotal()?'<button class=\"tile\" id=\"hmiss\"")
rep("錯題本還有 '+(vw+gw+sw)+\" 題</b>", "錯題本還有 '+fixTotal()+\" 題</b>")
rep("'<div class=\"sub\" style=\"margin-bottom:0\">單字 '+vw+\" ｜ 文法 \"+gw+(sw?\" ｜ 自然 \"+sw:\"\")+\"</div></button>\"",
    "'<div class=\"sub\" style=\"margin-bottom:0\">'+fixList().slice(0,3).map(x=>x.name.replace(/（.*）/,\"\")+\" \"+x.n).join(\" ｜ \")+(fixList().length>3?\" …\":\"\")+\"</div></button>\"")
rep("function drill(queue){", "function drillOld(queue){")
rep('if(!confirm(WK_LIVE?', 'if(!confirm((WK_LIVE||EX_LIVE)?')
rep('TEST_LOCK=false;wkLeave();}', 'TEST_LOCK=false;wkLeave();exLeave();}')
rep("RQ.clear();RQL.clear();try{speechSynthesis.cancel();}catch(e){}if(typeof gAnimTok", "RQ.clear();RQL.clear();fixCancel();try{speechSynthesis.cancel();}catch(e){}if(typeof gAnimTok")
rep('$("#bk").onclick=()=>paneNW();return;}', '$("#bk").onclick=()=>{paneNW();try{fixAfterGo(true);}catch(e){}};return;}')
rep("""    wkTile("mwk")+'<div class="vtools">""", """    exTile("mex")+wkTile("mwk")+'<div class="vtools">""")
rep('  $("#mwk").onclick=()=>go({n:"wk"});', '  $("#mwk").onclick=()=>go({n:"wk"});\n  $("#mex").onclick=()=>go({n:"exam"});')
rep("""'</div><div class="sub">'+l.title+" · "+l.words.length+" 字</div>"+""",
    """'</div><div class="sub">'+l.title+" · "+l.words.length+" 字"+(exInRange(w)?'<b class="extag">📌 期末考</b>':(w>15?'<span class="exout">不在這次期末考</span>':""))+"</div>"+""")
rep("""    '<p class="muted">複習、混合複習、測驗、段考、總模考答錯的字都會留在這裡，連續答對兩次才會移除。</p>'+""",
    """    '<div class="row"><button class="btn gold" id="fixord">📋 照順序訂正（期末考 W10–15 的先）</button></div>'+
    '<p class="muted">複習、混合複習、測驗、段考、總模考答錯的字都會留在這裡，連續答對兩次才會移除。</p>'+""")

# 8) 段考 3 改成期末考範圍 W10–15：直接開放、95 分以上通關、上次錯的先考；總模考／動詞三態格子固定在地圖最後
rep("const TERMS=chunkList(SEMESTER_WEEKS,3); // [1-5],[6,10-13],[14-17]",
    "const TERMS=[[1,2,3,4,5],[6,10,11,12,13],[10,11,12,13,14,15]]; // 段考 3＝期末考範圍 W10–15（12-23 家長指定）\nfunction termPass(ti){return ti===2?95:100;}")
rep("function termReady(ti){return TERMS[ti].every(", "function termReady(ti){if(ti===2)return true;return TERMS[ti].every(")
rep('function termDone(ti){const w=termWords(ti);const p=P("term"+ti);return w.length>0&&p.best>=w.length;}',
    'function termDone(ti){const w=termWords(ti);const p=P("term"+ti);return w.length>0&&p.best>=Math.ceil(w.length*termPass(ti)/100);}')
rep("""" 綜合測驗 · "+tw.length+" 題，滿分才通過</div>"+""",
    """" 綜合測驗 · "+tw.length+" 題，"+(termPass(ti)<100?termPass(ti)+" 分以上通過":"滿分才通過")+(ti===2?' <b class="extag">📌 期末考</b>':"")+"</div>"+""")
rep("      if(ti===TERMS.length-1){", "    }\n    if(w===SEMESTER_WEEKS[SEMESTER_WEEKS.length-1]){{")
rep("  const prog=P(progKey),need=words.length,host=$(\"#pane\");\n  const qs=shuffle(words).map(d=>({d,type:shuffle(ALL_TYPES)[0]}));",
    "  const prog=P(progKey),passPct=/^term\\d$/.test(progKey)?termPass(+progKey.slice(4)):100,need=Math.ceil(words.length*passPct/100),host=$(\"#pane\");\n"+
    "  const lw=new Set(prog.lastWrong||[]);\n"+
    "  const qs=shuffle(words.filter(d=>lw.has(d.w))).concat(shuffle(words.filter(d=>!lw.has(d.w)))).map(d=>({d,type:shuffle(ALL_TYPES)[0]}));")
rep("""" 題，目前最佳 "+prog.best+" / "+need+""", """" 題，目前最佳 "+prog.best+" / "+words.length+""")
rep("""    "。<br><b>必須滿分才算通過。</b></p></div>\"""",
    """    "。<br><b>"+(passPct<100?"答對 "+need+" 題（"+passPct+" 分）以上才算通過":"必須滿分才算通過")+"。</b>"+(lw.size?"<br>上次錯的 "+lw.size+" 題會先考。":"")+"</p></div>\"""")
rep("    if(score>prog.best){prog.best=score;save();}", "    if(score>prog.best)prog.best=score;\n    prog.lastWrong=wrong.map(d=>d.w);save();")
rep('(full?"滿分通過！榮譽已入手。":', '(full?(passPct<100?passPct+" 分以上，通過！榮譽已入手。":"滿分通過！榮譽已入手。"):')

# 9) 學校期末考範圍單（12-23）：單字題型「看英文解釋選單字」＋句子填空；文法期末考 W10–16 四個單元
rep('const ALL_TYPES=["e2c","def_mc","c2e","def_fill","sentence_fill","listen"];',
    'const ALL_TYPES=["e2c","def_mc","c2e","def_fill","sentence_fill","listen","def_word"];\nconst EXAM_TYPES=["def_word","sentence_fill"]; // 學校期末考：單字與英文解釋配對、文意字彙')
rep('  e2c:"英翻中（選擇）",', '  e2c:"英翻中（選擇）",\n  def_word:"看英文解釋，選出單字",')
rep('  if(type==="def_fill")', '  if(type==="def_word"){\n    if(d.def.toLowerCase().indexOf(d.w.toLowerCase())>-1)return buildQ(d,"def_fill",pool,sIdx); /* 解釋裡有答案就換題型 */\n    return {label,body:\'<p class="qtext">\'+d.def+"</p>",opts:mix().map(o=>({t:o.w,ok:o.w===d.w})),ans:d.w,type};}\n  if(type==="def_fill")')
rep(".concat(shuffle(words.filter(d=>!lw.has(d.w)))).map(d=>({d,type:shuffle(ALL_TYPES)[0]}));",
    ".concat(shuffle(words.filter(d=>!lw.has(d.w)))).map((d,i)=>({d,type:progKey===\"term2\"?EXAM_TYPES[i%2]:shuffle(ALL_TYPES)[0]}));")
rep('GU.forEach(u=>{if(u.id==="u3"||u.id==="u4")u.exam=true;});', 'GU.forEach(u=>{if(/^u[1-4]$/.test(u.id))u.exam=true;}); // 期末考 W10–16 四個單元（12-23 學校範圍單）')
rep("<b>📌 這次段考：Week 14–16</b>", "<b>📌 期末考 1/7（四）：Week 10–16</b>")
rep("先練 ✅ 現在完成式、⚖️ too 和 enough（金框的兩個單元）", "四個單元都考：⏰ 現在簡單式、🚣 副詞的順序、✅ 現在完成式、⚖️ too / enough（金框）")
rep('sub:"📌 段考範圍：Week 14–16 現在完成式、too / enough"', 'sub:"📌 期末考 1/7：W10–16 現在簡單式、副詞、現在完成式、too / enough"')
rep('<b style="color:#E0523F">📌 這次段考範圍</b>', '<b style="color:#E0523F">📌 期末考範圍（1/7）</b>')
rep('sub:"Wonders 4.1-2 · 每週單字、默寫、段考"', 'sub:"📌 期末考 1/6：Week 10–15 單字（英文解釋配對、句子填空）"')

# 10) 寫作小鎮 Writing（12/29 期末考）：8 棟樓一棟接一棟、通行證考試、作文考場（自動批改）
rep("</style>", rd("wr.css") + "</style>")
rep("const GSTEPS=[", "\n".join(rd(f) for f in ("wr-data.js", "wr-dict.js", "wr-check.js", "wr-app.js")) + "\nconst GSTEPS=[")
rep("time:renderTime,wk:renderWk,exam:renderExam,", "time:renderTime,wk:renderWk,exam:renderExam,wr:renderWr,")
rep('wk:"home",exam:"map"};', 'wk:"home",exam:"map",wr:"home"};', 2)
rep("time:1,wk:1,exam:1};", "time:1,wk:1,exam:1,wr:1};")
rep('  if(V.n==="exam"&&V.part!==undefined){go({n:"exam"});return;}\n', '  if(V.n==="exam"&&V.part!==undefined){go({n:"exam"});return;}\n  if(V.n==="wr"){wrBack();return;}\n')
rep('if(lid==="wk1223")return "週考複習 12/23";', 'if(lid==="wk1223")return "週考複習 12/23";\n  if(lid===WR_LID)return "寫作";')
rep('  if(lid==="wk1223")return fixSoon("wk",wrong);', '  if(lid==="wk1223")return fixSoon("wk",wrong);\n  if(lid===WR_LID)return fixSoon("wr",wrong);')
rep('  else if(n==="wk"){u="wk:1223";', '  else if(n==="wr"){u="wr:1229";ul="寫作 Writing";a=V.m==="b"?WR_B[V.b].name:WR_ACT[V.m||"home"]||"首頁";}\n  else if(n==="wk"){u="wk:1223";')
rep('  try{const t=WKP().todo.length;', '  try{const t=wrActive().length;if(t)L.push({k:"wr",ic:"✍️",name:"寫作錯題（12/29 考）",n:t,pr:1,run:()=>{FIX_CHAIN=true;wrGo("drill");}});}catch(e){}\n  try{const t=WKP().todo.length;')
rep('ttHomeLine()+exTile("hex")', 'ttHomeLine()+wrTile("hwr")+exTile("hex")')
rep('  if($("#hwk"))$("#hwk").onclick=()=>go({n:"wk"});', '  if($("#hwk"))$("#hwk").onclick=()=>go({n:"wk"});\n  if($("#hwr"))$("#hwr").onclick=()=>go({n:"wr"});')
rep('  {k:"phon",ic:"🔊",', '  {k:"wr",ic:"✍️",name:"寫作 Writing",sub:"📌 期末考 12/29：寫作小鎮 8 棟樓、換題目作文",go:"wr"},\n  {k:"phon",ic:"🔊",')
rep('c.k==="sci"?sciPct():null;', 'c.k==="sci"?sciPct():c.k==="wr"?wrPct():null;')

import time
BUILD = time.strftime("sci-%Y%m%d-%H%M%S")
rep('<meta name="viewport"', '<meta name="qf-build" content="' + BUILD + '">\n<meta name="viewport"')
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, "w", encoding="utf-8").write(h)
print("built", OUT, len(h.encode("utf-8")), "bytes", BUILD)
