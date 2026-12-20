/* Serves the hand-test kit at http://127.0.0.1:5178/ for testing the extension in Chrome.
   Run: node testing/serve.js   (from seo-extension/). Stop with Ctrl+C.
   Only files in this folder are served, and only to this computer. */
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 5178;
const DIR = __dirname;
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml" };

/* resolve(urlPath) -> absolute path of a servable file in this folder, or null. */
function resolve(urlPath) {
  let p;
  try { p = decodeURIComponent(String(urlPath).split(/[?#]/)[0]); } catch (e) { return null; }
  if (p === "/") p = "/index.html";
  const file = path.join(DIR, path.normalize(p));
  if (path.dirname(file) !== DIR || !TYPES[path.extname(file)] || !fs.existsSync(file)) return null;
  return file;
}

if (require.main === module) {
  http.createServer((req, res) => {
    const file = resolve(req.url);
    if (!file) { res.writeHead(404, { "Content-Type": "text/plain" }); res.end("Not found"); return; }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)], "Cache-Control": "no-store" });
    fs.createReadStream(file).pipe(res);
  }).listen(PORT, "127.0.0.1", () => {
    console.log("Hand test running. Open http://127.0.0.1:5178/ in Chrome. Ctrl+C stops it.");
  });
}

module.exports = { resolve, PORT };
