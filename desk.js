"use strict";
const $ = (id) => document.getElementById(id);
const all = (selector) => [...document.querySelectorAll(selector)];
let en = !navigator.language.toLowerCase().startsWith("zh");
const tr = (zh, english) => (en ? english : zh);
const languages = { en: "English", es: "Español", fr: "Français", pt: "Português", ar: "العربية" };
const stageLabels = () =>
  en
    ? ["New", "Talking", "Quoted", "Sample sent", "Won", "Paused"]
    : ["新询盘", "沟通中", "已报价", "已寄样", "已成交", "已搁置"];
const stageName = (c) => stageLabels()[stages.indexOf(c.stage)];
const uid = () =>
  crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
const key = "haiqiao.opensource.offline.v1";
const empty = () => ({ version: 1, leads: [], posts: [] });
const hostedDemo = location.protocol.startsWith("http") && !["127.0.0.1", "localhost", "[::1]"].includes(location.hostname);
let raw = null,
  local = empty(),
  sample = null,
  unavailable = false;
let editId, recipient, toastTimer, lastMove;

if (hostedDemo) {
  // Online visitors always work on a disposable copy. Never read an offline customer list.
  sample = examples();
  $("demo-strip").hidden = false;
  $("demo").hidden = true;
  document.querySelector("footer").hidden = true;
} else try {
  raw = localStorage.getItem(key);
  if (raw !== null) local = validate(JSON.parse(raw));
} catch {
  unavailable = true;
}

function db() {
  return sample || local;
}

function save(next) {
  let clean;
  try {
    clean = validate(next);
  } catch {
    alert(tr("字段不完整或格式不正确。", "Check the fields and date format."));
    return false;
  }
  if (hostedDemo || sample) sample = clean;
  else {
    if (!unavailable) {
      try {
        if (localStorage.getItem(key) !== raw) {
          alert(
            tr(
              "其他标签页已修改数据。请刷新后再编辑。",
              "Changes in another tab. Reload before editing.",
            ),
          );
          return false;
        }
        const updated = JSON.stringify(clean);
        localStorage.setItem(key, updated);
        raw = updated;
      } catch {
        alert(
          tr(
            "保存失败，请先备份并检查浏览器存储。",
            "Save failed. Back up your data and check browser storage.",
          ),
        );
        return false;
      }
    }
    local = clean;
  }
  lastMove = null;
  render();
  return true;
}

function examples() {
  const lead = (name, item, market, stage, offset, permission, task) => ({
    id: uid(),
    name,
    item,
    market,
    stage,
    due: day(offset),
    permission,
    task,
    origin: "Email",
    note: "",
  });
  return {
    version: 1,
    leads: [
      lead(
        "Demo A",
        "Canvas bags",
        "ES",
        "quoted",
        -1,
        "allowed",
        tr("核对 250 个帆布袋的试单报价", "Check the trial quote for 250 bags"),
      ),
      lead("Demo B", "Tea cups", "FR", "new", 0, "unknown", tr("确认杯子容量", "Confirm capacity")),
      lead(
        "Demo C",
        "Gift boxes",
        "PT",
        "sample",
        2,
        "allowed",
        tr("核实样品颜色", "Check sample color"),
      ),
      lead("Demo D", "Notebooks", "US", "paused", 0, "blocked", ""),
    ],
    posts: [
      {
        id: uid(),
        product: "Canvas bags",
        content: "Which handle length works best for your tote?",
        channel: "Instagram",
        at: day(1) + "T10:00",
        done: false,
      },
    ],
  };
}

function node(tag, text, cls) {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function action(text, fn, cls) {
  const b = node("button", text, cls);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}
function options(id, keys, labels = keys) {
  const el = $(id),
    old = el.value;
  el.replaceChildren(...keys.map((key, i) => new Option(labels[i], key)));
  if (keys.includes(old)) el.value = old;
}
function toast(text) {
  const bubble = $("toast");
  (document.querySelector("dialog[open]") || document.body).append(bubble);
  bubble.textContent = text;
  bubble.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (bubble.hidden = true), 2500);
}

