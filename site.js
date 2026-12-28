const destinations = {
  "system": "inside inside-heading kit which compatibility assembly box hotspot retrofit features feature-title air air-heading air-seek air-attach air-request air-grant air-reply air-release on-air-note",
  "radio": "numbers numbers-heading parameters radio motorola",
  "guide": "guide start-here start search result-count matches opening install wifi board restore power writing connect first-call help update pending silent screen",
  "downloads": "downloads get join apply wechat douyin reward reward-title group group-title group-code group-status",
  "board": "jp1 layers route check"
};
const sections = new Map();
for (const [page, anchors] of Object.entries(destinations)) {
  for (const anchor of anchors.split(" ")) sections.set(anchor, page);
}

if (document.getElementById("story")) {
  function forwardBookmark() {
    const anchor = location.hash.slice(1);
    const page = sections.get(anchor);
    if (page) location.replace(page + "/" + location.search + location.hash);
  }
  window.addEventListener("hashchange", forwardBookmark);
  forwardBookmark();
}

const mast = document.querySelector(".mast");
const menu = mast.querySelector(".menu-toggle");
menu.hidden = false;
mast.classList.add("ready");
function showMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  mast.classList.toggle("open", open);
}
menu.addEventListener("click", () => showMenu(!mast.classList.contains("open")));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && mast.classList.contains("open")) {
    showMenu(false);
    menu.focus();
  }
});
mast.addEventListener("focusout", event => {
  if (event.relatedTarget && !mast.contains(event.relatedTarget)) showMenu(false);
});

const device = document.querySelector(".device");
if (device) {
  const trigger = device.querySelector(".expand-model");
  trigger.hidden = false;
  trigger.addEventListener("click", () => {
    const expanded = device.classList.toggle("spread");
    trigger.setAttribute("aria-expanded", String(expanded));
    trigger.querySelector("span").textContent = expanded ? "合起板卡" : "展开板卡";
  });
}

const trace = document.querySelector(".trace");
if (trace) {
  const explanations = [
    "手台扫描写频时指定的信道，从基站广播里读出系统识别码，判断能否在这里登记。",
    "基站接受登记后，手台还要告诉它自己想收听哪些话组。这一步叫组附着。有些手台会在登记时一起提交。",
    "按下 PTT 后，手台先向基站请求发话。听到允许提示再开口，开头几个字才不容易丢。",
    "基站在授权里给出信道和时隙。组内的手台转过去接听。中途加入只能听到后半段，这叫迟入。",
    "甲松开 PTT 后，基站会把这次通话保留一小段时间。乙想接话，直接按 PTT 申请就行。",
    "挂机或保持时间结束后，基站腾出业务时隙。手台回到控制信道，等待下一次呼叫。"
  ];
  const exchange = trace.querySelector(".exchange");
  const steps = Array.from(trace.querySelectorAll("li"), item => {
    const button = document.createElement("button");
    button.type = "button";
    const label = item.querySelector("small");
    label.hidden = true;
    const title = item.querySelector("b");
    button.append(title, title.nextSibling);
    button.setAttribute("aria-controls", "on-air-note");
    item.append(button);
    return button;
  });
  function explain(index) {
    const label = steps[index].parentElement.querySelector("small");
    steps.forEach((button, number) => button.setAttribute("aria-pressed", String(index === number)));
    exchange.querySelector("b").textContent = label.textContent;
    exchange.querySelector("p").textContent = explanations[index];
  }
  steps.forEach((button, index) => button.addEventListener("click", () => explain(index)));
  function showLinkedPhase() {
    const index = steps.findIndex(button => location.hash === "#" + button.parentElement.id);
    if (index >= 0) explain(index);
  }
  explain(2);
  window.addEventListener("hashchange", showLinkedPhase);
  showLinkedPhase();
  exchange.hidden = false;
}

