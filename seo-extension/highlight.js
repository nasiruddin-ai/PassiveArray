/* Passive Array SEO: outlines the elements a page check failed on.
   The panel injects this one function into the page (scripting.executeScript), so it must
   be self-contained: nothing outside the function body exists where it runs.
   paxHighlight("images" | "h1" | "headings" | "nofollow") outlines and returns how many; any other id only clears. */
function paxHighlight(id) {
  var MARK = "data-pax-highlight";
  var LAYER = "pax-highlight-layer";
  var doc = document;

  Array.prototype.slice.call(doc.querySelectorAll("[" + MARK + "]")).forEach(function (el) {
    el.style.outline = el.getAttribute(MARK);
    el.style.outlineOffset = el.getAttribute(MARK + "-offset") || "";
    el.removeAttribute(MARK);
    el.removeAttribute(MARK + "-offset");
  });
  var old = doc.getElementById(LAYER);
  if (old && old.parentNode) old.parentNode.removeChild(old);

  var all = function (sel) { return Array.prototype.slice.call(doc.querySelectorAll(sel)); };
  var found = [], label = function () { return ""; };
  if (id === "images") {
    found = all("img").filter(function (i) { return !i.hasAttribute("alt"); });
    label = function () { return "No alt text"; };
  } else if (id === "h1") {
    found = all("h1");
    if (found.length < 2) found = [];
    label = function () { return "H1"; };
  } else if (id === "headings") {
    found = all("h1,h2,h3,h4,h5,h6");
    label = function (el) { return el.tagName.toUpperCase(); };
  } else if (id === "nofollow") {
    var rel = function (el) { return ((el.getAttribute("rel") || "").toLowerCase().match(/\b(nofollow|sponsored|ugc)\b/) || [])[1]; };
    found = all("a[href]").filter(rel);
    label = rel;
  }
  if (!found.length || !doc.body) return 0;
  var color = id === "headings" || id === "nofollow" ? "#1F7F73" : "#B4342A"; // teal to show, red for a problem

  var layer = doc.createElement("div");
  layer.id = LAYER;
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:absolute;top:0;left:0;width:0;height:0;z-index:2147483646;pointer-events:none";
  var view = doc.defaultView || {};
  found.forEach(function (el) {
    el.setAttribute(MARK, el.style.outline || "");
    el.setAttribute(MARK + "-offset", el.style.outlineOffset || "");
    el.style.outline = "2px dashed " + color;
    el.style.outlineOffset = "3px";
    var r = el.getBoundingClientRect();
    if (!r.width && !r.height) return; // hidden: a label would land in the page's top-left corner
    var tag = doc.createElement("span");
    tag.className = "pax-highlight-label";
    tag.textContent = label(el);
    tag.style.cssText = "position:absolute;left:" + Math.max(0, r.left + (view.scrollX || 0) - 4) + "px;top:" + Math.max(0, r.top + (view.scrollY || 0) - 12) + "px;" +
      "background:" + color + ";color:#fff;font:600 11px/1.4 system-ui,sans-serif;padding:2px 8px;border-radius:6px;white-space:nowrap";
    layer.appendChild(tag);
  });
  doc.body.appendChild(layer);
  if (found[0].scrollIntoView) found[0].scrollIntoView({ block: "center", behavior: "smooth" });
  return found.length;
}
if (typeof module === "object" && module.exports) module.exports = paxHighlight;
