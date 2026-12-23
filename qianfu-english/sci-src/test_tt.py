"""複習時間紀錄＋每輪適量 無頭瀏覽器測試（雲端攔截成假資料、時間用模擬時鐘）。python3 test_tt.py [截圖資料夾]"""
import json, sys, os
from playwright.sync_api import sync_playwright
URL = "http://localhost:8765/"
SHOT = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/ttshots/"
os.makedirs(SHOT, exist_ok=True)
OLD = {"prog": {"w1": {"seen": {"0": True}, "tier": {"0": False}, "best": 80}},
  "miss": {"grin": {"w": "grin", "pos": "verb", "zh": "露齒笑", "n": 3, "streak": 0}},
  "vhist": [{"d": 1763000000000, "score": 92, "lid": "w1", "kind": "最終測驗", "n": 60, "wrong": []}],
  "gram": {"u": {}, "wrong": {}, "hist": [], "big": {"best": 0, "passed": False, "lastWrong": []}, "seeded": 1},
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

def cur_word(page):
    return page.evaluate("""()=>{const v=document.querySelector('#vd');return null}""")

def answer_renderQ(page, correct):
    """回答 renderQ 的題目：用目前題目物件判斷"""
    st = page.evaluate("""()=>{const sp=document.querySelector('#sp');const opts=[...document.querySelectorAll('#qbox .opt')];return {input:!!sp,n:opts.length}}""")
    if st["input"]:
        ans = page.evaluate("window.__lastAns||''")
        page.fill("#sp", ans if correct else "zzzz")
        page.click("#spgo")
    else:
        # 找正確選項：在 judge 前看不到，所以用 renderQ 參數掛勾
        k = page.evaluate("window.__okIdx")
        n = st["n"]
        idx = k if correct else (k + 1) % n
        page.locator("#qbox .opt").nth(idx).click()
    page.wait_for_selector("#nx"); page.click("#nx")

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 375, "height": 812}, device_scale_factor=2)
    ctx.route("**/*", block); ctx.route("**/firestore.googleapis.com/**", fs_route)
    ctx.add_init_script("addEventListener('load',()=>{window.fixPrompt=function(){}})")  # 訂正清單另外在 test_ex.py 測
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("dialog", lambda d: d.accept())
    page.clock.install()
    page.goto(URL); page.clock.run_for(2000)
    # 掛勾：讓測試知道 renderQ 的正確答案
    page.evaluate("""()=>{const o=renderQ;window.renderQ=renderQ=function(q,d,cb,ex){window.__lastAns=String(q.ans);window.__okIdx=q.opts?q.opts.findIndex(x=>x.ok):-1;return o(q,d,cb,ex);};}""")

    def act(sec, step=20):
        """模擬千賦在畫面上持續操作 sec 秒"""
        t = 0
        while t < sec:
            page.mouse.click(5, 300); page.clock.run_for(step * 1000); t += step

    # 1) 單字 Week 1 混合複習：一輪有上限、錯三次移到下一輪最前面
    page.evaluate("go({n:'lesson',lid:'w1',tab:'stage'})"); page.clock.run_for(300)
    page.click("#mixed"); page.clock.run_for(300)
    head = page.inner_text(".qhead"); print("mixed head:", head.replace("\n", " | "))
    N = page.evaluate("Math.min(P('w1').mixedQueue.length,tRoundN('w:',10,30))")
    first_item = page.evaluate("JSON.stringify(P('w1').mixedQueue[0])")
    asked = 0; wrong_times = 0
    while page.locator("#again").count() == 0 and asked < 80:
        cur = page.evaluate("JSON.stringify(P('w1').mixedQueue[0])")
        bad = (cur == first_item and wrong_times < 3)
        if bad: wrong_times += 1
        answer_renderQ(page, not bad); asked += 1
        page.mouse.click(5, 300); page.clock.run_for(15000)
    print("mixed round N", N, "asked", asked, "wrong-times on first item", wrong_times)
    assert asked == N, (asked, N)
    print("first item now at front:", page.evaluate("JSON.stringify(P('w1').mixedQueue[0])") == first_item)
    page.screenshot(path=SHOT + "01_round_end.png", full_page=True)

    # 2) 基本測驗：同一題錯三次 → 不再重考、本關不過、下次先考
    page.evaluate("go({n:'lesson',lid:'w1',tab:'test'})"); page.clock.run_for(300)
    page.locator("[data-t='0']").click(); page.clock.run_for(300)
    target = None; n = 0
    while page.locator("#bk").count() == 0 and n < 80:
        w = page.evaluate("window.__lastAns")
        if target is None: target = w
        answer_renderQ(page, w != target); n += 1
        page.mouse.click(5, 300); page.clock.run_for(10000)
    print("tier0 asked", n, "passed", page.evaluate("P('w1').tier[0]"), "tw0", page.evaluate("(P('w1').tw0||[]).length"))
    page.screenshot(path=SHOT + "02_tier_fail.png", full_page=True)
    assert page.evaluate("P('w1').tier[0]") is False

    # 3) 錯題本：一輪有上限，錯過的題型先出
    page.evaluate("""()=>{for(let i=0;i<40;i++){const l=LESSONS[i%LESSONS.length],d=l.words[i%l.words.length];addMiss(d);}S.qw=S.qw||{};S.qw['grin|c2e']=5;}""")
    page.evaluate("go({n:'miss',mt:'v'})"); page.clock.run_for(300)
    print("miss button:", page.inner_text("#go"))
    page.screenshot(path=SHOT + "03_miss.png", full_page=True)
    print("missType(grin):", page.evaluate("missType(S.miss.grin)"))

    # 4) 文法錯題：一輪最多 tRoundN 題
    page.evaluate("""()=>{const g=G();GU[2].items.slice(0,25).forEach(it=>gAddWrong(it.id,'測驗'));}""")
    page.evaluate("gDrill(gActiveWrong(),()=>go({n:'gram'}))"); page.clock.run_for(300)
    print("gdrill round size:", page.inner_text(".qhead").split("\n")[0], "limit", page.evaluate("tRoundN('g:',6,15)"))

    # 5) 時間紀錄：持續操作 6 分鐘 → 一場；停 20 分鐘 → 下一場
    page.evaluate("go({n:'gunit',u:'u3',tab:'path'})"); page.clock.run_for(300)
    act(360)
    page.clock.run_for(20 * 60 * 1000)
    page.evaluate("go({n:'verbs'})"); page.clock.run_for(300)
    act(120)
    tl = page.evaluate("JSON.stringify(Object.values(TL().s).map(s=>({a:s.a,q:s.q,u:s.u})))")
    print("sessions:", tl[:600])
    ss = json.loads(tl)
    assert len(ss) >= 2, "should have 2 sessions"
    page.evaluate("go({n:'home'})"); page.clock.run_for(500)
    print("home line:", page.inner_text("#htime").replace("\n", " | ") if page.locator("#htime").count() else "NONE")
    page.screenshot(path=SHOT + "04_home.png", full_page=True)
    page.click("#htime"); page.clock.run_for(500)
    page.screenshot(path=SHOT + "05_time.png", full_page=True)
    page.click("[data-tmin='8']"); page.clock.run_for(300)
    print("target now", page.evaluate("TL().cfg.min"))
    page.click("#ttcopy"); page.clock.run_for(300)
    print("copy text:\n" + page.input_value("#ttta")[:500])
    page.evaluate("go({n:'set'})"); page.clock.run_for(300)
    assert page.locator("#tset").count() == 1
    page.clock.run_for(65000); page.mouse.click(5, 300); page.clock.run_for(5000)
    page.evaluate("syncNow(false)"); page.clock.run_for(3000)
    d = REMOTE["doc"]
    print("cloud has tl:", "tl" in d, "sessions", len(d.get("tl", {}).get("s", {})), "old kept:", d["prog"]["w1"]["best"] == 80, len(d["vhist"]) >= 1)
    print("errors", errors)
    b.close()
