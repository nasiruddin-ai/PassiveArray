/* Passive Array SEO: the popup under the toolbar icon. A quick look at the page in front of you:
   site numbers, what needs fixing, real-user speed, and a button for the full side panel.
   Clicking the icon gives the popup access to this one tab (activeTab). Markup comes from views.js. */
(function () {
  "use strict";
  var V = PAX.views;
  var $pop = document.getElementById("pop");
  var $brand = document.getElementById("brand");
  var state = { tabId: null, windowId: null, theme: PAX.theme.load(localStorage) };

  function ask(msg) { return chrome.runtime.sendMessage(msg).catch(function () { return null; }); }
  function setPart(name, html) { var el = $pop.querySelector('[data-part="' + name + '"]'); if (el) el.innerHTML = html; }
  function favicon(pageUrl) { return chrome.runtime.getURL("/_favicon/?pageUrl=" + encodeURIComponent(pageUrl) + "&size=32"); }
  var BUTTON = '<div class="act">' + V.openPanel() + "</div>";

  function render(tab) {
    state.tabId = tab.id === undefined ? null : tab.id;
    state.windowId = tab.windowId;
    var url = tab.url || "";
    if (!/^https?:\/\//i.test(url)) {
      $pop.innerHTML = '<section class="sec"><p class="strong">Chrome doesn\'t let extensions read this page.</p>' +
        '<p class="note">Open any website, then click the icon again.</p></section>' + BUTTON;
      return;
    }
    var u = new URL(url), domain = PAX.lookupDomain(url);
    $pop.innerHTML = '<div data-part="site"></div><div data-part="checks"></div><div data-part="speed"></div>' + BUTTON;

    if (domain) {
      var icon = favicon(url);
      setPart("site", V.popupSite({ domain: domain, site: null, now: Date.now(), favicon: icon }));
      ask({ type: "pax-site", domain: domain, tabId: state.tabId }).then(function (site) {
        site = site || { domain: domain, authority: null, refDomains: null, scoreVersion: null, tranco: null, registered: null };
        setPart("site", V.popupSite({ domain: domain, site: site, now: Date.now(), favicon: icon }));
      });
      setPart("speed", V.speedLoading());
      ask({ type: "pax-speed", url: url }).then(function (speed) { setPart("speed", V.popupSpeed(speed)); });
    } else {
      setPart("site", V.localSite(u.host));
    }

    chrome.scripting.executeScript({ target: { tabId: state.tabId }, func: function () { return document.documentElement.outerHTML; } }).then(function (res) {
      var html = res && res[0] && typeof res[0].result === "string" ? res[0].result : "";
      if (!html) { setPart("checks", V.noPage()); return; }
      setPart("checks", V.popupChecks(PAX.pageChecks(new DOMParser().parseFromString(html, "text/html"), url)));
    }, function () { setPart("checks", V.noPage()); });
  }

  $pop.addEventListener("click", function (e) {
    if (e.target.closest("button[data-open-panel]")) {
      // Chrome only opens the side panel inside the click itself, so the window id was read when the popup loaded.
      chrome.sidePanel.open({ windowId: state.windowId }).then(function () { window.close(); }, function () {});
      return;
    }
    var fix = e.target.closest("button[data-fix]");
    if (!fix) return;
    if (state.tabId !== null) chrome.scripting.executeScript({ target: { tabId: state.tabId }, func: paxHighlight, args: [fix.getAttribute("data-fix")] }).catch(function () {});
    chrome.tabs.create({ url: V.toolUrl(fix.getAttribute("data-tool")), active: false });
  });

  /* Theme: Auto, Light, Dark. Saved for the side panel too; its changes arrive through the storage event. */
  function setTheme(mode) {
    state.theme = mode;
    PAX.theme.apply(document.documentElement, mode);
    $brand.innerHTML = V.brand(mode);
  }
  $brand.addEventListener("click", function (e) {
    if (!e.target.closest("button[data-theme-toggle]")) return;
    var mode = PAX.theme.next(state.theme);
    PAX.theme.save(localStorage, mode);
    setTheme(mode);
    $brand.querySelector("[data-theme-toggle]").focus();
  });
  window.addEventListener("storage", function (e) { if (e.key === PAX.theme.KEY) setTheme(PAX.theme.load(localStorage)); });
  setTheme(state.theme);

  chrome.tabs.query({ active: true, currentWindow: true }).then(function (tabs) { render(tabs[0] || {}); });
})();
