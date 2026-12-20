const test = require("node:test");
const assert = require("node:assert/strict");
const { JSDOM } = require("jsdom");
const PAX = require("./views.js");
require("./checks.js");
const fx = require("./test-fixtures.js");

const V = PAX.views;
const NOW = Date.parse("2026-12-15T00:00:00Z");
const frag = (html) => new JSDOM("<body>" + html + "</body>").window.document.body;
const txt = (html) => frag(html).textContent.replace(/\s+/g, " ").trim();
const SITE = { domain: "stridelab.co", registered: "2015-06-01T00:00:00Z" };
const siteView = (site) => V.site({ domain: "stridelab.co", path: "/guides/flat-feet-running-shoes", site, now: NOW });

test("site view shows the page's favicon when there is one, and a plain icon when not, never a letter tile", () => {
  const withIcon = frag(V.site({ domain: "stridelab.co", path: "/", site: SITE, now: NOW, favicon: "chrome-extension://abc/_favicon/?pageUrl=https%3A%2F%2Fstridelab.co%2F&size=32" }));
  assert.equal(withIcon.querySelector(".fav img").getAttribute("src"), "chrome-extension://abc/_favicon/?pageUrl=https%3A%2F%2Fstridelab.co%2F&size=32");
  const without = frag(siteView(SITE));
  assert.equal(without.querySelector(".fav img"), null);
  assert.ok(without.querySelector(".fav svg"));
  assert.equal(without.querySelector(".fv"), null);
  const evil = frag(V.site({ domain: "a.com", path: "/", site: SITE, now: NOW, favicon: 'x" onerror="alert(1)' }));
  assert.equal(evil.querySelectorAll("[onerror]").length, 0);
});

test("checks view says '2 to fix' and has two fix buttons with data-tool", () => {
  const html = V.checks(PAX.pageChecks(fx.doc(fx.mockupHtml()), fx.URL));
  const f = frag(html);
  assert.equal(f.querySelector("[data-tofix]").textContent, "2 to fix");
  assert.equal(f.querySelectorAll(".pill, .dot").length, 0, "no pills or coloured dots");
  const fixes = [...f.querySelectorAll("button[data-fix]")];
  assert.deepEqual(fixes.map((b) => b.getAttribute("data-fix")), ["description", "images"]);
  assert.deepEqual(fixes.map((b) => b.getAttribute("data-tool")), ["on-page-seo-checker", "image-alt-text-checker"]);
  assert.equal(f.querySelectorAll(".row").length, 7);
  assert.equal(f.querySelectorAll('.ok[aria-label="Good"]').length, 4, "passing rows get a quiet tick labelled Good");
});

test("checks view with toFix 0 shows 'All good'", () => {
  const html = V.checks({ rows: [{ id: "title", label: "Title", value: "52 characters", verdict: "good", tool: "on-page-seo-checker" }], toFix: 0 });
  assert.equal(frag(html).querySelector("[data-tofix]").textContent, "All good");
  assert.equal(frag(html).querySelectorAll("button[data-fix]").length, 0);
});

test("page content containing markup is rendered as text", () => {
  const evil = '<script>alert(1)</script><img src=x onerror="alert(2)">';
  const a = V.checks({ rows: [{ id: "schema", label: "Schema", value: evil, verdict: "good", tool: 'x" onclick="alert(3)' }, { id: "h1", label: "H1", value: evil, verdict: "fix", tool: 'x" onclick="alert(3)' }], toFix: 1 });
  const b = V.site({ domain: evil, path: evil, site: SITE, now: NOW });
  [a, b].forEach((html) => {
    const f = frag(html);
    assert.equal(f.querySelectorAll("script, img, [onerror], [onclick]").length, 0, html);
    assert.ok(f.textContent.includes("<script>alert(1)</script>"));
  });
});