const findForm = document.querySelector(".find");
if (findForm) {
  const search = document.getElementById("search");
  const results = document.getElementById("matches");
  const resultCount = document.getElementById("result-count");
  const contents = document.querySelector(".contents");
  const normalize = value => value.normalize("NFKC").toLowerCase().replace(/[\s·_-]/g, "");
  const entries = Array.from(document.querySelectorAll(".chapters details"), item => ({
    href: "#" + item.id,
    title: item.querySelector("summary").textContent,
    keywords: item.dataset.keys || "",
    description: item.textContent
  }));
  const topics = [
    ["jp1", "双工板 3D · 定位 JP1", "找短接点 短节点 焊盘 BH3BBU 蓝板 YH20210226V2.2.2"],
    ["layers", "双工板 3D · 板卡装配", "双工热点 上下层 树莓派 展开板卡 射频板"],
    ["check", "双工板 · 设备兼容性", "型号 板型 兼容 设备支持 单工 选购 改装"],
    ["parameters", "手台写频 · 参数对照", "个人号 组号 站号 网络号 信道号 识别码 LCN 写频参数对照"],
    ["radio", "海能达 CPS 写频", "海能达写频 Hytera CPS-P3 巨网 Huge 网络标识 区域码长度 组附着 80020900 本地站点标识 扫描 频率基准 话音抢占"],
    ["motorola", "摩托罗拉 RM 写频", "摩托写频 摩托罗拉写频 Moto Motorola RM Capacity Max Open Radio 信道计划 位置区域 通话组订阅"],
    ["topology", "站点互联", "网络拓扑图 站点拓扑图 核心网 路由 通话流程"],
    ["radio-group", "站点互联 · 跨站组呼", "站点拓扑 跨站通话 同组 退出话组 退组 上行 下行"],
    ["radio-desk", "站点互联 · 网页调度", "网页呼叫 调度席 群呼"],
    ["radio-roam", "站点互联 · 邻站漫游", "临站漫游 邻站广播 移动台 覆盖 重新选站 搜站"],
    ["radio-reply", "跨站组呼 · 乙回话", "回话 回复 回呼 发话方向"],
    ["inside", "系统架构", "项目架构 分层图 Host DMRTC MCU 网关 站控 站点代理 树莓派 双工射频板"],
    ["air", "空中接口", "DMR 空口 时隙 TDMA TSCC 登记入组 控制信道 业务信道 松键 挂机 迟入"],
    ["kit", "适配设备", "设备支持 板型 兼容性 选购 兼容设备 展开板卡"],
    ["box", "MMDVM 双工热点", "数字热点盒子 双工板"],
    ["retrofit", "摩托罗拉 SLR5300 改装", "5300 中继器 中继台"],
    ["features", "功能清单", "调度 短信 GPS 全双工 轨迹 鉴权 定位"],
    ["downloads", "下载中心", "离线指南 TJC 屏幕固件下载 主题 HTML 联网镜像 下载"],
    ["join", "联系 BH3HOV", "联系 试用 申请镜像 微信 群号 群码 中继台 改装 申请试用"],
    ["air-seek", "空口 · 选站", "读取基站广播 基站 → 手台　站点广播 · C_BCAST"],
    ["air-attach", "空口 · 登记", "加入话组 手台 ⇄ 基站　登记应答 · C_ACKD"],
    ["air-request", "空口 · 按下 PTT", "申请发话 手台 → 基站　组呼请求 · C_RAND"],
    ["air-grant", "空口 · 授权", "转到业务信道 基站 → 组内手台　组呼授权 · TV_GRANT"],
    ["air-reply", "空口 · 松开 PTT", "等待对方接话 甲松键 → 乙申请　话段结束"],
    ["air-release", "空口 · 挂机", "释放通话资源 基站 → 手台　清场 · P_CLEAR"]
  ];
  for (const [id, title, keywords] of topics) {
    const page = sections.get(id);
    entries.push({id, page, href: "../" + (page ? page + "/" : "") + "#" + id, title, keywords, description: ""});
  }
  async function indexPage(page) {
    const response = await fetch("../" + page + "/");
    if (!response.ok) throw new Error(page);
    const template = document.createElement("template");
    template.innerHTML = await response.text();
    for (const entry of entries) {
      if (entry.page !== page) continue;
      const item = template.content.getElementById(entry.id);
      if (item) entry.description = item.textContent + " " + (item.dataset.keys || "");
    }
  }
  let loading = false;
  let indexed = false;
  async function prepareSearch() {
    if (loading || indexed || location.protocol === "file:") return;
    loading = true;
    const pages = await Promise.allSettled(["radio", "system", "downloads"].map(indexPage));
    indexed = pages.every(page => page.status === "fulfilled");
    loading = false;
    if (search.value) suggest();
  }
  function suggest() {
    const phrase = normalize(search.value);
    const matches = [];
    results.replaceChildren();
    results.hidden = !phrase;
    contents.hidden = !!phrase;
    resultCount.textContent = "";
    if (!phrase) return;
    for (const section of entries) {
      const rank = [section.title, section.keywords, section.description].findIndex(value => normalize(value).includes(phrase));
      if (rank !== -1) matches.push({...section, rank});
    }
    for (const match of matches.sort((first, second) => first.rank - second.rank)) {
      const link = document.createElement("a");
      link.href = match.href;
      link.textContent = match.title;
      results.append(link);
    }
    resultCount.textContent = loading ? "正在搜索…" : "找到 " + matches.length + " 个条目";
    if (!matches.length) {
      const hint = document.createElement("p");
      if (loading) hint.textContent = "正在搜索写频和系统资料…";
      else if (!indexed) hint.textContent = "暂时只能搜索本页和目录，请检查网络后重试。";
      else hint.textContent = "没找到。可以搜「配网」「JP1」或「写频」。";
      results.append(hint);
    }
  }
  findForm.hidden = false;
  search.addEventListener("focus", prepareSearch);
  search.addEventListener("input", suggest);
  search.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      search.value = "";
      suggest();
    }
  });
  findForm.addEventListener("submit", event => {
    event.preventDefault();
    const first = results.querySelector("a");
    if (first) first.click();
  });
  if (search.value) prepareSearch();
  suggest();
  results.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link || !link.hash || link.pathname !== location.pathname) return;
    search.value = "";
    search.blur();
    requestAnimationFrame(suggest);
  });
}

