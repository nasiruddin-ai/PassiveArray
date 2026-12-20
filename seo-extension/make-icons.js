// Renders icons/mark.svg to the PNG sizes the manifest names, with headless Chrome or Edge.
// Run:  node make-icons.js      (from this folder, after changing icons/mark.svg)
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const HERE = __dirname;
const SIZES = [16, 48, 128];
const BROWSERS = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];
const browser = BROWSERS.find((b) => fs.existsSync(b));
if (!browser) { console.error("No Chrome or Edge found to render the icons."); process.exit(1); }

const svg = fs.readFileSync(path.join(HERE, "icons", "mark.svg"), "utf8");
const tmp = path.join(HERE, ".render");
fs.mkdirSync(tmp, { recursive: true });
for (const size of SIZES) {
  const html = path.join(tmp, "icon-" + size + ".html");
  fs.writeFileSync(html, "<!DOCTYPE html><style>html,body{margin:0;background:transparent}svg{display:block;width:" + size + "px;height:" + size + "px}</style>" + svg);
  const png = path.join(HERE, "icons", "icon-" + size + ".png");
  execFileSync(browser, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check",
    "--default-background-color=00000000", "--window-size=" + size + "," + size, "--screenshot=" + png, "file:///" + html.replace(/\\/g, "/").replace(/ /g, "%20")], { stdio: "ignore" });
  console.log("icons/icon-" + size + ".png");
}
fs.rmSync(tmp, { recursive: true, force: true });
