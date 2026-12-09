/* 意帆複習：全站導覽列＋全站學習記錄（各科頁面共用）
   - 每一科頁面最上方插入：🏠 總入口｜科目切換｜今天各科合計時間
   - 記錄每天每一科實際使用的分鐘數，存在雲端（任何裝置都看得到）
   - 總入口也用這支檔案讀取各科雲端進度 */
window.YF = (function () {
  const API = "https://lmdxdwkgdiccsgytambx.supabase.co/rest/v1/rpc/";
  const APIKEY = "sb_publishable_Np_R4cgqHCbGWx0f1zlC5g_6v6RZJdj";
  const HUB_KEY = "yifan-hub-log-Qm7tR2xW9kLp4vZ8nB3c";
  const HUB_LS = "yf_hub_v1";
  const EXAM = { name: "第三次段考", start: "2027-01-18", end: "2027-01-20", text: "1/18（一）～1/20（三）" };
  const BASE = "/qianfu-w5-exam/";
  const SUBJECTS = [
    { id: "chi", name: "國文", icon: "文", path: "yifan-chinese/", ls: "yf_chi_v2", key: "yifan-chinese-Tz4pW8qLx2Nf6Rk9Vb3m", min: 40, ready: 1,
      scope: "國一上全冊，重點第 7～9 課＋自學選文（已上線：第 7 課 兒時記趣、第 8 課 朋友相交；第 9、10 課與自學選文陸續加入）",
      units: [["L7", "第 7 課 兒時記趣"], ["L8", "第 8 課 朋友相交"], ["L4", "第 4 課 論語選"], ["L5", "第 5 課 背影"], ["L6", "第 6 課 心囚"], ["Y2", "語文常識（二）閱讀導航"], ["MK", "段考模擬考"]], mock: "MK" },
    { id: "sci", name: "自然", icon: "自", path: "yifan-science/", ls: "yf_sci_v2", key: "yifan-science-L5u8vJ6NqlqBwfEfrXSLd-41", min: 60, ready: 1, weak: 1,
      scope: "第 5 章 生物體的協調作用（5-1～5-4）、第 6 章 生物體的恆定性（6-1～6-3）",
      units: [["5-1", "5-1 刺激與反應"], ["5-2", "5-2 神經系統"], ["5-3", "5-3 內分泌系統"], ["5-4", "5-4 行為與感應"], ["6-1", "6-1 呼吸與氣體的恆定"], ["6-2", "6-2 排泄與水分的恆定"], ["6-3", "6-3 體溫的恆定與血糖的恆定"], ["F", "期末考模擬"]], mock: "F",
      skipU: ["L", "3-4", "4-1", "4-2", "4-3", "4-4", "M"],
      skip: /^(sci-3-4-|sci-4-|E\d|cap-(058|061|065|067|069|070|097|098|101|104|105|107|108|594|046|047|112|113|114|115|116|117|119|120|121|122|124|126|127|129|131|132|133|134|135|136|137|138|139|544|545|565|576|596|597|140|141|142|143|144|145|146|148|149|150|153|154|155|158|159|160|162|163|172|595|152|156|157|164|165|166|168|169|525|167|170|171|173)$)/ },
    { id: "geo", name: "地理", icon: "地", path: "yifan-geography/", ls: "yf_geo_v2", key: "yifan-geography-Qhnl9NI7l5JoOmnNVUWq", min: 60, ready: 1, weak: 1,
      scope: "第 5 課 臺灣的氣候、第 6 課 臺灣的水文（講義 p.55～81）＋全冊複習（約 30%）",
      units: [["5", "第 5 課 臺灣的氣候"], ["6", "第 6 課 臺灣的水文"], ["R", "全冊複習：第 1～2 課"], ["3", "全冊複習：第 3 課 地形"], ["4", "全冊複習：第 4 課 海域"], ["X", "期末華盛頓模擬卷"], ["F", "期末考模擬"]], mock: "X" },
    { id: "math", name: "數學", icon: "數", min: 35 },
    { id: "his", name: "歷史", icon: "史", min: 15 },
    { id: "civ", name: "公民", icon: "公", min: 10 },
    { id: "eng", name: "英文", icon: "英", min: 15 }
  ];
  const dkey = d => { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  async function call(fn, body, keepalive) {
    const r = await fetch(API + fn, { method: "POST", keepalive: !!keepalive, headers: { apikey: APIKEY, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error("http " + r.status);
    return r.json();
  }
  async function getCloud(key) { const r = await call("get_progress", { p_k: key }); return r && r.data ? r : null; }

  /* ---------- 全站記錄（每天每科分鐘） ---------- */
  let H = null, hubRev = 0, hubDirty = false, hubBusy = false;
  function loadHub() {
    try { const o = JSON.parse(localStorage.getItem(HUB_LS)); if (o && o.days) { H = o.h; hubRev = o.rev || 0; hubDirty = !!o.dirty; } } catch (e) {}
    if (!H || !H.days) H = { v: 1, days: {} };
  }
  function saveHub() { try { localStorage.setItem(HUB_LS, JSON.stringify({ h: H, rev: hubRev, dirty: hubDirty, days: 1 })); } catch (e) {} }
  function mergeHub(a, b) {
    const m = { v: 1, days: {} };
    [a, b].forEach(x => { if (!x || !x.days) return; for (const d in x.days) { m.days[d] = m.days[d] || {}; for (const s in x.days[d]) m.days[d][s] = Math.max(m.days[d][s] || 0, x.days[d][s] || 0); } });
    return m;
  }
  async function syncHub() {
    if (hubBusy) return; hubBusy = true;
    try {
      const cr = await call("get_rev", { p_k: HUB_KEY });
      if (cr > hubRev) { const r = await call("get_progress", { p_k: HUB_KEY }); if (r && r.data) { H = mergeHub(H, r.data); hubRev = r.rev; if (JSON.stringify(H) !== JSON.stringify(r.data)) hubDirty = true; saveHub(); } }
      for (let i = 0; hubDirty && i < 4; i++) {
        const r = await call("put_progress", { p_k: HUB_KEY, p_data: H, p_base: hubRev });
        if (r && r.ok) { hubRev = r.rev; hubDirty = false; }
        else { if (r && r.data) H = mergeHub(H, r.data); hubRev = (r && r.rev) || 0; }
        saveHub();
      }
    } catch (e) {}
    hubBusy = false;
  }
  function addSeconds(sub, s) {
    const d = dkey(); H.days[d] = H.days[d] || {}; H.days[d][sub] = (H.days[d][sub] || 0) + s; hubDirty = true; saveHub();
  }
  const minutes = (d, sub) => Math.floor(((H.days[d] || {})[sub] || 0) / 60);
  const todayTotal = () => Math.floor(Object.values(H.days[dkey()] || {}).reduce((a, b) => a + b, 0) / 60);

  /* ---------- 科目頁：導覽列＋計時 ---------- */
  function mountBar(subId) {
    const me = SUBJECTS.find(s => s.id === subId);
    const css = document.createElement("style");
    css.textContent = `.yfbar{display:flex;align-items:center;gap:8px;padding:8px 12px;padding-top:calc(8px + env(safe-area-inset-top,0px));background:var(--sheet,#fff);border-bottom:1px solid var(--rule,#d9dee5);font-family:var(--sans,system-ui,sans-serif);font-size:15px;position:sticky;top:0;z-index:30}
.yfbar a.yfhome{display:inline-flex;align-items:center;gap:4px;text-decoration:none;color:var(--ink,#1b1f24);font-weight:700;border:1px solid var(--rule,#d9dee5);border-radius:999px;padding:5px 12px;white-space:nowrap}
.yfbar .yfsub{position:relative}.yfbar .yfsub>button{font:inherit;font-weight:700;border:1px solid var(--rule,#d9dee5);background:var(--paper,#f6f8fb);color:var(--ink,#1b1f24);border-radius:999px;padding:5px 12px;cursor:pointer;white-space:nowrap}
.yfmenu{position:absolute;left:0;top:calc(100% + 6px);background:var(--sheet,#fff);border:1px solid var(--rule,#d9dee5);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.15);min-width:200px;padding:6px;display:none}
.yfmenu.on{display:block}.yfmenu a,.yfmenu span{display:flex;justify-content:space-between;gap:10px;padding:9px 10px;border-radius:8px;text-decoration:none;color:var(--ink,#1b1f24)}
.yfmenu a:hover{background:var(--paper,#f6f8fb)}.yfmenu a[aria-current=true]{font-weight:700;color:var(--red,#b3261e)}.yfmenu span{color:var(--ink2,#5b6470)}.yfmenu small{color:var(--ink2,#5b6470)}
.yfbar .yft{margin-left:auto;color:var(--ink2,#5b6470);font-size:13px;white-space:nowrap}
.yfbar .yfsep{color:var(--ink2,#5b6470)}
html body nav.tabs{grid-template-columns:repeat(6,1fr)}
nav.tabs a.yftab{display:flex;flex-direction:column;align-items:center;gap:1px;padding:8px 2px 9px;font-size:.78rem;color:var(--red,#b3261e);text-decoration:none;font-weight:700;border-right:1px solid var(--rule,#d9dee5)}
nav.tabs a.yftab svg{width:22px;height:22px}
@media (max-width:380px){.yfbar .yft{display:none}}
@media (min-width:900px){html body nav.tabs{grid-template-columns:1fr}nav.tabs a.yftab{border-right:0;border-bottom:1px solid var(--rule,#d9dee5);padding-bottom:12px;margin-bottom:4px}}`;
    document.head.appendChild(css);
    const bar = document.createElement("div"); bar.className = "yfbar"; bar.setAttribute("role", "navigation"); bar.setAttribute("aria-label", "全站導覽");
    bar.innerHTML = `<a class="yfhome" href="${BASE}yifan/" id="yfHome">🏠 總入口</a><span class="yfsep" aria-hidden="true">›</span>
      <div class="yfsub"><button id="yfSubBtn" aria-haspopup="true" aria-expanded="false">${me ? me.name : "科目"} ▾</button>
      <div class="yfmenu" id="yfMenu">${SUBJECTS.map(s => s.ready ? `<a href="${BASE}${s.path}" ${s.id === subId ? 'aria-current="true"' : ""}>${s.name}<small>${s.id === subId ? "目前" : "今天 " + minutes(dkey(), s.id) + " 分"}</small></a>` : `<span>${s.name}<small>等講義上傳</small></span>`).join("")}</div></div>
      <span class="yft" id="yfT">今天全部 ${todayTotal()} / 240 分</span>`;
    document.body.insertBefore(bar, document.body.firstChild);
    // 底部（手機）／左側（電腦）分頁列的第一格也放「總入口」，捲到哪裡都按得到
    const nav = document.querySelector("nav.tabs");
    if (nav && !nav.querySelector(".yftab")) {
      const a = document.createElement("a"); a.className = "yftab"; a.href = BASE + "yifan/"; a.setAttribute("aria-label", "回總入口（所有科目）");
      a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>總入口';
      nav.insertBefore(a, nav.firstChild);
    }
    const btn = bar.querySelector("#yfSubBtn"), menu = bar.querySelector("#yfMenu");
    btn.onclick = e => { e.stopPropagation(); const on = !menu.classList.contains("on"); menu.classList.toggle("on", on); btn.setAttribute("aria-expanded", on); };
    document.addEventListener("click", () => { menu.classList.remove("on"); btn.setAttribute("aria-expanded", false); });
    // 計時：畫面開著、90 秒內有操作才算
    let last = Date.now();
    ["pointerdown", "keydown", "scroll", "touchstart"].forEach(ev => window.addEventListener(ev, () => last = Date.now(), { passive: true }));
    setInterval(() => {
      if (document.visibilityState !== "visible" || Date.now() - last > 90000) return;
      addSeconds(subId, 10);
      const t = document.getElementById("yfT"); if (t) t.textContent = `今天全部 ${todayTotal()} / 240 分`;
    }, 10000);
    setInterval(syncHub, 60000);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && hubDirty) syncHub(); });
  }

  loadHub();
  const me = document.currentScript && document.currentScript.dataset.subject;
  if (me) { if (document.body) mountBar(me); else document.addEventListener("DOMContentLoaded", () => mountBar(me)); }
  setTimeout(syncHub, 1500);

  return { SUBJECTS, EXAM, BASE, dkey, getCloud, hub: () => H, syncHub, minutes, todayTotal, mergeHub };
})();