function showDetail() {
  const item = document.getElementById(location.hash.slice(1));
  if (!(item instanceof HTMLDetailsElement)) return;
  item.open = true;
  requestAnimationFrame(() => {
    if (item.open && location.hash === "#" + item.id) item.scrollIntoView({block: "start"});
  });
}

window.addEventListener("hashchange", showDetail);
window.addEventListener("pageshow", event => {
  if (!event.persisted) showDetail();
});
document.addEventListener("click", event => {
  const link = event.target.closest("a[href^='#']");
  if (link && link.hash === location.hash) showDetail();
});
showDetail();

if (document.getElementById("group")) {
  const qr = document.getElementById("wechat");
  document.querySelectorAll('.contact a[href="#wechat"]').forEach(link => {
    link.addEventListener("click", event => {
      if (typeof qr?.showModal !== "function" || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      qr.showModal();
    });
  });
  const group = document.getElementById("group");
  const code = document.getElementById("group-code");
  const statusLine = document.getElementById("group-status");
  let rotationTimer;
  function unavailable() {
    code.hidden = true;
    code.removeAttribute("src");
    statusLine.textContent = "暂时取不到群码，请联系 BH3HOV 邀请入群。";
  }
  async function showGroup() {
    clearTimeout(rotationTimer);
    code.hidden = true;
    statusLine.textContent = "正在获取微信群二维码…";
    if (!group.open) group.showModal();
    if (location.protocol === "file:") return unavailable();
    try {
      const response = await fetch("../group.json", {cache: "no-store"});
      if (!response.ok) throw Error();
      const {expires, png} = await response.json();
      const until = Date.parse(expires + "T00:00:00+08:00");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(expires) || !(until > Date.now())) return unavailable();
      code.src = "data:image/png;base64," + png;
      await code.decode();
      if (!group.open) return;
      if (until <= Date.now()) return unavailable();
      code.hidden = false;
      statusLine.textContent = "微信扫码入群 · " + Number(expires.slice(5,7)) + " 月 " + Number(expires.slice(8)) + " 日换码";
      rotationTimer = setTimeout(unavailable, Math.min(until - Date.now(), 2147483647));
    } catch {
      unavailable();
    }
  }
  for (const modal of document.querySelectorAll("dialog")) {
    modal.addEventListener("click", event => { if (event.target === modal) modal.close(); });
    modal.addEventListener("close", () => {
      if (modal === group) clearTimeout(rotationTimer);
      if (location.hash === "#" + modal.id) history.replaceState(null, "", "#join");
    });
  }
  group?.querySelector("a").addEventListener("click", () => group.close());
  function openDialog() {
    const item = document.getElementById(location.hash.slice(1));
    for (const modal of document.querySelectorAll("dialog[open]")) {
      if (item !== modal) modal.close();
    }
    if (item && item.tagName === "DIALOG" && !item.showModal) {
      if (item === group) unavailable();
      item.classList.add("inline");
      item.querySelector("form").onsubmit = event => {
        event.preventDefault();
        location.hash = "join";
      };
      item.scrollIntoView({block: "center"});
      return;
    }
    if (group && item === group) return showGroup();
    if (item && item.tagName === "DIALOG") {
      if (!item.open) item.showModal();
    }
  }
  window.addEventListener("hashchange", openDialog);
  openDialog();
}
