"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const {
  analyzeIntent,
  draftBrief,
  phrases,
  replyText,
  due,
  deferFollowUp,
  followUpCalendar,
  day,
  active,
  validate,
  csvText,
  calendar,
} = require("./trade.js");

const lead = {
  id: "sample-1",
  name: "Example",
  origin: "Email",
  market: "",
  item: "mugs",
  note: "",
  due: "2025-02-14",
  permission: "unknown",
  task: "Check sample",
  stage: "new",
};
const post = {
  id: "sample-2",
  product: "Mugs",
  content: "Line 1\nLine 2",
  channel: "Other",
  at: "2025-02-17T12:00",
  done: false,
};
const backup = { version: 1, leads: [lead], posts: [post] };

test("classifies buying requests and procurement services", () => {
  for (const text of [
    "We need a supplier for 250 bags.",
    "我们想找一家工厂定制500个帆布袋。",
    "Нужен поставщик упаковки для 500 коробок.",
    "Busco un proveedor de bolsas de algodón.",
  ])
    assert.equal(analyzeIntent(text).kind, "goods");
  assert.equal(analyzeIntent("Looking for a sourcing agent in China").kind, "agent");
  assert.equal(analyzeIntent("We are a supplier").kind, "discussion");
  assert.equal(analyzeIntent("Hello").kind, "related");
});

test("no-contact language takes priority over purchase words", () => {
  for (const stop of [
    "Please do not message me.",
    "Don't DM",
    "No DMs",
    "请勿私信",
    "не пишите",
    "sin mensajes privados",
  ]) {
    const r = analyzeIntent("I need a supplier. " + stop);
    assert.equal(r.avoid, true);
    assert.equal(r.kind, "discussion");
    assert.equal(r.question, "");
  }
});

test("follow-up rules exclude blocked, paused and completed contacts", () => {
  assert.equal(due(lead, "2025-02-13"), false);
  assert.equal(due(lead, "2025-02-14"), true);
  assert.equal(due(lead, "2025-02-15"), true);
  for (const change of [{ stage: "won" }, { stage: "paused" }, { permission: "blocked" }]) {
    assert.equal(active({ ...lead, ...change }), false);
    assert.equal(due({ ...lead, ...change }, "2025-02-15"), false);
  }
  assert.equal(replyText({ ...lead, permission: "blocked" }, "en", "sample"), "");
  assert.match(day(), /^\d{4}-\d\d-\d\d$/);
});

test("six reply scenes in five languages", () => {
  for (const lang of Object.keys(phrases)) {
    for (const scene of ["inquiry", "details", "quote", "sample", "close", "intro"]) {
      const reply = replyText(lead, lang, scene);
      assert.ok(reply.includes(lead.item));
      assert.doesNotMatch(reply, /\{(product|name)\}/);
    }
  }
});

test("rescheduling uses tomorrow from the current date and leaves other records alone", () => {
  const original = [{ ...lead, due: "2023-12-01" }, { ...lead, id: "other" }];
  for (const [today, tomorrow] of [
    ["2024-02-28", "2024-02-29"],
    ["2024-02-29", "2024-03-01"],
    ["2024-12-31", "2025-01-01"],
  ]) {
    const changed = deferFollowUp(original, lead.id, today);
    assert.deepEqual(changed[0], { ...lead, due: tomorrow });
    assert.equal(changed[1], original[1]);
    assert.equal(original[0].due, "2023-12-01");
  }
  const moved = deferFollowUp([lead], lead.id, lead.due);
  assert.equal(moved[0].due, "2025-02-15");
  assert.equal(due(moved[0], lead.due), false);
});

test("rescheduling ignores missing, future, unscheduled and inactive contacts", () => {
  for (const change of [
    { stage: "won" },
    { stage: "paused" },
    { due: "" },
    { due: "2025-02-15" },
    { permission: "blocked" },
    { id: "different" },
  ]) {
    const original = [{ ...lead, ...change }];
    assert.equal(deferFollowUp(original, lead.id, lead.due), original);
  }
});

test("follow-up calendar aggregates overdue and today's contacts, keeping all contact fields private", () => {
  const records = [
    { ...lead, id: "example-next", due: "2025-02-17" },
    { ...lead, id: "example-overdue", due: "2025-02-01", note: "Private note" },
    lead,
    { ...lead, stage: "paused" },
    { ...lead, stage: "won" },
    { ...lead, permission: "blocked" },
    { ...lead, due: "" },
  ];
  const text = followUpCalendar(records, "en", lead.due);
  assert.equal(text.match(/BEGIN:VEVENT/g).length, 2);
  assert.match(text, /DTSTART;VALUE=DATE:20250214[\s\S]*?2 follow-ups[\s\S]*?20250217[\s\S]*?1 follow-up\r\n/);
  assert.doesNotMatch(text, /20250201|example|sample|mugs|email|private note/i);
  assert.match(followUpCalendar(records, "zh", lead.due), /跟进 2 位客户/);
  assert.equal(followUpCalendar(records.slice(3), "en", lead.due), "");
});

test("four sourcing briefs keep buyer and supplier drafts aligned", () => {
  for (const scope of ["compare", "check", "sample", "ship"]) {
    const draft = draftBrief({ scope, product: "Demo cup", qty: "500" });
    for (const text of [draft.english, draft.factory]) {
      assert.match(text, /Demo cup/);
      assert.match(text, /500/);
      assert.doesNotMatch(text, /undefined/);
    }
  }
});

test("restores only known fields and rejects malformed backups", () => {
  assert.deepEqual(validate(JSON.parse(JSON.stringify(backup))), backup);
  assert.deepEqual(validate({ ...backup, extra: "drop me" }), backup);
  for (const bad of [
    null,
    {},
    { ...backup, version: 3 },
    { ...backup, leads: [lead, lead] },
    { ...backup, leads: [{ ...lead, due: "2025-02-30" }] },
    { ...backup, leads: [{ ...lead, permission: "other" }] },
    { ...backup, posts: [{ ...post, at: "2025-02-14T24:00" }] },
    { ...backup, posts: [{ ...post, done: 1 }] },
  ]) {
    assert.throws(() => validate(bad));
  }
});

test("CSV quotes special fields and protects formula-like text", () => {
  const csv = csvText([{ ...lead, name: "=1+2", note: 'Header, "A"' }]);
  assert.ok(csv.includes("'=1+2"));
  assert.ok(csv.includes('"Header, ""A"""'));
});

test("calendar escapes punctuation, folds UTF-8 and skips published posts", () => {
  const ics = calendar([
    { ...post, content: "A,B;C\n" + "示例".repeat(50) },
    { ...post, id: "skip", done: true },
  ]);
  assert.match(ics, /A\\,B\\;C\\n/);
  assert.doesNotMatch(ics, /skip/);
  assert.ok(ics.split("\r\n").every((line) => Buffer.byteLength(line) <= 75));
  assert.ok(ics.includes("TRIGGER:-PT15M"));
});
