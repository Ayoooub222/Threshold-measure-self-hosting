// Builds the presentation (structured pptxgenjs deck). Speaker notes = the oral script.
const pptxgen = require("pptxgenjs");
const path = require("path");
const SCRIPT = require("./script_text.js");
const { applyTheme } = require(process.env.SKILL_DIR + "/scripts/apply_theme.js");

const OUT = process.argv[2] || "deck.pptx";

const HEX = {
  dark: "22313A", text: "2E3B42", orange: "E8821E", teal: "5B7880", light: "C5CDD0",
  muted: "7A8B91", tint: "F3F5F6", peach: "FCEBDB", white: "FFFFFF", grid: "E3E8EA",
};
const THEME = {
  name: "Cloud AI cost",
  headFontFace: "Calibri",
  bodyFontFace: "Calibri",
  colors: {
    dk1: HEX.dark, lt1: HEX.white, dk2: HEX.teal, lt2: HEX.tint,
    accent1: HEX.orange, accent2: HEX.teal, accent3: HEX.light, accent4: HEX.dark,
    accent5: "9FB3B9", accent6: HEX.peach, hlink: HEX.orange, folHlink: HEX.teal,
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 in
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Self-hosting AI models or paying an API? Cost and security";
pres.author = "ER RABHI Ayoub, JELLOULI Mossab";
const C = pres.SchemeColor;
const SH = pres.shapes;

const FOOTER = "SELF-HOSTING AI OR PAYING AN API · COST & SECURITY";
const W = 13.333, M = 0.6;

// ---------- layouts ----------
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: C.background1 },
  objects: [
    { text: { text: FOOTER, options: { x: M, y: 6.95, w: 8, h: 0.3, fontSize: 9, color: C.text2, charSpacing: 1.5, margin: 0 } } },
    { placeholder: { options: { name: "kicker", type: "body", x: M, y: 0.45, w: 9, h: 0.35, fontSize: 12, bold: true, color: C.accent1, charSpacing: 2, margin: 0, valign: "middle" }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: M, y: 0.82, w: 12.1, h: 0.85, fontSize: 36, bold: true, color: C.text1, margin: 0, valign: "middle", align: "left" }, text: "" } },
  ],
  slideNumber: { x: 12.2, y: 6.95, w: 0.55, h: 0.3, fontSize: 9, color: C.text2, align: "right" },
});
pres.defineSlideMaster({
  title: "SECTION",
  background: { color: C.text1 },
  objects: [
    { text: { text: FOOTER, options: { x: M, y: 0.5, w: 8, h: 0.3, fontSize: 10, color: "9FB3B9", charSpacing: 1.5, margin: 0 } } },
    { placeholder: { options: { name: "kicker", type: "body", x: M, y: 2.55, w: 6, h: 0.4, fontSize: 14, bold: true, color: C.accent1, charSpacing: 3, margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: M, y: 3.0, w: 9, h: 1.2, fontSize: 54, bold: true, color: C.background1, margin: 0, valign: "middle", align: "left" }, text: "" } },
  ],
  slideNumber: { x: 12.2, y: 6.95, w: 0.55, h: 0.3, fontSize: 9, color: "9FB3B9", align: "right" },
});
pres.defineSlideMaster({
  title: "TITLE",
  background: { color: C.text1 },
  objects: [],
});

// ---------- helpers ----------
const _sections = new Set();
const _addSlide = pres.addSlide.bind(pres);
pres.addSlide = (opts) => {
  if (opts && opts.sectionTitle && !_sections.has(opts.sectionTitle)) { pres.addSection({ title: opts.sectionTitle }); _sections.add(opts.sectionTitle); }
  return _addSlide(opts);
};
const notesFor = (n) => {
  const s = SCRIPT.find((x) => x.n === n);
  const who = s.speaker === "A" ? "Ayoub" : "Mossab";
  return `${who} · ${s.time}\n\n${s.text}` + (s.dir ? `\n\n[Indication] ${s.dir}` : "");
};

function content(n, section, kicker, titleRuns) {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
  s.addText(kicker, { placeholder: "kicker" });
  s.addText(titleRuns, { placeholder: "title" });
  s.addNotes(notesFor(n));
  return s;
}
const T = (a, b, c) => { // title runs: dark / orange / dark
  const r = [{ text: a }];
  if (b) r.push({ text: b, options: { color: C.accent1 } });
  if (c) r.push({ text: c });
  return r;
};

// bullets: items = [[bold, rest], ...]
function bullets(slide, items, x, y, w, h, opts = {}) {
  const runs = [];
  items.forEach((it, i) => {
    const last = i === items.length - 1;
    const [b, rest] = it;
    const para = { bullet: { indent: 18, characterCode: "25A0" }, paraSpaceAfter: opts.space ?? 10, fontSize: opts.size ?? 16, color: C.text1 };
    const plain = { fontSize: para.fontSize, color: C.text1 };
    if (b) runs.push({ text: b, options: { ...para, bold: true, breakLine: false } });
    runs.push({ text: rest, options: { ...(b ? plain : para), breakLine: !last } });
  });
  slide.addText(runs, { x, y, w, h, valign: "top", margin: 0, isTextBox: true, objectName: opts.name || "Bullets" });
}

function box(slide, x, y, w, h, opts = {}) {
  slide.addShape(SH.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: opts.r ?? 0.08,
    fill: { color: opts.fill ?? C.background1 },
    line: { color: opts.line ?? C.text1, width: opts.lw ?? 1.25, dashType: opts.dash ?? "solid" },
    objectName: opts.name || "Box",
  });
  if (opts.text !== undefined) {
    let t = opts.text;
    if (Array.isArray(t)) t = t.map((r) => ({ text: r.text.replace(/\n$/, ""), options: { ...(r.options || {}), align: opts.align ?? "center", breakLine: r.text.endsWith("\n") } }));
    slide.addText(t, {
      x: x + 0.08, y, w: w - 0.16, h, align: opts.align ?? "center", valign: "middle", margin: 0,
      fontSize: opts.size ?? 14, color: opts.color ?? C.text1, bold: opts.bold ?? false, isTextBox: true,
      objectName: (opts.name || "Box") + " text",
    });
  }
}
function arrow(slide, x1, y1, x2, y2, color) {
  const flipH = x2 < x1, flipV = y2 < y1;
  slide.addShape(SH.LINE, {
    x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.max(Math.abs(x2 - x1), 0.001), h: Math.max(Math.abs(y2 - y1), 0.001),
    flipH, flipV, line: { color: color ?? C.text2, width: 1.5, endArrowType: "triangle" }, objectName: "Arrow",
  });
}
function label(slide, text, x, y, w, h, opts = {}) {
  slide.addText(text, { x, y, w, h, margin: 0, isTextBox: true, fontSize: opts.size ?? 12, color: opts.color ?? C.text2,
    bold: opts.bold ?? false, align: opts.align ?? "left", valign: opts.valign ?? "middle", charSpacing: opts.cs ?? 0,
    italic: opts.italic ?? false, objectName: opts.name || "Label", ...(opts.extra || {}) });
}
function caption(slide, text, x, y, w) {
  label(slide, text, x, y, w, 0.3, { size: 10, color: C.text2, bold: true, cs: 1.5, align: "center", name: "Chart caption" });
}

