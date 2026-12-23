"""週考複習（12/23 講義）無頭瀏覽器測試：雲端攔截成假資料、模擬時鐘。python3 test_wk.py [截圖資料夾]"""
import json, sys, os
from playwright.sync_api import sync_playwright
URL = "http://localhost:8765/"
SHOT = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/wkshots/"
os.makedirs(SHOT, exist_ok=True)
OLD = {"prog": {"w1": {"seen": {"0": True}, "tier": {"0": False}, "best": 80}},
  "miss": {"grin": {"w": "grin", "pos": "verb", "zh": "露齒笑", "n": 3, "streak": 0}},
  "vhist": [{"d": 1763000000000, "score": 92, "lid": "w1", "kind": "最終測驗", "n": 60, "wrong": []}],
  "gram": {"u": {}, "wrong": {}, "hist": [], "big": {"best": 0, "passed": False, "lastWrong": []}, "seeded": 1},
  "_ts": 1763200000000}
REMOTE = {"doc": json.loads(json.dumps(OLD)), "puts": 0}
errors = []
fails = []
def check(cond, msg):
    print(("PASS " if cond else "FAIL ") + msg)
    if not cond: fails.append(msg)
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

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 375, "height": 812}, device_scale_factor=2)
    ctx.route("**/*", block); ctx.route("**/firestore.googleapis.com/**", fs_route)
    ctx.add_init_script("addEventListener('load',()=>{window.fixPrompt=function(){}})")  # 訂正清單另外在 test_ex.py 測
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    dialogs = []
    page.on("dialog", lambda d: (dialogs.append(d.message), d.accept()))
    page.clock.install()
    page.goto(URL); page.clock.run_for(3000)

    def cur():
        return page.evaluate("()=>{const t=document.querySelector('.wkdef').textContent;return WK.items.find(x=>x.def===t)}")
    def answer(mode="ok", think=20000):
        """mode: ok / word（單字錯）/ pos（詞性錯）"""
        it = cur()
        page.clock.run_for(think // 2)
        w = it["w"]; ps = it["pos"]
        if mode == "word": w = "prey" if it["w"] != "prey" else "marsh"
        if mode == "pos": ps = "v." if it["pos"] != "v." else "n."
        page.click('.wkbank button[data-w="%s"]' % w)
        page.click('.wkpos button[data-p="%s"]' % ps)
        page.clock.run_for(think // 2)
        page.click("#wkgo")
        page.wait_for_selector("#nx")
        return it

    # 1) 首頁卡片
    page.wait_for_selector("#hwk")
    check("12/23" in page.inner_text("#hwk") and "預估" in page.inner_text("#hwk"), "首頁有週考卡片＋預估時間")
    page.screenshot(path=SHOT + "01_home.png")
    page.click("#hwk"); page.wait_for_selector(".wkhead")
    head = page.inner_text(".wkhead")
    check("預估" in head and "實際" in head, "週考頁上方有預估與實際時間")
    page.screenshot(path=SHOT + "02_wk.png", full_page=True)

    # 2) 先看一遍
    page.click("#wks1"); page.wait_for_selector(".wklist")
    page.locator(".wkshow").first.click()
    check("compact" in page.inner_text(".wkc >> nth=0"), "看答案打開第一題")
    page.clock.run_for(60000)
    page.click("#wkall")
    check(page.locator(".wkca.hide").count() == 0, "全部打開答案")
    page.screenshot(path=SHOT + "03_study.png", full_page=True)
    page.click("#wkdone"); page.wait_for_selector("#wks2")
    check(page.evaluate("S.prog.wk1223.studied===true"), "20 題都看過答案 → 看完了有記錄")

    # 3) 模擬考：錯 2 題單字、2 題詞性
    page.click("#wks2"); page.wait_for_selector("#wkstart")
    page.click("#wkstart"); page.wait_for_selector(".wkdef")
    check(page.locator(".wkbank button").count() == 20 and page.locator(".wkpos button").count() == 3, "字庫 20 個字、詞性 3 個")
    check(page.is_disabled("#wkgo"), "還沒選好不能送出")
    qtext = page.inner_text("#qbox")
    check(not any(z in qtext for z in ["緊密", "靜止", "偽裝", "竹節蟲", "獵物"]), "題目沒有中文提示（不洩漏答案）")
    page.screenshot(path=SHOT + "04_q.png", full_page=True)
    modes = ["word", "ok", "pos", "ok", "ok", "word", "ok", "ok", "pos"] + ["ok"] * 11
    wrongs = []
    for i, m in enumerate(modes):
        it = answer(m)
        if m != "ok": wrongs.append(it["w"])
        if i == 0: page.screenshot(path=SHOT + "05_verdict_word.png", full_page=True)
        if i == 2:
            check("單字對了" in page.inner_text("#vd"), "詞性錯時提示「單字對了，詞性錯了」")
            page.screenshot(path=SHOT + "06_verdict_pos.png", full_page=True)
        page.click("#nx")
    page.wait_for_selector(".score")
    check(page.inner_text(".score").startswith("80"), "4 題錯 → 80 分")
    check("這次考試實際作答" in page.inner_text("#app") and "總共複習" in page.inner_text("#app"), "結果有這次時間與總時間")
    page.screenshot(path=SHOT + "07_result.png", full_page=True)
    st = page.evaluate("S.prog.wk1223")
    check(sorted(st["todo"]) == sorted(wrongs) and st["best"] == 80 and st["tries"] == 1, "錯題進入要練清單、最高分 80")
    vh = page.evaluate("S.vhist.filter(x=>x.lid==='wk1223')")
    check(len(vh) == 1 and vh[0]["score"] == 80 and sorted(vh[0]["wrong"]) == sorted(wrongs), "分數記進成績紀錄")
    page.click("#wkh"); page.wait_for_selector(".wkhead")
    check(page.locator("#wks2").count() == 0 and "先把下面 4 題錯題練會" in page.inner_text("#app"), "有錯題時模擬考鎖住")
    page.screenshot(path=SHOT + "08_wk_after.png", full_page=True)

    # 4) 錯題練到會：第一個字錯 3 次 → 這一輪先放著
    page.click("#wks3"); page.wait_for_selector(".wkdef")
    first = cur()["w"]; nfirst = 0; n = 0; filler = 0; seq = []
    while page.locator(".wkdef").count() and n < 60:
        it = cur(); hd = page.inner_text(".qhead"); seq.append(it["w"])
        if "複習一下" in hd: filler += 1
        if it["w"] == first and nfirst < 3 and "複習一下" not in hd:
            answer("word", 8000); nfirst += 1
        else:
            answer("ok", 8000)
        if n == 0: page.screenshot(path=SHOT + "09_drill.png", full_page=True)
        page.click("#nx"); n += 1
        page.wait_for_timeout(30)
    check(nfirst == 3, "錯三次的字本輪不再出（不會無限）")
    st = page.evaluate("S.prog.wk1223")
    check(st["todo"] == [first], "其他 3 個字連續答對 2 次 → 練會；錯三次的留下")
    gaps = [j - i for i in range(len(seq)) for j in range(i + 1, len(seq)) if seq[j] == seq[i] and seq[i] not in seq[i + 1:j]]
    print("  練習順序", seq)
    check(min(gaps) >= 3, "同一個字再出現前至少隔 2 題（最小間隔 %d）" % min(gaps))
    check("還有 1 題" in page.inner_text("#app"), "結束畫面說還有幾題")
    page.screenshot(path=SHOT + "10_drill_end.png", full_page=True)
    page.click("#wkd"); page.wait_for_selector(".wkdef")
    n = 0
    while page.locator(".wkdef").count() and n < 20:
        answer("ok", 8000); page.click("#nx"); n += 1; page.wait_for_timeout(30)
    check(page.evaluate("S.prog.wk1223.todo.length") == 0 and "錯題都練會了" in page.inner_text("#app"), "第二輪練完 → 錯題清空")

    # 5) 考試中按返回 → 確認視窗、不算分
    page.click("#wkt"); page.wait_for_selector("#wkstart"); page.click("#wkstart"); page.wait_for_selector(".wkdef")
    page.click("#back"); page.wait_for_selector(".wkhead")
    check(any("考試還沒考完" in d for d in dialogs), "考試中離開會先問")
    check(page.evaluate("S.vhist.filter(x=>x.lid==='wk1223').length") == 1, "離開的那次不記分")

    # 6) 再考：上次錯的 4 題先考，全對 → 100 分通關
    page.click("#wks2"); page.wait_for_selector("#wkstart"); page.click("#wkstart"); page.wait_for_selector(".wkdef")
    firsts = []
    for i in range(20):
        it = answer("ok")
        if i < 4: firsts.append(it["w"])
        page.click("#nx")
    page.wait_for_selector(".score")
    check(sorted(firsts) == sorted(wrongs), "再考時上次錯的題目先出")
    check(page.inner_text(".score").startswith("100") and "從開始到通關" in page.inner_text("#app"), "100 分通關，顯示從開始到通關的時間")
    page.screenshot(path=SHOT + "11_pass.png", full_page=True)
    st = page.evaluate("S.prog.wk1223")
    check(st.get("pass") and st.get("passTries") == 2 and st.get("passSec", 0) > 600, "通關記錄：考 2 次、通關總時間 %s 秒" % st.get("passSec"))
    tt = page.evaluate("(()=>{const t=wkTime();return t})()")
    print("  實際時間", tt)
    check(tt["sec"] > 600 and "模擬考" in tt["act"] and "錯題練到會" in tt["act"] and "先看一遍" in tt["act"], "S.tl 記到各活動的時間")
    page.click("#wkh"); page.wait_for_selector(".wkhead")
    check("通關" in page.inner_text(".wkhead") and "第一次的預估" in page.inner_text(".wkhead"), "週考頁上方顯示通關資訊與第一次預估")
    page.screenshot(path=SHOT + "12_wk_pass.png", full_page=True)

    # 6b) 通關後再考：答錯 1 題就按返回 → 記成「沒考完」、要先練錯題
    page.click("#wks2"); page.wait_for_selector("#wkstart"); page.click("#wkstart"); page.wait_for_selector(".wkdef")
    it = answer("ok"); page.click("#nx"); it2 = answer("word"); page.click("#nx"); page.wait_for_selector(".wkdef")
    page.click("#back"); page.wait_for_selector(".wkhead")
    st = page.evaluate("S.prog.wk1223")
    vh = page.evaluate("S.vhist.filter(x=>x.lid==='wk1223')")
    check(len(vh) == 3 and "沒考完" in vh[-1]["kind"] and vh[-1]["wrong"] == [it2["w"]], "中途離開記成「沒考完」並留下錯題")
    check(st["todo"] == [it2["w"]] and st["tries"] == 3 and "cur" not in st, "中途離開的錯題要先練才能再考")
    check("要練 1 題" in page.inner_text("#app") or page.locator("#wks2").count() == 0, "模擬考鎖住")
    # 重新整理中途離開也算
    page.click("#wks3"); page.wait_for_selector(".wkdef")
    n = 0
    while page.locator(".wkdef").count() and n < 20:
        answer("ok", 8000); page.click("#nx"); n += 1; page.wait_for_timeout(30)
    page.click("#wkt"); page.wait_for_selector("#wkstart"); page.click("#wkstart"); page.wait_for_selector(".wkdef")
    it3 = answer("pos"); page.click("#nx"); page.wait_for_selector(".wkdef")
    page.reload(); page.clock.run_for(3000); page.wait_for_selector("#hwk")
    vh = page.evaluate("S.vhist.filter(x=>x.lid==='wk1223')")
    check(len(vh) == 4 and "沒考完" in vh[-1]["kind"] and page.evaluate("S.prog.wk1223.todo")== [it3["w"]], "重新整理也記成「沒考完」")
    page.screenshot(path=SHOT + "12b_home_abandon.png")

    # 7) 成績頁、地圖、家長時間報表
    page.evaluate("go({n:'vscore'})")
    check("週考複習 12/23" in page.inner_text("#app"), "成績頁有週考紀錄")
    page.evaluate("go({n:'map'})"); page.wait_for_selector("#mwk")
    page.click("#mwk"); page.wait_for_selector(".wkhead")
    page.evaluate("go({n:'time'})")
    check("週考複習 12/23" in page.inner_text("#app"), "家長的複習時間報表有週考")
    page.screenshot(path=SHOT + "13_time.png", full_page=True)

    # 8) 雲端：舊紀錄都還在，新紀錄上傳
    page.evaluate("go({n:'home'})"); page.clock.run_for(5000)
    page.evaluate("syncNow(false)"); page.clock.run_for(3000); page.wait_for_timeout(300)
    d = REMOTE["doc"]
    check(d["prog"].get("w1", {}).get("best") == 80 and "grin" in d["miss"] and any(x["kind"] == "最終測驗" for x in d["vhist"]), "舊紀錄沒被動到")
    check(d["prog"].get("wk1223", {}).get("pass") and len([x for x in d["vhist"] if x["lid"] == "wk1223"]) == 4, "週考進度與每次分數已同步到雲端")
    print("errors:", errors)
    check(not errors, "沒有 JS 錯誤")
    b.close()
print("\n%d FAIL" % len(fails), fails)
