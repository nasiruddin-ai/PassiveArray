const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const PAX = require("./theme.js");

const T = PAX.theme;
const read = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const store = (v) => ({ getItem: () => v, setItem() {} });

test("the theme button cycles Auto, Light, Dark and back to Auto", () => {
  assert.equal(T.next("auto"), "light");
  assert.equal(T.next("light"), "dark");
  assert.equal(T.next("dark"), "auto");
  assert.equal(T.next("purple"), "light", "an unknown value counts as Auto");
});

test("the saved theme is read back; anything else, or a storage that throws, means Auto", () => {
  assert.equal(T.load(store("dark")), "dark");
  assert.equal(T.load(store("light")), "light");
  assert.equal(T.load(store(null)), "auto");
  assert.equal(T.load(store("<b>")), "auto");
  assert.equal(T.load({ getItem() { throw new Error("blocked"); } }), "auto");
  assert.equal(T.load(null), "auto");
});

test("saving writes the one key the popup and the panel both read", () => {
  const seen = {};
  T.save({ setItem: (k, v) => { seen[k] = v; } }, "dark");
  assert.deepEqual(seen, { [T.KEY]: "dark" });
  T.save({ setItem() { throw new Error("full"); } }, "dark"); // does not throw
});

test("Light and Dark set data-theme on the page; Auto removes it so the system setting decides", () => {
  const root = new JSDOM("").window.document.documentElement;
  T.apply(root, "dark");
  assert.equal(root.getAttribute("data-theme"), "dark");
  T.apply(root, "light");
  assert.equal(root.getAttribute("data-theme"), "light");
  T.apply(root, "auto");
  assert.equal(root.hasAttribute("data-theme"), false);
});

test("panel.css has dark colours for an explicit Dark and for Auto on a dark system, but not over an explicit Light", () => {
  const css = read("panel.css");
  assert.match(css, /:root\[data-theme="dark"\]\{/);
  assert.match(css, /@media \(prefers-color-scheme:dark\)\{:root:not\(\[data-theme="light"\]\)\{/);
});

test("panel.html and popup.html load theme.js in the head, before anything is drawn", () => {
  ["panel.html", "popup.html"].forEach((f) => {
    const head = read(f).split("</head>")[0];
    assert.match(head, /<script src="theme\.js"><\/script>/, f);
  });
  assert.ok(require("./pack.js").FILES.includes("theme.js"));
});

test("the panel and the popup switch theme on click and follow each other through the storage event", () => {
  ["panel.js", "popup.js"].forEach((f) => {
    const s = read(f);
    assert.match(s, /data-theme-toggle/, f);
    assert.match(s, /addEventListener\("storage"/, f);
  });
});