// table helper: header row + body rows, first column bold
function table(slide, header, rows, x, y, w, colW, opts = {}) {
  const fs = opts.size ?? 13;
  const head = header.map((h) => ({ text: h, options: { bold: true, color: C.text2, fontSize: 10, charSpacing: 1, valign: "bottom",
    border: [{ type: "none" }, { type: "none" }, { pt: 1, color: HEX.light }, { type: "none" }] } }));
  const body = rows.map((r, ri) => r.map((c, ci) => {
    const cell = typeof c === "string" ? { text: c } : c;
    const hl = opts.highlightRow === ri;
    return { text: cell.text, options: {
      bold: ci === 0 || hl || cell.bold, color: cell.color ?? (hl && ci > 0 ? C.accent1 : C.text1), fontSize: cell.size ?? fs, valign: "middle",
      fill: hl ? { color: C.accent6 } : undefined,
      border: [{ type: "none" }, { type: "none" }, { pt: 0.75, color: HEX.grid }, { type: "none" }], ...(cell.opts || {}) } };
  }));
  slide.addTable([head, ...body], { x, y, w, colW, margin: [5, 6, 5, 6], rowH: opts.rowH, autoPage: false, objectName: opts.name || "Table" });
}

const axisFont = { catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt", legendFontFace: "+mn-lt", titleFontFace: "+mn-lt",
  catAxisLabelColor: HEX.muted, valAxisLabelColor: HEX.muted, catAxisLabelFontSize: 11, valAxisLabelFontSize: 10, dataLabelFontSize: 11,
  dataLabelColor: HEX.text, valGridLine: { color: HEX.grid, size: 0.75 }, catGridLine: { style: "none" },
  catAxisLineShow: true, valAxisLineShow: false, legendFontSize: 11, legendColor: HEX.text };

// ======================================================================
// 1 · Title
{
  const s = pres.addSlide({ masterName: "TITLE", sectionTitle: "Introduction" });
  label(s, "CLOUD COMPUTING · MINI-PROJECT · TOPIC 6: AI IN CLOUD", M, 0.6, 9, 0.35, { size: 12, color: C.accent1, bold: true, cs: 2, name: "Kicker" });
  s.addText([{ text: "Self-hosting AI models", options: { breakLine: true } }, { text: "or paying an " }, { text: "API", options: { color: C.accent1 } }, { text: "?" }],
    { x: M, y: 1.6, w: 7.9, h: 2.2, fontSize: 48, bold: true, color: C.background1, margin: 0, valign: "middle", isTextBox: true, objectName: "Title" });
  label(s, "Cost and security of serving vision and audio models", M, 4.0, 7.2, 0.45, { size: 20, color: "D9E1E4", name: "Subtitle" });
  label(s, "ER RABHI Ayoub (2660034) · JELLOULI Mossab (2660030)", M, 4.6, 7.2, 0.4, { size: 16, color: C.background1, name: "Authors" });
  label(s, "Lecturer: Thoai Nam · HPC Lab · HCMC University of Technology · December 2026", M, 5.0, 8, 0.35, { size: 12, color: "9FB3B9", name: "Affiliation" });
  // motif: cost per request vs utilization, GPU curve against a flat API line
  const xs = [0.05, 0.08, 0.12, 0.17, 0.25, 0.35, 0.5, 0.7, 1.0];
  s.addChart(pres.charts.LINE, [
    { name: "GPU", labels: xs.map(String), values: xs.map((u) => 0.12 / u) },
    { name: "GPU 2", labels: xs.map(String), values: xs.map((u) => 0.3 / u) },
    { name: "GPU 3", labels: xs.map(String), values: xs.map((u) => 0.05 / u) },
    { name: "API", labels: xs.map(String), values: xs.map(() => 0.85) },
  ], { x: 8.3, y: 1.3, w: 4.5, h: 4.6, chartColors: [HEX.orange, "5F737A", "5F737A", HEX.white], lineSize: 2, lineDataSymbol: "none",
    showLegend: false, catAxisHidden: true, valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" },
    valAxisMaxVal: 2.5, valAxisMinVal: 0, plotArea: { fill: { color: HEX.dark } }, objectName: "Motif chart" });
  s.addNotes(notesFor(1));
}

// 2 · The question
{
  const s = content(2, "Introduction", "CONTEXT · THE QUESTION", T("Pay per request or ", "per hour", "?"));
  bullets(s, [
    ["An API ", "(model as a service, like SaaS): the provider runs the model, we pay each request. Same price at any volume."],
    ["Self-hosting ", "(IaaS or our own machine): we pay the GPU server by the hour, busy or idle."],
    ["So ", "the more the server is used, the cheaper each request. Where it crosses the API price: the break-even."],
    ["Our question: ", "from what volume is self-hosting cheaper, and what does it change for the data?"],
  ], M, 2.1, 5.7, 4.4);
  const us = [0.06, 0.08, 0.1, 0.13, 0.17, 0.22, 0.3, 0.4, 0.55, 0.75, 1.0];
  s.addChart(pres.charts.LINE, [
    { name: "GPU server, paid by the hour", labels: us.map((u) => Math.round(u * 100) + " %"), values: us.map((u) => +(0.25 / u).toFixed(2)) },
    { name: "API, same price per request", labels: us.map((u) => Math.round(u * 100) + " %"), values: us.map(() => 1.4) },
  ], { x: 6.8, y: 1.9, w: 6.0, h: 4.5, ...axisFont, chartColors: [HEX.orange, HEX.dark], lineSize: 3, lineDataSymbol: "none",
    showLegend: true, legendPos: "t", valAxisHidden: true, valAxisMaxVal: 4.5, valAxisMinVal: 0, valGridLine: { style: "none" },
    showCatAxisTitle: true, catAxisTitle: "utilization: share of paid hours the server is busy", catAxisTitleColor: HEX.muted, catAxisTitleFontSize: 11,
    showValAxisTitle: true, valAxisTitle: "cost of one request", valAxisTitleColor: HEX.muted, valAxisTitleFontSize: 11, objectName: "Break-even chart" });
  label(s, "▲ break-even", 9.0, 4.7, 1.6, 0.35, { size: 13, bold: true, color: C.accent1, name: "Break-even label" });
}

