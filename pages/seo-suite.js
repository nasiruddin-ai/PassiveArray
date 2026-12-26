// The SEO suite: every tool in seo-suite/tools/<category>.js becomes a page at /<slug>/, and
// /seo-tools/ lists them all. Tool logic is shared with the browser: the same category file is
// loaded here for its name, fields and guide, and on the page for its run() function.
//   seo-suite/kit.js      helpers shared by build, tests and browser
//   seo-suite/engine.js   browser: form -> run() -> result blocks
//   lib/api-seo.js        server: /api/seo/<action> (through api/pro.js)
// See seo-suite/README.md for the tool contract.

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const site = require("../creator-tools/build-tools.js");
const { esc, SITE } = site;
const SUITE = path.join(__dirname, "..", "seo-suite");
const PA = require(path.join(SUITE, "kit.js"));

const CATEGORIES = [
  ["onpage", "On-page and meta tags", "Check and write the tags and content search engines read on a page."],
  ["technical", "Technical SEO and crawling", "Status codes, redirects, robots rules, sitemaps and everything a crawler meets first."],
  ["schema", "Structured data", "Generate, extract and validate JSON-LD schema markup."],
  ["keywords", "Keyword research", "Find, clean, group and map keywords without a paid data subscription."],
  ["content", "Content and writing", "Count, score, compare and tidy the words on a page."],
  ["links", "Links and authority", "Verify links, find lost pages and gauge domain strength."],
  ["domain", "Domain, DNS and hosting", "WHOIS, DNS and email records, certificates and what a site is built with."],
  ["speed", "Speed and images", "PageSpeed, Core Web Vitals, page weight and image optimisation."],
  ["local", "Local SEO", "Reviews, citations, maps and local page building blocks."],
  ["calc", "Calculators and Search Console exports", "SEO and marketing maths, plus analysis of your own Search Console data."],
  ["ai", "AI search and international", "Control AI crawlers, prepare pages for AI answers, and target other countries."],
];

for (const f of fs.readdirSync(path.join(SUITE, "tools")).filter((x) => x.endsWith(".js")).sort()) require(path.join(SUITE, "tools", f));
const TOOLS = PA.tools;
const catFile = (key) => "tools/" + key + ".js";

const KIND = {
  C: "Runs in your browser. Nothing you type is sent anywhere.",
  F: "Live check. The address is fetched by our server right now; nothing is stored.",
  A: "Live data from a free public source. Nothing is stored.",
  AI: "Built-in templates, with AI-written results when available.",
};

const CSS = `<style>
.su-form .sg-fields>div{min-width:0}
.su-form .su-check{display:flex;align-items:center;gap:8px;margin:14px 0 0;cursor:pointer;font-weight:500}
.su-form .su-check input{width:auto}
.su-form input[type=file]{padding:9px 12px}
.su-form .su-run{margin-top:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.su-form .fmsg{max-width:none;margin:0;font-size:.88rem}
.su-kind{margin-top:10px}
.su-premium{display:flex;gap:12px;align-items:flex-start;margin-top:16px;padding:14px 16px;border:1px dashed var(--teal);border-radius:12px;background:var(--soft)}
.su-card .su-premium{margin-top:0}
.su-premium>svg{flex:none;width:20px;height:20px;color:var(--teal);margin-top:1px}
.su-premium-head{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.su-premium p{margin:4px 0 0;font-size:.88rem;color:var(--muted)}
.su-pill{display:inline-block;font-size:.7rem;font-weight:700;letter-spacing:.03em;text-transform:uppercase;line-height:1.5;padding:1px 8px;border-radius:999px;background:var(--teal);color:#fff;vertical-align:middle}
.su-pill.soft{background:transparent;color:var(--teal);border:1px solid var(--teal)}
.su-locked input,.su-locked textarea,.su-locked select{opacity:.55;cursor:not-allowed}
.su-card{margin-top:16px}
.su-card p{margin:0 0 10px}.su-card p:last-child{margin-bottom:0}
.su-fix{color:var(--muted);font-size:.85rem}
.su-tablewrap{overflow-x:auto;max-height:640px;overflow-y:auto}
.su-tablewrap td{word-break:break-word;max-width:520px;vertical-align:top}
.seo-stat em{font-style:normal;font-size:.74rem}
.su-bars{display:grid;gap:6px}
.su-bar{display:grid;grid-template-columns:minmax(90px,200px) 1fr auto;gap:10px;align-items:center;font-size:.86rem}
.su-bar span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.su-bar i{height:10px;border-radius:999px;background:var(--soft);overflow:hidden}
.su-bar i b{display:block;height:100%;background:var(--teal);border-radius:999px}
.su-bar em{font-style:normal;color:var(--muted);font-variant-numeric:tabular-nums}
.su-hub-search{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--text);font:inherit;padding:12px 14px;margin-top:8px}
.su-hub h2{font-size:1.2rem;margin:0 0 4px}
.su-hub .su-cat{margin-top:16px}
.su-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.su-hub .su-grid{margin-top:14px}
.su-related{margin-top:16px}
.su-grid a{display:block;border:1px solid var(--line);border-radius:12px;padding:12px 14px;color:var(--text);background:var(--bg)}
.su-grid a:hover{border-color:var(--teal)}
.su-grid b{display:block;font-size:.95rem}
.su-grid span{display:block;font-size:.82rem;color:var(--muted);margin-top:3px}
</style>`;

