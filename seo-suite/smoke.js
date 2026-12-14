// Loads every built suite page from dist/ in jsdom, with the minified scripts the build produced,
// and checks the browser engine starts: live tools must render a result on load, button tools must
// render one after submit (their sample input from t.test is typed into the form first).
//   node build.js && node seo-suite/smoke.js [--cat=onpage] [--slug=x] [--offline]
// Server calls go straight into lib/api-seo.js. Custom-UI (mount) tools are only checked for mounting.

const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const PA = require("./kit.js");
const handler = require("../lib/api-seo.js");
const DIST = path.join(__dirname, "..", "dist");
const args = Object.fromEntries(process.argv.slice(2).map((a) => { const m = a.match(/^--([^=]+)(?:=(.*))?$/); return m ? [m[1], m[2] == null ? true : m[2]] : [a, true]; }));
for (const f of fs.readdirSync(path.join(__dirname, "tools")).filter((x) => x.endsWith(".js")).sort()) require(path.join(__dirname, "tools", f));

const cache = new Map();
function api(url, opt) {
  const u = new URL(url, "https://passivearray.com");
  const m = u.pathname.match(/^\/api\/seo\/(\w+)$/);
  if (!m) return Promise.resolve({ status: 200, text: () => Promise.resolve('{"ok":false,"code":"no_key"}'), json: () => Promise.resolve({ ok: false, code: "no_key" }) });
  const body = opt && opt.body ? JSON.parse(opt.body) : undefined;
  const key = u.pathname + u.search + (opt && opt.body || "");
  if (!cache.has(key)) cache.set(key, new Promise((resolve) => {
    const res = { setHeader() {}, status() { return this; }, send(t) { resolve(t); } };
    Promise.resolve(handler({ method: body ? "POST" : "GET", query: Object.assign({ action: m[1] }, Object.fromEntries(u.searchParams)), body, headers: { "x-forwarded-for": "203.0.113.9" } }, res)).catch((e) => resolve(JSON.stringify({ ok: false, error: e.message })));
  }));
  return cache.get(key).then((t) => ({ status: 200, text: () => Promise.resolve(t), json: () => Promise.resolve(JSON.parse(t)) }));
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function check(t) {
  const html = fs.readFileSync(path.join(DIST, t.slug, "index.html"), "utf8");
  const errors = [];
  const vc = new VirtualConsole();
  vc.on("jsdomError", (e) => errors.push("script error: " + (e.detail && e.detail.message || e.message)));
  const dom = new JSDOM(html.replace(/<script[^>]*src="[^"]*(?:site\.js|googletagmanager|gtag)[^"]*"[^>]*><\/script>/g, ""), { runScripts: "outside-only", virtualConsole: vc, url: "https://passivearray.com/" + t.slug + "/", pretendToBeVisual: true });
  const w = dom.window;
  w.fetch = api;
  w.HTMLCanvasElement.prototype.getContext = () => null;
  w.Element.prototype.scrollIntoView = () => {};
  // Vendored libraries are loaded on demand with a script tag; jsdom does not fetch them, so run the built file here.
  const append = w.document.head.appendChild.bind(w.document.head);
  w.document.head.appendChild = (el) => {
    const m = el && el.tagName === "SCRIPT" && /creator-tools\/suite\/vendor\/([\w.-]+\.js)/.exec(el.src || "");
    if (!m) return append(el);
    setTimeout(() => { try { w.eval(fs.readFileSync(path.join(DIST, "creator-tools", "suite", "vendor", m[1]), "utf8")); if (el.onload) el.onload(); } catch (e) { errors.push(m[1] + " threw: " + e.message); if (el.onerror) el.onerror(); } }, 0);
    return el;
  };
  for (const m of html.matchAll(/<script src="\.\.\/creator-tools\/suite\/([\w.-]+)\?v=[^"]*"><\/script>/g)) {
    try { w.eval(fs.readFileSync(path.join(DIST, "creator-tools", "suite", m[1]), "utf8")); } catch (e) { errors.push(m[1] + " threw: " + e.message); }
  }
  const form = w.document.querySelector("[data-suite]"), out = w.document.querySelector("[data-suite-out]"), msg = w.document.querySelector("[data-msg]");
  if (!form || !out) return ["page has no suite form"];
  if (typeof t.mount === "function") { await sleep(30); if (!form.querySelector("[data-suite-custom]").children.length) errors.push("custom UI did not mount" + (msg && msg.textContent ? ": " + msg.textContent : "")); return errors; }
  const sample = [].concat(t.test || [{}])[0];
  if (t.button) {
    for (const [k, v] of Object.entries(sample)) {
      const el = form.elements[k];
      if (!el || (v && typeof v === "object")) continue; // file inputs cannot be filled in jsdom
      if (el.type === "checkbox") el.checked = !!v; else el.value = String(v);
    }
    if (Object.values(sample).some((v) => v && typeof v === "object")) return errors; // needs an uploaded file
    form.dispatchEvent(new w.Event("submit", { cancelable: true, bubbles: true }));
  }
  for (let i = 0; i < 900 && !out.children.length && !(msg && /bad/.test(msg.className)); i++) await sleep(100);
  if (!out.children.length) errors.push("no result rendered" + (msg && msg.textContent ? " (message: " + msg.textContent + ")" : ""));
  else if (/undefined|NaN|\[object Object\]/.test(out.textContent)) errors.push("rendered output contains undefined/NaN/[object Object]");
  w.close();
  return errors;
}

(async () => {
  let tools = PA.tools;
  if (args.cat) tools = tools.filter((t) => t.cat === args.cat);
  if (args.slug) tools = tools.filter((t) => t.slug === args.slug);
  if (args.offline) tools = tools.filter((t) => t.kind === "C" || t.kind === "AI");
  let fail = 0;
  for (const t of tools) {
    let errors;
    try { errors = await check(t); } catch (e) { errors = ["smoke check threw: " + e.message]; }
    if (errors.length) { fail++; console.log("FAIL " + t.slug + "\n    " + errors.join("\n    ")); }
    else if (!args.quiet) console.log("ok   " + t.slug);
  }
  console.log("\n" + (tools.length - fail) + " passed, " + fail + " failed, " + tools.length + " pages");
  process.exit(fail ? 1 : 0);
})();
