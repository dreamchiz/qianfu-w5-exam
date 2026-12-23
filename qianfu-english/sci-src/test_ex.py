"""期末考範圍 W10–15＋錯題訂正清單 無頭瀏覽器測試（雲端攔截成假資料）。python3 test_ex.py [截圖資料夾]"""
import json, sys, os
from playwright.sync_api import sync_playwright
URL = "http://localhost:8765/"
SHOT = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/exshots/"
os.makedirs(SHOT, exist_ok=True)
OLD = {"prog": {"w1": {"seen": {"0": True}, "tier": {"0": False}, "best": 80}},
  "miss": {"grin": {"w": "grin", "pos": "verb", "zh": "露齒笑", "n": 3, "streak": 0},
           "prey": {"w": "prey", "pos": "noun", "zh": "獵物", "n": 1, "streak": 0},
           "zoomy": {"w": "zoomy", "pos": "adjective", "zh": "舊格式測試字", "n": 1, "streak": 0}},
  "vhist": [{"d": 1763000000000, "score": 92, "lid": "w1", "kind": "最終測驗", "n": 60, "wrong": []}],
  "gram": {"u": {}, "wrong": {}, "hist": [], "big": {"best": 0, "passed": False, "lastWrong": []}, "seeded": 1},
  "_ts": 1763200000000}