function fieldHtml(f) {
  const id = "su-" + f.id;
  const label = `<label for="${id}">${esc(f.label)}${f.hint ? ` <span class="muted">(${esc(f.hint)})</span>` : ""}</label>`;
  const cls = f.half ? "" : ' class="full"';
  const ph = f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : "";
  const val = f.value == null ? "" : String(f.value);
  if (f.type === "checkbox") return `<div${cls}><label class="su-check" for="${id}"><input type="checkbox" id="${id}" name="${f.id}"${f.value ? " checked" : ""}> ${esc(f.label)}</label></div>`;
  if (f.type === "textarea") return `<div${cls}>${label}<textarea id="${id}" name="${f.id}" rows="${f.rows || 6}"${ph} spellcheck="false">${esc(val)}</textarea></div>`;
  if (f.type === "select") return `<div${cls}>${label}<select id="${id}" name="${f.id}">${f.options.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${String(v) === val ? " selected" : ""}>${esc(l)}</option>`; }).join("")}</select></div>`;
  if (f.type === "file") return `<div${cls}>${label}<input type="file" id="${id}" name="${f.id}"${f.accept ? ` accept="${esc(f.accept)}"` : ""}${f.multiple ? " multiple" : ""}></div>`;
  const type = f.type === "number" ? "number" : "text";
  const extra = f.type === "number" ? `${f.min != null ? ` min="${f.min}"` : ""}${f.max != null ? ` max="${f.max}"` : ""} step="${f.step || "any"}"` : ' autocomplete="off" spellcheck="false"';
  return `<div${cls}>${label}<input type="${type}" id="${id}" name="${f.id}" value="${esc(val)}"${ph}${f.type === "url" ? ' inputmode="url"' : ""}${extra}></div>`;
}

function exampleOf(t) {
  if (!t.button || typeof t.mount === "function") return null;
  const src = t.example || t.test;
  const s = Array.isArray(src) ? src[0] : src;
  if (!s || typeof s !== "object") return null;
  const keys = Object.keys(s);
  if (!keys.length) return null;
  const byId = Object.fromEntries((t.fields || []).map((f) => [f.id, f]));
  return keys.every((k) => byId[k] && byId[k].type !== "file") ? s : null;
}

function formHtml(t) {
  const inner = typeof t.mount === "function"
    ? `<div data-suite-custom></div><span class="fmsg" data-msg></span>`
    : `<div class="sg-fields">${(t.fields || []).map(fieldHtml).join("")}</div>
      <div class="su-run">${t.button ? `<button type="submit" class="btn" data-run>${esc(t.button)}</button>` : ""}${exampleOf(t) ? `<button type="button" class="btn ghost" data-example>Try an example</button>` : ""}<span class="fmsg" data-msg role="status"></span></div>`;
  return `<form class="card inputcard seo-form su-form" data-suite="${t.slug}" novalidate>
      ${inner}
    </form>
    <div data-suite-out></div>`;
}

const hash = (file) => crypto.createHash("md5").update(fs.readFileSync(path.join(SUITE, file))).digest("hex").slice(0, 10);
let seoToolsCss = null;
function legacyCss() {
  // The suite reuses the form, check-list, table and badge styles of the original SEO tools.
  if (seoToolsCss === null) seoToolsCss = (fs.readFileSync(path.join(__dirname, "seo-tools.js"), "utf8").match(/const CSS = `(<style>[\s\S]*?<\/style>)`/) || [])[1] || "";
  return seoToolsCss;
}

// Guide text is escaped, then a Markdown-style [text](https://...) link becomes an anchor.
// Only http(s) URLs match, so nothing else in a guide string can become markup.
function rich(str) {
  return esc(str).replace(/\[([^\]]+)\]\((https?:\/\/[^\s)"<>]+)\)/g, (m, text, url) => `<a href="${url}" rel="noopener">${text}</a>`);
}

function guideOf(t) {
  const g = t.guide || {};
  const secs = [];
  if (g.about && g.about.length) secs.push({ h: "How the " + t.name.replace(/^Free /, "") + " works", p: g.about.map(rich) });
  if (g.how && g.how.length) secs.push({ h: "How to use it", list: g.how.map(rich), ordered: true });
  (g.sections || []).forEach((s) => secs.push({
    h: s.h,
    p: (s.p || []).map(rich),
    list: s.list ? s.list.map(rich) : undefined,
    table: s.table ? { head: s.table.head, rows: s.table.rows.map((r) => r.map(rich)) } : undefined,
    after: s.after ? s.after.map(rich) : undefined,
  }));
  return { guide: secs, faq: (g.faq || []).map(([q, a]) => [q, rich(a)]), guideUpdated: t.guideUpdated, guideSources: t.guideSources, cta: false };
}

function relatedFor(t, n = 8) {
  const list = TOOLS.filter((o) => o.cat === t.cat);
  const i = list.indexOf(t), len = list.length, out = [];
  for (let k = 1; k < len && out.length < n; k++) {
    for (const idx of [i + k, i - k]) {
      const o = list[((idx % len) + len) % len];
      if (o !== t && !out.includes(o) && out.length < n) out.push(o);
    }
  }
  return out;
}

function page(t, catLabel) {
  const g = guideOf(t);
  const title = t.seoTitle || (/^free /i.test(t.name) ? t.name : "Free " + t.name);
  const body = `${legacyCss()}${CSS}
  <div class="tool-head">
    <div>
      <div class="crumbs"><a href="../">Home</a> / <a href="../seo-tools/">SEO tools</a> / ${esc(t.name)}</div>
      <div class="h1row"><h1>${esc(t.name)}</h1><span class="badge X">SEO</span></div>
      <p class="intro">${esc(t.lead)}</p>
      <p class="note su-kind">${esc(t.privacy || KIND[t.kind] || KIND.C)}</p>
    </div>
  </div>
  ${formHtml(t)}
  ${g.guide.length || g.faq.length ? site.guideHtml(g) : ""}
  <section class="card su-related"><h2>More tools in ${esc(catLabel)}</h2><div class="su-grid">${relatedFor(t).map((o) => `<a href="../${o.slug}/"><b>${esc(o.name)}</b><span>${esc(o.lead)}</span></a>`).join("")}</div><p class="note"><a href="../seo-tools/#${t.cat}">All tools in ${esc(catLabel)}</a> · <a href="../seo-tools/">All ${TOOLS.length} free SEO tools</a></p></section>`;
  const url = SITE + "/" + t.slug + "/";
  const pageLd = site.webPageLd(t.name, url, t.lead, { dateModified: site.checkedIso(t), sources: site.guideSourcesOf(t) });
  const appLd = site.toolAppLd({ name: t.name, url, description: t.lead, category: "BusinessApplication" });
  const v = (f) => `../creator-tools/suite/${f.replace(/^tools\//, "")}?v=${hash(f)}`;
  return site.shell({
    title,
    ogTitle: title,
    description: t.description || t.lead,
    path: "/" + t.slug + "/",
    active: "tools",
    body,
    // defer keeps their order and runs them after parsing, so they never hold up first paint.
    scripts: `<script defer src="${v("kit.js")}"></script><script defer src="${v(catFile(t.cat))}"></script><script defer src="${v("engine.js")}"></script>`,
    jsonld: g.faq.length ? [pageLd, appLd, site.faqLd(g.faq)] : [pageLd, appLd],
  });
}

function hubPage() {
  const groups = CATEGORIES.map(([key, label, blurb]) => ({ key, label, blurb, list: TOOLS.filter((t) => t.cat === key) })).filter((gp) => gp.list.length);
  const classic = site.WEB_TOOLS.filter(([href]) => href !== "seo-tools/");
  const item = (href, name, desc) => `<a href="${href}" data-k="${esc((name + " " + desc).toLowerCase())}"><b>${esc(name)}</b><span>${esc(desc)}</span></a>`;
  const total = TOOLS.length + classic.length;
  const body = `${CSS}
  <div class="page-head"><div class="crumbs"><a href="../">Home</a> / SEO tools</div><h1>Free SEO Tools</h1>
  <p class="lead">${total} free SEO tools in one place, with no sign-up. Most run entirely in your browser; the rest fetch live data from the page you enter or from free public sources.</p></div>
  <div class="su-hub">
    <div class="card"><label for="su-q"><b>Find a tool</b></label><input id="su-q" class="su-hub-search" type="search" placeholder="Type what you need, for example redirect, schema, keyword, DNS" autocomplete="off"><p class="note" data-su-count style="margin-top:8px"></p></div>
    <section class="card su-cat" data-su-cat><h2>Most used</h2><p class="note">The original Passive Array web tools.</p><div class="su-grid">${classic.map(([href, name, desc]) => item("../" + href, name, desc)).join("")}</div></section>
    ${groups.map((gp) => `<section class="card su-cat" data-su-cat id="${gp.key}"><h2>${esc(gp.label)}</h2><p class="note">${esc(gp.blurb)}</p><div class="su-grid">${gp.list.map((t) => item("../" + t.slug + "/", t.name, t.lead)).join("")}</div></section>`).join("\n    ")}
  </div>`;
  const script = `<script>(function(){var q=document.getElementById("su-q"),n=document.querySelector("[data-su-count]");if(!q)return;q.addEventListener("input",function(){var w=q.value.toLowerCase().split(/\\s+/).filter(Boolean),shown=0;document.querySelectorAll("[data-su-cat]").forEach(function(c){var any=0;c.querySelectorAll("a[data-k]").forEach(function(a){var k=a.getAttribute("data-k"),ok=w.every(function(x){return k.indexOf(x)>-1});a.style.display=ok?"":"none";if(ok){any++;shown++}});c.style.display=any?"":"none"});n.textContent=w.length?shown+" tool"+(shown===1?"":"s")+" match":""})})();</script>`;
  return site.shell({
    title: "Free SEO Tools: " + total + " Checkers, Generators and Calculators",
    description: total + " free SEO tools with no sign-up: status and redirect checkers, schema generators, keyword tools, DNS and WHOIS lookups, PageSpeed tests and calculators.",
    path: "/seo-tools/",
    active: "tools",
    body,
    scripts: script,
    jsonld: { "@context": "https://schema.org", "@type": "CollectionPage", name: "Free SEO Tools", url: SITE + "/seo-tools/", description: total + " free SEO tools with no sign-up.", isPartOf: { "@type": "WebSite", name: site.BRAND, url: SITE + "/" } },
  });
}

function validate() {
  const seen = new Set();
  const cats = new Set(CATEGORIES.map((c) => c[0]));
  for (const t of TOOLS) {
    const where = "seo-suite tool " + (t.slug || t.name || "?");
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.slug || "")) throw new Error(where + ": bad slug");
    if (seen.has(t.slug)) throw new Error(where + ": duplicate slug");
    seen.add(t.slug);
    if (!cats.has(t.cat)) throw new Error(where + ": unknown category " + t.cat);
    if (!t.name || !t.lead) throw new Error(where + ": name and lead are required");
    if (!KIND[t.kind]) throw new Error(where + ": kind must be C, F, A or AI");
    if (typeof t.mount !== "function" && (typeof t.run !== "function" || !Array.isArray(t.fields))) throw new Error(where + ": needs fields and run(), or mount()");
  }
}

