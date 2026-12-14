"use strict";

// Rules for short, manually pasted posts. They never initiate contact.
function analyzeIntent(raw) {
  const t = String(raw || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 4200)
    .toLowerCase()
    .replaceAll("’", "'");
  const avoid =
    /no (?:unsolicited )?(?:messages?|dms?|direct messages?|pitches|solicitations?)|not interested in (?:offers|sales)|no (?:self[- ]?)?(?:promos?|advertising|dm[s]?|sales pitches|promotion)|not (?:looking for|interested in) (?:agents?|suppliers?)|(?:don't|do not|dont) (?:send (?:me |us )?(?:a )?)?(?:dm|pitch|message|contact|private message|direct message)|no (?:agents|sellers|ads)\b|do not (?:dm|contact|promote)|no private messages|no agencies|не пишите|не писать|no me escriban|sin mensajes privados|请勿联系|请勿私信|拒绝推销|不要私信|谢绝广告/.test(
      t,
    );
  const selling =
    /\b(?:i(?:'m| am)|we(?:'re| are)) (?:an? )?(?:(?:professional|experienced|reliable|private|china[- ]based|chinese) ){0,3}(?:sourcing agent|supplier|manufacturer|purchasing agent)\b|\b(?:we (?:are|offer|provide|specialize)|i (?:am a[n]?|offer|provide)|i'm a[n]?) (?:a |the )?(?:chinese |china[- ]based |professional |private |reliable )?(?:sourcing|agent|supplier|manufacturer|factory|procurement)|contact (?:me|us) for|dm (?:me|us) for|our (?:factory|sourcing service)|factory direct|我是.*代理|本厂直销|我们是.{0,16}(?:供应商|厂家|工厂)|somos fabricantes|мы производители/.test(
      t,
    );
  const request =
    /\b(?:look(?:ing)? for|searching for|where (?:can|do|could)|i need|we need|need (?:a|an|help)|seeking|trying to (?:source|find|buy)|recommend(?:ations?)?|how (?:do|can|did) (?:you|i|we)|wanted|iso|lf|rfq|anyone know|want to (?:source|buy|order)|can anyone)\b|ищу|ищем|нуж(?:ен|на|ны)|требуется|busco|buscamos|necesito|necesitamos|想找|要找|寻找|求购|求推荐|想买|求助|谁能|找工厂|需要/.test(
      t,
    );
  const serviceHit =
    /sourcing (?:company|agent|service|partner)|buying agent|procurement (?:agent|partner)|purchasing agent|fulfill?ment (?:agent|service|partner)|china agent|consolidat(?:e|ion)|quality inspection|agent (?:in|from) china|агент по закупкам|посредник|agente de compras|inspección de calidad|代购|采购代理|验货|拼箱|合包/.test(
      t,
    );
  const goods =
    /supplier|manufacturer|factory|wholesale|customiz|custom |bulk | oem| moq|ship to|поставщик|производител|фабрик|оптом|proveedor|fabricante|fábrica|al por mayor|工厂|厂家|供应商|批发|订制|采购|定制/.test(
      t,
    );
  const soft =
    /how did you|what is (?:a|an)|any experience|experiences with|how (?:do|did) you|经验分享/.test(t);
  const kind =
    avoid || selling || soft
      ? "discussion"
      : request && serviceHit
        ? "agent"
        : request && goods
          ? "goods"
          : "related";
  const evidence = [
    request && "有求助或提问措辞",
    serviceHit && "涉及采购服务",
    goods && "涉及供货",
    /\b\d+[,\d]*\s*(?:pcs|pieces|units|sets|kits|boxes|bags|kg)\b|\d+\s*(件|套|个)/.test(t) &&
      "给出了数量",
    avoid && "限制推广或联系",
    selling && "可能是卖家自荐",
    soft && "经验交流",
  ].filter(Boolean);
  let ask = "仅发现相关词。先查看上下文和社区规则，核实是否有实际采购计划。",
    question = "";
  if (kind === "agent") {
    ask = "先分清对方是需要找新工厂，还是已有工厂、只需要验货或集运。";
    question =
      "Do you already have a supplier, or do you need help finding one? What quantity and delivery destination should I plan for?";
    if (/already|existing supplier|已有/.test(t)) {
      ask = "对方可能已有供应商。确认本次需要代办的环节、发货地与验收标准。";
      question =
        "Which steps do you need help with after ordering, and what checks would you like documented before dispatch?";
    }
  } else if (kind === "goods") {
    ask = "先确认规格、试单数量及目的地，再比较同一口径的报价。";
    question =
      "Could you share the specifications, first-order quantity and delivery destination so I can check suitable options?";
  } else if (kind === "discussion") ask = "先作为市场调研材料保留，避免推销或打扰发帖人。";
  return { kind, ask, question, terms: evidence, avoid, selling, soft, request, serviceHit, goods };
}

