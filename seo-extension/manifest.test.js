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

/* ---- Chrome Web Store upload folder ---- */
const os = require("os");
const pngSize = (file) => { const b = fs.readFileSync(file); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; };

test("the store description promises only what ships: no PA Authority or referring domains", () => {
  const d = manifest().description;
  assert.ok(!/authority|referring/i.test(d), d);
  assert.match(d, /audit/i);
});

test("every store image in store-listing/ is the size the Chrome Web Store asks for", () => {
  const kit = pack().STORE_KIT;
  const shots = kit.filter((f) => /^screenshot-\d/.test(path.basename(f)));
  assert.ok(shots.length >= 3 && shots.length <= 5, "the store takes 1 to 5 screenshots; send at least 3");
  shots.forEach((f) => assert.deepEqual(pngSize(path.join(HERE, f)), { w: 1280, h: 800 }, f));
  assert.deepEqual(pngSize(path.join(HERE, "store-listing/promo-small-440x280.png")), { w: 440, h: 280 });
  assert.deepEqual(pngSize(path.join(HERE, "icons/icon-128.png")), { w: 128, h: 128 });
});

test("the listing text fits the store's limits and names the privacy policy URL", () => {
  const md = read("store-listing/STORE-LISTING.md");
  assert.ok(md.includes(manifest().name) && md.includes(manifest().description), "the listing repeats the manifest name and summary");
  assert.match(md, /Privacy policy URL\*\*\s*\nhttps:\/\/passivearray\.com\/\S*privacy/);
  ["activeTab", "favicon", "scripting", "sidePanel", "storage", "https://passivearray.com/*", "https://www.google.com/*", "https://*/*", "http://*/*"]
    .forEach((p) => assert.ok(md.includes(p), "no justification for " + p));
  assert.ok(!/PA Authority|Tranco|PageRank/.test(md), "the listing mentions a number the extension does not show");
});

test("buildStore writes one upload folder: the zip, the unpacked extension, the listing and the images", () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "pax-store-"));
  try {
    const dir = pack().buildStore(out, { quiet: true });
    const v = manifest().version;
    assert.equal(path.basename(dir), "passive-array-seo-v" + v);
    const zip = path.join(dir, "passive-array-seo-v" + v + ".zip");
    assert.ok(fs.statSync(zip).size > 20000, "zip is missing or tiny");
    assert.equal(fs.readFileSync(zip).readUInt32LE(0), 0x04034b50, "not a zip");
    packed().forEach((f) => assert.ok(fs.existsSync(path.join(dir, "extension", f)), "extension/ lacks " + f));
    pack().STORE_KIT.forEach((f) => assert.ok(fs.existsSync(path.join(dir, path.basename(f))), "folder lacks " + path.basename(f)));
    assert.ok(fs.existsSync(path.join(dir, "icon-128.png")));
    assert.ok(!fs.existsSync(path.join(dir, "extension", "testing")), "the test kit leaked into the upload");
  } finally { fs.rmSync(out, { recursive: true, force: true }); }
});