REMOTE = {"doc": json.loads(json.dumps(OLD))}
errors, fails = [], []
def check(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: fails.append(m)
def fs_route(route):
    req = route.request
    if req.method == "GET":
        route.fulfill(status=200, content_type="application/json", body=json.dumps({"fields": {"json": {"stringValue": json.dumps(REMOTE["doc"])}}}))
    else:
        REMOTE["doc"] = json.loads(json.loads(req.post_data)["fields"]["json"]["stringValue"])
        route.fulfill(status=200, content_type="application/json", body="{}")
def block(route):
    u = route.request.url
    if "firestore.googleapis.com" in u: route.fallback()
    elif u.startswith(URL) or u.startswith("data:"): route.continue_()
    else: route.abort()

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 375, "height": 740}, device_scale_factor=2)
    ctx.route("**/*", block); ctx.route("**/firestore.googleapis.com/**", fs_route)
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("dialog", lambda d: d.accept())
    page.goto(URL); page.wait_for_timeout(1500)
    page.evaluate("""()=>{const o=renderQ;window.renderQ=renderQ=function(q,d,cb,ex){window.__ans=String(q.ans);window.__ok=q.opts?q.opts.findIndex(x=>x.ok):-1;window.__w=d.w;return o(q,d,cb,ex);};}""")
    def ans(correct):
        page.wait_for_selector("#qbox")
        w = page.evaluate("window.__w")
        if page.locator("#sp").count():
            page.fill("#sp", page.evaluate("window.__ans") if correct else "zzzz"); page.click("#spgo")
        else:
            k = page.evaluate("window.__ok"); n = page.locator("#qbox .opt").count()
            page.locator("#qbox .opt").nth(k if correct else (k + 1) % n).click()
        page.wait_for_selector("#nx"); page.click("#nx")
        return w

    # 1) 首頁、地圖
    check(page.locator("#hex").count() == 1 and "Week 10–15" in page.inner_text("#hex"), "首頁有期末考 W10–15 卡片")
    page.screenshot(path=SHOT + "01_home.png")
    page.evaluate("go({n:'map'})"); page.wait_for_selector("#mex")
    tags = page.evaluate("[...document.querySelectorAll('[data-lid]')].filter(t=>t.querySelector('.extag')).map(t=>t.dataset.lid)")
    check(tags == ["w10", "w11", "w12", "w13", "w14", "w15"], "地圖上 W10–15 標「期末考」：%s" % tags)
    outs = page.evaluate("[...document.querySelectorAll('[data-lid]')].filter(t=>t.querySelector('.exout')).map(t=>t.dataset.lid)")
    check(outs == ["w16", "w17"], "W16–17 標「不在這次期末考」")
    page.screenshot(path=SHOT + "02_map.png", full_page=True)

    # 2) 期末考頁
    page.click("#mex"); page.wait_for_selector(".exhead")
    check(page.locator(".exweeks [data-lid]").count() == 6, "期末考頁列出 6 課")
    check(page.locator("[data-part]").count() == 3 and "上面三段都 100 分後打開" in page.inner_text("#app"), "三段模擬考＋總模考鎖住")
    page.screenshot(path=SHOT + "03_exam.png", full_page=True)

    # 3) 模擬考 W10–11：錯 3 題 → 跳出訂正清單
    page.click('[data-part="0"]'); page.wait_for_selector("#exgo"); page.click("#exgo")
    words = page.evaluate("exWords([10,11]).map(d=>d.w)")
    wrong = []; first = None
    for i in range(20):
        w = ans(i not in (1, 4, 7))
        if i == 0: first = w
        if i in (1, 4, 7): wrong.append(w)
    check(first == "prey", "錯題本裡的範圍內單字先考（第一題 %s）" % first)
    page.wait_for_selector(".score")
    check(page.inner_text(".score").startswith("85"), "3 題錯 → 85 分")
    page.wait_for_selector("#fixm", timeout=4000)
    items = page.evaluate("[...document.querySelectorAll('.fixol li span')].map(x=>x.textContent)")
    print("  清單", items)
    check("剛剛錯的單字" in items[0] and "3 題" in page.inner_text(".fixol li >> nth=0"), "考完跳出訂正清單，第 1 項是剛剛錯的 3 題")
    check(any("期末考" in x for x in items) and "其他單字" in items[-1], "期末考範圍的錯題排在其他單字前面")
    page.screenshot(path=SHOT + "04_popup.png")
    # 先看成績 → 換頁再提醒一次
    page.click("#fixlater")
    check(page.locator("#fixm").count() == 0, "可以先看成績")
    page.click("#exbk"); page.wait_for_selector(".exhead"); page.wait_for_timeout(600)
    check(page.locator("#fixm").count() == 1, "看完成績換頁會再提醒一次")
    page.click("#fixlater"); page.evaluate("go({n:'home'})"); page.wait_for_timeout(600)
    check(page.locator("#fixm").count() == 0, "第二次按等一下就不再一直跳")
    # 範圍頁：這一段先鎖住要訂正
    page.evaluate("go({n:'exam'})"); page.wait_for_selector(".exhead")
    check(page.locator('[data-fix="0"]').count() == 1 and page.locator('[data-part="0"]').count() == 0, "上次錯的沒訂正 → 這一段先鎖住")
    page.screenshot(path=SHOT + "05_exam_lock.png", full_page=True)

    # 4) 照順序訂正：首頁錯題卡 → 清單 → 第 1 項
    page.evaluate("go({n:'home'})"); page.click("#hmiss"); page.wait_for_selector("#fixm")
    page.click("#fixgo"); page.wait_for_selector("#qbox")
    page.wait_for_timeout(1700)
    check(page.locator("#fixm").count() == 0, "訂正中不會跳出視窗")
    rounds = 0
    while rounds < 6:
        while page.locator("#qbox").count():
            ans(True)
        rounds += 1
        page.click("#bk"); page.wait_for_timeout(700)
        if page.locator("#fixm").count() == 0: break
        first_item = page.inner_text(".fixol li >> nth=0")
        if "期末考" not in first_item and "剛剛" not in first_item: break
        page.click("#fixgo"); page.wait_for_timeout(300)
    left = page.evaluate("Object.keys(S.miss)")
    print("  錯題本剩", left, "輪數", rounds)
    check(all(w.lower() not in left for w in wrong + ["prey"]), "期末考範圍的錯題照順序訂正完")
    check("grin" in left and page.locator("#fixm").count() == 1 and "其他單字" in page.inner_text(".fixol"), "接著提示下一項（其他單字）")
    page.screenshot(path=SHOT + "06_next.png")
    page.click("#fixlater")
    page.evaluate("go({n:'exam'})"); page.wait_for_selector(".exhead")
    check(page.locator('[data-part="0"]').count() == 1, "訂正完 → 這一段可以再考")

    # 5) 再考 W10–11：上次錯的先考，全對 → 通過；沒有錯題時清單只剩其他單字
    page.click('[data-part="0"]'); page.wait_for_selector("#exgo"); page.click("#exgo")
    firsts = [ans(True) for _ in range(20)]
    check(sorted(firsts[:3]) == sorted(wrong), "再考時上次錯的 3 題先出")
    page.wait_for_selector(".score")
    check(page.inner_text(".score").startswith("100") and page.evaluate("S.prog.ex0.pass===true"), "100 分通過")
    page.wait_for_timeout(4500)
    check(page.locator("#fixm").count() == 0, "全對、只剩其他舊錯題時不自動跳（不打擾）")
    vh = page.evaluate("S.vhist.filter(x=>x.lid==='ex0').map(x=>x.score)")
    check(vh == [85, 100], "每次分數都記錄")
    page.evaluate("go({n:'home'})"); page.wait_for_selector("#hmiss")
    check(str(page.evaluate("fixTotal()")) + " 題" in page.inner_text("#hmiss"), "首頁錯題數跟清單一致")
    page.evaluate("go({n:'vscore'})")
    check("期末模擬 W10–11" in page.inner_text("#app"), "成績頁顯示期末模擬")

    # 5b) 模擬考中途離開 → 記成沒考完、那一段鎖住
    page.evaluate("go({n:'exam'})"); page.wait_for_selector(".exhead")
    page.click('[data-part="1"]'); page.wait_for_selector("#exgo"); page.click("#exgo")
    w1 = ans(False); ans(True)
    page.click("#back"); page.wait_for_selector(".exhead")
    st = page.evaluate("S.prog.ex1")
    check(st["tries"] == 1 and st["last"] == [w1] and "cur" not in st, "中途離開記成一次、錯的字要先訂正")
    check(page.locator('[data-fix="1"]').count() == 1, "中途離開後那一段鎖住")
    check("沒考完" in page.evaluate("S.vhist[S.vhist.length-1].kind"), "成績紀錄寫「沒考完」")
    page.wait_for_timeout(2000); 
    if page.locator("#fixm").count(): page.click("#fixlater")
    # 5c) 考完馬上按「馬上訂正」，視窗不會蓋在練習題上
    page.click('[data-fix="1"]'); page.wait_for_selector("#qbox")
    while page.locator("#qbox").count(): ans(True)
    page.click("#bk"); page.wait_for_selector(".exhead")
    page.wait_for_timeout(800)
    if page.locator("#fixm").count(): page.click("#fixlater")
    page.click('[data-part="1"]'); page.wait_for_selector("#exgo"); page.click("#exgo")
    for i in range(20): ans(i != 0)
    page.wait_for_selector("#exfx"); page.click("#exfx"); page.wait_for_selector("#qbox")
    page.wait_for_timeout(2500)
    check(page.locator("#fixm").count() == 0, "考完馬上去訂正，視窗不會蓋住練習題")
    while page.locator("#qbox").count(): ans(True)
    page.click("#bk"); page.wait_for_selector(".exhead"); page.wait_for_timeout(800)
    check(page.locator('[data-part="1"]').count() == 1, "從期末考頁訂正完回到期末考頁、解鎖")
    if page.locator("#fixm").count(): page.click("#fixlater")
    # 舊格式錯題（沒有例句、解釋）也能訂正
    page.evaluate("fixVocab(['zoomy'])"); page.wait_for_selector("#qbox")
    while page.locator("#qbox").count(): ans(True)
    check("zoomy" not in page.evaluate("Object.keys(S.miss)"), "舊格式錯題也能訂正、不會當掉")
    page.click("#bk"); page.wait_for_timeout(800)
    if page.locator("#fixm").count(): page.click("#fixlater")

    # 6) 錯題本頁有「照順序訂正」
    page.evaluate("go({n:'miss',mt:'v'})"); page.wait_for_selector("#fixord"); page.click("#fixord")
    check(page.locator("#fixm").count() == 1, "錯題本的「照順序訂正」打開清單")
    page.click("#fixlater")

    # 7) 雲端
    page.evaluate("syncNow(false)"); page.wait_for_timeout(1200)
    d = REMOTE["doc"]
    check(d["prog"].get("w1", {}).get("best") == 80 and any(x["kind"] == "最終測驗" for x in d["vhist"]), "舊紀錄沒被動到")
    check(d["prog"].get("ex0", {}).get("pass") and "grin" in d["miss"], "期末模擬進度同步到雲端")
    print("errors:", errors)
    check(not errors, "沒有 JS 錯誤")
    b.close()
print("\n%d FAIL" % len(fails), fails)