// A buyer confirmation and factory request from the same brief.
const scopes = {
  compare: [
    "supplier shortlisting and comparable quotes",
    "Are there any required materials, finishes or certifications?",
    "请按同一规格列明起订量、数量阶梯单价、模具及打样费用、样品和大货交期、包装方式、报价有效期及含税情况。",
  ],
  sample: [
    "sample coordination",
    "Could you share the artwork, tolerances and sample approval criteria?",
    "请确认文件格式、样品数量、打样费、改样计费、交样时间和批量生产是否抵扣样品费。提供可确认的材质及工艺清单。",
  ],
  check: [
    "inspection coordination with your existing supplier",
    "Could you share the inspection checklist and the supplier’s available inspection dates?",
    "请确认货物所在地、生产进度、可验货时间、抽检条件、允许拍摄的项目和不合格品处理流程。",
  ],
  ship: [
    "consolidation and shipping coordination",
    "How many pickup locations are involved, and what are the packed dimensions and weights?",
    "请分列提货地点、可提货时间、箱数、每箱长宽高和毛重、易碎情况、包装加固及集货费用。",
  ],
};

function draftBrief(a) {
  const [what, ask, askCN] = Object.hasOwn(scopes, a.scope) ? scopes[a.scope] : scopes.compare;
  let info = [
    ["Product", a.product],
    ["Quantity", a.qty],
    ["Destination", a.dest],
    ["Target arrival", a.timeline],
    ["Specifications", a.spec],
  ]
    .filter((x) => x[1])
    .map(([name, val]) => name + " — " + val);
  const missing = [
    !a.product && "product or reference link",
    !a.qty && "first-order quantity",
    !a.dest && "delivery city and country",
    !a.timeline && "target delivery date",
    !a.spec && "specifications and packaging requirements",
  ].filter(Boolean);
  const english = [
    "Hello,",
    "Could you confirm the scope for " + what + "?",
    info.length ? "Here is my understanding so far.\n" + info.join("\n") : "",
    missing.length ? "Please confirm the following.\n" + missing.map((x) => "• " + x).join("\n") : "",
    ask,
    "Before work begins, let’s agree on the deliverables, who will contract with the supplier and how the service fee, samples and freight will be charged.",
  ]
    .filter(Boolean)
    .join("\n\n");
  const factory = [
    "您好，请协助核实以下需求，当前仅作询价。",
    ...[
      ["产品", a.product],
      ["试单数量", a.qty],
      ["目的地", a.dest],
      ["期望到货", a.timeline],
      ["规格与包装", a.spec],
    ].map(([k, v]) => k + "　" + (v || "待买家确认")),
    askCN,
    "请将货款、打样费、运费和服务费分项列示，注明币种和未包含的费用。未确认的规格请单独列出，暂不安排生产或发货。",
  ].join("\n");
  return { english, factory };
}

function fill(str, vals) {
  return str.replace(/\{(\w+)\}/g, (_, k) => vals[k] || "");
}

