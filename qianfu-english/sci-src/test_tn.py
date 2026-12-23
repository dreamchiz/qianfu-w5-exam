"""8 大時態無頭瀏覽器測試（雲端攔截成假資料）。python3 test_tn.py [截圖資料夾]"""
import json, sys, os
from playwright.sync_api import sync_playwright
URL = "http://localhost:8765/"
SHOT = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/tnshots/"
os.makedirs(SHOT, exist_ok=True)
OLD = {"prog": {"w1": {"seen": {"0": True}, "tier": {"0": True}, "best": 80}},
  "miss": {"grin": {"w": "grin", "pos": "v.", "zh": "露齒笑", "n": 2, "streak": 1}},
  "vhist": [{"d": 1763000000000, "score": 92, "lid": "w1", "kind": "最終測驗", "n": 60, "wrong": []}],
  "gram": {"u": {"u3": {"read": {"pp1": True}, "sec": {}, "rule": {}, "testBest": 84, "testPassed": False, "lastWrong": []}},
           "wrong": {}, "hist": [{"d": 1763100000000, "score": 84, "u": "u3", "kind": "單元測驗", "sec": 300, "wrong": []}],
           "big": {"best": 0, "passed": False, "lastWrong": []}, "seeded": 1},
  "vb3": {"rv": {"1": True}, "ok": {}, "at": {}, "lp": {}, "miss": {}, "lastWrong": [], "best": 0, "passed": False},
  "_ts": 1763200000000}
REMOTE = {"doc": json.loads(json.dumps(OLD)), "puts": 0}
errors = []
def fs_route(route):
    req = route.request
    if req.method == "GET":
        route.fulfill(status=200, content_type="application/json", body=json.dumps({"fields": {"json": {"stringValue": json.dumps(REMOTE["doc"])}}}))
    else:
        REMOTE["doc"] = json.loads(json.loads(req.post_data)["fields"]["json"]["stringValue"]); REMOTE["puts"] += 1
        route.fulfill(status=200, content_type="application/json", body="{}")
def block(route):
    u = route.request.url
    if "firestore.googleapis.com" in u: route.fallback()
    elif u.startswith(URL) or u.startswith("data:"): route.continue_()
    else: route.abort()

