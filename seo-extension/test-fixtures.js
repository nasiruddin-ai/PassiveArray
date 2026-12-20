// Shared test pages. Not packed into the extension.
const { JSDOM } = require("jsdom");

const URL_ = "https://stridelab.co/guides/flat-feet-running-shoes";

// The page drawn in design/ui-mockup.png: 52-character title, no description, one H1,
// 18 images of which 4 have no alt attribute, three JSON-LD types.
function mockupHtml() {
  const imgs = [];
  for (let i = 0; i < 14; i++) imgs.push('<img src="/a' + i + '.jpg" alt="Shoe ' + i + '">');
  for (let i = 0; i < 4; i++) imgs.push('<img src="/b' + i + '.jpg">');
  return '<!DOCTYPE html><html><head><title>Best Running Shoes for Flat Feet in 2026 | StrideLab</title>' +
    '<link rel="canonical" href="' + URL_ + '">' +
    '<script type="application/ld+json">{"@context":"https://schema.org","@type":"Article","headline":"x"}</script>' +
    '<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"BreadcrumbList"},{"@type":"FAQPage"}]}</script>' +
    '<style>.hidden-words-in-style{color:red}</style></head><body>' +
    '<h1>Best Running Shoes for Flat Feet</h1><p>We ran 140 miles in 22 stability shoes.</p>' + imgs.join("") +
    '<script>var scriptWordsThatMustNotCount = 1;</script></body></html>';
}
const dom = (html, url) => new JSDOM(html, { url: url || URL_, runScripts: "outside-only" });
const doc = (html, url) => dom(html, url).window.document;

module.exports = { URL: URL_, mockupHtml, dom, doc };