const phrases = {
  en: {
    hello: "Hi {name},",
    anon: "Hello,",
    intro: "Do you handle purchasing for {product}? If so, may I send you a brief overview?",
    inquiry:
      "Thanks for your interest in {product}. What quantity do you have in mind, and which city would we be shipping to?",
    details:
      "Thanks for confirming the quantity. Could you share the specifications you need for {product} and the delivery destination?",
    quote:
      "Does the quote for {product} fit your budget? Let me know if you’d like to discuss any of the details.",
    sample:
      "Have you had a chance to try the sample of {product}? I’d love to hear how it worked out for you.",
    close:
      "I’ll leave it here for now. If you’d like to pick up our conversation about {product} later, feel free to message me anytime.",
    post: "Looking for {product}?\n\n{feature}\n\nSend us a DM with your order quantity and delivery city for a quote.",
    generic: "this product",
  },
  es: {
    hello: "Hola, {name}.",
    anon: "Hola.",
    intro: "¿Se encarga usted de la compra de {product}? Si es así, ¿le puedo enviar un breve resumen?",
    inquiry:
      "Gracias por su interés en {product}. ¿Qué cantidad necesita y en qué ciudad recibiría el pedido?",
    details:
      "Gracias por confirmar la cantidad. ¿Podría indicarme qué especificaciones necesita para {product} y cuál sería el destino del envío?",
    quote:
      "¿El precio que le propuse para {product} se ajusta a su presupuesto? Si quiere, podemos revisar los detalles.",
    sample: "¿Ha podido probar la muestra de {product}? Me gustaría saber qué le ha parecido.",
    close:
      "Por ahora lo dejamos aquí. Si más adelante quiere retomar la conversación sobre {product}, puede escribirme cuando le venga bien.",
    post: "¿Busca {product}?\n\n{feature}\n\nPara solicitar una cotización, envíenos un mensaje privado con la cantidad que necesita y la ciudad de entrega.",
    generic: "este producto",
  },
  fr: {
    hello: "Bonjour {name},",
    anon: "Bonjour,",
    intro:
      "Gérez-vous les achats pour {product} ? Si oui, puis-je vous envoyer une courte présentation ?",
    inquiry:
      "Merci pour votre demande concernant {product}. Quelle quantité souhaitez-vous commander et dans quelle ville faudrait-il livrer la commande ?",
    details:
      "Merci d’avoir confirmé la quantité. Pourriez-vous me préciser les caractéristiques souhaitées pour {product} ainsi que le lieu de livraison ?",
    quote:
      "Le devis pour {product} correspond-il à votre budget ? Je reste à votre disposition si vous souhaitez en discuter.",
    sample: "Avez-vous eu l’occasion de tester l’échantillon de {product} ? Votre avis m’intéresse.",
    close:
      "Je vous laisse y réfléchir. Si vous souhaitez reprendre notre échange au sujet de {product}, vous pouvez m’écrire quand vous le souhaitez.",
    post: "Vous recherchez {product} ?\n\n{feature}\n\nPour obtenir un devis, indiquez-nous la quantité souhaitée et la ville de livraison en message privé.",
    generic: "ce produit",
  },
  pt: {
    hello: "Olá, {name}!",
    anon: "Olá!",
    intro: "Você cuida da compra de {product}? Se for o caso, posso enviar uma breve apresentação?",
    inquiry:
      "Agradeço o interesse em {product}. Qual é a quantidade que você precisa e em qual cidade seria a entrega?",
    details:
      "Agradeço a confirmação da quantidade. Pode me informar as especificações desejadas para {product} e o destino da entrega?",
    quote:
      "A cotação para {product} está dentro do seu orçamento? Se quiser, podemos conversar sobre os detalhes.",
    sample:
      "Você já teve a oportunidade de testar a amostra de {product}? Gostaria de saber o que achou.",
    close:
      "Vou encerrar por aqui. Se quiser retomar a conversa sobre {product} mais adiante, fique à vontade para me escrever.",
    post: "Procurando {product}?\n\n{feature}\n\nPara solicitar uma cotação, envie uma mensagem privada com a quantidade desejada e a cidade de entrega.",
    generic: "produtos como este",
  },
  ar: {
    hello: "مرحبًا {name}،",
    anon: "مرحبًا،",
    intro: "هل أنتم المسؤولون عن شراء {product}؟ إذا كان الأمر كذلك، فهل تسمحون لي بإرسال نبذة مختصرة؟",
    inquiry:
      "شكرًا لاستفساركم عن {product}. ما الكمية التي تحتاجونها، وفي أي مدينة ترغبون في استلام الطلب؟",
    details:
      "شكرًا لتأكيد الكمية. هل يمكنكم توضيح المواصفات المطلوبة بخصوص {product} وتحديد وجهة الشحن؟",
    quote: "هل يتناسب عرض السعر الخاص بـ {product} مع ميزانيتكم؟ يسعدني مناقشة أي تفاصيل معكم.",
    sample: "هل أتيحت لكم فرصة تجربة عينة من {product}؟ يسعدني أن أعرف رأيكم فيها.",
    close:
      "سأكتفي بهذا القدر من المتابعة. إذا رغبتم لاحقًا في استئناف الحديث عن {product}، يمكنكم مراسلتي في أي وقت يناسبكم.",
    post: "هل تبحثون عن {product}؟\n\n{feature}\n\nللحصول على عرض سعر، أرسلوا لنا الكمية المطلوبة ومدينة التسليم في رسالة خاصة.",
    generic: "هذا المنتج",
  },
};
("use strict");