function buildInto(dist) {
  validate();
  const labels = Object.fromEntries(CATEGORIES.map(([k, l]) => [k, l]));
  for (const t of TOOLS) {
    const dir = path.join(dist, t.slug);
    if (fs.existsSync(dir)) throw new Error("seo-suite: /" + t.slug + "/ already exists in dist; pick another slug");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), page(t, labels[t.cat]));
  }
  fs.mkdirSync(path.join(dist, "seo-tools"), { recursive: true });
  fs.writeFileSync(path.join(dist, "seo-tools", "index.html"), hubPage());

  const outDir = path.join(dist, "creator-tools", "suite");
  fs.mkdirSync(path.join(outDir, "vendor"), { recursive: true });
  fs.copyFileSync(path.join(SUITE, "kit.js"), path.join(outDir, "kit.js"));
  fs.copyFileSync(path.join(SUITE, "engine.js"), path.join(outDir, "engine.js"));
  for (const f of fs.readdirSync(path.join(SUITE, "tools")).filter((x) => x.endsWith(".js"))) fs.copyFileSync(path.join(SUITE, "tools", f), path.join(outDir, f));
  // Helper libraries loaded on demand by single tools (ctx.lib("name")).
  const vendor = { "terser.js": "terser/dist/bundle.min.js", "qrcode.js": "qrcode-generator/dist/qrcode.js" };
  for (const [name, mod] of Object.entries(vendor)) {
    const src = path.join(__dirname, "..", "node_modules", mod);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(outDir, "vendor", name));
    else console.warn("seo-suite: " + mod + " is not installed, so the tool that needs " + name + " will not work");
  }
  return TOOLS.map((t) => "/" + t.slug + "/");
}

module.exports = { buildInto, TOOLS, CATEGORIES, relatedFor, page, exampleOf, rich, guideOf };
