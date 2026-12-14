// Runs every suite tool in Node with its sample input and checks the result blocks.
//   node seo-suite/test.js                 all tools
//   node seo-suite/test.js --cat=onpage    one category
//   node seo-suite/test.js --slug=word-counter --show   one tool, print its result
//   node seo-suite/test.js --offline       skip tools that need the network (kind F and A)
// Server calls go straight into lib/api-seo.js, so this needs internet for F and A tools.
// A tool's sample input is its field defaults, overridden by t.test (object, or array of objects).

const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const PA = require("./kit.js");
const handler = require("../lib/api-seo.js");

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const m = a.match(/^--([^=]+)(?:=(.*))?$/); return m ? [m[1], m[2] == null ? true : m[2]] : [a, true]; }));
for (const f of fs.readdirSync(path.join(__dirname, "tools")).filter((x) => x.endsWith(".js")).sort()) {
  if (args.cat && f !== args.cat + ".js") continue;
  require(path.join(__dirname, "tools", f));
}

const cache = new Map();
function call(action, params, body) {
  const key = action + JSON.stringify(params) + JSON.stringify(body || null);
  if (cache.has(key)) return cache.get(key);
  const p = new Promise((resolve) => {
    const res = { setHeader() {}, status() { return this; }, send(text) { resolve(JSON.parse(text)); } };
    Promise.resolve(handler({ method: body ? "POST" : "GET", query: Object.assign({ action }, params), body: body || undefined, headers: { "x-forwarded-for": "203.0.113.9", "user-agent": "suite-test", "x-vercel-ip-country": "US", "x-vercel-ip-city": "Test%20City" } }, res)).catch((e) => resolve({ ok: false, error: "handler threw: " + e.message }));
  });
  cache.set(key, p);
  return p;
}
const ctx = PA.makeCtx({ call, parse: (html) => new JSDOM(html).window.document, progress() {}, ai: () => Promise.resolve(null), lib: () => Promise.reject(new Error("no libs in tests")) });

const BLOCK_KEYS = ["title", "stats", "checks", "verdict", "table", "code", "text", "html", "bars", "note", "error", "csv", "download", "mime", "empty", "premium"];
function checkBlocks(result) {
  const problems = [];
  const blocks = [].concat(result).filter(Boolean);
  if (!blocks.length) problems.push("returned nothing");
  blocks.forEach((b, i) => {
    if (typeof b !== "object") return problems.push("block " + i + " is not an object");
    Object.keys(b).forEach((k) => { if (!BLOCK_KEYS.includes(k)) problems.push("block " + i + " has unknown key '" + k + "'"); });
    if (b.error) problems.push("block " + i + " is an error: " + b.error);
    if (b.stats && !(Array.isArray(b.stats) && b.stats.every((s) => Array.isArray(s) && s.length >= 2))) problems.push("block " + i + " stats must be [[label, value]]");
    if (b.stats && b.stats.some((s) => /NaN|undefined|\[object/.test(String(s[1])))) problems.push("block " + i + " stats contain NaN/undefined: " + JSON.stringify(b.stats));
    if (b.checks && !(Array.isArray(b.checks) && b.checks.every((c) => Array.isArray(c) && ["pass", "warn", "fail", "info"].includes(c[0]) && typeof c[1] === "string"))) problems.push("block " + i + " checks must be [[pass|warn|fail|info, text]]");
    if (b.verdict && !(Array.isArray(b.verdict) && ["ok", "warn", "bad"].includes(b.verdict[0]))) problems.push("block " + i + " verdict must be [ok|warn|bad, label, text]");
    if (b.table && !(Array.isArray(b.table.head) && Array.isArray(b.table.rows) && b.table.rows.every((r) => Array.isArray(r) && r.length === b.table.head.length))) problems.push("block " + i + " table rows must match head length");
    if (b.table && JSON.stringify(b.table.rows.slice(0, 50)).match(/NaN|undefined/)) problems.push("block " + i + " table contains NaN/undefined");
    if (b.code != null && typeof b.code !== "string") problems.push("block " + i + " code must be a string");
    if (b.code != null && /undefined|NaN|\[object Object\]/.test(b.code)) problems.push("block " + i + " code contains undefined/NaN/[object Object]");
    if (b.bars && !(Array.isArray(b.bars) && b.bars.every((r) => Array.isArray(r) && r.length >= 2))) problems.push("block " + i + " bars must be [[label, number]]");
    if (b.html != null && typeof b.html !== "string") problems.push("block " + i + " html must be a string");
  });
  return problems;
}

function metaProblems(t) {
  const p = [];
  if (!t.lead || t.lead.length > 175) p.push("lead missing or over 175 characters (" + (t.lead || "").length + ")");
  if (!t.guide || !(t.guide.about || []).length) p.push("guide.about missing");
  if (!t.guide || (t.guide.faq || []).length < 2) p.push("guide.faq needs at least 2 entries");
  if (/—|–/.test(JSON.stringify([t.name, t.lead, t.guide]))) p.push("copy contains an en or em dash; use commas, colons or full stops");
  (t.fields || []).forEach((f) => { if (!f.id || !f.label) p.push("field without id or label"); if (f.type === "select" && !Array.isArray(f.options)) p.push("select " + f.id + " has no options"); });
  return p;
}

function sampleValues(t, override) {
  const v = {};
  (t.fields || []).forEach((f) => { v[f.id] = f.type === "checkbox" ? !!f.value : f.type === "file" ? (f.multiple ? [] : null) : f.value == null ? "" : String(f.value); });
  return Object.assign(v, override || {});
}

const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timed out after " + ms / 1000 + " s")), ms))]);

(async () => {
  let tools = PA.tools;
  if (args.slug) tools = tools.filter((t) => t.slug === args.slug);
  if (args.offline) tools = tools.filter((t) => t.kind === "C" || t.kind === "AI");
  let pass = 0, fail = 0, custom = 0;
  const failures = [];
  for (const t of tools) {
    const problems = metaProblems(t);
    if (typeof t.mount === "function") {
      custom++;
      if (typeof t.selftest === "function") { try { const r = await withTimeout(Promise.resolve(t.selftest()), 30000); if (r !== true && r != null) problems.push("selftest: " + r); } catch (e) { problems.push("selftest threw: " + e.message); } }
    } else {
      const samples = t.test ? [].concat(t.test) : [{}];
      for (const s of samples) {
        try {
          const result = await withTimeout(Promise.resolve().then(() => t.run(sampleValues(t, s), ctx)), 90000);
          problems.push(...checkBlocks(result));
          if (args.show) console.log(JSON.stringify(result, null, 1).slice(0, Number(args.show) > 1 ? Number(args.show) : 4000));
        } catch (e) { problems.push("run threw: " + (e && e.message || e)); }
      }
    }
    if (problems.length) { fail++; failures.push(t.slug + "\n    " + problems.join("\n    ")); console.log("FAIL " + t.slug); }
    else { pass++; if (!args.quiet) console.log("ok   " + t.slug + (t.mount ? " (custom UI)" : "")); }
  }
  console.log("\n" + pass + " passed, " + fail + " failed, " + tools.length + " tools (" + custom + " custom UI)");
  if (failures.length) console.log("\nFailures:\n  " + failures.join("\n  "));
  process.exit(fail ? 1 : 0);
})();
