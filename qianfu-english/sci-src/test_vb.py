"""動詞三態（考試版）無頭瀏覽器測試：雲端一律攔截成假資料，不碰真正的進度。
python3 test_vb.py  （先在 qianfu-english/ 開 http.server 8765）"""
import json, sys, os
from playwright.sync_api import sync_playwright

URL = "http://localhost:8765/"
SHOT = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/vbshots/"
os.makedirs(SHOT, exist_ok=True)
OLD = {
  "prog": {"w1": {"seen": {"0": True}, "stage": {}, "tier": {"0": True, "1": False, "2": False}, "best": 80, "mixedDone": False},
           "verbforms": {"seen": {"0": True, "1": True}, "queue": None, "queueTotal": 0, "mixedDone": False, "testBest": 0}},
  "book": [{"w": "grin", "zh": "露齒笑", "pos": "v."}],
  "miss": {"grin": {"w": "grin", "pos": "v.", "zh": "露齒笑", "n": 2, "streak": 1}},
  "vhist": [{"d": 1763000000000, "score": 92, "lid": "w1", "kind": "最終測驗", "n": 60, "wrong": []}],
  "gram": {"hist": [{"d": 1763100000000, "score": 100, "u": "ps1", "kind": "單元測驗", "sec": 300, "wrong": []}]},
  "_ts": 1763200000000,
}
REMOTE = {"doc": json.loads(json.dumps(OLD)), "puts": 0}
errors = []

def fs_route(route):
    req = route.request
    if req.method == "GET":
        route.fulfill(status=200, content_type="application/json",
                      body=json.dumps({"fields": {"json": {"stringValue": json.dumps(REMOTE["doc"])}}}))
    else:
        body = json.loads(req.post_data or "{}")
        REMOTE["doc"] = json.loads(body["fields"]["json"]["stringValue"])
        REMOTE["puts"] += 1
        route.fulfill(status=200, content_type="application/json", body="{}")

def block(route):
    u = route.request.url
    if "firestore.googleapis.com" in u: route.fallback()
    elif u.startswith(URL) or u.startswith("data:"): route.continue_()
    else: route.abort()

def cur(page):
    """從畫面找出現在這題是哪個字、給第幾態"""
    return page.evaluate("""()=>{
      const cells=[...document.querySelectorAll('#qbox .vb3row .vbc')];
      const pos=cells.findIndex(c=>c.classList.contains('given'));
      const txt=cells[pos].querySelector('.gv').textContent.replace(/ \\/ /g,'/');
      const d=VB.find(v=>v.f[pos]===txt);return {id:d.id,pos,f:d.f};}""")