test("title and description are drawn against their target range, the tick red when outside it", () => {
  const rows = [
    { id: "title", label: "Title", value: "64 characters", verdict: "fix", tool: "t", measure: { n: 64, min: 30, max: 60, scale: 90 } },
    { id: "description", label: "Description", value: "146 characters", verdict: "good", tool: "t", measure: { n: 146, min: 70, max: 160, scale: 200 } },
    { id: "h1", label: "H1", value: "1 heading", verdict: "good", tool: "t" },
  ];
  const f = frag(V.checks({ rows, toFix: 1 }));
  const r = [...f.querySelectorAll("[data-range]")];
  assert.equal(r.length, 2, "only rows with a measure get a ruler");
  assert.equal(r[0].querySelector(".bd").getAttribute("style"), "left:33.3%;width:33.3%");
  assert.equal(r[0].querySelector(".tk").getAttribute("style"), "left:71.1%");
  assert.ok(r[0].querySelector(".tk").classList.contains("neg"));
  assert.ok(!r[1].querySelector(".tk").classList.contains("neg"));
  assert.ok(txt(f.innerHTML).includes("target 30–60"));
  const over = frag(V.checks({ rows: [{ id: "title", label: "Title", value: "300 characters", verdict: "fix", tool: "t", measure: { n: 300, min: 30, max: 60, scale: 90 } }], toFix: 1 }));
  assert.equal(over.querySelector(".tk").getAttribute("style"), "left:100%", "a value past the scale sits at its end");
});

test("speed view marks each metric on Google's good, needs-work and poor bands", () => {
  const f = frag(V.speed({ status: "ok", lcp: { value: 1200, rating: "good" }, inp: { value: 132, rating: "good" }, cls: { value: 0.5, rating: "poor" } }));
  assert.deepEqual([...f.querySelectorAll(".seg .tk")].map((t) => t.getAttribute("style")), ["left:24%", "left:21.1%", "left:100%"]);
  assert.equal(f.querySelectorAll(".seg i").length, 9);
  assert.deepEqual([...f.querySelectorAll(".seg")].map((s) => [...s.querySelectorAll("i")].map((i) => i.getAttribute("style")).join(" ")),
    ["flex:50 flex:30 flex:20", "flex:32 flex:48 flex:20", "flex:32 flex:48 flex:20"], "bands are whole-number shares that fill the row");
});

test("speed view shows 2.1s, 180ms, 0.04 with Good labels", () => {
  const html = V.speed({ status: "ok", lcp: { value: 2100, rating: "good" }, inp: { value: 180, rating: "good" }, cls: { value: 0.04, rating: "good" } });
  const t = txt(html);
  ["Real-user speed", "Chrome users, last 28 days", "LCP", "2.1s", "INP", "180ms", "CLS", "0.04"].forEach((s) => assert.ok(t.includes(s), s));
  assert.equal(frag(html).querySelectorAll("em.good").length, 3);
});

test("speed view labels slow metrics and skips missing ones", () => {
  const html = V.speed({ status: "ok", lcp: { value: 4200, rating: "poor" }, inp: null, cls: { value: 0.2, rating: "ni" } });
  assert.equal(frag(html).querySelector("em.poor").textContent, "Poor");
  assert.equal(frag(html).querySelector("em.ni").textContent, "Needs work");
  assert.equal(frag(html).querySelectorAll(".cwv > div").length, 2);
});

test("speed view says the site has no data only when Chrome says so", () => {
  assert.ok(txt(V.speed({ status: "none" })).includes("No real-user data for this site yet."));
  ["error", null, undefined].forEach((s) => {
    const t = txt(V.speed(s === "error" ? { status: "error" } : s));
    assert.ok(t.includes("Speed data isn't available right now."), t);
    assert.ok(!t.includes("No real-user data"), t);
  });
});

const CAT = [
  { slug: "schema-validator", name: "Schema Validator", cat: "schema", takesUrl: true },
  { slug: "broken-link-checker", name: "Broken Link Checker", cat: "links", takesUrl: true },
  { slug: "word-counter", name: "Word Counter", cat: "content", takesUrl: false },
];

test("tool box has the search field and four quick chips", () => {
  const f = frag(V.toolBox(225));
  assert.equal(f.querySelector("input[data-tool-search]").getAttribute("placeholder"), "Search 225 tools");
  assert.deepEqual([...f.querySelectorAll("a.chip")].map((a) => a.textContent), ["Schema validator", "Broken links", "Heading map", "Redirects"]);
  assert.equal(f.querySelector(".mag"), null);
  assert.ok(f.querySelector(".search svg"), "the search field uses a line icon");
  assert.equal(f.querySelectorAll("a.chip svg").length, 4, "each quick tool has its icon");
  assert.deepEqual([...f.querySelectorAll("a.chip")].map((a) => a.getAttribute("href")),
    ["schema-validator", "broken-link-checker", "heading-extractor", "redirect-chain-checker"].map((s) => "https://passivearray.com/" + s + "/"));
});

