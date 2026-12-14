/* SEO suite: links and authority tools. Contract in seo-suite/README.md. */
(function (PA) {
  "use strict";
  var P = PA.P, fmt = PA.fmt;
  var TEST_DOMAIN = "passivearray.com", TEST_URL = "https://passivearray.com/";
  var CRAWL_CAP = 40;

  /* ---------------------------------------------------------------- shared helpers */
  function short(s, n) { s = String(s || ""); return s.length > (n || 90) ? s.slice(0, (n || 90) - 1) + "…" : s; }
  function plural(n, w, many) { return n + " " + (n === 1 ? w : many || w + "s"); }
  function soft(p) { return p.then(function (d) { return d; }, function (e) { return { down: (e && e.message) || "The data source did not answer." }; }); }
  function bareHost(u) { try { return new URL(u).hostname.toLowerCase().replace(/^www\./, ""); } catch (e) { return ""; } }
  /* key("https://www.a.com/x/#top") -> "a.com/x": one key per page, ignoring scheme, www, fragment and trailing slash. */
  function key(u) { try { var x = new URL(u); return x.hostname.toLowerCase().replace(/^www\./, "") + x.pathname.replace(/\/+$/, "") + x.search; } catch (e) { return String(u); } }
  function noHash(u) { try { var x = new URL(u); x.hash = ""; return x.toString(); } catch (e) { return u; } }
  function onDomain(href, domain) { var h = bareHost(href); return !!h && (h === domain || h.slice(-domain.length - 1) === "." + domain); }
  function relOf(l) { return l.sponsored ? "Sponsored" : l.ugc ? "UGC" : l.nofollow ? "Nofollow" : "Followed"; }
  function isPageUrl(u) { return !/\.(jpe?g|png|gif|webp|avif|svg|ico|pdf|zip|gz|mp[34]|mov|avi|webm|css|js|json|xml|txt|csv|docx?|xlsx?|pptx?|woff2?|ttf|eot|rss|atom)(\?|$)/i.test(u); }
  function domainOf(raw) {
    var h = PA.needDomain(String(raw || "").trim().replace(/^.*@/, ""));
    return h;
  }
  function stamp(ts) { ts = String(ts || ""); return ts.length >= 8 ? ts.slice(0, 4) + "-" + ts.slice(4, 6) + "-" + ts.slice(6, 8) : ts.length >= 6 ? ts.slice(0, 4) + "-" + ts.slice(4, 6) : ts; }
  /* Links inside the main content only (no navigation, header, footer or sidebar), so site-wide menu links do not count. */
  function contentLinks(doc, base) {
    var root = doc.querySelector("main") || doc.querySelector("article") || doc.body || doc.documentElement, out = [];
    if (!root) return out;
    P.all(root, "a[href]").forEach(function (a) {
      var p = a.parentNode, skip = false;
      while (p && p !== root) { if (/^(NAV|HEADER|FOOTER|ASIDE)$/i.test(p.tagName || "")) { skip = true; break; } p = p.parentNode; }
      if (skip) return;
      var href = PA.abs((a.getAttribute("href") || "").trim(), base);
      if (href && /^https?:/i.test(href)) out.push({ href: href, text: P.txt(a) });
    });
    return out;
  }
  /* Reads a sitemap or sitemap index (following up to 3 child sitemaps) and returns { urls: [...], total, source, note }. */
  function loadSitemap(ctx, url, max) {
    return ctx.page(url, { accept: "application/xml,text/xml,*/*;q=0.5" }).then(function (pg) {
      if (pg.status !== 200) throw new Error("The sitemap at " + url + " answered " + pg.status + ". Enter the address of a sitemap that loads.");
      var sm = PA.sitemapUrls(pg.body);
      if (!sm.sitemaps.length) return { urls: sm.urls.map(function (u) { return u.loc; }), children: 0 };
      var kids = sm.sitemaps.slice(0, 3);
      return PA.pool(kids, 3, function (k) { return ctx.page(k, { accept: "application/xml,text/xml,*/*;q=0.5" }).then(function (c) { return PA.sitemapUrls(c.body).urls.map(function (u) { return u.loc; }); }); }).then(function (lists) {
        var all = [];
        lists.forEach(function (l) { if (Array.isArray(l)) all = all.concat(l); });
        return { urls: all, children: sm.sitemaps.length, read: kids.length };
      });
    }).then(function (r) {
      var urls = PA.uniq(r.urls.filter(function (u) { return /^https?:\/\//i.test(u); }));
      if (!urls.length) throw new Error("No page URLs were found in that sitemap.");
      return { urls: urls.slice(0, max || urls.length), total: urls.length, note: r.children > (r.read || 0) ? "The sitemap index lists " + r.children + " sitemaps. Only the first " + r.read + " were read." : "" };
    });
  }
  /* Breadth-first sample crawl from one page, same host only, at most cap pages fetched, 4 at a time.
     Resolves to { nodes: { key: { url, depth, parent, fetched, status, title, out, inlinks, error } }, order: [keys], fetched, capped }. */
  function crawl(ctx, start, cap) {
    var host = bareHost(start), nodes = {}, order = [], fetched = 0, queue = [];
    var add = function (url, depth, parent) { var k = key(url); if (nodes[k]) { nodes[k].inlinks++; return; } nodes[k] = { url: noHash(url), depth: depth, parent: parent, fetched: false, inlinks: parent ? 1 : 0, out: 0, status: "", title: "" }; order.push(k); queue.push(k); };
    add(start, 0, "");
    function level() {
      if (!queue.length || fetched >= cap) return Promise.resolve();
      var batch = queue.splice(0, Math.min(queue.length, cap - fetched));
      fetched += batch.length;
      return PA.pool(batch, 4, function (k) {
        var n = nodes[k];
        return ctx.page(n.url).then(function (pg) {
          n.fetched = true; n.status = pg.status;
          ctx.progress("Crawled " + order.filter(function (x) { return nodes[x].fetched; }).length + " pages");
          if (key(pg.url) !== k) { n.redirect = pg.url; if (bareHost(pg.url) !== host) return; if (!nodes[key(pg.url)]) nodes[key(pg.url)] = n; }
          if (!pg.doc) return;
          n.title = P.title(pg.doc); n.noindex = P.robots(pg.doc, pg.headers).noindex;
          var seen = {};
          P.links(pg.doc, pg.url).forEach(function (l) {
            if (bareHost(l.href) !== host || !isPageUrl(l.href)) return;
            var lk = key(l.href);
            if (lk === k || seen[lk]) return;
            seen[lk] = 1; n.out++;
            add(l.href, n.depth + 1, n.url);
          });
        }).catch(function (e) { n.fetched = true; n.error = e && e.message || "Could not be loaded."; n.status = "Error"; });
      }).then(level);
    }
    return level().then(function () { return { nodes: nodes, order: order, fetched: order.filter(function (k) { return nodes[k].fetched; }).length, capped: queue.length > 0 }; });
  }
  var SAMPLE_NOTE = "This is a sample crawl of up to " + CRAWL_CAP + " pages, made for small sites. It reads the HTML each page sends and does not run JavaScript, so links added by scripts are not seen.";

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  /* Summarises a Tranco reply (or a soft failure) into { latest, latestDate, best, worst, oldest, days, rows, down }. */
  function trancoFacts(d) {
    if (!d || d.down) return { down: (d && d.down) || "No answer.", rows: [] };
    var rows = (d.ranks || []).filter(function (r) { return r && r.rank > 0; }).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    if (!rows.length) return { rows: [] };
    var ranks = rows.map(function (r) { return r.rank; });
    return { latest: rows[0].rank, latestDate: rows[0].date, best: Math.min.apply(null, ranks), worst: Math.max.apply(null, ranks), oldest: rows[rows.length - 1].rank, days: rows.length, rows: rows };
  }
  function trancoBlock(domain, t) {
    if (t.down) return { title: "Tranco popularity rank", text: "The Tranco list did not answer just now (" + t.down + "). It allows about one lookup a second, so wait a moment and run the check again." };
    if (!t.latest) return { title: "Tranco popularity rank", text: domain + " is not in the Tranco list of the one million most visited sites. Most small and medium sites are not, so this is the usual result and not a fault." };
    return { title: "Tranco rank by day (lower is better)", csv: "tranco-rank.csv", table: { head: ["Date", "Rank"], rows: t.rows.map(function (r) { return [r.date, fmt(r.rank)]; }) } };
  }
  function waybackDown(msg) { return [{ verdict: ["warn", "Archive not answering", "The Wayback Machine is slow or unavailable right now, which happens often at busy times. Nothing is wrong with the address you entered. Wait a minute and try again."] }, { note: "Reported by the source: " + msg }]; }

  var ANCHOR_SAMPLE = ["Anchor,Referring page URL,Type", "Acme,https://blog.example.com/tools-we-use/,text", "Acme project tools,https://news.example.org/startups/,text", "project management software,https://directory.example.net/software/,text", "project management software,https://links.example.info/page-7/,text", "best project management software for small teams,https://reviews.example.com/top-10/,text", "https://www.acme.example/,https://forum.example.org/thread/812/,text", "acme.example,https://wiki.example.org/list-of-tools/,text", "click here,https://blog.example.net/roundup/,text", "this website,https://personal.example.com/links/,text", ",https://partner.example.com/,image", "Acme,https://podcast.example.fm/episode-41/,text", "how we plan our sprints,https://engineering.example.io/blog/sprints/,text"].join("\n");

  PA.add("links", [
    {
      slug: "live-backlink-checker", name: "Live Backlink Checker", kind: "F", button: "Check backlinks",
      lead: "Paste the pages that should link to your site and confirm each link is still live, with its anchor text and rel attribute.",
      fields: [
        { id: "domain", label: "Your domain", type: "text", placeholder: "yoursite.com" },
        { id: "urls", label: "Pages that should link to you", hint: "one per line, up to 25", type: "textarea", rows: 6, placeholder: "https://partner.com/resources/\nhttps://blog.example.com/review/" },
      ],
      test: { domain: TEST_DOMAIN, urls: TEST_URL + "\nhttps://example.com/" },
      run: function (v, ctx) {
        var domain = domainOf(v.domain), urls = PA.urlList(v.urls, 25), done = 0;
        return PA.pool(urls, 4, function (u) {
          return PA.getPage(ctx, u).then(function (pg) {
            ctx.progress("Checked " + (++done) + " of " + urls.length);
            var links = P.links(pg.doc, pg.url).filter(function (l) { return onDomain(l.href, domain); }), r = P.robots(pg.doc, pg.headers);
            var followed = links.filter(function (l) { return relOf(l) === "Followed"; }), best = followed[0] || links[0];
            return { url: pg.url, status: pg.status, links: links, best: best, followed: followed.length, noindex: r.noindex, pageNofollow: r.nofollow, mention: !links.length && (pg.body || "").toLowerCase().indexOf(domain) > -1, moved: pg.chain.length > 1 };
          });
        }).then(function (rows) {
          var state = function (r) { return r.error ? "Error" : r.status >= 400 ? "Page error" : !r.links.length ? "No link" : r.pageNofollow || !r.followed ? "Nofollow" : "Live"; };
          var n = function (s) { return rows.filter(function (r) { return state(r) === s; }).length; };
          var badge = { Live: "ok", Nofollow: "warn", "No link": "bad", "Page error": "bad", Error: "bad" };
          return [
            { stats: [["Pages checked", rows.length], ["Live and followed", n("Live")], ["Linked, not followed", n("Nofollow")], ["Link missing", n("No link")], ["Page errors", n("Page error") + n("Error")]] },
            { verdict: n("Live") === rows.length ? ["ok", "All live", "Every page still links to " + domain + " with a followed link."] : n("No link") + n("Page error") + n("Error") ? ["bad", "Links lost", (n("No link") + n("Page error") + n("Error")) + " of " + rows.length + " pages no longer give you a working link."] : ["warn", "Check the rel values", "Every page links to you, but " + n("Nofollow") + " of the links are not followed."] },
            { title: "Backlink status", csv: "backlink-check.csv", table: { head: ["Page", "Result", "Anchor text", "Rel", "Links to", "Page status", "Page indexable"], rows: rows.map(function (r, i) {
              var s = state(r);
              if (r.error) return [{ href: urls[i], text: short(urls[i], 60) }, { badge: "bad", text: "Error" }, r.error, "", "", "", ""];
              return [{ href: r.url, text: short(r.url, 60) }, { badge: badge[s], text: s }, r.best ? r.best.text || "(no text)" : r.mention ? "Your domain is mentioned in the page, but not as a link" : "", r.best ? relOf(r.best) + (r.pageNofollow ? " (page is nofollow)" : "") + (r.links.length > 1 ? ", " + r.links.length + " links" : "") : "", r.best ? { href: r.best.href, text: short(r.best.href, 50) } : "", r.status + (r.moved ? " after redirect" : ""), r.noindex ? "No (noindex)" : "Yes"];
            }) } },
            rows.some(function (r) { return !r.error && r.links.length && r.noindex; }) ? { note: "A link on a noindex page counts for little: search engines tend to stop following links on pages they keep out of the index." } : null,
            { note: "The check reads the HTML each page sends. A link that is added by JavaScript after the page loads will show as missing here." },
          ];
        });
      },
      guide: {
        about: [
          "Backlinks disappear: pages are rewritten, sites are redesigned, a followed link is quietly changed to nofollow. This tool takes a list of pages that are supposed to link to you, fetches each one and looks for a link to your domain. For every page it reports whether the link is there, its anchor text, whether it is followed, nofollow, sponsored or UGC, the page's status code and whether the page itself is set to noindex.",
          "It verifies links you already know about. It does not discover new backlinks, which needs a crawl of the whole web. Use it on the links you earned or paid for, such as guest posts, directory listings and partner pages, with the list taken from your outreach records or from the links report in Google Search Console. It checks up to 25 pages per run.",
        ],
        faq: [
          ["Can this tool find all the backlinks to my site?", "No. It checks pages you give it. For discovery, use the links report in Google Search Console, which is free and lists the sites Google has seen linking to you."],
          ["What does a nofollow result mean?", "The link exists, but its rel attribute, or the page's robots tag, asks search engines not to pass ranking credit through it. It can still send visitors."],
          ["Why does it say no link when I can see the link in my browser?", "The link is probably inserted by JavaScript, or the page shows different content to our server. View the page source and search for your domain to confirm."],
        ],
      },
    },
    {
      slug: "reciprocal-link-checker", name: "Reciprocal Link Checker", kind: "F", button: "Check link exchange",
      lead: "Check whether partner pages link back to your site, and whether your page still links to them, in one side by side table.",
      fields: [
        { id: "mine", label: "Your page that links to your partners", type: "url", placeholder: "https://yoursite.com/partners/" },
        { id: "partners", label: "Partner pages that should link back", hint: "one per line, up to 10", type: "textarea", rows: 5, placeholder: "https://partner.com/links/\nhttps://another.org/friends/" },
      ],
      test: { mine: TEST_URL, partners: "https://example.com/" },
      run: function (v, ctx) {
        var mineUrl = PA.needUrl(v.mine, "the address of your page"), myDomain = PA.rootDomain(mineUrl), partners = PA.urlList(v.partners, 10), done = 0;
        return Promise.all([soft(PA.getPage(ctx, mineUrl)), PA.pool(partners, 4, function (u) { return PA.getPage(ctx, u).then(function (pg) { ctx.progress("Checked " + (++done) + " of " + partners.length); return pg; }); })]).then(function (res) {
          var mine = res[0], pages = res[1];
          if (mine.down) throw new Error("Your page could not be loaded: " + mine.down);
          var myLinks = P.links(mine.doc, mine.url);
          var rows = pages.map(function (pg, i) {
            var pd = PA.rootDomain(partners[i]), out = myLinks.filter(function (l) { return onDomain(l.href, pd); })[0];
            if (pg.error) return { url: partners[i], pd: pd, error: pg.error, out: out };
            var back = P.links(pg.doc, pg.url).filter(function (l) { return onDomain(l.href, myDomain); });
            return { url: pg.url, pd: pd, status: pg.status, out: out, back: back.filter(function (l) { return relOf(l) === "Followed"; })[0] || back[0], noindex: P.robots(pg.doc, pg.headers).noindex };
          });
          var state = function (r) { return r.error ? "Could not check" : r.back && r.out ? "Reciprocal" : r.out ? "You link, they do not" : r.back ? "They link, you do not" : "No links either way"; };
          var n = function (s) { return rows.filter(function (r) { return state(r) === s; }).length; };
          var badge = { Reciprocal: "ok", "You link, they do not": "bad", "They link, you do not": "warn", "No links either way": "warn", "Could not check": "warn" };
          var cell = function (l) { return l ? "Yes: \"" + short(l.text || "(no text)", 40) + "\", " + relOf(l).toLowerCase() : "No"; };
          return [
            { stats: [["Partners checked", rows.length], ["Reciprocal", n("Reciprocal")], ["Not linking back", n("You link, they do not")], ["You do not link", n("They link, you do not")]] },
            n("You link, they do not") ? { verdict: ["bad", "Missing links back", plural(n("You link, they do not"), "partner") + " that you link to " + (n("You link, they do not") === 1 ? "does" : "do") + " not link back from the page you gave."] } : { verdict: n("Reciprocal") === rows.length ? ["ok", "All reciprocal", "Every partner page links back to " + myDomain + "."] : ["warn", "Mixed", "No partner is taking a link without returning one, but not every pair is complete."] },
            { title: "Link exchange status", csv: "reciprocal-links.csv", table: { head: ["Partner page", "Result", "They link to you", "You link to them", "Partner page status"], rows: rows.map(function (r) { var s = state(r); return [{ href: r.url, text: short(r.url, 60) }, { badge: badge[s], text: s }, r.error ? r.error : cell(r.back), cell(r.out), r.error ? "Error" : r.status + (r.noindex ? ", noindex" : "")]; }) } },
            { note: "\"You link to them\" looks for any link from your page to the partner's domain. \"They link to you\" looks for any link from the partner page to " + myDomain + ". Links added by JavaScript are not seen." },
          ];
        });
      },
      guide: {
        about: [
          "A reciprocal link is an exchange: you link to a site and it links to you. This tool checks both halves. It loads your page and looks for a link to each partner's domain, then loads each partner page and looks for a link back to yours, showing the anchor text and whether each link is followed. Partners that take your link without returning one stand out in red.",
          "Natural reciprocal links between related sites are common and harmless. Google's spam policies do warn against excessive link exchanges arranged purely for ranking, so keep exchanges to sites your visitors would thank you for. The tool checks the specific pages you enter, up to 10 partners per run, and does not search the rest of either site.",
        ],
        faq: [
          ["Are reciprocal links bad for SEO?", "Not in themselves. Sites in the same field link to each other all the time. What Google's guidelines call out is exchanging links at scale, or with unrelated sites, only to manipulate rankings."],
          ["The partner links to me from a different page. Why does it say no?", "Only the page you enter is read. Put the exact address of the page where the link should be."],
          ["Does it matter if the link back is nofollow?", "A nofollow link asks search engines not to pass ranking credit, so the exchange is uneven if yours is followed. The table shows the rel value of both links so you can raise it with the partner."],
        ],
      },
    },
    {
      slug: "internal-link-finder", name: "Internal Link Finder", kind: "F", button: "Find link opportunities",
      lead: "Scan your pages for mentions of a keyword that do not yet link to the page you want to rank, and see the sentence to link from.",
      fields: [
        { id: "source", label: "Sitemap URL, or a list of page URLs", hint: "the first 30 pages are scanned", type: "textarea", rows: 4, placeholder: "https://example.com/sitemap.xml" },
        { id: "kw", label: "Keyword or phrase to look for", type: "text", half: true, placeholder: "e.g. email marketing" },
        { id: "target", label: "Page the links should point to", type: "url", half: true, placeholder: "https://example.com/email-marketing/" },
      ],
      test: { source: "https://passivearray.com/sitemap.xml", kw: "creator tools", target: "https://passivearray.com/pricing/" },
      run: function (v, ctx) {
        var kw = String(v.kw || "").trim().toLowerCase().replace(/\s+/g, " ");
        if (!kw) throw new Error("Enter the keyword or phrase to look for.");
        var target = PA.needUrl(v.target, "the page the links should point to"), tk = key(target), lines = PA.lines(v.source);
        if (!lines.length) throw new Error("Enter a sitemap URL, or paste page URLs one per line.");
        var first = PA.url(lines[0]), isMap = lines.length === 1 && first && /\.xml(\.gz)?$|sitemap/i.test(first.pathname);
        var getUrls = isMap ? loadSitemap(ctx, first.toString(), 0) : Promise.resolve().then(function () { var u = PA.urlList(v.source); return { urls: u, total: u.length, note: "" }; });
        var re = new RegExp("(^|[^\\p{L}\\p{N}])" + kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+") + "(?![\\p{L}\\p{N}])", "iu");
        return getUrls.then(function (sm) {
          var urls = sm.urls.filter(function (u) { return key(u) !== tk && isPageUrl(u); }).slice(0, 30), done = 0;
          if (!urls.length) throw new Error("There are no pages to scan apart from the target page itself.");
          return PA.pool(urls, 4, function (u) {
            return ctx.page(u).then(function (pg) {
              ctx.progress("Scanned " + (++done) + " of " + urls.length);
              if (!pg.doc || pg.status !== 200) return { url: u, skip: "Status " + pg.status };
              var text = P.mainText(pg.doc), hits = PA.sentences(text).filter(function (s) { return re.test(s); });
              var links = contentLinks(pg.doc, pg.url), linked = links.some(function (l) { return key(l.href) === tk; }), anywhere = P.links(pg.doc, pg.url).some(function (l) { return key(l.href) === tk; });
              return { url: pg.url, title: P.title(pg.doc), hits: hits, linked: linked, anywhere: anywhere };
            });
          }).then(function (rows) {
            var ok = rows.filter(function (r) { return !r.error && !r.skip; }), opp = ok.filter(function (r) { return r.hits.length && !r.linked; }), already = ok.filter(function (r) { return r.linked; });
            var failed = rows.length - ok.length;
            return [
              { stats: [["Pages scanned", ok.length], ["Link opportunities", opp.length], ["Already link in the content", already.length], ["Mention the keyword", ok.filter(function (r) { return r.hits.length; }).length]] },
              { verdict: opp.length ? ["ok", plural(opp.length, "opportunity", "opportunities"), plural(opp.length, "page") + " mention \"" + kw + "\" in the main content without linking to the target page."] : ["warn", "None found", "No scanned page mentions \"" + kw + "\" without already linking to the target. Try a shorter phrase or a related term."] },
              { title: "Pages to add a link from", csv: "internal-link-opportunities.csv", empty: "No opportunities in the pages scanned.", table: { head: ["Page", "Mentions", "Sentence to link from", "Note"], rows: opp.sort(function (a, b) { return b.hits.length - a.hits.length; }).map(function (r) { return [{ href: r.url, text: short(r.title || r.url, 60) }, r.hits.length, short(r.hits[0], 260), r.anywhere ? "Links to the target only from the menu, header or footer" : ""]; }) } },
              already.length ? { title: "Pages that already link to the target", table: { head: ["Page", "Mentions of the keyword"], rows: already.map(function (r) { return [{ href: r.url, text: short(r.title || r.url, 70) }, r.hits.length]; }) } } : null,
              sm.total > 30 || failed || sm.note ? { note: [sm.total > 30 ? "The source lists " + fmt(sm.total) + " pages and the first 30 were scanned. Paste a specific list of URLs to scan others." : "", failed ? plural(failed, "page") + " could not be read." : "", sm.note].filter(Boolean).join(" ") } : null,
              { note: "Only the main content is searched: text in menus, headers, footers and sidebars is ignored, and so are links there. Text loaded by JavaScript is not seen." },
            ];
          });
        });
      },
      guide: {
        about: [
          "The easiest internal links to add are the ones your content is already asking for: a page that mentions a topic you have a dedicated page about, without linking to it. This tool reads your sitemap, or a list of URLs you paste, fetches up to 30 pages and searches the main content of each for your keyword. It lists the pages that mention it but do not link to your target page, with the sentence where the link would fit.",
          "It deliberately ignores navigation, headers, footers and sidebars. A menu link that appears on every page is not the same as a link placed in the body text, and a page that reaches the target only through the menu is still shown as an opportunity, with a note. The scan covers 30 pages per run, so on a larger site paste the URLs of the section you care about.",
        ],
        how: ["Enter your sitemap address, or paste the URLs of the pages to scan.", "Type the phrase readers would expect to be a link, and the address of the page it should lead to.", "Open each page listed and turn the quoted mention into a link."],
        faq: [
          ["Why do internal links matter for SEO?", "They help search engines find pages, show which pages you consider important, and tell them what a page is about through the anchor text. They also keep visitors moving through the site."],
          ["How many internal links should point to a page?", "There is no set number. Important pages should be linked from several relevant pages, with descriptive anchor text, and no page you want indexed should rely on the sitemap alone."],
          ["Should I use the exact keyword as anchor text every time?", "For internal links, clear descriptive anchors are fine and some repetition is natural. Vary the wording where the sentence calls for it so links read well."],
        ],
      },
    },
    {
      slug: "orphan-page-finder", name: "Orphan Page Finder", kind: "F", button: "Find orphan pages",
      lead: "Compare a small site's sitemap with its internal links and list the pages that no other page links to.",
      fields: [{ id: "sitemap", label: "Sitemap URL or domain", hint: "small sites: up to " + CRAWL_CAP + " pages are fetched", type: "text", placeholder: "https://example.com/sitemap.xml" }],
      test: { sitemap: "https://passivearray.com/sitemap-core.xml" },
      run: function (v, ctx) {
        var u = PA.url(v.sitemap);
        if (!u) throw new Error(String(v.sitemap || "").trim() ? "That does not look like a web address. Enter a sitemap URL or a domain." : "Enter a sitemap URL or a domain first.");
        var smUrl = /\.xml(\.gz)?$|sitemap/i.test(u.pathname) ? u.toString() : u.origin + "/sitemap.xml", home = u.origin + "/", host = bareHost(home);
        return loadSitemap(ctx, smUrl, 0).then(function (sm) {
          var listed = sm.urls.filter(function (x) { return bareHost(x) === host; }), keys = {};
          listed.forEach(function (x) { keys[key(x)] = x; });
          var toFetch = PA.uniq([home].concat(listed.filter(isPageUrl))).filter(function (x, i, a) { return a.findIndex(function (y) { return key(y) === key(x); }) === i; }).slice(0, CRAWL_CAP), done = 0;
          var inlinks = {}, fetched = {};
          return PA.pool(toFetch, 4, function (pageUrl) {
            return ctx.page(pageUrl).then(function (pg) {
              ctx.progress("Read " + (++done) + " of " + toFetch.length + " pages");
              fetched[key(pageUrl)] = pg.status;
              if (!pg.doc) return;
              var from = key(pg.url), seen = {};
              P.links(pg.doc, pg.url).forEach(function (l) { var k = key(l.href); if (bareHost(l.href) !== host || k === from || k === key(pageUrl) || seen[k]) return; seen[k] = 1; (inlinks[k] = inlinks[k] || []).push(pg.url); });
            });
          }).then(function (res) {
            var failed = res.filter(function (r) { return r && r.error; }).length, complete = listed.length + 1 <= CRAWL_CAP || toFetch.length >= listed.filter(isPageUrl).length;
            var homeKey = key(home), orphans = listed.filter(function (x) { return key(x) !== homeKey && !inlinks[key(x)]; });
            var weak = listed.filter(function (x) { return key(x) !== homeKey && inlinks[key(x)] && inlinks[key(x)].length === 1; });
            var extra = Object.keys(inlinks).filter(function (k) { return !keys[k] && k !== homeKey; });
            return [
              { stats: [["URLs in sitemap", fmt(listed.length)], ["Pages read", toFetch.length - failed], [complete ? "Orphan pages" : "Possible orphans", orphans.length], ["Linked from one page only", weak.length]] },
              { verdict: !orphans.length ? ["ok", "No orphans found", complete ? "Every sitemap URL is linked from at least one other page." : "Every sitemap URL is linked from at least one of the " + toFetch.length + " pages read."] : complete ? ["warn", plural(orphans.length, "orphan page"), plural(orphans.length, "sitemap URL") + " " + (orphans.length === 1 ? "is" : "are") + " not linked from any other page on the site."] : ["warn", plural(orphans.length, "possible orphan"), "These sitemap URLs are not linked from the " + toFetch.length + " pages that were read. The site has more pages than this tool reads, so some may be linked from pages it did not see."] },
              { title: complete ? "Orphan pages" : "Possible orphan pages", csv: "orphan-pages.csv", empty: "None.", table: { head: ["URL", "Status when read"], rows: orphans.slice(0, 500).map(function (x) { return [{ href: x, text: short(x, 90) }, fetched[key(x)] != null ? fetched[key(x)] : "Not read"]; }) } },
              weak.length ? { title: "Linked from only one page", table: { head: ["URL", "Linked from"], rows: weak.slice(0, 200).map(function (x) { return [{ href: x, text: short(x, 70) }, { href: inlinks[key(x)][0], text: short(inlinks[key(x)][0], 60) }]; }) } } : null,
              extra.length ? { note: plural(extra.length, "internal URL") + " linked on the site " + (extra.length === 1 ? "is" : "are") + " not in the sitemap that was read. If they should be indexed and are not listed in another sitemap, add them." } : null,
              sm.note ? { note: sm.note } : null,
              { note: SAMPLE_NOTE + " Here it reads the homepage and the first sitemap pages, up to " + CRAWL_CAP + " in total." },
            ];
          });
        });
      },
      guide: {
        about: [
          "An orphan page is a page that no other page on the site links to. Visitors cannot reach it by clicking, and search engines, which find pages mainly by following links, may crawl it rarely or treat it as unimportant even when it sits in the sitemap. This tool reads your sitemap, fetches the homepage and the pages listed, collects every internal link on them, and reports the sitemap URLs that received no link at all.",
          "It is built for small sites. It fetches at most " + CRAWL_CAP + " pages per run, so on a site of that size or smaller the answer is complete. On a larger site the result is a sample: the pages listed are possible orphans, since a link may exist on a page that was not read, and the tool labels them that way. It is not a full site crawler, and links added by JavaScript are not seen.",
        ],
        faq: [
          ["How do I fix an orphan page?", "Link to it from a relevant page: a parent category, a related article, or a hub page. If the page is no longer wanted, remove it from the sitemap and redirect or delete it."],
          ["Can an orphan page still be indexed?", "Yes, if search engines know the URL from the sitemap or an external link. Without internal links it tends to be crawled less often and to rank poorly, because nothing on the site vouches for it."],
          ["Why does it say possible orphans?", "Your sitemap lists more pages than the tool reads in one run. A page with no link from the pages read may still be linked from one that was not, so check those by hand or with a full crawler."],
        ],
      },
    },
    {
      slug: "click-depth-checker", name: "Click Depth Checker", kind: "F", button: "Measure click depth",
      lead: "Crawl a small site from its homepage and see how many clicks away each page is, or how deep one specific page sits.",
      fields: [
        { id: "start", label: "Homepage", hint: "small sites: up to " + CRAWL_CAP + " pages are crawled", type: "url", half: true, placeholder: "https://example.com/" },
        { id: "target", label: "Page to locate", hint: "optional", type: "url", half: true, placeholder: "https://example.com/blog/post/" },
      ],
      test: { start: TEST_URL, target: "https://passivearray.com/pricing/" },
      run: function (v, ctx) {
        var start = PA.needUrl(v.start, "the homepage address"), target = String(v.target || "").trim() ? PA.needUrl(v.target) : "";
        if (target && bareHost(target) !== bareHost(start)) throw new Error("The page to locate must be on the same site as the homepage.");
        return crawl(ctx, start, CRAWL_CAP).then(function (c) {
          var list = c.order.map(function (k) { return c.nodes[k]; }), home = list[0];
          if (home.error) throw new Error("The homepage could not be loaded: " + home.error);
          var byDepth = {}, max = 0;
          list.forEach(function (n) { byDepth[n.depth] = (byDepth[n.depth] || 0) + 1; if (n.depth > max) max = n.depth; });
          var deep = list.filter(function (n) { return n.depth > 3; }).length, t = target ? c.nodes[key(target)] : null, path = [];
          if (t) { var cur = t, guard = 0; while (cur && guard++ < 20) { path.unshift(cur.url); cur = cur.parent ? c.nodes[key(cur.parent)] : null; } }
          var bars = [];
          for (var d = 0; d <= max; d++) bars.push([d === 0 ? "Homepage" : plural(d, "click") + " away", byDepth[d] || 0]);
          return [
            { stats: [["Pages found", list.length], ["Pages crawled", c.fetched], ["Deepest level found", max], ["More than 3 clicks deep", deep]] },
            target ? { verdict: t ? (t.depth <= 3 ? ["ok", plural(t.depth, "click") + " from the homepage", "The page is " + plural(t.depth, "click") + " away, which is easy for visitors and crawlers to reach."] : ["warn", plural(t.depth, "click") + " from the homepage", "The page is more than three clicks deep. Link to it from a page closer to the homepage."]) : ["warn", "Not reached", c.capped ? "The page was not found within the " + c.fetched + " pages crawled. It may be deeper in the site, or not linked at all." : "The crawl covered every page it could reach and none of them links to this page. It may be an orphan page."] } : null,
            t && path.length > 1 ? { title: "Shortest path found", table: { head: ["Step", "Page"], rows: path.map(function (p, i) { return [i === 0 ? "Start" : "Click " + i, { href: p, text: short(p, 90) }]; }) } } : null,
            { title: "Pages by click depth", bars: bars },
            { title: "All pages found", csv: "click-depth.csv", table: { head: ["Depth", "URL", "Title", "Status", "Reached from", "Internal links out"], rows: list.map(function (n) { return [n.depth, { href: n.url, text: short(n.url, 70) }, short(n.title, 60), n.fetched ? String(n.status) + (n.redirect ? " (redirects)" : "") : "Not crawled", n.parent ? short(n.parent.replace(/^https?:\/\//, ""), 40) : "", n.fetched ? n.out : ""]; }) } },
            c.capped ? { note: "The crawl stopped at " + CRAWL_CAP + " pages with more still queued, so deeper levels are incomplete. Pages marked Not crawled were found as links, and their depth is still correct for the path found." } : null,
            { note: SAMPLE_NOTE },
          ];
        });
      },
      guide: {
        about: [
          "Click depth is the smallest number of clicks needed to get from the homepage to a page by following links. Pages close to the homepage are found sooner by crawlers and are usually treated as more important. Pages buried five or six levels down are crawled less often. This tool starts at your homepage, follows internal links level by level, and records the depth at which each page is first found.",
          "It is a sample crawl for small sites, not a full crawler: it fetches at most " + CRAWL_CAP + " pages, four at a time, and stops. On a site within that size you get every page and its true depth. On a larger site you get the top levels, which is where depth problems are decided anyway. Enter a specific page to see its depth and the shortest path the crawl found to it.",
        ],
        faq: [
          ["What is a good click depth?", "A common guideline is to keep important pages within three clicks of the homepage. It is a rule of thumb, not a search engine rule, and it gets harder to meet as a site grows."],
          ["How do I reduce click depth?", "Link to deep pages from higher up: add them to category or hub pages, link related articles to each other, use breadcrumbs, and show recent or popular pages on the homepage."],
          ["Why is my page not reached?", "Either no crawled page links to it, the link is created by JavaScript, or the crawl hit its page limit before getting that far. The result says which of these is likely."],
        ],
      },
    },
    {
      slug: "domain-rank-checker", name: "Domain Rank Checker", kind: "A", button: "Check domain rank",
      lead: "Check the Open PageRank authority score of a domain, a 0 to 10 measure built from links, plus its rank among the most visited sites.",
      fields: [{ id: "domain", label: "Domain", type: "text", placeholder: "example.com" }],
      test: { domain: "wordpress.org" },
      run: function (v, ctx) {
        var domain = PA.rootDomain(domainOf(v.domain));
        return Promise.all([soft(ctx.up("opr", { domains: domain })), soft(ctx.up("tranco", { domain: domain }))]).then(function (res) {
          var o = res[0], t = trancoFacts(res[1]), out = [], r = o.ok && (o.results || [])[0];
          if (r && r.found && r.score != null) {
            out.push({ stats: [["Open PageRank", r.score.toFixed(2) + " / 10"], ["Rounded score", r.integer != null ? r.integer : Math.round(r.score)], ["Global rank by score", r.rank ? "#" + fmt(r.rank) : "Not ranked"], ["Tranco popularity rank", t.latest ? "#" + fmt(t.latest) : "Not in top million"]] });
            out.push({ verdict: r.score >= 6 ? ["ok", "Strong", domain + " scores " + r.score.toFixed(2) + " of 10. Few sites reach this level of link authority."] : r.score >= 3.5 ? ["ok", "Established", domain + " scores " + r.score.toFixed(2) + " of 10, typical of an established site with links from many other sites."] : ["warn", "Low", domain + " scores " + r.score.toFixed(2) + " of 10, which is normal for new and small sites with few links pointing to them."] });
          } else {
            out.push({ verdict: o.code === "no_key" ? ["warn", "Authority score unavailable", o.error + " The popularity rank below is shown in its place."] : o.down ? ["warn", "Authority score unavailable", "The Open PageRank service did not answer: " + o.down + " The popularity rank below is shown in its place."] : ["warn", "No score on record", "Open PageRank has no score for " + domain + ". New sites and sites with very few links are often missing from its data."] });
            out.push({ stats: [["Open PageRank", "Not available"], ["Tranco popularity rank", t.latest ? "#" + fmt(t.latest) : t.down ? "Not available" : "Not in top million"], ["Best recent rank", t.best ? "#" + fmt(t.best) : "None"]] });
          }
          out.push(trancoBlock(domain, t));
          out.push({ note: "Open PageRank is calculated from links found in open web crawl data. It is an independent estimate, not a Google metric, and it differs from the scores of paid SEO tools." });
          return out;
        });
      },
      guide: {
        about: [
          "A domain rank is an estimate of how much authority a site has earned from other sites linking to it. This tool reports the Open PageRank score, a 0 to 10 figure worked out from the links found in open crawls of the web, in the spirit of the original PageRank idea: a link from a strong site counts for more than a link from a weak one. Alongside it you get the domain's position in the Tranco list of the most visited sites.",
          "Treat the score as a rough comparison between sites, not as a target. It is not a Google metric and Google does not use it. It will not match Domain Authority, Domain Rating or any other vendor's number, since each is built from a different crawl. When the authority score is not available on this site, the tool still shows the Tranco popularity rank so the lookup returns something useful.",
        ],
        faq: [
          ["Is this the same as Domain Authority?", "No. Domain Authority is Moz's metric and Domain Rating is Ahrefs's. Open PageRank is a separate, free score built on open crawl data. All of them estimate link strength, and none of them is used by Google."],
          ["What is a good domain rank?", "It depends on who you compete with. Compare your score with the sites that rank for the searches you want. A score a little below theirs can be overcome with better pages. A large gap means links will matter."],
          ["How do I raise my score?", "Earn links from relevant, well regarded sites: publish things worth citing, get listed where your industry looks, and build relationships. Scores move slowly, over months."],
        ],
      },
    },
    {
      slug: "bulk-domain-rank-checker", name: "Bulk Domain Rank Checker", kind: "A", button: "Check domains",
      lead: "Compare the Open PageRank authority score of up to 25 domains at once and download the table as a CSV.",
      fields: [{ id: "domains", label: "Domains", hint: "one per line, up to 25", type: "textarea", rows: 6, placeholder: "example.com\ncompetitor.com" }],
      test: { domains: "wordpress.org\n" + TEST_DOMAIN },
      run: function (v, ctx) {
        var list = PA.uniq(PA.lines(v.domains).map(function (l) { var h = PA.host(l.split(/[\s,]+/)[0]); return h ? PA.rootDomain(h) : ""; }).filter(Boolean));
        if (!list.length) throw new Error("Enter at least one domain, one per line.");
        if (list.length > 25) throw new Error("That is " + list.length + " domains. This tool checks up to 25 at a time, so split the list.");
        return soft(ctx.up("opr", { domains: list.join(",") })).then(function (o) {
          if (o.ok) {
            var by = {};
            (o.results || []).forEach(function (r) { by[String(r.domain).toLowerCase()] = r; });
            var rows = list.map(function (d) { var r = by[d]; return { d: d, score: r && r.found && r.score != null ? r.score : null, rank: r && r.rank ? r.rank : null }; }).sort(function (a, b) { return (b.score == null ? -1 : b.score) - (a.score == null ? -1 : a.score); });
            var scored = rows.filter(function (r) { return r.score != null; });
            return [
              { stats: [["Domains checked", rows.length], ["With a score", scored.length], ["Highest", scored.length ? scored[0].score.toFixed(2) : "None", scored.length ? scored[0].d : ""], ["Average", scored.length ? (scored.reduce(function (a, r) { return a + r.score; }, 0) / scored.length).toFixed(2) : "None"]] },
              { title: "Open PageRank by domain", bars: scored.map(function (r) { return [r.d, r.score, r.score.toFixed(2)]; }) },
              { title: "Scores", csv: "domain-rank.csv", table: { head: ["Domain", "Open PageRank (0 to 10)", "Global rank by score"], rows: rows.map(function (r) { return [r.d, r.score == null ? "No score on record" : r.score.toFixed(2), r.rank ? fmt(r.rank) : ""]; }) } },
              { note: "Open PageRank is an independent estimate built from open web crawl data. It is not a Google metric." },
            ];
          }
          /* Fallback: Tranco popularity rank, one domain at a time because that service allows about one request a second. */
          var sub = list.slice(0, 8), facts = [], chain = Promise.resolve();
          sub.forEach(function (d, i) { chain = chain.then(function () { ctx.progress("Looking up popularity rank " + (i + 1) + " of " + sub.length); return soft(ctx.up("tranco", { domain: d })); }).then(function (t) { facts.push(trancoFacts(t)); return i < sub.length - 1 ? wait(1100) : null; }); });
          return chain.then(function () {
            var rows = sub.map(function (d, i) { return { d: d, t: facts[i] }; }).sort(function (a, b) { return (a.t.latest || 1e9) - (b.t.latest || 1e9); });
            return [
              { verdict: ["warn", "Authority score unavailable", (o.code === "no_key" ? o.error : "The Open PageRank service did not answer: " + o.down) + " The Tranco popularity rank is shown in its place."] },
              { stats: [["Domains checked", sub.length], ["In the top million", rows.filter(function (r) { return r.t.latest; }).length], ["Best ranked", rows[0].t.latest ? rows[0].d : "None", rows[0].t.latest ? "#" + fmt(rows[0].t.latest) : ""]] },
              { title: "Tranco popularity rank", csv: "domain-popularity-rank.csv", table: { head: ["Domain", "Latest rank", "Best recent rank", "Days listed"], rows: rows.map(function (r) { return [r.d, r.t.down ? "Lookup failed, try again" : r.t.latest ? fmt(r.t.latest) : "Not in the top million", r.t.best ? fmt(r.t.best) : "", r.t.days || ""]; }) } },
              list.length > sub.length ? { note: "The popularity lookup is limited to about one request a second, so only the first " + sub.length + " of your " + list.length + " domains were checked." } : null,
              { note: "Tranco ranks the one million most visited sites. It measures popularity, not link authority, and most small sites are not in it." },
            ];
          });
        });
      },
      guide: {
        about: [
          "Comparing authority one domain at a time is slow. Paste up to 25 domains, for example your site and the sites that outrank you, or a list of link prospects, and this tool returns the Open PageRank score for each in one table, sorted from strongest to weakest, with a chart and a CSV download.",
          "Open PageRank is a free 0 to 10 score calculated from links in open web crawl data. It is useful for ranking a list of sites against each other and for sorting outreach prospects. It is not a Google metric. When the score is not available on this site, the tool falls back to the Tranco popularity rank for the first eight domains, which answers a different question, how visited a site is, and says so in the result.",
        ],
        faq: [
          ["How should I use bulk domain scores?", "To prioritise. Sort link prospects so you approach stronger sites first, or line up competitors to see whose link profile you are up against. Do not use the score alone to judge a site: relevance matters more."],
          ["Why do some domains have no score?", "The data has no record of them, which is common for new domains and for sites with almost no links from other sites."],
          ["Do subdomains have their own score?", "The tool reduces each entry to its main domain, so blog.example.com is checked as example.com."],
        ],
      },
    },
    {
      slug: "tranco-rank-lookup", name: "Top Sites Rank Lookup", kind: "A", button: "Look up rank",
      lead: "See where a domain sits in the Tranco list of the one million most visited websites, with its rank day by day over recent weeks.",
      fields: [{ id: "domain", label: "Domain", type: "text", placeholder: "example.com" }],
      test: { domain: "wordpress.org" },
      run: function (v, ctx) {
        var domain = PA.rootDomain(domainOf(v.domain));
        return ctx.up("tranco", { domain: domain }).then(function (d) {
          var t = trancoFacts(d);
          if (!t.latest) return [
            { verdict: ["warn", "Not in the top million", domain + " is not in the Tranco list. That is the normal result: the list holds one million sites out of several hundred million, so most small and medium sites are absent."] },
            { note: "Being outside the list says nothing about search rankings. It only means the site is not among the most visited sites worldwide." },
          ];
          var change = t.oldest ? t.oldest - t.latest : 0;
          return [
            { stats: [["Latest rank", "#" + fmt(t.latest), t.latestDate], ["Best in period", "#" + fmt(t.best)], ["Lowest in period", "#" + fmt(t.worst)], ["Change over period", change === 0 ? "None" : (change > 0 ? "Up " : "Down ") + fmt(Math.abs(change)) + " places"]] },
            { verdict: ["ok", "Top " + (t.latest <= 1000 ? "1,000" : t.latest <= 10000 ? "10,000" : t.latest <= 100000 ? "100,000" : "1 million"), domain + " is ranked #" + fmt(t.latest) + " of the one million most visited sites" + (t.latestDate ? " on " + t.latestDate : "") + "."] },
            trancoBlock(domain, t),
            { note: "A lower number is a better rank. Small day to day movement is noise, especially outside the top 100,000." },
          ];
        });
      },
      guide: {
        about: [
          "Tranco is a research ranking of the one million most popular websites. It was created by university security researchers as a stable, openly available replacement for commercial top site lists, and it combines several popularity sources, averaged over 30 days so that it is hard to manipulate and does not jump around. This tool looks up a domain in that list and shows its rank day by day for the recent period.",
          "The list measures how much a site is visited, not how well it ranks in search or how many links it has. Most sites are simply not in it: a million places is a small share of all the websites that exist, so a small business or new blog will usually get the answer not in the top million. That is expected and is not a problem to fix.",
        ],
        faq: [
          ["What is the Tranco list?", "A free, published ranking of the top one million sites, built for researchers who need a reliable list of popular domains. It replaced the Alexa top sites list in much research after Alexa was retired."],
          ["Does a Tranco rank affect SEO?", "No. Search engines do not use it. It is a handy outside measure of how well known a site is, for comparing competitors or vetting a site you have never heard of."],
          ["Why is my site not listed?", "Because it is not among the million most visited sites in the sources Tranco uses. That is true of the great majority of websites, including many healthy businesses."],
        ],
      },
    },
    {
      slug: "lost-page-finder", name: "Lost Page Finder", kind: "A", button: "Find lost pages",
      lead: "Pull old URLs of a domain from the Wayback Machine and test which ones are now broken, so you can redirect or restore them.",
      fields: [{ id: "domain", label: "Domain", hint: "up to 300 archived URLs are listed and 40 are tested live", type: "text", placeholder: "example.com" }],
      test: { domain: TEST_DOMAIN },
      run: function (v, ctx) {
        var domain = domainOf(v.domain);
        ctx.progress("Asking the Wayback Machine. This can take up to 25 seconds.");
        return soft(ctx.up("wayback", { mode: "urls", domain: domain, limit: 300 })).then(function (d) {
          if (d.down) return waybackDown(d.down);
          var seen = {}, pages = [];
          d.urls.forEach(function (x) { var u = String(x.url || "").replace(/^http:/i, "https:").replace(/:(80|443)(?=\/|$)/, ""); if (!/^https?:\/\//i.test(u) || !isPageUrl(u)) return; var k = key(u); if (seen[k]) return; seen[k] = 1; pages.push({ url: u, ts: x.last }); });
          if (!pages.length) return [{ verdict: ["warn", "Nothing archived", "The Wayback Machine has no archived HTML pages for " + domain + ". New or rarely visited sites are often not archived."] }];
          var clean = pages.filter(function (p) { return p.url.indexOf("?") === -1; }), test = (clean.length >= 10 ? clean : pages).slice(0, 40);
          return ctx.statuses(test.map(function (p) { return p.url; })).then(function (st) {
            var state = function (s) { return s.error ? "Unreachable" : s.status === 404 || s.status === 410 ? "Lost" : s.status >= 400 ? "Error " + s.status : s.hops ? "Redirects" : "Live"; };
            var rows = test.map(function (p, i) { var s = st[i] || { error: "No result" }; return { p: p, s: s, state: state(s) }; });
            var n = function (k) { return rows.filter(function (r) { return r.state === k; }).length; }, lost = rows.filter(function (r) { return r.state === "Lost" || r.state === "Unreachable" || /^Error/.test(r.state); });
            var badge = function (k) { return k === "Live" ? "ok" : k === "Redirects" ? "warn" : "bad"; };
            return [
              { stats: [["Archived pages found", fmt(pages.length) + (d.capped ? "+" : "")], ["Tested live", rows.length], ["Lost (404 or 410)", n("Lost")], ["Redirecting", n("Redirects")], ["Still live", n("Live")]] },
              { verdict: lost.length ? ["warn", plural(lost.length, "lost page"), lost.length + " of the " + rows.length + " archived URLs tested no longer load. If any of them had links or traffic, redirect them to the closest current page."] : ["ok", "None lost", "All " + rows.length + " archived URLs tested still load or redirect."] },
              { title: "Archived URLs tested", csv: "lost-pages.csv", table: { head: ["Now", "URL", "Status", "Goes to", "Archived copy"], rows: rows.sort(function (a, b) { return (a.state === "Live") - (b.state === "Live") || (a.state === "Redirects") - (b.state === "Redirects"); }).map(function (r) { return [{ badge: badge(r.state), text: r.state }, { href: r.p.url, text: short(r.p.url.replace(/^https?:\/\//, ""), 70) }, r.s.error ? short(r.s.error, 60) : r.s.status, r.s.hops && r.s.finalUrl ? short(r.s.finalUrl.replace(/^https?:\/\//, ""), 50) : "", { href: "https://web.archive.org/web/" + (r.p.ts || "") + "/" + r.p.url, text: stamp(r.p.ts) || "View" }]; }) } },
              pages.length > test.length ? { title: "All archived URLs found", code: pages.map(function (p) { return p.url; }).join("\n"), download: "archived-urls.txt" } : null,
              { note: "The archive lists up to 300 pages per run in address order, and the first 40 without query strings are tested. For a large site, run the full list through a bulk status checker." },
            ];
          });
        });
      },
      guide: {
        about: [
          "Sites lose pages in redesigns, platform moves and clean-ups, and every lost page that had links or visitors now sends them to an error. The Wayback Machine remembers the URLs a domain used to have. This tool asks it for up to 300 archived HTML pages of a domain, tests 40 of them against the live site, and shows which now return 404 or 410, which redirect and which still work, with a link to the archived copy of each.",
          "Use the lost ones as a redirect list: point each to the closest current page with a 301, or restore the content from the archived copy if it was valuable. It is also a quick way to check an expired domain you have bought. The Wayback Machine can be slow, so allow up to half a minute, and if it does not answer the tool asks you to try again. It only knows pages it happened to archive, so the list is never complete.",
        ],
        faq: [
          ["Why redirect old URLs?", "Links from other sites and old bookmarks still point at them. A 301 redirect sends those visitors, and the value of those links, to a live page in place of an error page."],
          ["Should every lost URL be redirected?", "No. Redirect the ones that have a clear replacement and that had links or traffic. Old pages with no equivalent can stay as 404 or 410, which is the honest answer."],
          ["Can I recover the content of a lost page?", "Often. Open the archived copy from the table. If it was your content, you can republish it at the old address, which restores the page for anyone still linking to it."],
        ],
      },
    },
    {
      slug: "domain-history-checker", name: "Domain History Checker", kind: "A", button: "Check history",
      lead: "See when a domain first appeared in the Wayback Machine, how active it has been each year, and any gaps that suggest it was dropped.",
      fields: [{ id: "domain", label: "Domain", type: "text", placeholder: "example.com" }],
      test: { domain: TEST_DOMAIN },
      run: function (v, ctx) {
        var domain = PA.rootDomain(domainOf(v.domain));
        ctx.progress("Asking the Wayback Machine. This can take up to 25 seconds.");
        return Promise.all([soft(ctx.up("wayback", { mode: "history", domain: domain })), soft(ctx.up("rdap", { domain: domain }))]).then(function (res) {
          var d = res[0], w = res[1];
          if (d.down) return waybackDown(d.down);
          if (!d.months) return [{ verdict: ["warn", "No history", "The Wayback Machine has never archived " + domain + ". The domain is either new, has never hosted a public site, or blocked the archive."] }, { note: "No archive history is neutral. It means there is no past to inspect, good or bad." }];
          var years = Object.keys(d.years).sort(), y0 = +years[0], y1 = +years[years.length - 1], gaps = [], bars = [];
          for (var y = y0; y <= y1; y++) { var c = d.years[y] || 0; bars.push([String(y), c, c + (c === 1 ? " month" : " months")]); if (!c) gaps.push(y); }
          var reg = !w.down && w.found && w.registered ? w.registered.slice(0, 10) : "", first = stamp(d.first), last = stamp(String(d.last).slice(0, 6)), one = y0 === y1;
          var rereg = reg && first && reg.slice(0, 4) > first.slice(0, 4);
          var checks = [
            ["info", "First archived on " + first + " and most recently in " + last + ", with captures in " + plural(d.months, "different month") + (d.capped ? " or more." : ".")],
            gaps.length ? ["warn", "No captures in " + (gaps.length > 6 ? gaps.length + " separate years" : gaps.join(", ")) + ". A gap of a year or more often means the site was offline or the domain had lapsed.", "Open archived copies from before and after the gap to see whether the site changed owner or topic."] : one ? ["info", "All captures fall in " + y0 + ", so the history is too short to show a break."] : ["pass", "Captures exist in every year from " + y0 + " to " + y1 + ", so there is no sign of a long break."],
            reg ? (rereg ? ["warn", "The current registration dates from " + reg + ", but the archive saw a site here in " + first.slice(0, 4) + ". The domain was most likely dropped and registered again.", "Review what the earlier site was before relying on its history."] : ["pass", "The current registration (" + reg + ") is as old as the archive history, so the domain has probably not been dropped."]) : ["info", "The registration date could not be read, so it was not compared with the archive history."],
          ];
          return [
            { stats: [["First archived", first], ["Last archived", last, "month"], ["Months with captures", fmt(d.months) + (d.capped ? "+" : "")], ["Years with no captures", gaps.length]] },
            { verdict: rereg ? ["warn", "Probably re-registered", "The archive history is older than the current registration. Check what the domain was used for before."] : gaps.length ? ["warn", "Gaps in history", "The domain has " + plural(gaps.length, "year") + " with no archived copies."] : one ? ["ok", "Short history", "The archive first saw this domain in " + y0 + " and has no earlier record of it."] : ["ok", "Continuous history", "The archive shows the domain active every year since " + y0 + "."] },
            { title: "Months with archived copies, by year", bars: bars },
            { title: "What the history shows", checks: checks },
            { title: "Look at the old site", table: { head: ["When", "Archived copy"], rows: [["First capture", { href: "https://web.archive.org/web/" + d.first + "/http://" + domain + "/", text: "Open the " + first + " copy" }], ["Latest capture", { href: "https://web.archive.org/web/2/http://" + domain + "/", text: "Open the most recent copy" }], ["Full calendar", { href: "https://web.archive.org/web/*/" + domain, text: "All captures on the Wayback Machine" }]] } },
            { note: "Counts are the number of months in which the homepage address was archived at least once, not the number of snapshots. The archive does not capture every site evenly, so a quiet year is a hint and not proof." },
          ];
        });
      },
      guide: {
        about: [
          "Before buying an expired domain, or when judging a site you have just met, its past matters. This tool asks the Wayback Machine when the domain was first and last archived and in how many months of each year it was captured, then draws the timeline. It compares that with the current registration date from the registry, and flags the two patterns worth a closer look: years with no captures at all, and an archive history that is older than the current registration.",
          "Those patterns suggest a domain that lapsed and was registered again, which is when spam or an unrelated site most often appears. The tool does not judge the content. It gives you links to the first and latest archived copies so you can look yourself. The Wayback Machine can take a while to answer, and its coverage is uneven, so treat a gap as a reason to look and not as a verdict.",
        ],
        faq: [
          ["Why check the history of an expired domain?", "A domain can carry baggage: past spam, adult or pharmacy content, or a penalty. Archived copies show what it really hosted, which the seller's description may not."],
          ["Does an older domain rank better?", "Age alone is not a ranking factor that Google has confirmed. Older domains often rank well because they have had longer to earn links and trust, not because of the date."],
          ["What does a gap in the timeline mean?", "The archive made no copies in that period. Common reasons are that the site was down, the domain had expired, or crawlers were blocked. Compare the copies either side of the gap."],
        ],
      },
    },
    {
      slug: "wayback-snapshot-viewer", name: "Wayback Snapshot Viewer", kind: "A", button: "Find snapshot",
      lead: "Find the archived copy of any URL in the Wayback Machine, either the most recent one or the one closest to a date you choose.",
      fields: [
        { id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/page/" },
        { id: "date", label: "Closest to date", hint: "optional, YYYY-MM-DD", type: "text", half: true, placeholder: "2020-06-30" },
      ],
      test: { url: "https://wordpress.org/" },
      run: function (v, ctx) {
        var url = PA.needUrl(v.url), date = String(v.date || "").trim(), ts = "";
        if (date) { var m = date.match(/^(\d{4})(?:[-\/.](\d{1,2}))?(?:[-\/.](\d{1,2}))?$/); if (!m) throw new Error("Write the date as YYYY-MM-DD, for example 2020-06-30. A year alone also works."); ts = m[1] + (m[2] ? ("0" + m[2]).slice(-2) : "") + (m[2] && m[3] ? ("0" + m[3]).slice(-2) : ""); }
        return soft(ctx.up("wayback", { mode: "avail", url: url, timestamp: ts })).then(function (d) {
          if (d.down) return waybackDown(d.down);
          var s = d.snapshot;
          if (!s) return [
            { verdict: ["warn", "No snapshot", "The Wayback Machine has no archived copy of " + short(url, 80) + "."] },
            { title: "What you can try", checks: [["info", "Check the exact address: the archive treats different paths as different pages. Try the homepage, or the address with and without a trailing slash."], ["info", "You can ask the archive to save the page now at web.archive.org/save, which creates the first snapshot."]] },
          ];
          var when = stamp(s.timestamp), time = s.timestamp.length >= 12 ? s.timestamp.slice(8, 10) + ":" + s.timestamp.slice(10, 12) + " UTC" : "";
          var days = Math.floor((Date.now() - Date.UTC(+s.timestamp.slice(0, 4), +s.timestamp.slice(4, 6) - 1, +s.timestamp.slice(6, 8))) / 86400000);
          var raw = s.url.replace(/\/web\/(\d+)\//, "/web/$1id_/");
          return [
            { stats: [["Snapshot date", when, time], ["Age", days <= 0 ? "Today" : days < 60 ? plural(days, "day") + " ago" : days < 730 ? Math.round(days / 30.4) + " months ago" : (days / 365.25).toFixed(1) + " years ago"], ["Status when archived", s.status || "Not recorded"]] },
            { verdict: ["ok", "Snapshot found", (ts ? "The copy closest to " + date + " was taken on " : "The most recent copy was taken on ") + when + "."] },
            { title: "Open the archived page", table: { head: ["Version", "Link"], rows: [["Archived page", { href: s.url, text: short(s.url, 90) }], ["Original HTML, without the archive toolbar", { href: raw, text: short(raw, 90) }], ["Every capture of this URL", { href: "https://web.archive.org/web/*/" + url, text: "Calendar view" }]] } },
            { title: "Snapshot address", code: s.url },
            s.status && !/^2/.test(String(s.status)) ? { note: "The page answered " + s.status + " when this copy was made, so the snapshot may show a redirect or an error page." } : null,
          ];
        });
      },
      guide: {
        about: [
          "The Wayback Machine, run by the Internet Archive, keeps dated copies of web pages. This tool asks its availability service for the copy of a URL nearest to a date you give, or the latest one if you leave the date empty, and returns direct links: the archived page, the same page as raw HTML without the archive's toolbar, and the calendar of every capture.",
          "It is useful for seeing what a page said before it was changed, recovering text from a page that was deleted, checking what a competitor's page looked like when it ranked, and dating a change that hurt traffic. The service returns one closest snapshot per request. If the archive has never captured that exact address, the tool says so and suggests what to try. Responses can be slow at busy times.",
        ],
        faq: [
          ["How do I see an old version of a website?", "Enter the page address and a date. The tool returns the archived copy closest to that date. Use the calendar link to browse every date the page was captured."],
          ["Why is there no snapshot of my page?", "The archive does not copy every page. Pages with few links, pages blocked by robots rules in the past, and new pages are often missing. You can request a capture on the Wayback Machine's Save Page Now form."],
          ["Can I restore a deleted page from the archive?", "You can copy the text and images from the snapshot if you own the content. The raw HTML link gives the page without the archive's added toolbar, which is easier to work from."],
        ],
      },
    },
    {
      slug: "common-crawl-checker", name: "Common Crawl Presence Checker", kind: "A", button: "Check Common Crawl",
      lead: "Check whether a URL was captured in the two most recent Common Crawl datasets, the open web crawl used to train many AI models.",
      fields: [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/" }],
      test: { url: "https://wordpress.org/" },
      run: function (v, ctx) {
        var url = PA.needUrl(v.url);
        ctx.progress("Searching the Common Crawl index. This can take up to 40 seconds.");
        return soft(ctx.up("commoncrawl", { url: url })).then(function (d) {
          if (d.down) return [{ verdict: ["warn", "Index not answering", "The Common Crawl index is slow or unavailable right now, which happens at busy times. Nothing is wrong with your page. Wait a minute and try again."] }, { note: "Reported by the source: " + d.down }];
          var crawls = d.crawls || [], found = crawls.filter(function (c) { return c.found; }), failed = crawls.filter(function (c) { return c.error; }), rows = [];
          crawls.forEach(function (c) { (c.captures || []).forEach(function (x) { rows.push([c.name || c.crawl, stamp(x.timestamp), x.status || "", x.mime || "", x.languages || ""]); }); });
          var verdict = found.length ? ["ok", "In Common Crawl", "The URL was captured in " + (found.length === crawls.length ? "both of the two latest crawls." : failed.length ? "the one crawl whose index answered. The other did not answer, so run the check again for the full picture." : "one of the two latest crawls.")]
            : failed.length === crawls.length ? ["warn", "Index not answering", "The Common Crawl index did not answer for either crawl, so presence could not be checked. Try again in a minute."]
            : ["warn", "Not found", "This exact URL is not in " + (failed.length ? "the crawl that answered." : "the two latest crawls.") + " That is common and does not mean search engines have not indexed it."];
          return [
            { verdict: verdict },
            { stats: [["Crawls checked", crawls.length - failed.length + " of " + crawls.length], ["Crawls containing the URL", found.length], ["Captures listed", rows.length]] },
            { title: "Result by crawl", table: { head: ["Crawl", "Dataset ID", "Result"], rows: crawls.map(function (c) { return [c.name || c.crawl, c.crawl, c.error ? { badge: "warn", text: "No answer" } : c.found ? { badge: "ok", text: "Captured" } : { badge: "warn", text: "Not captured" }]; }) } },
            rows.length ? { title: "Captures", table: { head: ["Crawl", "Captured on", "Status", "Content type", "Languages detected"], rows: rows } } : null,
            { note: "The check is for the exact address entered, in the two newest crawls only. Common Crawl samples the web: each crawl covers a few billion pages, a small part of what search engines hold, so absence here says nothing about Google or Bing indexing." },
          ];
        });
      },
      guide: {
        about: [
          "Common Crawl is a non-profit that crawls the web every month or two and publishes the results as free, open datasets. Researchers use them, and so do many companies building large language models, which makes presence in Common Crawl a rough signal of whether a page is reachable by the wider ecosystem of crawlers beyond the search engines. This tool looks up one exact URL in the indexes of the two most recent crawls and shows any captures with their date, status and detected language.",
          "Read a negative result carefully. Each crawl is a sample of a few billion pages chosen largely by how well linked a site is, so most pages on the web are absent from any single crawl. Not being in the two latest crawls does not mean a page is not indexed by Google, and being in them does not mean it is. The index can be slow or briefly unavailable, in which case the tool reports that and asks you to retry.",
        ],
        faq: [
          ["What is Common Crawl?", "An open repository of web crawl data, collected by a bot called CCBot and released to the public. It has been published for well over a decade and is widely used in research and in building AI models."],
          ["How do I get my site into Common Crawl?", "You cannot submit pages. CCBot follows links and favours well connected sites, so earning links and allowing CCBot in robots.txt are the two things that help."],
          ["How do I keep my site out of it?", "Add a robots.txt rule that disallows the user agent CCBot. It obeys robots.txt. That does not remove pages already published in past datasets."],
        ],
      },
    },
    {
      slug: "anchor-text-analyzer", name: "Anchor Text Analyzer", kind: "C",
      lead: "Upload or paste a backlink export and see how your anchor text splits between branded, exact match, partial match, URL and generic anchors.",
      fields: [
        { id: "file", label: "Backlink export (CSV)", type: "file", accept: ".csv,.tsv,.txt" },
        { id: "paste", label: "Or paste the CSV, or one anchor per line", type: "textarea", rows: 7, value: ANCHOR_SAMPLE, placeholder: "Anchor,Referring page\nAcme Tools,https://blog.example.com/review" },
        { id: "brand", label: "Your brand name", hint: "optional", type: "text", half: true, value: "Acme", placeholder: "e.g. Acme" },
        { id: "kw", label: "Target keyword", hint: "optional", type: "text", half: true, value: "project management software", placeholder: "e.g. project management software" },
      ],
      test: { paste: ANCHOR_SAMPLE, brand: "Acme", kw: "project management software" },
      run: function (v) {
        var text = v.file && v.file.text ? v.file.text : v.paste;
        if (!String(text || "").trim()) return { note: "Upload a backlink export or paste anchors to begin." };
        var parsed = PA.csvObjects(text), col = PA.col(parsed.head, ["anchor text", "anchor", "link anchor", "anchor_text", "link text", "text"]), anchors, source;
        if (col) { anchors = parsed.rows.map(function (r) { return String(r[col] == null ? "" : r[col]); }); source = "the \"" + parsed.head.filter(function (h) { return h.toLowerCase() === col; })[0] + "\" column"; }
        else if (parsed.head.length <= 1) { anchors = PA.lines(text); source = "one anchor per line"; }
        else return [{ verdict: ["warn", "No anchor column found", "The file has columns (" + short(parsed.head.join(", "), 160) + ") but none is named anchor or anchor text. Rename the right column to Anchor, or paste the anchors alone, one per line."] }];
        if (!anchors.length) return { note: "The file has a header but no rows." };
        var norm = function (s) { return PA.words(String(s).toLowerCase()).join(" "); };
        var brand = norm(v.brand), brandTight = brand.replace(/ /g, ""), kw = norm(v.kw), kwWords = kw.split(" ").filter(function (w) { return w && !PA.STOP[w]; });
        var GENERIC = /^(click here|click|here|read more|learn more|more|more info|more information|this|this site|this website|this page|this article|this post|website|web site|site|link|visit|visit website|visit site|view|view more|see more|see here|check it out|check this out|source|sources|homepage|home|official site|official website|go|go here|continue|continue reading|details|info|article|post|page|blog|download|find out more|read the full article|via)$/;
        var classify = function (a) {
          var raw = String(a).trim(), n = norm(raw);
          if (!raw || /^<a>no text<\/a>$/i.test(raw) || /^\[?(image|img|no text|empty|none|n\/a)\]?$/i.test(raw) || !n) return "Image or empty";
          if (/^(https?:\/\/|www\.)\S+$/i.test(raw) || /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}(\/\S*)?$/i.test(raw)) return "Naked URL";
          if (kw && n === kw) return "Exact match";
          if (brand && (n.indexOf(brand) > -1 || n.replace(/ /g, "").indexOf(brandTight) > -1)) return "Branded";
          if (kw && (n.indexOf(kw) > -1 || (kwWords.length > 1 && kwWords.every(function (w) { return (" " + n + " ").indexOf(" " + w) > -1; })))) return "Partial match";
          if (GENERIC.test(n)) return "Generic";
          return "Other";
        };
        var types = ["Branded", "Exact match", "Partial match", "Naked URL", "Generic", "Image or empty", "Other"], tally = {}, total = anchors.length;
        types.forEach(function (t) { tally[t] = 0; });
        var typeOf = {};
        anchors.forEach(function (a) { var t = classify(a); tally[t]++; typeOf[a.trim() || "(empty)"] = t; });
        var counts = PA.count(anchors.map(function (a) { return a.trim() || "(empty)"; })), share = function (t) { return total ? (tally[t] / total) * 100 : 0; };
        var checks = [];
        if (kw) checks.push(share("Exact match") > 30 ? ["warn", "Exact match anchors are " + share("Exact match").toFixed(1) + "% of the profile. A profile dominated by one keyword phrase is the classic sign of built links.", "Favour branded and natural anchors in future links. There is no published safe percentage."] : ["pass", "Exact match anchors are " + share("Exact match").toFixed(1) + "% of the profile, not a dominant share."]);
        else checks.push(["info", "Add your target keyword to separate exact and partial match anchors from the rest."]);
        if (brand) checks.push(share("Branded") + share("Naked URL") >= 30 ? ["pass", "Branded and URL anchors together make up " + (share("Branded") + share("Naked URL")).toFixed(1) + "%. That is what naturally earned links tend to look like."] : ["info", "Branded and URL anchors together make up " + (share("Branded") + share("Naked URL")).toFixed(1) + "%. Naturally earned links usually name the brand or the address more often than this."]);
        else checks.push(["info", "Add your brand name to separate branded anchors from the Other group."]);
        if (counts.length && counts[0][1] / total > 0.4 && total >= 10 && typeOf[counts[0][0]] !== "Branded" && typeOf[counts[0][0]] !== "Naked URL") checks.push(["warn", "One anchor, \"" + short(counts[0][0], 60) + "\", accounts for " + PA.pct(counts[0][1], total) + " of all links. Check whether those come from one site-wide link, such as a footer or sidebar."]);
        if (share("Image or empty") > 25) checks.push(["info", "Over a quarter of the links have no text. For linked images, the image alt text acts as the anchor, so ask for descriptive alt text where you can."]);
        return [
          { stats: [["Links analysed", fmt(total)], ["Unique anchors", fmt(counts.length)], ["Branded", share("Branded").toFixed(1) + "%"], ["Exact match", share("Exact match").toFixed(1) + "%"], ["Generic", share("Generic").toFixed(1) + "%"]] },
          { title: "Anchor text distribution", bars: types.map(function (t) { return [t, tally[t], tally[t] + " (" + share(t).toFixed(1) + "%)"]; }) },
          { title: "What it suggests", checks: checks },
          { title: "Anchors by frequency", csv: "anchor-text-analysis.csv", table: { head: ["Anchor text", "Type", "Links", "Share"], rows: counts.slice(0, 500).map(function (c) { return [short(c[0], 120), typeOf[c[0]], c[1], PA.pct(c[1], total)]; }) } },
          { note: "Read from " + source + ". Each row counts as one link. Types are assigned in this order: image or empty, naked URL, exact match, branded, partial match, generic, other. The file is processed in your browser and is not uploaded." },
        ];
      },
      guide: {
        about: [
          "Anchor text is the clickable wording of the links that point to your site. Taken together, the anchors form a profile, and its shape says a lot about how the links were earned. This tool reads a backlink export, from Google Search Console, Ahrefs, Semrush, Moz or any CSV with an anchor column, and sorts every anchor into a type: branded, exact match for your keyword, partial match, naked URL, generic wording such as click here, image or empty, and other. It then shows the share of each and the most repeated anchors.",
          "Links that people give freely mostly use the brand name, the web address or whatever phrase suited their sentence. A profile where one commercial keyword dominates looks arranged, which is the pattern Google's link spam systems are built to discount. There is no official safe percentage, so the tool reports shares and flags clear imbalances without inventing a target. Everything runs in your browser: the file is not uploaded.",
        ],
        how: ["Export your backlinks as CSV from the tool you use and choose the file, or paste it.", "Enter your brand name and the main keyword you target so anchors can be classified.", "Look at the distribution first, then the most frequent anchors for anything that repeats suspiciously."],
        faq: [
          ["What is a natural anchor text profile?", "One led by branded and URL anchors, with a spread of topical phrases and generic wording behind them, and no single keyword phrase repeated across a large share of links."],
          ["Is exact match anchor text bad?", "A few exact match links are normal. A high share is a risk signal, because it rarely happens without someone choosing the anchors. Google says its systems mostly ignore unnatural links, and manual actions remain possible."],
          ["Which column does the tool read?", "The first column whose header is, or contains, anchor text, anchor, link anchor or link text. If there is only one column, each line is treated as an anchor."],
        ],
      },
    },
    {
      slug: "disavow-file-generator", name: "Disavow File Generator", kind: "C",
      lead: "Turn a list of spam domains and URLs into a correctly formatted disavow file for Google Search Console.",
      fields: [
        { id: "list", label: "Domains and URLs to disavow", hint: "one per line", type: "textarea", rows: 7, value: "spammy-links.example\nhttps://www.link-farm.example/page-about-you.html\nhttp://cheap-seo.example/links/?id=42\nspammy-links.example", placeholder: "spamsite.com\nhttps://badsite.net/page.html" },
        { id: "mode", label: "Format", type: "select", half: true, value: "domain", options: [["domain", "Disavow whole domains"], ["mixed", "Keep URLs as single pages"]] },
        { id: "comment", label: "Comment at the top", hint: "optional", type: "text", half: true, value: "Spam links found in the links report", placeholder: "e.g. Paid links from 2019 campaign" },
      ],
      run: function (v) {
        var lines = PA.lines(v.list);
        if (!lines.length) return { note: "Paste the domains or URLs you want Google to ignore, one per line." };
        var domains = {}, urls = {}, bad = [], dupes = 0;
        lines.forEach(function (raw) {
          if (raw.charAt(0) === "#") return;
          var line = raw.replace(/^domain:\s*/i, ""), explicit = /^domain:/i.test(raw), isUrl = /^https?:\/\//i.test(line), u = PA.url(line);
          if (!u || /\s/.test(line)) { bad.push(raw); return; }
          var host = u.hostname.toLowerCase().replace(/^www\./, "");
          var hasPath = isUrl && (u.pathname !== "/" || u.search);
          if (v.mode === "mixed" && hasPath && !explicit) { var full = u.toString(); if (urls[full]) dupes++; else urls[full] = host; }
          else { if (domains[host]) dupes++; else domains[host] = 1; }
        });
        var covered = Object.keys(urls).filter(function (x) { return domains[urls[x]]; });
        covered.forEach(function (x) { delete urls[x]; });
        var dl = Object.keys(domains).sort(), ul = Object.keys(urls).sort();
        if (!dl.length && !ul.length) return [{ verdict: ["warn", "Nothing usable", "None of the lines is a valid domain or URL."] }, bad.length ? { title: "Lines that were skipped", code: bad.join("\n") } : null];
        var out = [];
        String(v.comment || "").split(/\r?\n/).map(function (c) { return c.trim(); }).filter(Boolean).forEach(function (c) { out.push("# " + c.replace(/^#+\s*/, "")); });
        if (dl.length) { out.push("# Domains"); dl.forEach(function (d) { out.push("domain:" + d); }); }
        if (ul.length) { out.push("# Individual pages"); ul.forEach(function (x) { out.push(x); }); }
        var file = out.join("\n") + "\n", size = file.length;
        return [
          { stats: [["Domains", dl.length], ["Single URLs", ul.length], ["Duplicates removed", dupes + covered.length], ["Lines skipped", bad.length]] },
          { title: "Disavow file", code: file, download: "disavow.txt", mime: "text/plain" },
          { title: "Checks", checks: [
            ["pass", "Each line is either domain:example.com or a full URL, and comments start with #, which is the format Google asks for."],
            covered.length ? ["info", plural(covered.length, "URL") + " dropped because the whole domain is already listed."] : null,
            bad.length ? ["warn", plural(bad.length, "line") + " skipped as not a valid domain or URL: " + short(bad.join(", "), 200)] : null,
            out.length > 100000 || size > 2 * 1024 * 1024 ? ["fail", "The file is over Google's limit of 100,000 lines or 2 MB.", "Disavow whole domains to shorten it."] : ["pass", "The file has " + fmt(out.length) + " lines (" + PA.bytes(size) + "), inside Google's limits of 100,000 lines and 2 MB."],
            ["warn", "Uploading a new file replaces the previous one for that property. If you have disavowed links before, download the old file and add its lines to this one first."],
          ].filter(Boolean) },
          { note: "Google says most sites never need this tool. Use it only if you have a manual action for unnatural links, or you know of paid or spam links you built and cannot get removed." },
        ];
      },
      guide: {
        about: [
          "A disavow file is a plain text file you upload in Google Search Console to ask Google to ignore certain links when assessing your site. The format is strict: one entry per line, either domain:example.com to disavow every link from a site or a full URL to disavow one page, with comment lines starting with a # sign. This tool cleans a pasted list into that format, removes duplicates, drops URLs already covered by a domain line, and gives you a disavow.txt to download.",
          "Be careful with it. Google states that most sites never need to disavow anything, because its systems already ignore the random spam links every site collects, and that disavowing the wrong links can hurt. It is meant for two cases: you have a manual action for unnatural links, or you know of paid or schemed links pointing at you that you could not get removed. If neither applies, the safest file is no file.",
        ],
        how: ["Paste the domains or page URLs, one per line.", "Choose whether to disavow whole domains, which is the usual choice for spam sites, or keep single pages.", "Download disavow.txt and upload it in Google's disavow links tool for the right property."],
        faq: [
          ["Should I disavow spammy backlinks?", "Usually not. Google says it ignores low quality links by itself and that most sites do not need the tool. Disavow only for a manual action, or for link schemes you took part in and cannot undo."],
          ["Is it better to disavow a domain or a URL?", "For a spam site, the domain: a URL entry covers one page only and the same site will often link from others. Use a single URL when the site is otherwise fine and one page is the problem."],
          ["How long does a disavow take to work?", "Google applies it as it recrawls the linking pages, which can take weeks. Uploading a new file replaces the old one, and deleting the file cancels the disavowal."],
        ],
      },
    },
    {
      slug: "link-rel-attribute-generator", name: "Link Rel Attribute Generator", kind: "C",
      lead: "Build an HTML link with the right rel values for paid, affiliate, user generated or untrusted links, and safe settings for new tabs.",
      fields: [
        { id: "url", label: "Link URL", type: "url", value: "https://example.com/product/", placeholder: "https://example.com/page/" },
        { id: "text", label: "Anchor text", type: "text", value: "Example product", placeholder: "The clickable words" },
        { id: "kind", label: "What kind of link is it?", type: "select", half: true, value: "sponsored", options: [["normal", "Editorial link you vouch for"], ["sponsored", "Paid, sponsored or affiliate"], ["ugc", "Added by a user (comment, forum)"], ["nofollow", "A site you do not want to vouch for"]] },
        { id: "title", label: "Title attribute", hint: "optional", type: "text", half: true, placeholder: "Tooltip text" },
        { id: "both", label: "Also add nofollow, for search engines that do not read sponsored or ugc", type: "checkbox", value: true },
        { id: "blank", label: "Open in a new tab", type: "checkbox", value: true },
        { id: "noref", label: "Hide the referrer from the destination site (noreferrer)", type: "checkbox", value: false },
      ],
      run: function (v) {
        var raw = String(v.url || "").trim();
        if (!raw) return { note: "Enter the link URL to build the tag." };
        var href = /^(https?:|mailto:|tel:|\/|#)/i.test(raw) ? raw : "https://" + raw, text = String(v.text || "").trim() || href, rel = [], checks = [];
        if (v.kind === "sponsored") { rel.push("sponsored"); checks.push(["info", "sponsored: tells search engines the link exists because of payment, sponsorship or an affiliate deal. Google asks for this, or nofollow, on all such links."]); }
        if (v.kind === "ugc") { rel.push("ugc"); checks.push(["info", "ugc: marks the link as user generated content, such as a comment or forum post, that you did not write."]); }
        if (v.kind === "nofollow" || (v.both && (v.kind === "sponsored" || v.kind === "ugc"))) { rel.push("nofollow"); checks.push(["info", v.kind === "nofollow" ? "nofollow: asks search engines not to associate your site with the destination or pass ranking credit to it." : "nofollow: added alongside for search engines and tools that have not adopted the newer values. Google accepts the combination."]); }
        if (v.kind === "normal") checks.push(["pass", "No sponsored, ugc or nofollow value: this is a normal followed link, right for anything you link to by choice."]);
        if (v.blank) { rel.push("noopener"); checks.push(["info", "target=\"_blank\" opens the link in a new tab. noopener stops the new page from controlling the tab it came from. Current browsers apply this by default, and stating it covers older ones."]); }
        if (v.noref) { rel.push("noreferrer"); checks.push(["warn", "noreferrer hides where the visitor came from, so the destination's analytics show the visit as direct. It has no effect on SEO. Do not use it on affiliate links that rely on the referrer."]); }
        if (/^http:\/\//i.test(href)) checks.push(["warn", "The link uses http. Use the https address if the site has one."]);
        if (text === href) checks.push(["info", "The anchor text is the bare URL. Descriptive words tell readers and search engines what the page is about."]);
        var attrs = ' href="' + PA.esc(href) + '"' + (v.blank ? ' target="_blank"' : "") + (rel.length ? ' rel="' + rel.join(" ") + '"' : "") + (String(v.title || "").trim() ? ' title="' + PA.esc(String(v.title).trim()) + '"' : "");
        var html = "<a" + attrs + ">" + PA.esc(text) + "</a>";
        return [
          { title: "HTML link", code: html },
          { stats: [["rel value", rel.join(" ") || "none"], ["Passes ranking credit", v.kind === "normal" ? "Yes" : "No (hint)"], ["Opens in", v.blank ? "New tab" : "Same tab"]] },
          { title: "What each part does", checks: checks },
          rel.length ? { title: "Attribute only", code: 'rel="' + rel.join(" ") + '"' } : null,
          { note: "Google treats nofollow, sponsored and ugc as hints: it may still choose to crawl or count a link. Values can be combined in any order, separated by spaces." },
        ];
      },
      guide: {
        about: [
          "The rel attribute on a link tells search engines and browsers how to treat it. Three values matter for SEO: sponsored for paid, sponsored and affiliate links, ugc for links added by users, and nofollow for any link you do not want to vouch for. Two more are about safety and privacy: noopener, which protects your page when a link opens in a new tab, and noreferrer, which hides the page the visitor came from. This generator asks what kind of link you are making and writes the tag with the right combination.",
          "Google requires paid and affiliate links to be marked, with sponsored or nofollow, and treats unmarked paid links as a violation of its spam policies. Ordinary editorial links need no rel value at all, and adding nofollow to them, or to your own internal links, only throws link value away.",
        ],
        faq: [
          ["What is the difference between nofollow, sponsored and ugc?", "All three ask search engines not to pass ranking credit. sponsored says why: money changed hands. ugc says the link came from a user. nofollow is the general purpose value. Google reads them as hints."],
          ["Do I need both sponsored and nofollow?", "Google accepts sponsored alone. Adding nofollow as well is harmless and covers search engines and tools that only recognise the older value, so many sites use both."],
          ["Does opening links in a new tab affect SEO?", "No. target=\"_blank\" is a usability choice. Pair it with noopener, which modern browsers also apply automatically, so the opened page cannot script the original tab."],
        ],
      },
    },
    {
      slug: "link-prospect-query-generator", name: "Link Prospect Query Generator", kind: "C",
      lead: "Generate Google search queries that find guest post openings, resource pages, link roundups and other link prospects for your topic.",
      fields: [
        { id: "kw", label: "Your topic or keyword", type: "text", value: "home coffee roasting", placeholder: "e.g. home coffee roasting" },
        { id: "kind", label: "Type of prospect", type: "select", half: true, value: "all", options: [["all", "All types"], ["guest", "Guest posts"], ["resource", "Resource and links pages"], ["roundup", "Link roundups"], ["mentions", "Mentions and reviews"], ["broken", "Broken link building"], ["experts", "Interviews and podcasts"]] },
        { id: "exclude", label: "Your own domain to exclude", hint: "optional", type: "text", half: true, placeholder: "yoursite.com" },
      ],
      run: function (v) {
        var kw = String(v.kw || "").replace(/["“”]/g, "").replace(/\s+/g, " ").trim();
        if (!kw) return { note: "Type a topic to generate search queries." };
        var k = kw.indexOf(" ") > -1 ? '"' + kw + '"' : kw, ex = PA.host(v.exclude), tail = ex ? " -site:" + ex : "";
        var sets = {
          guest: ["Guest posts", [k + ' "write for us"', k + ' "guest post"', k + ' "guest article"', k + ' "contribute to our site"', k + ' "submit a guest post"', k + ' "guest post guidelines"', k + ' "become a contributor"', k + ' inurl:write-for-us', k + ' intitle:"write for us"', k + ' "this is a guest post by"']],
          resource: ["Resource and links pages", [k + ' intitle:"resources"', k + ' inurl:resources', k + ' "useful links"', k + ' "helpful resources"', k + ' inurl:links', k + ' intitle:"recommended sites"', k + ' "further reading"', k + " site:.edu inurl:resources", k + " site:.org " + '"resources"']],
          roundup: ["Link roundups", [k + ' "link roundup"', k + ' "weekly roundup"', k + ' "best of the week"', k + ' "monthly roundup"', k + ' intitle:roundup', k + ' "links we love"', k + ' "top posts of the week"']],
          mentions: ["Mentions and reviews", [k + ' "best" intitle:tools OR intitle:resources', k + ' intitle:review', k + ' "alternatives to"', k + ' "top 10"', k + ' intitle:"best ' + kw + '"', k + ' "recommended by"']],
          broken: ["Broken link building", [k + ' intitle:resources "last updated"', k + ' inurl:links "updated 2015..2020"', k + ' "page not found" OR "no longer available" resources', k + ' intitle:"useful links" -inurl:pdf']],
          experts: ["Interviews and podcasts", [k + ' "podcast" "guest"', k + ' "be a guest on"', k + ' intitle:interview', k + ' "expert roundup"', k + ' "we asked" experts', k + ' "accepting guest" podcast']],
        };
        var keys = v.kind && v.kind !== "all" && sets[v.kind] ? [v.kind] : Object.keys(sets), rows = [], plain = [];
        keys.forEach(function (key2) { sets[key2][1].forEach(function (q) { q = q + tail; rows.push([sets[key2][0], q, { href: "https://www.google.com/search?q=" + encodeURIComponent(q), text: "Search Google" }]); plain.push(q); }); });
        return [
          { stats: [["Queries", rows.length], ["Prospect types", keys.length], ["Topic", short(kw, 40)]] },
          { title: "Search queries", csv: "link-prospect-queries.csv", table: { head: ["Type", "Query", "Open"], rows: rows } },
          { title: "All queries", code: plain.join("\n"), download: "link-prospect-queries.txt" },
          { note: "These are ordinary Google searches with operators such as intitle: and inurl:. Google supports them but treats some as hints, so expect a few off-target results. Open a handful at a time: firing off many operator searches quickly can trigger a captcha." },
        ];
      },
      guide: {
        about: [
          "Link building starts with finding sites that might link to you. Search operators do that well: a query such as your topic plus \"write for us\" surfaces sites that accept guest articles, and intitle:resources finds curated link pages. This tool combines your topic with the footprints used for six kinds of prospect: guest posts, resource pages, link roundups, mentions and reviews, broken link building, and interviews or podcasts. Each query comes with a link that opens it in Google.",
          "The tool writes queries. It does not run them or judge the results, so the quality check is yours: look for sites that are relevant, have real readers and do not sell links to anyone who asks. Guest posting and outreach for links are fine when the content is useful and the link is editorial. Paying for followed links, or mass producing guest posts for the links alone, is against Google's spam policies.",
        ],
        faq: [
          ["What are link building footprints?", "Phrases that pages of a certain kind tend to contain, such as write for us on guest post guidelines or useful links on resource pages. Searching for a footprint with your topic finds those pages."],
          ["Do search operators still work in Google?", "The main ones, including site:, intitle:, inurl: and quoted phrases, are supported. Google does not guarantee exact behaviour for all of them, so results can include near matches."],
          ["How do I choose which prospects to contact?", "Pick sites on your topic with genuine content and an audience, check that their existing outbound links look editorial, and offer something specific: a resource that fits their page, or an article their readers would want."],
        ],
      },
    },
  ]);
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
