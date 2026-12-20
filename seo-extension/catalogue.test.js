const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const PA = require("../seo-suite/kit.js");
fs.readdirSync(path.join(__dirname, "../seo-suite/tools")).forEach((f) => require("../seo-suite/tools/" + f));
const { build } = require("./make-catalogue.js");

test("catalogue has one entry per suite tool with slug, name, cat, takesUrl", () => {
  const cat = build();
  assert.equal(cat.length, PA.tools.length);
  cat.forEach((t) => {
    assert.deepEqual(Object.keys(t), ["slug", "name", "cat", "takesUrl"]);
    assert.ok(t.slug && t.name && t.cat, JSON.stringify(t));
    assert.equal(typeof t.takesUrl, "boolean");
  });
  assert.equal(new Set(cat.map((t) => t.slug)).size, cat.length);
});

test("catalogue entry for redirect-chain-checker takes a URL, word-counter does not", () => {
  const cat = build();
  assert.equal(cat.find((t) => t.slug === "redirect-chain-checker").takesUrl, true);
  assert.equal(cat.find((t) => t.slug === "word-counter").takesUrl, false);
});

test("the quick chips and the page checks point at tools in the catalogue", () => {
  const slugs = build().map((t) => t.slug);
  ["schema-validator", "broken-link-checker", "heading-extractor", "redirect-chain-checker"].forEach((s) => assert.ok(slugs.includes(s), s));
});
