// Renders the Chrome Web Store images into store-listing/ with headless Chrome:
//   screenshot-1-page.png ... screenshot-5-social.png  (1280 x 800)
//   promo-small-440x280.png                             (440 x 280)
// The panel in each picture is the real panel code running on design/panel-preview.html's sample page.
// Run after a UI change:  node store-listing/make-store-assets.js   (needs `node pack.js --vendor` once, for the fonts)

const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

const HERE = __dirname;
const CHROME = process.env.CHROME || [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((p) => fs.existsSync(p));

const SHOTS = [
  ["1", "screenshot-1-page.png", 1280, 800],
  ["2", "screenshot-2-headings.png", 1280, 800],
  ["3", "screenshot-3-links.png", 1280, 800],
  ["4", "screenshot-4-images.png", 1280, 800],
  ["5", "screenshot-5-social.png", 1280, 800],
  ["promo", "promo-small-440x280.png", 440, 280],
];

if (!CHROME) { console.error("Chrome not found. Set CHROME to its path."); process.exit(1); }
const frame = pathToFileURL(path.join(HERE, "frame.html")).href;
for (const [id, file, w, h] of SHOTS) {
  const out = path.join(HERE, file);
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
    "--virtual-time-budget=5000", "--force-device-scale-factor=1", "--window-size=" + w + "," + h,
    "--screenshot=" + out, frame + "?shot=" + id], { stdio: "ignore" });
  const b = fs.readFileSync(out);
  console.log(file + "  " + b.readUInt32BE(16) + " x " + b.readUInt32BE(20));
}
