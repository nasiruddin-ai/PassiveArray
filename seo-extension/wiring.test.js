const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const read = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");

// panel.js, background.js and overlay.js talk to Chrome and are checked by hand in the browser.
// These tests pin the few decisions in them that a reviewer found and that must not regress.

test("Fix opens the tool in a background tab, so the user stays on the highlighted page", () => {
  assert.match(read("panel.js"), /chrome\.tabs\.create\(\{[^}]*active:\s*false/);
});

test("the Google overlay never sends the search query anywhere", () => {
  const o = read("overlay.js");
  assert.ok(!/pax-suggest|\bq:\s*query/.test(o), "overlay.js sends the query");
  assert.ok(!/pax-suggest|suggestCount/.test(read("background.js")), "background.js still handles query lookups");
});

test("the service worker caches through cacheTtl, so failures are not kept for hours", () => {
  const b = read("background.js");
  assert.match(b, /PAX\.cacheTtl\(/);
  assert.ok(!/TTL_MS\b/.test(b), "a fixed TTL bypasses cacheTtl");
});

test("a result whose lookup failed is unmarked, so a later page change retries it", () => {
  // Results are marked before the lookup so the MutationObserver does not look them up twice.
  assert.match(read("overlay.js"), /S\.unmark\(/);
});

test("the panel shows the tab's favicon from Chrome's favicon cache", () => {
  assert.match(read("panel.js"), /_favicon\/\?pageUrl=/);
  assert.ok(JSON.parse(read("manifest.json")).permissions.includes("favicon"));
});

test("the panel has no header of its own; Chrome's side panel title already names it", () => {
  assert.doesNotMatch(read("panel.html"), /class="ph"/);
});

test("clicking the icon shows the popup; the side panel no longer opens on its own", () => {
  const m = JSON.parse(read("manifest.json"));
  assert.equal(m.action.default_popup, "popup.html");
  assert.equal(m.minimum_chrome_version, "116", "sidePanel.open needs Chrome 116");
  assert.match(read("background.js"), /openPanelOnActionClick:\s*false/);
});

test("Open full panel calls sidePanel.open inside the click, with a window id read when the popup loaded", () => {
  const p = read("popup.js");
  const click = p.slice(p.indexOf("data-open-panel"));
  assert.match(click, /chrome\.sidePanel\.open\(\{\s*windowId:\s*state\.windowId\s*\}\)/);
  assert.ok(!/await|\.then\(/.test(click.slice(0, click.indexOf("sidePanel.open"))), "nothing async may run before sidePanel.open, or Chrome drops the click");
  assert.match(p, /state\.windowId\s*=\s*tab\.windowId/);
});

test("Fix in the popup opens the tool in a background tab, like the panel", () => {
  assert.match(read("popup.js"), /chrome\.tabs\.create\(\{[^}]*active:\s*false/);
});

test("popup.html loads only local scripts, the same set as the panel", () => {
  const srcs = [...read("popup.html").matchAll(/<script[^>]+src="([^"]+)"/g)].map((x) => x[1]);
  assert.deepEqual(srcs, ["theme.js", "vendor/kit.js", "format.js", "checks.js", "client.js", "views.js", "highlight.js", "popup.js"]);
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>\s*\S/.test(read("popup.html")), "no inline scripts");
  const { FILES } = require("./pack.js");
  ["popup.html", "popup.css", "popup.js"].forEach((f) => assert.ok(FILES.includes(f), f + " is not packed"));
});

test("the panel reads the page once with readPage, and the audit files are packed", () => {
  const p = read("panel.js");
  assert.match(p, /func:\s*PAX\.readPage/);
  assert.match(p, /PAX\.audit\(/);
  const { FILES } = require("./pack.js");
  ["audit.js", "audit-views.js"].forEach((f) => assert.ok(FILES.includes(f), f + " is not packed"));
});

test("CSV downloads as a file named after the site, and Copy uses the clipboard", () => {
  const p = read("panel.js");
  assert.match(p, /new Blob\(/);
  assert.match(p, /\.download\s*=/);
  assert.match(p, /navigator\.clipboard\.writeText\(/);
});

test("the theme button is clicked in the footer, and its tab row has no theme button", () => {
  const p = read("panel.js");
  assert.match(p, /\$foot\.addEventListener\("click"/);
  assert.match(p, /V\.footer\(state\.theme\)/);
});

test("Show on page toggles the same highlight off on a second click", () => {
  assert.match(read("panel.js"), /state\.hl\s*===\s*id\s*\?\s*""/);
});

test("a page image that fails to load is swapped for an empty tile, caught in the capture phase", () => {
  // error events do not bubble, so the listener on the panel only sees them with capture on.
  const p = read("panel.js");
  assert.match(p, /\$view\.addEventListener\("error",[\s\S]{0,600}replaceWith\([\s\S]{0,200}\}, true\);/);
});

test("on Google, the overlay adds the keyword bar but sends no result domains while the data API does not exist", async () => {
  const { JSDOM } = require("jsdom");
  const dom = new JSDOM(read("fixtures/serp-basic.html"), { url: "https://www.google.com/search?q=trail+running+shoes", runScripts: "outside-only" });
  const w = dom.window, sent = [];
  w.chrome = {
    runtime: { sendMessage: (m) => { sent.push(m); return Promise.resolve(null); } },
    storage: { local: { get: () => Promise.resolve({}), set: () => Promise.resolve() } },
  };
  ["../seo-suite/kit.js", "format.js", "client.js", "serp.js"].forEach((f) => w.eval(read(f)));
  assert.ok(w.PAX.serp.find(w.document).length > 0, "the fixture has results, so a lookup would happen if the line were on");
  w.eval(read("overlay.js"));
  await new Promise((r) => setTimeout(r, 20));
  w.document.body.appendChild(w.document.createElement("div")); // a page change, as "More results" makes
  await new Promise((r) => setTimeout(r, 500));
  assert.deepEqual(sent.filter((m) => m && m.type === "pax-domains"), [], "result domains were sent");
  assert.ok(w.document.querySelector('[data-pax="bar"]'), "the keyword bar is missing");
  w.close();
});
