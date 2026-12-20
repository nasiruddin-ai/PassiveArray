const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const fx = require("./test-fixtures.js");

// The function is injected into web pages with chrome.scripting, so it runs with nothing of ours
// around it. Rebuild it from its own source text, the way Chrome does, inside a bare jsdom window.
const source = fs.readFileSync(path.join(__dirname, "highlight.js"), "utf8");
function inject(html) {
  const dom = fx.dom(html);
  const fn = require("./highlight.js");
  // jsdom has no layout. Visible elements get a box; elements with the hidden attribute get none.
  dom.window.HTMLElement.prototype.getBoundingClientRect = function () {
    return this.hasAttribute("hidden") ? { left: 0, top: 0, width: 0, height: 0 } : { left: 40, top: 300, width: 200, height: 120 };
  };
  const run = dom.window.eval("(" + fn.toString() + ")");
  return { win: dom.window, doc: dom.window.document, run };
}
const marked = (doc) => doc.querySelectorAll("[data-pax-highlight]").length;
const labels = (doc) => [...doc.querySelectorAll(".pax-highlight-label")].map((e) => e.textContent);

test("highlight.js is one function and references no outside names", () => {
  assert.equal(typeof require("./highlight.js"), "function");
  assert.ok(!/\bPAX?\b\./.test(source), "the page has no PA or PAX");
  assert.ok(!/chrome\./.test(source), "the page has no chrome API");
});

test("outlines the four images without alt text and labels each", () => {
  const p = inject(fx.mockupHtml());
  const n = p.run("images");
  assert.equal(n, 4);
  assert.equal(marked(p.doc), 4);
  assert.deepEqual(labels(p.doc), ["No alt text", "No alt text", "No alt text", "No alt text"]);
  p.doc.querySelectorAll("[data-pax-highlight]").forEach((el) => assert.ok(el.tagName === "IMG" && !el.hasAttribute("alt")));
});

test("a second call does not stack highlights", () => {
  const p = inject(fx.mockupHtml());
  p.run("images"); p.run("images");
  assert.equal(marked(p.doc), 4);
  assert.equal(labels(p.doc).length, 4);
});

test("clearing restores the page's own outline styles", () => {
  const p = inject('<body><img src="a.png" style="outline: 1px solid blue"><img src="b.png" alt="b"></body>');
  p.run("images");
  assert.ok(p.doc.querySelector("img").style.outline.includes("dashed"));
  assert.equal(p.run("clear"), 0);
  assert.equal(marked(p.doc), 0);
  assert.equal(labels(p.doc).length, 0);
  assert.equal(p.doc.querySelector("img").style.outline, "1px solid blue");
});

test("several H1 headings are outlined, a single one is not", () => {
  const many = inject("<body><h1>a</h1><h1>b</h1></body>");
  assert.equal(many.run("h1"), 2);
  assert.deepEqual(labels(many.doc), ["H1", "H1"]);
  assert.equal(inject("<body><h1>a</h1></body>").run("h1"), 0);
});

test("a check with nothing to point at marks nothing and does not throw", () => {
  const p = inject(fx.mockupHtml());
  assert.equal(p.run("description"), 0);
  assert.equal(p.run("<script>"), 0);
  assert.equal(marked(p.doc), 0);
});

test("a hidden image is outlined but gets no label stuck in the page corner", () => {
  const p = inject('<body><img src="a.png"><img src="pixel.gif" hidden></body>');
  assert.equal(p.run("images"), 2);
  assert.equal(marked(p.doc), 2);
  assert.deepEqual(labels(p.doc), ["No alt text"]);
});

test("headings: every heading is outlined and labelled with its level", () => {
  const p = inject("<!DOCTYPE html><html><body><h1>A</h1><h2>B</h2><h4>C</h4></body></html>");
  assert.equal(p.run("headings"), 3);
  assert.deepEqual(labels(p.doc), ["H1", "H2", "H4"]);
});

test("nofollow: links marked nofollow, sponsored or ugc are outlined with their rel", () => {
  const p = inject('<!DOCTYPE html><html><body><a href="/a">a</a><a href="https://x.com" rel="nofollow">x</a><a href="https://y.com" rel="sponsored noopener">y</a><a href="https://z.com" rel="UGC">z</a></body></html>');
  assert.equal(p.run("nofollow"), 3);
  assert.deepEqual(labels(p.doc), ["nofollow", "sponsored", "ugc"]);
});

test("the same id again clears, so Show on page toggles", () => {
  const p = inject("<!DOCTYPE html><html><body><h1>A</h1></body></html>");
  p.run("headings");
  assert.equal(p.run(""), 0);
  assert.equal(marked(p.doc), 0);
  assert.equal(p.doc.querySelectorAll(".pax-highlight-label").length, 0);
});
