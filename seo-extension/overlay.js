/* Passive Array SEO: Google results overlay. Adds one line under each organic result and a
   keyword bar above them. Finding results and building markup is serp.js; the numbers come
   from the service worker, because a content script cannot call passivearray.com itself.
   Only the result domains are sent. The search query stays in the page. */
(function () {
  "use strict";
  if (typeof PAX === "undefined" || !PAX.serp) return;
  var S = PAX.serp;

  function ask(msg) {
    try { return chrome.runtime.sendMessage(msg).catch(function () { return null; }); }
    catch (e) { return Promise.resolve(null); } // the extension was reloaded under this page
  }

  function addLines() {
    var results = S.find(document);
    if (!results.length) return;
    results.forEach(S.mark);
    var domains = results.map(function (r) { return r.domain; }).filter(function (d, i, a) { return a.indexOf(d) === i; });
    ask({ type: "pax-domains", list: domains }).then(function (map) {
      results.forEach(function (r) {
        var html = S.line(map && map[r.domain]);
        if (!html) { S.unmark(r); return; } // lookup failed: the next page change tries again
        if (r.el.isConnected) r.el.insertAdjacentHTML("beforeend", html);
      });
    });
  }

  function addBar() {
    var p = new URLSearchParams(location.search);
    var query = S.query(location.search);
    var rso = document.querySelector("#rso");
    // Web results only: tbm and udm mark the image, video, news and shopping tabs.
    if (!query || !rso || p.get("tbm") || (p.get("udm") && p.get("udm") !== "14")) return;
    chrome.storage.local.get("barHidden").then(function (s) {
      if (s.barHidden || document.querySelector('[data-pax="bar"]') || !rso.isConnected) return;
      rso.insertAdjacentHTML("beforebegin", S.bar({ query: query }));
    }, function () {});
  }

  document.addEventListener("click", function (e) {
    var hide = e.target && e.target.closest && e.target.closest("[data-pax-hide]");
    if (!hide) return;
    var bar = hide.closest('[data-pax="bar"]');
    if (bar) bar.remove();
    chrome.storage.local.set({ barHidden: true }).catch(function () {});
  });

  addLines();
  addBar();

  // "More results" and continuous scroll add cards later.
  var timer = null;
  var root = document.querySelector("#search") || document.body;
  new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(addLines, 400); }).observe(root, { childList: true, subtree: true });
})();