test("tool list filters the catalogue by the query, case-insensitive", () => {
  const names = (q, limit) => [...frag(V.toolList(CAT, q, limit)).querySelectorAll("a > span")].map((a) => a.textContent);
  assert.deepEqual(names("LINK"), ["Broken Link Checker"]);
  assert.deepEqual(names("schema"), ["Schema Validator"]);
  assert.deepEqual(names(""), ["Schema Validator", "Broken Link Checker", "Word Counter"]);
  assert.deepEqual(names("", 2).length, 2);
  assert.ok(txt(V.toolList(CAT, "zzz")).includes("No tool matches"));
  assert.ok(txt(V.toolList(CAT, "<b>zzz</b>")).includes("<b>zzz</b>"));
});

test("a search says how many tools match and shows each tool's category", () => {
  const f = frag(V.toolList(CAT, "e", 0));
  assert.equal(f.querySelector("[data-count]").textContent, "3 of 3 tools");
  assert.deepEqual([...f.querySelectorAll("a > small")].map((s) => s.textContent), ["schema", "links", "content"]);
  assert.equal(frag(V.toolList(CAT, "", 0)).querySelector("[data-count]"), null, "no count without a search");
});

test("tool links open on passivearray.com in a new tab", () => {
  const a = frag(V.toolList(CAT, "word")).querySelector("a");
  assert.equal(a.getAttribute("href"), "https://passivearray.com/word-counter/");
  assert.equal(a.getAttribute("target"), "_blank");
  assert.equal(a.getAttribute("rel"), "noopener");
});

test("unreadable view has the copy and the domain form", () => {
  const html = V.unreadable();
  assert.ok(txt(html).includes("Chrome doesn't let extensions read this page."));
  assert.ok(txt(html).includes("Open any website to check it, or type a domain below to see its age."));
  assert.ok(frag(html).querySelector("form[data-domain-form] input[name=domain]"));
});

test("need-access view explains the permission and has the allow button", () => {
  const html = V.needAccess();
  assert.ok(txt(html).includes("Allow Passive Array SEO to read the pages you open"));
  assert.equal(frag(html).querySelector("button[data-allow]").textContent, "Allow on all sites");
  assert.ok(frag(html).querySelector("form[data-domain-form]"), "a domain can still be typed without the permission");
});

test("local-site view says why there are no public numbers", () => {
  const t = txt(V.localSite("localhost:3000"));
  assert.ok(t.includes("localhost:3000"));
  assert.ok(t.includes("Local and private addresses have no public data."));
  assert.ok(!frag(V.localSite("<img src=x>")).querySelector("img"));
  assert.equal(frag(V.localSite("localhost:3000")).querySelector(".fv"), null, "no letter tile");
});

test("footer does not suggest Pro data exists today", () => {
  const f = frag(V.footer());
  assert.ok(!/Pro/.test(f.textContent), f.textContent);
  assert.ok(f.textContent.includes("Free · no account needed"));
  const a = f.querySelector("a");
  assert.equal(a.textContent, "All SEO tools");
  assert.ok(a.querySelector("svg"), "an arrow icon marks the link as leaving the panel");
  assert.equal(a.getAttribute("href"), "https://passivearray.com/seo-tools/");
});

test("the site line shows only the favicon and domain: no page path, Homepage, scheme or lock", () => {
  const views = [
    V.site({ domain: "steadfast.com.bd", path: "/", scheme: "https:", site: SITE, now: NOW }),
    V.site({ domain: "a.com", path: "/", scheme: "http:", site: null, now: NOW }),
    siteView(SITE),
    V.popupSite({ domain: "stridelab.co", path: "/guides/flat-feet-running-shoes", scheme: "https:", site: SITE, now: NOW }),
    V.localSite("127.0.0.1:5178"),
  ];
  views.forEach((html) => {
    const dn = frag(html).querySelector(".dn");
    assert.equal(dn.querySelector("small"), null, dn.innerHTML);
    assert.ok(!/Homepage|flat-feet|https?\b/.test(dn.textContent), dn.textContent);
  });
});

/* ---------------------------------------------------------------- popup under the icon */

