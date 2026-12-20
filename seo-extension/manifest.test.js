const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const HERE = __dirname;
const read = (f) => fs.readFileSync(path.join(HERE, f), "utf8");
const manifest = () => JSON.parse(read("manifest.json"));
const pack = () => require("./pack.js");
const packed = () => pack().FILES.concat(pack().VENDORED.map((v) => v.to));
const sources = () => pack().FILES.filter((f) => /\.(js|html)$/.test(f));

test("manifest is MV3, named Passive Array SEO, version 0.1.0", () => {
  const m = manifest();
  assert.equal(m.manifest_version, 3);
  assert.equal(m.name, "Passive Array SEO");
  assert.equal(m.version, "0.1.0");
  assert.ok(!/youtube/i.test(m.name + " " + m.description));
  assert.ok(m.description.length <= 132, "Chrome Web Store limits the description to 132 characters");
});

test("permissions match the allowlist", () => {
  assert.deepEqual(manifest().permissions.slice().sort(), ["activeTab", "favicon", "scripting", "sidePanel", "storage"]);
});

test("host permissions are passivearray.com and google.com only", () => {
  const m = manifest();
  assert.deepEqual(m.host_permissions.slice().sort(), ["https://passivearray.com/*", "https://www.google.com/*"]);
  assert.deepEqual(m.optional_host_permissions.slice().sort(), ["http://*/*", "https://*/*"]);
});

test("every file the manifest names is in pack FILES or VENDORED", () => {
  const m = manifest();
  const named = [m.side_panel.default_path, m.background.service_worker];
  Object.values(m.icons).forEach((f) => named.push(f));
  Object.values(m.action.default_icon).forEach((f) => named.push(f));
  m.content_scripts.forEach((c) => (c.js || []).concat(c.css || []).forEach((f) => named.push(f)));
  const have = packed();
  named.forEach((f) => assert.ok(have.includes(f), f + " is named in manifest.json but not packed"));
});

test("every packed source file exists", () => {
  pack().FILES.filter((f) => !pack().GENERATED.includes(f)).forEach((f) => assert.ok(fs.existsSync(path.join(HERE, f)), f + " is missing"));
  pack().VENDORED.forEach((v) => assert.ok(fs.existsSync(path.join(HERE, v.from)), v.from + " is missing"));
});

test("no packed html or js references a remote script", () => {
  sources().forEach((f) => {
    const s = read(f);
    assert.ok(!/<script[^>]+src=["']?(https?:)?\/\//i.test(s), f + " loads a remote script");
    assert.ok(!/importScripts\(\s*["']https?:/i.test(s), f + " imports a remote script");
    assert.ok(!/\beval\s*\(|new Function\s*\(/.test(s), f + " evaluates a string as code");
  });
});

test("nothing is imported from chrome-extension or serp-extension", () => {
  sources().forEach((f) => assert.ok(!/chrome-extension\/|serp-extension\/|youtube-extension\//.test(read(f)), f + " reaches into another extension"));
  pack().VENDORED.forEach((v) => assert.ok(!/chrome-extension|serp-extension|youtube-extension/.test(v.from), v.from));
});

test("panel.html loads only local scripts, in dependency order", () => {
  const srcs = [...read("panel.html").matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(srcs, ["theme.js", "vendor/kit.js", "format.js", "checks.js", "client.js", "views.js", "audit.js", "audit-views.js", "highlight.js", "panel.js"]);
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>\s*\S/.test(read("panel.html")), "inline scripts are blocked by the extension content security policy");
});
