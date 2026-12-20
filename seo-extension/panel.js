/* Passive Array SEO: side panel wiring. Reads the active tab once per page load, then every tab
   (Page, Headings, Links, Images, Schema, Social, Tools) renders from that one read.
   The site's age and real-user speed come from the service worker. All markup comes from views.js and audit-views.js. */
(function () {
  "use strict";
  var V = PAX.views;
  var ALL_SITES = { origins: ["https://*/*", "http://*/*"] };
  var $tabs = document.getElementById("tabs");
  var $view = document.getElementById("view");
  var $foot = document.getElementById("foot");

  var state = {
    tab: "page", tabId: null, url: "", domain: null, catalogue: [], theme: PAX.theme.load(localStorage),
    load: 0,       // one per page read: answers for an older page are dropped
    view: 0,       // one per render: answers for a screen that has been replaced are dropped
    why: "loading", // "" when the page can be read, else "loading" | "unreadable" | "access"
    reading: null, // Promise of { checks, audit } or null when the page could not be read
    page: null,
    filter: { links: "all", images: "all" }, all: { links: false, images: false }, preview: "fb", hl: "",
  };

  function ask(msg) { return chrome.runtime.sendMessage(msg).catch(function () { return null; }); }
  function setPart(name, html) { var el = $view.querySelector('[data-part="' + name + '"]'); if (el) el.innerHTML = html; }
  function hasAllSites() { return chrome.permissions.contains(ALL_SITES).catch(function () { return false; }); }
  /* The favicon Chrome already has for a page, served from its own cache: nothing is fetched from the site. */
  function favicon(pageUrl) { return chrome.runtime.getURL("/_favicon/?pageUrl=" + encodeURIComponent(pageUrl) + "&size=32"); }

  function toolSection(limitWhenEmpty) {
    return '<section class="sec">' + V.toolBox(state.catalogue.length) + '<div data-tool-results data-limit="' + limitWhenEmpty + '">' +
      (limitWhenEmpty === 0 ? "" : V.toolList(state.catalogue, "", limitWhenEmpty < 0 ? 0 : limitWhenEmpty)) + "</div></section>";
  }

  /* ---------------------------------------------------------------- reading the page */
  function read(tabId, url) {
    return chrome.scripting.executeScript({ target: { tabId: tabId }, func: PAX.readPage }).then(function (res) {
      var r = res && res[0] && res[0].result;
      if (!r || typeof r.html !== "string" || !r.html) return null;
      var doc = new DOMParser().parseFromString(r.html, "text/html");
      return { checks: PAX.pageChecks(doc, url), audit: PAX.audit(doc, url, r) };
    }, function () { return null; });
  }

  /* boot: a new tab or a new page. Reads it, then shows the current tab. */
  function boot() {
    var load = ++state.load;
    state.why = "loading"; state.page = null; state.reading = null; state.hl = ""; state.all = { links: false, images: false };
    show();
    chrome.tabs.query({ active: true, currentWindow: true }).then(function (tabs) {
      if (load !== state.load) return;
      var tab = tabs[0] || {};
      state.tabId = tab.id === undefined ? null : tab.id;
      state.url = tab.url || "";
      if (!/^https?:\/\//i.test(state.url)) {
        // No URL means either a page Chrome protects, or a site we have not been allowed to read.
        hasAllSites().then(function (ok) { if (load !== state.load) return; state.why = state.url || ok ? "unreadable" : "access"; show(); });
        return;
      }
      state.domain = PAX.lookupDomain(state.url);
      state.why = "";
      state.reading = read(state.tabId, state.url).then(function (p) { if (load === state.load) state.page = p; return p; });
      show();
    });
  }

  /* ---------------------------------------------------------------- screens */
  function showSite(domain, view, pageUrl) {
    var icon = favicon(pageUrl);
    setPart("site", V.site({ domain: domain, site: null, now: Date.now(), favicon: icon }));
    ask({ type: "pax-site", domain: domain }).then(function (site) {
      if (view !== state.view) return;
      setPart("site", V.site({ domain: domain, site: site || { domain: domain, registered: null }, now: Date.now(), favicon: icon }));
    });
  }
  function showSpeed(url, view) {
    setPart("speed", V.speedLoading());
    ask({ type: "pax-speed", url: url }).then(function (speed) { if (view === state.view) setPart("speed", V.speed(speed)); });
  }

  function auditTab(a) {
    if (state.tab === "headings") return V.headingsTab(a.headings);
    if (state.tab === "links") return V.linksTab(a.links, state.filter.links, state.all.links, state.url);
    if (state.tab === "images") return V.imagesTab(a.images, state.filter.images, state.all.images);
    if (state.tab === "schema") return V.schemaTab(a.schema, a.hreflang, state.url);
    return V.socialTab(a.social, state.preview);
  }
  function markHighlight() {
    Array.prototype.forEach.call($view.querySelectorAll("button[data-hl]"), function (b) { b.classList.toggle("on", b.getAttribute("data-hl") === state.hl); });
  }

  function show() {
    var view = ++state.view;
    $tabs.innerHTML = V.tabs(state.tab);
    if (state.tab === "tools") { $view.innerHTML = (state.why ? "" : V.quickLinks(state.url)) + toolSection(-1) + V.later(); return; }
    if (state.why === "loading") { $view.innerHTML = ""; return; }
    if (state.why) { $view.innerHTML = (state.why === "access" ? V.needAccess() : V.unreadable()) + '<div data-part="site"></div><div data-part="speed"></div>'; return; }
    if (state.tab === "page") {
      $view.innerHTML = '<div data-part="site"></div><div data-part="checks"></div><div data-part="onpage"></div><div data-part="meta"></div><div data-part="speed"></div>';
      if (state.domain) { showSite(state.domain, view, state.url); showSpeed(state.url, view); }
      else setPart("site", V.localSite(new URL(state.url).host));
    } else {
      $view.innerHTML = '<section class="sec" aria-busy="true">' + V.sk(100) + V.sk(70) + V.sk(85) + "</section>";
    }
    state.reading.then(function (p) {
      if (view !== state.view) return;
      if (state.tab === "page") {
        if (!p) { setPart("checks", V.noPage()); return; }
        setPart("checks", V.checks(p.checks));
        setPart("onpage", V.onThisPage(p.audit));
        setPart("meta", V.metaCard(p.audit.meta, state.url));
      } else {
        $view.innerHTML = p ? auditTab(p.audit) : V.noPage();
        markHighlight();
      }
    });
  }

  /* A domain typed into the form on the unreadable and need-access screens. */
  function lookUpTyped(form) {
    var msg = $view.querySelector("[data-domain-msg]");
    var domain = PAX.lookupDomain(form.elements.domain.value);
    if (!domain) { if (msg) msg.textContent = "Enter a domain, for example example.com."; return; }
    if (msg) msg.textContent = "";
    var view = ++state.view;
    showSite(domain, view, "https://" + domain + "/");
    showSpeed("https://" + domain + "/", view);
  }

  /* ---------------------------------------------------------------- copy, CSV, highlight */
  function flash(button, text) {
    var label = button.lastChild, was = label.textContent;
    label.textContent = text;
    setTimeout(function () { label.textContent = was; }, 1500);
  }
  function copyText(kind) {
    if (kind === "meta") {
      return Array.prototype.map.call($view.querySelectorAll('[data-part="meta"] .kv'), function (r) { return r.querySelector(".k").textContent + ": " + r.querySelector(".v").textContent; }).join("\n");
    }
    var e = PAX.exports(state.page.audit);
    return { headings: e.headingsText, links: e.linksText, schema: e.schemaText }[kind] || "";
  }
  function download(kind) {
    var e = PAX.exports(state.page.audit);
    var text = { headings: e.headingsCsv, links: e.linksCsv, images: e.imagesCsv }[kind];
    if (!text) return;
    var href = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" })); // the BOM makes Excel read UTF-8
    var a = document.createElement("a");
    a.href = href;
    a.download = (state.domain || "page") + "-" + kind + ".csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(href); }, 1000);
  }
  function highlight(id) {
    state.hl = state.hl === id ? "" : id; // a second click on the same button clears it
    markHighlight();
    if (state.tabId !== null) chrome.scripting.executeScript({ target: { tabId: state.tabId }, func: paxHighlight, args: [state.hl] }).catch(function () {});
  }

  /* ---------------------------------------------------------------- events */
  $tabs.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-tab]");
    if (!b || b.getAttribute("data-tab") === state.tab) return;
    state.tab = b.getAttribute("data-tab");
    show();
    var now = $tabs.querySelector('[data-tab="' + state.tab + '"]');
    if (now) now.focus();
  });

  /* Theme: Auto, Light, Dark. Saved for the popup too; the popup's changes arrive through the storage event. */
  function setTheme(mode) {
    state.theme = mode;
    PAX.theme.apply(document.documentElement, mode);
    $foot.innerHTML = V.footer(state.theme);
  }
  window.addEventListener("storage", function (e) { if (e.key === PAX.theme.KEY) setTheme(PAX.theme.load(localStorage)); });
  $foot.addEventListener("click", function (e) {
    if (!e.target.closest("button[data-theme-toggle]")) return;
    var mode = PAX.theme.next(state.theme);
    PAX.theme.save(localStorage, mode);
    setTheme(mode);
    $foot.querySelector("[data-theme-toggle]").focus();
  });

  $view.addEventListener("click", function (e) {
    var t = e.target;
    var allow = t.closest("button[data-allow]");
    if (allow) { chrome.permissions.request(ALL_SITES).then(function (ok) { if (ok) boot(); }, function () {}); return; }
    var fix = t.closest("button[data-fix]");
    if (fix) {
      if (state.tabId !== null) chrome.scripting.executeScript({ target: { tabId: state.tabId }, func: paxHighlight, args: [fix.getAttribute("data-fix")] }).catch(function () {});
      chrome.tabs.create({ url: V.toolUrl(fix.getAttribute("data-tool")), active: false });
      return;
    }
    var go = t.closest("button[data-go]");
    if (go) { state.tab = go.getAttribute("data-go"); show(); return; }
    var f = t.closest("button[data-filter]");
    if (f) { state.filter[state.tab] = f.getAttribute("data-filter"); state.all[state.tab] = false; show(); return; }
    if (t.closest("button[data-more]")) { state.all[state.tab] = true; show(); return; }
    var pv = t.closest("button[data-preview]");
    if (pv) { state.preview = pv.getAttribute("data-preview"); show(); return; }
    var hl = t.closest("button[data-hl]");
    if (hl) { highlight(hl.getAttribute("data-hl")); return; }
    var copy = t.closest("button[data-copy]");
    if (copy && state.page) {
      navigator.clipboard.writeText(copyText(copy.getAttribute("data-copy"))).then(function () { flash(copy, "Copied"); }, function () { flash(copy, "Couldn't copy"); });
      return;
    }
    var csv = t.closest("button[data-csv]");
    if (csv && state.page) download(csv.getAttribute("data-csv"));
  });

  /* A page image that fails to load (moved, blocked, needs a login) shows as an empty tile, not a broken-image icon. */
  $view.addEventListener("error", function (e) {
    var img = e.target;
    if (img && img.tagName === "IMG" && (img.classList.contains("thumb") || img.classList.contains("im"))) {
      var tile = document.createElement(img.classList.contains("im") ? "div" : "span");
      tile.className = img.className + (img.classList.contains("im") ? " noimg" : "");
      if (img.classList.contains("im")) tile.textContent = "Image didn't load";
      img.replaceWith(tile);
    }
  }, true);

  $view.addEventListener("input", function (e) {
    if (!e.target.matches("input[data-tool-search]")) return;
    var box = $view.querySelector("[data-tool-results]");
    var limit = Number(box.getAttribute("data-limit"));
    var q = e.target.value.trim();
    box.innerHTML = !q && limit === 0 ? "" : V.toolList(state.catalogue, q, q ? 12 : limit < 0 ? 0 : limit);
  });

  $view.addEventListener("submit", function (e) {
    if (!e.target.matches("form[data-domain-form]")) return;
    e.preventDefault();
    lookUpTyped(e.target);
  });

  /* Follow the user: a new tab or a new page in this tab is read again, on whichever tab of the panel is open. */
  var timer = null;
  function refreshSoon() { clearTimeout(timer); timer = setTimeout(boot, 250); }
  chrome.tabs.onActivated.addListener(refreshSoon);
  chrome.tabs.onUpdated.addListener(function (tabId, change, tab) { if (tab.active && change.status === "complete") refreshSoon(); });

  $foot.innerHTML = V.footer(state.theme);
  fetch("tools.json").then(function (r) { return r.json(); }).then(function (list) { state.catalogue = Array.isArray(list) ? list : []; }, function () {}).then(boot);
})();