function language() {
  document.documentElement.lang = en ? "en" : "zh-CN";
  for (const el of all("[data-en]")) {
    el.dataset.zh ??= el.textContent;
    el.textContent = tr(el.dataset.zh, el.dataset.en);
  }
  $("language").textContent = tr("English", "中文");
  $("search").placeholder = tr("搜索客户、产品或备注", "Search contacts");
  options("stage", stages, stageLabels());
  options(
    "permission",
    permissions,
    en ? ["Unknown", "Opted in", "Do not contact"] : ["未确认", "已同意", "勿联系"],
  );
  options(
    "scene",
    ["inquiry", "details", "quote", "sample", "close", "intro"],
    en
      ? ["New inquiry", "Details", "Quote", "Sample", "Wrap up", "Introduction"]
      : ["首次接询盘", "确认规格", "报价后跟进", "样品反馈", "礼貌收尾", "确认采购意向"],
  );
  options(
    "scope",
    Object.keys(scopes),
    en
      ? ["Compare suppliers", "Samples", "Inspection", "Consolidated shipping"]
      : ["找厂与比价", "定制打样", "验货协调", "集货与物流"],
  );
  for (const id of ["postLang", "replyLang"])
    options(id, Object.keys(languages), Object.values(languages));
  for (const id of ["origin", "channel"]) options(id, channels);
  render();
  classify();
}

function go(tab) {
  for (const s of all("main > section")) s.hidden = s.id !== tab;
  for (const b of all("nav button")) {
    b.classList.toggle("active", b.dataset.tab === tab);
    if (b.dataset.tab === tab) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  }
  render();
  window.scrollTo(0, 0);
}
function render() {
  const { leads, posts } = db();
  const welcome = !sample && !leads.length && !posts.length;
  $("welcome").hidden = !welcome;
  document.querySelector(".stats").hidden = welcome;
  $("contactPanel").hidden = welcome;
  $("report").hidden = welcome;
  $("followCalendar").hidden = welcome;
  $("followCalendar").disabled = !leads.some((c) => active(c) && c.due);
  $("followCalendar").title = tr(
    "导出所有进行中客户的跟进日期与每日人数，逾期归入今天。仅含数量，不含客户详情。",
    "Export daily counts for all dated open leads. Overdue tasks count toward today. No contact details.",
  );
  $("changeNotice").hidden = !lastMove;
  $("changeLabel").textContent = lastMove
    ? lastMove.name + tr(" 的跟进已移至 ", " · Follow-up moved to ") + lastMove.date
    : "";
  $("banner").hidden = !sample && !unavailable;
  $("banner").textContent = sample
    ? tr(
        "示例模式 · 试试查看到期客户，把一项跟进移到明天。所有记录均为虚构，退出后更改会丢弃。",
        "Demo · Filter by due date and move a task to tomorrow. These fictional records reset on exit.",
      )
    : tr(
        "浏览器存储不可用或数据异常。当前仅临时保存，请及时导出。",
        "Storage unavailable or unreadable. Changes are temporary. Export a backup.",
      );
  if (hostedDemo)
    $("banner").textContent = tr(
      "试一试 · 选择「今日及逾期跟进」，把一项跟进移到明天，再撤销。",
      "Try it · Filter by due date, move one follow-up to tomorrow, then undo.",
    );
  $("demo").textContent = sample ? tr("退出示例", "Exit demo") : tr("体验示例", "Try demo");
  $("restore").disabled = Boolean(sample);
  $("date").textContent = new Date().toLocaleDateString(en ? "en-GB" : "zh-CN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  $("totalCount").textContent = leads.length;
  $("activeCount").textContent = leads.filter(active).length;
  $("dueCount").textContent = leads.filter((c) => due(c)).length;
  $("postCount").textContent = posts.filter((p) => !p.done).length;
  renderLeads();
  renderPosts();
}
function renderLeads() {
  const filter = $("filter").value,
    query = $("search").value.toLowerCase().trim();
  for (const button of all("[data-filter]")) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  }
  const today = day();
  const list = db()
    .leads.filter((c) => {
      const pass =
        filter === "all" ||
        (filter === "due" && due(c)) ||
        (filter === "active" && active(c)) ||
        (filter === "blocked" && c.permission === "blocked");
      return (
        pass &&
        [c.name, c.note, c.market, c.item, c.task, c.origin].join(" ").toLowerCase().includes(query)
      );
    })
    .sort((a, b) => Number(active(b)) - Number(active(a)) || (a.due || "z").localeCompare(b.due || "z"));
  const root = $("leads");
  root.replaceChildren();
  if (!list.length) {
    const box = node("div", undefined, "empty");
    if (!db().leads.length) {
      box.append(
        node("h3", tr("从第一条询盘开始", "Start with your first inquiry")),
        node(
          "p",
          tr(
            "粘贴一段客户需求，判断采购意向，再安排下一次跟进。",
            "Paste a request, check for buying signals and plan your next follow-up.",
          ),
        ),
        action(tr("分析询盘", "Review an inquiry"), () => go("intent")),
      );
    } else
      box.append(
        node("p", tr("没有符合条件的客户。", "No matching contacts.")),
        action(tr("查看全部", "Show all"), () => resetFilter()),
      );
    root.append(box);
  }
  for (const c of list) {
    const row = node("div", undefined, "row"),
      info = node("div"),
      next = node("div", undefined, "next");
    const blocked = c.permission === "blocked";
    const title = node("div", undefined, "actions");
    title.append(
      node("h3", c.name),
      node(
        "span",
        blocked ? tr("勿联系", "Do not contact") : stageName(c),
        blocked ? "tag stop" : "tag",
      ),
    );
    info.append(title, node("p", [c.market, c.item, c.origin].filter(Boolean).join(" · ")));
    if (active(c)) {
      let label = c.due || tr("未排期", "Unscheduled");
      if (due(c, today))
        label = (c.due === today ? tr("今天", "Today") : tr("逾期", "Overdue")) + " · " + c.due;
      next.append(
        node("b", label, due(c, today) ? (c.due === today ? "dueToday" : "late") : ""),
        node("p", c.task),
      );
    } else next.append(node("p", tr("已暂停跟进", "Follow-up paused")));
    const actions = node("div", undefined, "actions");
    if (due(c, today))
      actions.append(action(tr("移到明天", "Move to tomorrow"), () => moveToTomorrow(c), "defer"));
    if (!blocked) actions.append(action(tr("回复草稿", "Draft reply"), () => openReply(c)));
    actions.append(action(tr("编辑", "Edit"), () => openLead(c)));
    row.append(info, next, actions);
    root.append(row);
  }
}
function moveToTomorrow(c) {
  const before = db();
  const leads = deferFollowUp(before.leads, c.id);
  if (leads === before.leads) return render();
  if (!save({ ...before, leads })) return;
  lastMove = { before, name: c.name, date: leads.find((x) => x.id === c.id).due };
  render();
  $("undoMove").focus();
}
$("undoMove").onclick = () => {
  if (lastMove && save(lastMove.before)) toast(tr("已撤销改期", "Original date restored"));
};
function resetFilter(filter = "all") {
  $("search").value = "";
  $("filter").value = filter;
  renderLeads();
}

