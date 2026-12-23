/* SEO suite: domain, DNS and hosting tools. Contract in seo-suite/README.md. */
(function (PA) {
  "use strict";
  var P = PA.P, fmt = PA.fmt;
  var TEST_DOMAIN = "passivearray.com", TEST_URL = "https://passivearray.com/";

  /* ---------------------------------------------------------------- punycode (RFC 3492), used by the converter and by host inputs */
  var PUNY = { base: 36, tMin: 1, tMax: 26, skew: 38, damp: 700, initialBias: 72, initialN: 128 };
  function punyAdapt(delta, numPoints, first) {
    var k = 0;
    delta = first ? Math.floor(delta / PUNY.damp) : delta >> 1;
    delta += Math.floor(delta / numPoints);
    for (; delta > ((PUNY.base - PUNY.tMin) * PUNY.tMax) >> 1; k += PUNY.base) delta = Math.floor(delta / (PUNY.base - PUNY.tMin));
    return k + Math.floor(((PUNY.base - PUNY.tMin + 1) * delta) / (delta + PUNY.skew));
  }
  function punyDigit(d) { return String.fromCharCode(d < 26 ? d + 97 : d + 22); }
  function punyEncode(input) {
    var cps = Array.from(String(input)).map(function (c) { return c.codePointAt(0); });
    var out = cps.filter(function (c) { return c < 128; }).map(function (c) { return String.fromCharCode(c); });
    var basic = out.length, h = basic, n = PUNY.initialN, delta = 0, bias = PUNY.initialBias;
    if (basic) out.push("-");
    while (h < cps.length) {
      var m = Infinity;
      cps.forEach(function (c) { if (c >= n && c < m) m = c; });
      delta += (m - n) * (h + 1); n = m;
      for (var i = 0; i < cps.length; i++) {
        var c = cps[i];
        if (c < n) delta++;
        if (c === n) {
          var q = delta;
          for (var k = PUNY.base; ; k += PUNY.base) {
            var t = k <= bias ? PUNY.tMin : k >= bias + PUNY.tMax ? PUNY.tMax : k - bias;
            if (q < t) break;
            out.push(punyDigit(t + ((q - t) % (PUNY.base - t))));
            q = Math.floor((q - t) / (PUNY.base - t));
          }
          out.push(punyDigit(q));
          bias = punyAdapt(delta, h + 1, h === basic);
          delta = 0; h++;
        }
      }
      delta++; n++;
    }
    return out.join("");
  }
  function punyDecode(input) {
    input = String(input);
    var out = [], b = input.lastIndexOf("-"), n = PUNY.initialN, i = 0, bias = PUNY.initialBias;
    for (var j = 0; j < Math.max(b, 0); j++) { if (input.charCodeAt(j) >= 128) throw new Error("Not valid Punycode: it contains a non-ASCII character."); out.push(input.charCodeAt(j)); }
    for (var idx = b > 0 ? b + 1 : 0; idx < input.length;) {
      var oldi = i;
      for (var w = 1, k = PUNY.base; ; k += PUNY.base) {
        if (idx >= input.length) throw new Error("Not valid Punycode: the encoded part ends too early.");
        var cc = input.charCodeAt(idx++), digit = cc >= 48 && cc <= 57 ? cc - 22 : cc >= 65 && cc <= 90 ? cc - 65 : cc >= 97 && cc <= 122 ? cc - 97 : PUNY.base;
        if (digit >= PUNY.base) throw new Error("Not valid Punycode: unexpected character \"" + input.charAt(idx - 1) + "\".");
        i += digit * w;
        var t = k <= bias ? PUNY.tMin : k >= bias + PUNY.tMax ? PUNY.tMax : k - bias;
        if (digit < t) break;
        w *= PUNY.base - t;
      }
      bias = punyAdapt(i - oldi, out.length + 1, oldi === 0);
      n += Math.floor(i / (out.length + 1));
      i %= out.length + 1;
      if (n > 0x10ffff) throw new Error("Not valid Punycode: the result is outside the Unicode range.");
      out.splice(i++, 0, n);
    }
    return String.fromCodePoint.apply(null, out);
  }
  function isAscii(s) { return /^[\x00-\x7f]*$/.test(s); }
  function toAscii(host) { return String(host).split(".").map(function (l) { return isAscii(l) ? l : "xn--" + punyEncode(l.normalize("NFC").toLowerCase()); }).join("."); }
  function toUnicode(host) { return String(host).split(".").map(function (l) { return /^xn--/i.test(l) ? punyDecode(l.slice(4).toLowerCase()) : l; }).join("."); }

  /* ---------------------------------------------------------------- shared helpers */
  function short(s, n) { s = String(s || ""); return s.length > (n || 90) ? s.slice(0, (n || 90) - 1) + "…" : s; }
  /* hostOf("https://www.Example.com/x") -> "www.example.com". Keeps subdomains (and www), converts IDN to ASCII. Throws when empty or not a host. */
  function hostOf(raw, what) {
    var s = String(raw || "").trim().replace(/^[a-z][a-z0-9+.\-]*:\/\//i, "").replace(/[\/?#].*$/, "").replace(/^[^@]*@/, "").replace(/:\d+$/, "").replace(/\.$/, "").toLowerCase();
    if (!s) throw new Error("Enter " + (what || "a domain") + " first, for example example.com.");
    try { s = toAscii(s); } catch (e) { s = ""; }
    if (!/^(?=.{1,253}$)([a-z0-9_]([a-z0-9_-]{0,61}[a-z0-9])?\.)+[a-z0-9-]{2,63}$/.test(s)) throw new Error("That does not look like a domain. Try something like example.com.");
    return s;
  }
  function isIp4(s) { var m = String(s).trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/); return !!m && m.slice(1).every(function (o) { return +o <= 255; }); }
  function day(iso) { var d = new Date(iso); return iso && !isNaN(d) ? d.toISOString().slice(0, 10) : ""; }
  function daysTo(iso) { var d = new Date(iso); return iso && !isNaN(d) ? Math.floor((d - Date.now()) / 86400000) : null; }
  function span(days) { days = Math.abs(days); var y = Math.floor(days / 365), m = Math.floor((days % 365) / 30); return y ? y + " year" + (y > 1 ? "s" : "") + (m ? ", " + m + " month" + (m > 1 ? "s" : "") : "") : m ? m + " month" + (m > 1 ? "s" : "") : days + " day" + (days === 1 ? "" : "s"); }
  function ttl(s) { s = +s; if (!(s >= 0)) return ""; return s >= 86400 ? Math.round(s / 8640) / 10 + " d" : s >= 3600 ? Math.round(s / 360) / 10 + " h" : s >= 60 ? Math.round(s / 6) / 10 + " min" : s + " s"; }
  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
  /* Resolves instead of rejecting: { down: "message" } when the source fails. */
  function soft(p) { return p.then(function (d) { return d; }, function (e) { return { down: (e && e.message) || "The data source did not answer." }; }); }
  function typed(res, type) { return (res.answers || []).filter(function (a) { return a.type === type; }); }
  var RESOLVERS = [["cloudflare", "Cloudflare (1.1.1.1)"], ["google", "Google (8.8.8.8)"], ["quad9", "Quad9 (9.9.9.9)"], ["alidns", "AliDNS (223.5.5.5)"], ["adguard", "AdGuard DNS"]];
  var DNS_RCODE = { 0: "OK", 1: "Format error", 2: "Server failure", 3: "No such domain (NXDOMAIN)", 5: "Refused" };

  var EPP = {
    "active": "The domain is registered and working normally.", "ok": "The domain is registered and has no restrictions or pending operations.",
    "client transfer prohibited": "The registrar has locked the domain against transfers. This is the normal anti-hijacking lock.",
    "client delete prohibited": "The registrar blocks deletion of the domain.", "client update prohibited": "The registrar blocks changes to the domain record.",
    "client renew prohibited": "The registrar blocks renewal. Unusual: often linked to a dispute.", "client hold": "The registrar has suspended the domain, so it does not resolve. Often unpaid fees or an unverified contact.",
    "server transfer prohibited": "The registry has locked the domain against transfers.", "server delete prohibited": "The registry blocks deletion of the domain.",
    "server update prohibited": "The registry blocks changes to the domain record.", "server hold": "The registry has suspended the domain, so it does not resolve.",
    "inactive": "No nameservers are attached, so the domain does not resolve.", "auto renew period": "The domain was renewed automatically and is in the grace period after that renewal.",
    "renew period": "The domain was renewed recently and is in the grace period after renewal.", "add period": "The domain was registered in the last few days.",
    "transfer period": "The domain was transferred to a new registrar recently.", "pending transfer": "A transfer to another registrar is in progress.",
    "pending delete": "The domain has expired and is about to be deleted and released.", "redemption period": "The domain has expired and been removed from the zone. The previous owner can still restore it, usually for a fee.",
    "pending restore": "The owner has asked to restore the expired domain.", "pending update": "A change to the record is being processed.", "pending create": "The registration is being processed.",
  };
  function rdap(ctx, domain) { return ctx.up("rdap", { domain: PA.rootDomain(domain) }); }

  var MAIL_HOSTS = [[/google(mail)?\.com$|googlemail\.com$|smtp\.goog$/, "Google Workspace or Gmail"], [/outlook\.com$|office365\.us$|protection\.outlook/, "Microsoft 365"], [/zoho\.(com|eu|in)$/, "Zoho Mail"], [/protonmail\.ch$|proton\.me$/, "Proton Mail"], [/messagingengine\.com$/, "Fastmail"], [/mxrouting\.net$/, "MXroute"], [/pphosted\.com$/, "Proofpoint"], [/mimecast\.com$/, "Mimecast"], [/secureserver\.net$/, "GoDaddy email"], [/registrar-servers\.com$|privateemail\.com$/, "Namecheap email"], [/yandex\.(net|ru)$/, "Yandex Mail"], [/icloud\.com$/, "iCloud Mail"], [/mailgun\.org$/, "Mailgun"], [/amazonaws\.com$/, "Amazon SES or WorkMail"], [/cloudflare\.net$/, "Cloudflare Email Routing"], [/improvmx\.com$/, "ImprovMX forwarding"], [/forwardemail\.net$/, "Forward Email"], [/hostinger\.com$/, "Hostinger email"], [/titan\.email$/, "Titan email"], [/ovh\.net$/, "OVH email"], [/ionos\.(com|co\.uk|de)$|kundenserver\.de$/, "IONOS email"], [/barracudanetworks\.com$/, "Barracuda"]];
  function mailProvider(host) { for (var i = 0; i < MAIL_HOSTS.length; i++) if (MAIL_HOSTS[i][0].test(host)) return MAIL_HOSTS[i][1]; return ""; }

  /* ---------------------------------------------------------------- email records */
  var DKIM_SELECTORS = ["google", "selector1", "selector2", "default", "k1", "s1", "mail", "dkim"];
  /* tagList("v=DMARC1; p=none") -> { v: "DMARC1", p: "none" } with lower-case keys, in record order */
  function tagList(rec) { var o = {}; String(rec || "").split(";").forEach(function (part) { var i = part.indexOf("="); if (i < 1) return; var k = part.slice(0, i).trim().toLowerCase(); if (k && !(k in o)) o[k] = part.slice(i + 1).trim(); }); return o; }
  function spfRecords(res) { return typed(res, "TXT").map(function (a) { return a.data.trim(); }).filter(function (d) { return /^v=spf1(\s|$)/i.test(d); }); }
  var SPF_COST = { include: 1, a: 1, mx: 1, exists: 1, redirect: 1, ptr: 1 };
  function spfParse(rec) {
    return String(rec).trim().split(/\s+/).slice(1).map(function (raw) {
      var mod = raw.match(/^([a-z][a-z0-9_.-]*)=(.*)$/i);
      if (mod) { var name = mod[1].toLowerCase(); return { raw: raw, modifier: true, mech: name, val: mod[2], q: "", cost: name === "redirect" ? 1 : 0, unknown: false }; }
      var m = raw.match(/^([+\-~?]?)([a-z0-9]+)(?:[:\/](.*))?$/i);
      if (!m) return { raw: raw, mech: "", q: "", val: "", cost: 0, unknown: true };
      var mech = m[2].toLowerCase(), okay = /^(all|include|a|mx|ptr|ip4|ip6|exists)$/.test(mech);
      return { raw: raw, q: m[1] || "+", mech: mech, val: m[3] || "", cost: SPF_COST[mech] || 0, unknown: !okay };
    });
  }
  function spfMeaning(t) {
    var res = { "+": "pass", "-": "fail", "~": "soft fail", "?": "neutral" }[t.q] || "pass";
    switch (t.mech) {
      case "all": return "Everything else: " + (t.q === "+" ? "allowed (dangerous)." : t.q === "-" ? "not authorised, fail." : t.q === "~" ? "not authorised, soft fail." : "no statement (neutral).");
      case "include": return "Also accept the servers listed in the SPF record of " + t.val + ".";
      case "a": return "The addresses in the A and AAAA records of " + (t.val.split("/")[0] || "this domain") + " may send (" + res + ").";
      case "mx": return "The mail servers in the MX records of " + (t.val.split("/")[0] || "this domain") + " may send (" + res + ").";
      case "ip4": return "The IPv4 address or range " + t.val + " may send (" + res + ").";
      case "ip6": return "The IPv6 address or range " + t.val + " may send (" + res + ").";
      case "exists": return "Matches when the name " + t.val + " resolves. Used for advanced, per-sender rules.";
      case "ptr": return "Matches by reverse DNS of the sending address. Discouraged by the standard.";
      case "redirect": return "Use the SPF record of " + t.val + " in place of this one.";
      case "exp": return "Names a record holding the explanation text shown on failure.";
      default: return t.modifier ? "An unknown modifier. Receivers ignore it." : "Not a valid SPF mechanism.";
    }
  }
  /* Follows include and redirect to count nested lookups. Stops after 14 extra queries or 5 levels and sets state.partial. */
  function spfWalk(ctx, domain, terms, state, depth) {
    var chain = Promise.resolve();
    terms.forEach(function (t) {
      if (!t.cost) return;
      state.lookups++;
      if (t.mech !== "include" && t.mech !== "redirect") return;
      var target = String(t.val || "").toLowerCase().replace(/\.$/, "");
      if (!target || /%/.test(target)) { if (/%/.test(target)) state.partial = true; return; }
      chain = chain.then(function () {
        if (state.seen[target]) { if (depth === 0) t.nested = 0; state.notes.push(["warn", "The record of " + target + " is included more than once, or includes itself. Each repeat still costs lookups."]); return; }
        if (state.queries >= 14 || depth >= 5) { state.partial = true; return; }
        state.seen[target] = 1; state.queries++;
        return ctx.dns(target, "TXT").then(function (r) {
          var recs = spfRecords(r), before = state.lookups;
          if (!recs.length) { state.rows.push([target, "No SPF record found", 0]); state.notes.push(["fail", t.mech + ":" + target + " points to a domain with no SPF record. That makes the whole check fail with a permanent error.", "Remove it or correct the name."]); t.nested = 0; return; }
          return spfWalk(ctx, target, spfParse(recs[0]), state, depth + 1).then(function () { t.nested = state.lookups - before; state.rows.push([target, short(recs[0], 160), t.nested]); });
        }, function () { state.partial = true; });
      });
    });
    return chain;
  }
  function dmarcMeaning(k, val) {
    var x = String(val || "").toLowerCase(), pol = { none: "take no action, only report", quarantine: "treat failing mail as spam", reject: "refuse failing mail" };
    switch (k) {
      case "v": return "Version. Must be DMARC1 and must come first.";
      case "p": return "Policy for the domain: " + (pol[x] || "not a valid value") + ".";
      case "sp": return "Policy for subdomains: " + (pol[x] || "not a valid value") + ".";
      case "np": return "Policy for subdomains that do not exist: " + (pol[x] || "not a valid value") + ". A newer tag that not every receiver reads.";
      case "pct": return "Share of failing mail the policy applies to: " + val + "%.";
      case "rua": return "Where aggregate reports are sent: daily summaries of who sent mail as the domain.";
      case "ruf": return "Where failure reports are sent: copies of individual failing messages. Few receivers send these.";
      case "adkim": return "DKIM alignment: " + (x === "s" ? "strict, the signing domain must match the From domain exactly." : "relaxed, a signature from a subdomain counts.");
      case "aspf": return "SPF alignment: " + (x === "s" ? "strict, the return path domain must match the From domain exactly." : "relaxed, a return path on a subdomain counts.");
      case "fo": return "When to produce failure reports: " + ({ "0": "only when both SPF and DKIM fail (the default).", "1": "when either SPF or DKIM fails.", d: "when DKIM fails.", s: "when SPF fails." }[x] || "a combination of options.");
      case "rf": return "Format for failure reports. afrf is the only one in use.";
      case "ri": return "Requested gap between aggregate reports, in seconds. " + (x === "86400" ? "86400 is one day, the default." : "Most receivers send daily whatever is set.");
      case "t": return "Testing flag from the updated DMARC standard: y asks receivers not to enforce the policy yet.";
      case "psd": return "Marks whether this is a public suffix domain. Used by registries, from the updated DMARC standard.";
      default: return "Not a standard DMARC tag. Receivers ignore it.";
    }
  }

  /* ---------------------------------------------------------------- technology fingerprints */
  /* Each entry: [name, category, [[where, regex, "evidence shown to the user"], ...]]. where: html | gen (generator meta) | h:<header> | hk (any header name) | url */
  var TECH = [
    ["WordPress", "CMS", [["html", /\/wp-(content|includes)\//i, "asset paths under /wp-content/ or /wp-includes/"], ["gen", /^wordpress/i, "generator meta tag"], ["h:link", /wp-json|api\.w\.org/i, "REST API link header"], ["html", /rel=["']https:\/\/api\.w\.org\/["']/i, "REST API link tag"]]],
    ["WooCommerce", "Ecommerce plugin", [["html", /\/plugins\/woocommerce\/|class=["'][^"']*\bwoocommerce\b/i, "WooCommerce assets or body class"], ["gen", /woocommerce/i, "generator meta tag"]]],
    ["Shopify", "Ecommerce platform", [["html", /cdn\.shopify\.com|Shopify\.theme\s*=|myshopify\.com/i, "cdn.shopify.com assets or the Shopify object"], ["h:powered-by", /shopify/i, "powered-by header"], ["hk", /^x-shopid$|^x-shopify-stage$|^x-sorting-hat-shopid$/i, "Shopify response headers"]]],
    ["Squarespace", "Website builder", [["html", /static1\.squarespace\.com|Static\.SQUARESPACE_CONTEXT|<!-- This is Squarespace\. -->/i, "static1.squarespace.com assets or the Squarespace context object"], ["h:server", /^squarespace/i, "server header"]]],
    ["Wix", "Website builder", [["html", /static\.wixstatic\.com|static\.parastorage\.com/i, "wixstatic.com or parastorage.com assets"], ["gen", /wix\.com/i, "generator meta tag"], ["hk", /^x-wix-request-id$/i, "x-wix-request-id header"]]],
    ["Webflow", "Website builder", [["gen", /webflow/i, "generator meta tag"], ["html", /data-wf-(site|page)=|assets\.website-files\.com|cdn\.prod\.website-files\.com/i, "data-wf attributes or website-files.com assets"]]],
    ["Ghost", "CMS", [["gen", /^ghost/i, "generator meta tag"], ["html", /\/ghost\/api\/|content=["']Ghost /i, "Ghost API paths"]]],
    ["Drupal", "CMS", [["gen", /drupal/i, "generator meta tag"], ["h:x-generator", /drupal/i, "x-generator header"], ["hk", /^x-drupal-(cache|dynamic-cache)$/i, "x-drupal-cache header"], ["html", /\/sites\/(default|all)\/(files|themes|modules)\/|drupalSettings|Drupal\.settings/i, "/sites/default/ paths or drupalSettings"]]],
    ["Joomla", "CMS", [["gen", /joomla/i, "generator meta tag"], ["html", /\/media\/jui\/|\/media\/system\/js\/|\/components\/com_[a-z]+\//i, "/media/system/ or /components/com_ paths"]]],
    ["HubSpot CMS", "CMS", [["gen", /hubspot/i, "generator meta tag"], ["html", /\/hubfs\/|\/hs-fs\/hubfs\/|\.hubspotusercontent[-\w]*\.net/i, "/hubfs/ file paths"], ["hk", /^x-hs-(hub-id|content-id|cache-config)$/i, "x-hs response headers"]]],
    ["Blogger", "Blog platform", [["gen", /^blogger/i, "generator meta tag"], ["html", /www\.blogger\.com\/(static|dyn-css)|\.blogspot\.com\//i, "blogger.com assets"]]],
    ["Weebly", "Website builder", [["html", /cdn\d*\.editmysite\.com|weebly\.com\/weebly\//i, "editmysite.com assets"], ["hk", /^x-w-dc$/i, "Weebly response header"]]],
    ["BigCommerce", "Ecommerce platform", [["html", /cdn\d+\.bigcommerce\.com|stencil-utils|bigcommerce\.com\/s-/i, "bigcommerce.com assets"], ["hk", /^x-bc-/i, "x-bc response headers"]]],
    ["Magento (Adobe Commerce)", "Ecommerce platform", [["html", /text\/x-magento-init|\/static\/version\d+\/frontend\/|Mage\.Cookies|\/media\/catalog\/product\//i, "x-magento-init scripts or /static/frontend/ paths"], ["hk", /^x-magento-/i, "x-magento response headers"]]],
    ["PrestaShop", "Ecommerce platform", [["gen", /prestashop/i, "generator meta tag"], ["html", /var prestashop\s*=|\/modules\/ps_[a-z]+\//i, "the prestashop object or /modules/ps_ paths"], ["h:powered-by", /prestashop/i, "powered-by header"]]],
    ["OpenCart", "Ecommerce platform", [["html", /catalog\/view\/(theme|javascript)\/|index\.php\?route=(common|product)\//i, "catalog/view/ paths"]]],
    ["Framer", "Website builder", [["gen", /^framer/i, "generator meta tag"], ["html", /framerusercontent\.com|events\.framer\.com/i, "framerusercontent.com assets"]]],
    ["Duda", "Website builder", [["html", /irp\.cdn-website\.com|irp-cdn\.multiscreensite\.com|dudaone/i, "cdn-website.com assets"]]],
    ["GoDaddy Website Builder", "Website builder", [["gen", /go ?daddy|starfield technologies/i, "generator meta tag"], ["html", /img1\.wsimg\.com\/(blobby|isteam)/i, "wsimg.com assets"]]],
    ["Tilda", "Website builder", [["html", /static\.tildacdn\.(com|net|info)|tilda-blocks/i, "tildacdn assets"]]],
    ["Showit", "Website builder", [["html", /static\.showit\.co|lib\.showit\.co/i, "showit.co assets"]]],
    ["Carrd", "Website builder", [["html", /carrd\.co\/assets|<!--\s*carrd/i, "Carrd markers"]]],
    ["Substack", "Newsletter platform", [["html", /substackcdn\.com/i, "substackcdn.com assets"]]],
    ["Kajabi", "Course platform", [["html", /kajabi-storefronts|kajabi-cdn\.com|\.kajabi\.com\//i, "Kajabi assets"]]],
    ["TYPO3", "CMS", [["gen", /typo3/i, "generator meta tag"], ["html", /\/typo3(conf|temp)\//i, "/typo3conf/ paths"]]],
    ["Craft CMS", "CMS", [["h:x-powered-by", /craft cms/i, "x-powered-by header"]]],
    ["Headless CMS (Contentful, Sanity, Storyblok or Prismic)", "Headless CMS", [["html", /images\.ctfassets\.net|cdn\.sanity\.io|a\.storyblok\.com|images\.prismic\.io/i, "image hosts of Contentful, Sanity, Storyblok or Prismic"]]],
    ["Next.js", "JavaScript framework", [["html", /\/_next\/static\/|id=["']__NEXT_DATA__["']|self\.__next_f/i, "/_next/static/ assets"], ["h:x-powered-by", /next\.js/i, "x-powered-by header"]]],
    ["Gatsby", "JavaScript framework", [["gen", /^gatsby/i, "generator meta tag"], ["html", /id=["']___gatsby["']|\/page-data\/app-data\.json/i, "the ___gatsby root element"]]],
    ["Nuxt", "JavaScript framework", [["html", /\/_nuxt\/|__NUXT__\s*=|id=["']__nuxt["']/i, "/_nuxt/ assets"]]],
    ["Astro", "Static site framework", [["gen", /^astro/i, "generator meta tag"], ["html", /\/_astro\/|astro-island/i, "/_astro/ assets"]]],
    ["Hugo", "Static site generator", [["gen", /^hugo/i, "generator meta tag"]]],
    ["Jekyll", "Static site generator", [["gen", /^jekyll/i, "generator meta tag"]]],
    ["Docusaurus", "Static site generator", [["gen", /^docusaurus/i, "generator meta tag"]]],
    ["Eleventy", "Static site generator", [["gen", /^eleventy/i, "generator meta tag"]]],
    ["SvelteKit", "JavaScript framework", [["html", /\/_app\/immutable\/|__sveltekit_/i, "/_app/immutable/ assets"]]],
  ];
  var CDNS = [
    ["Cloudflare", [["hk", /^cf-ray$|^cf-cache-status$/i, "cf-ray header"], ["h:server", /^cloudflare/i, "server: cloudflare"]]],
    ["Fastly", [["h:x-served-by", /cache-[a-z0-9]+/i, "x-served-by header naming a Fastly cache"], ["hk", /^x-fastly-request-id$|^fastly-debug-digest$/i, "x-fastly-request-id header"], ["h:via", /varnish/i, "via: varnish header"]]],
    ["Amazon CloudFront", [["hk", /^x-amz-cf-(id|pop)$/i, "x-amz-cf-id header"], ["h:via", /cloudfront/i, "via header naming CloudFront"], ["h:x-cache", /cloudfront/i, "x-cache header naming CloudFront"]]],
    ["Vercel", [["hk", /^x-vercel-(id|cache)$/i, "x-vercel-id header"], ["h:server", /^vercel/i, "server: Vercel"]]],
    ["Netlify", [["hk", /^x-nf-request-id$/i, "x-nf-request-id header"], ["h:server", /^netlify/i, "server: Netlify"]]],
    ["Akamai", [["hk", /^x-akamai-|^akamai-(grn|cache-status|request-bc)$/i, "Akamai response headers"], ["h:server", /akamai(ghost|netstorage)/i, "server: AkamaiGHost"]]],
    ["Bunny CDN", [["h:server", /bunnycdn/i, "server: BunnyCDN"], ["hk", /^cdn-(pullzone|requestid|uid)$/i, "cdn-pullzone header"]]],
    ["KeyCDN", [["h:server", /keycdn/i, "server: keycdn-engine"], ["hk", /^x-edge-location$/i, "x-edge-location header"]]],
    ["Google Cloud CDN or Google front end", [["h:via", /\bgoogle\b/i, "via: 1.1 google"], ["h:server", /^(google frontend|gws|gse|esf)$/i, "Google server header"]]],
    ["Azure Front Door or Azure CDN", [["hk", /^x-azure-ref$|^x-msedge-ref$|^x-fd-healthprobe$/i, "x-azure-ref header"]]],
    ["Sucuri", [["hk", /^x-sucuri-(id|cache)$/i, "x-sucuri-id header"], ["h:server", /sucuri/i, "server: Sucuri"]]],
    ["Imperva (Incapsula)", [["hk", /^x-iinfo$/i, "x-iinfo header"], ["h:x-cdn", /imperva|incapsula/i, "x-cdn header"]]],
    ["StackPath", [["hk", /^x-hw$|^x-sp-/i, "StackPath response headers"], ["h:server", /netdna|stackpath/i, "server header"]]],
    ["CDN77", [["hk", /^x-77-(pop|cache|nzt)$/i, "x-77-pop header"], ["h:server", /cdn77/i, "server: CDN77"]]],
    ["QUIC.cloud", [["hk", /^x-qc-(pop|cache)$/i, "x-qc-pop header"]]],
    ["Fly.io", [["hk", /^fly-request-id$/i, "fly-request-id header"]]],
    ["Kinsta", [["hk", /^x-kinsta-cache$/i, "x-kinsta-cache header"]]],
    ["WP Engine", [["h:x-powered-by", /wp engine/i, "x-powered-by: WP Engine"], ["hk", /^wpe-backend$|^x-wpe-/i, "WP Engine headers"]]],
    ["Pantheon", [["hk", /^x-pantheon-styx-hostname$/i, "x-pantheon-styx-hostname header"]]],
    ["GitHub Pages", [["hk", /^x-github-request-id$/i, "x-github-request-id header"]]],
    ["Squarespace's own network", [["h:server", /^squarespace/i, "server: Squarespace"]]],
    ["Wix's own network", [["hk", /^x-wix-request-id$/i, "x-wix-request-id header"]]],
  ];
  var ASSET_CDNS = [[/cdn\.jsdelivr\.net$/, "jsDelivr"], [/cdnjs\.cloudflare\.com$/, "cdnjs (Cloudflare)"], [/unpkg\.com$/, "unpkg"], [/(fonts|ajax)\.googleapis\.com$|fonts\.gstatic\.com$/, "Google Fonts or Hosted Libraries"], [/cloudfront\.net$/, "Amazon CloudFront"], [/\.b-cdn\.net$/, "Bunny CDN"], [/\.kxcdn\.com$/, "KeyCDN"], [/cdn\.shopify\.com$/, "Shopify CDN"], [/squarespace(-cdn)?\.com$/, "Squarespace CDN"], [/wixstatic\.com$|parastorage\.com$/, "Wix CDN"], [/\.wp\.com$|\.wp\.org$/, "WordPress.com CDN (Jetpack)"], [/akamai(hd|zed)?\.net$|akamaized\.net$/, "Akamai"], [/fastly\.net$|fastly\.com$/, "Fastly"], [/azureedge\.net$/, "Azure CDN"], [/cloudinary\.com$/, "Cloudinary"], [/imgix\.net$/, "imgix"], [/website-files\.com$/, "Webflow CDN"], [/bootstrapcdn\.com$/, "BootstrapCDN"], [/use\.typekit\.net$/, "Adobe Fonts"], [/use\.fontawesome\.com$|kit\.fontawesome\.com$/, "Font Awesome CDN"]];
  function fingerprint(list, pg, sigAt) {
    var html = pg.body || "", h = pg.headers || {}, keys = Object.keys(h), gen = pg.doc ? P.all(pg.doc, 'meta[name="generator" i]').map(function (m) { return m.getAttribute("content") || ""; }) : [];
    var out = [];
    list.forEach(function (t) {
      var ev = [];
      t[sigAt].forEach(function (s) {
        var hit = false;
        if (s[0] === "html") hit = s[1].test(html);
        else if (s[0] === "gen") hit = gen.some(function (x) { return s[1].test(x); });
        else if (s[0] === "hk") hit = keys.some(function (k) { return s[1].test(k); });
        else if (s[0] === "url") hit = s[1].test(pg.url);
        else hit = s[1].test(h[s[0].slice(2)] || "");
        if (hit) ev.push(s[2]);
      });
      if (ev.length) out.push({ name: t[0], cat: sigAt === 2 ? t[1] : "CDN", evidence: PA.uniq(ev) });
    });
    return { hits: out, generators: gen.filter(Boolean) };
  }
  function detectTech(pg) {
    return fingerprint(TECH, pg, 2);
  }
  function detectCdn(pg) { return fingerprint(CDNS, pg, 1).hits; }
  function techPage(ctx, raw) { return PA.getPage(ctx, raw, { ua: "chrome" }); }
  var HIDE_NOTE = "Detection reads the HTML and response headers our server receives and looks for known fingerprints. Sites that hide them, sit behind a bot check or are fully custom built can be missed.";
  function blocked(pg) { return pg.status === 403 || pg.status === 429 || pg.status === 503 ? { verdict: ["warn", "The site may have blocked the check", "The page answered " + pg.status + ", which often means a bot check or firewall page was returned in place of the real site. The result below describes that page."] } : null; }

  PA.add("domain", [
    {
      slug: "whois-lookup", name: "WHOIS Lookup", kind: "A", button: "Look up domain",
      lead: "See the public registration record of a domain: registrar, creation and expiry dates, status codes, nameservers and DNSSEC. Free, no sign-up.",
      fields: [{ id: "domain", label: "Domain", type: "text", placeholder: "example.com" }],
      test: { domain: TEST_DOMAIN },
      run: function (v, ctx) {
        var host = hostOf(v.domain), root = PA.rootDomain(host);
        return rdap(ctx, host).then(function (d) {
          if (!d.found) return [{ verdict: ["warn", "No record", "The registry has no public record for " + root + ". The domain may be unregistered, or its extension may not offer RDAP lookups yet (several country extensions do not)."] }];
          var left = daysTo(d.expires), age = daysTo(d.registered), rows = [];
          var add = function (k, val) { if (val) rows.push([k, val]); };
          add("Domain", d.name); add("Registrar", d.registrar); add("Registrar IANA ID", String(d.registrarIanaId || "")); add("Registered on", day(d.registered)); add("Expires on", day(d.expires)); add("Last changed", day(d.updated));
          add("Registrant", d.registrant); add("Registrant country", d.registrantCountry); add("Registrar abuse contact", d.abuseEmail); add("DNSSEC", d.dnssec ? "Signed" : "Not signed");
          var status = d.status.map(function (s) { var key = String(s).toLowerCase().replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase(); return [/hold|pending delete|redemption/.test(key) ? "fail" : /inactive|renew prohibited/.test(key) ? "warn" : "info", s + ": " + (EPP[key] || "A registry status code.")]; });
          return [
            { stats: [["Registrar", d.registrar || "Not shown"], ["Registered", day(d.registered) || "Not shown", age != null ? span(age) + " ago" : ""], ["Expires", day(d.expires) || "Not shown", left != null ? (left < 0 ? span(left) + " ago" : "in " + span(left)) : ""], ["Nameservers", d.nameservers.length]] },
            left != null ? { verdict: left < 0 ? ["bad", "Expired", "The registration ran out " + span(left) + " ago."] : left < 30 ? ["warn", "Expires soon", "The registration ends in " + plural(left, "day") + ". Renew it before then."] : ["ok", "Registered", "The registration is valid for another " + span(left) + "."] } : null,
            { title: "Registration record", table: { head: ["Field", "Value"], rows: rows } },
            { title: "Nameservers", empty: "No nameservers are listed.", table: { head: ["Nameserver"], rows: d.nameservers.map(function (n) { return [n]; }) } },
            status.length ? { title: "Status codes", checks: status } : null,
            host !== root ? { note: "Registration records exist for the registrable domain, so " + root + " was looked up instead of " + host + "." } : null,
            { note: "Data comes from the registry's RDAP service, the successor to WHOIS. Owner names are hidden for most domains under privacy rules." },
          ];
        });
      },
      guideUpdated: "December 2026 against ICANN's RDAP pages and Registration Data Policy, RFC 3912 (WHOIS), RFC 9083 (RDAP responses), RFC 5731, RFC 3915 and RFC 8056 (domain status values), and the RDAP.org service documentation",
      guide: {
        about: [
          "A WHOIS lookup answers three questions about a domain: which registrar manages it, when the current registration began and when it runs out. Type a domain and the Passive Array WHOIS Lookup, free and with no sign-up, fetches its public registration record, then shows the registrar with its IANA ID, the registered, expiry and last changed dates, the nameservers, whether DNSSEC is signed, the registrar's abuse contact when the record carries one, and every status code with a plain English meaning.",
          "Under the hood the WHOIS Lookup uses RDAP, the Registration Data Access Protocol, which ICANN describes as the replacement for the WHOIS protocol. Old WHOIS sent free text with no fixed layout (RFC 3912), so every registry's output looked different. RDAP returns structured JSON over HTTPS (RFC 9083). ICANN states that since 28 January 2025 registries and registrars for generic extensions, apart from a few named exceptions, are no longer required to run the old WHOIS service.",
          "The query goes through RDAP.org, which redirects it to the RDAP server registered with IANA for that extension, normally the registry's own. Only the registrable domain has a record, so blog.example.com is looked up as example.com and a note says so.",
        ],
        how: [
          "Type the domain into the Domain box. A full address such as https://www.example.com/page also works: the tool keeps only the host name.",
          "Press Look up domain.",
          "Read the verdict first. Registered means at least 30 days remain, Expires soon means fewer than 30, and Expired means the date has passed. No verdict appears when the registry publishes no expiry date.",
          "Check the Registration record table for the registrar and the dates, then compare the Nameservers list with the DNS provider you expect to be in charge.",
          "Go through Status codes. Hold, pending delete and redemption states are marked in red, inactive and renew prohibited in amber, and everything else is shown for information.",
        ],
        sections: [
          {
            h: "What does each field in a WHOIS record mean?",
            p: [
              "In a WHOIS record, Registered on is the creation date of the current registration, not of the name's first ever use. If a domain lapsed and someone registered it again, the clock restarted, so this date can be far younger than the site that once lived there. Expires on is the end of the period paid for so far, and an automatic renewal moves it forward, sometimes only shortly before or after the old date. Last changed records the latest edit to the registry entry, such as a renewal or a nameserver update.",
              "Registrant and Registrant country appear only when the registry publishes them, which for most domains it does not. Registrar abuse contact is the address for reporting spam, phishing or malware hosted on the domain.",
              "Nameservers should match the company that hosts your DNS. A mismatch after a move means the change was never made at the registrar or has not been accepted yet. DNSSEC reads Signed when the registry record says the delegation is signed. If you plan to switch DNS hosts while it is signed, turn DNSSEC off at the registrar or move the keys first, or the domain can stop resolving for anyone whose resolver validates signatures.",
            ],
          },
          {
            h: "What do WHOIS status codes mean, and when should you act?",
            p: ["WHOIS status codes show what the registrar and the registry allow or block for a domain: most are routine locks and grace periods that need no action, while hold, redemption period and pending delete need action at once. Status values come from EPP, the protocol registrars use to talk to registries (RFC 5731, with the grace period codes added by RFC 3915). RDAP spells them as separate words (RFC 8056), so clientTransferProhibited appears as client transfer prohibited. Codes that start with client are set by the registrar, and codes that start with server are set by the registry. The ones that matter most:"],
            list: [
              "client transfer prohibited: the normal lock against unauthorised transfers. Leave it on, and ask your registrar to lift it only while you are moving the domain.",
              "client hold or server hold: the domain is suspended and does not resolve. Contact the registrar; unpaid fees, unverified contact details and legal disputes are among the reasons a hold is set.",
              "redemption period: the registration expired and the domain was taken out of the zone. The previous owner can usually still restore it through the registrar, for a fee, before it moves to pending delete.",
              "pending delete: the domain is about to be deleted and released for anyone to register.",
              "inactive: no nameservers are attached, so nothing on the domain resolves. Add nameservers at the registrar.",
              "add period, renew period, auto renew period and transfer period: short grace periods after a new registration, a renewal or a transfer. They need no action.",
            ],
          },
          {
            h: "Should you use a WHOIS lookup or a domain history check, and what can the WHOIS Lookup not show?",
            p: [
              "Use a WHOIS lookup for the current registration and a domain history check for the domain's past. A registration record describes the current registration only. It cannot tell you how long a website has existed, whether the name was dropped and picked up by someone else, or what it used to host. For that, run the Domain History Checker, which compares the Wayback Machine's first capture of the domain with the registration date from this same RDAP record and flags years with no archived copies.",
              "To watch renewal dates for a portfolio, the Domain Expiry Checker takes up to 20 domains and sorts them by days left. To see what the nameservers actually answer, as opposed to which nameservers the registry lists, use the DNS Record Lookup.",
              "The WHOIS Lookup shows only what the registry publishes through RDAP, so some answers are missing or delayed:",
            ],
            list: [
              "Owner details: names, street addresses and phone numbers are redacted for most domains, so the record rarely shows who owns a domain. The first question in the FAQ explains where to go instead.",
              "Registry record only: the tool reads the registry's record and does not follow the link onward to the registrar's own RDAP service, where some registrars publish extra fields.",
              "Extensions without RDAP: a country extension with no RDAP service registered with IANA returns No record, even when the domain exists.",
              "Registrable domain guess: the tool keeps the last two labels of the name, or three for endings such as co.uk and com.au, so a rare suffix outside those patterns can be cut in the wrong place.",
              "Cached results: a lookup is kept for up to an hour, so a renewal or nameserver change made minutes ago may not show yet.",
            ],
          },
        ],
        faq: [
          ["Can I find out who owns a domain?", "Usually not from the public record. ICANN's Registration Data Policy, in force since 21 August 2025, requires registrars and registries to redact personal data such as the registrant's name, street address and phone number where the law requires it, and allows them to redact it for other reasons as well. Where the email is redacted, the registrar must publish an email address or a web form for reaching the registrant, so start on the registrar's website. People with a legitimate interest, such as law enforcement, intellectual property and cybersecurity professionals, can ask for non-public data through ICANN's Registration Data Request Service (RDRS), which passes the request to registrars that take part."],
          ["Why does it say No record for a domain that works?", "RDAP.org only knows the RDAP services registered with IANA, and some country extensions have none, so the lookup comes back empty even though the domain exists. Check that country's registry website directly. An unregistered name gives the same result."],
          ["What is the difference between WHOIS and RDAP?", "Both publish registration data. WHOIS is an older text protocol whose output format was never standardised. RDAP returns structured JSON over HTTPS with defined field names, and ICANN calls it the replacement for WHOIS."],
          ["Why is the expiry date in the past when the site still works?", "The registry may be holding the domain in a grace period after the date, or an automatic renewal has not been recorded yet. If it is your domain, check with the registrar the same day. A result can also be up to an hour old, because lookups are cached for that long."],
          ["Why do these nameservers differ from the NS records in a DNS lookup?", "The nameserver list in the WHOIS Lookup is the delegation held at the registry, which tells resolvers where to go. The NS records in DNS are published by those nameservers themselves. The two should agree. When they do not, update whichever is out of date, which after a change of DNS host is usually the registrar side."],
        ],
      },
    },
    {
      slug: "domain-expiry-checker", name: "Domain Expiry Checker", kind: "A", button: "Check expiry dates",
      lead: "Check when up to 20 domains expire, straight from each registry's RDAP record, sorted by days left so none of them lapses by accident.",
      fields: [{ id: "domains", label: "Domains", hint: "one per line, up to 20", type: "textarea", rows: 6, placeholder: "example.com\nexample.org" }],
      test: { domains: TEST_DOMAIN + "\nwordpress.org" },
      run: function (v, ctx) {
        var list = PA.uniq(PA.lines(v.domains).map(function (l) { try { return PA.rootDomain(hostOf(l.split(/[\s,]+/)[0])); } catch (e) { return ""; } }).filter(Boolean));
        if (!list.length) throw new Error("Enter at least one domain, one per line.");
        if (list.length > 20) throw new Error("That is " + list.length + " domains. This tool checks up to 20 at a time, so split the list.");
        var done = 0;
        return PA.pool(list, 4, function (dm) { return ctx.up("rdap", { domain: dm }).then(function (d) { ctx.progress("Checked " + (++done) + " of " + list.length); return d; }); }).then(function (res) {
          var rows = res.map(function (d, i) {
            if (d.error) return { dm: list[i], left: null, state: "Lookup failed", badge: "warn", note: d.error };
            if (!d.found) return { dm: list[i], left: null, state: "No record", badge: "warn", note: "Not registered, or the extension has no RDAP service." };
            var left = daysTo(d.expires);
            return { dm: list[i], left: left, exp: day(d.expires), registrar: d.registrar, state: left == null ? "No expiry date published" : left < 0 ? "Expired" : left < 30 ? "Under 30 days" : left < 90 ? "Under 90 days" : "OK", badge: left == null ? "warn" : left < 30 ? "bad" : left < 90 ? "warn" : "ok" };
          }).sort(function (a, b) { return (a.left == null ? 1e9 : a.left) - (b.left == null ? 1e9 : b.left); });
          var known = rows.filter(function (r) { return r.left != null; });
          return [
            { stats: [["Domains checked", rows.length], ["Expiring within 30 days", known.filter(function (r) { return r.left < 30; }).length], ["Expiring within 90 days", known.filter(function (r) { return r.left < 90; }).length], ["Soonest expiry", known.length ? known[0].exp : "Not known", known.length ? known[0].dm : ""]] },
            { title: "Expiry dates", csv: "domain-expiry.csv", table: { head: ["Domain", "Status", "Expires on", "Days left", "Registrar"], rows: rows.map(function (r) { return [r.dm, { badge: r.badge, text: r.state }, r.exp || "", r.left == null ? "" : r.left, r.registrar || r.note || ""]; }) } },
            { note: "Dates come from each registry's RDAP record. A registrar set to renew automatically will usually extend the date shortly before or just after it passes." },
          ];
        });
      },
      guideUpdated: "December 2026 against ICANN's Expired Registration Recovery Policy, ICANN's registrant FAQ on domain name renewals and expiration, and the grace and pending period terms in ICANN's gTLD registry agreements",
      guide: {
        about: [
          "The Domain Expiry Checker is a free Passive Array tool, with no sign-up, that shows when up to 20 domains expire and sorts them by the days left. For each domain it reads the expiry date and the registrar from the registry's public registration record, then marks anything under 30 days in red, anything under 90 days in amber and everything else as OK. A domain that expires takes its website and its email down with it, and once the registry deletes the name, anyone can register it.",
          "The dates come from RDAP, the Registration Data Access Protocol, which ICANN describes as the replacement for WHOIS. Each lookup goes through RDAP.org, which forwards it to the RDAP server listed with IANA for the domain's extension, normally the registry's own. Up to 4 domains are looked up at the same time, and a progress line counts them off.",
          "Only the registrable domain has an expiry date, so a subdomain such as shop.example.com is checked as example.com, and duplicates are removed before the lookup. The result shows four figures (domains checked, expiring within 30 days, expiring within 90 days, and the soonest expiry date with its domain) and an Expiry dates table with one row per domain, which can be downloaded as domain-expiry.csv.",
        ],
        how: [
          "Type or paste the domains into the Domains box, one per line, up to 20. Full addresses such as https://www.example.com/page work too, because the tool keeps only the host name. Only the first item on each line is read, so put comma separated lists on separate lines.",
          "Press Check expiry dates and wait for the progress line to reach the last domain.",
          "Read the four figures first: Expiring within 30 days and Expiring within 90 days show at a glance whether anything needs attention.",
          "Go down the Expiry dates table, which lists the soonest expiry first and puts domains with no known date at the bottom. The last column names the registrar.",
          "Renew every red or amber domain at its registrar, or confirm that auto renew is on, then download the CSV to keep a record or to set calendar reminders.",
        ],
        sections: [
          {
            h: "What does each status in the Domain Expiry Checker mean?",
            p: [
              "The Domain Expiry Checker gives every domain one of seven statuses, based on the whole days left between now and the expiry date in the registry record. The Expiring within 30 days and Expiring within 90 days figures include domains that have already expired, and Soonest expiry shows the earliest date among the domains that have one.",
            ],
            list: [
              "OK (green): 90 days or more are left.",
              "Under 90 days (amber): 30 to 89 days are left. Check that auto renew is on and that the payment card at the registrar is still valid.",
              "Under 30 days (red): fewer than 30 days are left. Renew now.",
              "Expired (red): the expiry date has passed. The domain may keep working for a few days, but the registrar can switch it off at any time.",
              "No expiry date published (amber): the registry has a record for the domain but shows no expiry date, which happens with some country extensions.",
              "No record (amber): the registry has no public record. The domain is not registered, or its extension has no RDAP service listed with IANA.",
              "Lookup failed (amber): the RDAP service did not answer or returned an error. Run the check again later.",
            ],
          },
          {
            h: "What happens when a domain expires?",
            p: [
              "An expired domain on a generic extension such as .com, .net or .org does not disappear on the expiry date. ICANN's Expired Registration Recovery Policy and the grace periods in ICANN's registry agreements set the minimum steps, and each registrar adds its own deadlines and fees on top. Country code extensions such as .uk or .de follow their own registry's rules, so check the registrar's terms for those.",
            ],
            list: [
              "Before expiry: the registrar must send renewal reminders about one month and about one week before the expiry date.",
              "Just after expiry: the registrar must send another notice within five days. Where the registry allows it, the registrar must also interrupt the domain's DNS for at least the last eight days in which the owner can still renew, so the website and email stop working.",
              "Auto renew grace period: at the registry, an expired name is renewed for a year automatically, and the registrar has up to 45 days to keep or delete it. Registrars set their own, often shorter, deadline for renewing at the normal price.",
              "Redemption grace period: once the registrar deletes the name, the registry holds it for 30 days with DNS switched off. The previous owner can still restore it through the registrar, usually for a restore fee.",
              "Pending delete: if nobody restores the name, it stays in pending delete for 5 days and is then released for anyone to register.",
            ],
          },
          {
            h: "Why does an expiry date jump a year ahead, or stay in the past while the site still works?",
            p: [
              "The expiry date in the registry record does not always match what the owner has paid for. When a registry renews names automatically at expiry, the date can move forward a year on the expiry day even though the owner has not paid the registrar, because the registrar can still delete the name during the 45 day auto renew grace period. A date that moved forward is a good sign, not proof that the domain is safe: the registrar account shows the real state.",
              "The opposite also happens: a date in the past for a domain that still works. The registry may be holding the name in a grace period, or a renewal has not been recorded yet. Lookups are cached for up to an hour, so a renewal made a few minutes ago may not show either. If it is your domain, check the registrar account the same day.",
            ],
          },
          {
            h: "What can the Domain Expiry Checker not tell you?",
            p: ["The Domain Expiry Checker reads one public date per domain, so some questions stay open:"],
            list: [
              "Auto renew and payment: the registry record does not show whether auto renew is on or whether the card on file will work. Check both in the registrar account.",
              "Extensions without RDAP: a country extension with no RDAP service listed with IANA returns No record even when the domain exists. Check that country's registry website instead.",
              "Registrable domain guess: the tool keeps the last two labels of a name, or three for endings such as co.uk and com.au, so a rare suffix outside those patterns can be cut in the wrong place.",
              "20 domains per check: a longer list is refused with a message, so split it into batches of 20.",
              "No alerts: the tool checks dates only when you press the button and sends no reminders. Keep the CSV and set calendar reminders, and watch for the registrar's renewal notices.",
              "SSL certificates: a certificate has its own end date, unrelated to the domain's. Check it with the SSL Certificate Checker.",
            ],
          },
        ],
        faq: [
          ["How do I check when a domain expires?", "Enter the domain in the Domain Expiry Checker and press Check expiry dates. The tool reads the expiry date from the registry's RDAP record and shows it with the days left and the registrar. For one domain with its full record, including status codes and nameservers, the WHOIS Lookup shows the same date alongside the other fields."],
          ["Can I check subdomains?", "Expiry belongs to the registrable domain, not to its subdomains. If you enter blog.example.com, the Domain Expiry Checker checks example.com, and two subdomains of the same domain are checked once."],
          ["How long after expiry can I still renew a domain?", "It depends on the registrar and the extension. For generic extensions, ICANN's Expired Registration Recovery Policy lets the owner renew from the expiry date through the period in which the registrar has switched off the domain's DNS, and registrars publish their own deadlines on top of that. After the registrar deletes the name, it can usually still be restored during the 30 day redemption grace period, for a restore fee."],
          ["Does an expired domain hurt SEO?", "An expired domain hurts SEO once the website stops loading. After expiry the registrar interrupts the domain's DNS, so visitors and search engine crawlers cannot reach the site, and pages that stay unreachable can drop out of search results. If the name is released and someone else registers it, the new owner gets the traffic from every link that still points to it."],
          ["Is my list of domains stored?", "No. The Domain Expiry Checker sends each domain to the RDAP lookup and shows the result in your browser, and nothing is stored. Lookups can be cached for up to an hour, so the same domain checked twice in that time gives the same answer."],
        ],
      },
    },
    {
      slug: "dns-record-lookup", name: "DNS Record Lookup", kind: "A", button: "Look up records", live: true,
      lead: "Look up the A, AAAA, CNAME, MX, TXT, NS, SOA and CAA records of any domain or subdomain, with TTLs. Free, no sign-up.",
      fields: [
        { id: "name", label: "Domain or subdomain", type: "text", placeholder: "example.com" },
        { id: "type", label: "Record type", type: "select", half: true, value: "ALL", options: [["ALL", "All common types"], "A", "AAAA", "CNAME", "MX", "TXT", "NS", "SOA", "CAA"] },
        { id: "resolver", label: "Resolver", type: "select", half: true, value: "cloudflare", options: RESOLVERS },
      ],
      test: { name: TEST_DOMAIN },
      run: function (v, ctx) {
        var host = hostOf(v.name), types = v.type === "ALL" || !v.type ? ["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SOA", "CAA"] : [v.type];
        return PA.pool(types, 4, function (t) { return ctx.dns(host, t, v.resolver); }).then(function (res) {
          var rows = [], seen = {}, failed = [], rcode = 0;
          res.forEach(function (r, i) {
            if (r.error) return failed.push(types[i]);
            if (r.status) rcode = r.status;
            (r.answers || []).forEach(function (a) { var k = a.type + "|" + a.name + "|" + a.data; if (seen[k]) return; seen[k] = 1; rows.push([a.type, a.name, a.data, ttl(a.ttl)]); });
          });
          if (failed.length === types.length) throw new Error("The resolver did not answer. Try again, or pick another resolver.");
          var order = ["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SOA", "CAA"];
          rows.sort(function (a, b) { return order.indexOf(a[0]) - order.indexOf(b[0]); });
          var n = function (t) { return rows.filter(function (r) { return r[0] === t; }).length; };
          return [
            rcode === 3 ? { verdict: ["bad", "No such name", host + " does not exist in DNS (NXDOMAIN). Check the spelling, or the record has not been created yet."] } : !rows.length ? { verdict: ["warn", "No records", "The name exists, but it has no " + (types.length > 1 ? "records of the common types" : types[0] + " record") + "."] } : null,
            rows.length ? { stats: [["Records found", rows.length], ["A and AAAA", n("A") + n("AAAA")], ["MX", n("MX")], ["TXT", n("TXT")], ["NS", n("NS")]] } : null,
            rows.length ? { title: "DNS records for " + host, csv: "dns-records.csv", table: { head: ["Type", "Name", "Value", "TTL"], rows: rows } } : null,
            failed.length && failed.length < types.length ? { note: "The resolver did not answer for: " + failed.join(", ") + ". Run the lookup again to fill the gaps." } : null,
            { note: "Answers come from the resolver's cache, so the TTL shown is the time left before that resolver asks again, not the full TTL set on the record." },
          ];
        });
      },
      guideUpdated: "December 2026 against RFC 1034 and RFC 1035 (the DNS), RFC 2181, RFC 2308 (negative caching), RFC 3596 (AAAA), RFC 4035 (DNSSEC validation), RFC 5321 (MX), RFC 7208 (SPF) and RFC 8659 (CAA)",
      guide: {
        about: [
          "A DNS record lookup shows what a domain publishes in DNS right now: where its website lives, which servers accept its email, which text records prove ownership and which nameservers are in charge. Type a domain or subdomain and the Passive Array DNS Record Lookup, free and with no sign-up, asks a public resolver for eight record types, A, AAAA, CNAME, MX, TXT, NS, SOA and CAA, then lists every answer in one table with its type, the name it belongs to, its value and its time to live.",
          "The questions travel over HTTPS to the resolver you pick: Cloudflare, Google, Quad9, AliDNS or AdGuard DNS. A recursive resolver answers from its cache when it can and asks the domain's own nameservers when it cannot, so the table shows what people using that resolver are being told, which can trail an edit you made a few minutes ago. Each answer is also kept for up to a minute after a lookup, so an instant repeat returns the same result.",
          "You can paste a full URL: the scheme, path and port are stripped, and a name written in another script is converted to its ASCII form before the query is sent.",
        ],
        how: [
          "Type the name in Domain or subdomain, for example example.com, www.example.com or _dmarc.example.com. The name is queried exactly as typed; the tool does not move up to the parent domain.",
          "Leave Record type on All common types to fetch all eight at once, or pick a single type when you only care about, say, the MX records.",
          "Choose a Resolver. Cloudflare is the default; switch when you want to see what another provider has cached.",
          "Press Look up records. Once a result is on screen, changing Record type or Resolver runs the lookup again by itself.",
          "Read the counts, then the table. Download the CSV to keep a snapshot of these records before you change anything at your DNS host.",
        ],
        sections: [
          {
            h: "What does each DNS record type mean?",
            p: ["Each DNS record type answers one question about a name: A and AAAA give its IP addresses, CNAME makes it an alias, MX names its mail servers, TXT holds text such as SPF and verification strings, NS and SOA describe the zone, and CAA limits which certificate authorities may issue for it. In the DNS Record Lookup table every row is one answer. The Name column normally repeats what you typed, but when the name is an alias you also get rows for the alias target, because the resolver follows the CNAME and returns the records found at its end. TTL appears in seconds, minutes, hours or days."],
            list: [
              "A and AAAA: the IPv4 and IPv6 addresses of the server (RFC 1035 and RFC 3596). Several A rows for one name are normal for load balanced or proxied sites.",
              "CNAME: this name is an alias for another name. RFC 1034 and RFC 2181 forbid any other data at a name that holds a CNAME, which is why the bare domain, home to the SOA and NS records, cannot be one.",
              "MX: the mail servers for the name, each with a preference number. RFC 5321 tells sending servers to try the lowest number first and fall back to higher ones.",
              "TXT: free text. It carries SPF policies, which begin with v=spf1, and the verification strings that services ask you to add to prove you control a domain. A long value stored as several strings is shown joined into one.",
              "NS: the nameservers holding the authoritative copy of the zone. They should match the nameservers set at your registrar.",
              "SOA: a single row describing the zone: its primary nameserver, the administrator's mailbox written with a dot in place of the @, a serial number for the zone version, and the refresh, retry, expire and minimum timers. RFC 2308 uses the smaller of the minimum field and the SOA's own TTL as the time resolvers cache a negative answer. It appears only for the name at the top of a zone, usually the bare domain.",
              "CAA: the certificate authorities allowed to issue certificates for the name. RFC 8659 requires a CA to check it before issuing. When a name has no CAA record the check climbs to its parent domain, so an empty result for www does not mean any authority may issue; look at the bare domain too.",
            ],
          },
          {
            h: "Why does a DNS lookup show no records or the wrong value?",
            p: [
              "A DNS lookup shows no records or an old value when the name was never created, the record sits in a zone your domain no longer uses, a resolver still holds a cached answer, or DNSSEC validation fails. In the DNS Record Lookup, No such name means the resolver returned NXDOMAIN: nothing at all exists at that name. Check the spelling, then check that the record was created in the zone your domain really uses. If you moved DNS hosts, the NS rows tell you which provider is answering, and edits made at the old provider have no effect.",
              "No records means the name exists but holds none of the types you asked for. That is expected for a subdomain asked for MX or NS. It can also hide a fault: a resolver that validates DNSSEC refuses to pass on answers whose signatures fail and reports a server failure instead (RFC 4035), which this tool shows as an empty result. If a name you know has records comes back empty from every resolver, check whether DNSSEC was left switched on at the registrar after a move to new nameservers.",
              "A value that differs from your DNS dashboard usually has one of three causes. The resolver still holds the old answer until the TTL in the table runs down. A proxy service is answering with its own addresses in front of your server. Or your DNS host is publishing an alias at the bare domain as plain A records, a workaround some hosts offer because a bare domain cannot hold a CNAME record.",
              "When the resolver fails to answer for some types, a note under the table names them; run the lookup again to fill the gaps. When it does not answer at all, pick another resolver.",
            ],
          },
          {
            h: "Should you use a DNS record lookup or a DNS propagation checker, and what can the DNS Record Lookup not show?",
            p: [
              "Use a DNS record lookup to see everything one name publishes, and a DNS propagation checker to see whether one changed record has reached the big public resolvers. The DNS Record Lookup asks one resolver about many record types, so it answers the question of what a name publishes. The DNS Propagation Checker works the other way round: it asks Cloudflare, Google, Quad9, AliDNS and AdGuard for one record type at the same moment and lines their answers up, with an optional expected value that marks each resolver as matching or not. Reach for it straight after an edit, when what you need to know is whether the new value has reached the big public resolvers.",
              "Mail records have narrower tools of their own. The MX Lookup names the email provider behind the mail servers, and the SPF, DKIM and DMARC checkers read those TXT records and explain each part, which this table does not attempt.",
              "The DNS Record Lookup reports what one public resolver says about one name, so some records never appear:",
            ],
            list: [
              "Eight record types only: A, AAAA, CNAME, MX, TXT, NS, SOA and CAA. SRV, PTR, DS, DNSKEY and HTTPS records are not queried.",
              "One name per lookup: the tool does not list a domain's subdomains or transfer a whole zone. The Subdomain Finder lists subdomains that appear in public certificate transparency logs.",
              "Public view only: the query goes to a public resolver, so names that exist only inside a company network are not visible.",
              "Cached answers: the resolver may still hold an older answer until its TTL runs out, and each answer is also kept on our side for up to a minute.",
              "Failures shown as empty: a server failure, such as a DNSSEC validation error, comes back as No records rather than as a separate error.",
            ],
          },
        ],
        faq: [
          ["Why are there no NS or MX records on a subdomain?", "NS and MX records normally live on the main domain. A subdomain usually has only an A, AAAA or CNAME record unless it has been delegated or set up to receive mail."],
          ["What does the TTL column show?", "Time to live is the number of seconds a resolver may keep an answer before asking again (RFC 1035). Because the DNS Record Lookup reads from a resolver's cache, the figure is the time remaining on that cached copy, so it counts down between lookups and is often lower than the value set in your zone."],
          ["Which resolver should I pick?", "For a general check the default, Cloudflare, is fine. Switch to compare caches after a change, or when one provider times out. If two resolvers disagree, the old answer will disappear from each one once its remaining TTL reaches zero."],
          ["How do I look up a DMARC or DKIM record?", "Type the full name where the record lives: _dmarc.example.com for DMARC, or selector._domainkey.example.com for DKIM, where selector is the label your mail provider gave you. Set Record type to TXT. The DMARC and DKIM checkers in this toolkit build those names from the domain, the DKIM one trying common selectors if you have none, and explain what the record says."],
          ["Can I see every record in a zone?", "Not with ordinary queries. Each DNS question names one host and one type, so a lookup only finds what you ask for. Records on other subdomains, or of types outside the eight listed here, will not appear. Your DNS host's dashboard or zone export is the place to see everything."],
        ],
      },
    },
    {
      slug: "dns-propagation-checker", name: "DNS Propagation Checker", kind: "A", button: "Check propagation", live: true,
      lead: "Ask five public DNS resolvers for the same record and see whether a DNS change has reached all of them.",
      fields: [
        { id: "name", label: "Domain or subdomain", type: "text", placeholder: "example.com" },
        { id: "type", label: "Record type", type: "select", half: true, value: "A", options: ["A", "AAAA", "CNAME", "MX", "TXT", "NS"] },
        { id: "expect", label: "Expected value", hint: "optional", type: "text", half: true, placeholder: "e.g. 203.0.113.10" },
      ],
      test: { name: TEST_DOMAIN },
      run: function (v, ctx) {
        var host = hostOf(v.name), type = v.type || "A", expect = String(v.expect || "").trim().toLowerCase().replace(/\.$/, "");
        return Promise.all(RESOLVERS.map(function (r) { return soft(ctx.dns(host, type, r[0])); })).then(function (res) {
          var rows = res.map(function (r, i) {
            if (r.down) return { label: RESOLVERS[i][1], down: true };
            var vals = typed(r, type).map(function (a) { return a.data.toLowerCase().replace(/\.$/, ""); }).sort();
            var ttls = typed(r, type).map(function (a) { return a.ttl; });
            return { label: RESOLVERS[i][1], vals: vals, key: vals.join(" | "), status: r.status, ttl: ttls.length ? Math.min.apply(null, ttls) : null };
          });
          var up = rows.filter(function (r) { return !r.down; });
          if (!up.length) throw new Error("None of the resolvers answered. Try again in a moment.");
          var keys = PA.uniq(up.map(function (r) { return r.key; })), agree = keys.length === 1, none = up.every(function (r) { return !r.vals.length; });
          var match = function (r) { return expect ? r.vals.some(function (x) { return x.indexOf(expect) > -1; }) : null; };
          var matched = expect ? up.filter(match).length : 0;
          var verdict = none ? ["warn", "No record", "No resolver returned a " + type + " record for " + host + "."]
            : expect ? (matched === up.length ? ["ok", "Propagated", "All " + up.length + " resolvers that answered return the expected value."] : matched ? ["warn", "Partly propagated", matched + " of " + up.length + " resolvers return the expected value. The rest still hold the old answer in their cache."] : ["bad", "Not seen yet", "No resolver returns the expected value yet."])
            : agree ? ["ok", "Consistent", "All " + up.length + " resolvers that answered return the same " + type + " record."] : ["warn", "Answers differ", "The resolvers return " + keys.length + " different answers. A change may still be spreading, or the domain serves different answers by region."];
          return [
            { verdict: verdict },
            { stats: [["Resolvers answering", up.length + " of " + rows.length], ["Different answers", none ? 0 : keys.length], expect ? ["Matching expected", matched + " of " + up.length] : ["Record type", type]] },
            { title: type + " record for " + host, table: { head: ["Resolver", "Result", "Answer", "TTL left"], rows: rows.map(function (r) {
              if (r.down) return [r.label, { badge: "warn", text: "Unavailable" }, "This resolver did not answer.", ""];
              var m = match(r);
              return [r.label, !r.vals.length ? { badge: "warn", text: r.status === 3 ? "NXDOMAIN" : "No record" } : m === false ? { badge: "bad", text: "Different" } : { badge: "ok", text: m ? "Matches" : "Found" }, r.vals.join("\n") || (DNS_RCODE[r.status] || "No answer"), r.ttl == null ? "" : ttl(r.ttl)];
            }) } },
            { note: "These are five large public resolvers. They are a good sample of what the internet sees, but an individual internet provider can hold an older answer until its own cache expires." },
          ];
        });
      },
      guideUpdated: "December 2026 against RFC 1034 and RFC 1035 (the DNS and TTL), RFC 2308 (negative caching) and the cache flush pages of Google Public DNS and Cloudflare 1.1.1.1",
      guide: {
        about: [
          "A DNS propagation checker shows whether a changed DNS record has reached the resolvers people use. A DNS change does not travel outwards: the new value is live on the domain's authoritative nameservers as soon as it is saved, but each recursive resolver keeps serving its cached copy of the old answer until that copy's time to live (TTL) runs out. The Passive Array DNS Propagation Checker, free and with no sign-up, asks five large public resolvers, Cloudflare (1.1.1.1), Google (8.8.8.8), Quad9 (9.9.9.9), AliDNS (223.5.5.5) and AdGuard DNS, for the same record at the same moment over DNS over HTTPS, and lines up their answers.",
          "Add the value you expect, such as a new IP address, and each resolver is marked as Matches or Different, with a verdict on whether the change has reached all, some or none of them. Without an expected value, the DNS Propagation Checker tells you whether the five answers agree.",
          "Six record types can be checked: A, AAAA, CNAME, MX, TXT and NS. A subdomain such as www.example.com or _dmarc.example.com works as well as a bare domain, a pasted URL is cut down to its host name, and a name in another script is converted to its ASCII form. Each answer is kept for up to a minute, so an instant repeat returns the same result.",
        ],
        how: [
          "Type the name in Domain or subdomain exactly as it is set up at your DNS host, for example example.com or www.example.com.",
          "Pick the Record type you changed: A, AAAA, CNAME, MX, TXT or NS. A is the default.",
          "Optionally, type the new value in Expected value, for example 203.0.113.10.",
          "Press Check propagation.",
          "Read the verdict and the table. For any resolver that still shows the old answer, check again once its TTL left has run down.",
        ],
        sections: [
          {
            h: "What do the DNS Propagation Checker results mean?",
            p: [
              "The DNS Propagation Checker result starts with a verdict, then three figures and a table with one row per resolver. Resolvers marked Unavailable are left out of the verdict, and when none answers at all the check stops with an error.",
              "A resolver counts as matching when one of its answers contains the expected text, compared in lower case with any final dot removed. Part of a TXT record or the host name of an MX record is therefore enough, but 203.0.113.1 also matches 203.0.113.10, so type the full value.",
              "What each part of the result shows:",
            ],
            list: [
              "Verdict with an expected value: Propagated when every resolver that answered returns it, Partly propagated with a count such as 3 of 5, or Not seen yet when none does.",
              "Verdict without an expected value: Consistent when every resolver that answered returns the same record, or Answers differ with the number of different answers.",
              "No record: no resolver returned a record of the chosen type for the name.",
              "Figures: Resolvers answering (out of 5), Different answers, and Matching expected or, without an expected value, the record type.",
              "Result column: Found, Matches or Different when the resolver returned the record, NXDOMAIN when the name does not exist, No record when it holds no record of that type, and Unavailable when the resolver did not answer.",
              "Answer column: the values returned, one per line, or the DNS response code, such as Server failure, when there are none.",
              "TTL left: the smallest remaining TTL among the resolver's answers, the time until it asks the authoritative nameservers again.",
            ],
          },
          {
            h: "How long does DNS propagation take?",
            p: [
              "DNS propagation takes up to the TTL of the old record, counted from the moment each resolver last fetched it. TTL is the number of seconds a resolver may keep an answer (RFC 1035), so a record with a TTL of 3600 has reached every resolver no more than an hour after the change, plus any delay at your DNS host in publishing it. The TTL left column shows how long each resolver still has to wait.",
              "Nameserver changes are slower, because the delegation records in the parent zone carry their own TTL: the .com registry publishes them with a TTL of 172800 seconds, which is 48 hours, and the registrar must first send the change to the registry. A brand-new name can also be held back by negative caching: if a resolver looked the name up before it existed, RFC 2308 lets it keep the no such name answer for the smaller of the zone's SOA minimum field and the SOA record's own TTL.",
              "Example: on 23 December 2026 the DNS Propagation Checker asked for the A record of passivearray.com. Cloudflare, Google, AliDNS and AdGuard DNS all returned 216.198.79.1 with 30 minutes of TTL left, Quad9 did not answer and was left out, and the verdict was Consistent.",
            ],
          },
          {
            h: "Why do the resolvers show different answers when nothing changed?",
            p: [
              "Resolvers show different answers for an unchanged record when the domain answers by location or rotates its addresses. Sites behind content delivery networks, load balancers and geographic DNS services give each resolver the addresses closest to where the question came from, so two resolvers can hold different, equally correct answers. The DNS Propagation Checker compares the full sorted set of answers from each resolver, so it reports Answers differ in that case even though no change is pending. For those domains, set an expected value and check that every resolver returns it.",
            ],
          },
          {
            h: "How can you speed up DNS propagation?",
            p: [
              "You speed up DNS propagation by lowering the record's TTL before the change, not after it. Lower the TTL, for example to 300 seconds, at least one full old TTL before the planned change, so every cached copy expires quickly when you switch, then raise the TTL again once the new value has reached every resolver.",
              "After a change, you cannot make an internet provider's resolver drop its cached answer early. Two of the five resolvers in this tool offer a manual reset: Google Public DNS has a Flush Cache page and Cloudflare has a Purge Cache page for 1.1.1.1, each of which clears one name and record type from that resolver's cache. Your own computer and browser keep a DNS cache too, which you can clear with ipconfig /flushdns on Windows.",
            ],
          },
          {
            h: "Why does a resolver show NXDOMAIN, No record or Unavailable?",
            p: [
              "NXDOMAIN means the resolver was told the name does not exist at all, No record means the name exists but holds no record of the type you chose, and Unavailable means the resolver did not answer our request. NXDOMAIN on a new subdomain usually means the record was created under a different name, in a zone your domain no longer uses, or that the resolver is still holding a negative answer from before the record existed.",
              "No record is expected when you ask for a type the name does not use, such as MX on www. The same badge also appears for a server failure, for example when DNSSEC validation fails or the domain's nameservers do not reply, and the Answer column then reads Server failure. Unavailable means the resolver gave no reply within 6 seconds; the DNS Propagation Checker leaves it out of the verdict, and a second check usually fills the gap.",
            ],
          },
          {
            h: "Should you use the DNS Propagation Checker or the DNS Record Lookup?",
            p: [
              "Use the DNS Propagation Checker to see whether one changed record has reached five public resolvers, and the DNS Record Lookup to see everything one name publishes. The DNS Record Lookup asks a single resolver for eight record types at once, including SOA and CAA. For mail records, the MX Lookup names the email provider, and the SPF, DKIM and DMARC checkers read those TXT records and explain each part.",
            ],
          },
          {
            h: "What can the DNS Propagation Checker not tell you?",
            p: [
              "The DNS Propagation Checker samples five public resolvers from one place, so it has limits:",
            ],
            list: [
              "Five resolvers, not every network: an internet provider's or company's own resolver can hold the old answer until its cached copy expires.",
              "One location: the questions are sent from our server, and resolvers such as Cloudflare and Google answer from their site nearest to it, so domains that answer by location show the answer for that region only.",
              "Six record types: A, AAAA, CNAME, MX, TXT and NS. SOA, CAA and SRV records are not checked here.",
              "Contains matching: an expected value matches any answer that contains it, so a short value can match more than intended.",
              "Failures shown as No record: a server failure gets the same badge as a missing record; read the Answer column to tell them apart.",
              "One-minute cache: each answer is kept on our side for up to a minute, so a check repeated within that time returns the same result.",
            ],
          },
        ],
        faq: [
          ["Why does my website still show the old site after a DNS change?", "Your device, your browser or your internet provider's resolver is still holding the old answer. Check the name in the DNS Propagation Checker: if the five public resolvers already return the new value, clear your computer's DNS cache, restart the browser, or wait for your provider's cached copy to expire."],
          ["Why is the TTL left different at each resolver?", "Each resolver fetched the record at a different time, and its copy counts down from the record's full TTL from that moment. A resolver with a low TTL left will ask the authoritative nameservers again soon; one with a high value will keep its current answer for longer."],
          ["Can I check email records with the DNS Propagation Checker?", "Yes. Choose MX to check mail servers, or TXT to check an SPF record on the domain, a DMARC record on _dmarc.example.com or a DKIM key on selector._domainkey.example.com. Put a distinctive part of the new value, such as include:_spf.google.com, in Expected value to see which resolvers have it."],
          ["Does DNS propagation affect SEO?", "DNS propagation affects SEO only during a server move, when some visitors and crawlers still reach the old server. Keep the old server serving the same pages until the DNS Propagation Checker shows the new value at every resolver and the old TTL has passed, so no visitor or crawler meets an error page during the switch."],
        ],
      },
    },
    {
      slug: "mx-lookup", name: "MX Lookup", kind: "A", button: "Look up mail servers",
      lead: "Find the mail servers of a domain with their priorities and IP addresses, and see which email provider handles its mail.",
      fields: [{ id: "domain", label: "Domain", type: "text", placeholder: "example.com" }],
      test: { domain: TEST_DOMAIN },
      run: function (v, ctx) {
        var host = hostOf(String(v.domain || "").replace(/^.*@/, ""));
        return ctx.dns(host, "MX").then(function (r) {
          var mx = typed(r, "MX").map(function (a) { var m = a.data.trim().match(/^(\d+)\s+(\S+)$/); return m ? { pri: +m[1], host: m[2].replace(/\.$/, "").toLowerCase(), ttl: a.ttl } : null; }).filter(Boolean).sort(function (a, b) { return a.pri - b.pri; });
          if (r.status === 3) return [{ verdict: ["bad", "No such domain", host + " does not exist in DNS, so it cannot receive email."] }];
          if (!mx.length) return [{ verdict: ["warn", "No MX records", host + " has no MX records. Mail servers will fall back to the domain's A record if there is one, and most mail will not be delivered."] }];
          if (mx.length === 1 && (mx[0].host === "" || mx[0].host === ".")) return [{ verdict: ["warn", "Mail refused", host + " publishes a null MX record, which states that the domain accepts no email."] }];
          return PA.pool(mx.slice(0, 8), 4, function (m) { return ctx.dns(m.host, "A"); }).then(function (as) {
            var providers = PA.uniq(mx.map(function (m) { return mailProvider(m.host); }).filter(Boolean));
            var rows = mx.map(function (m, i) { var a = as[i], ips = a && !a.error ? typed(a, "A").map(function (x) { return x.data; }) : []; m.ips = ips; return [m.pri, m.host, ips.join("\n") || (i < 8 ? "Does not resolve" : "Not checked"), mailProvider(m.host) || "", ttl(m.ttl)]; });
            var dead = mx.slice(0, 8).filter(function (m) { return !m.ips.length; }), pris = PA.uniq(mx.map(function (m) { return m.pri; }));
            return [
              { stats: [["Mail servers", mx.length], ["Email provider", providers.join(", ") || "Not recognised"], ["Lowest priority value", mx[0].pri, "tried first"]] },
              { title: "MX records for " + host, csv: "mx-records.csv", table: { head: ["Priority", "Mail server", "IP address", "Provider", "TTL"], rows: rows } },
              { title: "Checks", checks: [
                dead.length ? ["fail", plural(dead.length, "mail server") + " did not resolve to an IPv4 address: " + dead.map(function (m) { return m.host; }).join(", ") + ".", "An MX record must point to a host name that has an A or AAAA record."] : ["pass", "Every mail server resolves to an IP address."],
                mx.length === 1 ? ["info", "There is one mail server. That is fine with a hosted provider, which balances load behind a single name."] : ["pass", mx.length + " mail servers give a fallback if one is unreachable."],
                mx.some(function (m) { return isIp4(m.host); }) ? ["fail", "An MX record points to an IP address. It must point to a host name."] : ["pass", "All MX records point to host names."],
                pris.length < mx.length && mx.length > 1 ? ["info", "Servers that share a priority value are used in turn to spread the load."] : null,
              ].filter(Boolean) },
            ];
          });
        });
      },
      guideUpdated: "December 2026 against RFC 5321 (SMTP, locating the mail server), RFC 7505 (null MX), RFC 2181 (MX targets must not be aliases) and Google Workspace's MX record setup pages",
      guide: {
        about: [
          "The MX Lookup is a free Passive Array tool, with no sign-up, that lists the mail servers of a domain in the order other servers use them, resolves each one to its IP address and names the email provider when it recognises the host names. MX (mail exchanger) records are the DNS records that tell sending mail servers where to deliver email for a domain. Each record has a priority number and a host name, and senders try the lowest number first, moving on only when that server cannot be reached.",
          "The records are fetched live through Cloudflare's 1.1.1.1 resolver over DNS over HTTPS. The MX Lookup then looks up the IPv4 address of up to 8 mail servers, 4 at a time, and matches the host names against 22 known email and filtering services, among them Google Workspace or Gmail, Microsoft 365, Zoho Mail, Proton Mail, Fastmail, Proofpoint, Mimecast and Namecheap email.",
          "The result shows three figures (the number of mail servers, the email provider and the lowest priority value, which is tried first), a table of every MX record with its priority, mail server, IP addresses, provider and TTL, which can be downloaded as mx-records.csv, and a list of checks. Use it to confirm a mail migration, to find out why mail to a domain bounces, or to see which provider a company uses.",
        ],
        how: [
          "Type the domain into the Domain box, such as example.com. An email address works too: everything up to the @ is removed.",
          "Press Look up mail servers.",
          "Check the Email provider figure to see who handles the domain's mail, and the table to see the mail servers in priority order.",
          "Read the checks: every mail server should resolve to an IP address, and every MX record should point to a host name.",
          "After you change MX records, run the lookup again. If the old servers still show, wait for the time in the TTL column to pass and check once more.",
        ],
        sections: [
          {
            h: "What do the MX Lookup results and checks mean?",
            p: [
              "The MX Lookup shows a single warning in place of the table when a domain cannot receive mail normally: No such domain when the domain does not exist in DNS, No MX records when the domain exists but publishes none, and Mail refused when the domain publishes a null MX record. Otherwise it lists the records and runs these checks:",
            ],
            list: [
              "Every mail server resolves to an IP address (pass), or a named server did not resolve to an IPv4 address (fail). A mail server with no address cannot receive mail, which often means an old record was left behind after a change of provider.",
              "One mail server (info) or several (pass). A single record is normal with hosted providers: Google Workspace's current setup, for example, is one record, smtp.google.com, with priority 1.",
              "All MX records point to host names (pass), or one points to an IP address (fail). RFC 5321 requires the MX record to contain a domain name that has its own A or AAAA record.",
              "Servers share a priority value (info): RFC 5321 tells senders to pick among them at random to spread the load.",
            ],
          },
          {
            h: "What does MX priority mean?",
            p: [
              "MX priority, also called preference, sets the order in which sending servers try a domain's mail servers. RFC 5321 says lower numbers are more preferred than higher ones, so the lowest value is tried first, and servers with the same value share the load. Only the order matters, not the size of the numbers: priorities 1 and 5 behave the same as 10 and 50.",
              "Google Workspace's older setup shows the pattern. ASPMX.L.GOOGLE.COM has priority 1, two ALT servers have priority 5 and two more have priority 10, so mail goes to the first server and falls back to the others only when it cannot be reached. Google says domains that use those five records and receive mail normally need not change them, while new setups use the single smtp.google.com record.",
            ],
          },
          {
            h: "What happens when a domain has no MX records?",
            p: [
              "A domain with no MX records falls back to its own address. RFC 5321 tells senders to treat the domain as if it had an implicit MX record pointing to itself, so mail goes to the server in the domain's A or AAAA record. Few websites run a mail server on that address, so in practice senders keep retrying, typically for about a week according to RFC 7505, and the mail then bounces. The MX Lookup reports such a domain as No MX records.",
              "A domain that should never receive email can say so with a null MX record, defined in RFC 7505: a single MX record with priority 0 and a single dot as the host name, with no other MX records beside it. Senders then fail at once instead of retrying. The MX Lookup reports such a domain as Mail refused.",
            ],
          },
          {
            h: "What can the MX Lookup not check?",
            p: ["The MX Lookup checks that MX records exist and resolve. It does not test delivery, so some problems stay hidden:"],
            list: [
              "No connection to the mail servers: the tool does not open an SMTP connection or send a test message, so a server that resolves but refuses connections still passes.",
              "IPv4 only: mail servers are resolved by their A record, so a server reachable only over IPv6 is reported as not resolving.",
              "Up to 8 servers resolved: a domain with more than 8 MX records shows Not checked for the rest.",
              "No alias check: RFC 2181 says the host name in an MX record must not be an alias (CNAME). The tool follows an alias to its address without flagging it.",
              "Failed lookups: when the DNS resolver returns a server failure instead of an answer, the tool can show No MX records. Run the check again, or compare the result in the DNS Record Lookup.",
              "Sending side: MX records cover incoming mail only. Whether your outgoing mail is trusted depends on SPF, DKIM and DMARC, which the SPF Record Checker, DKIM Record Checker and DMARC Record Checker test.",
            ],
          },
        ],
        faq: [
          ["How do I find the mail server of a domain?", "Enter the domain in the MX Lookup. The mail servers are the host names in the domain's MX records, listed from the lowest priority value, which is tried first. The Email provider figure names the company behind them when the host names match a known service, such as smtp.google.com for Google Workspace."],
          ["Can a domain receive email without MX records?", "Only in theory. RFC 5321 lets senders fall back to the domain's A or AAAA record, but few domains run a mail server there, so mail fails in practice. Set MX records for any domain that should receive email, and a null MX record for any domain that should not."],
          ["How long do MX record changes take to apply?", "Until the old records' TTL runs out at each resolver that cached them. The TTL column in the MX Lookup shows how long each record may be cached. Google says new Google Workspace MX records can take up to 72 hours to be recognised, so keep the old mailbox running during the switch so nothing is lost."],
          ["Can an MX record point to an IP address or a CNAME?", "No. RFC 5321 requires an MX record to contain a domain name with its own A or AAAA record, and RFC 2181 says that name must not be an alias (CNAME). The MX Lookup fails a record that points to an IP address."],
          ["Why does the MX Lookup show a different provider from the one I use?", "The provider is worked out from the MX host names only. A domain that filters mail through a security service such as Proofpoint, Mimecast or Barracuda shows that service, because its servers receive the mail first and pass it on to the mailbox provider. A host name the tool does not know shows Not recognised."],
        ],
      },
    },
    {
      slug: "spf-checker", name: "SPF Record Checker", kind: "A", button: "Check SPF",
      lead: "Fetch a domain's SPF record, explain every mechanism, and count its DNS lookups against the limit of 10.",
      fields: [{ id: "domain", label: "Domain", type: "text", placeholder: "example.com" }],
      test: { domain: "google.com" },
      run: function (v, ctx) {
        var host = hostOf(String(v.domain || "").replace(/^.*@/, ""));
        var state = { queries: 0, lookups: 0, seen: {}, rows: [], notes: [] };
        return ctx.dns(host, "TXT").then(function (r) {
          var recs = spfRecords(r);
          if (r.status === 3) return [{ verdict: ["bad", "No such domain", host + " does not exist in DNS."] }];
          if (!recs.length) return [{ verdict: ["bad", "No SPF record", host + " has no TXT record starting with v=spf1. Receiving servers cannot check which servers may send its mail."] }, { title: "A safe starting point", code: "v=spf1 -all", download: null }, { note: "The record above says the domain sends no email at all. If it does send mail, list its sending services instead: the SPF and DMARC generator builds the record." }].map(function (b) { if (b.download === null) delete b.download; return b; });
          var rec = recs[0], terms = spfParse(rec);
          state.seen[host] = 1;
          return spfWalk(ctx, host, terms, state, 0).then(function () {
            var all = terms.filter(function (t) { return t.mech === "all"; })[0], redirect = terms.filter(function (t) { return t.mech === "redirect"; })[0];
            var last = terms.filter(function (t) { return !t.modifier; }).slice(-1)[0], unknown = terms.filter(function (t) { return t.unknown; });
            var n = state.lookups, checks = [];
            checks.push(recs.length > 1 ? ["fail", "There are " + recs.length + " SPF records on this domain. Receivers treat more than one as a permanent error and SPF fails.", "Merge them into a single record."] : ["pass", "There is exactly one SPF record."]);
            checks.push(n > 10 ? ["fail", "The record needs " + n + " DNS lookups. The limit is 10, and going over makes SPF fail with a permanent error.", "Remove services you no longer use, or replace includes with their IP ranges."] : n > 8 ? ["warn", "The record needs " + n + " of the 10 DNS lookups allowed. One more service could push it over."] : ["pass", "The record needs " + n + " of the 10 DNS lookups allowed."]);
            if (state.partial) checks.push(["info", "Not every nested include could be followed, so the real lookup count may be higher than " + n + "."]);
            if (!all && !redirect) checks.push(["warn", "The record has no \"all\" mechanism and no redirect, so mail from unlisted servers gets a neutral result.", "End the record with ~all or -all."]);
            else if (all) checks.push(all.q === "+" ? ["fail", "The record ends with +all, which authorises every server on the internet to send as this domain.", "Change it to ~all or -all."] : all.q === "?" ? ["warn", "?all gives unlisted servers a neutral result, which protects nothing.", "Use ~all or -all."] : all.q === "~" ? ["pass", "~all (soft fail): mail from unlisted servers is marked as suspicious. With DMARC in place this is a common, safe choice."] : ["pass", "-all (hard fail): mail from unlisted servers fails SPF."]);
            else checks.push(["info", "The record hands the decision to another domain with redirect=" + redirect.val + "."]);
            if (all && last !== all) checks.push(["warn", "Mechanisms after \"all\" are never evaluated.", "Move \"all\" to the end of the record."]);
            if (terms.some(function (t) { return t.mech === "ptr"; })) checks.push(["warn", "The record uses the ptr mechanism, which is slow, unreliable and discouraged by the SPF standard.", "Replace it with ip4, ip6 or include."]);
            if (unknown.length) checks.push(["fail", "Unrecognised term(s): " + unknown.map(function (t) { return t.raw; }).join(", ") + ". A syntax error makes the whole record fail."]);
            if (rec.length > 450) checks.push(["warn", "The record is " + rec.length + " characters long. Very long records can exceed DNS reply size limits."]);
            state.notes.forEach(function (x) { checks.push(x); });
            var bad = checks.some(function (c) { return c[0] === "fail"; }), warn = checks.some(function (c) { return c[0] === "warn"; });
            return [
              { verdict: bad ? ["bad", "Problems found", "This SPF record has at least one error that can make SPF fail."] : warn ? ["warn", "Valid with warnings", "The record works, but it can be made safer."] : ["ok", "Valid", "The SPF record is well formed and inside the lookup limit."] },
              { stats: [["DNS lookups", n + " of 10"], ["Mechanisms", terms.length], ["Includes followed", state.queries], ["Policy for other servers", all ? all.q + "all" : redirect ? "redirect" : "none set"]] },
              { title: "SPF record", code: rec },
              { title: "Checks", checks: checks },
              { title: "What each part means", table: { head: ["Term", "Meaning", "DNS lookups"], rows: terms.map(function (t) { return [t.raw, spfMeaning(t), t.cost ? (t.nested ? 1 + t.nested + " (1 plus " + t.nested + " nested)" : 1) : 0]; }) } },
              state.rows.length ? { title: "Nested records", table: { head: ["Included domain", "Record", "Lookups inside"], rows: state.rows } } : null,
            ];
          });
        });
      },
      guideUpdated: "December 2026 against RFC 7208 (the SPF standard), Google's Email sender guidelines and Yahoo's Sender Hub best practices",
      guide: {
        about: [
          "The SPF Record Checker is a free Passive Array tool, with no sign-up, that fetches a domain's SPF record, explains each part in plain words and counts the DNS lookups it needs against the limit of 10. SPF (Sender Policy Framework), defined in RFC 7208, is a TXT record starting with v=spf1 that lists the servers allowed to send email for a domain. Receiving mail servers compare the sending server with that list.",
          "The SPF Record Checker looks up the domain's TXT records through Cloudflare's DNS over HTTPS resolver and keeps the ones that start with v=spf1. It reads the first of them, then follows every include and redirect to the records they point to, up to 14 extra lookups and 5 levels deep, so it can count the lookups hidden inside included records. Include, a, mx, exists, ptr and redirect each count as one lookup, as section 4.6.4 of RFC 7208 sets out; ip4, ip6 and all cost nothing.",
          "The result shows a verdict (Valid, Valid with warnings or Problems found), four figures (DNS lookups, Mechanisms, Includes followed and Policy for other servers), the record itself, a list of checks, a What each part means table that explains each term with its lookup cost, and a table of the nested records that were followed.",
        ],
        how: [
          "Enter the domain that sends the email, such as example.com. A full email address or a URL also works, because the SPF Record Checker keeps only the domain. A subdomain such as mail.example.com is checked as written, since each sending subdomain needs its own SPF record.",
          "Press Check SPF.",
          "Read the verdict and the DNS lookups figure. The record must stay within 10 lookups, counting the lookups inside included records.",
          "Work through the Checks list. Each failed check or warning says what to change.",
          "Use the What each part means table to see which include uses the most lookups, then remove services that no longer send mail for the domain.",
          "Publish the corrected record at your DNS host and run the check again. A change can take up to the old record's TTL to show.",
        ],
        sections: [
          {
            h: "What does the SPF Record Checker test?",
            p: ["The SPF Record Checker runs these checks, based on RFC 7208, the SPF standard the IETF published in April 2014:"],
            list: [
              "One record. More than one TXT record starting with v=spf1 fails, because section 4.5 of RFC 7208 says the check then returns a permanent error (permerror). Merge them into one record.",
              "Lookup limit. More than 10 lookups fails, because receivers must stop at 10 and return a permanent error. 9 or 10 lookups get a warning, because one more service would push the record over.",
              "Policy for other servers. -all (fail) and ~all (soft fail) pass. ?all (neutral) gets a warning because it protects nothing, and +all fails because it authorises every server on the internet to send as the domain. A record with no all and no redirect gets a warning, because unlisted servers then get a neutral result.",
              "Order. Terms after all are never evaluated, so the checker warns when all is not the last mechanism.",
              "ptr. The ptr mechanism gets a warning, because section 5.5 of RFC 7208 says it should not be published.",
              "Syntax. A term that is not a valid mechanism fails, because a syntax error makes the whole record fail. An unknown modifier is listed as ignored by receivers.",
              "Broken includes. An include that points to a domain with no SPF record fails, because section 5.2 of RFC 7208 turns that into a permanent error for the whole check. An include that appears more than once gets a warning.",
              "Length. A record over 450 characters gets a warning. Section 3.4 of RFC 7208 asks for SPF answers small enough to fit in a 512 octet DNS message and suggests keeping the message to 450 octets.",
            ],
          },
          {
            h: "What do the SPF Record Checker's results mean?",
            p: ["The verdict and the four figures summarise the checks:"],
            list: [
              "Valid: no check failed or warned. The record is well formed and inside the lookup limit.",
              "Valid with warnings: the record works, but at least one check points to a safer setup, for example after ?all or at 9 lookups.",
              "Problems found: at least one check failed, and that error can make SPF fail for every message.",
              "No SPF record: the domain has no TXT record starting with v=spf1. The checker suggests v=spf1 -all, which states that the domain sends no email. A domain that does send mail should list its sending services instead, and the SPF and DMARC Record Generator builds that record.",
              "No such domain: the domain does not exist in DNS.",
              "Figures: DNS lookups shows the count out of 10. Mechanisms counts every term in the record, modifiers included. Includes followed counts the nested records the checker fetched. Policy for other servers shows the all term, redirect, or none set.",
              "Partial count: when an include uses a macro (a term with a % sign), or the checker reaches 14 extra lookups or 5 levels, it says that the real lookup count may be higher than the figure shown.",
            ],
          },
          {
            h: "Example: what does the SPF Record Checker report for microsoft.com?",
            p: ["On December 23, 2026, the SPF record of microsoft.com was v=spf1 include:_spf-a.microsoft.com include:_spf-b.microsoft.com include:_spf-ssg-a.msft.net include:_spf1-meo.microsoft.com -all. The SPF Record Checker reported:"],
            list: [
              "Verdict: Valid.",
              "DNS lookups: 6 of 10. The four includes cost one lookup each, and two of them include one more record each: _spf-a.microsoft.com includes spf.protection.outlook.com, and _spf-b.microsoft.com includes _spf-mdm.microsoft.com.",
              "Mechanisms: 5. Includes followed: 6.",
              "Policy for other servers: -all, so mail from servers not on the list fails SPF.",
            ],
          },
          {
            h: "How many DNS lookups can an SPF record have?",
            p: [
              "An SPF record can trigger at most 10 DNS lookups. Section 4.6.4 of RFC 7208 limits the include, a, mx, ptr and exists mechanisms and the redirect modifier to 10 in total, counting those inside included records, and a check that goes over ends in a permanent error, so the message cannot pass SPF.",
              "The same section sets two more limits that the SPF Record Checker does not count. An mx mechanism whose domain has more than 10 mail servers causes a permanent error, and receivers should allow no more than two void lookups, which are lookups that return no answer or a domain that does not exist. A record that passes the checker can still hit those limits, for example when its a or mx terms point to host names that no longer exist.",
              "To get under 10 lookups, remove services that no longer send mail for the domain, move a sending service to a subdomain with its own SPF record, or replace an include with the provider's ip4 and ip6 ranges only when the provider publishes fixed ranges, because ranges copied into the record do not update when the provider changes them.",
            ],
          },
          {
            h: "Do Gmail and Yahoo require an SPF record?",
            p: [
              "Gmail has required every sender to set up SPF or DKIM since February 1, 2024, according to Google's Email sender guidelines. Senders of more than 5,000 messages a day to Gmail accounts must set up SPF and DKIM and a DMARC record, where a policy of p=none is enough, and the domain in the From header must align with either the SPF domain or the DKIM domain.",
              "Yahoo's Sender Hub sets the same baseline: all senders need SPF or DKIM at a minimum, and bulk senders need both, plus a DMARC policy of at least p=none that passes, with the From domain aligned to the SPF or DKIM domain. Yahoo does not publish a volume threshold for bulk senders.",
              "The SPF Record Checker tests the SPF part only. The DKIM Record Checker and the DMARC Record Checker test the other two records. Alignment depends on the domains inside each message, which no DNS check can see.",
            ],
          },
        ],
        faq: [
          ["What is the SPF 10 lookup limit?", "The SPF 10 lookup limit is the maximum number of DNS lookups a receiver makes while checking one SPF record, set by section 4.6.4 of RFC 7208. The include, a, mx, ptr and exists mechanisms and the redirect modifier each count one, including those inside included records; ip4, ip6 and all count nothing. Over 10, the result is a permanent error."],
          ["Should I use ~all or -all?", "Both say that servers not on the list are not authorised. -all asks for a fail result and ~all for a soft fail, which RFC 7208 says receivers should not reject a message on by itself. Many domains use ~all together with a DMARC policy, which makes the final decision. Never use +all, which authorises every server."],
          ["Can a domain have two SPF records?", "No. A domain must have exactly one TXT record that starts with v=spf1. With two or more, section 4.5 of RFC 7208 says the check returns a permanent error, so no message can pass SPF. Combine all sending services into one record."],
          ["Why does an include count as more than one lookup?", "An include costs one lookup to fetch the included record, plus every lookup inside that record. The SPF Record Checker's What each part means table shows this as, for example, 2 (1 plus 1 nested). Large email services often nest several records, so a single include can use several of the 10 lookups."],
          ["Does SPF protect the From address people see?", "Not on its own. SPF checks the envelope sender domain (the return path) or the HELO name, not the From address shown in the email client. DMARC links the two by requiring the From domain to align with the SPF or DKIM domain."],
        ],
      },
    },
    {
      slug: "dkim-checker", name: "DKIM Record Checker", kind: "A", button: "Check DKIM",
      lead: "Look up a DKIM selector on a domain and check that its public key is published, valid and long enough.",
      fields: [
        { id: "domain", label: "Domain", type: "text", placeholder: "example.com" },
        { id: "selector", label: "Selector", type: "select", half: true, value: "auto", options: [["auto", "Try the common selectors"]].concat(DKIM_SELECTORS) },
        { id: "custom", label: "Or type a selector", hint: "overrides the list", type: "text", half: true, placeholder: "e.g. s1024 or 20230601" },
      ],
      test: [{ domain: "gmail.com", custom: "20251104" }, { domain: TEST_DOMAIN }],
      run: function (v, ctx) {
        var host = hostOf(String(v.domain || "").replace(/^.*@/, "")), custom = String(v.custom || "").trim().toLowerCase().replace(/\._domainkey.*$/, "");
        if (custom && !/^[a-z0-9]([a-z0-9._-]{0,61}[a-z0-9])?$/.test(custom)) throw new Error("A selector contains only letters, digits, dots and hyphens, for example google or selector1.");
        var sels = custom ? [custom] : v.selector && v.selector !== "auto" ? [v.selector] : DKIM_SELECTORS.slice();
        return PA.pool(sels, 4, function (s) { return ctx.dns(s + "._domainkey." + host, "TXT"); }).then(function (res) {
          if (res.every(function (r) { return r.error; })) throw new Error("The resolver did not answer. Try again in a moment.");
          var found = [];
          res.forEach(function (r, i) {
            if (r.error) return;
            var txt = typed(r, "TXT").map(function (a) { return a.data; }).filter(function (d) { return /(^|;)\s*p=/.test(d) || /v=DKIM1/i.test(d); });
            if (txt.length) found.push({ sel: sels[i], rec: txt[0], count: txt.length, cname: typed(r, "CNAME").map(function (a) { return a.data.replace(/\.$/, ""); })[0] || "" });
          });
          if (!found.length) return [
            { verdict: ["warn", "Not found", sels.length > 1 ? "None of the " + sels.length + " common selectors has a DKIM record on " + host + ". That does not mean DKIM is missing: selectors can have any name." : "There is no DKIM record at " + sels[0] + "._domainkey." + host + "."] },
            { title: "Selectors tried", table: { head: ["Selector", "DNS name", "Result"], rows: sels.map(function (s, i) { return [s, s + "._domainkey." + host, res[i].error ? "No answer" : "No DKIM record"]; }) } },
            { note: "To find the real selector, open a message sent from the domain, view its full headers and read the s= value in the DKIM-Signature line." },
          ];
          var out = [{ verdict: ["ok", "DKIM record found", found.length > 1 ? found.length + " selectors have a DKIM record: " + found.map(function (f) { return f.sel; }).join(", ") + "." : "The selector " + found[0].sel + " has a DKIM record."] }];
          found.forEach(function (f) {
            var tags = tagList(f.rec), k = (tags.k || "rsa").toLowerCase(), p = (tags.p || "").replace(/\s+/g, ""), bytes = Math.floor(p.length * 3 / 4) - (p.match(/=+$/) || [""])[0].length;
            var bits = !p ? 0 : k === "ed25519" ? 256 : [512, 768, 1024, 2048, 3072, 4096].reduce(function (a, b) { return Math.abs(b - (bytes - 38) * 8) < Math.abs(a - (bytes - 38) * 8) ? b : a; });
            var checks = [
              !("p" in tags) ? ["fail", "The record has no p= tag, so there is no public key."] : !p ? ["fail", "The p= tag is empty. That means this key has been revoked, and mail signed with it fails DKIM."] : /^[A-Za-z0-9+\/]+=*$/.test(p) ? ["pass", "A public key is published."] : ["fail", "The public key is not valid base64. It may have been pasted with extra characters."],
              p ? (k === "ed25519" ? ["pass", "Key type Ed25519. Short and strong, though some receivers still only verify RSA."] : bits < 1024 ? ["fail", "The RSA key is about " + bits + " bits. Keys under 1024 bits are rejected by major mailbox providers.", "Generate a 2048 bit key."] : bits < 2048 ? ["warn", "The RSA key is about " + bits + " bits. It still verifies, but 2048 bits is the recommended size.", "Rotate to a 2048 bit key."] : ["pass", "The RSA key is about " + bits + " bits."]) : null,
              tags.v && tags.v !== "DKIM1" ? ["fail", "The version tag is v=" + tags.v + ". It must be v=DKIM1."] : !tags.v ? ["info", "There is no v=DKIM1 tag. It is optional, but recommended at the start of the record."] : ["pass", "The record starts with v=DKIM1."],
              /(^|:)y(:|$)/.test(tags.t || "") ? ["warn", "t=y marks the domain as testing DKIM, so receivers may ignore failed signatures.", "Remove t=y once signing works."] : null,
              f.count > 1 ? ["fail", "There are " + f.count + " TXT records at this selector. Only one is allowed."] : null,
              f.cname ? ["info", "The selector is a CNAME to " + f.cname + ", so your email provider hosts and rotates the key."] : null,
            ].filter(Boolean);
            out.push({ title: "Selector: " + f.sel, stats: [["Key type", k === "ed25519" ? "Ed25519" : k.toUpperCase()], ["Key length", p ? "About " + bits + " bits" : "No key"], ["DNS name", f.sel + "._domainkey." + host]] });
            out.push({ title: "Checks for " + f.sel, checks: checks });
            out.push({ title: "Record for " + f.sel, code: f.rec });
          });
          out.push({ note: "Key length is estimated from the size of the published key. The tool checks the DNS record only: it does not verify the signature on a message." });
          return out;
        });
      },
      guideUpdated: "December 2026 against RFC 6376 (DKIM), RFC 8301 (DKIM key sizes), RFC 2308 (negative caching), Gmail's email sender guidelines and the DKIM setup and troubleshooting pages of Google Workspace and Microsoft 365",
      guide: {
        about: [
          "A DKIM record checker confirms that a domain publishes the public key receivers need to verify its email signatures. DKIM (DomainKeys Identified Mail, RFC 6376) lets a sending server sign each message with a private key, and the matching public key sits in a DNS TXT record at selector._domainkey.domain, where the selector is a label chosen by the sending service. The Passive Array DKIM Record Checker, free and with no sign-up, looks up that record through Cloudflare's public DNS resolver, reads its tags, estimates the key length and flags a missing or revoked key, a short key, a testing flag and duplicate records.",
          "Without a selector, the DKIM Record Checker tries eight common ones at once: google, selector1, selector2, default, k1, s1, mail and dkim. Google Workspace uses google as its default selector, and Microsoft 365 uses selector1 and selector2 so it can rotate keys. A miss on all eight proves nothing, because a selector can be any label, such as 20251104, a selector gmail.com had published on 23 December 2026.",
          "You can enter a domain or a full email address: the part before the @ is dropped. In the selector box, anything from ._domainkey onwards is removed, so a pasted DNS name also works. Each DNS answer is kept for up to a minute, so an instant repeat returns the same result.",
        ],
        how: [
          "Enter the domain in Domain, for example example.com. An email address such as name@example.com also works.",
          "Leave Selector on Try the common selectors, pick one of the eight names, or type your own in Or type a selector, which overrides the list.",
          "Press Check DKIM.",
          "Read the verdict, then the key type, key length and checks shown for each selector that has a record.",
          "If nothing is found, read the s= value in the DKIM-Signature header of a message the domain sent, and check again with that selector.",
        ],
        sections: [
          {
            h: "What do the DKIM Record Checker results mean?",
            p: [
              "The DKIM Record Checker result starts with a verdict: DKIM record found, with the selectors that have one, or Not found, with a table of every selector tried, its DNS name and the result (No DKIM record, or No answer when the resolver did not reply). A TXT record counts as a DKIM record when it holds a p= tag or v=DKIM1. For each selector found, the result shows:",
            ],
            list: [
              "Key type: RSA, unless the record sets k=ed25519. RFC 6376 makes RSA the default when the k= tag is missing.",
              "Key length: estimated from the size of the published key and rounded to the nearest standard size, 512, 768, 1024, 2048, 3072 or 4096 bits. An Ed25519 key is shown as 256 bits.",
              "Public key check: a fail when the p= tag is missing, when it is empty (a revoked key) or when the key is not valid base64. Spaces inside the key are ignored, as RFC 6376 allows.",
              "Key length check: a fail for an RSA key under 1024 bits, a warning from 1024 up to 2048 bits, and a pass from 2048 bits. An Ed25519 key passes, with a note that some receivers still verify only RSA.",
              "Version check: a fail when v= is set to anything but DKIM1, and an information note when the optional v=DKIM1 tag is missing.",
              "Testing flag: a warning when the t= tag contains y.",
              "Duplicates: a fail when more than one TXT record sits at the selector.",
              "CNAME: an information note when the selector is an alias, which means the email provider hosts and rotates the key.",
              "Record: the full TXT record, with a key split over several strings shown joined into one.",
            ],
          },
          {
            h: "What DKIM key length should you use?",
            p: [
              "A 2048-bit RSA key is the recommended DKIM key length. RFC 8301 (January 2018) says signers must use RSA keys of at least 1024 bits and should use keys of at least 2048 bits, and that verifiers must not treat signatures made with RSA keys under 1024 bits as valid. The DKIM Record Checker follows those lines: under 1024 bits fails, 1024 bits gets a warning, and 2048 bits or more passes.",
              "Gmail's email sender guidelines (as of December 2026) say that sending to personal Gmail accounts requires a DKIM key of 1024 bits or longer, and recommend 2048 bits where the email provider supports it. Google Workspace offers both sizes and tells administrators to pick 1024 bits only when their DNS host cannot store a 2048-bit key. Keys up to 4096 bits are valid too, since RFC 8301 requires verifiers to handle 1024 to 4096 bits, but a longer key means a longer DNS record.",
            ],
          },
          {
            h: "Why is a 2048-bit DKIM key split into several strings?",
            p: [
              "A 2048-bit DKIM key is split because a single string in a DNS TXT record holds at most 255 characters, and a 2048-bit RSA public key written in base64 is about 392 characters long. Google's DKIM troubleshooting page says a 2048-bit key cannot be entered as a single string within that limit and that the key can be truncated or published out of order. The fix is to enter the key as several quoted strings in one TXT record, or to ask the DNS host whether it accepts longer values.",
              "Receivers join the strings back together, and the DKIM Record Checker shows the joined record. Quote marks or other stray characters pasted into the key make the base64 check fail, and a key that was cut short shows up as a smaller key length than expected.",
            ],
          },
          {
            h: "How do you find a domain's DKIM selector?",
            p: [
              "A domain's DKIM selector is the s= value in the DKIM-Signature header of a message the domain sent. In Gmail, open the message, choose Show original, and find the DKIM-Signature line: s= gives the selector and d= gives the signing domain, under which the key is published.",
              "Check the selector on the d= domain, which is not always the domain in the From address. Many email services sign with their own domain until you set up DKIM for yours, and a signature from another domain does not count towards DMARC for your domain. The email service's DNS setup instructions also name the selector it uses.",
            ],
          },
          {
            h: "What do a revoked key, t=y and a CNAME selector mean?",
            p: [
              "A revoked DKIM key is a record whose p= tag is empty. RFC 6376 defines an empty p= as a revoked key, so mail signed with the matching private key fails DKIM. Providers revoke keys this way after a rotation, and an empty key on a selector that is still signing mail is a fault.",
              "The t=y flag marks a domain that is testing DKIM. RFC 6376 tells verifiers not to treat messages from a domain in testing mode differently from unsigned mail, even when the signature fails, so remove t=y once signing works. The DKIM Record Checker flags t=y and does not report the other flag, t=s.",
              "A selector set up as a CNAME points to a key hosted by the email provider. Microsoft 365 works this way with selector1 and selector2, which lets the provider rotate keys without changes to your DNS. The DKIM Record Checker follows the alias and checks the key at its end.",
            ],
          },
          {
            h: "Does a valid DKIM record mean DKIM passes?",
            p: [
              "No. A valid DKIM record only shows that the public key is published. DKIM passes when the sending service signs each message with the matching private key and the message arrives unchanged, which you confirm in the Authentication-Results header of a delivered message. For DMARC, the d= domain of the signature must also match the From domain, exactly or, with the default relaxed alignment, by sharing the same organizational domain. The DMARC Record Checker and the SPF Record Checker cover the other two parts of email authentication.",
            ],
          },
          {
            h: "What can the DKIM Record Checker not check?",
            p: [
              "The DKIM Record Checker reads DNS records only, so it has limits:",
            ],
            list: [
              "Selectors must be known or guessed: only the selector you enter, or the eight common names, are looked up. A domain can use other selectors that this tool cannot discover.",
              "No message test: no signature is verified and no email is sent or received.",
              "Estimated key length: the length is worked out from the size of the published key, not read from the key itself.",
              "Not every tag: the h= (hash algorithms), s= (service type) and t=s tags are shown in the record but not checked.",
              "One resolver: lookups go to Cloudflare's resolver, which can hold an older answer until its cached copy expires, and each answer is kept on our side for up to a minute.",
            ],
          },
        ],
        faq: [
          ["Can a domain have more than one DKIM selector?", "Yes. A domain usually has one selector for each service that signs its mail, such as google for Google Workspace and another for a newsletter service. When several of the common selectors have records, the DKIM Record Checker shows each one. Each selector itself may hold only one TXT record: RFC 6376 says the results are undefined when there are more."],
          ["Is DKIM required to send email to Gmail?", "Gmail's email sender guidelines, in force since 1 February 2024, ask every sender to set up SPF or DKIM, and senders of more than 5,000 messages a day to Gmail accounts to set up SPF, DKIM and DMARC. Sending to personal Gmail accounts also requires a DKIM key of at least 1024 bits."],
          ["What is the difference between DKIM, SPF and DMARC?", "DKIM signs each message so receivers can check it came from the signing domain unchanged. SPF lists the servers allowed to send mail for a domain. DMARC tells receivers what to do when a message passes neither check with a domain that matches the From address, and where to send reports."],
          ["How long does a new DKIM record take to work?", "A new DKIM record works as soon as your DNS host publishes it and a resolver looks it up for the first time. If the selector was looked up before the record existed, a resolver can keep the cached no such name answer for the negative caching time, which RFC 2308 sets as the smaller of the zone's SOA minimum field and the SOA record's own TTL."],
        ],
      },
    },
    {
      slug: "dmarc-checker", name: "DMARC Record Checker", kind: "A", button: "Check DMARC",
      lead: "Fetch a domain's DMARC record and get a plain explanation of its policy, every tag and anything that weakens it.",
      fields: [{ id: "domain", label: "Domain", type: "text", placeholder: "example.com" }],
      test: { domain: "google.com" },
      run: function (v, ctx) {
        var host = hostOf(String(v.domain || "").replace(/^.*@/, "").replace(/^_dmarc\./i, "")), root = PA.rootDomain(host);
        var pick = function (r) { return typed(r, "TXT").map(function (a) { return a.data; }).filter(function (d) { return /^\s*v\s*=\s*DMARC1/i.test(d); }); };
        return ctx.dns("_dmarc." + host, "TXT").then(function (r) {
          var recs = pick(r);
          if (recs.length || host === root) return { recs: recs, at: host };
          return ctx.dns("_dmarc." + root, "TXT").then(function (r2) { return { recs: pick(r2), at: root, inherited: true }; });
        }).then(function (f) {
          if (!f.recs.length) return [
            { verdict: ["bad", "No DMARC record", "There is no DMARC record at _dmarc." + f.at + ". Receivers get no instruction on what to do with mail that fails SPF and DKIM, and large mailbox providers expect bulk senders to publish one."] },
            { title: "A safe starting record", code: "v=DMARC1; p=none; rua=mailto:dmarc@" + root },
            { note: "Publish it as a TXT record on the host _dmarc. p=none only collects reports. Change the address to a mailbox you read, then tighten the policy once the reports look clean." },
          ];
          var rec = f.recs[0], tags = tagList(rec), p = (tags.p || "").toLowerCase(), pct = tags.pct == null ? 100 : parseInt(tags.pct, 10), rows = [], checks = [];
          var sub = f.inherited ? (tags.sp || p).toLowerCase() : p;
          Object.keys(tags).forEach(function (k) { rows.push([k + "=" + tags[k], dmarcMeaning(k, tags[k])]); });
          ["sp", "adkim", "aspf", "pct"].forEach(function (k) { if (!(k in tags)) rows.push([k + " (not set)", { sp: "Subdomains follow the main policy.", adkim: "Default relaxed DKIM alignment: a signature from a subdomain counts.", aspf: "Default relaxed SPF alignment: a return path on a subdomain counts.", pct: "Default 100: the policy applies to all failing mail." }[k]]); });
          checks.push(f.recs.length > 1 ? ["fail", "There are " + f.recs.length + " DMARC records. Receivers ignore DMARC when more than one exists.", "Keep one."] : ["pass", "There is exactly one DMARC record."]);
          checks.push(!/^(none|quarantine|reject)$/.test(p) ? ["fail", "The p= tag is " + (p ? "\"" + p + "\"" : "missing") + ". It must be none, quarantine or reject, and it must come straight after v=DMARC1."] : p === "none" ? ["warn", "p=none only monitors. Failing mail, including spoofed mail, is still delivered.", "Move to quarantine and then reject once your reports show legitimate mail passing."] : p === "quarantine" ? ["pass", "p=quarantine: failing mail is sent to spam."] : ["pass", "p=reject: failing mail is refused. This is the strongest policy."]);
          checks.push(tags.rua ? ["pass", "Aggregate reports go to " + tags.rua.replace(/mailto:/gi, "") + "."] : ["warn", "No rua address, so you receive no reports and cannot see who sends mail as your domain.", "Add rua=mailto: with a mailbox or a report service."]);
          if (pct < 100) checks.push(["info", "pct=" + pct + ": the policy is applied to only " + pct + "% of failing mail. The rest gets the next weaker policy."]);
          if (tags.sp && /^(none)$/i.test(tags.sp) && p !== "none") checks.push(["warn", "sp=none leaves subdomains unprotected while the main domain has a stricter policy."]);
          (tags.rua || "").split(",").forEach(function (u) { var m = u.trim().match(/^mailto:[^@]+@([^!\s]+)/i); if (m && PA.rootDomain(m[1]) !== root) checks.push(["info", "Reports go to another domain (" + m[1].toLowerCase() + "). That domain must publish a record authorising it, which report services set up for you."]); });
          if (tags.rua && !/^mailto:/i.test(tags.rua.trim())) checks.push(["fail", "The rua value must start with mailto:."]);
          return [
            { verdict: p === "reject" ? ["ok", "Enforced: reject", "Mail that fails DMARC is refused."] : p === "quarantine" ? ["ok", "Enforced: quarantine", "Mail that fails DMARC is sent to spam."] : p === "none" ? ["warn", "Monitoring only", "The record collects reports but does not stop spoofed mail."] : ["bad", "Invalid policy", "The record has no valid p= tag."] },
            { stats: [["Policy", p || "missing"], ["Subdomain policy", (tags.sp || p || "missing").toLowerCase()], ["Applied to", pct + "%"], ["Reports", tags.rua ? "On" : "Off"]] },
            { title: "DMARC record at _dmarc." + f.at, code: rec },
            f.inherited ? { note: host + " has no DMARC record of its own, so it inherits the record of " + root + ". The policy that applies to it is " + (sub || "not set") + "." } : null,
            { title: "Checks", checks: checks },
            { title: "What each tag means", table: { head: ["Tag", "Meaning"], rows: rows } },
          ];
        });
      },
      guideUpdated: "December 2026 against RFC 9989 (DMARC, May 2026), RFC 9990 (DMARC aggregate reporting, May 2026) and Gmail's email sender guidelines",
      guide: {
        about: [
          "A DMARC record checker reads the DMARC policy a domain publishes and explains what it asks receiving mail servers to do. DMARC (Domain-based Message Authentication, Reporting and Conformance) is a DNS TXT record at _dmarc.domain. It tells receivers how to treat mail whose From domain is not backed by an aligned SPF or DKIM pass: none (deliver it and only report), quarantine (treat it as suspicious, usually the spam folder) or reject (refuse it). It also says where to send reports. The Passive Array DMARC Record Checker, free and with no sign-up, looks up that record through Cloudflare's public DNS resolver, explains every tag, including the defaults you did not set, and flags what weakens the policy.",
          "The current DMARC standard is RFC 9989, published in May 2026, which replaced RFC 7489 together with RFC 9990 (aggregate reports) and RFC 9991 (failure reports). RFC 9989 removed the pct, rf and ri tags, added t (testing), np (policy for subdomains that do not exist) and psd (public suffix domains), and replaced the Public Suffix List with a DNS tree walk for finding the policy that applies to a subdomain.",
          "You can enter a domain, a subdomain or an email address: the part before the @ and a leading _dmarc. are removed. When a subdomain has no record of its own, the DMARC Record Checker also looks at the main domain and shows the policy the subdomain inherits. Each DNS answer is kept for up to a minute, so an instant repeat returns the same result.",
        ],
        how: [
          "Enter the domain in Domain, for example example.com. A subdomain such as mail.example.com or an email address also works.",
          "Press Check DMARC.",
          "Read the verdict: Enforced: reject, Enforced: quarantine, Monitoring only, Invalid policy or No DMARC record.",
          "Read the four figures and the Checks list, then the table What each tag means.",
          "If there is no record, copy the starting record shown, change the report address to a mailbox you read, and publish it as a TXT record on the host _dmarc.",
        ],
        sections: [
          {
            h: "What do the DMARC Record Checker results mean?",
            p: [
              "The DMARC Record Checker result starts with a verdict on the policy, then four figures, the record itself, a list of checks and a table explaining each tag. A TXT record counts only when it starts with v=DMARC1, because RFC 9989 requires the version tag to come first. What each part shows:",
            ],
            list: [
              "Verdict: Enforced: reject (failing mail is refused), Enforced: quarantine (failing mail is sent to spam), Monitoring only (p=none), Invalid policy (no valid p= tag) or No DMARC record.",
              "Policy and Subdomain policy: the p= value, and the sp= value or, when sp is not set, the p= value that subdomains follow.",
              "Applied to: the pct= value, or 100% when pct is not set.",
              "Reports: On when the record has a rua address, Off when it has none.",
              "Inherited note: shown when a subdomain has no record and the main domain's record applies, with the policy that results.",
              "Record checks: a fail for more than one DMARC record, a fail for a missing or invalid p= value, a warning for p=none, and a pass for quarantine or reject.",
              "Report checks: a pass when aggregate reports have an address, a warning when there is no rua tag, a fail when the rua value does not start with mailto:, and a note when reports go to another domain.",
              "Weakening checks: a warning when sp=none leaves subdomains open under a stricter main policy, and a note when pct is below 100.",
              "What each tag means: every tag in the record in plain words, plus the defaults for sp, adkim, aspf and pct when they are not set.",
              "No DMARC record: the verdict comes with a starting record, v=DMARC1; p=none; rua=mailto:dmarc@ followed by the domain, to publish on the host _dmarc.",
            ],
          },
          {
            h: "What do the DMARC policies none, quarantine and reject do?",
            p: [
              "The DMARC policy tells receivers what to do with mail that fails DMARC: p=none asks them to deliver it and only report, p=quarantine asks them to treat it as suspicious, usually by sending it to the spam folder, and p=reject asks them to refuse it. Only quarantine and reject stop mail that spoofs the domain. The usual path is to start at none with a report address, fix every legitimate sender the reports show, then move to quarantine and finally reject.",
              "RFC 9989 adds the t= tag for that transition. With t=y, receivers apply the policy one level below the one stated, so p=reject is treated as quarantine and p=quarantine as none. The tag has no effect on p=none or on reports.",
              "Example: on 23 December 2026 the DMARC Record Checker read v=DMARC1; p=reject; rua=mailto:mailauth-reports@google.com at _dmarc.google.com. The verdict was Enforced: reject, the subdomain policy was reject because no sp= tag is set, Applied to showed 100% and Reports showed On.",
            ],
          },
          {
            h: "What changed in DMARC with RFC 9989?",
            p: [
              "RFC 9989, published in May 2026, is the DMARC standard that replaced RFC 7489. The changes that affect how a record is read:",
            ],
            list: [
              "pct removed: RFC 9989 dropped the pct tag because, it says, the tag was usually applied accurately only at 0 or 100. The t= tag replaces it, with t=y meant to work like pct=0 and t=n like pct=100.",
              "rf and ri removed: the failure report format and the requested report interval are no longer tags.",
              "np and psd added: np sets the policy for subdomains that do not exist, and psd marks a public suffix domain, used by registries.",
              "p recommended, not required: a record with no valid p= tag but at least one valid rua address is treated as p=none.",
              "Tree walk: the policy for a subdomain is found by walking up the DNS tree instead of using the Public Suffix List.",
              "Duplicate records: when more than one DMARC record is found at a name, all of them are discarded.",
            ],
          },
          {
            h: "How does the DMARC Record Checker handle the RFC 9989 changes?",
            p: [
              "The DMARC Record Checker explains the t, np and psd tags in its tag table and fails a domain with more than one DMARC record, in line with RFC 9989. It still reads a pct tag, shows its value under Applied to and adds a note when it is below 100, following the old RFC 7489 rule, so treat that note as historical. It also reports a record with no valid p= tag as Invalid policy, even when an RFC 9989 receiver would treat it as p=none because the record has a rua address.",
            ],
          },
          {
            h: "How does a subdomain get its DMARC policy?",
            p: [
              "A subdomain uses its own DMARC record when it has one, and otherwise the record found higher up the domain tree. Under RFC 9989 a receiver first looks for _dmarc.subdomain, then walks up through the parent domains, with no more than eight DNS queries in total. From the record it finds, the sp= tag applies to subdomains that exist, the np= tag to subdomains that do not exist, and the p= tag when neither is set.",
              "The DMARC Record Checker looks for the subdomain's own record and then goes straight to the main domain, taken as the last two labels of the name, or three for names such as example.co.uk. It shows the inherited policy from sp=, or from p= when sp is not set. It does not check the levels in between, such as _dmarc.mail.example.com for news.mail.example.com, and it does not apply np. If a subdomain sends mail and you are unsure which record covers it, publish a record on that subdomain.",
            ],
          },
          {
            h: "Why does DMARC fail when SPF or DKIM passes?",
            p: [
              "DMARC passes only when SPF or DKIM passes for a domain that is aligned with the domain in the From address. With the default relaxed alignment, adkim=r and aspf=r, a domain aligns when it shares the From domain's organizational domain, so mail.example.com aligns with example.com. With strict alignment, adkim=s or aspf=s, the domains must match exactly.",
              "The common failure is an email service that sends with its own return path and signs with its own DKIM domain, so SPF and DKIM pass for the service's domain but not for yours. A DMARC record cannot show whether your mail is aligned; the aggregate reports do. The SPF Record Checker and the DKIM Record Checker check the other two records involved.",
            ],
          },
          {
            h: "What are DMARC aggregate and failure reports?",
            p: [
              "DMARC aggregate reports, requested with rua=, are summaries that receivers send of the mail they saw using your domain, grouped by sending source with the SPF, DKIM and DMARC results. RFC 9990 says a reporting period typically covers one UTC day. Failure reports, requested with ruf=, are copies or extracts of single failing messages, and few receivers send them.",
              "A report address on another domain, such as a DMARC reporting service, needs that domain's permission. RFC 9990, section 4, has the other domain publish a TXT record starting with v=DMARC1 at yourdomain._report._dmarc.reportdomain. The DMARC Record Checker notes when reports go to another domain but does not look up that permission record.",
            ],
          },
          {
            h: "What can the DMARC Record Checker not check?",
            p: [
              "The DMARC Record Checker reads one DNS record and explains it, so it has limits:",
            ],
            list: [
              "No mail test: the DMARC Record Checker does not check whether your mail passes SPF, DKIM or alignment, and does not read reports.",
              "Simplified inheritance: only the subdomain and the main domain are checked, not the levels in between, and np is not applied.",
              "Old pct rule: a pct value below 100 is explained under RFC 7489, which RFC 9989 replaced.",
              "Report permissions: the record that authorises reports to another domain is not looked up.",
              "One resolver: lookups go to Cloudflare's resolver, which can hold an older answer until its cached copy expires, and each answer is kept on our side for up to a minute. A DNS server failure is shown as No DMARC record, so run the check again before acting on that result.",
            ],
          },
        ],
        faq: [
          ["What DMARC policy should I start with?", "Start with p=none and a rua address. Read the aggregate reports for a few weeks to find every service that sends as your domain, fix their SPF and DKIM so they align, then move to p=quarantine and finally p=reject."],
          ["Is p=none enough?", "p=none meets the minimum that Gmail's email sender guidelines set for senders of more than 5,000 messages a day, in force since 1 February 2024, which say the DMARC policy can be set to none. It does not stop anyone spoofing your domain. Only quarantine and reject do that."],
          ["Should I still use the pct tag?", "No. RFC 9989 removed the pct tag in May 2026, so receivers that follow the new standard may ignore it. To trial a policy, use t=y, which asks receivers to apply the next weaker policy, then remove it once the reports look clean."],
          ["Can a domain have two DMARC records?", "No. RFC 9989 says that when more than one DMARC record is found at a name, all of them are discarded, so the policy the domain meant to publish is lost. The DMARC Record Checker marks this as a fail. Merge the tags into one record."],
          ["Where do I publish a DMARC record?", "Publish the DMARC record as a TXT record on the host _dmarc of the domain, so the full name is _dmarc.example.com. Many DNS hosts add the domain to the host name for you, so enter only _dmarc in the host field."],
        ],
      },
    },
    {
      slug: "spf-dmarc-record-generator", name: "SPF and DMARC Record Generator", kind: "C",
      lead: "Build an SPF record and a DMARC record for your domain from the email services you use, ready to paste into DNS. Free, no sign-up.",
      fields: [
        { id: "domain", label: "Your domain", type: "text", value: "example.com", placeholder: "example.com" },
        { id: "google", label: "Google Workspace", type: "checkbox", value: true },
        { id: "microsoft", label: "Microsoft 365", type: "checkbox", value: false },
        { id: "sendgrid", label: "SendGrid", type: "checkbox", value: false },
        { id: "mailgun", label: "Mailgun", type: "checkbox", value: false },
        { id: "proton", label: "Proton Mail", type: "checkbox", value: false },
        { id: "mx", label: "The servers in my MX records also send mail", type: "checkbox", value: false },
        { id: "includes", label: "Other include domains", hint: "from your provider's setup page, separated by spaces", type: "text", placeholder: "e.g. servers.mcsv.net" },
        { id: "ips", label: "Your own sending server IPs", hint: "IPv4 or IPv6, ranges allowed, separated by spaces", type: "text", placeholder: "e.g. 203.0.113.10 198.51.100.0/24" },
        { id: "all", label: "Mail from other servers", type: "select", half: true, value: "~all", options: [["~all", "Soft fail (~all)"], ["-all", "Hard fail (-all)"]] },
        { id: "policy", label: "DMARC policy", type: "select", half: true, value: "none", options: [["none", "none: monitor only"], ["quarantine", "quarantine: send to spam"], ["reject", "reject: refuse"]] },
        { id: "rua", label: "Address for DMARC reports", type: "text", half: true, value: "dmarc@example.com", placeholder: "dmarc@example.com" },
        { id: "pct", label: "Apply policy to (%)", type: "number", half: true, value: "100", min: 1, max: 100 },
        { id: "strict", label: "Strict alignment (exact domain match for SPF and DKIM)", type: "checkbox", value: false },
      ],
      run: function (v) {
        var raw = String(v.domain || "").trim();
        if (!raw) return { note: "Enter your domain to build the records." };
        var host;
        try { host = hostOf(raw); } catch (e) { return { note: e.message }; }
        var known = { google: "_spf.google.com", microsoft: "spf.protection.outlook.com", sendgrid: "sendgrid.net", mailgun: "mailgun.org", proton: "_spf.protonmail.ch" }, parts = ["v=spf1"], lookups = 0, checks = [];
        if (v.mx) { parts.push("mx"); lookups++; }
        String(v.ips || "").split(/[\s,;]+/).filter(Boolean).forEach(function (ip) {
          ip = ip.replace(/^ip[46]:/i, "");
          if (/^\d{1,3}(\.\d{1,3}){3}(\/\d{1,2})?$/.test(ip) && isIp4(ip.split("/")[0])) parts.push("ip4:" + ip);
          else if (/^[0-9a-f:]+(\/\d{1,3})?$/i.test(ip) && ip.indexOf(":") > -1) parts.push("ip6:" + ip.toLowerCase());
          else checks.push(["fail", "\"" + short(ip, 40) + "\" is not an IP address or range, so it was left out."]);
        });
        var incs = Object.keys(known).filter(function (k) { return v[k]; }).map(function (k) { return known[k]; });
        String(v.includes || "").split(/[\s,;]+/).filter(Boolean).forEach(function (d) { d = d.replace(/^include:/i, "").toLowerCase(); if (/^[a-z0-9_]([a-z0-9._-]*[a-z0-9])?\.[a-z]{2,}$/.test(d)) incs.push(d); else checks.push(["fail", "\"" + short(d, 40) + "\" is not a domain name, so it was left out."]); });
        PA.uniq(incs).forEach(function (d) { parts.push("include:" + d); lookups++; });
        var sending = parts.length > 1, all = sending ? (v.all === "-all" ? "-all" : "~all") : "-all";
        parts.push(all);
        var spf = parts.join(" "), pct = PA.clamp(Math.round(PA.num(v.pct, 100)), 1, 100), policy = /^(none|quarantine|reject)$/.test(v.policy) ? v.policy : "none";
        var rua = String(v.rua || "").trim().replace(/^mailto:/i, ""), ruaOk = /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(rua);
        var dmarc = ["v=DMARC1", "p=" + policy].concat(ruaOk ? ["rua=mailto:" + rua] : [], pct < 100 ? ["pct=" + pct] : [], v.strict ? ["adkim=s", "aspf=s"] : []).join("; ");
        checks.push(sending ? ["pass", "The SPF record lists " + plural(parts.length - 2, "sending source") + " and ends with " + all + "."] : ["warn", "No sending service is selected, so the SPF record says this domain sends no mail (v=spf1 -all). That is right for a parked domain only."]);
        checks.push(lookups > 10 ? ["fail", "The record makes at least " + lookups + " DNS lookups, over the limit of 10."] : ["info", "The record makes at least " + plural(lookups, "DNS lookup") + " of the 10 allowed. Includes can contain further lookups: run the SPF checker after publishing for the full count."]);
        if (spf.length > 255) checks.push(["warn", "The SPF record is " + spf.length + " characters. A single TXT string holds 255, so your DNS host must split it into several strings."]);
        checks.push(ruaOk ? ["pass", "DMARC reports will be sent to " + rua + "."] : ["warn", rua ? "The report address does not look like an email address, so it was left out." : "No report address, so you will not see who sends mail as your domain."]);
        if (ruaOk && PA.rootDomain(rua.split("@")[1]) !== PA.rootDomain(host)) checks.push(["info", "The report mailbox is on another domain. That domain must publish a TXT record at " + host + "._report._dmarc." + rua.split("@")[1].toLowerCase() + " with the value v=DMARC1."]);
        if (policy === "none") checks.push(["info", "p=none collects reports without blocking anything. It is the right first step: tighten it once the reports show your real mail passing."]);
        else checks.push(["warn", "p=" + policy + " affects delivery. Publish it only after reports under p=none show that all your legitimate mail passes SPF or DKIM."]);
        return [
          { title: "SPF record", table: { head: ["Type", "Host", "Value"], rows: [["TXT", "@ (" + host + ")", spf]] } },
          { title: "SPF value to copy", code: spf },
          { title: "DMARC record", table: { head: ["Type", "Host", "Value"], rows: [["TXT", "_dmarc (_dmarc." + host + ")", dmarc]] } },
          { title: "DMARC value to copy", code: dmarc },
          { title: "Checks", checks: checks },
          { note: "If the domain already has an SPF record, edit that record: a domain may have only one. Include values change from time to time, so confirm them on each provider's setup page." },
        ];
      },
      guideUpdated: "December 2026 against RFC 7208 (SPF), RFC 9989 and RFC 9990 (DMARC, May 2026), Gmail's email sender guidelines, and the SPF setup pages of Google Workspace, Microsoft 365, SendGrid, Mailgun and Proton Mail",
      guide: {
        about: [
          "The SPF and DMARC Record Generator is a free tool, with no sign-up, that writes the two DNS TXT records that stop other people sending email in your domain's name: an SPF record and a DMARC record. Tick the services that send mail for you, add any other include domains and your own server IPs, choose a DMARC policy and a report address, and the generator returns each record with the host it belongs on, followed by checks on DNS lookups, record length and report setup. It runs in your browser, so nothing you type is sent anywhere.",
          "SPF (Sender Policy Framework, RFC 7208) is a TXT record on the domain itself. It lists the servers allowed to send mail for the domain and ends with an all term that says how to treat every other server. DMARC (Domain-based Message Authentication, Reporting and Conformance) is a TXT record on the host _dmarc. It tells receiving servers what to do with mail whose visible From domain is not backed by an aligned SPF or DKIM pass, and where to send reports. The current DMARC standard is RFC 9989, published in May 2026, which replaced RFC 7489.",
          "With the default settings, a domain that sends only through Google Workspace gets v=spf1 include:_spf.google.com ~all on the host @ and v=DMARC1; p=none; rua=mailto:dmarc@example.com on the host _dmarc, with your own domain and report address in place of the examples.",
        ],
        how: [
          "Type your domain in Your domain. A pasted URL is trimmed to its host name.",
          "Tick every service that sends email as your domain: Google Workspace, Microsoft 365, SendGrid, Mailgun or Proton Mail. Tick The servers in my MX records also send mail only if they really do.",
          "Add the include domains of any other sending service, such as a newsletter, CRM or invoicing tool, from that service's setup page, and the IPv4 or IPv6 addresses of your own mail servers.",
          "Choose Soft fail (~all) or Hard fail (-all), keep DMARC policy on none for a first record, and enter a report address you will read.",
          "Read the Checks, then add each value as a TXT record at your DNS host on the host shown. Confirm both with the SPF Record Checker and the DMARC Record Checker once they are live.",
        ],
        sections: [
          {
            h: "Which SPF include does each email service use?",
            p: ["Each email service publishes its own SPF include, and the generator adds these five values (checked against the providers' setup pages in December 2026):"],
            list: [
              "Google Workspace: include:_spf.google.com. Google's SPF setup page gives v=spf1 include:_spf.google.com ~all for a domain that sends only through Google Workspace.",
              "Microsoft 365: include:spf.protection.outlook.com. Microsoft's DNS records page gives v=spf1 include:spf.protection.outlook.com -all for a domain that sends through Exchange Online.",
              "SendGrid: include:sendgrid.net, but only when SendGrid's automated security is switched off. With automated security on, which is SendGrid's default, SendGrid gives you CNAME records to publish instead and manages SPF for you.",
              "Mailgun: include:mailgun.org. Mailgun's documentation lists v=spf1 include:mailgun.org ~all and notes that the value in your control panel may differ.",
              "Proton Mail: include:_spf.protonmail.ch, which Proton describes as allowing Proton Mail servers to send on behalf of your domain.",
              "Any other service: copy the include from its domain setup page into Other include domains. Some services send from a subdomain of yours and ask for the SPF record on that subdomain, so use the host name their setup page gives. Providers change these values from time to time, so check each setup page before you publish.",
            ],
          },
          {
            h: "Should an SPF record end in ~all or -all?",
            p: [
              "Both endings are valid SPF. ~all (soft fail) tells receivers that mail from unlisted servers is probably not authorised, and -all (hard fail) states that it is not authorised (RFC 7208). The big providers disagree on which to use: Google's SPF setup page tells Google Workspace domains to use ~all and warns that -all can be overly restrictive and cause delivery problems for legitimate mail, while Microsoft's example record for Microsoft 365 ends in -all.",
              "The SPF and DMARC Record Generator defaults to ~all. That is the safer choice while you are still finding every service that sends for you, and the DMARC policy is where you set how strictly failing mail is treated. A domain with no sending service ticked always gets v=spf1 -all, which states that the domain sends no mail at all.",
            ],
          },
          {
            h: "Which DMARC policy should you start with?",
            p: [
              "Start with a DMARC policy of none. A p=none policy blocks nothing and asks receivers to send daily aggregate reports to your rua address, so you can see every service sending as your domain before you enforce anything. Move to p=quarantine, which asks receivers to treat failing mail as spam, and then to p=reject, which asks them to refuse it, once the reports show all your legitimate mail passing SPF or DKIM in alignment with your From domain.",
              "p=none also meets Gmail's rules. Gmail's email sender guidelines require SPF, DKIM and a DMARC record from bulk senders, meaning those that send close to 5,000 or more messages in 24 hours to personal Gmail accounts, and accept a DMARC policy of none. Senders of every size need SPF or DKIM.",
              "Strict alignment adds adkim=s and aspf=s, so only your exact domain counts. Leave it unticked unless all your mail is sent with exactly that domain: the relaxed default also accepts a subdomain such as mail.example.com.",
              "The Apply policy to (%) field writes a pct tag when it is set below 100, as RFC 7489 allowed. RFC 9989 removed the pct tag and added a testing tag, t=y, for trying a policy before it is applied, so receivers that follow the new standard may ignore pct. Leave the field at 100 and step from none to quarantine to reject instead.",
              "A report address on another domain, such as a DMARC reporting service, needs that domain's permission. The other domain must publish a TXT record at yourdomain._report._dmarc.reportdomain with the value v=DMARC1 (RFC 9990, section 4), and the generator names the exact host when this applies.",
            ],
          },
          {
            h: "What is the SPF 10-lookup limit?",
            p: [
              "An SPF check may make at most 10 DNS lookups. Every include, a, mx, ptr and exists term and the redirect modifier counts, including those inside the records an include points to, while ip4 and ip6 terms cost nothing (RFC 7208, section 4.6.4). A record that needs more than 10 returns a permanent error, which is not a pass, so SPF stops counting towards DMARC for all your mail.",
              "The SPF and DMARC Record Generator counts only the lookups it can see: one for the MX option and one for each include. Each include can contain further lookups of its own, so run the SPF Record Checker after publishing; it follows every include and gives the real total. If the total goes over 10, remove services that no longer send for you, or move bulk mail to a subdomain with its own SPF record.",
              "A single string in a TXT record holds at most 255 characters. The generator warns when the SPF record is longer, and your DNS host must then store it as several strings, which receivers join back together without spaces (RFC 7208, section 3.3).",
            ],
          },
          {
            h: "What are the limits of the SPF and DMARC Record Generator?",
            p: ["The SPF and DMARC Record Generator writes two records from what you tick and type. It does not cover:"],
            list: [
              "DKIM. DKIM keys are created inside each sending service, which gives you the record to publish, so no generator can make them for you.",
              "Records you already have. A domain may publish only one SPF record, and two make the check return a permanent error (RFC 7208, section 4.5). If you already have one, merge the new terms into it.",
              "Your live DNS. The generator neither reads nor publishes records. The SPF Record Checker and the DMARC Record Checker read what is actually live.",
              "Other providers' include values. It knows five services and checks any other include domain for format only, not for whether it exists or has an SPF record.",
            ],
          },
        ],
        faq: [
          ["Where do I add these records?", "In the DNS settings of your domain, at the registrar or DNS host. SPF is a TXT record on the root of the domain, usually entered as @. DMARC is a TXT record on the host _dmarc."],
          ["Do I also need DKIM?", "Yes for reliable delivery, and Gmail requires it from bulk senders. DKIM keys are created inside each sending service, which gives you the record to publish, so a generator cannot make them for you."],
          ["What should I pick for a domain that sends no email?", "Untick everything. The tool then gives v=spf1 -all, and you can pair it with a DMARC policy of reject so nobody can send as that domain."],
          ["Can a domain have two SPF records?", "No. A domain with more than one SPF record fails the SPF check with a permanent error (RFC 7208, section 4.5). Put every sending service into one record, and edit the existing record when you add a service."],
          ["Why does SPF fail for forwarded email?", "SPF checks the server that delivers the message, and a forwarding server is not in your SPF record, so forwarded mail often fails SPF. Proton's help page on SPF notes the same. DKIM signatures usually survive forwarding, which is one reason to set up DKIM as well as SPF."],
          ["How long until the new records work?", "Google's SPF setup page says it can take up to 48 hours for SPF authentication to start working after you add the record. Check the records with the SPF Record Checker and the DMARC Record Checker in the meantime to rule out typing errors."],
        ],
      },
    },
    {
      slug: "website-hosting-lookup", name: "Website IP and Hosting Lookup", kind: "A", button: "Find the host",
      lead: "Find a website's IP address, the company and network (ASN) behind it, its reverse DNS name and location, and whether a CDN or proxy hides the real host.",
      fields: [{ id: "host", label: "Domain or IP address", type: "text", placeholder: "example.com" }],
      test: { host: TEST_DOMAIN },
      run: function (v, ctx) {
        var raw = String(v.host || "").trim(), ip = isIp4(raw) || (/^[0-9a-f:]+$/i.test(raw) && raw.indexOf(":") > -1) ? raw : "", host = ip ? "" : hostOf(raw, "a domain or an IP address");
        return ctx.up("ipinfo", ip ? { ip: ip } : { host: host }).then(function (d) {
          var who = d.org || d.isp || "Not known", proxy = /cloudflare|fastly|akamai|cloudfront|incapsula|imperva|sucuri|bunny|stackpath|cdn77/i.test([d.org, d.isp, d.domain].join(" "));
          var rows = [["IP address", d.ip], ["IP version", d.type || ""], ["Hosting company or network", who], ["Internet provider", d.isp || ""], ["Network number (ASN)", d.asn ? "AS" + d.asn : ""], ["Network's domain", d.domain || ""], ["Reverse DNS (PTR)", (d.ptr || []).join(", ")], ["Location", [d.city, d.region, d.country].filter(Boolean).join(", ")], ["Coordinates", d.latitude != null && d.longitude != null ? d.latitude + ", " + d.longitude : ""], ["Time zone", d.timezone || ""], ["All addresses for the name", (d.ips || []).length > 1 ? d.ips.join(", ") : ""]].filter(function (r) { return r[1]; });
          return [
            { stats: [["IP address", d.ip], ["Hosted by", who], ["Location", [d.city, d.countryCode || d.country].filter(Boolean).join(", ") || "Not known"], ["ASN", d.asn ? "AS" + d.asn : "Not known"]] },
            proxy ? { verdict: ["warn", "Behind a proxy or CDN", "This address belongs to " + who + ", a network that sits in front of websites. The real origin server and its hosting company are hidden behind it."] } : null,
            { title: host ? "Hosting details for " + host : "Details for " + d.ip, table: { head: ["Field", "Value"], rows: rows } },
            { note: "Location is where the IP address is registered or estimated to be, which can differ from the physical server, and networks that serve from many places report a single location." },
          ];
        });
      },
      guideUpdated: "December 2026 against the ipwhois.io API documentation, Vercel's guide to A records and Google's guide to managing multi-regional sites",
      guide: {
        about: [
          "The Website IP and Hosting Lookup is a free Passive Array tool, with no sign-up, that finds the IP address a website is served from and the company whose network that address belongs to. Type a domain and the Passive Array server resolves it, takes the first IPv4 address, or the first address of any kind when there is no IPv4 one, and looks that address up in the free ipwho.is service run by ipwhois.io. The server also asks DNS for the address's reverse DNS (PTR) name.",
          "The result names the organisation and the internet provider registered for the address, its autonomous system number (ASN), the network's domain, and the estimated city, region, country, coordinates and time zone. An ASN identifies a network that announces its own blocks of addresses on the internet, such as AS16509 for Amazon. Hosting companies, cloud platforms and content delivery networks each run one or more, so the ASN and the organisation usually point to the company operating the server, or to the network in front of it.",
          "The Website IP and Hosting Lookup also accepts an IPv4 or IPv6 address in place of a domain. Private addresses such as 192.168.1.10 are refused, because they have no public owner. Answers are cached for one hour.",
        ],
        how: [
          "Enter a domain, such as example.com, or an IP address. A subdomain such as shop.example.com is looked up as entered, because it can point to a different host.",
          "Press Find the host.",
          "Read the four figures: IP address, Hosted by, Location and ASN.",
          "If an amber Behind a proxy or CDN notice appears, the company shown runs the network in front of the site, not the origin server.",
          "Check the Hosting details table for the reverse DNS name, the network's domain and, when the name has several, all addresses for the name.",
        ],
        sections: [
          {
            h: "What does each result in the Website IP and Hosting Lookup mean?",
            p: ["Every row in the Hosting details table comes from ipwho.is, except the IP addresses and the reverse DNS name, which the Passive Array server looks up itself. Rows with no data are left out:"],
            list: [
              "IP address and IP version: the address checked and whether it is IPv4 or IPv6.",
              "Hosting company or network: the organisation registered for the address, or the internet provider when no organisation is listed. Hosted by in the figures shows the same value.",
              "Internet provider: the network operator for the address, often the same company.",
              "Network number (ASN): the autonomous system that announces the address, written as AS followed by the number.",
              "Network's domain: the website of the network operator, such as amazon.com.",
              "Reverse DNS (PTR): the host name the address points back to, when one is set. A name such as server12.examplehost.net often reveals the host when the organisation name is generic.",
              "Location, coordinates and time zone: where the database places the address. ipwhois.io describes the accuracy of its free data as standard and its coordinates as approximate.",
              "All addresses for the name: every address the domain resolved to. Only the first was looked up.",
            ],
          },
          {
            h: "Why does the Website IP and Hosting Lookup show Cloudflare or Amazon instead of my host?",
            p: [
              "The Website IP and Hosting Lookup reports the network that answers for the domain, and on many sites that network sits in front of the real server. A site behind Cloudflare, Fastly, Akamai, Amazon CloudFront, Imperva, Sucuri, Bunny, StackPath or CDN77 resolves to that network's addresses, so the lookup names the network and shows the amber Behind a proxy or CDN notice. The origin server, and the company hosting it, stay hidden.",
              "Hosting platforms can hide the host without the notice. passivearray.com is served by Vercel, and a lookup on 23 December 2026 returned 216.198.79.1, an address Vercel's own guide to A records gives as an example from its pool, registered to Amazon.com, Inc., AS16509, in Los Angeles, with no proxy notice, because the notice only matches the network names listed above. When the result names a large cloud company, the site may run on a platform built on that cloud.",
            ],
          },
          {
            h: "How can you find the real host behind a CDN?",
            p: ["No lookup of the public address reveals an origin server that a CDN hides on purpose, but other records often give the host away:"],
            list: [
              "Nameservers: the DNS Record Lookup shows the NS records, which often belong to the hosting company or the registrar.",
              "Mail servers: the MX Lookup names the email provider, which is sometimes the web host as well.",
              "Response headers: the CDN Detector and the HTTP Header Checker read headers such as server and x-powered-by, which can name the platform behind the CDN.",
              "Platform fingerprints: the CMS Detector recognises hosted builders such as Shopify, Squarespace and Wix, which host the sites built with them.",
              "Subdomains: names found with the Subdomain Finder, such as mail or cpanel, may resolve straight to the origin server, and the Website IP and Hosting Lookup can then check each one.",
            ],
          },
          {
            h: "Does server location affect SEO?",
            p: [
              "Server location is a weak signal at most. Google's guide to managing multi-regional sites says the server location is often physically near your users and can be a signal about a site's intended audience, but that it is not a definitive signal, because some websites use content delivery networks or are hosted in a country with better web server infrastructure. Locale-specific URLs, such as country-code domains, and hreflang annotations are the main ways to tell Google which country or language a page targets.",
              "Location matters more for speed, because distance adds time to every request. A CDN serves visitors from nearby edges and evens that out. The Server Response Time Checker measures how long a server takes to start answering, timed from the Passive Array server.",
            ],
          },
          {
            h: "What are the limits of the Website IP and Hosting Lookup?",
            p: ["The Website IP and Hosting Lookup checks one address against one database, so some questions stay open:"],
            list: [
              "One address per lookup: a domain with several addresses is checked by its first IPv4 address, and the others are only listed.",
              "Shared hosting: one address often serves many sites, and the lookup does not list the other sites on it.",
              "Estimated location: IP location databases map address ranges to places, and networks that serve from many cities report one location.",
              "One resolver: the domain is resolved by the Passive Array server in Washington, D.C., so a DNS service that answers by location can return a different address to visitors elsewhere.",
              "Data source limits: the free ipwho.is endpoint allows 1,000 requests a day per client address and has no uptime guarantee. If it fails, try again later.",
            ],
          },
        ],
        faq: [
          ["How do I find out who hosts a website?", "Look up the website's IP address and see which company owns the network, which the Website IP and Hosting Lookup does in one step. If the owner is a CDN or proxy such as Cloudflare, the true host is hidden, and the nameservers, mail servers, response headers or the site's footer may give a further hint."],
          ["Is the hosting company the same as the domain registrar?", "Not necessarily. The registrar is the company where the domain name is registered, and the host is the company whose servers deliver the website. Many sites register a domain with one company and host it with another. The WHOIS Lookup shows the registrar, and the Website IP and Hosting Lookup shows the network serving the site."],
          ["Why does the location look wrong?", "IP location data is an estimate based on registration records and routing. Large networks announce the same addresses from many cities, so one fixed location is shown, often far from the server that answers you. The Website IP and Hosting Lookup shows where the ipwho.is database places the address, not a verified data centre."],
          ["Can I find every website hosted on the same IP address?", "Not with the Website IP and Hosting Lookup. It goes from a domain to its address and network, not from an address to the domains on it. A reverse IP lookup needs a large database of resolved domains, and on shared hosting or a CDN the list can run to thousands of unrelated sites."],
          ["What is a PTR record?", "A PTR record is the reverse DNS entry that maps an IP address back to a host name. The network that owns the address sets it, not the website owner, so on cloud and CDN addresses it usually names the provider. Receiving mail servers often check PTR records, so they matter more for email than for websites."],
        ],
      },
    },
    {
      slug: "what-is-my-ip", name: "What Is My IP Address", kind: "A",
      lead: "See the public IP address your connection shows to websites, with its version (IPv4 on this site) and the approximate city, region and country linked to it.",
      fields: [{ id: "details", label: "Show browser and language details", type: "checkbox", value: true }],
      privacy: "Your address is read from this one request to show it to you. It is not saved.",
      run: function (v, ctx) {
        return ctx.ip().then(function (d) {
          if (!d.ip) return [{ verdict: ["warn", "Not available", "Your address could not be read from this request. Reload the page to try again."] }];
          var place = [d.city, d.region, d.country].filter(Boolean).join(", ");
          var rows = [["IP address", d.ip], ["Version", d.version ? "IPv" + d.version : "Not known"], ["City", d.city || ""], ["Region", d.region || ""], ["Country", d.country || ""], ["Coordinates", d.latitude && d.longitude ? d.latitude + ", " + d.longitude : ""], ["Time zone", d.timezone || ""]];
          if (v.details) rows.push(["Browser (user agent)", d.userAgent || ""], ["Languages", d.language || ""]);
          return [
            { stats: [["Your IP address", d.ip], ["Version", d.version ? "IPv" + d.version : "Not known"], ["Location", place || "Not known"]] },
            { title: "Your address", code: d.ip },
            { title: "Connection details", table: { head: ["Field", "Value"], rows: rows.filter(function (r) { return r[1]; }) } },
            { note: "This is the address our server saw. On a VPN, proxy or mobile network it is the address of that service, not of your device. Location is an estimate for the address and is often the nearest large city." },
          ];
        });
      },
      guideUpdated: "December 2026 against Vercel's request headers documentation, RFC 1918 (private addresses) and RFC 6598 (shared address space for carrier-grade NAT)",
      guide: {
        about: [
          "The What Is My IP Address tool is a free Passive Array page, with no sign-up, that shows the public IP address your connection presents to websites. Your public IP address is assigned by your internet provider, mobile network or VPN, and every device behind the same router shares it. When the page opens, it sends one request to the Passive Array server, which reads the address from that request and sends it straight back with its version and an approximate location.",
          "The address comes from the x-real-ip header that Vercel, the platform hosting passivearray.com, adds to every request, with the first entry of the x-forwarded-for header as a fallback. Vercel's documentation says both carry the public IP address of the client and that Vercel overwrites any x-forwarded-for value a visitor sends, to prevent spoofing. The city, region, country, coordinates and time zone come from Vercel's geolocation headers, which estimate a location for the address, so no outside IP database is called.",
          "With Show browser and language details ticked, the table also lists your browser's user agent string and its Accept-Language header, the languages your browser asks websites for. Your browser sends both with every request, and the box only controls whether they are shown.",
        ],
        how: [
          "Open the page. Your address appears in the result as soon as the page has loaded, with no button to press.",
          "Read the three figures: Your IP address, Version and Location.",
          "Copy the address from the Your address box when a support team, a firewall rule or an allowlist asks for it.",
          "Untick Show browser and language details to hide the user agent and language rows, for example before sharing a screenshot. The result reloads when the box changes.",
          "Turn a VPN on or off and reload the page to see which address websites see in each case.",
        ],
        sections: [
          {
            h: "What does the What Is My IP Address result show?",
            p: ["The What Is My IP Address result has three figures, a copy box and a Connection details table. Rows with no data are left out:"],
            list: [
              "IP address: the public address the Passive Array server saw for this request.",
              "Version: IPv4 or IPv6, worked out from the address itself.",
              "City, region and country: Vercel's estimate for the address. The region is the code of the first-level subdivision, such as CA for California, and the country is a two-letter code such as US.",
              "Coordinates and time zone: the estimated latitude and longitude for the address, and its time zone name, such as America/Chicago.",
              "Browser (user agent) and Languages: shown when the details box is ticked. The user agent is cut to 300 characters and the language list to 100.",
            ],
          },
          {
            h: "Why does What Is My IP Address show IPv4 and not IPv6?",
            p: [
              "The What Is My IP Address tool shows the address your browser used to reach passivearray.com, and passivearray.com is reachable over IPv4 only. When we checked on 23 December 2026, the domain had an A record, for IPv4, and no AAAA record, for IPv6, so every browser connects over IPv4 and the result shows an IPv4 address even when your connection also has an IPv6 address.",
              "On an IPv6-only mobile network, the request reaches the site through the carrier's translation gateway, so the result shows the carrier's shared IPv4 address. To see your IPv6 address, use a test page that is served over IPv6, or look in your device's network settings, where the IPv6 address is listed with the others.",
            ],
          },
          {
            h: "Why is the location wrong?",
            p: [
              "IP location is an estimate for the address, not a reading of where you are. Databases that map address ranges to places are usually right about the country and less reliable about the city. Mobile networks route many customers through a few gateways, so a phone can appear in a city hundreds of kilometres away, and a VPN shows the location of its server.",
              "The Website IP and Hosting Lookup uses a different database, ipwho.is, so the two Passive Array tools can place the same address in different cities. Neither one reveals a street address.",
            ],
          },
          {
            h: "What is the difference between a public and a private IP address?",
            p: [
              "A private IP address is used only inside a local network, and a public IP address is the one the internet sees. RFC 1918 reserves three IPv4 ranges for private networks: 10.0.0.0 to 10.255.255.255, 172.16.0.0 to 172.31.255.255 and 192.168.0.0 to 192.168.255.255. A home router gives each device a private address such as 192.168.1.20 and shares one public address among them, and the public address is the one What Is My IP Address shows.",
              "If your router's settings show an internet address between 100.64.0.0 and 100.127.255.255, your provider uses carrier-grade NAT. That range is the shared address space set aside by RFC 6598, and many customers share one public address behind it, so the address on this page will differ from the one in the router.",
            ],
          },
          {
            h: "Does What Is My IP Address store your address?",
            p: [
              "The What Is My IP Address tool does not save your address with the result. The server reads the address from the request and returns it to your browser with a no-store caching header, and the tool's code writes it to no database or file.",
              "As on every page of the site, two things still touch the address. Every request to the Passive Array tools counts toward an hourly rate limit kept per IP address, a counter that expires after one hour. And every website you visit, this one included, receives your IP address as part of the connection.",
            ],
          },
        ],
        faq: [
          ["Why does my IP address change?", "Most internet providers assign public addresses dynamically, so the address can change when the router reconnects or the provider renews the assignment. Mobile networks and VPNs change it far more often, and a VPN gives you a different address each time you pick another server."],
          ["Can someone find my home address from my IP address?", "Not from the address alone. A website sees the same kind of estimate What Is My IP Address shows: a city or region and the provider's name. Only your internet provider can link an address to a subscriber account, and it does not publish that link."],
          ["How do I hide my IP address?", "Use a VPN, a proxy or the Tor Browser. Websites then see the address of that service instead of yours, and What Is My IP Address shows the service's address and location. Your internet provider can still see that you connect to the service."],
          ["What do websites use my IP address for?", "Websites need your public IP address to send their replies back to you. Many also use it to estimate your country for language, prices or content rights, to limit how many requests one connection can make and to block abuse. Office networks, servers and admin panels are often protected by allowlists of public IP addresses."],
          ["Do all devices in my home have the same IP address?", "They share one public IP address, while each device has its own private address inside the network. A phone on mobile data has a different public address, assigned by the mobile network."],
        ],
      },
    },
    {
      slug: "ip-blacklist-checker", name: "IP Blacklist Checker", kind: "A", button: "Check blocklists",
      lead: "Check whether an IPv4 address, or the server behind a domain, is listed on 12 DNS blocklists that mail servers use to filter spam.",
      fields: [{ id: "target", label: "IPv4 address or domain", type: "text", placeholder: "203.0.113.10 or example.com" }],
      test: { target: TEST_DOMAIN },
      run: function (v, ctx) {
        var raw = String(v.target || "").trim();
        if (!raw) throw new Error("Enter an IPv4 address or a domain first.");
        var getIp = isIp4(raw) ? Promise.resolve({ ip: raw, host: "" }) : Promise.resolve().then(function () { return hostOf(raw); }).then(function (host) {
          return ctx.dns(host, "A").then(function (r) { var a = typed(r, "A"); if (!a.length) throw new Error(host + " has no A record, so there is no IPv4 address to check."); return { ip: a[0].data, host: host, more: a.length - 1 }; });
        });
        return getIp.then(function (t) {
          return ctx.up("dnsbl", { ip: t.ip }).then(function (d) {
            var refused = function (l) { return l.listed && /^127\.255\./.test(l.code || ""); };
            var listed = d.lists.filter(function (l) { return l.listed && !refused(l); }), silent = d.lists.filter(function (l) { return (!l.listed && l.error) || refused(l); }), clean = d.lists.length - listed.length - silent.length;
            return [
              { verdict: listed.length ? ["bad", "Listed", t.ip + " is on " + plural(listed.length, "blocklist") + ". Mail from this address may be rejected or sent to spam by servers that use " + (listed.length > 1 ? "those lists." : "that list.")] : ["ok", "Not listed", t.ip + " is not on any of the " + (d.lists.length - silent.length) + " blocklists that answered."] },
              { stats: [["IP address", t.ip], ["Listed on", listed.length], ["Clean on", clean], ["No answer", silent.length]] },
              { title: "Blocklist results", csv: "blocklist-check.csv", table: { head: ["Blocklist", "Result", "Return code"], rows: d.lists.map(function (l) { return [l.zone, refused(l) ? { badge: "warn", text: "Query refused" } : l.listed ? { badge: "bad", text: "Listed" } : l.error ? { badge: "warn", text: "No answer" } : { badge: "ok", text: "Not listed" }, l.listed ? l.code || "" : ""]; }).sort(function (a, b) { return (b[1].text === "Listed") - (a[1].text === "Listed"); }) } },
              t.host ? { note: t.host + " resolves to " + t.ip + (t.more ? " and " + plural(t.more, "other address") + ". Only the first was checked." : ".") + " This is the web server's address. Your outgoing mail may leave from a different address, such as your email provider's: check that one for delivery problems." } : null,
              listed.length ? { note: "To be removed, visit the website of each list that shows Listed, look up the address there and follow its delisting steps. Fix the cause first, or the address will be listed again. Some lists also include addresses that have no reverse DNS or sit in ranges not expected to send mail: for a web server that sends no email, such a listing has no effect." } : null,
              { note: "Spamhaus is not included: it refuses lookups that arrive through shared public resolvers, so a result from here would be unreliable. Check Spamhaus on its own website." },
            ];
          });
        });
      },
      guideUpdated: "December 2026 against RFC 5782 (DNS blacklists and whitelists), the Spamhaus notices on public mirror queries through public resolvers, and SpamCop's delisting FAQ",
      guide: {
        about: [
          "The IP Blacklist Checker is a free Passive Array tool, with no sign-up, that tells you whether an IPv4 address is listed on 12 DNS blocklists that mail servers use to filter spam. A DNS blocklist, also called a DNSBL or RBL, is a published list of IP addresses that have sent spam or that sit in ranges not expected to send mail. Many receiving mail servers check the sending address against one or more lists and reject the message, or send it to spam, when the address is listed.",
          "The IP Blacklist Checker queries each list the way a mail server does, following RFC 5782: it reverses the address, so 203.0.113.10 becomes 10.113.0.203, adds the list's zone and asks DNS for that name. An answer, conventionally 127.0.0.2 or another address in the 127.0.0.0/8 range, means the address is listed. No such name means it is not listed. All 12 lists are queried at the same time on every check, and results are not cached.",
          "The 12 zones are bl.spamcop.net, b.barracudacentral.org, psbl.surriel.com, dnsbl-1.uceprotect.net, dnsbl.dronebl.org, all.s5h.net, bl.0spam.org, spam.dnsbl.anonmails.de, bl.mailspike.net, z.mailspike.net, dnsbl.spfbl.net and rbl.interserver.net. Spamhaus, the most widely used list, is left out on purpose: Spamhaus blocks queries that arrive through public and cloud resolvers and answers them with an error code instead of data, so a result relayed from here would be unreliable.",
        ],
        how: [
          "Enter an IPv4 address, such as 203.0.113.10, or a domain, such as example.com. For a domain, the tool looks up its A record and checks the first IPv4 address.",
          "To test the address your email leaves from, take it from the Received lines in the headers of a message you sent, or from your email provider's documentation, and enter that address rather than your website's domain.",
          "Press Check blocklists.",
          "Read the verdict, Listed or Not listed, then the four figures: the IP address checked, Listed on, Clean on and No answer.",
          "Go through the Blocklist results table, where listed zones come first with their return code. Download it as blocklist-check.csv to send to your host or email provider.",
        ],
        sections: [
          {
            h: "What do the IP Blacklist Checker results mean?",
            p: [
              "The IP Blacklist Checker shows Listed as the verdict when at least one list returns a listing, and Not listed when none does. Not listed is counted only over the lists that answered, so a check in which several lists show No answer is incomplete. Each list in the results table gets one of four results:",
            ],
            list: [
              "Listed (red): the list returned an address, shown as the return code, so the IP address is on that list. Mail servers that use the list may refuse or filter mail from it.",
              "Not listed (green): the list has no entry for the address.",
              "No answer (amber): the list did not respond or returned an error. It is not counted as clean.",
              "Query refused (amber): the list answered with a code starting 127.255, which lists use to refuse a query rather than to report a listing. It is counted under No answer.",
            ],
          },
          {
            h: "Should you check your website's IP address or your mail server's?",
            p: [
              "Check the address your mail is sent from, because DNS blocklists judge the sending server. When you enter a domain, the IP Blacklist Checker tests the web server's address from the domain's A record, and the result notes that your outgoing mail may leave from a different address. Businesses that use Google Workspace, Microsoft 365 or another hosted email service send from that provider's servers, so a listing of their website's address does not touch their mail.",
              "A listing of a web server that sends no email has no practical effect on delivery. Some lists include whole ranges of hosting or home broadband addresses that are not expected to send mail directly, so a web server can show Listed without any spam ever having been sent from it.",
            ],
          },
          {
            h: "How do you get an IP address removed from a blocklist?",
            p: [
              "Fix the cause first, then follow the removal steps on each list's own website. Common causes are a hacked website form or script that sends mail, a compromised mailbox or device, a misconfigured server that relays mail for anyone, or a previous user of a recycled address. An address that keeps sending spam is listed again soon after removal.",
              "Each list handles removal its own way. SpamCop, for example, removes an address automatically once 24 hours pass with no new spam reports, asks administrators not to request early removal, and says a removal can take up to 4 hours to reach its mirrors. Other lists offer a removal form or let listings expire after a quiet period. Run the IP Blacklist Checker again afterwards to confirm the address is clean.",
            ],
          },
          {
            h: "What can the IP Blacklist Checker not check?",
            p: ["The IP Blacklist Checker covers one IPv4 address and 12 lists per check, so some things are outside it:"],
            list: [
              "Spamhaus: not queried, because Spamhaus refuses queries from public and cloud resolvers. Check an address on Spamhaus's own website.",
              "IPv6: only IPv4 addresses are accepted. A domain is checked by its first A record, and any further addresses are counted in a note but not checked.",
              "Private addresses: addresses such as 192.168.1.10 are refused, because blocklists only list public addresses.",
              "Domain reputation: domain blocklists, which list domain names found in spam, and the sender reputation that large mailbox providers keep internally are not part of this check.",
              "Website safety: a site flagged for malware or phishing by browsers is a separate matter, and a DNS blocklist result says nothing about it.",
            ],
          },
        ],
        faq: [
          ["Why is my IP address on a blocklist?", "Usually because spam was sent from it: a hacked website or mailbox, a compromised device on the network, or a previous user of a shared or recycled address. Some lists also include whole ranges of home broadband or hosting addresses that are not expected to send mail directly."],
          ["What is the difference between a blacklist and a blocklist?", "There is none. Blacklist, blocklist, DNSBL and RBL all name the same thing: a list of IP addresses, published through DNS, that mail servers check before accepting a message. Many list operators, including Spamhaus and SpamCop, use the word blocklist."],
          ["What does a return code such as 127.0.0.2 mean?", "A return code is the address a blocklist answers with when an IP address is listed. RFC 5782 says the value is conventionally 127.0.0.2 and should be in the 127.0.0.0/8 range, and some lists use other values in that range to say why an address is listed, which each list explains on its website. Codes starting 127.255 usually mean the list refused the query, and the IP Blacklist Checker shows those as Query refused."],
          ["Why does the IP Blacklist Checker not include Spamhaus?", "Spamhaus refuses DNSBL queries that come through public or cloud resolvers, such as Cloudflare's 1.1.1.1 and Google's 8.8.8.8, and answers them with the error code 127.255.255.254 instead of data. A result relayed that way would be unreliable, so the IP Blacklist Checker leaves Spamhaus out. Check an address on Spamhaus's own website instead."],
          ["Does a blocklist listing affect SEO?", "Not directly. DNS blocklists are used for email filtering, not for ranking websites. A site flagged for malware by a browser's safe browsing service is a different matter, and it is not what the IP Blacklist Checker tests."],
        ],
      },
    },
    {
      slug: "subdomain-finder", name: "Subdomain Finder", kind: "A", button: "Find subdomains",
      lead: "List the subdomains of a domain that appear in public certificate transparency logs, searched through crt.sh, with the date of each name's latest certificate.",
      fields: [{ id: "domain", label: "Domain", type: "text", placeholder: "example.com" }],
      test: { domain: TEST_DOMAIN },
      run: function (v, ctx) {
        var root = PA.rootDomain(hostOf(v.domain));
        ctx.progress("Searching certificate logs. This can take up to 25 seconds.");
        return soft(ctx.up("crtsh", { domain: root })).then(function (d) {
          if (d.down) return [{ verdict: ["warn", "Source not answering", "The certificate log search (crt.sh) is slow or unavailable right now, which happens often. Nothing is wrong with the domain. Wait a minute and run the search again."] }, { note: "Reported by the source: " + d.down }];
          var names = d.names.filter(function (n) { return n.name !== root; }), newest = names.map(function (n) { return n.lastCert; }).sort().slice(-1)[0] || "";
          var year = String(new Date().getUTCFullYear() - 1);
          return [
            { stats: [["Subdomains found", names.length], ["Certificates on record", fmt(d.certificates)], ["Latest certificate", newest || "None"], ["Seen since " + year, names.filter(function (n) { return n.lastCert >= year; }).length]] },
            !names.length ? { verdict: ["warn", "None found", "No subdomain of " + root + " appears in the certificate logs. Subdomains covered by a wildcard certificate, or served without HTTPS, do not show up."] } : null,
            { title: "Subdomains of " + root, csv: "subdomains.csv", empty: "No subdomains found.", table: { head: ["Subdomain", "Latest certificate issued"], rows: names.slice().sort(function (a, b) { return a.lastCert < b.lastCert ? 1 : a.lastCert > b.lastCert ? -1 : 0; }).slice(0, 1000).map(function (n) { return [{ href: "https://" + n.name + "/", text: n.name }, n.lastCert || ""]; }) } },
            names.length ? { title: "Plain list", code: names.map(function (n) { return n.name; }).join("\n"), download: "subdomains.txt" } : null,
            { note: "A name in the logs once had a certificate issued for it. It may no longer resolve. Names that never had their own certificate are not listed." },
          ];
        });
      },
      guideUpdated: "December 2026 against RFC 6962 (Certificate Transparency), Chrome's Certificate Transparency policy and Sectigo's crt.sh status posts",
      guide: {
        about: [
          "The Subdomain Finder is a free Passive Array tool, with no sign-up, that lists the subdomains of a domain found in public certificate transparency logs. Certificate transparency (CT), defined in RFC 6962, is a system of public, append-only logs that record TLS certificates as certificate authorities issue them. Chrome requires every publicly trusted TLS certificate issued after April 30, 2018 to be logged, so nearly every subdomain that has served HTTPS with a public certificate since then has a record, and each record names the hosts the certificate covers.",
          "The Subdomain Finder does not read the logs one by one. It searches crt.sh, a free certificate search service run by Sectigo that indexes the logs, for every name ending in the domain, waits up to 25 seconds for the answer, and keeps each name that belongs to the domain together with the issue date, the not before date, of its newest certificate. A leading *. is removed, so a wildcard certificate for *.shop.example.com lists shop.example.com, and email addresses found in certificates are skipped.",
          "The search is passive. Nothing is sent to the domain or to the hosts it names, and the Subdomain Finder uses no word list and makes no DNS guesses, so every name in the result comes from a certificate record. The registrable domain is searched: shop.example.com or https://www.example.com/page searches example.com, and the domain itself is left out of the results. The search counts toward an hourly limit of 40 heavy lookups per connection, shared with the site's other slow tools.",
        ],
        how: [
          "Enter a domain, such as example.com. A full URL or a subdomain is trimmed to the registrable domain.",
          "Press Find subdomains and wait. The crt.sh search can take up to 25 seconds.",
          "Read the four figures: Subdomains found, Certificates on record, Latest certificate and Seen since last year, shown as Seen since 2025 during 2026.",
          "Work through the Subdomains table, newest certificate first. Each name links to its https address, so you can open it and see whether it still answers.",
          "Download the table as subdomains.csv, or the Plain list as subdomains.txt, to check the names with other tools.",
        ],
        sections: [
          {
            h: "What do the Subdomain Finder results mean?",
            p: ["The Subdomain Finder reports four figures and two lists, each built only from the certificate records crt.sh returned:"],
            list: [
              "Subdomains found: the number of distinct names under the domain, after the domain itself is removed.",
              "Certificates on record: the number of certificate records crt.sh returned for the search. One certificate can name many subdomains, so the two counts differ.",
              "Latest certificate: the issue date of the newest certificate found for any subdomain, as year, month and day.",
              "Seen since: how many subdomains had a certificate issued in the current or the previous calendar year. A name whose newest certificate is older is more likely to be retired.",
              "Subdomains table: up to 1,000 names, newest certificate first, each with the date its latest certificate was issued. It downloads as subdomains.csv.",
              "Plain list: every name found, one per line, ready to download as subdomains.txt. The server returns at most 2,000 names, in alphabetical order.",
            ],
          },
          {
            h: "Why is a subdomain missing from the Subdomain Finder, or why does a listed one not load?",
            p: ["A certificate log shows which names have had public certificates, not which hosts exist today. The common reasons for a gap or a dead link:"],
            list: [
              "Wildcard certificates: a certificate for *.example.com covers every first-level subdomain without naming them, so subdomains served only under that wildcard never appear.",
              "No public HTTPS: hosts that serve only HTTP, internal names and hosts with certificates from a private or company authority are not in the public logs.",
              "Older certificates: certificates issued before Chrome's requirement began on April 30, 2018 may never have been logged.",
              "Retired names: a name stays in the logs after the host is shut down, because the logs are append-only. A listed subdomain may no longer resolve, or may point somewhere else. The DNS Record Lookup shows whether a name still resolves.",
              "Very large domains: the server returns only the first 2,000 names in alphabetical order, and the table shows the newest 1,000 of them.",
              "Shared platform domains: the registrable domain is worked out from the last two labels, or the last three for endings such as co.uk and com.au, so a site at name.blogspot.com is searched as blogspot.com.",
            ],
          },
          {
            h: "What happens when crt.sh is slow or down?",
            p: [
              "When crt.sh does not answer within 25 seconds, or answers with an error, the Subdomain Finder shows Source not answering with the error crt.sh reported. Nothing is wrong with the domain in that case. Sectigo, which runs crt.sh, said in May 2026 that the service had been struggling for some time with HTTP 50x errors, connection failures and slow responses, and announced changes to its search index.",
              "An empty result is not proof either. In testing on 23 December 2026, one search for passivearray.com returned no records, a direct query to crt.sh minutes later returned one Let's Encrypt certificate for www.passivearray.com, and later requests failed with 502 Bad Gateway. If None found looks wrong, wait a few minutes and search again in a private window, because your browser can keep an answer for up to 30 minutes.",
            ],
          },
          {
            h: "How do you use a subdomain list for SEO?",
            p: [
              "A subdomain list shows parts of a site that search engines can crawl separately from the main site. Staging and development copies such as staging.example.com can end up indexed and compete with the live pages when they are open to the public. Old campaign sites, help centres and shops on separate subdomains can hold links and traffic, or broken pages.",
              "Check each name that matters with other Passive Array tools: the HTTP Status Code Checker for whether it still answers, the Indexability Checker for noindex and robots rules, and the DNS Record Lookup for where it points. For a competitor, the Subdomain Finder maps the blog, shop, help and app subdomains they run.",
            ],
          },
        ],
        faq: [
          ["Is it legal to look up subdomains this way?", "Certificate transparency logs are public by design, so that anyone can audit which certificates exist, and the Subdomain Finder only reads them through crt.sh. It sends nothing to the domain. Probing or scanning a host you discover is a different matter: only test systems you own or have permission to test."],
          ["Can I hide a subdomain from certificate transparency logs?", "Not once a public certificate has been issued for it, because the logs are append-only and entries are not removed. To keep future names out of the logs, serve them under a wildcard certificate, which names only *.example.com, or use a certificate from a private authority for internal hosts. A hidden name is not a security control: protect staging sites with a login or an IP allowlist."],
          ["Does the Subdomain Finder check whether each subdomain is live?", "No. The Subdomain Finder lists names from certificate records and does not resolve them or request their pages. Open a name from the table, or check a batch with the HTTP Status Code Checker, to see which still answer."],
          ["How is the Subdomain Finder different from a DNS brute force tool?", "A DNS brute force tool guesses names from a word list, such as mail, dev and shop, and asks DNS whether each exists, so it can find names that never had a certificate, but only names on its list. The Subdomain Finder makes no guesses: it lists names that certificate records show existed, including unusual ones no word list would contain. Each method misses names the other finds."],
          ["Is the date shown the certificate's expiry date?", "No. The date is when the newest certificate for that name was issued, its not before date. To see the certificate a live subdomain serves now and when it expires, check the subdomain with the SSL Certificate Checker."],
        ],
      },
    },
    {
      slug: "ssl-certificate-checker", name: "SSL Certificate Checker", kind: "F", button: "Check certificate",
      lead: "Check a site's SSL certificate: who issued it, when it expires, which names it covers, the chain and the TLS version. Free, no sign-up.",
      fields: [{ id: "host", label: "Domain", type: "text", placeholder: "example.com" }],
      test: { host: TEST_DOMAIN },
      run: function (v, ctx) {
        var host = hostOf(v.host);
        return ctx.tls(host).then(function (d) {
          var san = d.san || [], covers = san.concat(d.subject || []).some(function (n) { n = String(n).toLowerCase(); return n === host || (n.indexOf("*.") === 0 && host.indexOf(".") > -1 && host.slice(host.indexOf(".") + 1) === n.slice(2)); });
          var left = d.daysLeft, life = d.validFrom && d.validTo ? Math.round((new Date(d.validTo) - new Date(d.validFrom)) / 86400000) : null;
          var errs = { CERT_HAS_EXPIRED: "the certificate has expired", DEPTH_ZERO_SELF_SIGNED_CERT: "the certificate is self-signed", SELF_SIGNED_CERT_IN_CHAIN: "the chain contains a self-signed certificate", UNABLE_TO_VERIFY_LEAF_SIGNATURE: "the intermediate certificate is missing from the chain", UNABLE_TO_GET_ISSUER_CERT_LOCALLY: "the issuer is not a trusted authority or the chain is incomplete", ERR_TLS_CERT_ALTNAME_INVALID: "the certificate does not cover this host name", CERT_NOT_YET_VALID: "the certificate is not valid yet" };
          var why = errs[d.authError] || (d.authError ? "validation error " + d.authError : "");
          var checks = [
            d.authorized ? ["pass", "The certificate chain is trusted."] : ["fail", "The certificate is not trusted: " + (why || "validation failed") + ".", "Browsers will show a security warning. Reissue the certificate and install the full chain."],
            covers ? ["pass", "The certificate covers " + host + "."] : ["fail", "The certificate does not list " + host + " among its names.", "Issue a certificate that includes this host name."],
            left == null ? ["warn", "The expiry date could not be read."] : left < 0 ? ["fail", "The certificate expired " + plural(-left, "day") + " ago."] : left < 15 ? ["warn", "The certificate expires in " + plural(left, "day") + ".", "Renew it now, and check why automatic renewal has not run."] : ["pass", "The certificate is valid for another " + plural(left, "day") + "."],
            /TLSv1\.3/.test(d.protocol) ? ["pass", "The connection uses TLS 1.3, the current version."] : /TLSv1\.2/.test(d.protocol) ? ["pass", "The connection uses TLS 1.2, which is still considered secure. TLS 1.3 is faster."] : ["fail", "The server negotiated " + (d.protocol || "an unknown protocol") + ", which is outdated.", "Enable TLS 1.2 and 1.3."],
            d.alpn === "h2" ? ["pass", "HTTP/2 is offered."] : ["info", "HTTP/2 was not negotiated. The server answered with " + (d.alpn || "HTTP/1.1") + "."],
            d.bits ? [d.bits >= 2048 || d.bits <= 521 && d.bits >= 256 ? "pass" : "warn", "Public key size: " + d.bits + " bits" + (d.bits <= 521 ? " (elliptic curve)." : " (RSA).")] : null,
          ].filter(Boolean);
          var bad = checks.some(function (c) { return c[0] === "fail"; });
          return [
            { verdict: bad ? ["bad", "Problem found", !d.authorized ? "The certificate is not trusted: " + (why || "validation failed") + "." : !covers ? "The certificate does not match this host name." : left != null && left < 0 ? "The certificate has expired." : "The TLS setup is outdated."] : left != null && left < 15 ? ["warn", "Expires soon", "The certificate is valid but runs out in " + plural(left, "day") + "."] : ["ok", "Valid", "The certificate is trusted, matches " + host + " and is in date."] },
            { stats: [["Issuer", d.issuer || "Not shown"], ["Expires", day(d.validTo) || "Not known", left != null ? (left < 0 ? plural(-left, "day") + " ago" : "in " + plural(left, "day")) : ""], ["Protocol", d.protocol || "Not known"], ["Names covered", d.sanCount || san.length]] },
            { title: "Checks", checks: checks },
            { title: "Certificate details", table: { head: ["Field", "Value"], rows: [["Issued to (common name)", d.subject || ""], ["Issued by", [d.issuer, d.issuerCN].filter(Boolean).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(", ")], ["Valid from", day(d.validFrom)], ["Valid to", day(d.validTo)], ["Lifetime", life != null ? plural(life, "day") : ""], ["Protocol", d.protocol || ""], ["Cipher", d.cipher || ""], ["Application protocol", d.alpn || ""], ["Key size", d.bits ? d.bits + " bits" : ""], ["Handshake time", d.ms != null ? fmt(d.ms) + " ms from our server" : ""]].filter(function (r) { return r[1]; }) } },
            { title: "Certificate chain", empty: "The server sent no chain.", table: { head: ["Position", "Certificate", "Issued by", "Valid to"], rows: (d.chain || []).map(function (c, i) { return [i === 0 ? "Site certificate" : i === d.chain.length - 1 && c.subject === c.issuer ? "Root" : "Intermediate", c.subject || "", c.issuer || "", day(c.validTo) || String(c.validTo || "")]; }) } },
            { title: "Names on the certificate", code: san.join("\n") || "(none listed)" },
          ];
        });
      },
      guideUpdated: "December 2026 against the CA/Browser Forum Baseline Requirements (version 2.3.2), RFC 9525 (service identity in TLS), RFC 6066 (server name indication), RFC 7301 (ALPN), RFC 8996 (retiring TLS 1.0 and 1.1), RFC 8555 (ACME), RFC 8659 (CAA), the Node.js TLS documentation and Google Search Central's announcement of HTTPS as a ranking signal",
      guide: {
        about: [
          "An SSL certificate checker tells you whether the certificate a site presents will be accepted, which names it covers and when it runs out. Type a domain and the Passive Array SSL Certificate Checker, free and with no sign-up, opens a TLS connection to it on port 443, reads the certificate the server hands over, and reports the issuer, the validity dates, every host name listed on it, the chain of certificates above it, the TLS version, the cipher and whether HTTP/2 was agreed.",
          "SSL is the old name; the protocol in use today is TLS, though nearly everyone still says SSL certificate. During the handshake the SSL Certificate Checker sends the host name you typed, using the server name indication extension (RFC 6066), so a server that hosts many sites returns the certificate meant for that name and not some default.",
          "The connection is made by our server, not your browser, and trust is judged against the root authorities that server software carries, the Mozilla list bundled with Node.js. The checker negotiates only TLS 1.2 or 1.3, so a server limited to older versions produces a connection error in place of a report. Results are cached for five minutes, so wait that long before checking a certificate you have just installed.",
        ],
        how: [
          "Type the host name into the Domain box, for example example.com or www.example.com. A pasted URL is trimmed to its host, and port 443 is always used.",
          "Press Check certificate.",
          "Read the verdict. Valid means the certificate is trusted, matches the name and is in date. Expires soon means fewer than 15 days remain. Problem found names the first failure.",
          "Work through the Checks list, then compare Certificate details and the Certificate chain with what your certificate provider says you should have.",
          "Run the check again for the other form of your domain, with or without www, because each name has to be on the certificate in its own right.",
        ],
        sections: [
          {
            h: "What does each check in the SSL Certificate Checker mean?",
            p: ["The SSL Certificate Checker runs up to six checks: chain trust, name match, expiry, TLS version, HTTP/2 and key size. The Checks card holds one line for each. Each one passes, warns, fails or is shown for information on its own. Any failed line turns the verdict to Problem found."],
            list: [
              "Chain: the certificate leads up to a root authority our server trusts. When it does not, the line gives the reason, such as an expired certificate, a self-signed one or a missing intermediate.",
              "Name: the host you typed appears among the names on the certificate. A wildcard such as *.example.com covers exactly one label, so it matches www.example.com but neither example.com itself nor a.b.example.com, as RFC 9525 describes.",
              "Expiry: the days left. A date in the past fails, and fewer than 15 days is flagged as a warning, which leaves time to find out why automatic renewal has not run.",
              "Protocol: TLS 1.3 or TLS 1.2 passes. RFC 8996 formally retired TLS 1.0 and 1.1.",
              "HTTP/2: shown for information. It is agreed during the handshake through ALPN, and a server that offers only HTTP/1.1 is not an error.",
              "Key size: an RSA key of 2048 bits or more passes, as does an elliptic curve key between 256 and 521 bits.",
            ],
          },
          {
            h: "How long is an SSL certificate valid in 2026, and how do you fix common SSL certificate errors?",
            p: [
              "A publicly trusted SSL certificate issued on or after 15 March 2026 is valid for at most 200 days. The cap comes from the CA/Browser Forum's Baseline Requirements, the rules publicly trusted authorities work under, as changed by Ballot SC-081 in 2025. The same document schedules further cuts, to 100 days from 15 March 2027 and 47 days from 15 March 2029. A certificate issued before March 2026 under the older 398-day limit can still be in date.",
              "At 200 days, and later 100 and 47, a renewal date kept in a calendar is easy to miss. Let your host or an ACME client renew automatically, then use the SSL Certificate Checker to confirm the renewed certificate is the one actually being served. The Lifetime row in Certificate details shows the exact span your authority issued, and the Certificate chain table lists the site certificate first, each issuer above it next, and labels a final self-issued entry as the Root.",
              "Most SSL certificate errors come from an expired certificate, a certificate that does not list the host name, or a missing intermediate certificate, and each has its own fix. Match the message in the checks to one of these causes:",
            ],
            list: [
              "Expired: renew, install the new files, then find out why renewal stopped. ACME clients usually prove control again when renewing, and the HTTP challenge in RFC 8555 is fetched on port 80, so a firewall rule that closes port 80 can quietly break renewals.",
              "Name not covered: the certificate was issued for other names. Reissue it with every host you serve, both the bare domain and www, or point the domain at the server that holds the right certificate.",
              "Missing intermediate: install the full chain file from your certificate authority, not just the site certificate. A site that opens in your own browser is no proof the chain is complete, because some clients fetch a missing intermediate on their own. Our check does not, so it reports the chain as untrusted.",
              "Self-signed or private authority: acceptable on an internal test server, never on a public site. Replace it with a certificate from a publicly trusted authority.",
              "Not valid yet: the Valid from date lies in the future. Check the date on the certificate you installed. If you generated it yourself, check the clock of the machine that made it.",
              "Renewal refused by the authority: look up your CAA records with the DNS Record Lookup. Under RFC 8659 an authority must not issue when the domain's CAA records name only other authorities.",
            ],
          },
          {
            h: "What are the limits of the SSL Certificate Checker?",
            p: ["The SSL Certificate Checker makes one TLS connection from our server and reports what that connection saw, so some questions stay open:"],
            list: [
              "Port 443 only: certificates on mail servers or other ports are not checked.",
              "One connection, one location: a site behind several load balancers or a CDN can serve a different certificate elsewhere, so a single result does not prove every edge is up to date.",
              "TLS 1.2 and 1.3 only: a server that offers nothing newer than TLS 1.1 returns a connection error, not a report.",
              "No revocation check: the checker does not ask the authority whether the certificate was revoked.",
              "No configuration scan: it reports the one protocol and cipher agreed, not every version and cipher the server accepts.",
              "Long name lists: Names covered counts every name, but the Names on the certificate box lists the first 100.",
              "Cached results: a result is kept for five minutes.",
            ],
          },
        ],
        faq: [
          ["Does HTTPS affect rankings?", "Google announced in 2014 that it uses HTTPS as a ranking signal and described it as very lightweight. The larger effect is on visitors: a certificate error makes browsers show a security warning before the page."],
          ["How long is an SSL certificate valid?", "Up to 200 days for a publicly trusted certificate issued since 15 March 2026, under the CA/Browser Forum Baseline Requirements, dropping to 100 days for certificates issued from 15 March 2027. Some authorities issue shorter ones by default. Lifetime in the details table shows the span of the certificate you have."],
          ["What does an incomplete chain mean?", "The server sent its own certificate but not the intermediate certificate that links it to a trusted root. Our check does not go looking for the missing piece, so it reports the chain as untrusted. Install the full chain file from your certificate provider and run the check again."],
          ["Why does it still show the old certificate after I renewed?", "The server is still sending it. Reload or restart the web server or proxy so it reads the new files, and make sure any CDN or load balancer in front of it received the new certificate too. Remember that results are cached for five minutes."],
          ["Does it test for weak ciphers or vulnerabilities?", "No. The SSL Certificate Checker reports the single protocol version and cipher our server agreed with yours, not everything your server would accept. Use a dedicated TLS scanner for a full configuration audit, and the Security Headers Checker for HSTS and the other protective response headers."],
        ],
      },
    },
    {
      slug: "website-down-checker", name: "Website Down Checker", kind: "F", button: "Check website",
      lead: "Check if a website is down or just not loading for you: our server near Washington, DC loads it and reports the status code, response time and redirects.",
      fields: [{ id: "url", label: "Website address", type: "url", placeholder: "https://example.com/" }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        var url = PA.needUrl(v.url, "a website address"), host = new URL(url).hostname;
        return ctx.statuses([url]).then(function (res) {
          var r = res[0] || { error: "The check did not complete." };
          if (r.error) {
            return soft(ctx.dns(hostOf(host), "A")).then(function (dn) {
              var resolves = !dn.down && typed(dn, "A").length > 0, nx = !dn.down && dn.status === 3;
              return [
                { verdict: ["bad", "Down", "We could not load " + host + " from our server, so it is not just you."] },
                { title: "What happened", checks: [
                  ["fail", r.error],
                  dn.down ? ["info", "The DNS check did not complete, so the cause could not be narrowed down."] : nx ? ["fail", "The domain does not exist in DNS. It may have expired, or the name is misspelt.", "Check the spelling and the domain's registration."] : resolves ? ["info", "The domain resolves to " + typed(dn, "A")[0].data + ", so DNS is working. The server at that address is not answering, or it is refusing our connection."] : ["fail", "The domain exists but has no A record, so browsers have no server to connect to.", "Add the A or CNAME record at your DNS host."],
                ] },
                (r.chain || []).length ? { title: "Redirects before the failure", table: { head: ["URL", "Status", "Time"], rows: r.chain.map(function (c) { return [short(c.url, 90), c.status, fmt(c.ms) + " ms"]; }) } } : null,
                { note: "The check is made once, from one location. A site that blocks data centre traffic or a single region can fail here and still work for visitors." },
              ];
            });
          }
          var s = r.status, last = (r.chain || [])[r.chain.length - 1] || {}, up = s >= 200 && s < 400;
          var verdict = up ? ["ok", "Up", host + " is up. It answered " + s + " from our server, so if you cannot open it, the problem is on your side."]
            : s >= 500 ? ["bad", "Down", host + " is reachable but answers with server error " + s + ". It is down for everyone."]
            : s === 403 || s === 401 || s === 429 ? ["warn", "Up, but refusing us", host + " is online but answered " + s + ". That usually means it blocks automated requests, so it is probably working for normal visitors."]
            : ["warn", "Up, with an error", host + " is online, but this address answers " + s + (s === 404 ? " (page not found)." : ".") + " The server works: the page does not."];
          return [
            { verdict: verdict },
            { stats: [["Status code", s], ["Response time", fmt(last.ms != null ? last.ms : r.ms) + " ms", "from our server"], ["Redirects", r.hops || 0], ["Total time", fmt(r.ms) + " ms"]] },
            r.hops ? { title: "Redirect path", table: { head: ["URL", "Status", "Time"], rows: r.chain.map(function (c) { return [short(c.url, 90), c.status, fmt(c.ms) + " ms"]; }) } } : null,
            up ? { title: "If it does not load for you", checks: [["info", "Reload with the cache bypassed, or open the site in private browsing mode."], ["info", "Try another network, such as mobile data. If it works there, your provider or router is the cause."], ["info", "Restart the router or switch to a public DNS resolver if the name does not resolve on your device."], ["info", "Turn off any VPN, ad blocker or security software for a moment to rule them out."]] } : null,
            { note: "Times are measured from our server to the site, not from your device." },
          ];
        });
      },
      guideUpdated: "December 2026 against RFC 9110 (HTTP semantics) and Google's documentation on how HTTP status codes affect its crawlers",
      guide: {
        about: [
          "The Website Down Checker is a free Passive Array tool, with no sign-up, that tells you whether a website is down or only failing to load on your side. It requests the address once from the Passive Array server, outside your network, and reports what came back: the HTTP status code, the response time, the total time and any redirects. A normal answer means the site is up and the fault lies between you and the site. No answer, or a server error, means the site is down as seen from where the check runs.",
          "The check runs from one place. The Passive Array server is a Vercel function in Vercel's default region, iad1 in Washington, D.C., because the site sets no other region, so a Down result means down as seen from iad1, not proven down for every visitor. An outage limited to Europe or Asia, or a site that blocks US or data centre traffic, can look different from where you are. For three timed samples of the same address, use the Server Response Time Checker.",
          "The request is an ordinary GET with a user agent that names PassiveArraySEO. The Website Down Checker follows up to 8 redirects one by one, allows 9 seconds per request and about 12 seconds in total, and only fetches public http and https addresses on the standard ports 80 and 443. The page body is not downloaded, and results are not cached, so every press runs a fresh check.",
        ],
        how: [
          "Enter the website address, such as example.com or https://example.com/page. An address without http or https is checked as https.",
          "Press Check website.",
          "Read the verdict: Up, Down, Up but refusing us, or Up with an error.",
          "Check the figures: Status code, Response time for the final request, Redirects and Total time. The Redirect path table lists every hop when the address redirects.",
          "If the site is up but will not open for you, work through the If it does not load for you list. If it is down, read What happened to see whether DNS or the server is at fault.",
        ],
        sections: [
          {
            h: "What do the Website Down Checker verdicts mean?",
            p: ["The Website Down Checker chooses its verdict from the final HTTP status code, grouped by the status classes in RFC 9110, or from the error when no status came back:"],
            list: [
              "Up (green): the final answer was a 2xx or 3xx status, such as 200 OK. The site works from iad1, so if it does not load for you, the cause is local: your browser, network, DNS cache, VPN or internet provider.",
              "Down after a server error (red): the server answered with a 5xx status, such as 500, 502, 503 or 504. The server is reachable but failing, for every visitor who reaches that server.",
              "Down with no answer (red): the request failed completely, for example a timeout, a refused or reset connection, a TLS error, a redirect loop or more than 8 redirects. The error text appears under What happened.",
              "Up, but refusing us (amber): the server answered 401, 403 or 429. The site is online but turned away the automated request, which is common behind bot protection, so it probably works for people.",
              "Up, with an error (amber): any other 4xx status, such as 404 Not Found or 410 Gone. The server works, but that address does not.",
            ],
          },
          {
            h: "How does the Website Down Checker tell a DNS problem from a server problem?",
            p: ["When the request fails, the Website Down Checker asks Cloudflare's public DNS resolver, over DNS over HTTPS, for the domain's A records, which hold its IPv4 addresses. One of three findings appears under What happened, and if the DNS check itself fails, the cause is left open:"],
            list: [
              "The domain does not exist (NXDOMAIN): the name may be misspelt, or the domain may have expired. Check the registration with the WHOIS Lookup.",
              "The domain resolves to an address: DNS works, and the server at that address is not answering or refuses the connection. The fault lies with the server or its host.",
              "The domain exists but has no A record: browsers have no IPv4 server to connect to, so add the A or CNAME record at the DNS host. A site reachable only over IPv6 also shows this, because only A records are checked.",
            ],
          },
          {
            h: "Is the site down for everyone, or only from one place?",
            p: [
              "A Down result from the Website Down Checker means the site failed from one server in iad1, Washington, D.C., at one moment. Sites behind a content delivery network serve each region from a different edge, firewalls can block data centre addresses or whole countries, and DNS changes reach resolvers at different times. Any of these can make a site fail here while it works elsewhere, or the other way round.",
              "To widen the picture, compare the domain's records across public resolvers with the DNS Propagation Checker, check the certificate with the SSL Certificate Checker, and take timed samples with the Server Response Time Checker. Asking someone on another network to open the site is still the quickest second location.",
            ],
          },
          {
            h: "Does website downtime hurt SEO?",
            p: [
              "A short outage rarely harms rankings, but a long one can. Google's crawler documentation says 5xx and 429 responses make Google's crawlers temporarily slow down, that already indexed URLs are kept at first, and that URLs which persistently return a server error are eventually dropped from the index. Once the server returns 2xx responses again, Google gradually raises the crawl rate.",
              "For planned maintenance, a 503 Service Unavailable status is the right answer: RFC 9110 defines it as a temporary overload or scheduled maintenance. A 404 instead tells Google the page does not exist, and Google removes an indexed URL that returns it. Google says 4xx codes other than 429 have no effect on crawl rate.",
            ],
          },
        ],
        faq: [
          ["What does a 5xx status code mean?", "A 5xx status means the server received the request but failed to complete it. Under RFC 9110, 500 is a general server error, 502 Bad Gateway and 504 Gateway Timeout mean a gateway or proxy got a bad answer or no answer from the server behind it, and 503 Service Unavailable means the server is temporarily overloaded or down for maintenance."],
          ["The Website Down Checker says Up, but I cannot open the site. Why?", "Something between you and the site is failing: a stale DNS cache, your router, your internet provider, a firewall, a VPN or a browser extension. Try the site on mobile data or another network first. If it opens there, restart the router or switch your device to a public DNS resolver."],
          ["Why does the Website Down Checker say Down when the site opens in my browser?", "The site may block requests from data centres or from the United States, may serve the check from a different edge, or may have a certificate problem that your browser works around, such as a missing intermediate certificate. Read the error under What happened, and test a certificate error with the SSL Certificate Checker. A failure from one location is not proof of an outage."],
          ["Is a 403 result a sign the site is down?", "No. A 403 Forbidden, 401 Unauthorized or 429 Too Many Requests answer means the server is online and chose to refuse the request. The Website Down Checker labels these Up, but refusing us, because bot protection often blocks automated checks while serving people normally."],
          ["Can the Website Down Checker monitor a site and alert me?", "No. The Website Down Checker runs one check each time you press the button, and results are not cached, so each press is a fresh test. For ongoing monitoring with alerts, use an uptime monitoring service that checks from several regions at set intervals."],
        ],
      },
    },
    {
      slug: "server-response-time-checker", name: "Server Response Time Checker", kind: "F", button: "Measure response time",
      lead: "Measure how long a server takes to start answering a request (time to first byte), sampled three times from our server.",
      fields: [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/" }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        var url = PA.needUrl(v.url), samples = [];
        var one = function (i) { ctx.progress("Request " + (i + 1) + " of 3"); return ctx.statuses([url]).then(function (res) { samples.push(res[0] || { error: "No result." }); }); };
        return one(0).then(function () { return one(1); }).then(function () { return one(2); }).then(function () {
          var ok = samples.filter(function (s) { return !s.error && (s.chain || []).length; });
          if (!ok.length) throw new Error(samples[0].error || "The address could not be loaded.");
          var times = ok.map(function (s) { return s.chain[s.chain.length - 1].ms; }), sorted = times.slice().sort(function (a, b) { return a - b; }), best = sorted[0], median = sorted[Math.floor(sorted.length / 2)], first = ok[0];
          var redirectMs = first.chain.slice(0, -1).reduce(function (a, c) { return a + c.ms; }, 0), server = (first.chain[first.chain.length - 1] || {}).url || url;
          return [
            { stats: [["Fastest", fmt(best) + " ms"], ["Median", fmt(median) + " ms"], ["Slowest", fmt(sorted[sorted.length - 1]) + " ms"], ["Redirect time", first.hops ? fmt(redirectMs) + " ms" : "None", first.hops ? plural(first.hops, "redirect") : ""]] },
            { verdict: median < 200 ? ["ok", "Fast", "The server starts answering in about " + fmt(median) + " ms."] : median < 600 ? ["ok", "Good", "About " + fmt(median) + " ms. That is under the 600 ms that Lighthouse uses as its threshold for a slow server response."] : median < 1500 ? ["warn", "Slow", "About " + fmt(median) + " ms. Lighthouse flags server responses over 600 ms."] : ["bad", "Very slow", "About " + fmt(median) + " ms before the first byte. Everything else on the page waits for this."] },
            { title: "Samples", bars: samples.map(function (s, i) { return s.error || !(s.chain || []).length ? ["Request " + (i + 1) + " (failed)", 0, "failed"] : ["Request " + (i + 1) + " (status " + s.status + ")", s.chain[s.chain.length - 1].ms, fmt(s.chain[s.chain.length - 1].ms) + " ms"]; }) },
            first.hops ? { title: "Redirects on the first request", table: { head: ["URL", "Status", "Time"], rows: first.chain.map(function (c) { return [short(c.url, 90), c.status, fmt(c.ms) + " ms"]; }) } } : null,
            { title: "Reading the numbers", checks: [
              ["info", "Each time runs from sending the request to receiving the response headers from " + PA.host(server) + ". It includes the DNS lookup, the connection and the TLS handshake, which later requests may reuse. That is why the first sample is often the slowest."],
              first.hops ? ["warn", "The address redirects " + plural(first.hops, "time") + " before the page, adding about " + fmt(redirectMs) + " ms.", "Link straight to the final address."] : ["pass", "No redirects before the page."],
              median >= 600 ? ["info", "Common causes of a slow first byte: no page caching, slow database queries, an overloaded shared host, or a server far from its visitors with no CDN."] : null,
            ].filter(Boolean) },
            { note: "Times are measured from our server in a data centre, not from your device or your visitors' devices. Use them to compare pages and to track changes, not as an exact figure for any one visitor." },
          ];
        });
      },
      guideUpdated: "December 2026 against web.dev's Time to First Byte guide (updated November 18, 2025), Chrome's Document request latency insight page and Vercel's region list",
      guide: {
        about: [
          "The Server Response Time Checker is a free Passive Array tool, with no sign-up, that measures how long a web server takes to start answering a request for a page: the time to first byte, or TTFB, as seen from a server. It sends three requests for the address you enter, one after the other, and reports the fastest, median and slowest times, plus any time spent on redirects before the final page.",
          "Each request is made by Passive Array's server, not by your browser. As of December 2026 that server is a Vercel Function in Vercel's iad1 region in Washington, D.C., USA. The timer starts just before the request is sent and stops when the response headers arrive. Each time can include a DNS lookup, the connection and the TLS handshake as well as the server's own work, and later requests can reuse an open connection, which is why the first request is often the slowest. The request is a plain GET with the user agent PassiveArraySEO/1.0 and no cookies, and the page body is not downloaded.",
          "The Server Response Time Checker reports four figures: Fastest, Median, Slowest and Redirect time. A Samples chart shows each of the three requests with its HTTP status code, a table lists the redirects on the first request, and a Reading the numbers panel explains the result. Each sample time covers the final address only; time spent on redirects is reported separately, from the first request.",
        ],
        how: [
          "Enter the full address of the page, such as https://example.com/. An address typed without https:// is checked as https.",
          "Press Measure response time. The checker sends three requests in a row, and the progress line counts Request 1 of 3, 2 of 3 and 3 of 3.",
          "Read the Median first. It is the middle of the three times, so one unusually slow or fast request does not decide the verdict.",
          "Check the status code in each Samples bar. Any answer is timed, so a 403, 404 or 500 status means you timed an error page, not the page itself.",
          "If Redirect time is not None, link to the final address shown in the redirect table and measure that address instead.",
          "Run the check again after a change, such as turning on page caching, and compare the two medians.",
        ],
        sections: [
          {
            h: "What do the Server Response Time Checker's results mean?",
            p: ["The Server Response Time Checker gives a verdict from the median of the requests that got an answer, using four bands set in its code:"],
            list: [
              "Fast: a median under 200 ms.",
              "Good: 200 to 599 ms. The verdict text notes that this is under 600 ms, the point at which Google's Lighthouse flags a slow server response in its Document request latency insight.",
              "Slow: 600 to 1,499 ms. The Reading the numbers panel then lists the common causes of a slow first byte.",
              "Very slow: 1,500 ms or more. Nothing else on the page can start loading until the first byte arrives.",
              "Failed requests: a request that times out or cannot connect is shown as failed in the Samples chart and left out of the figures. With two answered requests, the median is the slower one. When all three fail, the checker shows the error in place of a result. Each request allows up to 9 seconds per hop, 12 seconds in total and 8 redirects.",
            ],
          },
          {
            h: "Example: what does the Server Response Time Checker report for passivearray.com?",
            p: [
              "On December 23, 2026, three requests for https://passivearray.com/ from the checker's server in Vercel's iad1 region took 43 ms, 47 ms and 55 ms, each with status 200 and no redirects. The result was Fastest 43 ms, Median 47 ms, Slowest 55 ms, Redirect time None, and the verdict Fast.",
              "The times are low partly because passivearray.com is hosted on Vercel, the same network the checker runs on, so each request has only a short way to travel. A server far from Washington, D.C. would show a higher figure for the same amount of server work.",
            ],
          },
          {
            h: "How does the checker's time compare with Google's TTFB guidance?",
            p: [
              "Google's web.dev guide to Time to First Byte, last updated November 18, 2025, says that as a rough guide most sites should aim for a TTFB of 0.8 seconds or less, and that values over 1.8 seconds are poor. The web.dev figures describe real visits measured in browsers, and the web.dev definition of TTFB adds up redirect time, service worker startup, the DNS lookup, the connection and TLS negotiation, and the request until the first byte of the response arrives.",
              "The Server Response Time Checker measures something narrower. Its sample times come from one data centre with a fast connection, leave out redirects (shown separately as Redirect time) and leave out the visitor's own network, so a real visitor far from the server will usually see a longer TTFB than the checker shows. Add the Redirect time to the median for a closer comparison with the web.dev figure, and treat the result as a measure of the server, not of any one visitor.",
              "The web.dev guide also says that TTFB is not a Core Web Vitals metric, and that a server rendered site can have a higher TTFB but better First Contentful Paint and Largest Contentful Paint than a site rendered in the browser. A good TTFB is a starting point for a fast page, not proof of one.",
            ],
          },
          {
            h: "Why is a server response time slow, and how do I reduce it?",
            p: ["A slow first byte usually means the server builds each page from scratch for every request, or the request travels a long way before it reaches the server. When the median is 600 ms or more, the checker's Reading the numbers panel lists the common causes: no page caching, slow database queries, an overloaded shared host, or a server far from its visitors with no CDN. Fixes that target those causes:"],
            list: [
              "Cache whole pages, so the server sends a stored copy instead of running the CMS and database for each visit.",
              "Put a CDN (content delivery network) in front of the site, so cached pages are served from a location near each visitor. The CDN Detector shows whether a site already has one.",
              "Remove redirects from internal links and ads. Each redirect adds its own request before the page, as the Redirect time figure shows.",
              "Find slow database queries and heavy plugins or extensions, then remove or replace them.",
              "Move to faster hosting when the server itself is overloaded, then run the checker again and compare the medians.",
            ],
          },
          {
            h: "What can the Server Response Time Checker not measure?",
            p: ["The Server Response Time Checker measures one address, three times, from one place. Its limits:"],
            list: [
              "One location. Every request comes from Vercel's iad1 region in Washington, D.C., so a server in Europe or Asia looks slower from there than it is for visitors near it.",
              "Three samples. Three requests show the server's state at that moment, not an average over days. Field data from real Chrome users, which the Core Web Vitals Checker shows with TTFB as a supporting metric, covers weeks of visits.",
              "First byte only. The timer stops when the response headers arrive. Download time, rendering and the page's images and scripts are not measured; the PageSpeed Checker covers the full page load.",
              "Bot rules. Some sites block or slow down requests from data centres or from unknown user agents. A 403 or 429 status in the Samples chart means the site refused the request, so the time does not describe what visitors get.",
              "Caches. A CDN or page cache can answer the second and third requests faster than the first, because the first request filled the cache. Compare the first sample with the other two to see the difference.",
            ],
          },
        ],
        faq: [
          ["What is a good server response time?", "Google's web.dev guide treats a TTFB of 0.8 seconds or less as good for real visits and over 1.8 seconds as poor. The Server Response Time Checker, which measures from a data centre with no visitor network in the way, calls a median under 200 ms Fast and under 600 ms Good, the point at which Lighthouse flags a slow server response."],
          ["What is the difference between server response time and TTFB?", "Server response time is the time the server takes to start answering once the request reaches it. TTFB (time to first byte), as web.dev defines it, is longer: it adds redirects, service worker startup, the DNS lookup and the connection setup. The checker's sample times sit between the two, because they include connection setup when it happens but not redirects."],
          ["Why is the first request slower than the other two?", "The first request usually has to look up the domain, open a connection and complete a TLS handshake. Later requests from the same server can reuse that connection, and a page cache or CDN may have stored the page after the first request. That is why the Server Response Time Checker bases its verdict on the median, not on the first time."],
          ["Is TTFB a ranking factor?", "TTFB is not a Core Web Vitals metric, as web.dev states. It still affects Largest Contentful Paint, which is one of the Core Web Vitals, because nothing on the page can load before the first byte arrives, so a slow first byte makes a good Largest Contentful Paint harder to reach."],
          ["Can I measure server response time from another country?", "Not with this tool. The Server Response Time Checker always measures from Vercel's iad1 region in Washington, D.C., USA. For visitors elsewhere, use field data such as the Chrome UX Report, which records TTFB from real Chrome users, or a testing service that lets you choose the test location."],
        ],
      },
    },
    {
      slug: "cms-detector", name: "CMS Detector", kind: "F", button: "Detect platform",
      lead: "Find out which CMS, website builder, shop platform or framework a website is built with, from its source code and headers. Free, no sign-up.",
      fields: [{ id: "url", label: "Website address", type: "url", placeholder: "https://example.com/" }],
      test: [{ url: "https://wordpress.org/" }, { url: TEST_URL }],
      run: function (v, ctx) {
        return techPage(ctx, v.url).then(function (pg) {
          var f = detectTech(pg), cdn = detectCdn(pg), main = f.hits.filter(function (x) { return !/framework|generator|plugin|Headless/i.test(x.cat); })[0] || f.hits[0];
          var wpVer = (f.generators.join(" | ").match(/WordPress\s+([\d.]+[\w.-]*)/i) || [])[1];
          var rows = f.hits.map(function (x) { return [x.name, x.cat, x.evidence.join("; ")]; }).concat(cdn.map(function (x) { return [x.name, "CDN or hosting network", x.evidence.join("; ")]; }));
          var hdr = [["server", pg.headers.server], ["x-powered-by", pg.headers["x-powered-by"]], ["powered-by", pg.headers["powered-by"]], ["x-generator", pg.headers["x-generator"]]].filter(function (r) { return r[1]; });
          return [
            blocked(pg),
            { verdict: main ? ["ok", main.name, PA.host(pg.url) + " is built with " + main.name + (f.hits.length > 1 ? ", with " + f.hits.filter(function (x) { return x !== main; }).map(function (x) { return x.name; }).join(", ") + " also detected." : ".")] : ["warn", "Not detected", "No known platform fingerprint was found on " + PA.host(pg.url) + ". The site may be custom built, or it hides the usual markers."] },
            { stats: [["Platform", main ? main.name : "Not detected"], ["Type", main ? main.cat : "Unknown"], ["Technologies found", rows.length], ["Version", wpVer && main && main.name === "WordPress" ? wpVer : "Not shown"]] },
            { title: "What was detected", empty: "Nothing recognised.", table: { head: ["Technology", "Type", "Evidence"], rows: rows } },
            f.generators.length || hdr.length ? { title: "Raw clues", table: { head: ["Source", "Value"], rows: f.generators.map(function (g) { return ["Generator meta tag", short(g, 120)]; }).concat(hdr.map(function (r) { return ["Header: " + r[0], short(r[1], 120)]; })) } } : null,
            { note: HIDE_NOTE },
          ];
        });
      },
      guideUpdated: "December 2026 against the WHATWG HTML standard (the generator metadata name) and RFC 9110 (the Server header field)",
      guide: {
        about: [
          "A CMS detector tells you what software a website runs on: a content management system such as WordPress or Drupal, a hosted builder such as Squarespace, Wix or Webflow, a shop platform such as Shopify or BigCommerce, or a framework such as Next.js or Astro. Enter an address and the Passive Array CMS Detector, free and with no sign-up, fetches that page from our server, identifying itself with a Chrome browser's user agent, and compares its HTML and response headers with 36 platform and framework fingerprints.",
          "The CMS Detector looks for the clues platforms leave by default. A generator meta tag, which the HTML standard defines as naming the software used to generate the document. File paths such as /wp-content/ or /_next/static/. Asset hosts such as cdn.shopify.com or static1.squarespace.com. And response headers such as server, x-powered-by or a platform's own custom headers. The CMS Detector also notes the CDN or hosting network in front of the site, from 22 network fingerprints, when its headers give it away.",
          "Detection works on the HTML the server returns, before any JavaScript runs, and on that one page only. Not detected is an honest outcome rather than an error: custom built sites, headless setups and sites that remove the usual markers simply leave nothing to match.",
        ],
        how: [
          "Paste the address into Website address. The home page is usually the best choice, though any public page on the site works.",
          "Press Detect platform. Redirects are followed, and the page they end on is the one analysed.",
          "Read the verdict and the tiles: Platform, Type, Technologies found, and Version, which is filled in only for WordPress when its generator tag carries a version number.",
          "Check the Evidence column in What was detected, and the Raw clues table below it, to judge how firm each match is.",
          "If a warning says the site may have blocked the check, try another page on the site, or accept that this one cannot be read from outside.",
        ],
        sections: [
          {
            h: "Which platforms can the CMS Detector recognise?",
            p: ["The CMS Detector recognises 36 platforms and frameworks, grouped here by the Type it reports:"],
            list: [
              "Content management systems: WordPress, Drupal, Joomla, Ghost, TYPO3, Craft CMS and HubSpot CMS.",
              "Website builders: Squarespace, Wix, Webflow, Weebly, Framer, Duda, GoDaddy Website Builder, Tilda, Showit and Carrd.",
              "Ecommerce platforms and plugins: Shopify, BigCommerce, Magento (Adobe Commerce), PrestaShop, OpenCart and the WooCommerce plugin for WordPress.",
              "Blog, newsletter and course platforms: Blogger, Substack and Kajabi.",
              "Headless CMS: Contentful, Sanity, Storyblok and Prismic, matched together as one entry through their image hosts.",
              "JavaScript and static site frameworks: Next.js, Gatsby, Nuxt, SvelteKit and Astro.",
              "Static site generators: Hugo, Jekyll, Docusaurus and Eleventy, found only through their generator meta tag.",
            ],
          },
          {
            h: "How reliable is each CMS detection clue, and why can a CMS detector miss or misidentify a platform?",
            p: [
              "A generator meta tag and platform asset paths are the strongest CMS clues, and a response header on its own is the weakest. A generator tag is written by the software itself, so it is good evidence, though a site that changed platform can leave a stale one behind. Asset paths and platform hosts are strong too, because the page really loads those files. A response header is the weakest clue on its own: RFC 9110 advises servers to keep the Server header free of needless detail, so it may be missing, generic or rewritten by a proxy.",
              "When several technologies turn up, the verdict names a main platform and lists the rest beside it. A WordPress shop may also show WooCommerce, and a Next.js front end may show the image host of a headless CMS. The main platform is the first match that is not a framework, plugin, static site generator or headless content source; when only those were found, the first of them is used, so a plain Next.js site is reported as Next.js.",
              "Technologies found also counts the CDN and hosting rows, so it can be higher than the number of platforms. Raw clues repeats the exact generator tags and the server, x-powered-by, powered-by and x-generator headers, which is often the quickest way to see a version number or a hosting company.",
              "A CMS detector misses a platform when the usual markers are absent from the HTML it receives, and misidentifies one when it reads a bot check page or a delivery network instead of the site. These are the usual reasons:",
            ],
            list: [
              "A bot check answered: when the page returns 403, 429 or 503, a warning appears above the verdict, because what was analysed may be a challenge page and not the site.",
              "Markers added by JavaScript: the CMS Detector reads the HTML as delivered and does not run scripts, so traces that only appear after the page renders in a browser are not seen.",
              "Very large pages: only the first 1.5 MB of HTML is read, so a marker near the end of a heavier page can be missed.",
              "Markers removed: security plugins, custom themes and reverse proxies can strip generator tags and rename paths.",
              "Headless and static sites: the content system may sit behind an API and leave nothing in the HTML. The framework, or the host that serves the images, is often all that shows.",
              "Mixed setups: a blog on one platform and a shop on another, under the same domain, give different answers on different pages. Test the page you actually care about.",
              "Delivery networks: a CDN row tells you who delivers the site, not what builds it. A site behind Cloudflare can run on any platform at all.",
            ],
          },
          {
            h: "Should you use a CMS detector or a theme detector?",
            p: [
              "Use a CMS detector first to learn which platform a site runs on, then a theme detector for that platform to learn which theme or template it uses. The CMS Detector answers the question of which platform. Once you know, the platform specific detectors go a level deeper. The WordPress Theme and Plugin Detector reads theme and plugin names from the asset paths in the page. The Shopify Theme Detector names a store's theme and its version, and the Squarespace Template Detector reports whether a site runs Squarespace 7.0 or 7.1 and its template ID. The CDN Detector looks only at delivery: the network in front of the site, its cache headers and the hosts serving its scripts, styles and images.",
              "Before you plan a migration or quote for work on someone else's site, confirm the platform with the owner. A fingerprint is evidence, not proof, and the evidence column exists so you can show your reasoning.",
            ],
          },
        ],
        faq: [
          ["How can I tell what CMS a website uses by hand?", "Open the page source and search for generator, for platform paths such as wp-content, and for asset hosts in script and image addresses. Then look at the response headers in your browser's developer tools. The CMS Detector runs those searches against all 36 platform fingerprints in one go."],
          ["Why does it show a framework and not a CMS?", "Sites built with Next.js, Gatsby or similar often pull content from a headless CMS that leaves no trace in the HTML. The framework is visible. The content system behind it usually is not."],
          ["Can a site hide its CMS?", "Yes. Security plugins, proxies and custom themes can remove the generator tag and rename paths. Fingerprint detection then fails, which is why a Not detected result is never proof that a site is custom built."],
          ["Does it detect the WordPress version?", "Only when the page's generator meta tag includes it, which some sites remove. The Version tile then shows the number; otherwise it reads Not shown. Other platforms' versions are not reported, though a header in Raw clues sometimes reveals one."],
          ["Why does it list Cloudflare or Fastly as a technology?", "Those rows come from a separate set of CDN fingerprints matched on response headers such as cf-ray. They describe the network delivering the site, not the software that builds it, and they are counted in Technologies found."],
        ],
      },
    },
    {
      slug: "wordpress-theme-detector", name: "WordPress Theme and Plugin Detector", kind: "F", button: "Detect theme and plugins",
      lead: "See which WordPress theme a site uses, whether it is a child theme and which plugins load on the page, read from its asset paths and theme stylesheet.",
      fields: [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/" }],
      test: [{ url: "https://wordpress.org/" }, { url: TEST_URL }],
      run: function (v, ctx) {
        return techPage(ctx, v.url).then(function (pg) {
          var html = pg.body || "", isWp = detectTech(pg).hits.some(function (x) { return x.name === "WordPress"; });
          if (!isWp) return [blocked(pg), { verdict: ["warn", "WordPress not detected", "No WordPress fingerprint was found on " + PA.host(pg.url) + ": no /wp-content/ paths, generator tag or REST API link. The site may run on another platform, or it hides these markers."] }, { note: HIDE_NOTE }];
          var grab = function (kind) {
            var re = new RegExp("/wp-content/" + kind + "/([A-Za-z0-9._-]+)/([^\"'\\s)<>]*)", "g"), m, map = {};
            while ((m = re.exec(html))) { var slug = m[1], o = map[slug] = map[slug] || { slug: slug, n: 0, ver: "" }; o.n++; var ver = (m[2].match(/[?&]ver=([\w.-]+)/) || [])[1]; if (ver && !o.ver) o.ver = ver; }
            return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.n - a.n; });
          };
          var themes = grab("themes"), plugins = grab("plugins"), nice = function (s) { return PA.titleCase(s.replace(/[-_]+/g, " ")); };
          var gens = P.all(pg.doc, 'meta[name="generator" i]').map(function (m) { return m.getAttribute("content") || ""; }), wpVer = (gens.join(" | ").match(/WordPress\s+([\d.]+[\w.-]*)/i) || [])[1] || "";
          var base = new URL(pg.url).origin;
          var readCss = function (t) {
            return soft(ctx.page(base + "/wp-content/themes/" + t.slug + "/style.css")).then(function (css) {
              if (css.down || css.status !== 200 || !css.body) return;
              var head = css.body.slice(0, 3000), get = function (k) { var m = head.match(new RegExp("^[ \\t\\/*#@]*" + k + ":\\s*(.+)$", "im")); return m ? m[1].trim().replace(/\s*\*\/\s*$/, "") : ""; };
              t.name = get("Theme Name"); t.author = get("Author"); t.version = get("Version"); t.parent = get("Template"); t.uri = get("Theme URI");
            });
          };
          return Promise.all(themes.slice(0, 2).map(readCss)).then(function () {
            var parentSlugs = themes.map(function (t) { return (t.parent || "").toLowerCase(); }).filter(Boolean);
            var role = function (t) { return t.parent ? "Child theme of " + t.parent : parentSlugs.indexOf(t.slug.toLowerCase()) > -1 ? "Parent theme" : themes.length > 1 ? "Theme" : "Active theme"; };
            var active = themes.filter(function (t) { return t.parent; })[0] || themes[0];
            return [
              { verdict: active ? ["ok", "Theme: " + (active.name || nice(active.slug)), PA.host(pg.url) + " runs WordPress with the theme folder \"" + active.slug + "\"" + (plugins.length ? " and " + plugins.length + " detectable plugin" + (plugins.length > 1 ? "s" : "") + " on this page." : ". No plugin assets load on this page.")] : ["warn", "Theme not visible", "The site runs WordPress, but no /wp-content/themes/ path appears in the page source. Asset paths may be rewritten by a cache or security plugin."] },
              { stats: [["Theme", active ? active.name || nice(active.slug) : "Not visible"], ["Theme version", active && active.version ? active.version : "Not shown"], ["Plugins found", plugins.length], ["WordPress version", wpVer || "Hidden"]] },
              { title: "Themes", empty: "No theme folder found in the source.", table: { head: ["Theme folder", "Name", "Role", "Version", "Author"], rows: themes.map(function (t) { return [t.slug, t.name || nice(t.slug), role(t), t.version || "", (t.author || "").replace(/<[^>]+>/g, "")]; }) } },
              { title: "Plugins loading on this page", csv: "wordpress-plugins.csv", empty: "No plugin assets found in the source of this page.", table: { head: ["Plugin folder", "Likely name", "Files referenced", "Version in asset URL", "Directory page"], rows: plugins.map(function (p) { return [p.slug, nice(p.slug), p.n, p.ver, { href: "https://wordpress.org/plugins/" + p.slug + "/", text: "Look up" }]; }) } },
              { note: "Only plugins that load a file on this page can be seen. Plugins that work in the admin area or on other pages stay invisible. The version in an asset URL is often the plugin version, but some sites replace it. The directory link works for plugins hosted on wordpress.org, not for paid plugins." },
              { note: HIDE_NOTE },
            ];
          });
        });
      },
      guideUpdated: "December 2026 against the WordPress theme developer handbook and test runs on six WordPress sites on December 23, 2026",
      guide: {
        about: [
          "The WordPress Theme and Plugin Detector is a free Passive Array tool, with no sign-up, that names the theme a WordPress site uses and lists the plugins that load files on one page. WordPress keeps themes in the wp-content/themes folder and plugins in wp-content/plugins, so every stylesheet, script or image that a theme or plugin loads carries that path and its folder name in the page source, for example /wp-content/themes/twentytwentyfour/style.css. The detector collects those folder names, then reads each theme's style.css header for its real name, version, author and parent theme.",
          "The detector first confirms that the site runs WordPress, using the same WordPress fingerprint as Passive Array's CMS Detector: a path under /wp-content/ or /wp-includes/ in the HTML, a generator meta tag that starts with WordPress, a Link response header that mentions wp-json or api.w.org, or a link tag with rel set to https://api.w.org/. It fetches the page once from Passive Array's server, which as of December 2026 is a Vercel Function in Vercel's iad1 region in Washington, D.C., with a desktop Chrome user agent. It follows up to 8 redirects, reads the first 1,500 KB of HTML and does not run JavaScript.",
          "The result shows a verdict, four figures (Theme, Theme version, Plugins found and WordPress version), a Themes table and a Plugins loading on this page table. The WordPress version comes from the generator meta tag and reads Hidden when the tag is missing or carries no version number. The plugins table can be downloaded as wordpress-plugins.csv.",
        ],
        how: [
          "Enter the page address, such as https://example.com/. Start with the home page.",
          "Press Detect theme and plugins.",
          "Read the verdict and the Theme figure. In the Themes table, a Role of Child theme of, followed by a folder name, means the site customises that parent theme.",
          "Check the Plugins loading on this page table. Look up opens the plugin's page in the WordPress.org plugin directory, which exists only for free plugins hosted there.",
          "Run the check again on an inner page, such as a blog post, product page or contact page, because different plugins load on different pages.",
        ],
        sections: [
          {
            h: "Which page signals does the WordPress Theme and Plugin Detector read?",
            p: ["The WordPress Theme and Plugin Detector reads four signals, all from the page you enter and the theme's own stylesheet:"],
            list: [
              "Theme paths. Every /wp-content/themes/ path in the HTML, on any host, including a CDN host. The folder name after themes/ is the theme's folder. Themes are sorted by how many file references they have, most first.",
              "Plugin paths. Every /wp-content/plugins/ path, counted per folder, with the first ver= value in a file address shown as the Version in asset URL. The Likely name is the folder name with hyphens and underscores turned into spaces.",
              "The style.css header. For the first two theme folders, the detector makes a second request for /wp-content/themes/ plus the folder name and style.css on the page's own domain, and reads the first 3,000 characters. From the header comment it takes Theme Name, Author, Version and Template. When the file cannot be read, the table shows the folder name in title case and leaves Version and Author empty.",
              "The generator meta tag. A content value such as WordPress 7.1.5 gives the WordPress version. Many sites remove the tag, so Hidden is a common result.",
            ],
          },
          {
            h: "How does the detector tell a child theme from its parent?",
            p: [
              "A child theme is a theme that inherits a parent theme's templates and styles and holds the site's own changes. The WordPress theme developer handbook says a child theme's style.css header must contain a Template line whose value is a 100 percent match of the parent theme's folder name in wp-content/themes. The WordPress Theme and Plugin Detector reads that line: a theme with a Template value gets the Role Child theme of followed by the parent folder, and the theme whose folder matches it gets the Role Parent theme.",
              "When a child theme is found, the verdict and the Theme figure name the child theme, because the child is the active theme. In a test run on December 23, 2026, a large WordPress blog came back as a child theme of Genesis 3.6.2, with both folders in the Themes table and eight plugins loading on its home page.",
              "Only the first two theme folders get their style.css read. When the stylesheet is blocked or missing, a child theme shows only as two theme folders with the Role Theme, and the Theme figure names the folder with the most file references.",
            ],
          },
          {
            h: "What happens with headless WordPress, caching plugins, CDNs and WordPress.com?",
            p: ["The WordPress Theme and Plugin Detector reports only what the page source shows, so these setups change the result:"],
            list: [
              "Headless WordPress. When a separate front end, such as a Next.js or Gatsby site, pulls content from WordPress, no WordPress theme renders the page. If images still load from /wp-content/uploads/, the site counts as WordPress and the verdict is Theme not visible. With no WordPress path, generator tag or REST API link at all, the verdict is WordPress not detected.",
              "Caching and optimisation plugins. Plugins that combine CSS and JavaScript into new files move the code out of the themes and plugins folders, so individual plugins drop out of the list and the theme can show as not visible. Paths rewritten by a security plugin have the same effect.",
              "CDN rewrites. A CDN address that keeps the path, such as cdn.example.com/wp-content/themes/name/, is still read, because the detector matches the path on any host. A CDN that renames paths hides them. The style.css file is always requested from the page's own domain, so a stylesheet served only from the CDN leaves the theme shown by its folder name.",
              "Custom folder layouts. A site that renames the wp-content folder hides its theme and plugins. WordPress installed in a subfolder, such as example.com/blog/, still shows its theme folder, but the style.css request misses the file, so the theme name, version and author stay empty.",
              "WordPress.com. Sites hosted on WordPress.com load themes from a shared folder, /wp-content/themes/pub/ followed by the theme's folder, so in test runs on December 23, 2026 the detector reported pub, or another WordPress.com folder name, as the theme. The real theme is the next folder in the path: open the page source and search for themes/pub/ to read it.",
              "Bot checks. A page answered with status 403, 429 or 503 is often a firewall page. When WordPress is not detected on such a page, the result says the site may have blocked the check.",
            ],
          },
        ],
        faq: [
          ["How do I find out what WordPress theme a site uses?", "Search the page source for /wp-content/themes/. The folder name after it is the theme, and that folder's style.css header states the theme name, author and version, plus a Template line when it is a child theme. The WordPress Theme and Plugin Detector runs both steps in one check."],
          ["Why are some plugins not detected?", "A plugin shows up only when it loads a file on the page you checked. Plugins that work in the admin area, on other pages or only on the server, such as many SEO, backup and security plugins, add nothing to the page source, and caching plugins can merge plugin files into one bundle with a neutral name."],
          ["Is the version in the asset URL the plugin version?", "Often, but not always. Plugins usually add their own version as the ver= value of the files they load, but some sites replace it with a build number or a hash, and the plugins table shows the value exactly as found."],
          ["Can the detector find premium or custom themes?", "Yes, when their files load from /wp-content/themes/. The folder name and the style.css header work the same way for free, premium and custom themes. Only the Look up link is limited: it points to the WordPress.org plugin directory, which lists free plugins only."],
          ["What does Theme not visible mean?", "Theme not visible means the site runs WordPress, but no /wp-content/themes/ path appears in the page source. Common causes are a headless front end, an optimisation or security plugin that rewrites asset paths, or a renamed content folder. Try an inner page, or confirm the platform with the CMS Detector."],
        ],
      },
    },
    {
      slug: "shopify-theme-detector", name: "Shopify Theme Detector", kind: "F", button: "Detect theme",
      lead: "Find the name of the Shopify theme a store uses, its version and whether it comes from the Shopify Theme Store.",
      fields: [{ id: "url", label: "Store URL", type: "url", placeholder: "https://examplestore.com/" }],
      test: [{ url: "https://www.allbirds.com/" }, { url: TEST_URL }],
      run: function (v, ctx) {
        return techPage(ctx, v.url).then(function (pg) {
          var html = pg.body || "", isShop = detectTech(pg).hits.some(function (x) { return x.name === "Shopify"; });
          if (!isShop) return [blocked(pg), { verdict: ["warn", "Shopify not detected", "No Shopify fingerprint was found on " + PA.host(pg.url) + ": no cdn.shopify.com assets, Shopify object or Shopify headers. The site may run on another platform, or be a headless store that hides them."] }, { note: HIDE_NOTE }];
          var theme = null, m = html.match(/Shopify\.theme\s*=\s*(\{[\s\S]*?\})\s*;/);
          if (m) { try { theme = JSON.parse(m[1]); } catch (e) { theme = null; } }
          var val = function (re) { var x = html.match(re); return x ? x[1] : ""; };
          var shop = val(/Shopify\.shop\s*=\s*["']([^"']+)["']/), currency = val(/Shopify\.currency\s*=\s*\{[^}]*"active"\s*:\s*"([A-Z]{3})"/), locale = val(/Shopify\.locale\s*=\s*["']([^"']+)["']/), country = val(/Shopify\.country\s*=\s*["']([^"']+)["']/);
          if (!theme) return [
            { verdict: ["warn", "Theme not exposed", PA.host(pg.url) + " runs on Shopify, but the page source has no Shopify.theme object. Headless stores built with Hydrogen or another front end do not use a Shopify theme at all."] },
            shop ? { title: "Store details", table: { head: ["Field", "Value"], rows: [["Shopify address", shop]] } } : null,
            { note: HIDE_NOTE },
          ];
          var storeId = theme.theme_store_id, schema = theme.schema_name ? String(theme.schema_name) : "", name = theme.name != null ? String(theme.name) : "";
          var rows = [["Theme name set by the store", name], ["Base theme (schema name)", schema], ["Theme version", theme.schema_version ? String(theme.schema_version) : ""], ["Theme Store ID", storeId != null ? String(storeId) : "None"], ["Theme ID in this store", theme.id != null ? String(theme.id) : ""], ["Role", theme.role ? String(theme.role) : ""], ["Shopify address", shop], ["Currency", currency], ["Language", locale], ["Country", country]].filter(function (r) { return r[1]; });
          return [
            { verdict: ["ok", "Theme: " + (schema || name || "unnamed"), storeId != null ? "The store uses the " + (schema || name) + " theme, which is listed in the Shopify Theme Store (ID " + storeId + ")." : "The store uses a theme called " + (schema || name || "unnamed") + ". It has no Theme Store ID, so it is custom built or was bought outside the Shopify Theme Store."] },
            { stats: [["Base theme", schema || "Not stated"], ["Version", theme.schema_version ? String(theme.schema_version) : "Not stated"], ["Source", storeId != null ? "Shopify Theme Store" : "Custom or third party"], ["Theme Store ID", storeId != null ? String(storeId) : "None"]] },
            { title: "Theme details", table: { head: ["Field", "Value"], rows: rows } },
            { title: "Reading the result", checks: [
              ["info", "The name set by the store is whatever the owner called their copy, for example a date or \"Live\". The schema name is the theme it was built from."],
              storeId != null ? ["info", "Search the Shopify Theme Store for \"" + (schema || name) + "\" to see the theme and its price."] : ["info", "With no Theme Store ID, the theme was made for this store, heavily customised, or sold on a marketplace outside Shopify."],
            ] },
            { note: HIDE_NOTE },
          ];
        });
      },
      guideUpdated: "December 2026 against Shopify's storefront documentation and test runs on two live Shopify stores on December 23, 2026",
      guide: {
        about: [
          "The Shopify Theme Detector is a free Passive Array tool, with no sign-up, that finds which Shopify theme a store uses. It fetches the store page you enter, confirms that the site runs on Shopify, and reads the Shopify.theme object that Shopify prints in the page source of stores built on a Shopify theme. That object holds the store's name for its copy of the theme, the base theme the copy was built from, the theme version and, for themes from the official Shopify Theme Store, a Theme Store ID.",
          "The Shopify Theme Detector reads only the HTML and response headers of one page, fetched once by Passive Array's server with a desktop Chrome user agent. To decide that a site runs on Shopify, it looks for any one of these signals: cdn.shopify.com, myshopify.com or a Shopify.theme assignment in the HTML, a powered-by header that mentions Shopify, or the x-shopid, x-shopify-stage or x-sorting-hat-shopid response headers. The theme details come only from the Shopify.theme object, which the tool reads as JSON.",
          "The result shows a verdict, four figures (Base theme, Version, Source and Theme Store ID) and a Theme details table. The table can also list the theme ID inside the store, the theme's role, the store's myshopify.com address and its active currency, language and country, read from the Shopify.shop, Shopify.currency, Shopify.locale and Shopify.country values in the source.",
        ],
        how: [
          "Enter the store's address, such as https://examplestore.com/. The home page works, and a product or collection page normally shows the same published theme.",
          "Press Detect theme.",
          "Read the Base theme figure. It shows the schema name, the theme the store's copy was built from, which does not change when the owner renames the copy.",
          "Read Source. Shopify Theme Store means the theme has a Theme Store ID; Custom or third party means it has none.",
          "To see the theme's listing and price, search the Shopify Theme Store for the base theme name, as the Reading the result panel suggests.",
        ],
        sections: [
          {
            h: "What do the Shopify Theme Detector's results mean?",
            p: ["The Shopify Theme Detector gives one of three verdicts, depending on what the page source contains, and can add a warning above it:"],
            list: [
              "Theme: name. The page has a readable Shopify.theme object. The name shown is the base theme (schema name), or the store's own name for its copy when no schema name is set.",
              "Theme not exposed. The site runs on Shopify, but the page has no Shopify.theme object, or the object could not be read as JSON. Headless stores, which use their own front end in place of a Shopify theme, get this result. The store's myshopify.com address is still shown when the source contains it.",
              "Shopify not detected. None of the Shopify signals was found. The site runs on another platform, or it is a headless store whose pages do not load anything from Shopify's domains.",
              "The site may have blocked the check. This warning appears above the result when the page answered 403, 429 or 503, which often means a bot check or firewall page was returned in place of the store.",
            ],
          },
          {
            h: "What do theme name, schema name and Theme Store ID mean?",
            p: ["The Shopify.theme object has several fields, and the Shopify Theme Detector shows each one it finds:"],
            list: [
              "Theme name set by the store: the label the owner gave this copy in the Shopify admin, such as a date or Copy of Live. Owners rename copies freely, so this name says little about the design.",
              "Base theme (schema name): the name of the theme the copy was built from, such as Dawn. This is the reliable field for naming the theme.",
              "Theme version: the version of the base theme, such as 15.0.0. A version far behind the theme's current release can mean the store has not updated its theme.",
              "Theme Store ID: the theme's number in the Shopify Theme Store, such as 887 for Dawn. No ID means the theme was not installed from the Shopify Theme Store: it was built for the store or bought from another marketplace.",
              "Theme ID in this store: the internal number of this copy inside the store. Every store has its own theme IDs, so this number does not identify the design.",
              "Role: main means the theme is the store's published theme.",
            ],
          },
          {
            h: "Example: what does the Shopify Theme Detector report for a live store?",
            p: ["On December 23, 2026, the Shopify Theme Detector gave these results for two stores:"],
            list: [
              "The Dawn demo store at theme-dawn-demo.myshopify.com: verdict Theme: Dawn, version 15.0.0, Source Shopify Theme Store, Theme Store ID 887, role main, currency CAD.",
              "Allbirds at www.allbirds.com, the tool's built-in test store: verdict Theme: allbirds-theme, version 1.231.12, Source Custom or third party, Theme Store ID None. The store's own name for its copy was [DNAM Theme July 2026], which shows why the base theme is the field to read.",
            ],
          },
          {
            h: "What happens on headless or custom Shopify stores?",
            p: [
              "A headless Shopify store uses Shopify for products, the cart and checkout, but builds its pages with its own front end, such as Shopify's Hydrogen framework or another framework, in place of a theme. Shopify's storefront documentation describes these as two separate options: a theme of Liquid templates that Shopify renders and hosts, or a custom front end built on Shopify's APIs.",
              "On a headless store, the Shopify Theme Detector has no theme to read. If the page still loads images or files from cdn.shopify.com, the tool recognises Shopify and reports Theme not exposed. If nothing on the page points to Shopify, it reports Shopify not detected.",
              "A custom theme is different from a headless store. A custom theme still runs on Shopify's theme system and prints a Shopify.theme object, so the tool reports its name and version, with Source Custom or third party and no Theme Store ID.",
            ],
          },
          {
            h: "What can the Shopify Theme Detector not tell you?",
            p: ["The Shopify Theme Detector reports the theme named in the page source, not everything that shapes a store's look. Its limits:"],
            list: [
              "Apps and changes are not listed. A store's look also depends on its theme settings, images, fonts, custom code and apps, so two stores on the same theme can look very different.",
              "Price is not shown. Search the Shopify Theme Store for the base theme to see whether it is free or paid.",
              "One page, one fetch. Password protected stores, bot checks and firewalls can return a different page from the one visitors see.",
              "Hidden markers. A store or proxy that removes the Shopify signals from its HTML and headers is reported as Shopify not detected.",
            ],
          },
        ],
        faq: [
          ["How do I find out which Shopify theme a store uses?", "Open the store's page source and search for Shopify.theme. The schema_name value is the base theme, schema_version is its version and theme_store_id shows whether it comes from the Shopify Theme Store. The Shopify Theme Detector reads those values for you and shows them as Base theme, Version and Theme Store ID."],
          ["Why does the theme name look like Copy of Live or a date?", "The theme name is the label the store owner gave their copy in the Shopify admin. Read the Base theme (schema name) for the theme the copy was built from."],
          ["Can I use the same theme on my store?", "A theme with a Theme Store ID is offered in the Shopify Theme Store, so you can find it there by its base theme name. A theme with no Theme Store ID is custom or sold elsewhere and may not be available to you. The same theme will still look different with your own settings, images and apps."],
          ["Why does the detector say Shopify not detected for a store I know runs on Shopify?", "The page the Shopify Theme Detector received had none of the Shopify signals it looks for. That happens with headless stores that build pages without Shopify's theme system, with bot checks that return a challenge page, and with proxies that strip Shopify's headers. Try a product page of the same store."],
          ["Does the Shopify Theme Detector show which apps a store uses?", "No. The Shopify Theme Detector reports the theme and a few store settings from the Shopify values in the page source. It does not list apps. The CMS Detector shows other technologies it can recognise on a page, such as JavaScript frameworks and CDNs."],
        ],
      },
    },
    {
      slug: "squarespace-template-detector", name: "Squarespace Template Detector", kind: "F", button: "Detect template",
      lead: "Check whether a site is built on Squarespace, which version it runs (7.0 or 7.1) and the template ID in its source code.",
      fields: [{ id: "url", label: "Website address", type: "url", placeholder: "https://example.com/" }],
      test: [{ url: "https://www.squarespace.com/templates" }, { url: TEST_URL }],
      run: function (v, ctx) {
        return techPage(ctx, v.url).then(function (pg) {
          var html = pg.body || "", isSq = detectTech(pg).hits.some(function (x) { return x.name === "Squarespace"; });
          if (!isSq) return [blocked(pg), { verdict: ["warn", "Squarespace not detected", "No Squarespace fingerprint was found on " + PA.host(pg.url) + ": no static1.squarespace.com assets, context object or Squarespace server header. The site may run on another platform."] }, { note: HIDE_NOTE }];
          var val = function (re) { var x = html.match(re); return x ? x[1] : ""; };
          var templateId = val(/"templateId"\s*:\s*"([0-9a-f]{6,40})"/i), version = val(/"templateVersion"\s*:\s*"([\d.]+)"/), siteId = val(/<!-- This is Squarespace\. -->\s*<!--\s*([a-z0-9-]+)\s*-->/i), internal = val(/"internalUrl"\s*:\s*"(https?:[^"]+)"/), title = val(/"siteTitle"\s*:\s*"((?:[^"\\]|\\.){0,120})"/), lang = val(/"language"\s*:\s*"([A-Za-z-]{2,10})"/), tz = val(/"timeZone"\s*:\s*"([A-Za-z_\/+-]{3,40})"/);
          var family = version === "7.1" ? "7.1" : /^7(\.0)?$/.test(version) ? "7.0" : "";
          try { title = JSON.parse('"' + title + '"'); } catch (e) { /* keep raw */ }
          var rows = [["Squarespace version", family || "Could not be determined"], ["Template ID", templateId], ["Site identifier", siteId], ["Built-in address", internal.replace(/\\\//g, "/")], ["Site title", title], ["Language", lang], ["Time zone", tz]].filter(function (r) { return r[1]; });
          return [
            { verdict: family === "7.1" ? ["ok", "Squarespace 7.1", "The site runs on Squarespace 7.1. Every 7.1 site shares one template family, so there is no separate template name to detect: sites differ by their style settings and sections."] : family === "7.0" ? ["ok", "Squarespace 7.0", "The site runs on Squarespace 7.0, where each site belongs to a template family such as Brine or Bedford. The source shows the template ID" + (templateId ? " (" + templateId + ")" : "") + " but not the family name."] : ["warn", "Squarespace, version unclear", "The site is built on Squarespace, but its page source does not state the version or template in a form this tool can read."] },
            { stats: [["Platform", "Squarespace"], ["Version", family || "Unknown"], ["Template ID", templateId ? short(templateId, 26) : "Not shown"]] },
            { title: "What the source shows", table: { head: ["Field", "Value"], rows: rows } },
            { title: "Reading the result", checks: [
              family === "7.0" ? ["info", "Sites that share a template ID were started from the same 7.0 template family. To name the family, compare the ID with a site whose template you know, or ask the site owner."] : family === "7.1" ? ["info", "The template ID on 7.1 sites is the shared 7.1 base, so it does not point to the starting design a site was created from."] : ["info", "The version is read from the templateVersion value in the Squarespace context object, which was not found on this page."],
              ["info", "Template names shown on Squarespace's template gallery are starting designs. Once a site is customised, its fonts, colours and layout no longer need to match that starting point."],
            ] },
            { note: HIDE_NOTE },
          ];
        });
      },
      guideUpdated: "December 2026 against Squarespace's 7.0 to 7.1 update tool article (updated October 28, 2026) and 14 Squarespace template demo sites checked on December 23, 2026",
      guide: {
        about: [
          "The Squarespace Template Detector is a free Passive Array tool, with no sign-up, that checks whether a website is built on Squarespace, which Squarespace version it runs (7.0 or 7.1) and which template ID its page source states. It fetches the page you enter once, with a desktop Chrome user agent, and reads the HTML and response headers that Passive Array's server receives.",
          "To confirm Squarespace, the Squarespace Template Detector looks for any one of these signals: files served from static1.squarespace.com, the Static.SQUARESPACE_CONTEXT object, the HTML comment This is Squarespace, or a server header that starts with Squarespace. It then reads values from the Squarespace context object in the source: templateVersion (7.1, or 7 for version 7.0), templateId, the site identifier in the comment after This is Squarespace, the built-in squarespace.com address (internalUrl), the site title, the language and the time zone.",
          "The result shows a verdict, three figures (Platform, Version and Template ID) and a What the source shows table with every value found, followed by a Reading the result panel that explains what the template ID can and cannot tell you.",
        ],
        how: [
          "Enter the website's address, such as https://example.com/. Any public page of the site works.",
          "Press Detect template.",
          "Read the Version figure. On 7.1 there is no separate template to find; on 7.0 the Template ID identifies the template family.",
          "On a 7.0 site, compare the Template ID with a site whose template you know, or with the demo site IDs listed below.",
          "Read the Built-in address row for the site's own squarespace.com address, taken from internalUrl.",
        ],
        sections: [
          {
            h: "What do the Squarespace Template Detector's results mean?",
            p: ["The Squarespace Template Detector gives one of four verdicts:"],
            list: [
              "Squarespace 7.1: templateVersion is 7.1. Every 7.1 site shares one template base, so the Template ID is the same on every 7.1 site and does not show which starting design a site came from.",
              "Squarespace 7.0: templateVersion is 7. The Template ID identifies the site's 7.0 template family, but the source does not name the family.",
              "Squarespace, version unclear: the site runs on Squarespace, but the page has no templateVersion value the tool can read. Squarespace's own marketing site, squarespace.com, gets this result.",
              "Squarespace not detected: none of the Squarespace signals was found. A warning above the result appears when the page answered 403, 429 or 503, which often means a bot check or firewall page was returned in place of the site.",
            ],
          },
          {
            h: "Which Squarespace templates share a template ID?",
            p: ["On December 23, 2026, Passive Array checked 14 of Squarespace's template demo sites (the addresses that end in -demo.squarespace.com) with the same signals the Squarespace Template Detector reads, and found these template IDs:"],
            list: [
              "Version 7.1: Nolan, Hester, Bailard and Altaloma all show 5c5a519771c10ba3470d8101. Every 7.1 demo checked has this same ID.",
              "Version 7.0: Brine, Hatch, Mojave and Aria all show 55f0aac0e4b0f0a5b7e0b22e.",
              "Version 7.0: Bedford, Hayden, Anya and Bryant all show 52a74dafe4b073a80cd253c5.",
              "Version 7.0: Tremont shows 56d9c12107eaa07660adbcad and Wexley shows 4fbff70b84aeca67fb3a3c56.",
              "A 7.0 site whose ID matches one of these started from the same template base as those demos. Several 7.0 templates share one ID, so the ID names the family, not the exact template.",
            ],
          },
          {
            h: "What is the difference between Squarespace 7.0 and 7.1?",
            p: [
              "Squarespace 7.0 groups its templates into families, and some features exist only in certain families. Squarespace's help article on the 7.0 to 7.1 update tool, updated October 28, 2026, gives examples: info pages exist only on 7.0 sites using the Aviator family, and project pages only on the York family.",
              "Squarespace 7.1 has no template families. The same article says that all version 7.1 sites share the same features and options, and that there is no template switching in version 7.1. Two 7.1 sites that look different chose different fonts, colours and sections, not different templates.",
              "A 7.0 site can move to 7.1 with Squarespace's update tool, as of October 2026, when its template is supported, it has 150 pages or fewer and no store page has more than 200 products. The update is permanent once it is published.",
            ],
          },
          {
            h: "What can the Squarespace Template Detector not tell you?",
            p: [
              "The Squarespace Template Detector reads the version and template ID from the page source, so custom code, fonts and colours do not change the result: a heavily styled 7.1 site still reports 7.1 and the shared 7.1 template ID. Template names in Squarespace's gallery are starting designs, and once a site is customised its look no longer needs to match that starting point.",
              "Its limits:",
            ],
            list: [
              "No family name on 7.0. The source states the template ID only. An ID that matches none of the sites you can compare it with cannot be named by the tool; ask the site owner.",
              "No starting design on 7.1. All 7.1 sites share one ID, so the design a 7.1 site started from cannot be read from its source.",
              "One page, one fetch. Password protected and parked sites can return a page without the context object, which gives Squarespace, version unclear.",
              "Proxies and bot checks. A site served through a proxy that rewrites its HTML and headers, or a bot check that returns a challenge page, may show none of the signals and be reported as Squarespace not detected.",
            ],
          },
        ],
        faq: [
          ["How can I tell which Squarespace template a site uses?", "Find the version first. On 7.1 there is one shared template, so no template name exists beyond the site's own styles and sections. On 7.0 the page source shows a template ID, which names the template family when you can match it to a known site, such as 55f0aac0e4b0f0a5b7e0b22e, the ID of the Brine demo."],
          ["How do I check if a website uses Squarespace?", "Look in the page source for static1.squarespace.com, Static.SQUARESPACE_CONTEXT or the comment This is Squarespace, or check for a server header that starts with Squarespace. The Squarespace Template Detector checks all four and reports Squarespace not detected when none is present."],
          ["Can I switch templates on Squarespace 7.1?", "No. Squarespace's help center says there is no template switching in version 7.1, because all 7.1 sites share the same features and options. To change the look of a 7.1 site, change its fonts, colours and sections."],
          ["Why does the tool say the version is unclear?", "The page Passive Array's server received had no templateVersion value in the Squarespace context object. That happens on Squarespace's own marketing pages, and can happen on password protected or parked sites and on pages served through a proxy."],
          ["Can a Squarespace 7.0 site be upgraded to 7.1?", "Yes, with Squarespace's update tool, as of October 2026, when the template is supported, the site has 150 pages or fewer and no store page has more than 200 products. The update is permanent once it is published, so the site cannot go back to 7.0."],
        ],
      },
    },
    {
      slug: "cdn-detector", name: "CDN Detector", kind: "F", button: "Detect CDN",
      lead: "Find out which content delivery network serves a website, from its response headers, and which CDNs host its scripts, styles and images.",
      fields: [{ id: "url", label: "Website address", type: "url", placeholder: "https://example.com/" }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        return techPage(ctx, v.url).then(function (pg) {
          var cdn = detectCdn(pg), h = pg.headers, host = PA.host(pg.url);
          var cacheRows = ["cf-cache-status", "x-cache", "x-vercel-cache", "x-cache-status", "x-proxy-cache", "x-kinsta-cache", "x-sucuri-cache", "cdn-cache", "x-served-by", "x-cache-hits", "age", "cache-control", "via", "server"].filter(function (k) { return h[k]; }).map(function (k) { return [k, short(h[k], 140)]; });
          var assets = pg.doc ? P.scripts(pg.doc, pg.url).map(function (s) { return s.src; }).concat(P.styles(pg.doc, pg.url).map(function (s) { return s.href; }), P.images(pg.doc, pg.url).map(function (i) { return i.src; })) : [];
          var hosts = PA.count(assets.map(function (u) { try { return new URL(u).hostname.toLowerCase(); } catch (e) { return ""; } }).filter(function (x) { return x && x.replace(/^www\./, "") !== host; }));
          var known = function (hn) { for (var i = 0; i < ASSET_CDNS.length; i++) if (ASSET_CDNS[i][0].test(hn)) return ASSET_CDNS[i][1]; return PA.rootDomain(hn) === PA.rootDomain(host) ? "Own subdomain" : ""; };
          var status = String(h["cf-cache-status"] || h["x-vercel-cache"] || h["x-cache"] || "").toUpperCase(), hit = /HIT/.test(status), miss = /MISS|BYPASS|DYNAMIC|EXPIRED/.test(status);
          return [
            blocked(pg),
            { verdict: cdn.length ? ["ok", cdn.map(function (c) { return c.name; }).join(" + "), host + " is served through " + cdn.map(function (c) { return c.name; }).join(" and ") + "."] : ["warn", "No CDN detected", "The response headers of " + host + " carry no known CDN signature. The page may come straight from its origin server, or from a CDN that removes its headers."] },
            { stats: [["CDN", cdn.length ? cdn[0].name : "Not detected"], ["HTML cache status", status ? short(status, 24) : "Not stated"], ["External asset hosts", hosts.length], ["Response time", fmt(pg.ms) + " ms", "from our server"]] },
            cdn.length ? { title: "Evidence", table: { head: ["Network", "Found in"], rows: cdn.map(function (c) { return [c.name, c.evidence.join("; ")]; }) } } : null,
            { title: "Cache and server headers", empty: "No cache related headers were sent.", table: { head: ["Header", "Value"], rows: cacheRows } },
            status ? { title: "Checks", checks: [hit ? ["pass", "The HTML was served from the CDN's cache (" + short(status, 30) + ")."] : miss ? ["info", "The HTML was not served from cache this time (" + short(status, 30) + "). For pages that are the same for every visitor, caching the HTML at the edge makes them faster."] : ["info", "Cache status: " + short(status, 30) + "."]] } : null,
            { title: "Where scripts, styles and images load from", csv: "asset-hosts.csv", empty: "All assets found in the HTML load from the site's own host.", table: { head: ["Host", "Files", "Known as"], rows: hosts.slice(0, 40).map(function (x) { return [x[0], x[1], known(x[0])]; }) } },
            { note: HIDE_NOTE },
          ];
        });
      },
      guideUpdated: "December 2026 against Cloudflare's cache response documentation, Vercel's response header documentation, RFC 9111 (HTTP caching) and Google Search Central's post on CDNs and crawling",
      guide: {
        about: [
          "A CDN detector tells you which content delivery network delivers a website. A content delivery network (CDN) keeps copies of a site on servers in many locations and answers each visitor from a nearby one. The Passive Array CDN Detector, free and with no sign-up, requests the page from our server with a Chrome browser user agent, reads the HTTP response headers that come back, matches them against the signatures of 22 networks and hosting platforms, and names each one it finds together with the header that gave it away.",
          "Most networks stamp their responses with headers of their own: cf-ray or cf-cache-status for Cloudflare, x-amz-cf-id or x-amz-cf-pop for Amazon CloudFront, x-fastly-request-id or an x-served-by value naming a cache node for Fastly, x-vercel-id for Vercel, x-nf-request-id for Netlify, and server names such as AkamaiGHost, BunnyCDN and keycdn-engine for Akamai, Bunny CDN and KeyCDN. Squarespace and Wix deliver sites through their own networks, and the CDN Detector names those as well.",
          "The CDN Detector also reads the page's HTML for the addresses of scripts, stylesheets and images, counts the files that load from other hosts, such as cdn.jsdelivr.net, fonts.googleapis.com or cdn.shopify.com, and recognises 20 public and platform CDNs by name. Redirects are followed first, up to 8 of them, so the result describes the final address. Each fetched page is kept for up to a minute, so an instant repeat returns the same result.",
        ],
        how: [
          "Enter the page in Website address, for example https://example.com/. A bare domain such as example.com also works; https:// is added for you.",
          "Press Detect CDN.",
          "Read the verdict: the name of the network, two names joined with a plus sign when the site sits behind more than one, or No CDN detected.",
          "Open the Evidence table to see which header matched each network, then the Cache and server headers table to see whether the HTML itself came from the CDN's cache.",
          "Scroll to Where scripts, styles and images load from to see the third-party hosts, and download the list as asset-hosts.csv.",
        ],
        sections: [
          {
            h: "What do the CDN Detector results mean?",
            p: [
              "The CDN Detector result starts with a verdict that names the network serving the page, then four figures and up to four tables. What each part shows:",
            ],
            list: [
              "Verdict: the network or networks found, or No CDN detected when no known header is present. When the page answers with status 403, 429 or 503, a warning comes first, because a bot check or firewall page was probably returned in place of the real site and the result describes that page.",
              "CDN: the first network matched, in the order of the tool's signature list, which starts with Cloudflare, Fastly and Amazon CloudFront.",
              "HTML cache status: the value of the cf-cache-status, x-vercel-cache or x-cache header, or Not stated when none of the three was sent.",
              "External asset hosts: the number of other host names that scripts, stylesheets and images in the HTML load from.",
              "Response time: how long our server waited for the final response, including any redirects. It is measured from our server, not from your visitors' locations.",
              "Evidence: each network found and the headers that matched it.",
              "Cache and server headers: the cache related headers that were sent, out of cf-cache-status, x-cache, x-vercel-cache, x-cache-status, x-proxy-cache, x-kinsta-cache, x-sucuri-cache, cdn-cache, x-served-by, x-cache-hits, age, cache-control, via and server.",
              "Where scripts, styles and images load from: up to 40 hosts with their file counts. Known CDNs are named, and hosts on the site's own root domain are marked Own subdomain.",
            ],
          },
          {
            h: "What do cache status values such as HIT, MISS and DYNAMIC mean?",
            p: [
              "A cache status of HIT means the CDN answered from its stored copy without contacting the origin server, and MISS means it had to fetch the page from the origin first. The CDN Detector shows a pass when the HTML cache status contains HIT, and an information note when it contains MISS, BYPASS, DYNAMIC or EXPIRED, because pages that are the same for every visitor load faster when the HTML is cached at the edge. Other values are shown as they are.",
              "Cloudflare's documentation (as of December 2026) defines the main values. DYNAMIC means the request was not eligible for caching and went to the origin without a cache lookup. BYPASS means the origin's response was marked as not cacheable. EXPIRED means a cached copy was found but had expired. STALE and UPDATING mean an expired copy was served while Cloudflare could not reach the origin or was refreshing it in the background. Cloudflare does not cache HTML by default, so DYNAMIC is a normal result for HTML on Cloudflare unless a Cache Rule says otherwise.",
              "Vercel's x-vercel-cache header uses HIT, MISS, STALE, PRERENDER (served from static storage), REVALIDATED and BYPASS. The age header, defined in RFC 9111, gives a cache's estimate of the seconds since the response was generated or last validated by the origin server.",
              "Example: on 23 December 2026 the CDN Detector reported passivearray.com as served through Vercel, from the x-vercel-id and server: Vercel headers. The HTML cache status was HIT, the age header was 194931 seconds, about two and a quarter days, and the response time from our server was 196 ms. The cache-control value public, max-age=0, must-revalidate is what Vercel's documentation says Vercel sends to browsers when the CDN has been told to cache a page, so browsers check back every time while the CDN keeps its copy.",
            ],
          },
          {
            h: "Why does the CDN Detector show two networks, or a host that is not a CDN?",
            p: [
              "The CDN Detector shows two networks when a site's traffic passes through two layers that both leave headers, for example a WordPress host behind Cloudflare, or a platform such as Shopify behind its own CDN. The verdict then joins the names with a plus sign, and the Evidence table lists the headers for each.",
              "Not every name on the signature list is a CDN in the narrow sense. Kinsta, WP Engine, Pantheon, GitHub Pages and Fly.io are hosting platforms whose response headers are distinctive enough to identify, and Squarespace's own network and Wix's own network are the delivery systems of those website builders. Each of them still tells you where the page is served from.",
            ],
          },
          {
            h: "Why does the CDN Detector say No CDN detected?",
            p: [
              "The CDN Detector says No CDN detected when none of the 22 signatures appears in the response headers. To confirm the result another way, the Website IP and Hosting Lookup shows which network owns the IP address the domain points to, and the DNS Record Lookup shows whether the domain is a CNAME alias of a CDN host name.",
              "There are three usual reasons for No CDN detected:",
            ],
            list: [
              "The page is served straight from its origin server, with no CDN in front.",
              "The site uses a CDN that removes or renames its identifying headers, or a smaller network that is not on the list.",
              "The DNS record is not routed through the CDN. On Cloudflare, for example, a DNS only record sends visitors straight to the origin, so no cf-ray header is added.",
            ],
          },
          {
            h: "Does a CDN help SEO?",
            p: [
              "A CDN helps SEO indirectly, through speed and crawling, not as a ranking factor of its own. Pages served from a nearby edge server usually respond faster, which helps Core Web Vitals. Google's Search Central post on CDNs and crawling (24 December 2024) says Google's crawling infrastructure is designed to allow higher crawl rates on sites backed by a CDN.",
              "The same post warns about overprotective CDNs. Bot protection or firewall rules can block Googlebot, and Google asks for a 503 or 429 status code for temporary blocks and bot checks. A challenge page served with status 200 is particularly bad, because the pages may be dropped from search or treated as duplicates. If the CDN Detector shows the warning for status 403, 429 or 503, check that the same rules do not block search engine crawlers.",
            ],
          },
          {
            h: "What can the CDN Detector not tell you?",
            p: [
              "The CDN Detector identifies a network from one response to one request, so its view has limits:",
            ],
            list: [
              "One location: the page is fetched from our server only. CDNs can answer differently by region, and a cache status of MISS in one location says nothing about another.",
              "Headers only: the network is identified from response headers, not from DNS records, IP ownership or the TLS certificate issuer.",
              "Shared signatures: a via: varnish header alone is counted as Fastly, but a site can run its own Varnish cache, so check the other Fastly headers in the Evidence table before relying on it.",
              "22 signatures: networks outside the list, and networks that hide their headers, are reported as No CDN detected.",
              "Assets in the HTML only: scripts, stylesheets and images added later by JavaScript, and fonts or images referenced from CSS files, are not counted.",
              "HTML pages only: an address that returns an image, a PDF or another file type stops with an error, because there is no HTML to read.",
            ],
          },
        ],
        faq: [
          ["How can I check which CDN a site uses without a tool?", "Open the browser's developer tools, select the Network tab, reload the page and click the first request, the HTML document. Its response headers show the same signatures the CDN Detector looks for, such as cf-ray, x-amz-cf-id, x-served-by or x-vercel-id. On the command line, curl -I followed by the address prints the same headers."],
          ["Why does a site on Cloudflare show No CDN detected?", "A site on Cloudflare shows No CDN detected when its DNS record is set to DNS only rather than proxied. Visitors then connect straight to the origin server, Cloudflare adds no cf-ray header, and the page gets none of Cloudflare's caching."],
          ["What does a high age value mean?", "The age header gives a cache's estimate of the seconds since the response was generated or last validated by the origin server (RFC 9111). A high age together with a HIT status shows that the CDN has served the same copy of the HTML for that long without fetching a new one from the origin."],
          ["Do third-party asset hosts slow a page down?", "Each extra host can cost a new connection before its files start to download, so a page that loads from many hosts can start rendering later. Google's post on CDNs and crawling makes the same trade-off for static file hosts. Use the list under Where scripts, styles and images load from to spot hosts you no longer need."],
        ],
      },
    },
    {
      slug: "punycode-converter", name: "Punycode Converter", kind: "C",
      lead: "Convert international domain names to Punycode (xn--) and back, one per line, and spot labels that mix alphabets.",
      fields: [{ id: "text", label: "Domains", hint: "one per line, either form", type: "textarea", rows: 5, value: "münchen.de\nxn--bcher-kva.example\n例え.jp\nраураl.com", placeholder: "bücher.example or xn--bcher-kva.example" }],
      run: function (v) {
        var lines = PA.lines(v.text).slice(0, 200);
        if (!lines.length) return { note: "Type or paste a domain to convert it." };
        var scripts = function (label) { var s = []; if (/[a-z]/i.test(label)) s.push("Latin"); if (/\p{Script=Cyrillic}/u.test(label)) s.push("Cyrillic"); if (/\p{Script=Greek}/u.test(label)) s.push("Greek"); return s; };
        var warn = [], rows = lines.map(function (line) {
          var m = line.match(/^([a-z][a-z0-9+.\-]*:\/\/)?([^\/?#\s]*)(.*)$/i), pre = m[1] || "", hostPart = m[2].replace(/\.$/, ""), rest = m[3] || "";
          var at = hostPart.lastIndexOf("@"), user = at > -1 ? hostPart.slice(0, at + 1) : ""; hostPart = at > -1 ? hostPart.slice(at + 1) : hostPart;
          try {
            if (!hostPart) throw new Error("No domain found on this line.");
            var uni = toUnicode(hostPart).normalize("NFC"), ascii = toAscii(uni.toLowerCase());
            ascii.split(".").forEach(function (l) { if (l.length > 63) throw new Error("A label is longer than 63 characters once encoded."); });
            uni.split(".").forEach(function (l) { var s = scripts(l); if (s.length > 1) warn.push([line, l, s.join(" and ")]); });
            var kind = /(^|\.)xn--/i.test(hostPart) ? "Punycode to Unicode" : isAscii(hostPart) ? "Plain ASCII, no change" : "Unicode to Punycode";
            return [line, pre + user + uni + rest, pre + user + ascii + rest, kind];
          } catch (e) { return [line, "", "", "Error: " + e.message]; }
        });
        var good = rows.filter(function (r) { return !/^Error/.test(r[3]); });
        return [
          { stats: [["Domains", rows.length], ["Converted", good.filter(function (r) { return !/no change/.test(r[3]); }).length], ["Errors", rows.length - good.length], ["Mixed alphabet labels", warn.length]] },
          { title: "Conversions", csv: "punycode.csv", table: { head: ["Input", "Unicode", "Punycode (ASCII)", "Direction"], rows: rows } },
          good.length ? { title: "Punycode", code: good.map(function (r) { return r[2]; }).join("\n") } : null,
          good.length ? { title: "Unicode", code: good.map(function (r) { return r[1]; }).join("\n") } : null,
          warn.length ? { title: "Lookalike warning", checks: warn.map(function (w) { return ["warn", "\"" + w[1] + "\" in " + short(w[0], 60) + " mixes " + w[2] + " letters. Mixed alphabets inside one label are a common sign of a lookalike domain made to imitate another."]; }) } : null,
          { note: "Letters are lower-cased and normalised before encoding. The full IDNA rules, which also reject certain symbols, are applied by registries and browsers and are not checked here." },
        ];
      },
      guideUpdated: "December 2026 against RFC 3492 (Punycode), RFC 5890 (IDNA2008 definitions), RFC 1035 (the 63 character label limit) and Chromium's IDN display policy",
      guide: {
        about: [
          "The Punycode Converter is a free Passive Array tool, with no sign-up, that converts international domain names to their Punycode form, which starts with xn--, and decodes Punycode back to readable Unicode. It handles up to 200 domains at once, one per line, in either direction, and runs entirely in your browser, so nothing you type is sent anywhere.",
          "Punycode exists because the domain name system only carries ASCII letters, digits and hyphens. A domain with other characters, such as münchen.de, is an internationalized domain name (IDN), and DNS stores each non-ASCII label in an ASCII form: the prefix xn-- followed by the label encoded with the Punycode algorithm from RFC 3492 (March 2003). IDNA2008 (RFC 5890) calls the encoded label an A-label. So münchen.de is stored as xn--mnchen-3ya.de, and browsers show the readable form in the address bar when their safety rules allow it.",
          "The Punycode Converter works label by label, so in bücher.example only the first label changes. Before encoding, it lower-cases the text and applies Unicode NFC normalization, so the same name typed in two ways gives one result. It also flags labels that mix Latin letters with Cyrillic or Greek letters, a common sign of a lookalike domain.",
        ],
        how: [
          "Type or paste the domains into the Domains box, one per line. Each line can be Unicode, such as bücher.example, or Punycode, such as xn--bcher-kva.example. The box opens with four examples.",
          "Full addresses and email addresses work too: in https://münchen.de/karte or name@münchen.de only the host name is converted, and the rest of the line is kept as it is.",
          "Read the Conversions table, which updates as you type, with no button to press. Each row shows the input, the Unicode form, the Punycode form and the direction.",
          "Copy all results at once from the Punycode box or the Unicode box under the table, or download the table as punycode.csv.",
          "If a Lookalike warning appears, check that name closely before you trust a link or register a domain.",
        ],
        sections: [
          {
            h: "What do the Punycode Converter results mean?",
            p: [
              "The Punycode Converter shows four figures: Domains (lines read), Converted (lines that changed in either direction), Errors and Mixed alphabet labels. Each row of the Conversions table gets one of four directions:",
            ],
            list: [
              "Unicode to Punycode: the line had non-ASCII characters and was encoded, for example münchen.de to xn--mnchen-3ya.de.",
              "Punycode to Unicode: the line had a label starting with xn-- and was decoded, for example xn--bcher-kva.example to bücher.example.",
              "Plain ASCII, no change: the line was already plain ASCII with no xn-- label, such as example.com.",
              "Error: the line could not be converted, with the reason, for example a label longer than 63 characters once encoded, which is the DNS limit set in RFC 1035, or an xn-- label that is not valid Punycode.",
            ],
          },
          {
            h: "How does the Punycode Converter spot lookalike domains?",
            p: [
              "The Punycode Converter warns when one label mixes Latin letters with Cyrillic or Greek letters, because many Cyrillic and Greek letters look identical to Latin ones. Domains built this way to imitate a well known name are known as IDN homograph attacks. One of the converter's built-in examples, раураl.com, looks like paypal.com but is written with Cyrillic letters and a Latin l, and it encodes to xn--l-7sba6dbr.com.",
              "Browsers apply similar rules. Chromium's IDN display policy, used by Google Chrome, shows a label as Punycode instead of Unicode when it mixes Latin, Cyrillic and Greek with each other, and also when every letter is a Cyrillic lookalike of Latin letters under a top-level domain such as .com, among other checks. Seeing xn-- in an address bar where you expected a readable name is a reason to decode it here and look closer.",
            ],
          },
          {
            h: "When do you need the Punycode form of a domain?",
            p: [
              "Use the Punycode form wherever software expects plain ASCII host names: DNS zone files and records, web server and mail server configuration, SSL certificate requests, redirect rules, and forms or tools that reject Unicode. SSL certificates, for example, list international names in their xn-- form.",
              "Use the Unicode form for people, on business cards, in marketing and in visible link text. For SEO, keep one form of each URL in canonical tags, sitemaps and internal links, so the same page is not listed under two spellings.",
            ],
          },
          {
            h: "What does the Punycode Converter not check?",
            p: ["The Punycode Converter applies the Punycode algorithm and a few basic rules. It does not apply the full IDNA rules that registries and browsers use, so a result can still be refused elsewhere:"],
            list: [
              "IDNA rules: symbols and other characters that IDNA2008 or Unicode's UTS 46 processing disallow are encoded anyway, and a registry or browser may reject the result.",
              "Registry rules: each registry decides which characters it accepts under its extension, so a valid encoding does not mean the name can be registered.",
              "Lookalike check: only labels that mix Latin with Cyrillic or Greek are flagged, and only unaccented Latin letters count as Latin. A label made entirely of lookalike Cyrillic letters, or one that mixes other alphabets, gets no warning.",
              "200 lines: lines after the first 200 are ignored.",
            ],
          },
        ],
        faq: [
          ["What is Punycode?", "Punycode is an encoding, defined in RFC 3492, that writes Unicode text using only the ASCII letters, digits and hyphens allowed in domain names. In a domain, each encoded label starts with xn--, so software knows to decode it for display: bücher becomes xn--bcher-kva."],
          ["What does xn-- mean in a domain name?", "The xn-- prefix marks a domain label as Punycode encoded. A name such as xn--mnchen-3ya.de is the stored form of münchen.de. Paste it into the Punycode Converter to see the readable form."],
          ["Do international domain names work for SEO?", "Yes. Search engines index and rank international domain names like any other domain and can show the readable form in results. Use one form of each URL consistently in links, canonical tags and sitemaps."],
          ["What is a homograph attack?", "An IDN homograph attack uses a domain that looks like another by swapping in lookalike letters from a different alphabet, for example a Cyrillic а for a Latin a. Decoding the Punycode and checking for mixed alphabets, as the Punycode Converter does, exposes many of them."],
          ["Can I convert an email address or a full URL?", "Yes. The Punycode Converter converts only the host name and keeps the scheme, the path and the part before the @ as they are. Characters before the @ are never converted, because Punycode applies only to domain names."],
        ],
      },
    },
  ]);
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