// Stable values keep each record readable when switching languages.
const stages = ["new", "talking", "quoted", "sample", "won", "paused"];
const permissions = ["unknown", "allowed", "blocked"];
const channels = ["WhatsApp", "Instagram", "Facebook", "LinkedIn", "TikTok", "Email", "Other"];

function day(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
}

function active(c) {
  return c.permission !== "blocked" && !["won", "paused"].includes(c.stage);
}

function due(c, today = day()) {
  return Boolean(active(c) && c.due && c.due <= today);
}

function deferFollowUp(leads, id, today = day()) {
  const lead = leads.find((c) => c.id === id);
  if (!lead || !due(lead, today)) return leads;
  // Treat the local day as a calendar date, even across a daylight-saving change.
  const tomorrow = new Date(today + "T00:00:00Z");
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const next = tomorrow.toISOString().slice(0, 10);
  return leads.map((c) => (c === lead ? { ...c, due: next } : c));
}

function replyText(c, lang, scene) {
  if (c.permission === "blocked") return "";
  const p = phrases[lang];
  const name = c.name.trim().split(/\s+/)[0];
  return fill((name ? p.hello : p.anon) + "\n" + p[scene], { name, product: c.item || p.generic });
}

function csvText(leads) {
  const columns = ["name", "item", "market", "origin", "stage", "permission", "due", "task", "note"];
  function quote(text) {
    let s = String(text ?? "");
    if (/^\s*[=@+\-]/.test(s) || /^\d{8,}$/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  }
  return (
    "\uFEFF" +
    [columns, ...leads.map((c) => columns.map((key) => c[key]))]
      .map((row) => row.map(quote).join(","))
      .join("\r\n")
  );
}

function calendarTime(d) {
  return new Date(d).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
}

function encodeCalendar(events) {
  function fold(line) {
    let out = "",
      size = 0;
    const encoder = new TextEncoder();
    for (const ch of line) {
      const bytes = encoder.encode(ch).length;
      if (size + bytes > 74) {
        out += "\r\n ";
        size = 1;
      }
      out += ch;
      size += bytes;
    }
    return out;
  }
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//HaiQiao//Trade Desk//EN",
    ...events,
    "END:VCALENDAR",
    "",
  ].map(fold).join("\r\n");
}

