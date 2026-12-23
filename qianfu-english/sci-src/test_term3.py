"""段考 3（W10–15、95 分通關）測試。python3 test_term3.py"""
import json
from playwright.sync_api import sync_playwright
URL="http://localhost:8765/"; errors=[]; fails=[]
def check(c,m):
    print(("PASS " if c else "FAIL ")+m)
    if not c: fails.append(m)
DOC={"prog":{"w1":{"seen":{"0":True},"best":80}},"miss":{},"vhist":[],"_ts":1763200000000}
def fs(route):
    global DOC
    if route.request.method=="GET": route.fulfill(status=200,content_type="application/json",body=json.dumps({"fields":{"json":{"stringValue":json.dumps(DOC)}}}))
    else: DOC=json.loads(json.loads(route.request.post_data)["fields"]["json"]["stringValue"]); route.fulfill(status=200,body="{}")
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={"width":375,"height":740})
    ctx.route("**/*",lambda r: r.fallback() if "firestore" in r.request.url else (r.continue_() if r.request.url.startswith(URL) else r.abort()))
    ctx.route("**/firestore.googleapis.com/**",fs)
    ctx.add_init_script("addEventListener('load',()=>{window.fixPrompt=function(){}})")
    pg=ctx.new_page(); pg.on("pageerror",lambda e:errors.append(str(e))); pg.on("dialog",lambda d:d.accept())
    pg.goto(URL); pg.wait_for_timeout(1500)
    pg.evaluate("""()=>{const o=renderQ;window.renderQ=renderQ=function(q,d,cb,ex){window.__ans=String(q.ans);window.__ok=q.opts?q.opts.findIndex(x=>x.ok):-1;window.__w=d.w;return o(q,d,cb,ex);};}""")
    def ans(ok):
        pg.wait_for_selector("#qbox"); w=pg.evaluate("window.__w")
        if pg.locator("#sp").count(): pg.fill("#sp",pg.evaluate("window.__ans") if ok else "zzzz"); pg.click("#spgo")
        else:
            k=pg.evaluate("window.__ok"); n=pg.locator("#qbox .opt").count(); pg.locator("#qbox .opt").nth(k if ok else (k+1)%n).click()
        pg.wait_for_selector("#nx"); pg.click("#nx"); return w
    pg.evaluate("go({n:'map'})"); pg.wait_for_selector('[data-term="2"]')
    t=pg.inner_text('[data-term="2"]')
    check("段考 3" in t and "W10-15" in t and "60 題" in t and "95 分以上通過" in t,"段考 3＝W10-15、60 題、95 分通過、已開放："+t.replace("\n"," "))
    order=pg.evaluate("[...document.querySelectorAll('.stops [data-lid],.stops [data-term],.stops [data-final],.stops [data-verbs],.stops .tile.lock')].map(e=>e.dataset.lid||('t'+(e.dataset.term??''))+(e.dataset.final?'F':'')+(e.dataset.verbs?'V':'')).join(',')")
    print("  地圖順序",order)
    check(order.index("w15")<order.index("t2")<order.index("w16") and order.endswith("w17,tF,tV") or order.endswith("w17,t,tV"),"段考 3 在 W15 後面；總模考、動詞三態在最後")
    pg.screenshot(path="/tmp/term3_map.png",full_page=True)
    pg.click('[data-term="2"]'); pg.wait_for_selector("#start")
    check("答對 57 題（95 分）以上才算通過" in pg.inner_text("#app"),"說明寫 57 題（95 分）")
    pg.click("#start"); wrong=[]
    for i in range(60):
        w=ans(i not in (2,5,8,11))
        if i in (2,5,8,11): wrong.append(w)
    pg.wait_for_selector(".score")
    check(pg.inner_text(".score").startswith("93") and not pg.evaluate("termDone(2)"),"錯 4 題＝93 分，不通過")
    pg.click("#rt"); pg.wait_for_selector("#start")
    check("上次錯的 4 題會先考" in pg.inner_text("#app"),"再考：上次錯的先考")
    pg.click("#start"); firsts=[]
    for i in range(60):
        w=ans(i not in (10,20,30))
        if i<4: firsts.append(w)
    check(sorted(firsts)==sorted(wrong),"上次錯的 4 題排最前面")
    pg.wait_for_selector(".score")
    check(pg.inner_text(".score").startswith("95") and pg.evaluate("termDone(2)") and "95 分以上，通過" in pg.inner_text("#app"),"錯 3 題＝95 分，通過")
    vh=pg.evaluate("S.vhist.filter(x=>x.lid==='term2').map(x=>x.score)")
    check(vh==[93,95],"兩次分數都記錄")
    pg.evaluate("go({n:'map'})"); pg.wait_for_selector('[data-term="2"]')
    check("已通過" in pg.inner_text('[data-term="2"]'),"地圖顯示段考 3 已通過")
    pg.evaluate("go({n:'badge'})"); 
    check("W10-15" in pg.inner_text("#app"),"榮譽牆顯示段考3（W10-15）")
    print("errors",errors); check(not errors,"沒有 JS 錯誤")
    b.close()
print(len(fails),"FAIL",fails)
