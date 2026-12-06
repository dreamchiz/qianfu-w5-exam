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

import time
BUILD = time.strftime("sci-%Y%m%d-%H%M%S")
rep('<meta name="viewport"', '<meta name="qf-build" content="' + BUILD + '">\n<meta name="viewport"')
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, "w", encoding="utf-8").write(h)
print("built", OUT, len(h.encode("utf-8")), "bytes", BUILD)
