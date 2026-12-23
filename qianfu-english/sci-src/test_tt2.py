"""修正驗證：動詞錯題訂正、背誦測驗錯三次進錯題本且下次先考、時間尾巴不多算"""
import json
from playwright.sync_api import sync_playwright
exec(open("test_tt.py").read().split("with sync_playwright() as p:")[0])
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 375, "height": 812})
    ctx.route("**/*", block); ctx.route("**/firestore.googleapis.com/**", fs_route)
    ctx.add_init_script("addEventListener('load',()=>{window.fixPrompt=function(){}})")  # 訂正清單另外在 test_ex.py 測
    page = ctx.new_page(); page.on("pageerror", lambda e: errors.append(str(e))); page.on("dialog", lambda d: d.accept())
    page.clock.install(); page.goto(URL); page.clock.run_for(2000)
    # 1) 動詞錯題訂正
    page.evaluate("vbDrill(VB.slice(0,12).map(d=>d.id))"); page.clock.run_for(500)
    print("vbDrill head:", page.inner_text(".qhead").replace("\n"," | "))
    # 全部答錯 → 會結束
    n=0
    while page.locator("#vbhome").count()==0 and n<60:
        for el in page.locator("#qbox .vbin").all(): el.fill("zzz")
        page.clock.run_for(600); page.click("#vbgo"); page.wait_for_selector("#vbnx"); page.clock.run_for(600); page.click("#vbnx"); n+=1
    print("vbDrill all-wrong asks:", n, "| end:", page.inner_text(".result").replace("\n"," "))
    # 2) Week 4 背誦測驗：一題錯三次
    page.evaluate("""()=>{const o=rcWrite;window.rcWrite=rcWrite=function(h,pr,exp,a,cb){window.__rcExp=exp;window.__rcPr=pr;return o(h,pr,exp,a,cb);};}""")
    page.evaluate("go({n:'lesson',lid:'w4',tab:'stage'})"); page.clock.run_for(300)
    before = page.evaluate("Object.keys(S.miss).length")
    page.evaluate("runReciteTest()"); page.clock.run_for(300)
    target=None; k=0
    while page.locator("#bk").count()==0 and k<200:
        pr = page.evaluate("window.__rcPr"); exp = page.evaluate("window.__rcExp")
        if target is None: target = pr
        page.fill("#rta", "zzz" if pr==target else exp); page.click("#rgo")
        page.wait_for_selector("#vd .verdict")
        nx = page.locator("#vd button").first; nx.click(); page.clock.run_for(200); k+=1
    print("recite asks", k, "| end:", page.inner_text("#pane").replace("\n"," ")[:160])
    print("miss before/after", before, page.evaluate("Object.keys(S.miss).length"), "rqf", page.evaluate("JSON.stringify(S.rqf)"), "rc.test", page.evaluate("P('w4').recite.test"))
    page.evaluate("go({n:'lesson',lid:'w4',tab:'stage'})"); page.clock.run_for(300)
    page.evaluate("runReciteTest()"); page.clock.run_for(300)
    print("next run first prompt same as failed:", page.evaluate("window.__rcPr")==target)
    # 3) 時間尾巴：點一下後放著 5 分鐘不動，只算約 30 秒
    page.evaluate("go({n:'verbs'})"); page.clock.run_for(1000)
    a0 = page.evaluate("TL().s[TT.cur].a")
    page.mouse.click(5,300); page.clock.run_for(5*60*1000)
    a1 = page.evaluate("TL().s[TT.cur].a")
    print("idle 5 min after one click counted:", a1-a0, "sec")
    print("errors", errors)
    b.close()
