// Packs the extension for the Chrome Web Store.
//   node pack.js            -> store/passive-array-seo-v<version>/ : the zip to upload, the unpacked
//                              extension (to load and check exactly what is uploaded), the listing
//                              text, the privacy policy text, the screenshots, promo tile and icon
//   node pack.js --vendor   -> only copy the shared files into vendor/ and write tools.json,
//                              so this folder can be loaded unpacked in chrome://extensions
// Only runtime files go in. Tests, fixtures, design files and this script stay out.
// The zip is written in plain Node so entry names use forward slashes, which the store requires.

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const HERE = __dirname;

// Runtime files that live in this folder.
const FILES = [
  "manifest.json", "background.js", "panel.html", "panel.css", "panel.js", "popup.html", "popup.css", "popup.js",
  "theme.js", "format.js", "checks.js", "client.js", "views.js", "audit.js", "audit-views.js", "highlight.js",
  "serp.js", "overlay.js", "overlay.css", "tools.json",
  "icons/icon-16.png", "icons/icon-48.png", "icons/icon-128.png", "icons/mark.svg",
];
// Files shared with the website, copied in at pack time. Never edited here.
const VENDORED = [
  { from: "../seo-suite/kit.js", to: "vendor/kit.js" },
  { from: "../assets/fonts/geist-var.woff2", to: "vendor/fonts/geist-var.woff2" },
  { from: "../assets/fonts/geist-mono-var.woff2", to: "vendor/fonts/geist-mono-var.woff2" },
];
// Files a script writes before packing.
const GENERATED = ["tools.json"];
// Store listing files copied next to the zip. The images come from store-listing/make-store-assets.js.
const STORE_KIT = [
  "store-listing/STORE-LISTING.md", "store-listing/privacy-policy.md",
  "store-listing/screenshot-1-page.png", "store-listing/screenshot-2-headings.png", "store-listing/screenshot-3-links.png",
  "store-listing/screenshot-4-images.png", "store-listing/screenshot-5-social.png", "store-listing/promo-small-440x280.png",
];

module.exports = { FILES, VENDORED, GENERATED, STORE_KIT, buildStore };

function vendor() {
  for (const v of VENDORED) {
    const to = path.join(HERE, v.to);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(path.join(HERE, v.from), to);
  }
  require("./make-catalogue.js").write();
}

/* ---- minimal ZIP writer (deflate, forward-slash names) ---- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xFFFFFFFF; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function dosTime(d) { return ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF; }
function dosDate(d) { return (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF; }

function zip(entries) {
  const locals = [], centrals = [];
  let offset = 0;
  const now = new Date();
  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, "utf8");
    const deflated = zlib.deflateRawSync(data, { level: 9 });
    const useDeflate = deflated.length < data.length;
    const body = useDeflate ? deflated : data;
    const method = useDeflate ? 8 : 0;
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6); local.writeUInt16LE(method, 8);
    local.writeUInt16LE(dosTime(now), 10); local.writeUInt16LE(dosDate(now), 12); local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(body.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(nameBuf.length, 26); local.writeUInt16LE(0, 28);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt16LE(0x0800, 8); central.writeUInt16LE(method, 10);
    central.writeUInt16LE(dosTime(now), 12); central.writeUInt16LE(dosDate(now), 14); central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(body.length, 20); central.writeUInt32LE(data.length, 24); central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt32LE(0, 38); central.writeUInt32LE(offset, 42);
    locals.push(local, nameBuf, body);
    centrals.push(central, nameBuf);
    offset += local.length + nameBuf.length + body.length;
  }
  const centralSize = centrals.reduce((a, b) => a + b.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralSize, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, ...centrals, end]);
}

/* buildStore(outRoot) -> the folder it wrote: <outRoot>/passive-array-seo-v<version>/, replaced whole each run. */
function buildStore(outRoot, opts) {
  const log = opts && opts.quiet ? () => {} : console.log;
  vendor();
  const manifest = JSON.parse(fs.readFileSync(path.join(HERE, "manifest.json"), "utf8"));
  const names = FILES.concat(VENDORED.map((v) => v.to));
  for (const f of names.concat(STORE_KIT)) if (!fs.existsSync(path.join(HERE, f))) throw new Error("Cannot pack: missing " + f);
  const base = "passive-array-seo-v" + manifest.version;
  const dir = path.join(outRoot, base);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const zipPath = path.join(dir, base + ".zip");
  fs.writeFileSync(zipPath, zip(names.map((f) => ({ name: f, data: fs.readFileSync(path.join(HERE, f)) }))));
  for (const f of names) {
    const to = path.join(dir, "extension", f);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(path.join(HERE, f), to);
  }
  for (const f of STORE_KIT) fs.copyFileSync(path.join(HERE, f), path.join(dir, path.basename(f)));
  fs.copyFileSync(path.join(HERE, "icons/icon-128.png"), path.join(dir, "icon-128.png"));
  log("Packed v" + manifest.version + " (" + names.length + " files, " + Math.round(fs.statSync(zipPath).size / 1024) + " KB) into " + dir);
  const row = (name, what) => log("  " + name.padEnd(32) + what);
  row(base + ".zip", "upload this");
  row("extension/", "the same files unpacked, to load in chrome://extensions and check");
  row("STORE-LISTING.md", "the text to paste, and a checklist to do first");
  row("privacy-policy.md", "publish at the privacy policy URL the listing names");
  STORE_KIT.filter((f) => /\.png$/.test(f)).concat(["icon-128.png"]).forEach((f) => row(path.basename(f), "store image"));
  return dir;
}

if (require.main === module) {
  if (process.argv.includes("--vendor")) {
    vendor();
    console.log("Copied " + VENDORED.length + " shared files into vendor/ and wrote tools.json. Load this folder unpacked in chrome://extensions.");
  } else {
    try { buildStore(path.join(HERE, "store")); } catch (e) { console.error(e.message); process.exit(1); }
  }
}
