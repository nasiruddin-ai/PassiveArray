/* The hand-test kit in testing/. The checklist (testing/index.html) tells the tester what the panel
   should show on each test page. These tests run the real page checks on those pages, so the
   checklist cannot promise a result the extension does not give. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const PAX = require("./checks.js");

const DIR = path.join(__dirname, "testing");
const ORIGIN = "http://127.0.0.1:5178/";
const parse = (file) => new JSDOM(fs.readFileSync(path.join(DIR, file), "utf8")).window.document;
const checklist = parse("index.html");
const tables = [...checklist.querySelectorAll("table[data-page]")];

test("the checklist has an expected-results table for the broken page and the clean page", () => {
  assert.deepEqual(tables.map((t) => t.getAttribute("data-page")).sort(), ["broken.html", "clean.html"]);
});

for (const table of tables) {
  const page = table.getAttribute("data-page");
  test(`every expected result for ${page} is what the panel will show`, () => {
    const got = PAX.pageChecks(parse(page), ORIGIN + page);
    const want = [...table.querySelectorAll("tr[data-check]")].map((tr) => ({
      id: tr.getAttribute("data-check"), value: tr.getAttribute("data-value"), verdict: tr.getAttribute("data-verdict"),
    }));
    assert.deepEqual(want, got.rows.map((r) => ({ id: r.id, value: r.value, verdict: r.verdict })));
    // What the table shows the tester must be what the attributes say.
    for (const tr of table.querySelectorAll("tr[data-check]")) {
      assert.equal(tr.querySelector("[data-show=value]").textContent, tr.getAttribute("data-value"));
    }
    assert.equal(table.getAttribute("data-to-fix"), String(got.toFix));
  });
}

test("the broken page plants a hidden image and a noscript image, so the review fixes get checked by hand", () => {
  const doc = parse("broken.html");
  assert.ok(doc.querySelector('noscript')?.innerHTML.includes("<img"), "no <noscript> image");
  assert.ok([...doc.querySelectorAll("img:not([alt])")].some((i) => /display:\s*none/.test(i.getAttribute("style") || "")), "no hidden image without alt");
  assert.equal(doc.querySelectorAll("h1").length, 2);
});

test("the test server serves only the testing folder", () => {
  const { resolve } = require("./testing/serve.js");
  assert.equal(resolve("/"), path.join(DIR, "index.html"));
  assert.equal(resolve("/broken.html?x=1"), path.join(DIR, "broken.html"));
  assert.equal(resolve("/../manifest.json"), null);
  assert.equal(resolve("/%2e%2e/manifest.json"), null);
  assert.equal(resolve("/nothing.html"), null);
});

test("the test kit is not packed into the store zip", () => {
  const { FILES } = require("./pack.js");
  assert.ok(FILES.every((f) => !f.startsWith("testing/") && f !== "handtest.test.js"));
});

/* The tab steps promise counts (headings, links, images, schema). Each promise carries
   data-audit="<path into PAX.audit()>" and data-value, and must match the real audit of that page. */
test("every tab count the checklist promises is what the audit gives on that page", () => {
  global.PA = global.PA || require("./vendor/kit.js");
  require("./audit.js");
  const promises = [...checklist.querySelectorAll("[data-audit]")];
  assert.ok(promises.length >= 8, "the checklist promises tab counts for both test pages");
  for (const el of promises) {
    const page = el.closest("[data-audit-page]").getAttribute("data-audit-page");
    const doc = new JSDOM(fs.readFileSync(path.join(DIR, page), "utf8"), { url: ORIGIN + page }).window.document;
    const a = global.PAX.audit(doc, ORIGIN + page, null);
    const got = el.getAttribute("data-audit").split(".").reduce((o, k) => (o == null ? o : o[k]), a);
    assert.equal(String(got), el.getAttribute("data-value"), `${page} ${el.getAttribute("data-audit")}`);
    assert.ok(el.textContent.includes(el.getAttribute("data-value")), `the tester reads ${el.getAttribute("data-value")} for ${el.getAttribute("data-audit")}`);
  }
});

test("the checklist no longer mentions PA Authority, Tranco or the toolbar badge", () => {
  const text = checklist.body.textContent;
  for (const gone of ["PA Authority", "Tranco", "badge", "Keywords"]) assert.ok(!text.includes(gone), gone);
});