// 3 · Inference in one minute
{
  const s = content(3, "Introduction", "BACKGROUND · AI FOR ENGINEERS", T("Inference ", "in one minute"));
  // pipeline
  const y = 2.05, h = 1.25;
  box(s, M, y, 2.3, h, { text: [{ text: "Input\n", options: { bold: true, breakLine: false } }, { text: "text, page image\nor audio", options: { fontSize: 12, color: C.text2 } }] });
  arrow(s, M + 2.3, y + h / 2, M + 2.75, y + h / 2);
  box(s, M + 2.75, y, 2.3, h, { text: [{ text: "Tokens\n", options: { bold: true } }, { text: "small pieces of words\n(~¾ of a word each)", options: { fontSize: 12, color: C.text2 } }] });
  arrow(s, M + 5.05, y + h / 2, M + 5.5, y + h / 2);
  box(s, M + 5.5, y, 3.2, h, { fill: C.accent6, line: C.accent1, text: [{ text: "Model on the GPU\n", options: { bold: true } }, { text: "2 billion parameters × 2 bytes\n≈ 4 GB in GPU memory", options: { fontSize: 12, color: C.text1 } }] });
  arrow(s, M + 8.7, y + h / 2, M + 9.15, y + h / 2);
  box(s, M + 9.15, y, 2.95, h, { text: [{ text: "Output\n", options: { bold: true } }, { text: "written one token at a time,\nall weights read for each token", options: { fontSize: 12, color: C.text2 } }] });
  // definitions
  bullets(s, [
    ["Parameters (weights): ", "the numbers learned during training. The model is a file of them."],
    ["Training ", "is done once, by the model's authors. "],
    ["Inference ", "is running the trained model on a new input: this is what we pay for."],
    ["LLM ", "(large language model): reads tokens, predicts the next one, again and again."],
    ["Memory-bound: ", "speed is limited by how fast the GPU reads its weights, not by its compute."],
  ], M, 3.75, 6.6, 3.0, { size: 14, space: 7 });
  // batching panel
  s.addShape(SH.ROUNDED_RECTANGLE, { x: 7.6, y: 3.75, w: 5.1, h: 2.85, rectRadius: 0.08, fill: { color: C.background2 }, line: { color: C.background2 }, objectName: "Batching panel" });
  label(s, "BATCHING (what vLLM does)", 7.85, 3.9, 4.6, 0.35, { size: 11, bold: true, color: C.accent1, cs: 1.5 });
  label(s, "One read of the weights serves several requests at once: more requests per second, a slightly longer wait for each.", 7.85, 4.25, 4.6, 0.95, { size: 13, color: C.text1, valign: "top" });
  s.addText([{ text: "2.8×", options: { fontSize: 36, bold: true, color: C.accent1 } }], { x: 7.85, y: 5.2, w: 1.9, h: 0.75, margin: 0, isTextBox: true, objectName: "Stat throughput" });
  label(s, "throughput with 4 pages at once", 7.85, 5.95, 2.2, 0.5, { size: 11, color: C.text2, valign: "top" });
  s.addText([{ text: "+44 %", options: { fontSize: 36, bold: true, color: C.text1 } }], { x: 10.3, y: 5.2, w: 2.2, h: 0.75, margin: 0, isTextBox: true, objectName: "Stat latency" });
  label(s, "latency per page (measured)", 10.3, 5.95, 2.2, 0.5, { size: 11, color: C.text2, valign: "top" });
}

// 4 · Three kinds of models
{
  const s = content(4, "Introduction", "SCOPE · THE MODELS", T("Three models, ", "three kinds of AI"));
  table(s, ["TASK", "MODEL", "KIND OF MODEL", "HOW IT WORKS", "UNIT OF WORK"], [
    ["Vision", { text: "Qwen3-VL-2B-Instruct\n2B parameters · vLLM" }, "Vision-language model (an LLM that also sees)", "an image encoder turns the page into tokens; the language model writes JSON", "one car repair quote page → JSON with 92 fields"],
    ["Audio", { text: "whisper-large-v3-turbo\n0.8B parameters · vLLM" }, "Speech recognition, encoder-decoder transformer", "the encoder listens to 30 s windows; the decoder writes the text token by token", "one 66 s speech clip → text"],
    ["Image", { text: "Qwen-Image 2.1 Turbo\n4-bit (GGUF) · stable-diffusion.cpp" }, "Diffusion model (not an LLM)", "starts from random noise and removes it in 8 steps", "one 768 × 768 image"],
  ], M, 2.0, 12.1, [1.1, 2.6, 2.6, 3.4, 2.4], { size: 13, rowH: [0.4, 1.05, 1.05, 1.05] });
  label(s, "All three are open models: anyone can download the weights and run them on their own GPU.", M, 5.85, 12, 0.4, { size: 14, color: C.text2, italic: true });
}

// 5 · What we compare
{
  const s = content(5, "Introduction", "SCOPE · WHAT WE COMPARE", T("Same job, ", "same quality", ", then compare prices"));
  table(s, ["TASK", "API COMPARED", "QUALITY METRIC"], [
    ["Audio", "Groq (the same Whisper model); OpenAI priced only", "Word error rate (WER): wrong, missing or extra words ÷ words of the reference"],
    ["Vision", "Gemini 3.1 Flash-Lite (standard and batch)", "Field accuracy: share of the 92 fields that exactly match the ground truth"],
    [{ text: "Image", color: C.accent1 }, { text: "none", color: C.accent1 }, { text: "none objective: speed only", color: C.accent1 }],
  ], M, 2.0, 7.4, [1.0, 2.9, 3.5], { size: 13, rowH: [0.4, 0.95, 0.95, 0.6] });
  s.addShape(SH.ROUNDED_RECTANGLE, { x: 8.4, y: 2.0, w: 4.3, h: 4.3, rectRadius: 0.08, fill: { color: C.background2 }, line: { color: C.background2 }, objectName: "Image panel" });
  label(s, "WHY NO COST COMPARISON FOR IMAGES", 8.65, 2.15, 3.9, 0.35, { size: 11, bold: true, color: C.accent1, cs: 1.2 });
  s.addText([
    { text: "1  ", options: { bold: true, color: C.accent1, fontSize: 22 } },
    { text: "A comparable API is hard to find. ", options: { bold: true, fontSize: 14, color: C.text1 } },
    { text: "It took time; some exist, but matching the same model and settings is not obvious.", options: { fontSize: 14, color: C.text1, breakLine: true } },
    { text: " ", options: { fontSize: 8, breakLine: true } },
    { text: "2  ", options: { bold: true, color: C.accent1, fontSize: 22 } },
    { text: "No objective quality score. ", options: { bold: true, fontSize: 14, color: C.text1 } },
    { text: "Two different images can both be right: there is no exact match or WER. Scores like FID or CLIPScore are weak proxies; humans would have to judge.", options: { fontSize: 14, color: C.text1 } },
  ], { x: 8.65, y: 2.6, w: 3.85, h: 3.5, valign: "top", margin: 0, isTextBox: true, objectName: "Image reasons" });
  label(s, "Without equal quality, comparing prices means nothing.", M, 5.2, 7.4, 0.4, { size: 14, italic: true, color: C.text2 });
}