const fields = ["name", "item", "market", "origin", "stage", "permission", "due", "task", "note"];
function openLead(c = {}) {
  editId = c.id;
  $("editTitle").textContent = editId ? tr("编辑客户", "Edit contact") : tr("新增客户", "New contact");
  $("remove").hidden = !editId;
  const defaults = { origin: "Other", stage: "new", permission: "unknown", due: day() };
  for (const k of fields) $(k).value = c[k] ?? defaults[k] ?? "";
  $("edit").showModal();
  $("name").focus();
}
$("contact").onsubmit = (e) => {
  e.preventDefault();
  const c = { id: editId || uid() };
  for (const k of fields) c[k] = $(k).value.trim();
  const leads = editId ? db().leads.map((row) => (row.id === editId ? c : row)) : [c, ...db().leads];
  if (save({ ...db(), leads })) {
    $("edit").close();
    resetFilter();
    go("today");
  }
};
$("remove").onclick = () => {
  if (
    editId &&
    confirm(tr("删除这条客户记录？", "Delete this contact?")) &&
    save({ ...db(), leads: db().leads.filter((c) => c.id !== editId) })
  )
    $("edit").close();
};
function openReply(c) {
  if (c.permission === "blocked") return;
  recipient = c;
  $("scene").value = ["inquiry", "details", "quote", "sample", "close", "close"][
    stages.indexOf(c.stage)
  ];
  refreshReply();
  $("reply").showModal();
}
function refreshReply() {
  $("draft").value = replyText(recipient, $("replyLang").value, $("scene").value);
}
$("replyLang").onchange = $("scene").onchange = refreshReply;