// Share only a daily count with the calendar. Contact fields and IDs stay here.
function followUpCalendar(leads, lang = "zh", today = day()) {
  const counts = new Map();
  for (const c of leads) {
    if (!active(c) || !c.due) continue;
    const date = c.due < today ? today : c.due;
    counts.set(date, (counts.get(date) || 0) + 1);
  }
  if (!counts.size) return "";
  const rows = [];
  const stamp = calendarTime(Date.now());
  for (const day of [...counts.keys()].sort()) {
    const date = day.replaceAll("-", "");
    const n = counts.get(day);
    const label = lang === "en"
      ? "HaiQiao · " + n + (n === 1 ? " follow-up" : " follow-ups")
      : "海桥 · 跟进 " + n + " 位客户";
    rows.push(
      "BEGIN:VEVENT",
      "UID:followups-" + date + "@haiqiao.invalid",
      "DTSTAMP:" + stamp,
      "DTSTART;VALUE=DATE:" + date,
      "TRANSP:TRANSPARENT",
      "SUMMARY:" + label,
      "END:VEVENT",
    );
  }
  return encodeCalendar(rows);
}

function calendar(posts) {
  const safe = (s) =>
    s
      .replace(/\\/g, "\\\\")
      .replace(/\r\n?|\n/g, "\\n")
      .replace(/[,;]/g, (m) => "\\" + m);
  const rows = [];
  for (const p of posts.filter((p) => !p.done)) {
    rows.push(
      "BEGIN:VEVENT",
      "UID:" + p.id + "@haiqiao.invalid",
      "DTSTAMP:" + calendarTime(Date.now()),
      "DTSTART:" + calendarTime(p.at),
      "DTEND:" + calendarTime(+new Date(p.at) + 900000),
      "SUMMARY:" + safe(p.channel + " · " + p.product),
      "DESCRIPTION:" + safe(p.content),
      "BEGIN:VALARM",
      "TRIGGER:-PT15M",
      "ACTION:DISPLAY",
      "DESCRIPTION:Review draft",
      "END:VALARM",
      "END:VEVENT",
    );
  }
  return encodeCalendar(rows);
}

// Import only this edition's explicit schema. No merging with other stores.
function validate(data) {
  const fail = () => {
    throw Error("Invalid HaiQiao backup");
  };
  if (!data || data.version !== 1 || !Array.isArray(data.leads) || !Array.isArray(data.posts)) fail();
  const ids = new Set();
  function fields(record, lengths) {
    if (
      !record ||
      typeof record.id !== "string" ||
      !/^[\w-]{1,80}$/.test(record.id) ||
      ids.has(record.id)
    )
      fail();
    ids.add(record.id);
    const clean = { id: record.id };
    for (const [field, max] of Object.entries(lengths)) {
      if (typeof record[field] !== "string" || record[field].length > max) fail();
      clean[field] = record[field];
    }
    return clean;
  }
  const validDate = (s) =>
    /^\d{4}-\d\d-\d\d$/.test(s) &&
    Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString().slice(0, 10) === s;
  const leads = data.leads.map((row) => {
    const c = fields(row, {
      name: 100,
      item: 160,
      market: 100,
      origin: 30,
      stage: 20,
      permission: 20,
      due: 10,
      task: 200,
      note: 4200,
    });
    if (
      !c.name.trim() ||
      !stages.includes(c.stage) ||
      !permissions.includes(c.permission) ||
      !channels.includes(c.origin) ||
      (c.due && !validDate(c.due))
    )
      fail();
    return c;
  });
  const posts = data.posts.map((row) => {
    const p = fields(row, { product: 160, content: 4200, channel: 30, at: 16 });
    if (
      !p.product.trim() ||
      !p.content.trim() ||
      !channels.includes(p.channel) ||
      typeof row.done !== "boolean" ||
      !validDate(p.at.slice(0, 10)) ||
      !/T([01]\d|2[0-3]):[0-5]\d$/.test(p.at.slice(10))
    )
      fail();
    return { ...p, done: row.done };
  });
  return { version: 1, leads, posts };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    analyzeIntent,
    draftBrief,
    replyText,
    csvText,
    calendar,
    validate,
    day,
    due,
    deferFollowUp,
    followUpCalendar,
    active,
    phrases,
  };
}