// 6 · Proxies
{
  const s = content(6, "Introduction", "SCOPE · ZERO BUDGET", T("Free GPUs as ", "proxies"));
  bullets(s, [
    ["No AWS instance ", "was launched. We apply public AWS prices to what the free GPUs measure."],
    ["AWS instead of Azure ", "(our first plan): public prices, and GPUs that match ours."],
    ["Whisper instead of Qwen3-ASR ", "(our first plan): Groq serves the very same model, so only the serving changes."],
  ], M, 2.1, 5.4, 4.0);
  table(s, ["WE MEASURED ON", "STANDS IN FOR", "LIMIT OF THE PROXY"], [
    [{ text: "RTX 3070 Laptop\n8 GB, our laptop" }, "A10G of g5.xlarge\nsame architecture (Ampere)", "8 GB instead of 24 GB; laptop cooling"],
    [{ text: "Tesla T4\n16 GB, free on Kaggle" }, "T4 of g4dn.xlarge\nthe same GPU", "different CPU, disk and network"],
  ], 6.4, 2.1, 6.3, [2.1, 2.2, 2.0], { size: 13, rowH: [0.4, 0.95, 0.95] });
  label(s, "Prices: AWS Paris region (eu-west-3), on-demand and spot, November 2026.", 6.4, 4.65, 6.3, 0.35, { size: 12, color: C.text2 });
}

// 7 · Section 01
function section(n, sec, num, title, items) {
  const s = pres.addSlide({ masterName: "SECTION", sectionTitle: sec });
  s.addText("SECTION " + num, { placeholder: "kicker" });
  s.addText(title, { placeholder: "title" });
  s.addText(items.map((t, i) => ({ text: t, options: { breakLine: i < items.length - 1, bullet: { indent: 16, characterCode: "25A0" } } })),
    { x: M, y: 4.4, w: 7, h: 1.4, fontSize: 18, color: "D9E1E4", margin: 0, valign: "top", paraSpaceAfter: 6, isTextBox: true, objectName: "Section items" });
  s.addText(num, { x: 8.6, y: 1.2, w: 4.3, h: 5, fontSize: 230, bold: true, color: "2E4049", align: "right", valign: "middle", margin: 0, isTextBox: true, objectName: "Section number" });
  s.addNotes(notesFor(n));
}
section(7, "How we measured", "01", "How we measured", ["Serving the models", "Load testing with k6, p95 and SLO", "Cost model"]);

// 8 · Setup
{
  const s = content(8, "How we measured", "METHOD · THE SETUP", T("Serve, measure, ", "price"));
  bullets(s, [
    ["Containers: ", "Docker Compose, then Kubernetes (k3s) with a Helm chart, synced from Git by Argo CD."],
    ["Each run ", "writes one JSON record. Failed runs are kept, the warm-up is not."],
    ["At least 3 runs ", "per condition."],
    ["Terraform ", "describes the AWS side: validated in CI, never applied."],
  ], M, 2.1, 5.2, 4.3);
  const X = 6.3;
  box(s, X, 1.95, 2.1, 0.8, { text: [{ text: "Python runners\n", options: { bold: false } }, { text: "+ k6 load tests", options: { fontSize: 11, color: C.text2 } }], size: 14 });
  s.addShape(SH.ROUNDED_RECTANGLE, { x: X + 2.6, y: 1.8, w: 3.8, h: 1.95, rectRadius: 0.08, fill: { color: C.background1 }, line: { color: HEX.muted, width: 1, dashType: "dash" }, objectName: "Serving group" });
  label(s, "Compose or k3s + Helm (+ Argo CD) · one GPU", X + 2.7, 1.88, 3.6, 0.3, { size: 11, color: C.text2, align: "center" });
  box(s, X + 2.8, 2.25, 1.6, 0.6, { text: "vLLM vision", fill: C.accent6, line: C.accent1, size: 13 });
  box(s, X + 4.6, 2.25, 1.6, 0.6, { text: "vLLM audio", fill: C.accent6, line: C.accent1, size: 13 });
  box(s, X + 2.8, 3.0, 3.4, 0.55, { text: "sd-server (image)", fill: C.background2, line: HEX.light, size: 13 });
  arrow(s, X + 2.1, 2.35, X + 2.6, 2.35);
  box(s, X, 3.5, 2.1, 0.8, { text: [{ text: "API runner\n" }, { text: "Groq, Gemini", options: { fontSize: 11, color: C.text2 } }], size: 14 });
  box(s, X + 2.6, 4.35, 3.8, 0.85, { text: [{ text: "one JSON record per run\n", options: { bold: true } }, { text: "latency, throughput, GPU power, quality", options: { fontSize: 11, color: C.text2 } }], fill: C.accent6, line: C.accent1, size: 14 });
  arrow(s, X + 1.05, 2.75, X + 1.05, 3.5);
  arrow(s, X + 1.05, 4.3, X + 1.05, 4.78); arrow(s, X + 1.05, 4.78, X + 2.6, 4.78);
  arrow(s, X + 4.5, 5.2, X + 4.5, 5.55);
  box(s, X + 2.6, 5.55, 3.8, 0.75, { text: [{ text: "cost model + public prices\n" }, { text: "cost per 1000 requests", options: { fontSize: 11, color: C.text2 } }], size: 14 });
  box(s, X, 5.55, 2.1, 0.75, { text: [{ text: "Terraform (AWS)\n" }, { text: "validated, never applied", options: { fontSize: 11, color: C.text2 } }], fill: C.background2, line: HEX.light, size: 13 });
}

// 9 · k6
{
  const s = content(9, "How we measured", "METHOD · LOAD TESTING", T("Load testing with ", "k6"));
  label(s, "k6 is an open-source load-testing tool: a script describes the requests, k6 sends them and reports latencies.", M, 1.85, 12, 0.4, { size: 15, color: C.text1 });
  // closed
  s.addShape(SH.ROUNDED_RECTANGLE, { x: M, y: 2.45, w: 5.85, h: 3.0, rectRadius: 0.08, fill: { color: C.background2 }, line: { color: C.background2 }, objectName: "Closed panel" });
  label(s, "CLOSED MODEL (not used)", M + 0.25, 2.6, 5, 0.35, { size: 12, bold: true, color: C.text2, cs: 1.5 });
  label(s, "N virtual users each wait for their answer before sending the next request.", M + 0.25, 2.95, 5.4, 0.7, { size: 14, color: C.text1, valign: "top" });
  box(s, M + 0.3, 3.75, 1.5, 0.6, { text: "user × N", size: 13 });
  arrow(s, M + 1.8, 3.95, M + 3.3, 3.95); label(s, "request", M + 2.0, 3.65, 1.2, 0.3, { size: 11, align: "center" });
  box(s, M + 3.3, 3.75, 1.5, 0.6, { text: "server", size: 13 });
  arrow(s, M + 3.3, 4.2, M + 1.8, 4.2); label(s, "wait for answer", M + 1.75, 4.22, 1.6, 0.3, { size: 11, align: "center" });
  label(s, "If the server slows down, the load drops by itself: the problem hides.", M + 0.25, 4.65, 5.4, 0.6, { size: 13, color: C.text2, italic: true, valign: "top" });
  // open
  s.addShape(SH.ROUNDED_RECTANGLE, { x: 6.85, y: 2.45, w: 5.85, h: 3.0, rectRadius: 0.08, fill: { color: C.accent6 }, line: { color: C.accent1, width: 1.25 }, objectName: "Open panel" });
  label(s, "OPEN MODEL (what we used)", 7.1, 2.6, 5, 0.35, { size: 12, bold: true, color: C.accent1, cs: 1.5 });
  label(s, "Requests arrive at a constant rate, e.g. 2 per second, whatever the server does. Like real users.", 7.1, 2.95, 5.4, 0.7, { size: 14, color: C.text1, valign: "top" });
  box(s, 7.15, 3.75, 1.5, 0.6, { text: "k6: 2 req/s", size: 13 });
  arrow(s, 8.65, 4.05, 9.35, 4.05);
  box(s, 9.35, 3.75, 1.2, 0.6, { text: "queue", size: 13, fill: C.background1 });
  arrow(s, 10.55, 4.05, 11.05, 4.05);
  box(s, 11.05, 3.75, 1.4, 0.6, { text: "server", size: 13 });
  label(s, "If the server is too slow, the queue grows and latency explodes: the problem shows.", 7.1, 4.65, 5.4, 0.6, { size: 13, color: C.text1, italic: true, valign: "top" });
  // steps
  label(s, "STEPS", M, 5.75, 1.2, 0.35, { size: 11, bold: true, color: C.text2, cs: 1.5 });
  const steps = ["0.5", "1.0", "1.5", "2.0", "2.5", "3.0"];
  steps.forEach((r, i) => box(s, M + 1.2 + i * 1.05, 5.68, 0.95, 0.5, { text: r + "/s", size: 13, fill: i === 3 ? C.accent6 : C.background1, line: i === 3 ? C.accent1 : HEX.light }));
  label(s, "audio requests per second · 60 s per step (120 s for vision) · 3 runs per step", M + 7.65, 5.68, 4.5, 0.5, { size: 12, color: C.text2 });
}

