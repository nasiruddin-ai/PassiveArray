/* Passive Array SEO suite: browser engine. Wires the form the build printed for a tool to that
   tool's run(values, ctx) and renders the blocks it returns. Tool logic lives in suite/<category>.js. */
(function () {
  "use strict";
  var PA = window.PA;
  var form = document.querySelector("[data-suite]");
  if (!PA || !form) return;
  var slug = form.getAttribute("data-suite");
  var tool = PA.tools.filter(function (t) { return t.slug === slug; })[0];
  if (!tool) return;
  var esc = PA.esc;
  var out = document.querySelector("[data-suite-out]");
  var msg = form.querySelector("[data-msg]");
  var btn = form.querySelector("[data-run]");
  var root = document.body.getAttribute("data-root") || "/";
  var blocksData = [];

  function say(text, kind) { if (msg) { msg.textContent = text || ""; msg.className = "fmsg" + (kind ? " " + kind : ""); } }

  /* ------------------------------------------------------------------ ui helpers (also used by custom tools) */
  var ui = PA.ui = {
    msg: say,
    copy: function (text, el) {
      var done = function () { if (el) { var old = el.textContent; el.textContent = "Copied"; setTimeout(function () { el.textContent = old; }, 1400); } };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
      else { var ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) {} ta.remove(); }
    },
    download: function (name, data, mime) {
      var blob = data instanceof Blob ? data : new Blob([data], { type: mime || "text/plain;charset=utf-8" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    },
    render: function (result) { render(result); },
    readText: function (file) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result)); }; r.onerror = function () { rej(new Error("Could not read " + file.name)); }; r.readAsText(file); }); },
    readDataUrl: function (file) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result)); }; r.onerror = function () { rej(new Error("Could not read " + file.name)); }; r.readAsDataURL(file); }); },
    loadImage: function (src) { return new Promise(function (res, rej) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { rej(new Error("That file is not an image the browser can open.")); }; i.src = src; }); },
  };

  /* ------------------------------------------------------------------ rendering */
  function cell(c) {
    if (c == null) return "";
    if (typeof c === "object") {
      if (c.html != null) return c.html;
      if (c.href) return '<a href="' + esc(c.href) + '" target="_blank" rel="noopener nofollow">' + esc(c.text != null ? c.text : c.href) + "</a>";
      if (c.badge) return '<span class="seo-badge ' + esc(c.badge) + '">' + esc(c.text) + "</span>";
      return esc(c.text != null ? c.text : "");
    }
    return esc(c);
  }
  function plain(c) { return c == null ? "" : typeof c === "object" ? String(c.text != null ? c.text : c.href || "") : String(c); }

  /* ------------------------------------------------------------------ premium features */
  var LOCK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  function premiumHtml(title, text) {
    return '<div class="su-premium">' + LOCK_SVG + '<div><div class="su-premium-head"><b>' + esc(title) + '</b><span class="su-pill">Premium</span><span class="su-pill soft">Coming soon</span></div><p>' + esc(text) + "</p></div></div>";
  }

  function blockHtml(b, i) {
    var h = "", actions = "";
    if (b.error) return '<section class="card su-card"><div class="seo-verdict"><span class="seo-badge bad">Problem</span><span>' + esc(b.error) + "</span></div></section>";
    if (b.code != null) actions += '<button type="button" class="btn" data-su-copy="' + i + '">Copy</button>' + (b.download ? '<button type="button" class="btn ghost" data-su-dl="' + i + '">Download ' + esc(b.download) + "</button>" : "");
    if (b.table && b.csv) actions += '<button type="button" class="btn ghost" data-su-csv="' + i + '">Download CSV</button><button type="button" class="btn ghost" data-su-copytable="' + i + '">Copy</button>';
    if (b.title || actions) h += '<div class="seo-head-row">' + (b.title ? '<h2 class="seo-h">' + esc(b.title) + "</h2>" : "<span></span>") + (actions ? '<div class="seo-actions">' + actions + "</div>" : "") + "</div>";
    if (b.premium) h += premiumHtml(b.premium[0], b.premium[1]);
    if (b.verdict) h += '<div class="seo-verdict"><span class="seo-badge ' + esc(b.verdict[0]) + '">' + esc(b.verdict[1]) + "</span><span>" + esc(b.verdict[2] || "") + "</span></div>";
    if (b.stats) h += '<div class="seo-stats">' + b.stats.map(function (s) { return '<div class="seo-stat"><b>' + esc(s[1]) + "</b><span>" + esc(s[0]) + (s[2] ? '<br><em>' + esc(s[2]) + "</em>" : "") + "</span></div>"; }).join("") + "</div>";
    if (b.checks) h += '<ul class="seo-checks">' + b.checks.map(function (c) { return '<li class="' + esc(c[0]) + '"><i></i><span>' + esc(c[1]) + (c[2] ? '<br><span class="su-fix">' + esc(c[2]) + "</span>" : "") + "</span></li>"; }).join("") + "</ul>";
    if (b.text != null) h += [].concat(b.text).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
    if (b.html != null) h += b.html;
    if (b.bars) {
      var max = Math.max.apply(null, b.bars.map(function (r) { return Number(r[1]) || 0; }).concat([1]));
      h += '<div class="su-bars">' + b.bars.map(function (r) { return '<div class="su-bar"><span>' + esc(r[0]) + '</span><i><b style="width:' + Math.max(1, ((Number(r[1]) || 0) / max) * 100).toFixed(1) + '%"></b></i><em>' + esc(r[2] != null ? r[2] : PA.fmt(r[1])) + "</em></div>"; }).join("") + "</div>";
    }
    if (b.table) {
      var rows = b.table.rows || [], cap = b.table.max || 500;
      h += rows.length ? '<div class="su-tablewrap"><table class="seo-tbl"><thead><tr>' + b.table.head.map(function (x) { return "<th>" + esc(x) + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.slice(0, cap).map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + cell(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>" + (rows.length > cap ? '<p class="note">Showing the first ' + cap + " of " + PA.fmt(rows.length) + " rows. The download has all of them.</p>" : "") : '<p class="note">' + esc(b.empty || "Nothing to show.") + "</p>";
    }
    if (b.code != null) h += '<pre class="sg-out">' + esc(b.code) + "</pre>";
    if (b.note) h += '<p class="note">' + esc(b.note) + "</p>";
    return '<section class="card su-card">' + h + "</section>";
  }

  function render(result) {
    if (!out) return;
    if (result == null) { out.innerHTML = ""; blocksData = []; return; }
    blocksData = [].concat(result).filter(Boolean);
    out.innerHTML = blocksData.map(blockHtml).join("");
  }

  if (out) out.addEventListener("click", function (e) {
    var t = e.target.closest("[data-su-copy],[data-su-dl],[data-su-csv],[data-su-copytable]");
    if (!t) return;
    var get = function (a) { return blocksData[+t.getAttribute(a)]; }, b;
    if ((b = t.hasAttribute("data-su-copy") && get("data-su-copy"))) ui.copy(String(b.code), t);
    else if ((b = t.hasAttribute("data-su-dl") && get("data-su-dl"))) ui.download(b.download, String(b.code), b.mime);
    else if ((b = t.hasAttribute("data-su-csv") && get("data-su-csv"))) ui.download(typeof b.csv === "string" ? b.csv : slug + ".csv", "﻿" + PA.csv([b.table.head].concat(b.table.rows)), "text/csv;charset=utf-8");
    else if ((b = t.hasAttribute("data-su-copytable") && get("data-su-copytable"))) ui.copy([b.table.head].concat(b.table.rows).map(function (r) { return r.map(plain).join("\t"); }).join("\n"), t);
  });

  /* ------------------------------------------------------------------ server calls */
  var ctx = PA.makeCtx({
    call: function (action, params, body) {
      var qs = Object.keys(params || {}).map(function (k) { return encodeURIComponent(k) + "=" + encodeURIComponent(params[k]); }).join("&");
      var opt = body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {};
      return fetch("/api/seo/" + action + (qs ? "?" + qs : ""), opt).then(function (r) {
        return r.text().then(function (t) { try { return JSON.parse(t); } catch (e) { return { ok: false, error: r.status === 504 ? "That took too long. Try again or try a smaller job." : "The server sent an unexpected reply (" + r.status + ")." }; } });
      }, function () { return { ok: false, error: "No connection to the server. Check your internet and try again." }; });
    },
    parse: function (html) { return new DOMParser().parseFromString(html, "text/html"); },
    progress: function (m) { say(m); },
    ai: function (action, inputs) {
      if (ctx.features && !ctx.features.ai) return Promise.resolve(null);
      return fetch("/creator-tools/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: action, inputs: inputs }) }).then(function (r) { return r.json(); }).then(function (d) { return d && d.ok ? d.result : null; });
    },
    lib: function (name) {
      return new Promise(function (res, rej) {
        var id = "su-lib-" + name, ex = document.getElementById(id);
        if (ex) return ex.getAttribute("data-ready") ? res() : ex.addEventListener("load", function () { res(); });
        var s = document.createElement("script");
        s.id = id; s.src = root + "creator-tools/suite/vendor/" + name + ".js";
        s.onload = function () { s.setAttribute("data-ready", "1"); res(); };
        s.onerror = function () { rej(new Error("A helper script could not be loaded. Reload the page and try again.")); };
        setTimeout(function () { if (!s.getAttribute("data-ready")) rej(new Error("A helper script took too long to load. Reload the page and try again.")); }, 15000);
        document.head.appendChild(s);
      });
    },
  });

  // Which paid features this site has switched on. Unknown means locked.
  var PREMIUM = [].concat(tool.premium || []);
  if (tool.kind === "AI") PREMIUM.push({ feature: "ai", title: "AI writing", text: "Results written by AI for your exact input. Until it opens, this tool runs free with results built from proven templates." });
  var featuresReady = fetch("/api/seo/features").then(function (r) { return r.json(); }).then(function (d) { return (d && d.features) || {}; }, function () { return {}; });
  featuresReady.then(function (f) {
    ctx.features = f;
    PREMIUM.forEach(function (p) {
      if (f[p.feature]) return;
      (p.fields || []).forEach(function (id) {
        var el = form.elements[id];
        if (!el) return;
        el.value = ""; el.disabled = true; el.setAttribute("placeholder", "Premium feature, coming soon");
        if (el.parentNode && el.parentNode.classList) el.parentNode.classList.add("su-locked");
        var lab = form.querySelector('label[for="su-' + id + '"]');
        if (lab) lab.insertAdjacentHTML("beforeend", ' <span class="su-pill">Premium</span>');
      });
      var box = document.createElement("div");
      box.innerHTML = premiumHtml(p.title, p.text);
      var row = form.querySelector(".su-run");
      if (row) form.insertBefore(box.firstChild, row); else form.appendChild(box.firstChild);
    });
  });

  /* ------------------------------------------------------------------ custom-UI tools */
  if (typeof tool.mount === "function") {
    try { tool.mount(form.querySelector("[data-suite-custom]") || form, ctx, ui); } catch (e) { say(e.message || "This tool could not start.", "bad"); }
    return;
  }

  /* ------------------------------------------------------------------ form tools */
  function values() {
    var v = {}, pending = [];
    (tool.fields || []).forEach(function (f) {
      var el = form.elements[f.id];
      if (!el) return;
      if (f.type === "checkbox") v[f.id] = !!el.checked;
      else if (f.type === "file") {
        var files = Array.prototype.slice.call(el.files || []);
        v[f.id] = f.multiple ? [] : null;
        files.forEach(function (file) {
          pending.push((f.as === "dataurl" ? ui.readDataUrl(file) : ui.readText(file)).then(function (text) {
            var o = { name: file.name, size: file.size, type: file.type, text: text };
            if (f.multiple) v[f.id].push(o); else v[f.id] = o;
          }));
        });
      } else v[f.id] = el.value;
    });
    return Promise.all(pending).then(function () { return v; });
  }

  var runId = 0;
  function run(manual) {
    var id = ++runId;
    if (btn && manual) { btn.disabled = true; btn.setAttribute("data-label", btn.textContent); btn.textContent = "Working…"; }
    if (manual) say("");
    return values().then(function (v) { return tool.run(v, ctx); }).then(function (result) {
      if (id !== runId) return;
      if (manual) say("");
      render(result);
      if (manual && out && out.firstElementChild && out.getBoundingClientRect().top > window.innerHeight * 0.8) out.scrollIntoView({ behavior: "smooth", block: "start" });
    }, function (e) {
      if (id !== runId) return;
      if (manual) { render(null); say((e && e.message) || "Something went wrong. Try again.", "bad"); }
      else render(null);
    }).then(function () {
      if (btn && manual) { btn.disabled = false; btn.textContent = btn.getAttribute("data-label") || "Run"; }
    });
  }

  form.addEventListener("submit", function (e) { e.preventDefault(); run(true); });
  var exampleBtn = form.querySelector("[data-example]");
  if (exampleBtn) exampleBtn.addEventListener("click", function () {
    var src = tool.example || tool.test, sample = Array.isArray(src) ? src[0] : src;
    if (!sample || typeof sample !== "object") return;
    Object.keys(sample).forEach(function (id) {
      var el = form.elements[id];
      if (!el) return;
      if (el.type === "checkbox") el.checked = !!sample[id]; else el.value = String(sample[id]);
    });
    run(true);
  });
  if (!tool.button) {
    var timer;
    var live = function () { clearTimeout(timer); timer = setTimeout(function () { run(false); }, 160); };
    form.addEventListener("input", live);
    form.addEventListener("change", live);
    run(false);
  } else if (tool.live) {
    form.addEventListener("change", function (e) { if (e.target.tagName === "SELECT" && out && out.firstElementChild) run(true); });
  }
})();