function classify() {
  const rawText = $("sourceText").value.trim();
  const r = analyzeIntent(rawText);
  const titles = en
    ? {
        agent: "Sourcing help",
        goods: "Product request",
        discussion: "Discussion or promotion",
        related: "Needs context",
      }
    : {
        agent: "采购服务需求",
        goods: "商品采购需求",
        discussion: "交流或推广",
        related: "需要更多上下文",
      };
  $("kind").textContent = !rawText
    ? tr("等待输入", "Waiting for text")
    : r.avoid
      ? tr("限制联系，请勿推销", "Contact restricted")
      : titles[r.kind];
  $("terms").textContent = !rawText
    ? ""
    : en
      ? [
          r.request && "Request",
          r.goods && "Goods",
          r.serviceHit && "Sourcing",
          r.avoid && "Contact restriction",
          r.selling && "Seller",
          r.soft && "Discussion",
        ]
          .filter(Boolean)
          .join(" · ")
      : r.terms.join(" · ");
  $("advice").textContent = !rawText
    ? tr(
        "支持部分中、英、俄、西语表达。",
        "Rules cover selected Chinese, English, Russian and Spanish phrases.",
      )
    : tr(
        r.ask,
        r.kind === "discussion"
          ? "Keep for research. Avoid unsolicited contact."
          : r.question
            ? "Verify the request and permission to respond."
            : "Review the context before taking action.",
      );
  $("question").textContent = r.question;
  $("question").hidden = !r.question;
  $("leadFromText").disabled = !rawText || r.kind === "discussion";
}
$("sourceText").oninput = classify;
$("example").onclick = () => {
  $("sourceText").value = "We need a supplier for 250 canvas bags. Can you offer a sample?";
  classify();
};
$("clearText").onclick = () => {
  $("sourceText").value = "";
  classify();
};
$("leadFromText").onclick = () => {
  const note = $("sourceText").value.trim();
  if (note && analyzeIntent(note).kind !== "discussion") openLead({ note });
};

function updateBrief() {
  const inputs = Object.fromEntries(
    ["scope", "product", "qty", "dest", "timeline", "spec"].map((k) => [k, $(k).value.trim()]),
  );
  const result = draftBrief(inputs);
  $("buyer").value = result.english;
  $("factory").value = result.factory;
}
for (const el of all("#brief input, #brief select")) el.oninput = updateBrief;

