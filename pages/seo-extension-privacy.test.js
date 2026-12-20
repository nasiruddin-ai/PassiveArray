// The SEO extension's privacy policy page (pages/seo-extension-privacy.js). The Chrome Web Store
// listing links to it, so it must exist, sit at the address the listing names, and describe what
// the extension really sends.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const ROOT = path.join(__dirname, "..");
const page = require("./seo-extension-privacy.js");
const doc = () => new JSDOM(page.privacyPage()).window.document;
const text = () => doc().body.textContent.replace(/\s+/g, " ");

test("the page lives at /seo-extension/privacy/, the address the store listing names", () => {
  assert.equal(page.PATH, "/seo-extension/privacy/");
  assert.equal(doc().querySelector('link[rel="canonical"]').href, "https://passivearray.com/seo-extension/privacy/");
  const listing = fs.readFileSync(path.join(ROOT, "seo-extension/store-listing/STORE-LISTING.md"), "utf8");
  assert.match(listing, /Privacy policy URL\*\*\s*\nhttps:\/\/passivearray\.com\/seo-extension\/privacy\/\s/);
});

test("the page names the extension and has one h1", () => {
  const d = doc();
  assert.equal(d.querySelectorAll("h1").length, 1);
  assert.match(d.title, /Passive Array SEO/);
  assert.match(text(), /Passive Array SEO/);
});

test("it says what is sent: the domain for its age, the origin for its speed, and nothing from Google pages", () => {
  const t = text();
  assert.match(t, /domain of the site you check/i);
  assert.match(t, /origin/i);
  assert.match(t, /Chrome UX Report/);
  assert.match(t, /On Google results pages[^.]*sends nothing/i);
  assert.match(t, /page content[^.]*never/i);
  assert.ok(!/api\/data\/domains|results on a Google results page you view/i.test(t), "it still describes the switched-off result line");
});

test("it explains every permission the manifest asks for", () => {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, "seo-extension/manifest.json"), "utf8"));
  const t = text();
  m.permissions.forEach((p) => assert.ok(t.includes(p), "no line for " + p));
  m.host_permissions.concat(m.optional_host_permissions).forEach((h) => assert.ok(t.includes(h.replace("/*", "")), "no line for " + h));
});

test("build.js writes the page and lists it in the sitemap", () => {
  const b = fs.readFileSync(path.join(ROOT, "build.js"), "utf8");
  assert.match(b, /require\("\.\/pages\/seo-extension-privacy\.js"\)/);
  assert.match(b, /\["\/seo-extension\/privacy\/"\]/);
});