// 10 · p95 vs mean
{
  const s = content(10, "How we measured", "METHOD · MEASURING LATENCY", T("Why the ", "p95", ", not the mean"));
  label(s, "p95 = the time under which 95 % of requests finish. Only 1 request in 20 is slower.", M, 1.85, 6.4, 0.6, { size: 15, bold: true, color: C.text1, valign: "top" });
  table(s, ["", "FOR", "AGAINST"], [
    ["p95", "shows what slow users feel; standard for SLOs; not driven by one extreme value", "ignores the worst 5 %; needs many samples (12 pages per vision step: p95 ≈ max); cannot be averaged"],
    ["Mean", "easy; good to plan capacity (total GPU time)", "hides the tail: a queue can make 1 user in 20 wait far longer"],
  ], M, 2.55, 6.4, [0.8, 2.6, 3.0], { size: 12, rowH: [0.35, 1.25, 0.95] });
  label(s, "Percentiles cannot be averaged across runs, so every run must pass on its own.", M, 5.35, 6.4, 0.6, { size: 13, color: C.text2, italic: true, valign: "top" });
  s.addChart([
    { type: pres.charts.BAR, data: [
      { name: "mean", labels: ["run 1", "run 2", "run 3"], values: [1.62, 3.37, 4.84] },
      { name: "p95", labels: ["run 1", "run 2", "run 3"], values: [1.75, 5.11, 7.80] },
    ], options: { barDir: "col", barGapWidthPct: 60, chartColors: [HEX.light, HEX.orange] } },
    { type: pres.charts.LINE, data: [{ name: "target: p95 < 5 s", labels: ["run 1", "run 2", "run 3"], values: [5, 5, 5] }],
      options: { chartColors: [HEX.dark], lineSize: 2, lineDash: "dash", lineDataSymbol: "none", showValue: false } },
  ], { x: 7.3, y: 1.95, w: 5.4, h: 4.4, ...axisFont, showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0.0" s"',
    valAxisMinVal: 0, valAxisMaxVal: 9, valAxisMajorUnit: 3, valAxisLabelFormatCode: '0" s"', showLegend: true, legendPos: "b",
    showTitle: true, title: "Audio at 2.5 requests/s: 3 runs (seconds)", titleFontSize: 12, titleColor: HEX.muted, objectName: "Mean vs p95 chart" });
}

// 11 · Sustained throughput
{
  const s = content(11, "How we measured", "METHOD · UNDER LOAD", T("Throughput at a ", "latency target"));
  s.addText([{ text: "2.0/s", options: { fontSize: 54, bold: true, color: C.accent1 } }], { x: M, y: 1.9, w: 2.9, h: 0.95, margin: 0, isTextBox: true, objectName: "Stat audio" });
  label(s, "AUDIO CLIPS · p95 ≤ 1.5 s · SLO 5 s", M, 2.85, 2.9, 0.35, { size: 11, bold: true, color: C.text2, cs: 1 });
  s.addText([{ text: "0.1/s", options: { fontSize: 54, bold: true, color: C.accent1 } }], { x: M + 3.1, y: 1.9, w: 2.9, h: 0.95, margin: 0, isTextBox: true, objectName: "Stat vision" });
  label(s, "QUOTE PAGES · p95 ≤ 26.2 s · SLO 30 s", M + 3.1, 2.85, 2.9, 0.35, { size: 11, bold: true, color: C.text2, cs: 1 });
  bullets(s, [
    ["SLO ", "(service level objective): the latency target we promise, here on the p95."],
    ["Kept rate: ", "the highest step where all 3 runs keep p95 under the SLO, with no error."],
    ["Above ~2.4/s ", "the GPU cannot keep up: the queue grows without end."],
    ["Our choice: ", "a looser SLO would raise the kept rate and lower the cost."],
  ], M, 3.5, 5.8, 3.2, { size: 15, space: 8 });
  const labels = ["0.5", "1.0", "1.5", "2.0", "2.5", "3.0"];
  s.addChart([
    { type: pres.charts.BAR, data: [{ name: "worst p95 of 3 runs", labels, values: [0.7, 0.7, 0.7, 1.5, 7.8, 15.5] }],
      options: { barDir: "col", barGapWidthPct: 45, chartColors: [HEX.light, HEX.light, HEX.light, HEX.orange, HEX.teal, HEX.teal] } },
    { type: pres.charts.LINE, data: [{ name: "SLO: 5 s", labels, values: [5, 5, 5, 5, 5, 5] }],
      options: { chartColors: [HEX.dark], lineSize: 2, lineDash: "dash", lineDataSymbol: "none", showValue: false } },
  ], { x: 6.8, y: 1.95, w: 5.9, h: 4.5, ...axisFont, showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0.0" s"',
    valAxisMinVal: 0, valAxisMaxVal: 18, valAxisMajorUnit: 5, valAxisLabelFormatCode: '0" s"', showLegend: true, legendPos: "b",
    showTitle: true, title: "Audio on the RTX 3070 · requests per second sent by k6", titleFontSize: 12, titleColor: HEX.muted, objectName: "Load chart" });
}