$("generate").onclick = () => {
  if (!$("postProduct").reportValidity()) return;
  if ($("content").value && !confirm(tr("用新文案替换当前草稿？", "Replace this draft?"))) return;
  $("content").value = fill(phrases[$("postLang").value].post, {
    product: $("postProduct").value.trim(),
    feature: $("feature").value.trim(),
  }).replace(/\n{3,}/g, "\n\n");
};
$("planner").onsubmit = (e) => {
  e.preventDefault();
  const p = {
    id: uid(),
    product: $("postProduct").value.trim(),
    content: $("content").value.trim(),
    at: $("at").value,
    channel: $("channel").value,
    done: false,
  };
  if (save({ ...db(), posts: [...db().posts, p] })) $("planner").reset();
};
function renderPosts() {
  const root = $("queue");
  root.replaceChildren();
  if (!db().posts.length)
    root.append(node("p", tr("暂无计划，填写文案后即可安排时间。", "No posts scheduled yet."), "empty"));
  for (const p of [...db().posts].sort(
    (a, b) => Number(a.done) - Number(b.done) || a.at.localeCompare(b.at),
  )) {
    const row = node("div", undefined, "row"),
      actions = node("div", undefined, "actions");
    row.append(
      node("h3", p.product + " · " + p.channel),
      node("span", p.done ? tr("已发布", "Published") : p.at.replace("T", " "), "tag"),
      node("p", p.content),
    );
    actions.append(
      action(tr("复制", "Copy"), () => copyText(p.content)),
      action(p.done ? tr("恢复待发", "Reopen") : tr("标记已发布", "Mark published"), () =>
        save({ ...db(), posts: db().posts.map((x) => (x.id === p.id ? { ...x, done: !p.done } : x)) }),
      ),
      action(
        tr("删除", "Delete"),
        () => {
          if (confirm(tr("删除这条排期？", "Remove this post?")))
            save({ ...db(), posts: db().posts.filter((x) => x.id !== p.id) });
        },
        "danger",
      ),
    );
    row.append(actions);
    root.append(row);
  }
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const el = document.createElement("textarea");
    el.value = text;
    (document.querySelector("dialog[open]") || document.body).append(el);
    el.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } finally {
      el.remove();
    }
    if (!copied) return toast(tr("请手动选择文字复制。", "Select and copy the text manually."));
  }
  toast(tr("已复制", "Copied"));
}
function download(label, ext, text, type) {
  const link = document.createElement("a");
  link.download = "haiqiao-" + (sample ? "demo-" : "") + label + "-" + day() + "." + ext;
  link.href = URL.createObjectURL(new Blob([text], { type: type + ";charset=utf-8" }));
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
$("report").onclick = () => {
  const { leads, posts } = db();
  const pending = leads.filter((c) => due(c));
  const planned = posts.filter((p) => !p.done && p.at.slice(0, 10) === day());
  download(
    "today",
    "txt",
    [
      "HaiQiao · " + day(),
      tr("进行中客户 ", "Open leads ") + leads.filter(active).length,
      "",
      tr("今日及逾期跟进 ", "Due ") + pending.length,
      ...pending.map((c) => [c.due, c.name, c.item, c.task].join(" · ")),
      "",
      tr("今日待发 ", "Posts today ") + planned.length,
      ...planned.map((p) => [p.at.slice(11), p.channel, p.product].join(" · ")),
    ].join("\n"),
    "text/plain",
  );
};
$("ical").onclick = () => {
  if (!db().posts.some((p) => !p.done)) return toast(tr("暂无待发内容", "No scheduled posts"));
  download("schedule", "ics", calendar(db().posts), "text/calendar");
};
$("followCalendar").onclick = () => {
  const result = followUpCalendar(db().leads, tr("zh", "en"));
  if (!result) return toast(tr("暂无跟进日期", "No follow-ups scheduled"));
  download("follow-ups", "ics", result, "text/calendar");
  toast(tr("导出每日人数，逾期归入今天。请手动导入日历。", "Daily counts exported. Overdue tasks count toward today. Import the file into your calendar."));
};
$("csv").onclick = () => download("contacts", "csv", csvText(db().leads), "text/csv");
$("backup").onclick = () =>
  download("backup", "json", JSON.stringify(db(), null, 2), "application/json");
$("restore").onclick = () => {
  if (!sample) $("file").click();
};
$("file").onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file || sample) return;
  const target = local;
  try {
    const incoming = validate(JSON.parse(await file.text()));
    if (sample || target !== local) throw Error();
    const count = incoming.leads.length + " / " + incoming.posts.length;
    const msg =
      tr("客户 / 排期数量为 ", "Contacts / posts in backup ") +
      count +
      tr(
        "。将替换当前工作区，请先备份。确认恢复？",
        ". Replace this workspace? Back up your data first.",
      );
    if (confirm(msg) && save(incoming)) {
      resetFilter();
      go("today");
    }
  } catch {
    alert(tr("无法导入，请检查本版本的 JSON 备份。", "Could not load this edition's JSON backup."));
  }
};
$("demo").onclick = $("startDemo").onclick = () => {
  if (hostedDemo) return;
  const hasDraft =
    all("#brief input, #planner input, #planner textarea, #sourceText").some((el) => el.value) ||
    $("scope").selectedIndex !== 0 ||
    $("buyer").value !== draftBrief({}).english ||
    $("factory").value !== draftBrief({}).factory;
  if (
    (sample || hasDraft) &&
    !confirm(
      sample
        ? tr(
            "退出并丢弃演示更改和未保存的草稿？",
            "Leave demo and discard demo changes and unsaved drafts?",
          )
        : tr(
            "进入虚构示例？将清空未保存的输入，已保存的客户和排期不受影响。",
            "Try fictional data? Unsaved inputs will clear. Saved records stay separate.",
          ),
    )
  )
    return;
  lastMove = null;
  sample = sample ? null : examples();
  $("planner").reset();
  for (const id of ["product", "qty", "dest", "timeline", "spec", "sourceText", "draft"])
    $(id).value = "";
  $("scope").selectedIndex = 0;
  updateBrief();
  classify();
  resetFilter();
  go("today");
};
$("language").onclick = () => {
  en = !en;
  language();
};
$("addLead").onclick = $("firstLead").onclick = () => openLead();
$("search").oninput = $("filter").onchange = renderLeads;
for (const b of all("[data-tab]")) b.onclick = () => go(b.dataset.tab);
for (const b of all("[data-filter]")) b.onclick = () => resetFilter(b.dataset.filter);
for (const b of all("[data-close]")) b.onclick = () => b.closest("dialog").close();
for (const b of all("[data-copy]")) b.onclick = () => copyText($(b.dataset.copy).value);
window.addEventListener("focus", () => {
  if (!document.querySelector("dialog[open]")) render();
});
language();
updateBrief();
$("bootWarning").hidden = true;