test("popup checks list only the rows that need fixing, each with its Fix button", () => {
  const rows = [
    { id: "title", label: "Title", value: "61 characters", verdict: "fix", tool: "on-page-seo-checker", measure: { n: 61, min: 30, max: 60, scale: 90 } },
    { id: "h1", label: "H1", value: "1 heading", verdict: "good", tool: "heading-extractor" },
    { id: "images", label: "Images", value: "2 of 3 without alt text", verdict: "fix", tool: "image-alt-text-checker" },
    { id: "words", label: "Words", value: "617", verdict: "", tool: "page-word-counter" },
  ];
  const f = frag(V.popupChecks({ rows, toFix: 2 }));
  assert.equal(f.querySelector("[data-tofix]").textContent, "2 to fix");
  assert.deepEqual([...f.querySelectorAll(".row .l")].map((l) => l.textContent), ["Title", "Images"]);
  assert.deepEqual([...f.querySelectorAll("button[data-fix]")].map((b) => b.getAttribute("data-tool")), ["on-page-seo-checker", "image-alt-text-checker"]);
  assert.equal(f.querySelector("[data-range]"), null, "no rulers in the popup");
  assert.equal(f.querySelectorAll(".meter i").length, 4, "the popup shows the same meter, one segment per check");
});

test("popup checks say all checks pass when nothing needs fixing", () => {
  const rows = [{ id: "h1", label: "H1", value: "1 heading", verdict: "good", tool: "t" }, { id: "words", label: "Words", value: "96", verdict: "", tool: "t" }];
  const f = frag(V.popupChecks({ rows, toFix: 0 }));
  assert.equal(f.querySelector("[data-tofix]").textContent, "All good");
  assert.equal(f.querySelectorAll(".row").length, 0);
  assert.ok(txt(f.innerHTML).includes("All 2 checks pass."));
});

test("popup speed is one line of values coloured by rating, with the panel's sentences when there is no data", () => {
  const f = frag(V.popupSpeed({ status: "ok", lcp: { value: 1000, rating: "good" }, inp: { value: 99, rating: "good" }, cls: { value: 0.3, rating: "poor" } }));
  assert.deepEqual([...f.querySelectorAll(".sline b")].map((b) => b.textContent + "/" + b.className), ["1s/good", "99ms/good", "0.3/poor"]);
  assert.ok(txt(V.popupSpeed({ status: "none" })).includes("No real-user data for this site yet."));
  assert.ok(txt(V.popupSpeed(null)).includes("Speed data isn't available right now."));
});

test("the popup's one button opens the full panel", () => {
  const b = frag(V.openPanel()).querySelector("button[data-open-panel]");
  assert.equal(b.textContent, "Open full panel");
});

/* ---------------------------------------------------------------- v3: meter, row icons, theme switch */
const MIXED = [
  { id: "title", label: "Title", value: "61 characters", verdict: "fix", tool: "t" },
  { id: "description", label: "Description", value: "125 characters", verdict: "good", tool: "t" },
  { id: "h1", label: "H1", value: "1 heading", verdict: "good", tool: "t" },
  { id: "indexable", label: "Indexable", value: "Yes", verdict: "good", tool: "t" },
  { id: "images", label: "Images", value: "All 27 have alt text", verdict: "good", tool: "t" },
  { id: "schema", label: "Schema", value: "None found", verdict: "", tool: "t" },
  { id: "words", label: "Words", value: "617", verdict: "", tool: "t" },
];

test("the checks meter has one segment per check, in row order: pass, to fix or for info, with a legend", () => {
  const f = frag(V.checks({ rows: MIXED, toFix: 1 }));
  assert.deepEqual([...f.querySelectorAll(".meter i")].map((i) => i.className), ["f", "p", "p", "p", "p", "", ""]);
  assert.deepEqual([...f.querySelectorAll(".mlegend span")].map((s) => s.textContent), ["4 pass", "1 to fix", "2 for info"]);
  assert.equal(f.querySelector(".meter").getAttribute("role"), "img");
  assert.equal(f.querySelector(".meter").getAttribute("aria-label"), "4 pass, 1 to fix, 2 for info");
  const clean = frag(V.checks({ rows: MIXED.slice(1, 5), toFix: 0 }));
  assert.deepEqual([...clean.querySelectorAll(".mlegend span")].map((s) => s.textContent), ["4 pass"], "a count of zero is left out");
});

test("each check row has its own icon in one column; a row that needs fixing is marked", () => {
  const f = frag(V.checks({ rows: MIXED, toFix: 1 }));
  const rows = [...f.querySelectorAll(".row")];
  assert.equal(rows.length, 7);
  rows.forEach((r) => assert.ok(r.querySelector(".ri svg"), r.textContent));
  assert.equal(new Set(rows.map((r) => r.querySelector(".ri svg").innerHTML)).size, 7, "seven checks, seven different icons");
  assert.deepEqual([...f.querySelectorAll(".row.fixrow .l")].map((l) => l.textContent), ["Title"]);
  const odd = frag(V.checks({ rows: [{ id: "new-check", label: "New", value: "x", verdict: "good", tool: "t" }], toFix: 0 }));
  assert.ok(odd.querySelector(".row .ri"), "an unknown check keeps the icon column, empty");
  assert.equal(odd.querySelector(".row .ri svg"), null);
});