// 12 · Cost model
{
  const s = content(12, "How we measured", "METHOD · COST MODEL", T("Cost of one ", "self-hosted request"));
  s.addShape(SH.ROUNDED_RECTANGLE, { x: 3.9, y: 1.85, w: 5.5, h: 1.1, rectRadius: 0.06, fill: { color: C.background2 }, line: { color: C.background2 }, objectName: "Formula box" });
  s.addText([
    { text: "cost per request  =  ", options: { color: C.text1 } },
    { text: "H", options: { color: C.accent1, bold: true } }, { text: " / (", options: { color: C.text1 } },
    { text: "R", options: { color: C.accent1, bold: true } }, { text: " × ", options: { color: C.text1 } },
    { text: "u", options: { color: C.accent1, bold: true } }, { text: ")  +  ", options: { color: C.text1 } },
    { text: "v", options: { color: C.accent1, bold: true } },
  ], { x: 3.9, y: 1.85, w: 5.5, h: 1.1, fontSize: 28, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "Formula" });
  table(s, ["TERM", "MEANING", "WHERE IT COMES FROM"], [
    [{ text: "H", color: C.accent1, size: 18 }, "hourly cost of the machine, paid 24/7", "AWS price + disk; laptop: 1,400 EUR over 3 years + idle power"],
    [{ text: "R", color: C.accent1, size: 18 }, "requests per hour kept under the SLO", "k6 on the 3070 (previous slide); × measured T4/3070 ratio for g4dn"],
    [{ text: "u", color: C.accent1, size: 18 }, "utilization: share of paid hours the server is busy", "a scenario: 100 %, 50 %, 10 %"],
    [{ text: "v", color: C.accent1, size: 18 }, "cost of each request", "electricity (laptop) or network egress (cloud)"],
  ], M + 0.4, 3.2, 11.3, [0.8, 4.6, 5.9], { size: 14, rowH: [0.35, 0.55, 0.55, 0.55, 0.55] });
  label(s, "Careful: u is not the \"GPU utilization\" shown by nvidia-smi. An API has no H: its price is the whole cost. 1 EUR = 1.1165 USD.", M + 0.4, 6.15, 11.3, 0.4, { size: 13, color: C.text2, italic: true });
}

// 13 · Section 02
section(13, "Results", "02", "Results", ["Cost: audio and vision", "Utilization, quality", "Bigger models"]);

// 14 · Audio
{
  const s = content(14, "Results", "RESULTS · AUDIO", T("Transcription: ", "worth self-hosting"));
  bullets(s, [
    ["Groq ", "serves the same Whisper model for 0.66 EUR per 1000 clips. OpenAI: 2.97 and 5.95 EUR."],
    ["A g4dn on-demand ", "beats Groq above 19 % utilization: about 620,000 clips a month."],
    ["Spot instances ", "use spare AWS capacity: about 3× cheaper, but AWS can take them back (2 min notice). Then 6 % is enough."],
    ["Our laptop ", "wins almost at once, but it is one machine, with no backup."],
  ], M, 2.1, 5.6, 4.4, { size: 15 });
  s.addChart(pres.charts.BAR, [{ name: "break-even utilization", labels: ["RTX 3070, owned", "g4dn (T4) spot", "g5 (A10G) spot", "g4dn (T4) on-demand", "g5 (A10G) on-demand"], values: [1.3, 6, 7, 19, 24] }],
    { x: 6.7, y: 1.95, w: 6.0, h: 4.5, ...axisFont, barDir: "bar", catAxisOrientation: "maxMin", barGapWidthPct: 50,
      chartColors: [HEX.light, HEX.teal, HEX.teal, HEX.orange, HEX.light], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0" %"',
      valAxisMinVal: 0, valAxisMaxVal: 30, valAxisMajorUnit: 10, valAxisHidden: true, valGridLine: { style: "none" }, showLegend: false,
      showTitle: true, title: "Utilization above which it beats Groq (lower is better)", titleFontSize: 12, titleColor: HEX.muted, objectName: "Audio break-even chart" });
}

// 15 · Vision
{
  const s = content(15, "Results", "RESULTS · VISION", T("Extraction: ", "the API wins"));
  bullets(s, [
    ["Gemini 3.1 Flash-Lite: ", "2.71 EUR per 1000 pages, 1.35 in batch mode."],
    ["On-demand GPUs ", "never beat it, even when always busy."],
    ["Spot ", "wins only when busy: above 36 % (g5) or 54 % (g4dn)."],
    ["A cheap GPU can cost more: ", "the T4 is half the price of the A10G, but under load it serves a third of the pages."],
  ], M, 2.1, 5.6, 4.0, { size: 15 });
  label(s, "* the T4 misses the 30 s SLO: one page alone takes 37.6 s (batch work only).", M, 5.95, 5.6, 0.5, { size: 12, color: C.text2, italic: true });
  const labels = ["RTX 3070 owned", "g5 spot", "g4dn spot*", "g5 on-demand", "g4dn on-demand*"];
  s.addChart([
    { type: pres.charts.BAR, data: [{ name: "self-hosted, GPU always busy", labels, values: [0.24, 0.99, 1.47, 3.21, 4.71] }],
      options: { barDir: "col", barGapWidthPct: 50, chartColors: [HEX.light, HEX.teal, HEX.teal, HEX.teal, HEX.teal] } },
    { type: pres.charts.LINE, data: [
      { name: "Gemini 2.71", labels, values: [2.71, 2.71, 2.71, 2.71, 2.71] },
      { name: "Gemini batch 1.35", labels, values: [1.35, 1.35, 1.35, 1.35, 1.35] }],
      options: { chartColors: [HEX.dark, HEX.orange], lineSize: 2, lineDash: "dash", lineDataSymbol: "none", showValue: false } },
  ], { x: 6.7, y: 1.95, w: 6.0, h: 4.5, ...axisFont, showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.00",
    valAxisMinVal: 0, valAxisMaxVal: 5.5, valAxisMajorUnit: 1, showLegend: true, legendPos: "b", catAxisLabelFontSize: 10,
    showTitle: true, title: "EUR per 1000 pages (lower is better)", titleFontSize: 12, titleColor: HEX.muted, objectName: "Vision cost chart" });
}

// 16 · Utilization
{
  const s = content(16, "Results", "RESULTS · UTILIZATION", T("Utilization matters ", "more than the GPU"));
  bullets(s, [
    ["An idle server still costs: ", "at 10 % utilization, each request costs 10× more than at full load."],
    ["Break-even volume ", "per month = H × 730 h / (P − v), with P the API price."],
    ["The GPU speed R is not in it: ", "a faster GPU does not pay off sooner. It only serves more before it is full."],
  ], M, 2.1, 5.6, 4.0, { size: 16 });
  const labels = ["10 %", "19 %", "50 %", "100 %"];
  s.addChart([
    { type: pres.charts.BAR, data: [{ name: "g4dn on-demand", labels, values: [1.26, 0.66, 0.25, 0.13] }],
      options: { barDir: "col", barGapWidthPct: 50, chartColors: [HEX.light, HEX.orange, HEX.teal, HEX.teal] } },
    { type: pres.charts.LINE, data: [{ name: "Groq 0.66", labels, values: [0.66, 0.66, 0.66, 0.66] }],
      options: { chartColors: [HEX.dark], lineSize: 2, lineDash: "dash", lineDataSymbol: "none", showValue: false } },
  ], { x: 6.7, y: 1.95, w: 6.0, h: 4.5, ...axisFont, showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.00",
    valAxisMinVal: 0, valAxisMaxVal: 1.5, valAxisMajorUnit: 0.5, showLegend: true, legendPos: "b",
    showCatAxisTitle: true, catAxisTitle: "utilization u", catAxisTitleColor: HEX.muted, catAxisTitleFontSize: 11,
    showTitle: true, title: "Audio on g4dn on-demand · EUR per 1000 clips", titleFontSize: 12, titleColor: HEX.muted, objectName: "Utilization chart" });
}

