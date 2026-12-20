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
      lead: "See the public registration record of a domain: registrar, creation and expiry dates, status codes, nameservers and DNSSEC.",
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
          "A WHOIS lookup answers three questions about a domain: which registrar manages it, when the current registration began and when it runs out. Type a domain and this tool fetches its public registration record, then shows the registrar with its IANA ID, the registered, expiry and last changed dates, the nameservers, whether DNSSEC is signed, the registrar's abuse contact when the record carries one, and every status code with a plain English meaning.",
          "Under the hood it uses RDAP, the Registration Data Access Protocol, which ICANN describes as the replacement for the WHOIS protocol. Old WHOIS sent free text with no fixed layout (RFC 3912), so every registry's output looked different. RDAP returns structured JSON over HTTPS (RFC 9083). ICANN states that since 28 January 2025 registries and registrars for generic extensions, apart from a few named exceptions, are no longer required to run the old WHOIS service.",
          "The query goes through RDAP.org, which redirects it to the RDAP server registered with IANA for that extension, normally the registry's own. Only the registrable domain has a record, so blog.example.com is looked up as example.com and a note says so. The tool finds that domain by keeping the last two labels, or three for endings such as co.uk and com.au, so a rare suffix outside those patterns can be cut in the wrong place.",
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
            h: "Reading the registration record",
            p: [
              "Registered on is the creation date of the current registration, not of the name's first ever use. If a domain lapsed and someone registered it again, the clock restarted, so this date can be far younger than the site that once lived there. Expires on is the end of the period paid for so far, and an automatic renewal moves it forward, sometimes only shortly before or after the old date. Last changed records the latest edit to the registry entry, such as a renewal or a nameserver update.",
              "Registrant and Registrant country appear only when the registry publishes them, which for most domains it does not. The tool reads the registry's record and does not follow the link onward to the registrar's own RDAP service, where some registrars publish extra fields. Registrar abuse contact is the address for reporting spam, phishing or malware hosted on the domain.",
              "Nameservers should match the company that hosts your DNS. A mismatch after a move means the change was never made at the registrar or has not been accepted yet. DNSSEC reads Signed when the registry record says the delegation is signed. If you plan to switch DNS hosts while it is signed, turn DNSSEC off at the registrar or move the keys first, or the domain can stop resolving for anyone whose resolver validates signatures.",
            ],
          },
          {
            h: "What the status codes mean and when to act",
            p: ["Status values come from EPP, the protocol registrars use to talk to registries (RFC 5731, with the grace period codes added by RFC 3915). RDAP spells them as separate words (RFC 8056), so clientTransferProhibited appears as client transfer prohibited. Codes that start with client are set by the registrar, and codes that start with server are set by the registry. The ones that matter most:"],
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
            h: "WHOIS lookup or domain history check?",
            p: [
              "A registration record describes the current registration only. It cannot tell you how long a website has existed, whether the name was dropped and picked up by someone else, or what it used to host. For that, run the Domain History Checker, which compares the Wayback Machine's first capture of the domain with the registration date from this same RDAP record and flags years with no archived copies.",
              "To watch renewal dates for a portfolio, the Domain Expiry Checker takes up to 20 domains and sorts them by days left. To see what the nameservers actually answer, as opposed to which nameservers the registry lists, use the DNS Record Lookup.",
            ],
          },
        ],
        faq: [
          ["Can I find out who owns a domain?", "Usually not from the public record. ICANN's Registration Data Policy, in force since 21 August 2025, requires registrars and registries to redact personal data such as the registrant's name, street address and phone number where the law requires it, and allows them to redact it for other reasons as well. Where the email is redacted, the registrar must publish an email address or a web form for reaching the registrant, so start on the registrar's website."],
          ["Why does it say No record for a domain that works?", "RDAP.org only knows the RDAP services registered with IANA, and some country extensions have none, so the lookup comes back empty even though the domain exists. Check that country's registry website directly. An unregistered name gives the same result."],
          ["What is the difference between WHOIS and RDAP?", "Both publish registration data. WHOIS is an older text protocol whose output format was never standardised. RDAP returns structured JSON over HTTPS with defined field names, and ICANN calls it the replacement for WHOIS."],
          ["Why is the expiry date in the past when the site still works?", "The registry may be holding the domain in a grace period after the date, or an automatic renewal has not been recorded yet. If it is your domain, check with the registrar the same day. A result can also be up to an hour old, because lookups are cached for that long."],
          ["Why do these nameservers differ from the NS records in a DNS lookup?", "This list is the delegation held at the registry, which tells resolvers where to go. The NS records in DNS are published by those nameservers themselves. The two should agree. When they do not, update whichever is out of date, which after a change of DNS host is usually the registrar side."],
        ],
      },
    },
    {
      slug: "domain-expiry-checker", name: "Domain Expiry Checker", kind: "A", button: "Check expiry dates",
      lead: "Check when up to 20 domains expire, sorted by the days left, so none of them lapses by accident.",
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
            if (!d.found) return d.noService ? { dm: list[i], left: null, state: "No RDAP service", badge: "warn", note: "This extension's registry publishes no RDAP record, so the expiry date cannot be read here. Check with the registrar." } : { dm: list[i], left: null, state: "Not registered", badge: "warn", note: "The registry has no record of this name, so it is probably available to register." };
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
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against ICANN's RDAP page, ICANN's Expired Registration Recovery Policy, RFC 9083 and live RDAP lookups",
      guideSources: [
        { name: "ICANN: Registration Data Access Protocol (RDAP)", url: "https://www.icann.org/rdap" },
        { name: "ICANN: Expired Registration Recovery Policy", url: "https://www.icann.org/resources/pages/errp-2013-02-28-en" },
        { name: "RFC 9083: JSON Responses for the Registration Data Access Protocol", url: "https://www.rfc-editor.org/rfc/rfc9083.html" },
      ],
      guide: {
        about: [
          "A domain that expires takes the website and the email with it, and a lapsed name can be bought by someone else. This tool looks up the registry record for up to 20 domains at once and sorts them by days left, with anything under 30 days marked in red and anything under 90 in amber.",
          "It reads the expiry date the registry publishes through RDAP. Some country extensions do not publish an expiry date, or have no RDAP service, and those rows say so instead of guessing.",
        ],
        how: [
          "Paste up to 20 domains, one per line. Full addresses are fine: https://shop.example.co.uk/page is checked as example.co.uk, and repeats are checked once.",
          "Press Check expiry dates. Four lookups run at a time, and the progress line counts them off.",
          "Read the table, sorted with the soonest expiry first. Red means under 30 days or already expired, amber means under 90 days.",
          "Download the CSV and put the dates in a calendar, or confirm with each registrar that automatic renewal is switched on and the payment card is current.",
        ],
        sections: [
          {
            h: "Where do the expiry dates come from?",
            p: [
              "Each date is read from the registry's RDAP record. ICANN's [RDAP page](https://www.icann.org/rdap) describes RDAP as the replacement for the WHOIS protocol, and says all gTLD registries and registrars are required to provide RDAP services, while as of 28 January 2025 they are no longer required to provide WHOIS services, except for .com, .name and .post. An RDAP record lists events with dates, and the expiry date is the event named expiration in the format set by [RFC 9083](https://www.rfc-editor.org/rfc/rfc9083.html).",
              "The tool asks rdap.org, which forwards each query to the right registry. A registry with no record of the name answers not found, and the tool shows that as Not registered. Some country code registries run no RDAP service at all; for those the tool says No RDAP service rather than guessing, and you need to ask the registrar. Any other failure, such as a busy registry, is shown as Lookup failed with the reason, so a temporary error is never mistaken for an unregistered name.",
              "These were the results for six names on 20 December 2026:",
            ],
            table: {
              head: ["Domain", "Status", "Expires on", "Days left"],
              rows: [
                ["google.co.uk", "Under 90 days", "2027-02-14", "56"],
                ["example.com", "OK", "2027-08-13", "235"],
                ["bbc.co.uk", "OK", "2034-12-13", "2,914"],
                ["wordpress.org", "OK", "2035-03-28", "3,019"],
                ["nic.de", "No RDAP service", "", ""],
                ["this-domain-should-not-exist-9x7q.com", "Not registered", "", ""],
              ],
            },
            after: ["An amber row is not a problem in itself. A domain on automatic renewal with a valid payment method renews whatever the date; what matters is that renewal is set up, not how far away the date is."],
          },
          {
            h: "What happens after a domain expires?",
            p: [
              "For generic extensions, ICANN's [Expired Registration Recovery Policy](https://www.icann.org/resources/pages/errp-2013-02-28-en) sets the minimum. Registrars must send at least two reminders, one approximately one month and one approximately one week before expiration. After expiry the registrar may delete the registration, but for at least the last eight consecutive days that the owner can still renew, it must interrupt the domain's DNS resolution, which takes the website and email offline.",
              "Deletion is not the end. The same policy says all gTLD registries, except sponsored ones, must offer a Redemption Grace Period of 30 days immediately following deletion, during which the registration may be restored; the registry disables DNS resolution and blocks transfers during that time. Restoring costs more than renewing, and registrars must publish their renewal and post expiration fees. Country code extensions set their own rules, so check with the registrar for those.",
              "When a name is finally released anyone can register it, including someone who wants its old links and traffic. That is why a spreadsheet of renewal dates is worth less than automatic renewal with a valid payment method on every important domain.",
            ],
          },
          {
            h: "Why is a date in the past or missing?",
            p: [
              "A past date on a name that still works usually means the renewal has not reached the registry record yet, or the registry is in an automatic renewal window and will update the date shortly. If it is your domain, check the registrar's control panel the same day rather than waiting.",
              "A missing date has three causes. The registry may publish the record without an expiration event, the extension may have no RDAP service, or the name may not be registered. The Status column tells these apart, and the registrar can always tell you the real date for a domain you own.",
            ],
          },
        ],
        faq: [
          ["What happens when a domain expires?", "For most generic extensions the site and email stop working within days, then there is a grace period in which the owner can renew at the normal price, followed by a redemption period with a restore fee. After that the name is released."],
          ["Why is a date in the past shown for a domain that still works?", "Registries often keep a domain live for a while after the date, and auto renewal can be recorded a little late. Check with the registrar straight away if it is your domain."],
          ["Can I check subdomains?", "Expiry belongs to the registrable domain. If you enter a subdomain, the tool checks the domain it sits under."],
          ["What does Not registered mean?", "The registry has no record of the name, so it is probably available. Some names are reserved or held back by the registry, so confirm with a registrar before you rely on it."],
          ["Why does it say No RDAP service?", "Some country code registries do not run an RDAP service, so there is no public record for the tool to read. Ask the registrar, or look on the registry's own website for a lookup."],
        ],
      },
    },
    {
      slug: "dns-record-lookup", name: "DNS Record Lookup", kind: "A", button: "Look up records", live: true,
      lead: "Look up the A, AAAA, CNAME, MX, TXT, NS, SOA and CAA records of any domain or subdomain, with TTLs.",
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
          "A DNS record lookup shows what a domain publishes in DNS right now: where its website lives, which servers accept its email, which text records prove ownership and which nameservers are in charge. Type a domain or subdomain and this tool asks a public resolver for eight record types, A, AAAA, CNAME, MX, TXT, NS, SOA and CAA, then lists every answer in one table with its type, the name it belongs to, its value and its time to live.",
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
            h: "How to read each record type",
            p: ["Every row is one answer. The Name column normally repeats what you typed, but when the name is an alias you also get rows for the alias target, because the resolver follows the CNAME and returns the records found at its end. TTL appears in seconds, minutes, hours or days."],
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
            h: "When the answer is not what you expected",
            p: [
              "No such name means the resolver returned NXDOMAIN: nothing at all exists at that name. Check the spelling, then check that the record was created in the zone your domain really uses. If you moved DNS hosts, the NS rows tell you which provider is answering, and edits made at the old provider have no effect.",
              "No records means the name exists but holds none of the types you asked for. That is expected for a subdomain asked for MX or NS. It can also hide a fault: a resolver that validates DNSSEC refuses to pass on answers whose signatures fail and reports a server failure instead (RFC 4035), which this tool shows as an empty result. If a name you know has records comes back empty from every resolver, check whether DNSSEC was left switched on at the registrar after a move to new nameservers.",
              "A value that differs from your DNS dashboard usually has one of three causes. The resolver still holds the old answer until the TTL in the table runs down. A proxy service is answering with its own addresses in front of your server. Or your DNS host is publishing an alias at the bare domain as plain A records, a workaround some hosts offer for the CNAME rule above.",
              "When the resolver fails to answer for some types, a note under the table names them; run the lookup again to fill the gaps. When it does not answer at all, pick another resolver.",
            ],
          },
          {
            h: "DNS record lookup or DNS propagation checker?",
            p: [
              "This tool asks one resolver about many record types, so it answers the question of what a name publishes. The DNS Propagation Checker works the other way round: it asks Cloudflare, Google, Quad9, AliDNS and AdGuard for one record type at the same moment and lines their answers up, with an optional expected value that marks each resolver as matching or not. Reach for it straight after an edit, when what you need to know is whether the new value has reached the big public resolvers.",
              "Mail records have narrower tools of their own. The MX Lookup names the email provider behind the mail servers, and the SPF, DKIM and DMARC checkers read those TXT records and explain each part, which this table does not attempt.",
            ],
          },
        ],
        faq: [
          ["Why are there no NS or MX records on a subdomain?", "Those records normally live on the main domain. A subdomain usually has only an A, AAAA or CNAME record unless it has been delegated or set up to receive mail."],
          ["What does the TTL column show?", "Time to live is the number of seconds a resolver may keep an answer before asking again (RFC 1035). Because this tool reads from a resolver's cache, the figure is the time remaining on that cached copy, so it counts down between lookups and is often lower than the value set in your zone."],
          ["Which resolver should I pick?", "For a general check the default is fine. Switch to compare caches after a change, or when one provider times out. If two resolvers disagree, the old answer will disappear from each one once its remaining TTL reaches zero."],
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
      guide: {
        about: [
          "After you change a DNS record, resolvers around the world keep serving the old answer until their cached copy expires. This tool asks Cloudflare, Google, Quad9, AliDNS and AdGuard for the same record at the same moment and shows each answer side by side, so you can see whether the new value has arrived. Add the value you expect and each resolver is marked as matching or not.",
          "The result shows the cache state at those five providers. That is a strong indication, since a large share of lookups go through them, but it is not every network: an internet provider's own resolver may lag until the old record's TTL runs out. If one resolver fails to answer it is shown as unavailable and left out of the verdict.",
        ],
        faq: [
          ["How long does DNS propagation take?", "As long as the TTL of the old record, counted from the last time each resolver looked it up. With a TTL of one hour most resolvers update within the hour. Nameserver changes can take a day or two because registry TTLs are long."],
          ["Why do the resolvers give different IP addresses when nothing changed?", "Sites on content delivery networks and load balancers answer with different addresses depending on where the question comes from. That is normal and does not mean a change is pending."],
          ["Can I speed propagation up?", "Not after the fact. Before a planned change, lower the record's TTL a day ahead so caches expire quickly, then raise it again afterwards."],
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
          // A mail server needs an A or AAAA record (RFC 5321, section 5.1), so try AAAA when there is no A.
          return PA.pool(mx.slice(0, 8), 4, function (m) { return ctx.dns(m.host, "A").then(function (a) { return typed(a, "A").length ? a : ctx.dns(m.host, "AAAA").then(function (b) { return typed(b, "AAAA").length ? b : a; }, function () { return a; }); }); }).then(function (as) {
            var providers = PA.uniq(mx.map(function (m) { return mailProvider(m.host); }).filter(Boolean));
            var rows = mx.map(function (m, i) { var a = as[i], ips = a && !a.error ? typed(a, "A").concat(typed(a, "AAAA")).map(function (x) { return x.data; }) : []; m.ips = ips; return [m.pri, m.host, ips.join("\n") || (i < 8 ? "Does not resolve" : "Not checked"), mailProvider(m.host) || "", ttl(m.ttl)]; });
            var dead = mx.slice(0, 8).filter(function (m) { return !m.ips.length; }), pris = PA.uniq(mx.map(function (m) { return m.pri; }));
            return [
              { stats: [["Mail servers", mx.length], ["Email provider", providers.join(", ") || "Not recognised"], ["Lowest priority value", mx[0].pri, "tried first"]] },
              { title: "MX records for " + host, csv: "mx-records.csv", table: { head: ["Priority", "Mail server", "IP address", "Provider", "TTL"], rows: rows } },
              { title: "Checks", checks: [
                dead.length ? ["fail", plural(dead.length, "mail server") + " did not resolve to an IP address: " + dead.map(function (m) { return m.host; }).join(", ") + ".", "An MX record must point to a host name that has an A or AAAA record."] : ["pass", "Every mail server resolves to an IP address."],
                mx.length === 1 ? ["info", "There is one mail server. That is fine with a hosted provider, which balances load behind a single name."] : ["pass", mx.length + " mail servers give a fallback if one is unreachable."],
                mx.some(function (m) { return isIp4(m.host); }) ? ["fail", "An MX record points to an IP address. It must point to a host name."] : ["pass", "All MX records point to host names."],
                pris.length < mx.length && mx.length > 1 ? ["info", "Servers that share a priority value are used in turn to spread the load."] : null,
              ].filter(Boolean) },
            ];
          });
        });
      },
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against RFC 5321 (SMTP), RFC 7505 (null MX) and RFC 2181 (DNS clarifications)",
      guideSources: [
        { name: "RFC 5321: Simple Mail Transfer Protocol, section 5.1", url: "https://www.rfc-editor.org/rfc/rfc5321#section-5.1" },
        { name: "RFC 7505: A Null MX No Service Resource Record for Domains That Accept No Mail", url: "https://www.rfc-editor.org/rfc/rfc7505" },
        { name: "RFC 2181: Clarifications to the DNS Specification, section 10.3", url: "https://www.rfc-editor.org/rfc/rfc2181#section-10.3" },
      ],
      guide: {
        about: [
          "MX records name the servers that accept email for a domain. Each record has a priority number, and sending servers try the lowest number first. This tool looks up a domain's MX records through Cloudflare's public DNS resolver, lists them in priority order, resolves each mail server to its IP addresses and names common providers, such as Google Workspace and Microsoft 365, from the server names.",
          "You can type a bare domain or paste a whole email address, since everything up to the @ is ignored. The result shows each record's TTL, offers a CSV download, and checks that every server resolves, that there is a fallback, and that no record points at an IP address.",
          "It reads DNS only. It does not connect to the mail servers, test that they accept mail, or check SPF, DKIM and DMARC; the SPF, DKIM and DMARC checkers in this category cover those.",
        ],
        how: [
          "Type the domain, such as example.com, or paste an email address.",
          "Press Look up mail servers.",
          "Read the stats row: how many mail servers there are, which provider runs them, and the lowest priority value, which senders try first.",
          "Look down the table for any server marked Does not resolve, and compare the server names with the ones your email provider asked you to set.",
          "Work through Checks. A fail needs fixing in your DNS; an info line describes a setup that is valid.",
        ],
        sections: [
          {
            h: "How do sending servers use MX priority?",
            p: [
              "[RFC 5321](https://www.rfc-editor.org/rfc/rfc5321#section-5.1), the standard for sending email, says lower preference numbers are more preferred. A sending server tries the lowest number first and moves down the list only when delivery there fails. Where several records share a number, the sender must choose between them at random to spread the load.",
              "Take a domain with three records: 10 mx1.example.com, 10 mx2.example.com and 20 backup.example.com. Senders split their mail between mx1 and mx2 at random, and use backup only when neither can be reached. The numbers mean nothing beyond their order, so 1, 5 and 10 behave exactly like 10, 50 and 100.",
              "The same section requires an MX record to hold a domain name, not an address, and that name must return at least one A or AAAA record. [RFC 2181](https://www.rfc-editor.org/rfc/rfc2181#section-10.3) adds that the name must not be an alias, so pointing an MX at a CNAME falls outside the standard even where some senders cope with it.",
            ],
          },
          {
            h: "What happens when a domain has no MX records?",
            p: [
              "With no MX records at all, RFC 5321 tells senders to treat the domain itself as an implicit mail server with priority 0 and deliver to its A or AAAA address. Mail then arrives only if a mail server happens to run at the domain's web address, which is rare, so this tool warns when MX records are missing.",
              "A domain that should never receive mail can say so with a null MX, defined in [RFC 7505](https://www.rfc-editor.org/rfc/rfc7505): a single MX record with preference 0 and a lone dot as the server name, written 0 . in a zone file. A domain with a null MX must not publish any other MX record. The RFC explains that this lets a mail system report the failure as soon as someone sends to the domain, rather than hours or days later, and this tool shows it as Mail refused rather than as an error.",
            ],
            table: {
              head: ["What the lookup finds", "What senders do", "What this tool shows"],
              rows: [
                ["One or more MX records", "Try the lowest number first, at random among equals", "The table, provider and checks"],
                ["No MX records", "Fall back to the domain's own A or AAAA address", "No MX records warning"],
                ["A single MX of 0 .", "Do not deliver; the domain accepts no mail", "Mail refused"],
                ["The domain does not exist", "Report an error", "No such domain"],
              ],
            },
          },
          {
            h: "Limits of this MX check",
            p: [
              "Only the first eight mail servers are resolved. Each is looked up for IPv4 addresses first and for IPv6 addresses when it has no IPv4 address, so a server reachable only over IPv6 still counts as resolving.",
              "Providers are recognised from patterns in the server names. A provider the tool does not know shows as Not recognised, and a filtering service in front of the real mailbox, such as Proofpoint or Mimecast, shows the filter rather than the mailbox behind it.",
              "The lookup is a snapshot from one resolver. After a change, resolvers that cached the old records keep using them until their TTL runs out, which the TTL column shows, so another tool may briefly report something different.",
            ],
          },
        ],
        faq: [
          ["What does MX priority mean?", "It sets the order in which sending servers try your mail servers. Lower numbers are tried first, and servers that share a number are picked at random so the load is shared."],
          ["Can a domain receive email without MX records?", "Technically yes, because senders fall back to the domain's A or AAAA address. Few domains run a mail server there, so in practice mail fails. Set MX records for any domain that should receive email, and a null MX for one that should not."],
          ["How long do MX changes take to apply?", "Until the old records' TTL expires at each resolver that cached them, shown in the TTL column. Lower the TTL a day before a planned move, and keep the old mailbox running until mail stops arriving there."],
          ["Can an MX record point to an IP address?", "No. RFC 5321 requires the MX value to be a host name with an A or AAAA record. Create a name such as mail.example.com that points to the server's address and set the MX to that name. This tool flags any MX that holds an IP address."],
          ["How can I tell which email provider a domain uses?", "The server names usually say. Names ending in google.com or googlemail.com belong to Google Workspace or Gmail, and names ending in protection.outlook.com belong to Microsoft 365. The Provider column names these and other common services."],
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
      guide: {
        about: [
          "An SPF record is a TXT record that lists the servers allowed to send email for a domain. This tool fetches the record, explains each mechanism in plain words, follows the includes to count how many DNS lookups a receiver must make, and flags the faults that break SPF: more than one record, more than 10 lookups, a +all that allows everyone, a missing all, and the discouraged ptr mechanism.",
          "The lookup limit matters because include, a, mx, exists, redirect and ptr each cost a lookup, and so does every such term inside an included record. Go past 10 and receivers return a permanent error, which counts as an SPF failure. The tool follows nested includes up to a fixed number of queries, and says so when it could not follow them all.",
        ],
        faq: [
          ["What is the SPF 10 lookup limit?", "A receiving server will make at most 10 DNS lookups while evaluating one SPF record, including lookups inside included records. ip4, ip6 and all cost nothing. Over the limit, the result is a permanent error."],
          ["Should I use ~all or -all?", "Both tell receivers that unlisted servers are not authorised. -all is stricter. Many domains use ~all together with a DMARC policy, which lets DMARC make the final decision. Never use +all."],
          ["Can I have two SPF records?", "No. A domain must have exactly one TXT record that starts with v=spf1. Combine all your sending services into that one record."],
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
      guide: {
        about: [
          "DKIM lets a mail server sign outgoing messages with a private key. The matching public key is published in DNS at selector._domainkey.yourdomain, where the selector is a label chosen by the sending service. This tool looks up that record, shows the key type and its approximate length, and flags a revoked key, a key that is too short, a testing flag left on and duplicate records.",
          "You need the selector to find the record. Pick one from the list, type your own, or let the tool try eight common names: google, selector1, selector2, default, k1, s1, mail and dkim. A miss on those proves nothing, because providers use many other names. The reliable source is the s= value in the DKIM-Signature header of a message the domain sent.",
        ],
        faq: [
          ["How do I find my DKIM selector?", "Send yourself an email from the domain, open the full headers and find the DKIM-Signature line. The value after s= is the selector and the value after d= is the signing domain."],
          ["What DKIM key length should I use?", "2048 bit RSA is the usual recommendation. 1024 bit keys still verify but are considered weak, and anything shorter is rejected by large mailbox providers."],
          ["Does a valid DKIM record mean my mail is signed?", "No. It means the public key is in place. The sending service must also be set up to sign with the matching private key, which you can confirm by reading the headers of a delivered message."],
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
      guide: {
        about: [
          "DMARC tells receiving mail servers what to do when a message claiming to be from your domain fails both SPF and DKIM alignment: deliver it anyway (none), send it to spam (quarantine) or refuse it (reject). It also asks receivers to send you reports. This tool reads the TXT record at _dmarc.yourdomain, explains each tag, including the defaults you did not set, and points out what weakens the policy.",
          "A subdomain without its own record inherits the record of the main domain, so the tool checks there too. DMARC only passes when SPF or DKIM passes and the domain used matches the From address, which is called alignment. The record itself cannot show whether your mail is aligned: the aggregate reports do.",
        ],
        faq: [
          ["What DMARC policy should I start with?", "Start with p=none and a rua address, read the reports for a few weeks to find every service that sends as your domain, fix their SPF and DKIM, then move to quarantine and finally reject."],
          ["Is p=none enough?", "It satisfies the minimum that large mailbox providers ask of bulk senders, but it does not stop anyone spoofing your domain. Only quarantine and reject do that."],
          ["What are rua and ruf?", "rua is where receivers send daily aggregate reports, which are summaries by sending source. ruf asks for copies of individual failing messages, which most providers no longer send for privacy reasons."],
        ],
      },
    },
    {
      slug: "spf-dmarc-record-generator", name: "SPF and DMARC Record Generator", kind: "C",
      lead: "Build an SPF record and a DMARC record for your domain from the email services you use, ready to paste into DNS.",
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
      guide: {
        about: [
          "SPF and DMARC are two TXT records that protect a domain from being used in forged email. The SPF record lists the services allowed to send for the domain. The DMARC record tells receivers what to do with mail that fails and where to send reports. Tick the services you send through, add any others, choose a policy and the tool writes both records with the host name each one belongs on.",
          "The include values for the listed services are the ones those providers publish, but providers do change them, so check the setup page of each service before you publish. The generator counts only the lookups it can see. After publishing, run the SPF checker, which follows the includes and gives the true count.",
        ],
        how: ["Tick every service that sends email as your domain, including newsletters and invoicing tools.", "Start with DMARC policy none and a report address you will read.", "Add both TXT records at your DNS host, then check them with the SPF and DMARC checkers."],
        faq: [
          ["Where do I add these records?", "In the DNS settings of your domain, at the registrar or DNS host. SPF is a TXT record on the root of the domain, usually entered as @. DMARC is a TXT record on the host _dmarc."],
          ["Do I also need DKIM?", "Yes for reliable delivery. DKIM keys are created inside each sending service, which gives you the record to publish, so a generator cannot make them for you."],
          ["What should I pick for a domain that sends no email?", "Untick everything. The tool then gives v=spf1 -all, and you can pair it with a DMARC policy of reject so nobody can send as that domain."],
        ],
      },
    },
    {
      slug: "website-hosting-lookup", name: "Website IP and Hosting Lookup", kind: "A", button: "Find the host",
      lead: "Find the IP address of a website, the company that hosts it, the network it sits on and where the server is located.",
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
      guide: {
        about: [
          "Every website is served from an IP address, and every IP address belongs to a network run by a hosting company, a cloud provider or a content delivery network. This tool resolves a domain to its address and looks up who operates that network, its network number, the reverse DNS name and the estimated location.",
          "The answer is the network that answers for the site, which is not always where the site is built. Sites behind Cloudflare, Fastly, Akamai and similar services show that service, because it stands between visitors and the origin server. The tool tells you when that is the case.",
        ],
        faq: [
          ["How do I find out who hosts a website?", "Look up its IP address and see which company owns the network. If the owner is a CDN or proxy, the true host is hidden, and the nameservers or the site's footer may give a further hint."],
          ["Does server location affect SEO?", "Very little today. Search engines use other signals for country targeting, such as country domains, hreflang and content. Location matters for speed, which a CDN evens out."],
          ["Why does the location look wrong?", "IP location data is an estimate based on registration records. Large networks announce the same address from many cities, so one fixed location is shown."],
        ],
      },
    },
    {
      slug: "what-is-my-ip", name: "What Is My IP Address", kind: "A",
      lead: "See your public IP address, whether it is IPv4 or IPv6, and the approximate location your connection appears to come from.",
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
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against the IETF address standards (RFC 791, RFC 8200, RFC 1918, RFC 6598 and RFC 4193) and Vercel's request header documentation",
      guideSources: [
        { name: "RFC 791: Internet Protocol", url: "https://www.rfc-editor.org/rfc/rfc791" },
        { name: "RFC 8200: Internet Protocol, Version 6 (IPv6) Specification", url: "https://www.rfc-editor.org/rfc/rfc8200" },
        { name: "RFC 1918: Address Allocation for Private Internets", url: "https://www.rfc-editor.org/rfc/rfc1918" },
        { name: "RFC 6598: IANA-Reserved IPv4 Prefix for Shared Address Space", url: "https://www.rfc-editor.org/rfc/rfc6598" },
        { name: "RFC 4193: Unique Local IPv6 Unicast Addresses", url: "https://www.rfc-editor.org/rfc/rfc4193" },
        { name: "Vercel: Request headers", url: "https://vercel.com/docs/headers/request-headers" },
      ],
      guide: {
        about: [
          "Your public IP address is the address the rest of the internet sees when you connect. It belongs to whoever connects you: your broadband provider, your mobile network, your workplace or a VPN. This page reads it from the request your browser made to load the result, then shows it with its version, IPv4 or IPv6, and the place that address is associated with.",
          "The location comes from the geolocation headers that [Vercel](https://vercel.com/docs/headers/request-headers), which hosts this site, adds to each request: country, region, city, coordinates and time zone. It describes where the address is routed, not where you are sitting, so it is often the nearest large city or your provider's hub. Nothing here reveals a street address.",
          "Leave Show browser and language details ticked to add the user agent string your browser sent and its preferred languages, which helps when a support team asks what browser you are using.",
        ],
        how: [
          "Open the page. Your address appears as soon as it loads, with no button to press.",
          "Read Version. An address written with dots, such as 203.0.113.9, is IPv4; one written with colons, such as 2001:db8::1, is IPv6.",
          "Copy the address from the Your address box when a support team, a firewall allowlist or a hosting panel asks for it.",
          "Check Connection details for the estimated location and time zone.",
          "Turn a VPN on or off and reload to see which address websites see in each case.",
        ],
        sections: [
          {
            h: "What is the difference between IPv4 and IPv6?",
            p: [
              "An IPv4 address is 32 bits long, as [RFC 791](https://www.rfc-editor.org/rfc/rfc791) defines it, and is written as four numbers from 0 to 255 separated by dots. That allows about 4.3 billion addresses, far fewer than the devices now online, which is why providers share them. IPv6, specified in [RFC 8200](https://www.rfc-editor.org/rfc/rfc8200), raises the size from 32 to 128 bits and is written as groups of hexadecimal digits separated by colons, with a run of zero groups shortened to a double colon.",
              "Many connections now have both. Your browser picks one for each site, usually preferring IPv6 when both work, so this page may show an IPv6 address while another site shows your IPv4 one. Neither is better for browsing. What matters is that a firewall rule, allowlist or game server uses the version it will actually see.",
            ],
          },
          {
            h: "Why is this IP address different from the one on my computer or router?",
            p: [
              "Your computer's network settings usually show a private address, such as 192.168.1.20. Private ranges, reserved by [RFC 1918](https://www.rfc-editor.org/rfc/rfc1918), are reused in millions of homes and offices and never appear on the public internet. Your router translates between them and the single public address your provider gives it, and that public address is what websites, and this page, see.",
              "Sometimes even the router's outside address is not public. Mobile networks and some broadband providers put many customers behind one shared address using carrier grade NAT, and [RFC 6598](https://www.rfc-editor.org/rfc/rfc6598) reserves 100.64.0.0/10 for the link between your router and that equipment. If your router reports an address from 100.64 to 100.127, the address shown here belongs to your provider and is shared with other customers, which is why forwarding a port to a home camera or game server may not work.",
            ],
            table: {
              head: ["Range", "What it is", "Defined in"],
              rows: [
                ["10.0.0.0/8", "Private IPv4, often used by large networks", "RFC 1918"],
                ["172.16.0.0/12", "Private IPv4, 172.16 to 172.31", "RFC 1918"],
                ["192.168.0.0/16", "Private IPv4, common on home routers", "RFC 1918"],
                ["100.64.0.0/10", "Shared address space for carrier grade NAT", "RFC 6598"],
                ["127.0.0.0/8", "Loopback, the device talking to itself", "RFC 1122"],
                ["fc00::/7", "Unique local IPv6, for private networks", "[RFC 4193](https://www.rfc-editor.org/rfc/rfc4193)"],
                ["fe80::/10", "Link-local IPv6, one network segment only", "RFC 4291"],
              ],
            },
          },
          {
            h: "How accurate is IP address location?",
            p: [
              "IP location is an estimate made by matching address ranges to places, and it is more reliable for the country than for the city. Providers move address blocks between regions, mobile networks route traffic through a few large hubs, and VPNs and privacy relays show the location of their own servers. A result in the wrong city, or in the right country but hundreds of kilometres away, is normal.",
              "Websites use the same kind of estimate to choose a language, a currency or local results. If a site keeps showing the wrong country, check here first: if this page shows a VPN server or a distant hub, the site is seeing that too. Switch the VPN off, or ask your provider whether your address is registered to the right region.",
              "For SEO work, remember that searches from your own connection reflect the location your address suggests. When you need results for a particular city, use a rank checker that sets the location explicitly rather than trusting your own browser.",
            ],
          },
        ],
        faq: [
          ["Can someone find my home address from my IP address?", "Not from the address alone. Public databases link it to an area, usually a city or region, and to your provider. Only the provider knows which customer used an address at a given time, and it normally discloses that only when the law requires it."],
          ["Why does my IP address change?", "Most providers assign addresses dynamically, so yours can change when your router reconnects or restarts. Mobile networks and VPNs change it far more often."],
          ["Does a VPN hide my IP address?", "From websites, yes. They see the VPN server's address and location instead of yours, as this page will if you reload it with the VPN on. Your provider can still see that you are connected to a VPN, and the VPN service sees your real address."],
          ["Why does this page show IPv6 when I expected IPv4?", "Your connection has both, and your browser reached this site over IPv6. Sites that only support IPv4 see your IPv4 address instead. If an allowlist needs your IPv4 address, check your router's status page or ask your provider."],
          ["Is my IP address stored?", "This tool reads it from the single request that loads the result, shows it to you and does not save it. As with any website, the hosting platform's standard request logs may record it for a short time."],
        ],
      },
    },
    {
      slug: "ip-blacklist-checker", name: "IP Blacklist Checker", kind: "A", button: "Check blocklists",
      lead: "Test an IP address or a domain's server against 12 DNS blocklists used by mail servers to filter spam.",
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
      guide: {
        about: [
          "DNS blocklists are public lists of IP addresses that have been seen sending spam or that sit in ranges not meant to send mail. Many mail servers consult them before accepting a message. This tool queries 12 of them for one IPv4 address, including SpamCop, Barracuda, PSBL, UCEPROTECT level 1, Mailspike and DroneBL, and shows which list it and which did not answer. Enter a domain and the tool checks the address of its A record.",
          "A listing matters for the address your mail is sent from, which is often your email provider's server and not your website's. Spamhaus, the most widely used list, is left out on purpose because it refuses queries that come through shared resolvers, so any answer relayed here could be wrong. Lists that do not answer are shown as such and are not counted as clean.",
        ],
        faq: [
          ["Why is my IP address on a blocklist?", "Usually because spam was sent from it: a hacked website or mailbox, a compromised device on the network, or a previous user of a shared or recycled address. Some lists also include whole ranges of home broadband addresses."],
          ["How do I get delisted?", "Find and fix the source first. Then use the lookup page on the blocklist's own website, where most lists either remove addresses automatically after a quiet period or offer a removal request."],
          ["Does a blocklist listing affect SEO?", "Not directly. These lists are used for email filtering. A site flagged for malware by browser safe browsing services is a different matter and is not what this checks."],
        ],
      },
    },
    {
      slug: "subdomain-finder", name: "Subdomain Finder", kind: "A", button: "Find subdomains",
      lead: "List the subdomains of a domain that appear in public certificate transparency logs, with the date of the latest certificate.",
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
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against RFC 6962 (Certificate Transparency), the Chrome Certificate Transparency policy, live crt.sh results and Google Search Central's noindex documentation",
      guideSources: [
        { name: "RFC 6962: Certificate Transparency", url: "https://www.rfc-editor.org/rfc/rfc6962.html" },
        { name: "Chrome Certificate Transparency Policy", url: "https://googlechrome.github.io/CertificateTransparency/ct_policy.html" },
        { name: "crt.sh certificate search", url: "https://crt.sh/" },
        { name: "Google Search Central: Block search indexing with noindex", url: "https://developers.google.com/search/docs/crawling-indexing/block-indexing" },
      ],
      guide: {
        about: [
          "Every publicly trusted HTTPS certificate is recorded in certificate transparency logs, and each record names the host it was issued for. Searching those logs for a domain reveals the subdomains that have had certificates: staging sites, old campaign pages, help centres, shops and forgotten test servers. This tool runs that search through crt.sh and lists each name with the date of its most recent certificate.",
          "It is a passive lookup: nothing is sent to the domain itself. It is not a complete inventory. Subdomains covered only by a wildcard certificate, internal names and hosts without HTTPS never appear, and an old name may no longer exist. The source is a free public service that is often slow or briefly offline, in which case the tool asks you to try again.",
        ],
        how: [
          "Type a domain. Any address on the site works, because the tool reduces it to the registrable domain: blog.example.co.uk is searched as example.co.uk.",
          "Press Find subdomains and allow up to 25 seconds. crt.sh is a free service, and domains with thousands of certificates take longest.",
          "Read the stats, then the table, which lists the newest certificates first. Each name links to its HTTPS address so you can open it.",
          "Download the CSV or the plain list, then check each name that matters: does it still load, and should it appear in search results?",
        ],
        sections: [
          {
            h: "Where do the subdomain names come from?",
            p: [
              "Certificate transparency is a public record of TLS certificates. [RFC 6962](https://www.rfc-editor.org/rfc/rfc6962.html) describes it as a protocol for publicly logging the existence of TLS certificates as they are issued or observed, in a manner that allows anyone to audit certificate authority activity. Browsers enforce it, so the record covers nearly every public site: the [Chrome Certificate Transparency policy](https://googlechrome.github.io/CertificateTransparency/ct_policy.html) says that in CT enforcing versions of Chrome, all publicly trusted TLS certificates are required to be CT compliant to validate.",
              "Each log entry lists the host names its certificate covers. The tool asks [crt.sh](https://crt.sh/), a free search engine over those logs, for every certificate that names the domain or any name under it, then keeps the distinct host names and the issue date of the newest certificate for each. A wildcard entry such as *.example.com says nothing about individual hosts, so it is folded into the domain itself and not listed.",
              "crt.sh shows many certificates twice: once as a precertificate, the copy logged just before issue, and once as the final certificate. The tool counts each certificate once, by its issuer and serial number. This is what a search for python.org returned in December 2026:",
            ],
            table: {
              head: ["Measure", "python.org"],
              rows: [
                ["Log rows returned by crt.sh", "4,022"],
                ["Distinct certificates", "2,583"],
                ["Certificates listed twice, as precertificate and final", "1,439"],
                ["Subdomains found", "73"],
                ["Subdomains with a certificate issued since 1 January 2025", "51"],
              ],
            },
          },
          {
            h: "What can a subdomain list tell you for SEO?",
            p: [
              "Every subdomain is a separate host that search engines can crawl and index on its own, so a forgotten one can duplicate the main site or show visitors something stale. Typical finds are staging and development copies, old campaign microsites, a help centre or shop on a hosted platform, and test servers. Open each name that matters and ask two questions: should it still exist, and should it be in search results?",
              "A staging copy that anyone can reach is the classic problem, because it repeats the live pages. Google's [noindex documentation](https://developers.google.com/search/docs/crawling-indexing/block-indexing) explains that noindex is a rule set with a meta tag or an HTTP response header to prevent indexing, and that the page must not be blocked by robots.txt, or the crawler never sees the rule. For a staging site, password protection is often simpler, because it keeps out people as well as crawlers.",
              "For competitor research the same list shows how another business splits its web presence across a blog, shop, documentation, app and regional sites. Reading public logs is fine; scanning or probing hosts you do not own is a different matter.",
            ],
          },
          {
            h: "Why is a subdomain missing or out of date?",
            p: [
              "The list holds names that once had their own publicly trusted certificate. Three kinds of host never appear: names covered only by a wildcard certificate, names served without HTTPS or with a private certificate, and internal names that never needed a public one.",
              "Old names stay in the logs for good, because RFC 6962 logs are append only. A listed name may no longer resolve, or may now point somewhere else, so read the date column as the last time a certificate was issued for the name, not as proof that the host is live. Open the link or run a DNS lookup to check.",
              "crt.sh is a free community service that is often slow or briefly offline. When it fails, the tool says so instead of reporting zero subdomains; wait a minute and search again. Results are cached for 30 minutes, so a repeat search soon after returns the same list.",
            ],
          },
        ],
        faq: [
          ["Why would I look for subdomains for SEO?", "To find hosts that duplicate or compete with the main site, such as staging copies and old microsites, and decide which to remove, redirect or keep out of search results. It is also a quick way to map how a competitor splits its site."],
          ["Is it legal to look up subdomains this way?", "The logs are public by design, so anyone can read them, and this tool only reads the logs. What you do with a discovered host is subject to the usual rules: do not probe systems you have no permission to test."],
          ["Why is a subdomain I know about missing?", "It is probably covered by a wildcard certificate, which names *.example.com instead of each host, or it has never had its own publicly trusted certificate. Neither leaves a name in the logs, so no log search can find it."],
          ["Does the tool contact the domain?", "No. It only searches the public certificate logs through crt.sh, so the site's owner sees no request from this tool. Opening a link from the results is an ordinary visit."],
          ["Why is Certificates on record lower than the count on crt.sh?", "crt.sh lists many certificates twice, once as a precertificate and once as the final certificate, and the tool counts each certificate once by its issuer and serial number. For python.org that turned 4,022 log rows into 2,583 certificates."],
        ],
      },
    },
    {
      slug: "ssl-certificate-checker", name: "SSL Certificate Checker", kind: "F", button: "Check certificate",
      lead: "Check a site's SSL certificate: who issued it, when it expires, which names it covers, the chain and the TLS version.",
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
          "An SSL certificate checker tells you whether the certificate a site presents will be accepted, which names it covers and when it runs out. Type a domain and this tool opens a TLS connection to it on port 443, reads the certificate the server hands over, and reports the issuer, the validity dates, every host name listed on it, the chain of certificates above it, the TLS version, the cipher and whether HTTP/2 was agreed.",
          "SSL is the old name; the protocol in use today is TLS, though nearly everyone still says SSL certificate. During the handshake the tool sends the host name you typed, using the server name indication extension (RFC 6066), so a server that hosts many sites returns the certificate meant for that name and not some default.",
          "The connection is made by our server, not your browser, and trust is judged against the root authorities that server software carries, the Mozilla list bundled with Node.js. It negotiates only TLS 1.2 or 1.3, so a server limited to older versions produces a connection error in place of a report. Results are cached for five minutes, so wait that long before checking a certificate you have just installed.",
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
            h: "How to read the checks",
            p: ["The Checks card holds up to six lines. Each one passes, warns, fails or is shown for information on its own. Any failed line turns the verdict to Problem found."],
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
            h: "Fixing the common certificate errors",
            p: ["Match the message in the checks to one of these causes:"],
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
            h: "How long certificates last now",
            p: [
              "The CA/Browser Forum's Baseline Requirements, the rules publicly trusted authorities work under, cap a server certificate issued on or after 15 March 2026 at 200 days. The same document schedules further cuts, to 100 days from 15 March 2027 and 47 days from 15 March 2029. A certificate issued before March 2026 under the older, longer limit can still be in date.",
              "At that pace a renewal date kept in a calendar is easy to miss. Let your host or an ACME client renew automatically, then use this checker to confirm the renewed certificate is the one actually being served. The Lifetime row in Certificate details shows the exact span your authority issued, and the Certificate chain table lists the site certificate first, each issuer above it next, and labels a final self-issued entry as the Root.",
            ],
          },
        ],
        faq: [
          ["Does HTTPS affect rankings?", "Google announced in 2014 that it uses HTTPS as a ranking signal and described it as very lightweight. The larger effect is on visitors: a certificate error makes browsers show a security warning before the page."],
          ["How long is an SSL certificate valid?", "Up to 200 days for a publicly trusted certificate issued since 15 March 2026, under the CA/Browser Forum Baseline Requirements, dropping to 100 days for certificates issued from 15 March 2027. Some authorities issue shorter ones by default. Lifetime in the details table shows the span of the certificate you have."],
          ["What does an incomplete chain mean?", "The server sent its own certificate but not the intermediate certificate that links it to a trusted root. Our check does not go looking for the missing piece, so it reports the chain as untrusted. Install the full chain file from your certificate provider and run the check again."],
          ["Why does it still show the old certificate after I renewed?", "The server is still sending it. Reload or restart the web server or proxy so it reads the new files, and make sure any CDN or load balancer in front of it received the new certificate too. Remember that results are cached for five minutes."],
          ["Does it test for weak ciphers or vulnerabilities?", "No. It reports the single protocol version and cipher our server agreed with yours, not everything your server would accept. Use a dedicated TLS scanner for a full configuration audit, and the Security Headers Checker for HSTS and the other protective response headers."],
        ],
      },
    },
    {
      slug: "website-down-checker", name: "Website Down Checker", kind: "F", button: "Check website",
      lead: "Check whether a website is down for everyone or just for you, by loading it from our server and reporting the response.",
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
      guide: {
        about: [
          "When a site will not load, the first question is whether the site is broken or your connection is. This tool requests the address from our server, outside your network, and reports what came back: the status code, the time it took and any redirects. If our server gets a normal answer, the site is up and the fault is local to you. If the request fails or returns a server error, the site is down for everyone.",
          "When the site cannot be reached at all, the tool also checks DNS to separate a domain that no longer resolves from a server that is not answering. It tests once from one location, so it cannot detect an outage limited to a region, and some sites block requests from data centres while serving normal visitors.",
        ],
        faq: [
          ["What does a 5xx status code mean?", "The server received the request but failed to handle it. 500 is a general fault, 502 and 504 mean a gateway could not get an answer from the server behind it, and 503 means the service is overloaded or in maintenance."],
          ["The checker says up, but I cannot open the site. Why?", "Something between you and the site is failing: a stale DNS cache, your internet provider, a firewall, a VPN or a browser extension. Trying another network is the quickest test."],
          ["Does downtime hurt SEO?", "A short outage rarely does. If a site returns errors for days, search engines slow their crawling and can begin to drop pages. A 503 status during planned maintenance tells crawlers to come back later."],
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
      guide: {
        about: [
          "Time to first byte, or TTFB, is the wait between asking for a page and the first part of the answer arriving. Nothing can render until it does, so a slow server delays every other speed metric. This tool requests the page three times in a row from our server and reports the fastest, median and slowest times, along with any time lost to redirects.",
          "The figures are measured from our server, in a data centre with a fast connection, so they show how quickly your server responds and leave out your visitors' own networks. Each time covers the DNS lookup, connection, TLS handshake and the server's work, up to the response headers. Lighthouse flags a server response over 600 ms, and Google's guidance for real visitors treats a TTFB under 800 ms as good.",
        ],
        faq: [
          ["What is a good server response time?", "Under 200 ms measured from a server is fast, and under 600 ms passes the Lighthouse check. For real visitors, who add their own network delay, Google describes a TTFB of 800 ms or less as good."],
          ["How do I reduce TTFB?", "Cache whole pages so the server does not rebuild them for each visit, put a CDN in front of the site, remove redirects, and look at slow database queries and heavy plugins. Better hosting helps when the server itself is overloaded."],
          ["Is TTFB a ranking factor?", "Not by itself. It is part of the chain that leads to Largest Contentful Paint, which is one of the Core Web Vitals, so a slow first byte makes a good score harder to reach."],
        ],
      },
    },
    {
      slug: "cms-detector", name: "CMS Detector", kind: "F", button: "Detect platform",
      lead: "Find out which CMS, website builder, shop platform or framework a website is built with, from its source code and headers.",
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
          "A CMS detector tells you what software a website runs on: a content management system such as WordPress or Drupal, a hosted builder such as Squarespace, Wix or Webflow, a shop platform such as Shopify or BigCommerce, or a framework such as Next.js or Astro. Enter an address and this tool fetches that page from our server, identifying itself with a Chrome browser's user agent, and compares its HTML and response headers with 36 platform and framework fingerprints.",
          "The clues are the ones platforms leave by default. A generator meta tag, which the HTML standard defines as naming the software used to generate the document. File paths such as /wp-content/ or /_next/static/. Asset hosts such as cdn.shopify.com or static1.squarespace.com. And response headers such as server, x-powered-by or a platform's own custom headers. The tool also notes the CDN or hosting network in front of the site when its headers give it away.",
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
            h: "How to weigh the evidence",
            p: [
              "Not every clue is equally strong. A generator tag is written by the software itself, so it is good evidence, though a site that changed platform can leave a stale one behind. Asset paths and platform hosts are strong too, because the page really loads those files. A response header is the weakest clue on its own: RFC 9110 advises servers to keep the Server header free of needless detail, so it may be missing, generic or rewritten by a proxy.",
              "When several technologies turn up, the verdict names a main platform and lists the rest beside it. A WordPress shop may also show WooCommerce, and a Next.js front end may show the image host of a headless CMS. The main platform is the first match that is not a framework, plugin, static site generator or headless content source; when only those were found, the first of them is used, so a plain Next.js site is reported as Next.js.",
              "Technologies found also counts the CDN and hosting rows, so it can be higher than the number of platforms. Raw clues repeats the exact generator tags and the server, x-powered-by, powered-by and x-generator headers, which is often the quickest way to see a version number or a hosting company.",
            ],
          },
          {
            h: "Why detection misses or misleads",
            p: ["A result can be wrong in either direction. These are the usual reasons:"],
            list: [
              "A bot check answered: when the page returns 403, 429 or 503, a warning appears above the verdict, because what was analysed may be a challenge page and not the site.",
              "Markers added by JavaScript: the tool reads the HTML as delivered and does not run scripts, so traces that only appear after the page renders in a browser are not seen.",
              "Markers removed: security plugins, custom themes and reverse proxies can strip generator tags and rename paths.",
              "Headless and static sites: the content system may sit behind an API and leave nothing in the HTML. The framework, or the host that serves the images, is often all that shows.",
              "Mixed setups: a blog on one platform and a shop on another, under the same domain, give different answers on different pages. Test the page you actually care about.",
              "Delivery networks: a CDN row tells you who delivers the site, not what builds it. A site behind Cloudflare can run on any platform at all.",
            ],
          },
          {
            h: "CMS detector or theme detector?",
            p: [
              "This tool answers the question of which platform. Once you know, the platform specific detectors go a level deeper. The WordPress Theme and Plugin Detector reads theme and plugin names from the asset paths in the page. The Shopify Theme Detector names a store's theme and its version, and the Squarespace Template Detector reports whether a site runs Squarespace 7.0 or 7.1 and its template ID. The CDN Detector looks only at delivery: the network in front of the site, its cache headers and the hosts serving its scripts, styles and images.",
              "Before you plan a migration or quote for work on someone else's site, confirm the platform with the owner. A fingerprint is evidence, not proof, and the evidence column exists so you can show your reasoning.",
            ],
          },
        ],
        faq: [
          ["How can I tell what CMS a website uses by hand?", "Open the page source and search for generator, for platform paths such as wp-content, and for asset hosts in script and image addresses. Then look at the response headers in your browser's developer tools. This tool runs those searches against its whole fingerprint list in one go."],
          ["Why does it show a framework and not a CMS?", "Sites built with Next.js, Gatsby or similar often pull content from a headless CMS that leaves no trace in the HTML. The framework is visible. The content system behind it usually is not."],
          ["Can a site hide its CMS?", "Yes. Security plugins, proxies and custom themes can remove the generator tag and rename paths. Fingerprint detection then fails, which is why a Not detected result is never proof that a site is custom built."],
          ["Does it detect the WordPress version?", "Only when the page's generator meta tag includes it, which some sites remove. The Version tile then shows the number; otherwise it reads Not shown. Other platforms' versions are not reported, though a header in Raw clues sometimes reveals one."],
          ["Why does it list Cloudflare or Fastly as a technology?", "Those rows come from a separate set of CDN fingerprints matched on response headers such as cf-ray. They describe the network delivering the site, not the software that builds it, and they are counted in Technologies found."],
        ],
      },
    },
    {
      slug: "wordpress-theme-detector", name: "WordPress Theme and Plugin Detector", kind: "F", button: "Detect theme and plugins",
      lead: "See which WordPress theme a site uses and which plugins load on the page, read from the asset paths in its source code.",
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
      guide: {
        about: [
          "WordPress loads theme files from /wp-content/themes/ followed by the theme's folder name, and plugin files from /wp-content/plugins/ followed by the plugin's folder name. Those paths appear in the page source wherever a stylesheet, script or image is loaded. This tool fetches the page, collects every theme and plugin folder it references, and reads the theme's style.css header for its real name, version, author and parent theme.",
          "The list is what is visible on the page you enter, not a full inventory. A plugin that adds no file to that page cannot be seen, and optimisation plugins that combine or rename files can hide everything. Try an inner page such as a blog post or product page as well, since different plugins load in different places.",
        ],
        faq: [
          ["How do I find out what WordPress theme a site uses?", "Search the page source for /wp-content/themes/. The folder name after it is the theme. Its style.css file, when readable, states the theme name, author and version, and names the parent if it is a child theme."],
          ["Why are some plugins not detected?", "They do not load anything on the front end of that page, or a caching plugin has merged their files into one bundle with a neutral name. SEO, backup and security plugins are often invisible for this reason."],
          ["What is a child theme?", "A small theme that inherits everything from a parent theme and holds the site's own changes, so the parent can be updated safely. When you see two theme folders, one is usually the child and the other its parent."],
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
      guide: {
        about: [
          "Every Shopify store that uses a standard theme prints a small Shopify.theme object in its page source. It holds the name the owner gave their copy, the schema name of the theme it is based on, the theme version and a Theme Store ID. This tool fetches the store page, confirms it is Shopify, and reads that object.",
          "A Theme Store ID means the theme is sold or offered free in the official Shopify Theme Store. No ID means a custom theme or one bought elsewhere. The schema name is the reliable part: store owners rename their copies freely. Headless stores, which use Shopify only for the checkout and catalogue, have no theme to report, and the tool says so.",
        ],
        faq: [
          ["How do I find out which Shopify theme a store uses?", "View the page source and search for Shopify.theme. The schema_name value is the base theme and theme_store_id shows whether it comes from the Theme Store. This tool reads both for you."],
          ["Why is the theme name something like Copy of Live?", "That is the label the store owner gave their working copy. Look at the base theme, the schema name, for the real theme."],
          ["Can I use the same theme on my store?", "If it has a Theme Store ID, you can get it from the Shopify Theme Store. Custom themes are private to the store. Either way, the look also depends on the store's own settings, images and apps."],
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
      guide: {
        about: [
          "Squarespace sites carry clear markers: assets served from static1.squarespace.com, a comment reading This is Squarespace, and a context object in the source that states the platform version and a template ID. This tool fetches a page, confirms the platform, and reports the version family, 7.0 or 7.1, together with the template ID, the site identifier and the built-in squarespace.com address when they are present.",
          "What it can tell you depends on the version. On 7.0, each site belongs to a template family, and the source exposes that family's ID but not its name, so the tool shows the ID and says plainly that the name cannot be read. On 7.1, all sites are built on a single shared template, so there is no template name to find at all: two 7.1 sites that look alike simply chose similar settings.",
        ],
        faq: [
          ["How can I tell which Squarespace template a site uses?", "First find the version. On 7.1 there is one shared template, so the question has no answer beyond the styles used. On 7.0 the source shows a template ID, which identifies the family when you can match it to a known site."],
          ["What is the difference between Squarespace 7.0 and 7.1?", "7.0 has many template families, each with its own features and style options. 7.1 replaced them with one flexible system where every site has the same features and designs are built from sections."],
          ["Why does the tool say the version is unclear?", "The context object was missing or incomplete in the HTML our server received. That can happen on password protected or parked sites, and on pages served through an unusual setup."],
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
      guide: {
        about: [
          "A content delivery network keeps copies of a site on servers around the world, so each visitor is served from one nearby. CDNs mark their responses with headers of their own: cf-ray for Cloudflare, x-served-by for Fastly, x-amz-cf-id for Amazon CloudFront, x-vercel-id for Vercel, x-nf-request-id for Netlify, and distinctive server names for Akamai, Bunny and KeyCDN. This tool requests the page, reads those headers and names the network, with the evidence.",
          "It also shows the cache headers, which tell you whether the HTML itself was served from the CDN's cache, and lists the other hosts that scripts, styles and images load from. A result of no CDN detected means no known signature was present. Some networks can be configured to strip their headers, so it is not proof that none is used.",
        ],
        faq: [
          ["Does a CDN help SEO?", "Indirectly. It usually lowers response times, especially for visitors far from the origin server, and faster pages do better on Core Web Vitals. It does not change rankings by simply being present."],
          ["What does cache status HIT or MISS mean?", "HIT means the CDN answered from its stored copy without asking your server. MISS means it had to fetch the page from the origin. DYNAMIC or BYPASS mean the page is set not to be cached."],
          ["Why are two networks shown?", "Layers are common: a platform such as Shopify or a host such as Pantheon runs behind a CDN like Cloudflare or Fastly, and both leave headers."],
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
      guide: {
        about: [
          "The domain name system only carries ASCII letters, digits and hyphens. A name with other characters, such as münchen.de, is stored in an ASCII form called Punycode, which starts with xn--. Browsers show the readable form and send the encoded one. This converter translates in both directions, one domain per line, using the algorithm from RFC 3492, and it runs entirely in your browser.",
          "You need the Punycode form when adding an international domain to DNS records, server configuration, certificates or tools that do not accept Unicode. Decoding is useful in the other direction: a link that starts with xn-- can hide a name that imitates a well known brand with letters from another alphabet. The converter flags labels that mix Latin with Cyrillic or Greek letters for that reason.",
        ],
        faq: [
          ["What is Punycode?", "An encoding that represents Unicode text using only the letters, digits and hyphens allowed in domain names. Each encoded label is prefixed with xn-- so software knows to decode it for display."],
          ["Do international domain names work for SEO?", "Yes. Search engines index and rank them like any other domain, and show the readable form to users whose browser supports it. Use one form consistently in links and canonicals."],
          ["What is a homograph attack?", "Registering a domain that looks like another by swapping in similar letters from a different alphabet, for example a Cyrillic a for a Latin a. Decoding the Punycode and checking for mixed alphabets exposes it."],
        ],
      },
    },
  ]);
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