def answer(page, correct=True, feedback=True):
    q = cur(page)
    for el in page.locator("#qbox .vbin").all():
        k = int(el.get_attribute("data-k"))
        right = q["f"][k].split(" (")[0].split("/")[0]
        el.fill(right if correct else "zzz")
    page.wait_for_timeout(470)
    page.click("#vbgo")
    if feedback:
        page.wait_for_selector("#vbnx")
        page.wait_for_timeout(470)
        page.click("#vbnx")
    return q

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 375, "height": 812}, device_scale_factor=2)
    ctx.route("**/*", block)
    ctx.route("**/firestore.googleapis.com/**", fs_route)
    ctx.add_init_script("addEventListener('load',()=>{window.fixPrompt=function(){}})")  # 訂正清單另外在 test_ex.py 測
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("dialog", lambda d: d.accept())
    page.goto(URL); page.wait_for_timeout(1500)
    page.screenshot(path=SHOT + "01_home.png", full_page=True)
    page.click("#hverb"); page.wait_for_timeout(300)
    page.screenshot(path=SHOT + "02_verbs.png", full_page=True)
    assert page.locator("#vbtest").count() == 0, "test should be locked"
    page.click("#vbnext"); page.wait_for_timeout(3300)
    page.screenshot(path=SHOT + "03_group1.png", full_page=True)
    page.click("#vbstart"); page.wait_for_timeout(200)
    page.screenshot(path=SHOT + "04_q.png")
    # 第一題故意錯
    q = cur(page)
    for el in page.locator("#qbox .vbin").all(): el.fill("zzz")
    page.wait_for_timeout(470); page.click("#vbgo"); page.wait_for_selector("#vbnx")
    page.screenshot(path=SHOT + "05_wrong.png", full_page=True)
    page.wait_for_timeout(470); page.click("#vbnx")
    assert page.evaluate("id=>vbActiveMiss().includes(id)", q["id"]), "wrong word not in miss"
    n = 0
    while page.locator("#vbgo2").count() == 0:
        answer(page, True); n += 1
        assert n < 30
    print("group1 answered", n, "(10 words + 1 requeue expected 11)")
    page.screenshot(path=SHOT + "06_groupdone.png", full_page=True)
    # 其他組全部做完（真的點）
    for g in range(2, 16):
        page.click("#vbgo2"); page.wait_for_timeout(200)
        page.click("#vbstart")
        while page.locator("#vbgo2").count() == 0:
            answer(page, True)
    assert page.evaluate("vbGroupsDone()") == 15
    # 測驗 1：錯 5 題
    page.click("#vbgo2"); page.wait_for_timeout(200)
    page.screenshot(path=SHOT + "07_test_q.png")
    wrong1 = []
    for i in range(50):
        q = answer(page, correct=(i % 10 != 3), feedback=False)
        if i % 10 == 3: wrong1.append(q["id"])
    page.wait_for_selector(".score")
    page.screenshot(path=SHOT + "08_test_result.png", full_page=True)
    sc = page.evaluate("VB3().best"); print("test1 best", sc, "lastWrong", page.evaluate("VB3().lastWrong.length"))
    assert sc == 90
    h = page.evaluate("S.vhist.filter(x=>x.lid==='vb3')")
    assert len(h) == 1 and h[0]["score"] == 90 and h[0]["n"] == 50, h
    lastpos = page.evaluate("ids=>ids.map(id=>VB3().lp[id])", wrong1)
    # 測驗 2：前 5 題必須是上次錯的，而且給法換了
    page.click("#vbagain"); page.wait_for_timeout(200)
    first5 = []
    for i in range(50):
        q = answer(page, True, feedback=False)
        if i < 5: first5.append(q)
    assert sorted(x["id"] for x in first5) == sorted(wrong1), (first5, wrong1)
    for x in first5:
        assert x["pos"] != lastpos[wrong1.index(x["id"])], "position should change"
    page.wait_for_selector(".score")
    print("test2 score", page.evaluate("S.vhist.filter(x=>x.lid==='vb3').slice(-1)[0].score"), "covered", page.evaluate("vbCovered()"), "passed", page.evaluate("VB3().passed"))
    assert page.evaluate("VB3().passed") is False
    # 測驗 3：全對 → 覆蓋 115 且 100 分 → 通過
    page.click("#vbagain"); page.wait_for_timeout(200)
    for i in range(50): answer(page, True, feedback=False)
    page.wait_for_selector(".score")
    page.screenshot(path=SHOT + "09_pass.png", full_page=True)
    print("test3 covered", page.evaluate("vbCovered()"), "passed", page.evaluate("VB3().passed"))
    assert page.evaluate("vbCovered()") == 115 and page.evaluate("VB3().passed")
    # 錯題本動詞分頁：錯題在測驗 2 已答對一次（連續 1/2），訂正
    page.evaluate("go({n:'miss',mt:'vb'})"); page.wait_for_timeout(200)
    page.screenshot(path=SHOT + "10_miss.png", full_page=True)
    left = page.evaluate("vbActiveMiss().length"); print("miss left", left)
    if left:
        page.click("#vbdall")
        k = 0
        while page.locator("#vbhome").count() == 0 or page.locator("#vbmore").count():
            if page.locator("#vbmore").count(): page.click("#vbmore"); continue
            answer(page, True); k += 1; assert k < 40
        assert page.evaluate("vbActiveMiss().length") == 0
    page.evaluate("go({n:'verbs'})"); page.wait_for_timeout(200)
    page.screenshot(path=SHOT + "11_verbs_after.png", full_page=True)
    page.click("#vblist"); page.wait_for_timeout(200)
    page.screenshot(path=SHOT + "12_list.png", full_page=True)
    page.evaluate("go({n:'vscore'})"); page.wait_for_timeout(200)
    page.screenshot(path=SHOT + "13_scores.png", full_page=True)
    page.evaluate("go({n:'badge'})"); page.wait_for_timeout(200)
    page.evaluate("go({n:'home'})"); page.wait_for_timeout(2600)
    doc = REMOTE["doc"]
    print("puts", REMOTE["puts"], "old verbforms kept", doc["prog"].get("verbforms") == OLD["prog"]["verbforms"],
          "old w1 kept", doc["prog"]["w1"]["best"] == 80, "old vhist kept", any(x["lid"] == "w1" for x in doc["vhist"]),
          "gram kept", len(doc["gram"]["hist"]) >= 1, "miss grin kept", "grin" in doc["miss"], "cloud vb3", "vb3" in doc)
    assert doc["prog"]["verbforms"] == OLD["prog"]["verbforms"] and "vb3" in doc and "grin" in doc["miss"]
    # 360 寬手機
    page.set_viewport_size({"width": 360, "height": 740})
    page.evaluate("vbGroup(5)"); page.wait_for_timeout(3300)
    page.screenshot(path=SHOT + "14_g5_360.png", full_page=True)
    page.click("#vbstart"); page.wait_for_timeout(200)
    page.screenshot(path=SHOT + "15_q_360.png")
    chk = page.evaluate("""[vbCheck('be (is/am/are)','is'),vbCheck('be (is/am/are)','be (is/am/are)'),vbCheck('been','ｂｅｅｎ'),vbCheck('got','gotten')]""")
    print("be/is, copy-paren, fullwidth, gotten:", chk); assert chk == [True, True, True, False]
    # 測驗中按兩下「下一題」不會跳題；瀏覽器上一頁會先問、不會離開網站
    page.evaluate("vbTest()"); page.wait_for_timeout(100)
    for el in page.locator("#qbox .vbin").all(): el.fill("x")
    page.wait_for_timeout(470); page.dblclick("#vbgo"); page.wait_for_timeout(200)
    t = page.inner_text(".qhead"); print("after dblclick:", t); assert "第 2 / 50" in t
    assert page.evaluate("document.body.classList.contains('vbtesting')")
    page.go_back(); page.wait_for_timeout(400)
    print("after back:", page.url, page.evaluate("V.n"), page.evaluate("!!V.run"))
    assert page.url.startswith(URL) and page.evaluate("V.n") == "verbs"
    print("errors", errors)
    b.close()