test("the theme button names the current mode and shows its icon", () => {
  const b = (m) => frag(V.themeButton(m)).querySelector("button[data-theme-toggle]");
  assert.equal(b("auto").getAttribute("aria-label"), "Theme: Auto. Click for Light");
  assert.equal(b("light").getAttribute("aria-label"), "Theme: Light. Click for Dark");
  assert.equal(b("dark").getAttribute("aria-label"), "Theme: Dark. Click for Auto");
  assert.equal(b("dark").getAttribute("title"), "Theme: Dark");
  assert.equal(new Set(["auto", "light", "dark"].map((m) => b(m).querySelector("svg").innerHTML)).size, 3, "three modes, three icons");
  assert.equal(b("<x>").getAttribute("aria-label"), "Theme: Auto. Click for Light");
});

test("the popup's brand row has the mark, the name and the theme button", () => {
  const f = frag(V.brand("light"));
  assert.equal(f.querySelector("img").getAttribute("src"), "icons/mark.svg");
  assert.equal(f.querySelector("img").getAttribute("alt"), "");
  assert.equal(f.querySelector("b").textContent, "Passive Array SEO");
  assert.equal(f.querySelector("[data-theme-toggle]").getAttribute("title"), "Theme: Light");
});

test("the site card shows the favicon, the domain and its age only: no PA Authority, Tranco rank or referring domains", () => {
  const t = txt(siteView(SITE));
  ["stridelab.co", "Domain age", "11 yrs"].forEach((s) => assert.ok(t.includes(s), "missing: " + s + "\n" + t));
  assert.ok(!/PA Authority|Tranco|referring|PageRank/.test(t), t);
  assert.equal(frag(siteView(SITE)).querySelector(".age b").textContent, "11 yrs");
});

test("the site card without a registration date shows a dash, never 0, and a skeleton while loading", () => {
  const html = siteView({ domain: "stridelab.co", registered: null });
  assert.equal(frag(html).querySelector(".age b").textContent, "–");
  assert.ok(!/undefined|NaN|null/.test(html), html);
  const loading = frag(siteView(null));
  assert.ok(loading.querySelector(".sk"));
  assert.ok(!/\d/.test(txt(siteView(null)).replace("stridelab.co", "")));
});

test("the popup's site card is the panel's: domain and age", () => {
  const f = frag(V.popupSite({ domain: "steadfast.com.bd", site: { domain: "steadfast.com.bd", registered: null }, now: NOW }));
  assert.deepEqual([f.querySelector(".dn b").textContent, f.querySelector(".age small").textContent, f.querySelector(".age b").textContent], ["steadfast.com.bd", "Domain age", "–"]);
  assert.ok(!/PA Authority|Tranco/.test(f.textContent));
});

test("tabs are seven icons with words, and the active one is marked for screen readers too", () => {
  const f = frag(V.tabs("images"));
  const b = [...f.querySelectorAll("button[data-tab]")];
  assert.deepEqual(b.map((x) => x.textContent), ["Page", "Headings", "Links", "Images", "Schema", "Social", "Tools"]);
  assert.deepEqual(b.map((x) => x.getAttribute("data-tab")), ["page", "headings", "links", "images", "schema", "social", "tools"]);
  assert.ok(b.every((x) => x.querySelector("svg") && x.getAttribute("role") === "tab"));
  assert.equal(f.querySelector("[role=tablist]").classList.contains("itabs"), true);
  assert.equal(f.querySelector("button.on").getAttribute("data-tab"), "images");
  assert.equal(f.querySelector("button.on").getAttribute("aria-selected"), "true");
  assert.equal(f.querySelector("[data-theme-toggle]"), null, "the theme button lives in the footer now");
});

test("the footer carries the theme button", () => {
  const f = frag(V.footer("dark"));
  assert.equal(f.querySelector("[data-theme-toggle]").getAttribute("title"), "Theme: Dark");
  assert.equal(frag(V.footer()).querySelector("[data-theme-toggle]").getAttribute("title"), "Theme: Auto");
});