// 17 · Quality
{
  const s = content(17, "Results", "RESULTS · QUALITY", T("Quality: close for audio, ", "lower for vision"));
  bullets(s, [
    ["Audio: ", "Groq avoids one word doubled where two 30 s windows meet. It comes from the cutting, not the model."],
    ["Vision: ", "the 2B model misreads a city, a company number and one value."],
    ["fp16 vs bf16: ", "two 16-bit number formats. The T4 has no bf16, so it runs in fp16: same transcripts, same fields."],
  ], M, 2.1, 5.6, 4.2, { size: 15 });
  table(s, ["", "SELF-HOSTED", "API"], [
    [{ text: "Transcription\nword error rate, 148 words" }, "3.38 %\n5 errors", "2.70 %\nGroq, 4 errors"],
    [{ text: "Extraction\nfields right, out of 92" }, "96.7 %\nQwen3-VL-2B", { text: "100 %\nGemini Flash-Lite", color: C.accent1, bold: true }],
    [{ text: "Latency, one page" }, "17.5 s\nRTX 3070", "about 4.3 s (4× faster)\nGemini"],
  ], 6.7, 2.1, 6.0, [2.4, 1.6, 2.0], { size: 13, rowH: [0.35, 0.85, 0.85, 0.85] });
  label(s, "One input per task: a clean clip and a generated page. Real scans or noisy audio would do worse.", 6.7, 5.3, 6.0, 0.6, { size: 12, color: C.text2, italic: true, valign: "top" });
}

// 18 · Projection
// plot-area mapping for annotations (calibrated on the rendered chart)
const PJX = (b) => 7.27 + (b / 8) * (12.23 - 7.27);
const PJY = (v) => 5.07 - (v / 4) * (5.07 - 2.55);
{
  const s = content(18, "Results", "RESULTS · BIGGER MODELS", T("A projection to ", "other sizes"));
  s.addText([{ text: "5.5B", options: { fontSize: 54, bold: true, color: C.accent1 } }], { x: M, y: 1.9, w: 2.6, h: 0.95, margin: 0, isTextBox: true, objectName: "Stat vision" });
  label(s, "EXTRACTION VS GEMINI", M, 2.85, 2.6, 0.3, { size: 11, bold: true, color: C.text2, cs: 1 });
  s.addText([{ text: "14B", options: { fontSize: 54, bold: true, color: C.accent1 } }], { x: M + 2.9, y: 1.9, w: 2.6, h: 0.95, margin: 0, isTextBox: true, objectName: "Stat audio" });
  label(s, "TRANSCRIPTION VS GROQ", M + 2.9, 2.85, 2.6, 0.3, { size: 11, bold: true, color: C.text2, cs: 1 });
  bullets(s, [
    ["Memory-bound: ", "twice the parameters, about twice the GPU time per request. The API price stays flat."],
    ["Busy 25 % of the time: ", "divide these sizes by four."],
    ["Below ~100,000 pages a month, ", "a 24/7 cloud instance never beats the API."],
  ], M, 3.45, 5.8, 3.0, { size: 15, space: 8 });
  const sizes = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const L = sizes.map((x) => x + "B");
  const lineOpts = (colors) => ({ chartColors: colors, lineSize: 2.5, lineDataSymbol: "none", showValue: false });
  s.addChart([
    { type: pres.charts.LINE, data: [
      { name: "self-hosted (g5 spot, busy)", labels: L, values: sizes.map((x) => +(0.4928 * x).toFixed(2)) },
      { name: "Gemini 2.71", labels: L, values: sizes.map(() => 2.71) },
      { name: "Gemini batch 1.35", labels: L, values: sizes.map(() => 1.35) },
    ], options: lineOpts([HEX.orange, HEX.dark, HEX.muted]) },
    { type: pres.charts.LINE, data: [
      { name: "measured (2B, 0.99)", labels: L, values: sizes.map((x) => (x === 2 ? 0.99 : null)) },
    ], options: { chartColors: [HEX.dark], lineSize: 0, lineDataSymbol: "circle", lineDataSymbolSize: 10, showValue: false } },
  ], { x: 6.7, y: 1.95, w: 6.0, h: 4.5, ...axisFont,
    valAxisMinVal: 0, valAxisMaxVal: 4, valAxisMajorUnit: 1, showLegend: true, legendPos: "b",
    showCatAxisTitle: true, catAxisTitle: "model size (billions of parameters)", catAxisTitleColor: HEX.muted, catAxisTitleFontSize: 11,
    showTitle: true, title: "Vision · EUR per 1000 pages · projection, not a measurement", titleFontSize: 12, titleColor: HEX.muted, objectName: "Projection chart" });
  label(s, "measured: 2B", PJX(2) + 0.12, PJY(0.99) + 0.02, 1.6, 0.3, { size: 12, bold: true, color: C.text1, name: "Measured point" });
  label(s, "≈ 5.5B", PJX(5.5) - 0.35, PJY(2.71) - 0.45, 1.0, 0.3, { size: 13, bold: true, color: C.accent1, name: "Crossing label" });
}

// 19 · Section 03
section(19, "Security and privacy", "03", "Security & privacy", ["Where the data goes", "What our setup protects", "What is still weak"]);