def answer(page, it, correct=True):
    """回答目前畫面上的 gAsk 題目（真的點按鈕）"""
    t = it["t"]
    if t == "morph":
        tm, asp = page.evaluate("k=>TN_POS[k]", it["tk"])
        if not correct: asp = "ing" if asp != "ing" else "plain"
        page.click(f'[data-tm="{tm}"]'); page.click(f'[data-as="{asp}"]'); page.click("#tnok")
    elif t == "detect":
        first = it["clue"].split(" ")[0]
        btns = page.locator("[data-w]")
        for k in range(btns.count()):
            nm = lambda x: "".join(ch for ch in x.lower() if ch.isalnum() or ch == "'")
            if nm(btns.nth(k).inner_text()) == nm(first): btns.nth(k).click(); break
        idx = page.evaluate("([a,c])=>[...document.querySelectorAll('#tnst2 .opt')].findIndex(b=>(b.textContent===a)===c)", [it["a"], correct])
        page.locator("#tnst2 .opt").nth(idx).click()
    elif t == "time":
        if it["mode"] == "tap":
            k = it["tk"] if correct else ("tn2" if it["tk"] != "tn2" else "tn1")
            page.click(f'[data-spot="{k}"]'); page.click("#tnok")
        else:
            page.fill("#tnin", it["a"].split("||")[0] if correct else "zzz"); page.click("#tnok")
    elif t == "build":
        tiles = it["tiles"] if correct else list(reversed(it["tiles"]))
        for w in tiles:
            page.locator("[data-p]").filter(has_text=w).first.click() if False else None
            idx = page.evaluate("w=>[...document.querySelectorAll('[data-p]')].findIndex(b=>b.textContent===w)", w)
            page.locator("[data-p]").nth(idx).click()
        page.click("#tnok")
    elif t == "mc":
        opt = it["a"] if correct else [o for o in it["o"] if o != it["a"]][0]
        idx = page.evaluate("w=>[...document.querySelectorAll('.opt')].findIndex(b=>b.textContent===w)", opt)
        page.locator(".opt").nth(idx).click()
    else:
        raise Exception("unknown type " + t)

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 375, "height": 812}, device_scale_factor=2)
    ctx.route("**/*", block); ctx.route("**/firestore.googleapis.com/**", fs_route)
    ctx.add_init_script("addEventListener('load',()=>{window.fixPrompt=function(){}})")  # 訂正清單另外在 test_ex.py 測
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("dialog", lambda d: d.accept())
    page.goto(URL); page.wait_for_timeout(1500)
    # 資料檢查：教小賦錯字、動手變點字
    chk = page.evaluate("""()=>{const out=[];['tn1','tn2','tn3','tn4','tn5','tn6','tn7','tn8','tnA','tnB'].forEach(r=>{const f=GFLOW[r];
      f.robot.forEach(x=>{if(!x.ok)out.push(r+' robot: '+x.s.split(' ')[x.bad]+' -> '+x.fix[0]);});
      f.tasks.forEach(x=>{if(x.t==='tap')out.push(r+' tap: '+x.s.split(' ')[x.a]);});
      if(!GMEMO[r])out.push('NO MEMO '+r);});return out;}""")
    print("\n".join(chk))
    items = page.evaluate("GU.filter(u=>u.tn).flatMap(u=>u.items).map(x=>Object.assign({},x))")
    print("items", len(items), {t: sum(1 for x in items if x["t"] == t) for t in set(x["t"] for x in items)})
    # 每一題用真正的畫面答對一次
    bad = []
    for it in items:
        page.evaluate("id=>{window.__r=null;V={n:'gram',run:true};gAsk(app,GITEM[id],{mode:'practice',head:'',onDone:ok=>{window.__r=ok;}});}", it["id"])
        answer(page, it, True)
        page.wait_for_selector("#gnx"); page.click("#gnx")
        if page.evaluate("window.__r") is not True: bad.append(it["id"])
    print("all-correct failures:", bad)
    ex = page.evaluate("""[gMatch('The cat has eaten my cookies already.',GITEM['g5-D3'].a),gMatch('Before school your mom had already spanked you.',GITEM['g6-D2'].a),
      gMatch('Your mom had spanked you already before school',GITEM['g6-D2'].a),gMatch('Dad has already written a letter.',GITEM['g5-C10'].a),
      GU.filter(u=>u.tn).flatMap(u=>u.items).filter(x=>/正在在/.test(x.zh)).length,
      gMatch('Yesterday, Dad said he will do my homework today',GITEM['g6-D6'].a)]""")
    print("extra checks:", ex); assert ex == [True, True, True, True, 0, False]
    # 每種題型也測答錯
    seen = set()
    for it in items:
        if it["t"] + it.get("mode", "") in seen: continue
        seen.add(it["t"] + it.get("mode", ""))
        page.evaluate("id=>{window.__r=null;gAsk(app,GITEM[id],{mode:'practice',head:'',onDone:ok=>{window.__r=ok;}});}", it["id"])
        answer(page, it, False); page.wait_for_selector("#gnx")
        page.screenshot(path=SHOT + "wrong_" + it["t"] + it.get("mode", "") + ".png", full_page=True)
        page.click("#gnx")
        assert page.evaluate("window.__r") is False, ("wrong accepted", it["id"])
    # 畫面：文法首頁、u5 路線、觀念動畫、記憶卡、變身機
    page.evaluate("go({n:'gram'})"); page.wait_for_timeout(300); page.screenshot(path=SHOT + "01_gram.png", full_page=True)
    page.click("#gtn"); page.wait_for_timeout(300); page.screenshot(path=SHOT + "02_u5path.png", full_page=True)
    page.click("#gcont"); page.wait_for_timeout(500); page.screenshot(path=SHOT + "03_anim.png", full_page=True)
    for k in range(6):
        if page.locator("#anx").is_enabled(): page.click("#anx"); page.wait_for_timeout(250)
        elif page.locator("#aguess .opt").count():
            a = page.evaluate("GFLOW.tn1.anim.find(s=>s.guess).guess.a")
            page.locator("#aguess .opt", has_text=a).first.click(); page.wait_for_timeout(900)
    page.wait_for_timeout(500); page.screenshot(path=SHOT + "04_anim_end.png", full_page=True)
    page.evaluate("gFlow(GUN('u5'),0,4)"); page.wait_for_timeout(300); page.screenshot(path=SHOT + "05_memo.png", full_page=True)
    page.evaluate("gFlow(GUN('u5'),0,3)"); page.wait_for_timeout(300); page.screenshot(path=SHOT + "06_robot.png", full_page=True)
    page.evaluate("tnToyFrom({n:'gram'})"); page.wait_for_timeout(400)
    page.click('[data-tm="past"]'); page.click('[data-as="done"]'); page.wait_for_timeout(700)
    page.screenshot(path=SHOT + "07_toy.png", full_page=True)
    page.click('[data-tm="fut"]'); page.click('[data-as="ing"]'); page.wait_for_timeout(200)
    print("toy invalid:", page.inner_text("#tnpv")[:30])
    for g in ["morph", "detect", "time", "build"]:
        it = next(x for x in items if x["t"] == g and x["id"].startswith("g5"))
        page.evaluate("id=>gAsk(app,GITEM[id],{mode:'practice',head:'',onDone:()=>{}})", it["id"]); page.wait_for_timeout(700)
        page.screenshot(path=SHOT + "08_q_" + g + ".png", full_page=True)
    w = next(x for x in items if x["t"] == "time" and x["mode"] == "write" and x["id"].startswith("g6"))
    page.evaluate("id=>gAsk(app,GITEM[id],{mode:'practice',head:'',onDone:()=>{}})", w["id"]); page.wait_for_timeout(800)
    page.screenshot(path=SHOT + "09_timewrite_adv.png", full_page=True)
    # u6 鎖住 → u5 測驗 100 分 → 打開
    page.evaluate("go({n:'gram'})"); page.wait_for_timeout(200)
    assert "單元測驗 100 分後打開" in page.inner_text("#app")
    page.evaluate("GUN('u5').rules.forEach(r=>gMarkRead('u5',r.id));go({n:'gunit',u:'u5',tab:'test'})"); page.wait_for_timeout(200)
    page.click("#gtst")
    for i in range(25):
        it = page.evaluate("window.__gq?Object.assign({},window.__gq):null")
        answer(page, it, True); page.wait_for_timeout(420 if it["t"] in ("mc",) else 60)
    page.wait_for_selector(".score")
    print("u5 test score", page.inner_text(".score"), page.evaluate("GUp('u5').testPassed"))
    page.screenshot(path=SHOT + "10_u5test.png", full_page=True)
    page.evaluate("go({n:'gram'})"); page.wait_for_timeout(200)
    page.screenshot(path=SHOT + "11_gram_after.png", full_page=True)
    assert "單元測驗 100 分後打開" not in page.inner_text("#app")
    page.click("#gtn"); page.wait_for_timeout(300)
    print("gtn goes to", page.evaluate("V.u"))
    page.screenshot(path=SHOT + "12_u6path.png", full_page=True)
    page.evaluate("gFlow(GUN('u6'),2,0)"); page.wait_for_timeout(500); page.screenshot(path=SHOT + "13_tn8anim.png", full_page=True)
    page.evaluate("go({n:'badge'})"); page.wait_for_timeout(200)
    page.evaluate("go({n:'home'})"); page.wait_for_timeout(2600)
    d = REMOTE["doc"]
    print("old kept: u3", d["gram"]["u"]["u3"]["testBest"] == 84, "hist", len(d["gram"]["hist"]), "vb3", d["vb3"]["rv"].get("1"), "w1", d["prog"]["w1"]["best"] == 80, "u5 cloud", "u5" in d["gram"]["u"])
    print("gramPct", page.evaluate("Math.round(gramPct()*100)"), "bigtest pool excludes tn", page.evaluate("GU.filter(u=>!u.tn).length"))
    page.set_viewport_size({"width": 360, "height": 740})
    page.evaluate("tnToyFrom({n:'gram'})"); page.wait_for_timeout(700); page.screenshot(path=SHOT + "14_toy360.png", full_page=True)
    it = next(x for x in items if x["t"] == "time" and x["mode"] == "tap" and x["id"].startswith("g6"))
    page.evaluate("id=>gAsk(app,GITEM[id],{mode:'practice',head:'',onDone:()=>{}})", it["id"]); page.click('[data-spot="tn8"]'); page.wait_for_timeout(800)
    page.screenshot(path=SHOT + "15_tap360.png", full_page=True)
    print("errors", errors)
    b.close()
