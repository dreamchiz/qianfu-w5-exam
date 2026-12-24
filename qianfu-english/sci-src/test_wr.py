"""寫作小鎮無頭瀏覽器測試（雲端攔截成假資料）。先在 qianfu-english 跑 python3 -m http.server 8765"""
import json, sys, os
from playwright.sync_api import sync_playwright
URL = "http://localhost:8765/"
SHOT = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/wrshots/"
os.makedirs(SHOT, exist_ok=True)
OLD = {"prog": {"w1": {"seen": {"0": True}, "tier": {"0": False}, "best": 80}, "wk1223": {"best": 100, "tries": 2, "pass": True, "passD": 1766500000000, "todo": [], "last": []}},
  "miss": {"grin": {"w": "grin", "pos": "verb", "zh": "露齒笑", "n": 3, "streak": 0}},
  "vhist": [{"d": 1763000000000, "score": 92, "lid": "w1", "kind": "最終測驗", "n": 60, "wrong": []}],
  "gram": {"u": {}, "wrong": {}, "hist": [], "big": {"best": 0, "passed": False, "lastWrong": []}, "seeded": 1}, "_ts": 1763200000000}
REMOTE = {"doc": json.loads(json.dumps(OLD))}
errors, fails = [], []
def check(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: fails.append(m)
def fs(route):
    r = route.request
    if r.method == "GET": route.fulfill(status=200, content_type="application/json", body=json.dumps({"fields": {"json": {"stringValue": json.dumps(REMOTE["doc"])}}}))
    else:
        REMOTE["doc"] = json.loads(json.loads(r.post_data)["fields"]["json"]["stringValue"]); route.fulfill(status=200, content_type="application/json", body="{}")
def block(route):
    u = route.request.url
    if "firestore.googleapis.com" in u: route.fallback()
    elif u.startswith(URL) or u.startswith("data:"): route.continue_()
    else: route.abort()
with sync_playwright() as p:
    b = p.chromium.launch()
    def ctx_(day, w=375, h=740):
        c = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1.5, timezone_id="Asia/Taipei", has_touch=True)
        c.route("**/*", block); c.route("**/firestore.googleapis.com/**", fs)
        g = c.new_page(); g.on("pageerror", lambda e: errors.append(str(e))); g.on("dialog", lambda d: d.accept())
        g.clock.install(time="2026-12-%02dT19:00:00+08:00" % day); g.goto(URL); g.clock.run_for(2500)
        g.evaluate("()=>{const o=wrAsk;wrAsk=function(q,cb,t){window.__q=q;return o(q,cb,t);};window.__shake=0}")
        return c, g
    ctx, g = ctx_(24)
    shot = lambda n, full=False: g.screenshot(path=SHOT + n + ".png", full_page=full)
    seenk = {}
    def answer(ok=True):
        q = g.evaluate("__q"); k = q["k"]; tag = k + ("" if ok else "_no")
        if tag not in seenk and ok: shot("k_" + k)
        if k == "pick":
            g.locator("#wra .opt").filter(has_text="").evaluate_all("(els,o)=>{const e=o.ok?els.find(x=>x.dataset.o===o.a):els.find(x=>x.dataset.o!==o.a);e.click();}", {"a": q["o"][0], "ok": ok})
        elif k in ("cut", "cap"):
            w = q["s"].split(" "); idx = [i for i, x in enumerate(w) if (x.endswith(".") if k == "cut" else x[0].isupper())]
            for i in (idx if ok else idx[:1] if len(idx) > 1 else [0]): g.click('#wrc [data-i="%d"]' % i)
            g.click("#wrok")
        elif k == "spot":
            g.click('#wrc [data-i="%d"]' % q["w"]); g.evaluate("([a,ok])=>{const e=[...document.querySelectorAll('#wra .opt')];(ok?e.find(x=>x.dataset.o===a):e.find(x=>x.dataset.o!==a)).click()}", [q["fix"][0], ok])
        elif k == "order":
            w = q["s"].split(" "); w = w if ok else w[::-1]
            for t in w: g.evaluate("t=>[...document.querySelectorAll('#wrc [data-k]')].find(b=>!b.disabled&&b.textContent===t).click()", t)
            g.click("#wrok")
        elif k == "type":
            g.fill("#wrt", q["good"][0] if ok else "zzz"); g.click("#wrok")
        elif k == "stack":
            for i in range(8): g.click('#wra [data-i="%d"]' % i)
        elif k == "fix":
            for i in q["e"]:
                g.click('#wrc [data-i="%s"]' % i)
                if not ok:
                    for o in q["e"][i][1:3]: g.evaluate("a=>[...document.querySelectorAll('#wra .opt')].find(x=>x.dataset.o===a).click()", o)
                g.evaluate("a=>[...document.querySelectorAll('#wra .opt')].find(x=>x.dataset.o===a).click()", q["e"][i][0])
            if not q["e"]: g.click("#wrok")
        g.wait_for_selector("#nx", timeout=4000)
        v = g.inner_text("#vd strong")
        assert ("差一點" in v) == (not ok), (q["id"], v, ok)
        if tag not in seenk: shot("v_" + tag); seenk[tag] = 1
        g.click("#nx"); return q
    # 首頁
    check("還有 5 天" in g.inner_text("#hwr"), "首頁寫作卡片倒數 5 天"); shot("01_home")
    miss = g.evaluate("""()=>{const t=new Set();const add=s=>String(s).replace(/[A-Za-z](?:[A-Za-z'-]*[A-Za-z])?/g,w=>{t.add(w)});
      WRQ_LIST.forEach(q=>{[q.s,q.bad].concat(q.o||[],q.good||[],q.w&&q.w.join?q.w:[]).forEach(x=>x&&add(x))});WR_TOPICS.forEach(T=>{T.g.flat().forEach(add);T.m.forEach(add);(T.fq||[]).forEach(add)});WR_FLOORS.forEach(f=>add(f.q));
      return [...t].filter(w=>!look(w)).sort()}""")
    print("沒有中文的字：", miss)
    g.click("#hwr"); g.wait_for_selector("#wrnx"); shot("02_town", True)
    # 一棟一棟
    for i in range(6):
        g.click("#wrnx") if i == 0 else g.click("#wrn2")
        g.wait_for_selector("#wrn"); 
        for _ in range(4 if i < 5 else 2):
            g.clock.run_for(2600)
            shot("les_%d_%d" % (i + 1, _ + 1)); g.click("#wrn")
        if i == 1:  # 蓋到一半離開，回來接著蓋
            for z in range(3): answer(True)
            g.click("#back"); g.wait_for_selector("#wrnx"); check("蓋到一半" in g.inner_text("#app"), "小鎮顯示蓋到一半"); g.click("#wrnx"); g.wait_for_selector("#qbox")
            check(g.locator(".wrbr .on").count() == 3, "回來接著蓋（保留 3 題）")
        n = 0; wrongs = 0
        while g.locator("#qbox").count() and n < 60:
            bad = n in (1, 4); answer(not bad); wrongs += bad; n += 1
        sc = g.inner_text(".score"); print("  第", i + 1, "棟", n, "題次", sc.replace("\n", " ")); shot("done_%d" % (i + 1), True)
        check(g.evaluate("wrDone(%d)" % i) and n < 25, "第 %d 棟蓋好、題數有限" % (i + 1))
        check("下一棟" in g.inner_text("#wrn2"), "結束後帶到下一棟")
    check(g.evaluate("S.prog.w1.best===80&&S.vhist[0].score===92&&!!S.miss.grin"), "舊紀錄都在")
    # 造句工地
    g.click("#wrn2"); g.wait_for_selector(".wrtop"); shot("10_topics", True)
    for t in ["hallo", "thanks", "easter", "lny", "bday", "trip"]:
        g.evaluate("t=>wrGo('guide',{t:t})", t)
        for i in range(8):
            g.wait_for_selector(".wrpz")
            if t == "hallo" and i == 1:
                g.fill("#wrt", "we celebrate it at school"); g.click("#wrok"); check("when" in g.inner_text("#vd"), "漏了時間會提醒"); shot("11_guide_no")
                g.fill("#wrt", "")
            for gi in range(g.locator(".wrpz div").count() - 1):
                row = g.locator(".wrpz div").nth(gi); bs = row.locator("button.b"); n1 = row.locator("button:not(.b)")
                for z in range(n1.count()): n1.nth(z).click()
                if bs.count(): bs.nth((i + gi) % bs.count()).click()
            g.click('.wrpz [data-x="."]')
            if t == "lny": bx = g.locator("#wrok").bounding_box(); nv = g.locator("nav").bounding_box(); check(bx["y"] + bx["height"] <= nv["y"] + 1 and bx["y"] > 0, "第 %d 層按鈕看得到" % (i + 1))
            if t == "hallo" and i == 5: shot("12_guide")
            before = g.evaluate("S.prog.wr.g['%s'].s.length" % t); g.click("#wrok")
            if g.evaluate("S.prog.wr.g['%s'].s.length" % t) == before: check(False, "字塊組出來被擋：" + g.input_value("#wrt") + " / " + g.inner_text("#vd")); break
        if t == "hallo": g.wait_for_selector("#wrs"); shot("13_guide_done", True)
    check(g.evaluate("Object.keys(S.prog.wr.g).every(k=>S.prog.wr.g[k].n===1)"), "六個題目用字塊都能蓋完")
    # 錯題
    g.evaluate("go({n:'wr'})"); g.wait_for_selector("#wrnx"); a0 = g.evaluate("wrActive().length"); shot("14_town2", True)
    check(a0 > 0 and "錯題" in g.inner_text("#wrnx"), "有錯題 %d 題，先帶去練" % a0)
    check("鎖" in g.evaluate("wrOpen(7)?'開':'鎖'"), "沒拿通行證，作文考場鎖住")
    r = 0
    while g.evaluate("wrActive().length") and r < 8:
        g.evaluate("wrGo('drill')"); n = 0
        while g.locator("#qbox").count() and n < 60: answer(True); n += 1
        r += 1; print("  錯題一輪", n, "題次，剩", g.evaluate("wrActive().length"))
    check(g.evaluate("wrActive().length") == 0 and r <= 3, "錯題練完")
    # 通行證：第一次 80、第二次 100
    for rnd, badn in ((1, 4), (2, 0)):
        g.evaluate("wrGo('test')"); g.click("#wrst"); ids = []
        for i in range(20):
            ids.append(g.evaluate("__q")["id"]) if False else None
            ids.append(answer(i >= badn)["id"])
        ids = [x for x in ids if x]
        s = g.inner_text(".score"); check(s.startswith("80" if rnd == 1 else "100"), "通行證第 %d 次 %s" % (rnd, s.replace("\n", "")))
        if rnd == 1:
            w1 = ids[:4]; shot("15_test", True); g.clock.run_for(2500); check(g.locator("#fixm").count() == 1 and "寫作錯題" in g.inner_text("#fixm"), "考完跳出錯題訂正清單"); shot("16_fixm"); g.click("#fixx")
        else: check(set(ids[:4]) == set(w1), "上次錯的先考")
        check(len(set(ids)) == 20, "20 題不重複")
    # 作文考場
    g.evaluate("wrGo('mock')"); g.wait_for_selector("#wrdraw"); g.click("#wrdraw"); g.clock.run_for(4000); g.wait_for_selector(".wro"); shot("20_outline", True)
    g.click("#wridea"); check(g.locator(".wro em").count() == 8, "大綱點子"); g.click("#wrdrop"); g.wait_for_selector("#wrdraw")
    g.click('[data-t="hallo"]')
    for i in range(8): g.fill('.wro [data-i="%d"]' % i, "note %d" % i)
    g.click("#wrok"); g.wait_for_selector("#wrtx")
    HIS = "My favorite Western festival is Halloween. We celebrated this festival in our house people usually wear black cloth and give candy during the Halloween, many people put pumpkin in their house my favorite part of the Halloween is decorate the house people feel exciting during the Halloween I feel amazing about this Halloween."
    g.fill("#wrti", "My Favorite Western Festival"); g.fill("#wrtx", HIS); g.click("#wrin"); shot("21_write", True)
    # 換裝置接著寫
    g.clock.run_for(5000); c2, g2 = ctx_(24, 1280, 800); g2.evaluate("wrGo('mock')"); g2.wait_for_selector("#wrtx"); check("Halloween" in g2.input_value("#wrtx"), "草稿同步到另一台裝置"); g2.screenshot(path=SHOT + "22_desktop.png"); c2.close()
    g.click("#wrok"); g.wait_for_selector(".wrckl")
    g.click("#wrok"); g.click("#wrok"); g.wait_for_selector(".wrsc"); s1 = int(g.inner_text(".score").split()[0].replace("分（電腦估分）", "")); shot("23_result", True); print("  舊寫法換題目：", s1)
    check(s1 < 80, "他原本的寫法只有 %d 分" % s1)
    g.click("#wrre"); g.wait_for_selector("#wrtx"); g.fill("#wrtx", "    " + " ".join(g.evaluate("WR_TOPICS[0].m"))); g.click("#wrok")
    for i in range(7): g.click('[data-c="%d"]' % i)
    g.click("#wrok"); g.wait_for_selector(".wrsc"); check(g.inner_text(".score").startswith("100"), "訂正後 100"); shot("24_100", True)
    h = g.evaluate("S.vhist.filter(x=>x.lid==='wr1229').map(x=>x.kind+' '+x.score)"); print(h); check(len(h) == 10, "每次分數都有記錄 %d" % len(h))
    g.click("#wrh"); g.wait_for_selector("#wrnx"); shot("25_final", True); g.click("#wrtip"); shot("26_tip", True)
    g.evaluate("go({n:'time'})"); check("寫作 Writing" in g.inner_text("#app"), "時間紀錄有寫作"); g.evaluate("go({n:'vscore'})"); check("寫作" in g.inner_text("#app"), "成績頁有寫作")
    for _ in range(6): g.clock.run_for(2500); g.evaluate("fetch('/').then(r=>r.text()).then(()=>1)")
    check(len(REMOTE["doc"]["prog"]["wr"]["es"]) == 2 and REMOTE["doc"]["prog"]["w1"]["best"] == 80, "同步到雲端、舊紀錄保留")
    # 考前一天全部打開；考後首頁卡片消失
    REMOTE["doc"] = json.loads(json.dumps(OLD)); c3, g3 = ctx_(28); check(g3.evaluate("[0,1,2,3,4,5,6,7].every(wrOpen)&&wrTestOpen()"), "12/28 全部打開"); c3.close()
    c4, g4 = ctx_(30); check(g4.locator("#hwr").count() == 0 and g4.locator('[data-go="wr"]').count() == 1, "考後首頁卡片收起，分類還在"); c4.close()
    # 橫向溢出
    for m in ["home", "tip"]:
        g.evaluate("m=>wrGo(m)", m); check(g.evaluate("document.documentElement.scrollWidth<=innerWidth"), "不會左右捲 " + m)
    b.close()
print("JS 錯誤：", errors); print("失敗：", fails)
