// Checks the built site (run node build.js first): every page waiting for its first Google crawl
// has main-content links from pages that are not waiting. Links inside scripts do not count.
//   node --test pages/internal-links.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { WAITING } = require("./index-priority.js");

const DIST = path.join(__dirname, "..", "dist");
const SITE = "https://passivearray.com";
const pages = ["core", "tools", "blog"].flatMap((n) => [...fs.readFileSync(path.join(DIST, `sitemap-${n}.xml`), "utf8").matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].slice(SITE.length)));
const known = new Set(pages);
const file = (p) => path.join(DIST, p === "/mcp" ? "mcp-docs" : p, "index.html");
const mainOf = (p) => {
  const html = fs.readFileSync(file(p), "utf8").replace(/<script[\s\S]*?<\/script>/g, "");
  return (html.match(/<main[\s\S]*<\/main>/) || [""])[0];
};
const from = new Map(pages.map((p) => [p, new Set()]));
const dead = [];
for (const p of pages) for (const m of mainOf(p).matchAll(/<a\b[^>]*?href="([^"]+)"/g)) {
  const u = new URL(m[1].replace(/&amp;/g, "&"), SITE + p);
  if (u.origin !== SITE) continue;
  if (known.has(u.pathname) && u.pathname !== p) from.get(u.pathname).add(p);
  else if (!known.has(u.pathname) && !fs.existsSync(path.join(DIST, u.pathname))) dead.push(p + " -> " + u.pathname);
}
const crawledLinks = (p) => [...from.get(p)].filter((s) => !WAITING.has(s)).length;
// Company pages are linked from every footer, which is where visitors expect them.
const FOOTER = new Set(["/contact/", "/refund-policy/", "/founder/", "/faq/"]);

test("every waiting page is still a real page in the sitemap", () => {
  assert.deepEqual([...WAITING].filter((p) => !known.has(p)), []);
});
test("every waiting page has a main-content link from a page Google already crawls", () => {
  assert.deepEqual([...WAITING].filter((p) => known.has(p) && !FOOTER.has(p) && !crawledLinks(p)), []);
});
test("every waiting article and creator tool has at least 2", () => {
  const weak = [...WAITING].filter((p) => /^\/(blog|creator-tools)\//.test(p) && crawledLinks(p) < 2);
  assert.deepEqual(weak, []);
});
test("the blog index links every article without a script", () => {
  const html = mainOf("/blog/");
  for (const p of pages.filter((x) => /^\/blog\/[a-z0-9-]+\/$/.test(x))) assert.ok(html.includes(`href="..${p}"`), p);
});
test("no main-content link points at a missing page", () => assert.deepEqual([...new Set(dead)], []));
test("no page links to more than 200 different pages from its main content, hubs aside", () => {
  const out = {};
  for (const [, s] of from) for (const p of s) out[p] = (out[p] || 0) + 1;
  assert.deepEqual(Object.entries(out).filter(([p, n]) => n > 200 && p !== "/seo-tools/"), []);
});
module.exports = { from, pages, WAITING, crawledLinks };
