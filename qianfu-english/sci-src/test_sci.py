"""自然模組無頭瀏覽器測試：雲端（Firestore）一律攔截成假資料，不會碰到真正的進度。"""
import json, sys, time, re
from playwright.sync_api import sync_playwright

URL = "http://localhost:8765/"
OLD = {
  "prog": {"w1": {"seen": {"0": True, "1": True}, "stage": {"0": [True, True, True, False, False, False]}, "tier": {"0": True, "1": False, "2": False}, "best": 80, "mixedDone": False}},
  "book": [{"w": "grin", "zh": "露齒笑", "pos": "v."}],
  "miss": {"grin": {"w": "grin", "pos": "v.", "zh": "露齒笑", "n": 2, "streak": 1}},
  "vhist": [{"d": 1763000000000, "score": 92, "lid": "w1"}],
  "gram": {"hist": [{"d": 1763100000000, "score": 100, "u": "ps1", "kind": "單元測驗", "sec": 300, "wrong": []}]},
  "_ts": 1763200000000,
  "sci": {"u": {"nr": {"an": {"s0": True}, "cards": {"renewable": True}, "pr": True, "best": 80, "passed": False, "passTs": 0, "opened": True, "lq": [], "self": {}}},
          "wrong": {"sci-nr-w-renewable-spell": {"n": 1, "s": 0, "fx": 0, "d": 1764400000000}, "sci-nr-c03": {"n": 1, "s": 0, "fx": 0, "d": 1764400000000}},
          "hist": [{"d": 1764400000000, "u": "nr", "k": "quiz", "score": 80, "n": 10, "sec": 300, "wrong": ["sci-nr-w-renewable-spell", "sci-nr-c03"]}],
          "day": {"2026-11-28": {"sec": 900, "more": 0}}, "early": {}, "fin": {"best": 0}},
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
    if "firestore.googleapis.com" in u:
        route.fallback()
    elif u.startswith(URL) or u.startswith("data:"):
        route.continue_()
    else:
        route.abort()

def S(page, expr):
    return page.evaluate(expr)

def answer(page, correct=True):
    """回答目前這一題（真的滑鼠點）。全部都是選擇題。"""
    assert page.locator("#spin").count() == 0, "spelling input should not exist"
    qid = page.get_attribute("#sciq", "data-qid")
    q = page.evaluate("id=>SCI_Q[id]", qid)
    for attempt in range(3):
        if page.locator("#qnext").count():
            break
        if q["t"] == "robot":
            if q["ok"]:
                page.click('[data-r="1"]' if correct else '[data-r="0"]')
            else:
                if page.locator('[data-r="0"]').count() and page.locator('[data-r="0"]').is_enabled():
                    page.click('[data-r="0"]' if correct else '[data-r="1"]')
                if not page.locator("#qnext").count() and page.locator(".opt[data-o]").count():
                    want = q["fix"][0]
                    opts = page.locator(".opt[data-o]:not([disabled])")
                    for i in range(opts.count()):
                        if (opts.nth(i).get_attribute("data-o") == want) == correct:
                            opts.nth(i).click(); break
        else:
            ans = page.get_attribute("#sciq", "data-ans")
            assert ans, "no answer recorded for " + qid
            opts = page.locator(".opt:not([disabled])")
            assert opts.count() >= (2 if attempt == 0 else 1), "need options " + qid
            vals = [opts.nth(i).get_attribute("data-o") for i in range(opts.count())]
            assert (ans in vals) or not correct, "answer not among options " + qid
            target = None
            for i, v in enumerate(vals):
                if (v == ans) == correct:
                    target = opts.nth(i); break
            (target or opts.nth(0)).click()
        page.wait_for_timeout(150)
    page.wait_for_selector("#qnext:not([disabled])", timeout=4000)
    if not correct and page.locator("#qv .verdict.no").count():
        assert page.locator("#qv .sci-exp .ans").count() == 1 and "正確答案" in page.inner_text("#qv .sci-exp"), "wrong answer needs full explanation " + qid
        assert page.locator("#qv .sci-exp [data-say]").count() >= 1 or q["t"] in ("sort",), "needs pronunciation " + qid
        EXPL["n"] += 1
        if page.locator("#qv .sci-exp .cpt").count(): EXPL["cpt"] += 1
    page.click("#qnext")
    page.wait_for_timeout(120)

EXPL = {"n": 0, "cpt": 0}

def run_questions(page, correct_fn):
    k = 0
    while page.locator("#sciq").count():
        answer(page, correct_fn(k))
        k += 1
        if k > 60:
            raise Exception("too many questions")
    return k

def click_parts(page, label):
    """每點一個部位前先「全部顯示」，再用真的滑鼠座標點在有畫到的地方。"""
    names = page.evaluate("()=>Array.from(document.querySelectorAll('#scn svg [data-p]')).map(g=>g.getAttribute('data-p'))")
    bad = []; ok = 0
    for p in names:
        page.click("#scall"); page.wait_for_timeout(1100)
        page.evaluate("()=>document.getElementById('scn').scrollIntoView({block:'center'})"); page.wait_for_timeout(100)
        pt = page.evaluate("""p=>{const g=document.querySelector('#scn svg [data-p="'+p+'"]');
          if(g.classList.contains('hid')&&!g.classList.contains('shown'))return 'hidden';
          const kids=[g].concat(Array.from(g.querySelectorAll('text,circle,rect,path,line,ellipse,polyline')));
          for(const k of kids){const r=k.getBoundingClientRect();if(r.width<2&&r.height<2)continue;
            const cands=[[.5,.5],[.3,.5],[.7,.5],[.5,.3],[.5,.7],[.2,.2],[.8,.8]];
            for(const c of cands){const x=r.left+r.width*c[0],y=r.top+r.height*c[1];const e=document.elementFromPoint(x,y);if(e&&e.closest('[data-p]')===g)return [x,y];}}
          return null;}""", p)
        if pt == "hidden":
            continue
        if not pt:
            bad.append(p + "(no hittable point)"); continue
        page.evaluate("()=>{const t=document.getElementById('toast');t.classList.remove('show');t.textContent='';}")
        before = page.inner_text("#scpanel")
        page.mouse.click(pt[0], pt[1]); page.wait_for_timeout(200)
        after = page.inner_text("#scpanel")
        toast = page.evaluate("()=>document.getElementById('toast').textContent")
        if not toast and before == after:
            bad.append(p + "(no reaction)")
        else:
            ok += 1
    print("   parts %s: %d ok%s" % (label, ok, (" ✗ " + ", ".join(bad)) if bad else " ✓"))
    return bad

def main():
    shots = "--shots" in sys.argv
    with sync_playwright() as pw:
        br = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        ctx = br.new_context(viewport={"width": 375, "height": 760}, device_scale_factor=2, has_touch=False)
        ctx.add_init_script("addEventListener('load',()=>{window.fixPrompt=function(){}})")  # 訂正清單另外在 test_ex.py 測
    page = ctx.new_page()
        page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
        page.on("console", lambda m: errors.append("console: " + m.text) if m.type == "error" else None)
        page.route("**/firestore.googleapis.com/**", fs_route)
        page.route(re.compile(r"^(?!http://localhost:8765).*"), block)
        page.add_init_script("window.speechSynthesis&&(window.speechSynthesis.speak=function(u){setTimeout(()=>u.onend&&u.onend(),300);});")
        page.goto(URL)
        page.wait_for_selector(".cats", timeout=15000)
        for v in ["map", "gram", "miss", "book", "set", "home"]:
            page.click('nav button[data-v="%s"]' % v); page.wait_for_timeout(250)
        base = S(page, "JSON.stringify({prog:S.prog,book:S.book,miss:S.miss,vhist:S.vhist,gram:S.gram})")
        # 舊的自然紀錄要在、舊的拼字錯題要變成選擇題來訂正
        assert S(page, "SUp('nr').best") == 80 and S(page, "SC().hist.length") == 1 and S(page, "sciActiveWrong().length") == 2
        page.evaluate("()=>go({n:'miss',mt:'s'})"); page.wait_for_timeout(200)
        page.click("details.sci-wi summary"); page.wait_for_timeout(100)
        assert "正確答案" in page.inner_text("details.sci-wi") and page.locator("details.sci-wi [data-anim]").count() + page.locator("details.sci-wi .wcard").count() >= 1
        page.click("#sdgo"); page.wait_for_timeout(200)
        run_questions(page, lambda k: True)
        page.click("#db"); page.wait_for_timeout(150)
        print("0. old science records kept; old spelling wrong → choice question; wrong book shows explanation ✓")
        page.click('nav button[data-v="home"]'); page.wait_for_timeout(250)
        # 首頁：自然分類
        tile = page.locator('[data-go="sci"]')
        assert tile.count() == 1, "science tile missing"
        print("1. home science tile:", tile.inner_text().replace("\n", " | "))
        if shots: page.screenshot(path="/tmp/s_home.png")
        tile.click(); page.wait_for_timeout(300)
        assert "Exploring Natural Resources" in page.inner_text("#app")
        if shots: page.screenshot(path="/tmp/s_scihome.png", full_page=True)
        locked = page.locator(".sci-units .tile.lock").count()
        assert locked == 0, locked
        print("2. science home: every unit and the final challenge open ✓")
        # 每一關的每段動畫：逐步、點部位、自己背、截圖
        for i, uid in enumerate(S(page, "SCI_ORDER")):
            page.evaluate("id=>{SUp(id).opened=true;}", uid)
            nsc = S(page, "id=>SU(id).scenes.length".replace("id=>", "") if False else "SU('%s').scenes.length" % uid)
            for si in range(nsc):
                page.evaluate("([u,s])=>go({n:'sci',u,p:'anim',si:s})", [uid, si])
                page.wait_for_timeout(200)
                steps = S(page, "SA.sc.steps.length")
                for k in range(steps - 1):
                    page.click("#scnext"); page.wait_for_timeout(120)
                cap = page.inner_text("#scpanel")
                assert "步驟 %d / %d" % (steps, steps) in cap, cap
                assert S(page, "SUp('%s').an['s%d']" % (uid, si)) is True
                page.click("#scprev"); page.click("#scre"); page.wait_for_timeout(100)
                page.click("#scplay"); page.wait_for_timeout(900); page.click("#scplay")
                if shots:
                    page.click("#scall"); page.wait_for_timeout(1300)
                    page.locator("#scn").screenshot(path="/tmp/s_%s_%d.png" % (uid, si))
                click_parts(page, "%s/%d" % (uid, si))
                # 自己背
                page.click("#scself")
                for k in range(steps):
                    page.click("#sfrev"); page.click("#sfok" if k % 2 == 0 else "#sfno")
                txt = page.inner_text("#scpanel")
                assert "答對 %d / %d" % ((steps + 1) // 2, steps) in txt, txt
                page.click("#sfback")
                if S(page, "SU('%s').scenes[%d].widget||''" % (uid, si)) == "gh":
                    page.fill("#ghr", "90"); page.dispatch_event("#ghr", "input")
                    assert "太熱" in S(page, "document.getElementById('ghtx').textContent")
                    page.fill("#ghr", "10"); page.dispatch_event("#ghr", "input")
                    assert "剛剛好" in S(page, "document.getElementById('ghtx').textContent")
                    print("   greenhouse slider ✓")
        print("3. all scenes stepped, parts clicked, self-test ok")
        page.evaluate("()=>{SUp('water').an={};go({n:'sci',u:'water',p:'anim',si:0});}"); page.wait_for_timeout(200)
        page.click("#scskip"); page.wait_for_timeout(300)
        assert S(page, "!!SUp('water').an.s0") is False, "skip should not complete"
        assert page.locator("#scdone:not([disabled])").count() == 1
        page.evaluate("()=>go({n:'sci',u:'sun',p:'anim',si:1})"); page.wait_for_timeout(200)
        page.click("#scall"); page.wait_for_timeout(300)
        assert "08:20" in S(page, "document.querySelector('.sct').textContent")
        # cards: next without opening only reveals
        page.evaluate("()=>{SUp('air').cards={};go({n:'sci',u:'air',p:'cards'});}"); page.wait_for_timeout(200)
        page.click("#cnext"); page.wait_for_timeout(100)
        assert S(page, "Object.keys(SUp('air').cards).length") == 1 and "意思" in page.inner_text(".sci-fc")
        print("3b. skip/show-all don't complete; timer 08:20; cards need 看意思 ✓")
        # 第 1 關完整流程（從頭）
        page.evaluate("()=>{S.sci={};save();go({n:'sci'});}")
        page.wait_for_timeout(200)
        page.click("#scigo"); page.wait_for_timeout(300)
        assert S(page, "V.p") == "anim"
        for k in range(20):
            if S(page, "V.p") != "anim": break
            page.click("#scnext"); page.wait_for_timeout(80)
        page.wait_for_timeout(200)
        assert S(page, "V.p") == "cards", S(page, "V.p")
        if shots: page.screenshot(path="/tmp/s_card0.png")
        n = S(page, "SU('nr').words.length")
        for k in range(n):
            page.click("#crev"); page.wait_for_timeout(80)
            if k == 0 and shots: page.screenshot(path="/tmp/s_card1.png", full_page=True)
            page.click("#cnext"); page.wait_for_timeout(80)
        assert S(page, "V.p") == "prac", S(page, "V.p")
        if shots: page.screenshot(path="/tmp/s_q.png", full_page=True)
        cnt = run_questions(page, lambda k: k not in (1, 4))
        print("4. practice answered %d (incl. requeued)" % cnt)
        assert "練習完成" in page.inner_text("#app")
        assert S(page, "SUp('nr').pr") is True
        page.click("#tq"); page.wait_for_timeout(200)
        cnt = run_questions(page, lambda k: k != 3)
        res = page.inner_text("#app")
        assert "90" in res and "過關" in res, res[:300]
        if shots: page.screenshot(path="/tmp/s_result.png", full_page=True)
        print("5. quiz 90 -> passed:", S(page, "SUp('nr').passed"), "| hist", S(page, "SC().hist.length"), "| wrong", S(page, "sciActiveWrong().length"))
        assert page.locator("#rn").count() == 1 and "下一關" in page.inner_text("#rn")
        page.click("#rn"); page.wait_for_timeout(200)
        assert S(page, "V.u") == "sun" and S(page, "V.p") == "unit"
        print("6. passed → straight to next unit ✓ (wrong-answer explanations: %d, with concept: %d)" % (EXPL["n"], EXPL["cpt"]))
        # 錯題本（自然分頁）訂正
        page.evaluate("()=>go({n:'miss',mt:'s'})"); page.wait_for_timeout(200)
        if shots: page.screenshot(path="/tmp/s_miss.png", full_page=True)
        aw = S(page, "sciActiveWrong().length")
        if aw:
            page.click("#sdgo"); page.wait_for_timeout(200)
            run_questions(page, lambda k: True)
            page.click("#db"); page.wait_for_timeout(200)
            page.click("#sdgo"); page.wait_for_timeout(200)
            run_questions(page, lambda k: True)
            page.click("#db"); page.wait_for_timeout(200)
        print("7. wrong book: before %d, after two rounds %d" % (aw, S(page, "sciActiveWrong().length")))
        # 暖身
        page.evaluate("()=>go({n:'sci'})"); page.wait_for_timeout(200)
        if page.locator("#sciwarm").count():
            page.click("#sciwarm"); page.wait_for_timeout(200)
            run_questions(page, lambda k: True)
            assert "暖身完成" in page.inner_text("#app")
            page.click("#wb"); page.wait_for_timeout(200)
            assert page.locator("#sciwarm").count() == 0
            print("8. warm-up ✓")
        # 休息提醒
        page.evaluate("()=>{sciDay().sec=60*60;go({n:'sci',u:'sun',p:'cards'});}"); page.wait_for_timeout(6000)
        page.evaluate("()=>go({n:'sci',u:'sun',p:'cards'})"); page.wait_for_timeout(200)
        assert S(page, "V.p") == "cards"
        assert S(page, "V.p") == "cards", S(page, "V.p")
        page.evaluate("()=>go({n:'sci',u:'metal',p:'quiz'})"); page.wait_for_timeout(200)
        assert page.locator("#sciq").count() == 1, "quiz should open without practice"
        page.evaluate("()=>{TEST_LOCK=false;go({n:'sci',u:'metal',p:'unit'})}"); page.wait_for_timeout(200)
        assert page.locator(".sstep[disabled]").count() == 0
        print("9. no rest screen after 60 min, quiz/steps open without prerequisites ✓")
        # 其他關卡：直接把前面設為通過，跑每關練習＋測驗
        for uid in S(page, "SCI_ORDER")[1:]:
            page.evaluate("id=>{const u=SU(id);const p=SUp(id);p.opened=true;u.scenes.forEach((s,i)=>p.an['s'+i]=true);u.words.forEach(w=>p.cards[w.k]=true);sciDay().sec=0;go({n:'sci',u:id,p:'prac'});}", uid)
            page.wait_for_timeout(150)
            run_questions(page, lambda k: True)
            page.click("#tq"); page.wait_for_timeout(150)
            run_questions(page, lambda k: True)
            assert "100" in page.inner_text(".score"), uid
            page.click("#rb"); page.wait_for_timeout(100)
        print("10. units 2-9: practice + quiz 100 ✓")
        page.evaluate("()=>go({n:'sci',p:'final'})"); page.wait_for_timeout(200)
        run_questions(page, lambda k: k != 0)
        assert "95" in page.inner_text(".score")
        print("11. final challenge 95 -> passed:", S(page, "SC().fin.passed"))
        page.click("#rb"); page.wait_for_timeout(200)
        # 成績、徽章、首頁、設定
        page.click("#scihist"); page.wait_for_timeout(200)
        if shots: page.screenshot(path="/tmp/s_hist.png", full_page=True)
        assert page.locator(".item").count() >= 10
        page.click("#back"); page.wait_for_timeout(150)
        page.click("#scibadge"); page.wait_for_timeout(200)
        assert "自然 Science 探險徽章" in page.inner_text("#app")
        for v in ["home", "map", "gram", "miss", "book", "set"]:
            page.click('nav button[data-v="%s"]' % v); page.wait_for_timeout(200)
        page.click('nav button[data-v="home"]'); page.wait_for_timeout(200)
        print("12. home tile now:", page.locator('[data-go="sci"]').inner_text().replace("\n", " | "))
        # 舊進度沒有被動到
        page.evaluate("()=>save()"); page.wait_for_timeout(3500)
        after = S(page, "JSON.stringify({prog:S.prog,book:S.book,miss:S.miss,vhist:S.vhist,gram:S.gram})")
        assert after == base, "OLD PROGRESS CHANGED"
        rd = REMOTE["doc"]
        local_now = json.loads(S(page, "JSON.stringify(S)"))
        for k in ["prog", "book", "miss", "vhist", "gram"]:
            if json.dumps(rd[k], sort_keys=True) != json.dumps(json.loads(base)[k], sort_keys=True):
                bk = json.loads(base)[k]
                print("   DIFF", k, "remote_ts", rd.get("_ts"), "local_ts", local_now.get("_ts"), "puts", REMOTE["puts"])
                if isinstance(bk, dict):
                    for kk in set(bk) | set(rd[k]):
                        if json.dumps(bk.get(kk), sort_keys=True) != json.dumps(rd[k].get(kk), sort_keys=True):
                            print("     key", kk, "base:", json.dumps(bk.get(kk))[:200], "\n          remote:", json.dumps(rd[k].get(kk))[:200])
                raise SystemExit(1)
        def sub(a, b):
            if isinstance(a, dict):
                return all(k in b and sub(a[k], b[k]) for k in a)
            return a == b
        for k in ["prog", "book", "miss", "vhist", "gram"]:
            assert sub(OLD[k], rd[k]), "original value changed: " + k
        assert "sci" in rd and rd["sci"]["fin"]["passed"] is True
        print("13. old progress untouched ✓ (cloud PUTs: %d, cloud sci hist %d)" % (REMOTE["puts"], len(rd["sci"]["hist"])))
        # 新裝置：雲端有自然進度 → 接續
        ctx2 = br.new_context(viewport={"width": 360, "height": 740})
        p2 = ctx2.new_page()
        p2.on("pageerror", lambda e: errors.append("pageerror2: " + str(e)))
        p2.route("**/firestore.googleapis.com/**", fs_route)
        p2.route(re.compile(r"^(?!http://localhost:8765).*"), block)
        p2.goto(URL); p2.wait_for_selector(".cats", timeout=15000)
        assert p2.evaluate("SC().fin.passed") is True and p2.evaluate("SC().hist.length") == len(rd["sci"]["hist"])
        p2.click('[data-go="sci"]'); p2.wait_for_timeout(300)
        sw = p2.evaluate("document.documentElement.scrollWidth")
        print("14. new device resumes science progress ✓ (360px scrollWidth=%d)" % sw)
        assert sw <= 360
        br.close()
    errs = [e for e in errors if "favicon" not in e and "ERR_FAILED" not in e and "net::" not in e]
    print("console/page errors:", len(errs))
    for e in errs[:20]:
        print("  ", e)
    print("ALL TESTS PASSED" if not errs else "PASSED WITH ERRORS")

main()