// 20 · Where data goes
{
  const s = content(20, "Security and privacy", "SECURITY · PRIVACY", T("Where the ", "data goes"));
  bullets(s, [
    ["With an API, ", "every page and every clip leaves our network."],
    ["Their terms decide ", "retention, location and training on our data. Gemini's free tier, which we used, allows it."],
    ["A real quote ", "holds a name, an address and a licence plate: personal data (GDPR)."],
    ["Self-hosted, ", "nothing leaves the machine or the AWS region (Paris in our Terraform)."],
    ["In the project ", "we only sent a fictitious quote and a public clip."],
  ], M, 2.1, 5.6, 4.6, { size: 15, space: 8 });
  const X = 6.7;
  label(s, "WITH AN API", X, 1.95, 6, 0.3, { size: 11, bold: true, color: C.text2, cs: 1.5, align: "center" });
  box(s, X + 0.1, 2.35, 1.9, 0.7, { text: "our app", size: 14 });
  arrow(s, X + 2.0, 2.7, X + 3.9, 2.7, C.accent1);
  label(s, "quote page, audio", X + 2.0, 2.35, 1.9, 0.3, { size: 11, align: "center" });
  box(s, X + 3.9, 2.35, 2.0, 0.7, { text: [{ text: "provider\n" }, { text: "Google, Groq", options: { fontSize: 11, color: C.text2 } }], fill: C.accent6, line: C.accent1, size: 14 });
  label(s, "their terms: retention, location, training", X, 3.15, 6, 0.3, { size: 12, align: "center" });
  label(s, "SELF-HOSTED", X, 3.75, 6, 0.3, { size: 11, bold: true, color: C.text2, cs: 1.5, align: "center" });
  s.addShape(SH.ROUNDED_RECTANGLE, { x: X, y: 4.1, w: 6.0, h: 2.0, rectRadius: 0.08, fill: { color: C.background1 }, line: { color: C.accent1, width: 1.5, dashType: "dash" }, objectName: "Trust boundary" });
  label(s, "laptop, or AWS region Paris (EU)", X + 0.2, 4.2, 4, 0.35, { size: 13, bold: true, color: C.text1 });
  box(s, X + 0.3, 4.7, 1.9, 0.7, { text: "our app", size: 14 });
  arrow(s, X + 2.2, 5.05, X + 3.8, 5.05);
  box(s, X + 3.8, 4.7, 1.9, 0.7, { text: "our vLLM", fill: C.background2, line: HEX.light, size: 14 });
  label(s, "nothing leaves the machine or the region", X, 5.55, 6, 0.35, { size: 12, align: "center" });
}

// 21 · Security work
{
  const s = content(21, "Security and privacy", "SECURITY · SHARED RESPONSIBILITY", T("Security becomes ", "our job"));
  label(s, "As in the cloud shared-responsibility model: with an API the provider patches and protects the server; with a rented VM, we do.", M, 1.85, 12, 0.45, { size: 15, color: C.text1 });
  label(s, "WHAT OUR TERRAFORM DOES (checked in CI, never applied)", M, 2.45, 7, 0.3, { size: 11, bold: true, color: C.text2, cs: 1.2 });
  table(s, ["RISK", "WHAT THE CODE DOES"], [
    ["Someone reaches the server", "no inbound rule; access through SSM Session Manager, no SSH"],
    ["The instance role is stolen", "its only S3 rights: list, read and write the results bucket"],
    ["Results leak or get lost", "S3: public access blocked, encrypted, versioned"],
    ["Someone reads the disk", "encrypted root volume"],
    ["A forged request (SSRF) reads the credentials", "IMDSv2: a session token is required"],
    ["The bill explodes", "AWS Budgets alerts at 50 % and 100 %"],
  ], M, 2.8, 7.0, [2.6, 4.4], { size: 12, rowH: [0.3, 0.45, 0.45, 0.45, 0.45, 0.45, 0.45] });
  s.addShape(SH.ROUNDED_RECTANGLE, { x: 8.0, y: 2.45, w: 4.7, h: 3.75, rectRadius: 0.08, fill: { color: C.accent6 }, line: { color: C.accent6 }, objectName: "Weak panel" });
  label(s, "STILL WEAK", 8.25, 2.6, 4, 0.3, { size: 11, bold: true, color: C.accent1, cs: 1.5 });
  bullets(s, [
    ["", "No API key on the vLLM servers, no TLS."],
    ["", "Compose publishes the ports on every interface; k3s LoadBalancer services open a host port."],
    ["", "Updates of vLLM, CUDA drivers and images are ours."],
    ["", "IMDSv2 does not stop a pod: hop limit 2 lets pods use the instance role."],
  ], 8.25, 2.95, 4.25, 2.2, { size: 13, space: 6 });
  label(s, "FOR PRODUCTION, AT LEAST", 8.25, 4.75, 4, 0.3, { size: 11, bold: true, color: C.accent1, cs: 1.5 });
  label(s, "an API key, a reverse proxy with TLS, ports on 127.0.0.1 only. Not in our costs: the real cost is a bit higher.", 8.25, 5.05, 4.25, 1.05, { size: 13, color: C.text1, valign: "top" });
}

// 22 · Recommendations
{
  const s = content(22, "Conclusion", "CONCLUSION", T("What we ", "recommend"));
  bullets(s, [
    ["Self-host ", "when the volume is steady and the model is a commodity: transcription fits."],
    ["Use an API ", "when quality or latency matter more than unit price: extraction with a 2B model."],
    ["Use spot ", "for anything that can restart: about 3× cheaper, 1 to 2 min to restart."],
    ["Keep data in-house ", "only with self-hosting, but then security is our work."],
  ], M, 2.1, 5.7, 4.4, { size: 16 });
  table(s, ["", "AUDIO", "VISION"], [
    ["Our choice", "self-host (T4 spot)", "Gemini API"],
    ["Break-even, on-demand", "19 %", "never"],
    ["Break-even, spot", "6 %", "36 % (g5)"],
    ["Quality gap", "1 word in 148", "3 fields in 92"],
  ], 6.8, 2.1, 5.9, [2.3, 1.8, 1.8], { size: 15, highlightRow: 0, rowH: [0.35, 0.6, 0.6, 0.6, 0.6] });
}

// 23 · Limits
{
  const s = content(23, "Conclusion", "CRITICAL VIEW", T("Limits of ", "our study"));
  bullets(s, [
    ["Proxies, ", "not AWS instances. The A10G speed is assumed."],
    ["One input per task: ", "clean read speech and a generated page."],
    ["Only 3 runs ", "per condition, and the laptop heats up under load."],
    ["Prices move: ", "one snapshot (November 2026). Laptop price, lifetime and electricity tariff are assumptions."],
  ], M, 2.1, 5.7, 4.4, { size: 16 });
  table(s, ["NOT COUNTED IN THE COST", "EFFECT"], [
    ["Labor: setup, updates, on-call", "self-hosting costs more"],
    ["Redundancy, a second machine", "self-hosting costs more"],
    ["Free 100 GB egress, savings plans", "the cloud costs less"],
  ], 6.8, 2.1, 5.9, [3.4, 2.5], { size: 15, rowH: [0.35, 0.6, 0.6, 0.6] });
}

// 24 · Thanks
{
  const s = pres.addSlide({ masterName: "TITLE", sectionTitle: "Conclusion" });
  label(s, "THE END", M, 2.3, 4, 0.4, { size: 14, color: C.accent1, bold: true, cs: 3, name: "Kicker" });
  s.addText("Thank you.", { x: M, y: 2.75, w: 8, h: 1.4, fontSize: 72, bold: true, color: C.background1, margin: 0, isTextBox: true, objectName: "Title" });
  label(s, "Code, measurement records and report", M, 4.4, 8, 0.4, { size: 18, color: "D9E1E4" });
  label(s, "github.com/M-Jel/cloud-ai-cost-and-security", M, 4.85, 8, 0.45, { size: 20, color: C.accent1, bold: true,
    extra: { hyperlink: { url: "https://github.com/M-Jel/cloud-ai-cost-and-security" } } });
  label(s, "ER RABHI Ayoub · JELLOULI Mossab", M, 5.4, 8, 0.35, { size: 13, color: "9FB3B9" });
  s.addNotes(notesFor(24));
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
