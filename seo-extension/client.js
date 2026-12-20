/* Passive Array SEO: data client. Every number the extension shows comes through here.
   Each call fails on its own and resolves to null, so one dead service never blanks the rest.

   Services on passivearray.com:
     GET /api/seo/up?svc=rdap|crux                  exists today (lib/api-seo.js)
     GET /api/data/domains?d=a.com,b.com                 planned (see DEVELOPMENT.md). Expected answer:
         { ok: true, version: "2026-q3", results: { "a.com": { authority, refDomains, tranco } | null } }
       Used by the Google results bar. Until it exists the request fails and PA Authority shows as missing there. */
(function (g) {
  "use strict";
  var node = typeof module === "object" && module.exports;
  var PA = node ? require("../seo-suite/kit.js") : g.PA;
  var PAX = g.PAX = g.PAX || {};

  var BATCH = 20;
  /* Google's Core Web Vitals thresholds: [good up to, poor above]. */
  var VITALS = { lcp: [2500, 4000], inp: [200, 500], cls: [0.1, 0.25] };

  function int(v, min, max) { return typeof v === "number" && isFinite(v) && v >= min && v <= max ? Math.round(v) : null; }

  /* Platforms where each customer gets their own subdomain. For these the user's site is one label
     longer than the registrable domain, or every blog on blogspot.com would show Blogspot's numbers. */
  var SHARED_HOSTS = ["github.io", "gitlab.io", "blogspot.com", "wordpress.com", "substack.com", "medium.com", "tumblr.com",
    "myshopify.com", "wixsite.com", "squarespace.com", "weebly.com", "webflow.io", "carrd.co", "netlify.app", "vercel.app",
    "pages.dev", "workers.dev", "herokuapp.com", "web.app", "firebaseapp.com", "glitch.me", "onrender.com", "fly.dev",
    "azurewebsites.net", "neocities.org", "framer.website", "notion.site", "ghost.io", "hashnode.dev"];

  /* lookupDomain("https://Blog.Example.co.uk/x") -> "example.co.uk". null for anything that is not a public website. */
  PAX.lookupDomain = function (raw) {
    var s = String(raw == null ? "" : raw).trim();
    if (!s) return null;
    if (/^[a-z][a-z0-9+.\-]*:/i.test(s) && !/^https?:\/\//i.test(s)) return null;
    var u = PA.url(s);
    if (!u) return null;
    var host = u.hostname.toLowerCase().replace(/^www\./, "");
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.indexOf(":") >= 0 || host.charAt(0) === "[" || !/^[a-z0-9.\-]+$/.test(host)) return null;
    if (/(^|\.)(localhost|local|internal|test|invalid|example)$/.test(host)) return null;
    for (var i = 0; i < SHARED_HOSTS.length; i++) {
      var p = SHARED_HOSTS[i];
      if (host.length > p.length && host.slice(-p.length - 1) === "." + p) {
        var labels = host.slice(0, -p.length - 1).split(".");
        return labels[labels.length - 1] + "." + p;
      }
    }
    return PA.rootDomain(host) || null;
  };

  var HOUR = 60 * 60 * 1000;
  /* cacheTtl(kind, value) -> how long the service worker may keep an answer, in ms. 0 = do not cache.
     A good answer is kept for 6 hours. A failed one not at all,
     so one network blip does not blank a site's numbers for the rest of the session. */
  PAX.cacheTtl = function (kind, v) {
    if (!v) return 0;
    if (kind === "site") return v.failures === 0 ? 6 * HOUR : 0;
    if (kind === "speed") return v.status === "error" ? 0 : 6 * HOUR;
    if (kind === "domain") return 6 * HOUR;
    return 0;
  };

  /* makeClient({ fetch, base, timeout }) -> { site(domain), speed(url), domains(list) }
     timeout: ms before a call is abandoned (default 8000). */
  PAX.makeClient = function (env) {
    var base = String(env.base || "").replace(/\/+$/, "");
    var timeout = env.timeout || 8000;
    var FAIL = { failed: true };

    /* get(path) -> the JSON object, or FAIL when the call errored, timed out, was not 2xx or was not JSON. */
    function get(path) {
      var ctl = typeof AbortController === "function" ? new AbortController() : null;
      var timer;
      var limit = new Promise(function (res) { timer = setTimeout(function () { if (ctl) ctl.abort(); res(FAIL); }, timeout); });
      var call = Promise.resolve().then(function () { return env.fetch(base + path, ctl ? { signal: ctl.signal } : {}); })
        .then(function (r) { return r && r.ok ? r.json() : FAIL; })
        .then(function (d) { return d && typeof d === "object" ? d : FAIL; }, function () { return FAIL; });
      return Promise.race([call, limit]).then(function (d) { clearTimeout(timer); return d; });
    }
    /* up(svc, params) -> the service's answer when ok, null when it answered without data, FAIL when the call failed. */
    function up(svc, params) {
      var qs = Object.keys(params).map(function (k) { return k + "=" + encodeURIComponent(params[k]); }).join("&");
      return get("/api/seo/up?svc=" + svc + "&" + qs).then(function (d) { return d === FAIL ? FAIL : d.ok ? d : null; });
    }
    function entry(e) {
      if (!e || typeof e !== "object") return { authority: null, refDomains: null, tranco: null };
      return { authority: int(e.authority, 0, 100), refDomains: int(e.refDomains, 0, 1e12), tranco: int(e.tranco, 1, 1e9) };
    }
    function batch(list) {
      return get("/api/data/domains?d=" + list.map(encodeURIComponent).join(",")).then(function (d) {
        return d !== FAIL && d.ok && d.results && typeof d.results === "object" ? d : null;
      });
    }
    function data(d) { return d === FAIL ? null : d; }

    return {
      /* One site, for the panel: its registration date from the domain registry (RDAP), or null.
         failures is 1 when the registry call failed, so the answer is not cached as fact. */
      site: function (domain) {
        return up("rdap", { domain: domain }).then(function (r) {
          var rdap = data(r);
          return {
            domain: domain,
            registered: rdap && rdap.found && typeof rdap.registered === "string" && rdap.registered ? rdap.registered : null,
            failures: r === FAIL ? 1 : 0,
          };
        });
      },

      /* Real-user speed (Chrome UX Report, 75th percentile).
         { status: "ok", lcp, inp, cls } | { status: "none" } when Chrome has no data | { status: "error" } when the call failed. */
      speed: function (url) {
        return up("crux", { url: url }).then(function (d) {
          if (!d || d === FAIL) return { status: "error" };
          var m = d.found && d.record && d.record.metrics;
          if (!m) return { status: "none" };
          function metric(key, name) {
            var p = m[name] && m[name].percentiles ? Number(m[name].percentiles.p75) : NaN;
            if (!isFinite(p)) return null;
            return { value: p, rating: p <= VITALS[key][0] ? "good" : p <= VITALS[key][1] ? "ni" : "poor" };
          }
          var out = { status: "ok", lcp: metric("lcp", "largest_contentful_paint"), inp: metric("inp", "interaction_to_next_paint"), cls: metric("cls", "cumulative_layout_shift") };
          return out.lcp || out.inp || out.cls ? out : { status: "none" };
        });
      },

      /* Many domains at once, for the Google overlay. A null entry means the lookup failed, which is
         different from an entry whose authority is null (looked up, not in the web graph). */
      domains: function (list) {
        var uniq = [];
        (list || []).forEach(function (d) { if (d && uniq.indexOf(d) < 0) uniq.push(d); });
        var groups = [];
        for (var i = 0; i < uniq.length; i += BATCH) groups.push(uniq.slice(i, i + BATCH));
        return Promise.all(groups.map(batch)).then(function (answers) {
          var out = {};
          groups.forEach(function (gp, gi) { gp.forEach(function (d) { out[d] = answers[gi] ? entry(answers[gi].results[d]) : null; }); });
          return out;
        });
      },
    };
  };

  if (node) module.exports = PAX;
})(typeof globalThis !== "undefined" ? globalThis : this);
