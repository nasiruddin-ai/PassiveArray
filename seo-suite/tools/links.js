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
      lead: "Paste up to 25 pages that should link to your site and confirm each link is still live, with its anchor text, rel value and page status.",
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
      guideUpdated: "December 2026 against Google's Qualify your outbound links page and the Search Console Links report help page",
      guide: {
        about: [
          "The Live Backlink Checker is a free Passive Array tool, with no sign-up, that confirms whether pages you expect to link to your site still do. You enter your domain and paste up to 25 page URLs. The tool fetches each page through the Passive Array server, reads every link in its HTML and reports, for each page, whether a link to your domain is there, its anchor text, its rel value (Followed, Nofollow, Sponsored or UGC), the page's HTTP status code and whether the page is set to noindex.",
          "A link counts as pointing to your domain when its host is your domain, its www. version or any subdomain: with yoursite.com entered, links to www.yoursite.com and blog.yoursite.com both count. When a page has several links to you, the Live Backlink Checker shows the first followed link and the total number of links. The tool reads the whole HTML of each page, including menus, sidebars and footers, so a sitewide footer link counts as a backlink.",
          "The Live Backlink Checker verifies backlinks you already know about, such as guest posts, directory listings, partner pages and paid placements. It does not discover new backlinks, which needs a crawl of the whole web. Take the list from your outreach records or from the Links report in Google Search Console, which Google describes as a sample of links to your site rather than a complete list.",
        ],
        how: [
          "Enter your domain, such as yoursite.com. A full address or a www. version also works: the tool keeps only the host name and drops www.",
          "Paste the pages that should link to you, one URL per line, up to 25. Duplicate lines are checked once, and anything after the first space or comma on a line is ignored.",
          "Press Check backlinks. The tool fetches 4 pages at a time and follows up to 8 redirects for each page.",
          "Read the verdict and the Backlink status table, then download the table as backlink-check.csv for your records.",
          "Contact the site owner about each page marked No link, Page error or Nofollow, and run the check again once the page is fixed.",
        ],
        sections: [
          {
            h: "What do the Live Backlink Checker results mean?",
            p: [
              "The Live Backlink Checker gives each page one of five results, checked in the order below, and counts them in five figures: Pages checked, Live and followed, Linked, not followed, Link missing, and Page errors (Error and Page error together).",
              "The verdict is All live when every page has a live followed link, Links lost when any page has No link, Page error or Error, and Check the rel values when every page links to you but at least one link is not followed.",
            ],
            list: [
              "Error: the page could not be fetched, for example because the server did not answer within 9 seconds, the address redirects in a loop or more than 8 times, or the address returns a file that is not an HTML page.",
              "Page error: the page answered with an HTTP status of 400 or higher, such as 404 Not Found or 410 Gone. A link on a missing page passes nothing.",
              "No link: the page loaded but has no link to your domain. If your domain appears in the page text without a link, the Anchor text column says your domain is mentioned in the page, but not as a link, which is a good reason to ask the author to add the link.",
              "Nofollow: every link to you carries nofollow, sponsored or ugc, or the page's robots meta tag or X-Robots-Tag header says nofollow or none. The Rel column adds (page is nofollow) when the page-level rule is the cause.",
              "Live: at least one link to your domain is followed and the page has no page-level nofollow rule.",
            ],
          },
          {
            h: "Example: what does a Live Backlink Checker report look like?",
            p: ["The example below was produced by running the Live Backlink Checker's code on five test pages with the domain yoursite.example. The result was 5 pages checked, 1 live and followed, 2 linked but not followed, 1 link missing and 1 page error, with the verdict Links lost: 2 of 5 pages no longer give you a working link. Row by row:"],
            list: [
              "partner.example/resources/: Live. Anchor text coffee roasting guide, rel Followed, linking to www.yoursite.example/guide/, status 200.",
              "blog.example.org/review/: Nofollow. The link carries rel=\"sponsored nofollow\", so the Rel column shows Sponsored. A paid link marked this way is set up correctly, not lost.",
              "news.example.net/story/: No link. The page names yoursite.example in its text, so the Anchor text column reports a mention without a link.",
              "old.example.com/links/: Page error, with status 404.",
              "forum.example.io/thread/: Nofollow. The link itself is followed, but the page has a robots meta tag of noindex, nofollow, so the Rel column shows Followed (page is nofollow) and Page indexable shows No (noindex).",
            ],
          },
          {
            h: "Does a nofollow, sponsored or ugc backlink still count?",
            p: [
              "A nofollow, sponsored or ugc backlink usually passes little or no ranking credit, but Google treats all three values as hints rather than rules. Google said in September 2019 that the three values work as hints for ranking, and that nofollow became a hint for crawling and indexing on March 1, 2020. Google's Qualify your outbound links page says links with these values will generally not be followed.",
              "A link the Live Backlink Checker marks Nofollow is not worthless: it can still send visitors, and people who find your site through it may link to you themselves. Google's spam policies say paid links are not a violation when they carry nofollow or sponsored, so a paid placement that shows as Sponsored is the expected result. A guest post or editorial link that used to be followed and now shows Nofollow is worth raising with the site owner.",
            ],
          },
          {
            h: "What can the Live Backlink Checker not see?",
            p: ["The Live Backlink Checker reads the HTML each server sends, once, from the Passive Array server. Its limits:"],
            list: [
              "Links added by JavaScript after the page loads. The tool does not run scripts, so a link inserted by a script shows as No link.",
              "Pages that block automated requests, or that show different content by location or visitor. The fetch uses the Passive Array user agent, not Googlebot.",
              "Links past the first 1.5 MB of a page's HTML, because larger pages are cut off at that point.",
              "Whether Google indexes the page or counts the link. A page set to noindex is reported as Page indexable: No, and a link there may count for little, because search engines can stop following links on pages they keep out of the index. The tool does not read robots.txt or canonical tags.",
              "New backlinks. Only the pages you paste are checked.",
            ],
          },
        ],
        faq: [
          ["Can the Live Backlink Checker find all the backlinks to my site?", "No. The Live Backlink Checker checks only the pages you paste. To discover backlinks, use the Links report in Google Search Console, which is free and lists top linking sites, top linked pages and top linking text. Google says the report is not a list of every link to your site, and its on-screen tables stop at 1,000 rows."],
          ["Why does the Live Backlink Checker say No link when I can see the link in my browser?", "The link is most likely added by JavaScript, which the Live Backlink Checker does not run, or the site shows different content to automated visitors. Open the page source in your browser and search for your domain. If the link is not in the source, a script adds it: Google renders JavaScript and may still see the link, so treat the result as a warning rather than proof the link is gone."],
          ["What is the difference between a lost backlink and a nofollow backlink?", "A lost backlink no longer exists: the page was removed, returns an error or no longer links to you, which the Live Backlink Checker reports as No link or Page error. A nofollow backlink still exists but carries nofollow, sponsored or ugc, or sits on a page with a nofollow robots rule, which the tool reports as Nofollow."],
          ["How many pages can the Live Backlink Checker check at once?", "The Live Backlink Checker checks up to 25 page URLs per run, fetched 4 at a time. Split a longer list into batches of 25. Nothing you enter is stored."],
          ["Does a redirect on the linking page matter?", "The Live Backlink Checker follows up to 8 redirects and checks the final page, and the Page status column adds after redirect when the address you pasted redirected. If a linking page now redirects somewhere else, check that the final page is still the one that should link to you."],
        ],
      },
    },
    {
      slug: "reciprocal-link-checker", name: "Reciprocal Link Checker", kind: "F", button: "Check link exchange",
      lead: "Check whether up to 10 partner pages link back to your site, and whether your page still links to them, in one side by side table.",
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
      guideUpdated: "December 2026 against Google's spam policies for web search (link spam)",
      guide: {
        about: [
          "The Reciprocal Link Checker is a free Passive Array tool, with no sign-up, that checks both sides of a link exchange at once. A reciprocal link is a pair of links between two sites: your page links to a partner, and the partner's page links back to you. The tool fetches your page and up to 10 partner pages through the Passive Array server and shows, for each partner, whether each side links to the other, with the anchor text and rel value of both links.",
          "The Reciprocal Link Checker matches links by domain, not by exact page. A link on your page counts as a link to a partner when it points anywhere on the partner's root domain, including its subdomains. A link on a partner page counts as a link back when it points anywhere on your root domain, such as yoursite.com or yoursite.co.uk: with https://yoursite.com/partners/ entered, a link to blog.yoursite.com counts. When a partner page has several links to you, the tool shows a followed one first.",
          "The Reciprocal Link Checker reads only the pages you enter, not the rest of either site, and it reads the whole HTML of each page, including menus and footers. The Link exchange status table can be downloaded as reciprocal-links.csv.",
        ],
        how: [
          "Enter the address of your page that links to your partners, such as your partners, links or resources page.",
          "Paste the partner pages that should link back, one URL per line, up to 10. Enter the exact page where the partner's link to you should be, not the partner's home page, unless the link is on the home page.",
          "Press Check link exchange. Your page and the partner pages are fetched at the same time, 4 partner pages at a time.",
          "Read the verdict and the Link exchange status table, and download the table if you want a record.",
          "Raise any one-sided exchange with the partner, then run the check again.",
        ],
        sections: [
          {
            h: "What do the Reciprocal Link Checker results mean?",
            p: [
              "The Reciprocal Link Checker gives each partner one of five results and counts four figures: Partners checked, Reciprocal, Not linking back and You do not link.",
              "The verdict is Missing links back when at least one partner you link to does not link back, All reciprocal when every pair is complete, and Mixed in every other case, for example when a partner links to you but you do not link to it.",
            ],
            list: [
              "Reciprocal: your page links to the partner's domain and the partner page links to yours. The result ignores rel values, so read the two cells: a pair where one link is nofollow is still listed as Reciprocal.",
              "You link, they do not: your page links to the partner, but the partner page has no link to your domain. This is the result to act on first.",
              "They link, you do not: the partner page links to you, but your page has no link to the partner's domain.",
              "No links either way: neither page links to the other.",
              "Could not check: the partner page could not be fetched or is not an HTML page. If your own page cannot be loaded, the whole check stops with an error instead.",
            ],
          },
          {
            h: "Example: what does a Reciprocal Link Checker report look like?",
            p: ["The example below was produced by running the Reciprocal Link Checker's code on test pages: a page at yoursite.example/partners/ that links to partner.example and blog.example.org with followed links and to shop.example.co.uk with a nofollow link, and four partner pages. The result was 4 partners checked, 2 Reciprocal, 1 Not linking back and 1 You do not link, with the verdict Missing links back: 1 partner that you link to does not link back from the page you gave. Row by row:"],
            list: [
              "partner.example/links/: Reciprocal. They link to you: Yes, anchor Your Site, followed. You link to them: Yes, anchor Partner, followed.",
              "blog.example.org/friends/: You link, they do not. They link to you: No. You link to them: Yes, anchor Blog, followed.",
              "shop.example.co.uk/friends/: Reciprocal. They link to you: Yes, through a ugc link to blog.yoursite.example. You link to them: Yes, but nofollow. Neither link is followed, which the result itself does not flag.",
              "other.example/links/: They link, you do not. They link to you: Yes, followed. You link to them: No.",
            ],
          },
          {
            h: "Are reciprocal links bad for SEO?",
            p: [
              "Reciprocal links are not bad for SEO in themselves: sites in the same field link to each other for their readers all the time. Google's spam policies for web search, checked in December 2026, list \"excessive link exchanges (Link to me and I'll link to you) or partner pages exclusively for the sake of cross-linking\" as link spam. The risk grows with scale and with unrelated partners, such as dozens of swaps with sites outside your topic, or a links page that exists only to trade links.",
              "Google's link spam policy also says it is not a violation to have such links when they carry rel=\"nofollow\" or rel=\"sponsored\". Keep exchanges to sites your visitors would find useful, and use the Reciprocal Link Checker to keep the pairs you agreed to in order.",
            ],
          },
          {
            h: "What can the Reciprocal Link Checker not see?",
            p: ["The Reciprocal Link Checker reads the HTML each server sends, once, from the Passive Array server. Its limits:"],
            list: [
              "Links added by JavaScript after the page loads, because the tool does not run scripts.",
              "Links on other pages of either site. If a partner moved its link to another page, the result stays You link, they do not until you enter the new address.",
              "A page-level robots nofollow rule on the partner page. The Partner page status column shows noindex, but the tool does not check the robots nofollow rule. The Live Backlink Checker does.",
              "Error pages. A partner page that returns 404 is still read, and its status appears in the Partner page status column, so check that column before you contact the partner.",
              "Links past the first 1.5 MB of a page's HTML, because larger pages are cut off at that point.",
            ],
          },
        ],
        faq: [
          ["What is a reciprocal link?", "A reciprocal link is a link one site gives another in return for a link back, so the two sites link to each other. Reciprocal links happen naturally between related sites, and some are arranged on purpose as link exchanges."],
          ["How many reciprocal links are too many?", "Google publishes no number. Google's spam policies call out excessive link exchanges and partner pages made only for cross-linking, so judge by purpose rather than count: a few exchanges with related sites your readers use are normal, while a page of swaps with unrelated sites is the pattern the policy describes."],
          ["The partner links to me from a different page. Why does it say no?", "The Reciprocal Link Checker reads only the partner page you enter. Enter the exact address of the page that holds the link back, then run the check again."],
          ["Does it matter if the link back is nofollow?", "A nofollow, sponsored or ugc link back asks search engines not to pass ranking credit, so an exchange where your link is followed and theirs is not is uneven. The Reciprocal Link Checker shows the rel value of both links so you can raise it with the partner."],
          ["Is anything I enter stored?", "No. The Reciprocal Link Checker fetches the pages when you press Check link exchange and stores nothing."],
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
      guideUpdated: "December 2026 against Google Search Central's link best practices",
      guide: {
        about: [
          "The free Internal Link Finder from Passive Array finds internal linking opportunities: pages on your site that mention a keyword in their body text but do not yet link to the page you want to rank for it. It reads your sitemap, or a list of URLs you paste, scans the main content of up to 30 pages, and lists each page that mentions the keyword without linking to your target page, with the sentence where the link would fit.",
          "These are the easiest internal links to add, because the content already talks about the topic. Turning an existing mention into a link needs no new copy, only an edit to a sentence that is already there.",
          "Passive Array's server fetches the pages and reads the HTML each one sends, without running JavaScript. The Internal Link Finder is free, needs no account, and does not save the addresses, the keyword or the results.",
        ],
        how: [
          "Enter your sitemap address, such as https://example.com/sitemap.xml, or paste the URLs of the pages to scan, one per line.",
          "Type the keyword or phrase a reader would expect to be a link, for example email marketing.",
          "Enter the address of the page the new links should point to.",
          "Press Find link opportunities and read the Pages to add a link from table.",
          "Open each page listed, find the quoted sentence and turn the mention into a link to the target page.",
        ],
        sections: [
          {
            h: "What counts as an internal link opportunity?",
            p: [
              "The Internal Link Finder counts a page as an internal link opportunity when its main content contains the keyword at least once and contains no link to the target page.",
              "The keyword match is case-insensitive and matches whole words only, so email marketing matches Email Marketing and an email marketing split across a line break, but a search for seo does not match seoul. The target page itself is never listed, and files such as images, PDFs, CSS and JavaScript are skipped.",
              "The target address is matched without the scheme, the www prefix, the trailing slash and any #fragment, so http://www.example.com/page/ and https://example.com/page count as the same page. A query string is kept, so a link to /page?ref=nav is treated as a different address.",
            ],
          },
          {
            h: "Why does the tool ignore menus, headers and footers?",
            p: [
              "The Internal Link Finder ignores navigation, headers, footers, sidebars and forms because a link repeated on every page in a menu is not the same signal as a link placed in a sentence about the topic.",
              "Both the keyword search and the link check use the main content only: the main element, or else the article element, or else the body with those parts removed. A page that reaches the target only through the menu, header or footer is still listed as an opportunity, with the note Links to the target only from the menu, header or footer.",
              "Google's link best practices give the reason for in-context links: \"Think about what other resources on your site could help your readers understand a given page on your site, and link to those pages in context.\"",
            ],
          },
          {
            h: "How do you read the results?",
            p: [
              "The Internal Link Finder shows four counts first: pages scanned, link opportunities, pages that already link to the target in the content, and pages that mention the keyword at all. Below the counts are two tables:",
            ],
            list: [
              "Pages to add a link from: each opportunity, sorted by number of mentions, with the first sentence that contains the keyword (cut at 260 characters) and a note when the only link to the target is in the menu, header or footer. Download it as internal-link-opportunities.csv or copy it.",
              "Pages that already link to the target: the pages that link from their main content, with how often each mentions the keyword.",
              "If no opportunity is found, try a shorter phrase or a related term; a long exact phrase often appears nowhere in the text.",
            ],
          },
          {
            h: "How should you write the new links?",
            p: [
              "Link the words that describe the target page, and only where the sentence is about that topic. Google's link best practices say: \"Good anchor text is descriptive, reasonably concise, and relevant to the page that it's on and to the page it links to.\"",
              "Use a normal HTML link. Google's link best practices say: \"Generally, Google can only crawl your link if it's an <a> HTML element (also known as anchor element) with an href attribute.\" A link made with a script or a button with a click handler may not be followed.",
              "One link from a page to the same target is enough. Start with the pages that mention the keyword most often, because the topic is central to those pages.",
            ],
          },
          {
            h: "What can the Internal Link Finder not do?",
            p: [
              "The Internal Link Finder scans 30 pages per run and searches for one keyword at a time. It also has these limits:",
            ],
            list: [
              "From a sitemap index it reads the first 3 child sitemaps and scans the first 30 page URLs. On a larger site, paste the URLs of the section you care about.",
              "Pages that do not answer with status 200 are skipped and counted as not read.",
              "Text and links added by JavaScript after the page loads are not seen.",
              "It finds pages that mention the keyword, not pages that discuss the topic in other words. Run it again with synonyms.",
              "To find pages with no internal links at all, use the Orphan Page Finder; to see how many clicks a page is from the homepage, use the Click Depth Checker.",
            ],
          },
        ],
        faq: [
          ["Why do internal links matter for SEO?", "Internal links help search engines find pages, show which pages you treat as important, and describe the linked page through the anchor text. Google's link best practices say: \"Every page you care about should have a link from at least one other page on your site.\" They also keep visitors moving through the site."],
          ["How many internal links should point to a page?", "Google gives no set number of internal links per page. Link an important page from every relevant page that mentions its topic, with descriptive anchor text, and do not leave a page you want indexed reachable only through the sitemap."],
          ["Should I use the exact keyword as anchor text every time?", "No. For internal links, a clear descriptive anchor is fine and some repetition is natural, but vary the wording where the sentence calls for it so each link reads as part of the sentence."],
          ["Does the Internal Link Finder add the links for me?", "No. The Internal Link Finder only reads your pages. It lists the page and the sentence, and you add the link in your CMS or HTML."],
          ["Can I scan more than 30 pages?", "Not in one run. Paste a different list of up to 30 URLs and run the Internal Link Finder again, one section of the site at a time."],
        ],
      },
    },
    {
      slug: "orphan-page-finder", name: "Orphan Page Finder", kind: "F", button: "Find orphan pages",
      lead: "Find orphan pages: compare a sitemap with the internal links on up to 40 pages and list the URLs that no other page links to. Built for small sites.",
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
      guideUpdated: "December 2026 against Google Search Central's link best practices and sitemaps overview",
      guide: {
        about: [
          "The free Orphan Page Finder from Passive Array finds orphan pages: URLs in your sitemap that no other page on the same site links to. It reads your sitemap, fetches the homepage and the sitemap pages, up to " + CRAWL_CAP + " pages in all, collects every internal link on them, and lists the sitemap URLs that received no link at all.",
          "An orphan page can be reached only through the sitemap or a link from another site. Visitors cannot click their way to it, and search engines, which find most pages by following links, may crawl it rarely. Google's link best practices say: \"Every page you care about should have a link from at least one other page on your site.\"",
          "Passive Array's server fetches the pages and reads the HTML each one sends, without running JavaScript. The Orphan Page Finder is free, needs no account, and does not save the sitemap or the results.",
        ],
        how: [
          "Enter your sitemap address, such as https://example.com/sitemap.xml, or just the domain. With a domain, the tool reads /sitemap.xml at the root of the site.",
          "Press Find orphan pages and wait while up to " + CRAWL_CAP + " pages are read, 4 at a time.",
          "Read the verdict: Orphan pages when every sitemap page was read, or Possible orphans when the site has more pages than the tool reads.",
          "Link each orphan page from a relevant page, or take it out of the sitemap if it is no longer wanted.",
        ],
        sections: [
          {
            h: "What counts as an orphan page in the Orphan Page Finder?",
            p: [
              "The Orphan Page Finder counts a sitemap URL as an orphan page when none of the pages it read contains a link to it.",
              "Every link on a page counts, including links in menus, headers and footers and links marked nofollow, so a page linked only from the main menu is not an orphan. A link from a page to itself does not count, and the homepage is never listed as an orphan.",
              "Only sitemap URLs on the same host as the sitemap are checked. Addresses are matched without the scheme, the www prefix, the trailing slash and any #fragment, so http://www.example.com/page/ and https://example.com/page count as the same page. A query string is kept, so a link to /page?ref=nav does not count as a link to /page. Files in the sitemap, such as PDFs and images, are checked for links pointing to them but are not read themselves.",
            ],
          },
          {
            h: "What is the difference between orphan pages and possible orphans?",
            p: ["The Orphan Page Finder says Orphan pages when it read every page in the sitemap, and Possible orphans when the sitemap lists more pages than it can read in one run."],
            list: [
              "Orphan pages: the homepage and all the sitemap pages fit within " + CRAWL_CAP + " pages, so every page was read and the list is complete for the links the HTML contains.",
              "Possible orphans: the sitemap lists more pages, so the tool reads the homepage and the first sitemap pages, " + CRAWL_CAP + " in total. A URL in the list may still be linked from a page that was not read, so check each one by hand or with a full site crawler.",
            ],
          },
          {
            h: "How do you read the Orphan Page Finder results?",
            p: ["The Orphan Page Finder shows four counts first: URLs in the sitemap, pages read, orphan pages (or possible orphans), and pages linked from one page only. Below the counts are the tables and notes:"],
            list: [
              "Orphan pages: each orphan URL with its status when read, up to 500 rows. A 404 or 410 there means the sitemap lists a broken URL, which belongs out of the sitemap rather than in a new link. Not read means the page was not fetched, either because it was beyond the " + CRAWL_CAP + "-page limit or because it did not answer. Download the table as orphan-pages.csv.",
              "Linked from only one page: sitemap URLs with exactly one internal link and the page that links to them, up to 200 rows. Each of these pages becomes an orphan if that one link is removed.",
              "A note on links outside the sitemap: internal URLs that the pages link to but that are not in the sitemap read. If they should be indexed and are not in another sitemap, add them.",
            ],
          },
          {
            h: "How do you fix an orphan page?",
            p: [
              "Fix an orphan page by linking to it from at least one relevant page on the site, in the body text where the topic comes up: a parent category, a related article or a hub page. Use a normal HTML link, because Google's link best practices say: \"Generally, Google can only crawl your link if it's an <a> HTML element (also known as anchor element) with an href attribute.\"",
              "If the page is no longer wanted, remove it from the sitemap and either redirect it to the closest current page or let it return 404 or 410. For pages linked from only one page, add a second link from another relevant page, so one edit cannot orphan them. The Internal Link Finder on Passive Array finds pages that already mention the topic and could carry the new link.",
            ],
          },
          {
            h: "What can the Orphan Page Finder not do?",
            p: ["The Orphan Page Finder reads at most " + CRAWL_CAP + " pages per run and finds orphans only among the URLs listed in the sitemap. It also has these limits:"],
            list: [
              "From a sitemap index it reads the first 3 child sitemaps.",
              "With a domain, it reads /sitemap.xml only. If the sitemap is somewhere else, find the Sitemap: line in robots.txt and enter that full address.",
              "A page that is in no sitemap and has no internal links cannot be found, because the tool learns which pages exist from the sitemap.",
              "Links added by JavaScript after the page loads are not seen, so a page linked only from a script-built menu can show as an orphan.",
              "It is a sample check for small sites, not a full site crawler. To see how many clicks a page is from the homepage, use the Click Depth Checker.",
            ],
          },
        ],
        faq: [
          ["What is an orphan page?", "An orphan page is a page that no other page on the same website links to. Visitors cannot reach it by clicking through the site, and search engines can find it only through a sitemap or a link from another site."],
          ["Can an orphan page still be indexed by Google?", "Yes, if Google knows the URL from the sitemap or from a link on another site. A sitemap is not a guarantee, though: Google's sitemaps overview says it \"doesn't guarantee that all the items in your sitemap will be crawled and indexed.\" An internal link from a relevant page is the reliable way to make sure a page is found."],
          ["Do links in menus and footers count?", "Yes. The Orphan Page Finder counts every link on a page, including menu, header and footer links, so a page linked only from the navigation is not an orphan. To find in-content linking opportunities, use the Internal Link Finder."],
          ["Why does the Orphan Page Finder say possible orphans?", "The sitemap lists more pages than the Orphan Page Finder reads in one run, which is " + CRAWL_CAP + " pages including the homepage. A page with no link from the pages read may still be linked from a page that was not read, so check those URLs by hand or with a full crawler."],
          ["Is an orphan page the same as a page with no backlinks?", "No. An orphan page has no internal links from your own site; backlinks are links from other websites. A page can have backlinks and still be an orphan. To check a link from another site, use the Live Backlink Checker."],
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
      guideUpdated: "December 2026 against Google Search Central's crawlable links guidance",
      guide: {
        about: [
          "The Click Depth Checker is a free Passive Array tool, with no sign-up, that measures click depth: the smallest number of clicks it takes to reach a page from the homepage by following links. Enter a homepage and the tool crawls the site level by level, records the depth at which each page is first found and shows how many pages sit at each depth. Enter a second address to see how deep that one page is and the shortest path the crawl found to it.",
          "Click depth matters because search engines find most pages by following links from pages they already know. Google's crawlable links guidance says \"Every page you care about should have a link from at least one other page on your site.\" In a 2018 Google Webmaster Central hangout, reported by Search Engine Journal, Google's John Mueller said what matters is \"how easy it is to actually find the content\", and that pages several clicks from the homepage are harder for Google to see as important.",
          "The Click Depth Checker is a sample crawler for small sites. It fetches at most " + CRAWL_CAP + " pages, four at a time, follows links on the same host only (www and non-www count as one host) and reads the HTML each page sends without running JavaScript. Passive Array's server fetches the pages live and stores nothing.",
        ],
        how: [
          "Enter the homepage address, such as https://example.com/. Any start page works, but depth is always counted from the page you enter.",
          "Optionally, enter a Page to locate on the same site, such as a blog post or product page. A page on another site is refused.",
          "Press Measure click depth and wait while up to " + CRAWL_CAP + " pages are crawled.",
          "Read the four figures, the verdict for the page you entered, the shortest path and the Pages by click depth chart.",
          "Download click-depth.csv for the full list, then add links from shallow pages to any important page that is more than 3 clicks deep.",
        ],
        sections: [
          {
            h: "How does the Click Depth Checker count clicks?",
            p: ["The Click Depth Checker counts clicks breadth first: the homepage is depth 0, every page it links to is depth 1, every new page those pages link to is depth 2, and so on. A page keeps the depth at which it was first found, which is the shortest path through the pages crawled. The link rules:"],
            list: [
              "Every link in a page's HTML counts, including menu, header, footer and nofollow links, because each one is a path a visitor or crawler can follow.",
              "Links to images, PDFs, CSS, JavaScript and other files are skipped. Only page addresses count.",
              "Addresses that differ only in http or https, www, a trailing slash or a #fragment count as one page. Addresses with different query strings count as separate pages.",
              "Links to other hosts, including subdomains such as blog.example.com, are not followed.",
              "A page that redirects to another site is not crawled further, and its status shows (redirects).",
            ],
          },
          {
            h: "What do the Click Depth Checker results mean?",
            p: ["The Click Depth Checker reports four figures, a verdict when you entered a page to locate, and three views of the crawl:"],
            list: [
              "Pages found: every same-site page address the crawl saw, crawled or not.",
              "Pages crawled: the pages actually fetched, at most " + CRAWL_CAP + ".",
              "Deepest level found: the largest depth among the pages found. When the crawl stops at " + CRAWL_CAP + " pages, this is the deepest level reached, not the deepest level of the site.",
              "More than 3 clicks deep: pages found at depth 4 or more.",
              "Verdict: the page to locate is shown as a number of clicks from the homepage, passing at 3 clicks or fewer and with a warning above 3, or as Not reached.",
              "Shortest path found: each click from the homepage to the page you entered.",
              "Pages by click depth: a bar for each level, from the homepage down.",
              "All pages found: Depth, URL, Title, Status, Reached from (the page where the link was first found) and Internal links out (unique same-site page links on that page). Pages found as links but not fetched show Not crawled. The table downloads as click-depth.csv.",
            ],
          },
          {
            h: "What is a good click depth?",
            p: [
              "A good click depth for important pages is 3 clicks or fewer from the homepage. The 3-click figure is a common SEO rule of thumb, not a Google rule: Google has published no click depth threshold. The Click Depth Checker uses 3 as its line, so a page at 3 clicks or fewer passes and a deeper page gets a warning.",
              "Click depth matters most for pages you want found and ranked, such as product, service and key article pages. Archive, tag and old paginated pages often sit deeper, which is usually acceptable. The rule gets harder to meet as a site grows, so on a large site aim to keep each important page close to a hub page that is itself close to the homepage.",
            ],
          },
          {
            h: "How do you reduce click depth?",
            p: ["Reduce click depth by adding links to deep pages from pages that are closer to the homepage. Practical ways:"],
            list: [
              "Link deep pages from category or hub pages, and link those hubs from the main menu.",
              "Link related articles and products to each other inside the content.",
              "Show recent or popular pages on the homepage.",
              "Use numbered pagination instead of only a Next link, so old posts in a long list are fewer clicks away.",
              "Add an HTML sitemap page linked from the footer, which puts every page it lists within 2 clicks of the homepage.",
            ],
          },
          {
            h: "Why is a page Not reached by the Click Depth Checker?",
            p: [
              "A page is Not reached when none of the crawled pages links to it. The Click Depth Checker gives one of two reasons. If the crawl stopped at its page limit, the page may simply be deeper than the pages crawled. If the crawl covered every page it could reach, no page on the site links to the page, so it may be an orphan page.",
              "Two other causes are common: the only links to the page are added by JavaScript after the page loads, which the Click Depth Checker does not run, or the page is linked only from a sitemap or from other sites. To check pages against the sitemap, use the Orphan Page Finder.",
            ],
          },
          {
            h: "Example: what does the Click Depth Checker report for passivearray.com?",
            p: ["The Click Depth Checker's built-in example crawls https://passivearray.com/ and locates https://passivearray.com/pricing/. In a run on 23 December 2026, the result was:"],
            list: [
              "Verdict: 1 click from the homepage, with the shortest path Start, then Click 1 on the pricing page.",
              "Pages found: 249. Pages crawled: 40. More than 3 clicks deep: 0.",
              "Pages by click depth: 1 homepage, 101 pages at 1 click and 147 pages at 2 clicks.",
              "Deepest level found: 2. The crawl stopped at 40 pages with more still queued, so the result notes that deeper levels are incomplete. On a site of this size the figures show the top levels only.",
            ],
          },
          {
            h: "What can the Click Depth Checker not do?",
            p: ["The Click Depth Checker is a sample check for small sites, not a full site crawler. Its limits:"],
            list: [
              "It fetches at most " + CRAWL_CAP + " pages per run, so on a larger site deeper levels are incomplete and the deepest level found is a minimum.",
              "It does not run JavaScript, so links added by scripts are not seen.",
              "It starts from one address and follows one host, so subdomains need their own run.",
              "It does not read robots.txt or the sitemap, so it may count pages that search engines are blocked from crawling, and it cannot find pages that no crawled page links to.",
              "When the crawl is cut short, a page found at 3 or more clicks may have a shorter path through a page that was not crawled.",
            ],
          },
        ],
        faq: [
          ["What is click depth?", "Click depth is the smallest number of clicks needed to reach a page from the homepage by following links on the site. The homepage has a click depth of 0, and a page linked directly from the homepage has a click depth of 1."],
          ["Is click depth the same as URL depth?", "No. URL depth is the number of folders in a page's address, while click depth is the number of clicks from the homepage. A page at example.com/a/b/c/ can be one click from the homepage. Search Engine Journal reported in 2018 that Google's John Mueller said Google does not count slashes in URLs and that how many links you have to click through matters more."],
          ["Is click depth a Google ranking factor?", "Google has not named click depth as a ranking factor. Google's guidance is that every page you care about should be linked from at least one other page on your site. Google's John Mueller has said that pages fewer clicks from the homepage are easier for Google to find and to see as important."],
          ["Do menu and footer links count toward click depth?", "Yes. The Click Depth Checker counts every link in a page's HTML, including menu, header and footer links, so a page linked from the main menu is 1 click from the homepage."],
          ["How many pages does the Click Depth Checker crawl?", "The Click Depth Checker crawls up to " + CRAWL_CAP + " pages per run, four at a time, starting from the address you enter. On a site with " + CRAWL_CAP + " pages or fewer you get every page and its true depth; on a larger site you get the top levels."],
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
      guideUpdated: "December 2026 against the Open PageRank methodology and API pages (Keywords Everywhere) and the Tranco list documentation",
      guide: {
        about: [
          "The Domain Rank Checker is a free Passive Array tool, with no sign-up, that looks up one domain's Open PageRank score, a 0 to 10 estimate of link authority, and its place in the Tranco list of the one million most visited websites. The two numbers answer different questions: how strongly other sites link to the domain, and how much the domain is visited. Nothing you enter is stored.",
          "Open PageRank is a free authority score, now run by Keywords Everywhere after it began at DomCop. As of December 2026, the Open PageRank methodology page says every score comes from the Common Crawl web graph, which is added about once a month, and that \"a domain is important when other important domains link to it\", the idea behind the original PageRank algorithm. The scale is logarithmic: the methodology page maps scores of 8 to 10 to the most-linked sites on the web and 0 to 2 to new, small or lightly linked domains.",
          "The Domain Rank Checker reduces the entry to its main domain, so https://blog.example.com/page/ is checked as example.com. Both lookups run at the same time, and when Open PageRank cannot answer, the Tranco rank is still shown.",
        ],
        how: [
          "Enter a domain, such as example.com. A full URL works too, because the tool keeps only the main domain.",
          "Press Check domain rank.",
          "Read the verdict and the four figures.",
          "If the domain is in the Tranco list, read the Tranco rank by day table, where a lower number is a better rank, and download it as tranco-rank.csv if you want to keep it.",
          "To compare your domain with competitors or link prospects, run each one, or paste up to 25 domains into the Bulk Domain Rank Checker.",
        ],
        sections: [
          {
            h: "What do the Domain Rank Checker results mean?",
            p: ["The Domain Rank Checker shows four figures, a verdict and a Tranco block:"],
            list: [
              "Open PageRank: the score to two decimals, out of 10.",
              "Rounded score: Open PageRank's whole-number version of the score.",
              "Global rank by score: the domain's position among all domains Open PageRank scores, where #1 is the highest. Domains without a position show Not ranked.",
              "Tranco popularity rank: the domain's latest daily rank in the Tranco list, or Not in top million.",
              "Tranco rank by day: one row per daily list, latest first, for the period the Tranco API returns, which is at least the past 30 days. The table downloads as tranco-rank.csv. A domain outside the list gets a one-line note instead.",
            ],
          },
          {
            h: "What do the Strong, Established and Low verdicts mean?",
            p: ["The Domain Rank Checker sorts the Open PageRank score into three bands. These bands are Passive Array's reading of the score, not bands set by Open PageRank or Google:"],
            list: [
              "Strong: a score of 6 or more. Few sites reach this level of link authority.",
              "Established: a score from 3.5 to just under 6, typical of an established site with links from many other sites.",
              "Low: a score under 3.5, which is normal for new and small sites with few links pointing to them.",
              "Whatever the band, compare the score with the sites you compete with before deciding whether links are the gap. A Low verdict is not a fault to fix on its own.",
            ],
          },
          {
            h: "What happens when the Open PageRank score is not available?",
            p: ["When Open PageRank gives no score, the Domain Rank Checker says why and shows the Tranco rank in its place. There are two cases:"],
            list: [
              "Authority score unavailable: the Open PageRank service did not answer, or no API key is set up on the site. The figures then show Open PageRank as Not available, the Tranco popularity rank and the best Tranco rank in the recent period.",
              "No score on record: Open PageRank answered but has no score for the domain. New sites and sites with very few links are often missing from its data.",
            ],
          },
          {
            h: "What does the Tranco rank tell you about a domain?",
            p: [
              "The Tranco rank tells you how popular a domain is compared with the one million most visited websites, where #1 is the most popular. Tranco is a research list created by university security researchers and presented at the NDSS Symposium in 2019. As of December 2026 it averages rankings from five providers (Cisco Umbrella, Majestic, Farsight, the Chrome UX Report and Cloudflare Radar) over 30 days and publishes a new list daily, which makes it hard to manipulate and slow to move.",
              "Most websites are not in the Tranco list, so Not in top million is the usual answer for a small business or a new blog and says nothing about search rankings. Small day-to-day movements are noise, especially outside the top 100,000. For a domain's Tranco history alone, the Top Sites Rank Lookup shows the best rank, lowest rank and change over the period.",
            ],
          },
          {
            h: "Example: what does the Domain Rank Checker report for wordpress.org?",
            p: ["The Domain Rank Checker's built-in example checks wordpress.org. The Tranco part of the result, from a run on 23 December 2026:"],
            list: [
              "Tranco popularity rank: #65, from the list of 22 December 2026.",
              "Best recent rank: #59.",
              "Tranco rank by day: 37 daily ranks, from 16 November to 22 December 2026, between #59 and #71.",
              "Open PageRank: the lookup did not answer in that run, so the result showed Authority score unavailable and no Open PageRank figures.",
            ],
          },
          {
            h: "How do you use a domain rank score?",
            p: ["Use a domain rank score to compare sites, not as a target. Three practical uses, and one rule:"],
            list: [
              "Competitor gap: check the domains that rank for the searches you want. A score a little below theirs can be overcome with better pages; a large gap means links will matter.",
              "Vetting a site: before you pitch or partner with a site, a very low score and no Tranco rank show a site few others link to or visit.",
              "Tracking: check your own domain every few months. Open PageRank uses a monthly web graph, so weekly checks will rarely change.",
              "Relevance comes first in every case. A link from a small site on your exact topic can be worth more to you than a link from a strong site on an unrelated one.",
            ],
          },
          {
            h: "What can the Domain Rank Checker not do?",
            p: ["The Domain Rank Checker gives two outside estimates for one domain. Its limits:"],
            list: [
              "One domain per check. For up to 25 domains at once, use the Bulk Domain Rank Checker.",
              "Main domains only. Subdomains and single pages are not scored on their own.",
              "No backlink lists. The score says how strong the domain is, not which sites link to it.",
              "Monthly data. A new link can take weeks to show up in the Open PageRank score.",
              "The Open PageRank score does not match Moz's Domain Authority, Ahrefs's Domain Rating or other vendors' scores, because each is built from a different crawl.",
              "Neither number is used by Google.",
            ],
          },
        ],
        faq: [
          ["Is the Domain Rank Checker score the same as Domain Authority or Domain Rating?", "No. The Domain Rank Checker shows Open PageRank, a free score built from the Common Crawl web graph. Domain Authority is Moz's metric and Domain Rating is Ahrefs's, each built from its own crawl. All three estimate link strength, but on different data, so the numbers are not interchangeable."],
          ["What is a good domain rank?", "A good domain rank is one close to or above the sites you compete with for the same searches. Open PageRank's methodology page puts the most-linked sites on the web at 8 to 10 and new or lightly linked domains at 0 to 2, and most small business sites sit well below the top of the scale."],
          ["How do I raise my Open PageRank score?", "Earn links from relevant, well-linked sites: publish things worth citing, get listed where your industry looks, and build relationships with sites in your field. Open PageRank is recalculated from a monthly web graph, so the score moves over months, not days."],
          ["Does Google use domain rank scores?", "No. Open PageRank, Domain Authority and Domain Rating are third-party estimates. Google uses its own systems, and none of these scores is an input to Google rankings."],
          ["Why is my domain not in the Tranco list?", "The Tranco list holds only the one million most visited websites, so most sites, including many healthy businesses, are not in it. Being outside the list says nothing about search rankings."],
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
      guideUpdated: "December 2026 against the Open PageRank methodology and API pages (Keywords Everywhere) and the Tranco list documentation",
      guide: {
        about: [
          "The Bulk Domain Rank Checker is a free Passive Array tool, with no sign-up, that compares the Open PageRank score of up to 25 domains in one run. Paste your own site, the sites that outrank you or a list of link prospects, and the tool returns each domain's score on a 0 to 10 scale, sorted from highest to lowest, with a bar chart and a table that downloads as domain-rank.csv. Nothing you enter is stored.",
          "Open PageRank is a free domain authority score, now run by Keywords Everywhere after it began at DomCop. As of December 2026, the Open PageRank methodology page says every score comes from the Common Crawl web graph, which covers over 118 million registered domains, and that a new graph is added about once a month. A domain scores higher when other well-linked domains link to it, which is the idea behind the original PageRank algorithm. The scale is logarithmic, so each step up the scale is harder to reach than the one before.",
          "The Bulk Domain Rank Checker reduces every entry to its main domain before the lookup, so https://blog.example.com/page/ is checked as example.com, and duplicate domains are removed. All the domains go to Open PageRank in a single request, which is why 25 domains take about as long as one.",
        ],
        how: [
          "Paste the domains into the box, one per line. A full URL works too, because the tool keeps only the domain. Only the first item on each line is read, so a comma separated list on one line checks only its first domain.",
          "Keep the list to 25 domains or fewer after duplicates are removed. A longer list is refused with a message to split it.",
          "Press Check domains.",
          "Read the four figures (domains checked, with a score, highest and average), then the chart and the Scores table.",
          "Download domain-rank.csv to sort the list or merge it with an outreach spreadsheet.",
        ],
        sections: [
          {
            h: "What do the Bulk Domain Rank Checker results mean?",
            p: ["The Bulk Domain Rank Checker shows four figures, a chart and a table:"],
            list: [
              "Domains checked: the number of unique domains after cleanup.",
              "With a score: how many of those domains Open PageRank has a score for.",
              "Highest: the top score in the list, with its domain.",
              "Average: the mean score of the scored domains only. Domains with no score are left out of the average, so the figure is not pulled down by unknown sites.",
              "Open PageRank by domain: a bar chart of the scored domains, highest first.",
              "Scores table: each domain with its Open PageRank score to two decimals and its global rank by score, the domain's position among all domains Open PageRank scores, where 1 is the highest. Domains Open PageRank has no record of show No score on record and are listed last.",
            ],
          },
          {
            h: "What happens when the Open PageRank score is not available?",
            p: [
              "When the Open PageRank service does not answer or has no API key on the site, the Bulk Domain Rank Checker says Authority score unavailable and shows the Tranco popularity rank instead. The fallback checks only the first 8 domains in your list, one at a time with a pause of about a second between them, because the Tranco API allows one query per second.",
              "The fallback table lists each domain's latest rank, its best rank in the recent period and the number of days it was listed, best ranked first, and downloads as domain-popularity-rank.csv. The Tranco API returns a domain's rank in the daily lists of at least the past 30 days. A domain outside the one million listed sites shows Not in the top million, which is the normal result for most small sites. When more than 8 domains were entered, a note says how many were left out.",
            ],
          },
          {
            h: "How is the Tranco rank different from Open PageRank?",
            p: [
              "The Tranco rank measures how popular a site is, while Open PageRank estimates how strongly the site is linked from other sites. Tranco is a research ranking of the one million most popular websites, created by researchers from KU Leuven, TU Delft and Université Grenoble Alpes and presented at the NDSS Symposium in 2019. As of December 2026, the Tranco list combines rankings from five providers (Cisco Umbrella, Majestic, Farsight, the Chrome UX Report and Cloudflare Radar), averages them over 30 days and publishes a new list every day.",
              "A site can have a strong link profile and still sit outside the Tranco top million, and a busy site can have few links. Read the two numbers as answers to different questions, and compare a list on one measure at a time.",
            ],
          },
          {
            h: "How should you use bulk domain scores?",
            p: ["Use bulk domain scores to prioritise, not to judge a site on its own. Two common uses:"],
            list: [
              "Link prospecting: sort a prospect list by score so the stronger sites get your outreach first, then drop the ones that are not relevant to your topic.",
              "Competitor comparison: line up the sites that rank for your target searches to see how far apart their link profiles are. A small gap can be closed with better pages; a large gap means links will matter.",
              "Relevance and the quality of the linking page matter more than any single domain score. Open PageRank is a third-party estimate, and Google does not use it.",
            ],
          },
          {
            h: "What can the Bulk Domain Rank Checker not do?",
            p: ["The Bulk Domain Rank Checker gives one score per domain from one data source. Its limits:"],
            list: [
              "Up to 25 domains per run. Split a longer list into several runs.",
              "Main domains only. Subdomains and single pages are not scored on their own.",
              "No backlink lists. The score says how strong a domain is, not which sites link to it.",
              "Monthly data. The Common Crawl web graph behind Open PageRank is updated about once a month, so a new link can take weeks to show up in the score.",
              "New and lightly linked domains often have no score on record.",
              "The Tranco fallback covers only the first 8 domains and measures popularity, not links.",
              "Open PageRank does not match Moz's Domain Authority, Ahrefs's Domain Rating or any other vendor's score, because each is built from a different crawl and formula.",
            ],
          },
        ],
        faq: [
          ["Is Open PageRank the same as Domain Authority?", "No. Domain Authority is Moz's metric and Domain Rating is Ahrefs's. Open PageRank is a separate, free score built from the Common Crawl web graph. All three estimate link strength on their own scales, and none of them is a Google metric."],
          ["Why do some domains show No score on record?", "Open PageRank has no score for that domain, which is common for new domains and for sites with very few links from other sites. The Bulk Domain Rank Checker lists those domains at the bottom of the table and leaves them out of the average."],
          ["Do subdomains get their own score?", "No. The Bulk Domain Rank Checker reduces each entry to its main domain, so blog.example.com and shop.example.com are both checked as example.com and counted once."],
          ["How many domains can I check at once?", "Up to 25 unique domains per run with the Open PageRank score. When the tool falls back to the Tranco popularity rank, it checks the first 8 domains only."],
          ["Does a higher Open PageRank score improve Google rankings?", "No. Open PageRank is an outside estimate of link authority, not a number Google uses. A higher score usually reflects more links from well-linked sites, and those links are what can matter in search, not the score itself."],
        ],
      },
    },
    {
      slug: "tranco-rank-lookup", name: "Top Sites Rank Lookup", kind: "A", button: "Look up rank",
      lead: "Look up a domain in the Tranco list of the one million most popular websites, with its daily rank, best and lowest rank over the past 30 days or more.",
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
      guideUpdated: "December 2026 against the Tranco list site, its methodology and API documentation, and the daily list WNLP9 (22 December 2026)",
      guide: {
        about: [
          "The Top Sites Rank Lookup is a free Passive Array tool, with no sign-up, that looks up one domain in the Tranco list, a research ranking of the one million most popular websites, and shows the domain's rank in every daily list of the past 30 days or more. A lower number is a better rank: #1 is the most popular site on the list. Nothing you enter is stored.",
          "Tranco is built from the rankings of several popularity providers, averaged over 30 days so that a single provider or a short burst of traffic cannot move a domain far. A new list is published every day. Tranco was created by security researchers from KU Leuven, TU Delft and Université Grenoble Alpes and presented at the NDSS Symposium in 2019, and researchers use it as an open, citable list of popular domains.",
          "The Top Sites Rank Lookup reduces your entry to its main domain before the lookup, because the standard Tranco list ranks registrable domains, such as wordpress.org or bbc.co.uk, and not subdomains such as blog.wordpress.org. The tool then asks the Tranco API for the domain's rank in each recent daily list. Tranco answers are cached for up to an hour, so a repeat check within the hour shows the same data.",
        ],
        how: [
          "Enter a domain, such as example.com. A full URL works too, because the tool keeps only the main domain.",
          "Press Look up rank.",
          "Read the four figures and the verdict. A domain outside the list gets the verdict Not in the top million instead.",
          "Read the Tranco rank by day table, latest list first, and download it as tranco-rank.csv if you want to keep a record or chart it.",
          "To see the rank next to a link authority score, check the same domain in the Domain Rank Checker.",
        ],
        sections: [
          {
            h: "What do the Top Sites Rank Lookup results mean?",
            p: ["The Top Sites Rank Lookup shows four figures, a verdict and a table. Every figure covers the daily lists the Tranco API returns, which the API documentation describes as at least the past 30 days:"],
            list: [
              "Latest rank: the domain's rank in the newest daily list, with that list's date.",
              "Best in period: the best rank, meaning the lowest number, in any daily list of the period.",
              "Lowest in period: the worst rank, meaning the highest number, in the period.",
              "Change over period: the oldest rank in the period minus the latest rank. Up means the domain climbed, Down means it fell, and None means the two ranks are the same.",
              "Verdict: Top 1,000 for a latest rank from #1 to #1,000, Top 10,000 up to #10,000, Top 100,000 up to #100,000, and Top 1 million for any other listed rank.",
              "Not in the top million: the domain has no rank in the recent daily lists. This verdict replaces the figures and the table.",
              "Tranco rank by day (lower is better): one row per daily list, latest first, which downloads as tranco-rank.csv.",
            ],
          },
          {
            h: "Which Tranco list does the Top Sites Rank Lookup use?",
            p: [
              "The Top Sites Rank Lookup reads the standard daily Tranco list, the default list that Tranco publishes every day. Each daily list has its own permanent ID. As of 23 December 2026, the newest list was WNLP9, made on 22 December 2026 from provider data for the 30 days from 23 November to 22 December 2026. Its settings, as published by the Tranco API, are five providers (Cisco Umbrella, Majestic, Farsight, the Chrome UX Report and Cloudflare Radar), one million domains, and registrable domains only.",
              "Tranco combines the providers with the Dowdall rule. In each provider's list on each day, the first domain gets 1 point, the second 1/2, the third 1/3 and so on, and Tranco ranks domains by the points they collect. The rule rewards domains that rank well with several providers on most days, more than a short spike in one provider's list. The providers measure different things, such as DNS lookups (Cisco Umbrella, Cloudflare Radar and Farsight), links (Majestic) and visits by Chrome users (the Chrome UX Report), so the Tranco rank is a blend of popularity signals and not a traffic count.",
            ],
          },
          {
            h: "Example: what does the Top Sites Rank Lookup report for wordpress.org?",
            p: ["The Top Sites Rank Lookup's built-in example checks wordpress.org. In a run on 23 December 2026, the result was:"],
            list: [
              "Latest rank: #65, from the list of 22 December 2026. The downloaded list WNLP9 also has wordpress.org at #65.",
              "Best in period: #59. Lowest in period: #71.",
              "Change over period: Up 4 places, from #69 on 16 November 2026, the oldest of the 37 daily lists returned.",
              "Verdict: Top 1,000.",
              "The same check for passivearray.com, a domain registered in October 2026, returned Not in the top million, the usual result for a small or new site.",
            ],
          },
          {
            h: "How should you use a Tranco rank?",
            p: ["Use a Tranco rank to compare how well known sites are, not as a traffic figure or a search ranking. Practical uses:"],
            list: [
              "Vetting a site: before you partner with, buy from or pitch to a site you do not know, a Tranco rank shows whether it is among the most popular sites on the web. Most genuine small sites are not listed, so a missing rank is not a warning sign.",
              "Comparing competitors: run each competitor's domain and compare the latest ranks. A rank in the top 10,000 and a rank near #900,000 describe very different sites.",
              "Watching a trend: download tranco-rank.csv every month to keep a longer history than the 30 or so days the tool shows.",
              "Reading movement: small day to day changes are noise, especially outside the top 100,000, where many domains have similar scores. A steady climb or fall over several weeks means more than a jump on one day.",
            ],
          },
          {
            h: "What can the Top Sites Rank Lookup not do?",
            p: ["The Top Sites Rank Lookup shows one domain's place in one research list. Its limits:"],
            list: [
              "It ranks only the one million domains in the Tranco list, so it says nothing about sites below that line.",
              "It checks main domains only. Subdomains and single pages have no rank of their own, and the tool's main domain rule is a simple one, so an address on a shared host, such as name.github.io, is checked as github.io.",
              "It shows only the recent daily lists the Tranco API returns, about 30 days or a little more, not the full history since 2019.",
              "It gives no visit numbers. A Tranco rank cannot be turned into monthly visitors, and it is not a Google metric or a ranking factor.",
              "The Tranco API allows about one lookup per second. When it is busy or down, the tool shows the error the source sent, such as The Tranco list answered 429, and the check can be run again a moment later.",
            ],
          },
        ],
        faq: [
          ["What is the Tranco list?", "The Tranco list is a free research ranking of the one million most popular websites, published every day. It combines the rankings of five providers (Cisco Umbrella, Majestic, Farsight, the Chrome UX Report and Cloudflare Radar) over 30 days, which makes it harder to manipulate than a single provider's list."],
          ["Is the Tranco rank a replacement for Alexa rank?", "For many uses, yes. Alexa's top sites ranking was retired by Amazon on 1 May 2022, and Tranco, which had already included Alexa as one of its sources, now ranks the most popular sites without it. Unlike Alexa, Tranco gives no traffic estimates, only a rank among the top one million."],
          ["Does a Tranco rank affect SEO?", "No. Google and other search engines do not use the Tranco rank. The rank is an outside measure of how popular a domain is, useful for comparing competitors or vetting a site, and a better rank is a result of popularity, not a cause of better search rankings."],
          ["Why is my site not in the Tranco list?", "The Tranco list holds only one million domains, so your site is not among the most popular domains in the providers' data over the past 30 days. That is true of most websites, including many healthy businesses, and it is not a fault to fix."],
          ["How often is the Tranco rank updated?", "Tranco publishes a new daily list, available by 0:00 UTC. Each list averages the providers' data over the previous 30 days, so a domain's rank moves slowly even when its traffic changes quickly. The Top Sites Rank Lookup caches answers for up to an hour."],
        ],
      },
    },
    {
      slug: "lost-page-finder", name: "Lost Page Finder", kind: "A", button: "Find lost pages",
      lead: "Find lost pages: pull up to 300 old URLs of a domain from the Wayback Machine, test 40 live, and see which now return 404 or 410, redirect or still load.",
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
      guideUpdated: "December 2026 against Google Search Central's guide to site moves with URL changes and the Wayback CDX server documentation",
      guide: {
        about: [
          "The free Lost Page Finder from Passive Array finds the lost pages of a domain: old URLs that the Wayback Machine archived and that now return an error. It asks the Wayback Machine for up to 300 archived HTML pages of the domain, tests 40 of them against the live site, and shows which return 404 or 410, which redirect and which still load, with a link to an archived copy of each.",
          "Sites lose pages in redesigns, platform moves and clean-ups. Every lost page that had links from other sites or regular visitors now sends them to an error page, so the lost URLs make a ready-made redirect list. The Lost Page Finder is also a quick check of an expired domain before you buy it.",
          "The Wayback Machine is the web archive run by the Internet Archive. The Lost Page Finder is free and needs no account; Passive Array's server tests the URLs live and does not save the domain or the results.",
        ],
        how: [
          "Enter the domain, such as example.com. A path is ignored, and a leading www. is dropped.",
          "Press Find lost pages and allow up to 25 seconds for the Wayback Machine to answer.",
          "Read the counts, then the Archived URLs tested table, which lists lost and broken URLs first, then redirects, then live pages.",
          "Redirect each lost URL that had links or visitors to the closest current page with a 301 redirect, or restore the page from its archived copy.",
        ],
        sections: [
          {
            h: "Which old URLs does the Lost Page Finder test?",
            p: [
              "The Lost Page Finder tests old URLs that the Wayback Machine captured as working HTML pages, up to 300 listed and 40 tested per run.",
              "It asks the Wayback Machine's CDX index for distinct URLs on the domain that were archived with status 200 as HTML. The archive returns them in its address order, which is alphabetical by URL, not by date or importance. The tool then changes http to https, drops :80 and :443 ports, skips files such as images, PDFs, CSS and JavaScript, and merges addresses that differ only in www, a trailing slash or a #fragment.",
              "Of that list, the Lost Page Finder tests the first 40 URLs without a query string. When fewer than 10 URLs have no query string, it tests the first 40 of all URLs instead.",
            ],
          },
          {
            h: "What do Lost, Redirects and Live mean in the results?",
            p: ["The Lost Page Finder gives each tested URL one of five states, based on what the live site answers today:"],
            list: [
              "Lost: the URL returns 404 or 410, either directly or at the end of its redirects.",
              "Error and a code: the URL returns another 4xx or 5xx status, such as 403 or 500.",
              "Unreachable: there was no answer within about 12 seconds, the redirects looped or went past 8 hops, or the host could not be reached.",
              "Redirects: the URL redirects at least once and the final page answers without an error. The Goes to column shows where it ends.",
              "Live: the URL loads directly.",
            ],
          },
          {
            h: "How do you read the Lost Page Finder counts and table?",
            p: ["The verdict counts Lost, Error and Unreachable URLs together as lost pages. The counts above the table show archived pages found (with a + when the 300 limit was reached), URLs tested live, lost (404 or 410), redirecting and still live. The table has the columns Now, URL, Status, Goes to and Archived copy, and downloads as lost-pages.csv. When the archive listed more URLs than were tested, the full list is shown below the table to download as archived-urls.txt."],
          },
          {
            h: "Should you redirect every lost page?",
            p: [
              "No. Redirect a lost URL when it has a clear current equivalent and it had links or visitors, and let the rest return 404 or 410. Google's guide to site moves with URL changes recommends \"server side permanent redirects from the old URLs to the new URLs\" and says to keep them \"for as long as possible, generally at least 1 year.\"",
              "For content that was removed for good, the same Google guide says to \"make sure those URLs correctly return an HTTP 404 or 410 error response code.\" It also warns: \"Don't redirect many old URLs to one irrelevant single URL destination, such as the home page of the new site.\" In the Lost Page Finder results, many Redirects rows whose Goes to column shows the homepage are a sign of that pattern.",
            ],
          },
          {
            h: "How do you restore a lost page from the Wayback Machine?",
            p: [
              "Restore a lost page by opening its archived copy from the Archived copy column, copying your own content and republishing it at the old address. The link opens the copy the Wayback Machine lists first for that URL, usually the earliest working capture, and the date beside it is that capture's date. To find newer copies, open the URL's calendar on the Wayback Machine.",
              "Republishing at the old address restores the page for everyone still linking to it, with no redirect needed. Only restore content you own or have the rights to use.",
            ],
          },
          {
            h: "What can the Lost Page Finder not do?",
            p: ["The Lost Page Finder only knows pages the Wayback Machine happened to archive, so its list of old URLs is never complete. It also has these limits:"],
            list: [
              "It lists up to 300 archived URLs per run in address order, so on a large site the list is the first 300 alphabetically, not the most important 300.",
              "It tests 40 URLs per run. To test the rest, download archived-urls.txt and run it through the HTTP Status Code Checker, which takes up to 50 URLs at a time.",
              "A soft 404, a \"not found\" page that returns status 200, is shown as Live.",
              "It has no traffic or backlink data. Use Google Search Console or a backlink tool to decide which lost URLs had links or visitors.",
              "The Wayback Machine is often slow at busy times. When it does not answer, the tool says Archive not answering; try again in a minute. Archive answers are cached for up to 15 minutes, so a repeat check can show the earlier list.",
              "It does not find broken links on your current pages. For that, use the Broken Link Checker.",
            ],
          },
        ],
        faq: [
          ["Why redirect old URLs?", "Links from other sites and old bookmarks still point at old URLs. A 301 redirect sends those visitors, and the value of those links, to a live page instead of an error page. Google's site-move guide recommends keeping such redirects for at least 1 year."],
          ["Should every lost URL be redirected?", "No. Redirect the lost URLs that have a clear replacement and that had links or traffic. Old pages with no equivalent can stay as 404 or 410, which Google's site-move guide names as the correct response for removed content."],
          ["Can I recover the content of a lost page?", "Often. Open the archived copy from the Lost Page Finder table. If it was your content, republish it at the old address, which restores the page for anyone still linking to it."],
          ["Why does the Lost Page Finder test only 40 URLs?", "The Lost Page Finder tests 40 URLs per run to keep each check fast and within the site's fair-use limits. The full archived list is offered as archived-urls.txt, so the remaining URLs can be checked with the HTTP Status Code Checker."],
          ["Why does the Lost Page Finder say Nothing archived?", "The Wayback Machine has no archived HTML pages for that domain. New or rarely visited sites are often not archived, and a site that blocked the archive has no captures to list."],
        ],
      },
    },
    {
      slug: "domain-history-checker", name: "Domain History Checker", kind: "A", button: "Check history",
      lead: "See when the Wayback Machine first archived a domain, how active it was each year, and whether gaps or a newer registration suggest it was dropped.",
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
      guideUpdated: "December 2026 against Google's spam policies for web search and the Wayback CDX server documentation",
      guide: {
        about: [
          "The Domain History Checker is a free Passive Array tool, with no sign-up, that shows the archive history of a domain. It asks the Wayback Machine, the web archive run by the Internet Archive, when the domain's homepage was first and last archived and in how many months of each year it was captured. The tool draws that timeline year by year and compares it with the domain's current registration date from the registry. Nothing you enter is stored.",
          "Domain history matters most before you buy an expired or second-hand domain, or when you judge a site you have just found. A domain that lapsed and was registered again can carry a past the new owner did not create, such as spam or an unrelated site. Since March 2024, Google's spam policies have named expired domain abuse, where \"an expired domain name is purchased and repurposed primarily to manipulate search rankings\" with content of little value to users.",
          "The Domain History Checker reads dates, not content, so it does not judge what the old site hosted. It links to the first and latest archived copies of the homepage and to the full Wayback Machine calendar, so you can look for yourself.",
        ],
        how: [
          "Enter the domain, such as example.com. A full URL works too, and the tool keeps the main domain, so blog.example.com is checked as example.com.",
          "Press Check history and allow up to 25 seconds for the Wayback Machine to answer.",
          "Read the verdict and the four figures, then the Months with archived copies, by year chart.",
          "Read What the history shows for gaps and the registration comparison.",
          "Open the first and latest archived copies under Look at the old site, and check the copies from the years either side of any gap.",
        ],
        sections: [
          {
            h: "What does the Domain History Checker count?",
            p: [
              "The Domain History Checker counts months, not snapshots: a month counts once if the Wayback Machine archived the domain's homepage address at least once in it. The tool asks the Wayback Machine's CDX index for captures of the homepage, keeps one capture per month, reads up to 3,000 months and groups them by year.",
              "Every capture counts whatever its status, so a month in which the archive saw only a redirect or an error page still counts as a month with captures. The registration date comes from the domain's registry through RDAP (the Registration Data Access Protocol), the structured successor to WHOIS.",
            ],
          },
          {
            h: "What do the Domain History Checker results mean?",
            p: ["The Domain History Checker shows four figures and three result blocks:"],
            list: [
              "First archived: the date of the first capture of the homepage.",
              "Last archived: the month of the most recent capture.",
              "Months with captures: the number of different months with at least one capture. A + after the number means the 3,000-month limit was reached.",
              "Years with no captures: the number of calendar years between the first and the last capture with no capture at all.",
              "Months with archived copies, by year: a bar for every year from the first capture to the last, from 0 to 12 months.",
              "What the history shows: one line with the first and last capture, one line on gaps, and one line comparing the archive history with the registration date.",
              "Look at the old site: links to the first capture, the latest capture and the full calendar of captures on the Wayback Machine.",
            ],
          },
          {
            h: "What do the Domain History Checker verdicts mean?",
            p: ["The Domain History Checker gives one verdict, chosen in this order:"],
            list: [
              "Probably re-registered: the archive history starts in an earlier year than the current registration, so the domain was most likely dropped and registered again. Check what it was used for before.",
              "Gaps in history: at least one calendar year between the first and the last capture has no captures.",
              "Short history: all captures fall in one year, so the history is too short to show a break.",
              "Continuous history: the archive has captures in every year since the first one.",
              "No history: the Wayback Machine has never archived the domain. The domain is new, has never hosted a public site, or blocked the archive. No history is neutral: there is no past to inspect, good or bad.",
              "Archive not answering: the Wayback Machine was slow or unavailable. Nothing is wrong with the domain; try again in a minute.",
            ],
          },
          {
            h: "How does the Domain History Checker spot a dropped domain?",
            p: [
              "The Domain History Checker looks for two signs that a domain lapsed. The first is a calendar year with no captures between the first and the last capture, which often means the site was offline or the domain had expired. The second is a current registration date in a later year than the first capture, which means someone ran a site on the domain before the current registration began.",
              "The registration check compares years only, so a domain dropped and registered again within the same calendar year as its first capture is not flagged. Some registries, including many country-code registries, do not publish a registration date through RDAP. In that case the Domain History Checker says the date could not be read and skips the comparison. For the full registration record, use the WHOIS Lookup or the Domain Age Checker.",
            ],
          },
          {
            h: "Example: what does the Domain History Checker report for passivearray.com?",
            p: ["The Domain History Checker's built-in example checks passivearray.com. In a run on 23 December 2026, the result was:"],
            list: [
              "First archived: 2026-10-08. Last archived: 2026-10. Months with captures: 1. Years with no captures: 0.",
              "Verdict: Short history. The archive first saw this domain in 2026 and has no earlier record of it.",
              "Registration: the current registration (2026-10-08) is as old as the archive history, so the domain has probably not been dropped.",
            ],
          },
          {
            h: "What should you check before buying an expired domain?",
            p: ["Before buying an expired domain, look at what it hosted, not only at how long it existed. A practical order:"],
            list: [
              "Run the Domain History Checker and note any gap or a Probably re-registered verdict.",
              "Open archived copies from several years, especially from either side of a gap, and look for a change of owner or topic.",
              "Look for content that would follow the domain, such as casino, pharmacy, adult or copied pages. Google's expired domain abuse examples include casino content on a former elementary school site.",
              "Check which sites still link to the domain with a backlink tool, because links built for an old topic may not fit yours.",
              "Plan to use the domain for a genuine site. Google's spam policy targets domains repurposed mainly to manipulate rankings with low-value content.",
            ],
          },
          {
            h: "What can the Domain History Checker not do?",
            p: ["The Domain History Checker only knows what the Wayback Machine happened to archive, so a quiet year is a hint and not proof. Its other limits:"],
            list: [
              "It checks the homepage address only. To list the old inner pages of a domain, use the Lost Page Finder.",
              "Archive coverage is uneven: popular sites are captured often and small sites rarely, and a site that blocked the archive has no captures.",
              "It does not show the content of the old site or judge it. Open the archived copies to see it.",
              "It has no backlink, traffic or penalty data.",
              "The registration comparison works by calendar year and needs a registration date from RDAP.",
              "The Wayback Machine is often slow at busy times. Archive answers are cached for up to 15 minutes, so a repeat check can show the earlier result.",
            ],
          },
        ],
        faq: [
          ["Why check the history of an expired domain?", "An expired domain can carry a past the new owner did not create, such as spam, adult or pharmacy content, or links built for another topic. Archived copies in the Wayback Machine show what the domain really hosted, which the seller's description may not."],
          ["Does an older domain rank better?", "No. Google's John Mueller wrote in late 2023 that domain age \"helps nothing\". Older domains often rank well because they have had longer to earn links and build a reputation, not because of the registration date itself."],
          ["What does a gap in the domain history timeline mean?", "A gap is a calendar year in which the Wayback Machine made no copies of the homepage. Common reasons are that the site was down, the domain had expired, or the archive was blocked. Compare the archived copies from either side of the gap to see whether the site changed owner or topic."],
          ["Is the Domain History Checker the same as a domain age checker?", "No. A domain age checker reports when the current registration began, while the Domain History Checker shows when the Wayback Machine saw a site on the domain. The two can differ when a domain was dropped and registered again, which is why the Domain History Checker compares them. For registration details alone, use the Domain Age Checker or the WHOIS Lookup."],
          ["Why does the Domain History Checker say No history?", "The Wayback Machine has never archived the domain's homepage. The domain is new, has never hosted a public site, or its owner blocked the archive. No history is neutral: there is no past to inspect, good or bad."],
        ],
      },
    },
    {
      slug: "wayback-snapshot-viewer", name: "Wayback Snapshot Viewer", kind: "A", button: "Find snapshot",
      lead: "Find a page's archived copy in the Wayback Machine, the latest or the closest to a date you pick, with links to the snapshot, its raw HTML and all captures.",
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
      guideUpdated: "December 2026 against the Wayback Machine Availability API documentation and the Internet Archive's Using the Wayback Machine help page",
      guide: {
        about: [
          "The Wayback Snapshot Viewer is a free Passive Array tool, with no sign-up, that finds the archived copy of a web page in the Wayback Machine, the web archive run by the Internet Archive. Leave the date empty to get the most recent copy, or enter a date to get the copy closest to it. Nothing you enter is stored.",
          "The Wayback Machine passed 1 trillion archived web pages on 22 October 2025, according to the Internet Archive. The Wayback Snapshot Viewer asks the Wayback Machine's Availability API for one URL and, if you gave a date, a timestamp. The API returns a single closest snapshot: its address, its capture time and the HTTP status code the page sent when it was captured. The API documentation says that without a timestamp the most recent available capture is returned.",
          "The Wayback Snapshot Viewer then builds three links: the archived page with the Wayback Machine's toolbar, the original HTML of the same capture without the toolbar, and the calendar of every capture of the URL. Archive answers are cached for up to 15 minutes, so a repeat check within that time can show the earlier result.",
        ],
        how: [
          "Enter the full page address, such as https://example.com/page/. The archive treats every path as a separate page, so enter the exact URL you want to see.",
          "Optionally, enter a date in Closest to date as YYYY-MM-DD, for example 2020-06-30. A year and month (2020-06) or a year alone (2020) also works, and slashes or dots can separate the parts.",
          "Press Find snapshot.",
          "Read the snapshot date, the age and the status when archived, then open the archived page or the original HTML.",
          "Open Calendar view to browse every capture of the URL, for example the copies just before and after a change.",
        ],
        sections: [
          {
            h: "What do the Wayback Snapshot Viewer results mean?",
            p: ["When the Wayback Machine has a copy, the Wayback Snapshot Viewer shows three figures, a verdict and the links:"],
            list: [
              "Snapshot date: the date the copy was captured, with the time in UTC (Coordinated Universal Time).",
              "Age: how long ago the copy was captured, in days up to 59 days, in months up to two years, and in years with one decimal after that.",
              "Status when archived: the HTTP status code the page sent when it was captured, such as 200 for a normal page, or Not recorded.",
              "Snapshot found: the verdict, which repeats the date of the most recent copy or of the copy closest to your date.",
              "Open the archived page: links to the archived page, to the original HTML without the archive toolbar, and to the calendar of every capture of the URL.",
              "Snapshot address: the archived page's address as text, ready to copy into a report or a message.",
              "A note appears when the status was not a 2xx code, because the copy may then show a redirect or an error page instead of the content.",
            ],
          },
          {
            h: "How does the closest date search work?",
            p: [
              "The Wayback Snapshot Viewer turns your date into a Wayback timestamp, which the Availability API documentation describes as 1 to 14 digits in the form YYYYMMDDhhmmss. The date 2020-06-30 becomes 20200630, 2020-06 becomes 202006 and 2020 stays 2020. The archive then returns the one capture nearest to that point in time, which can be before or after it.",
              "The closest capture can be far from your date when a page was captured rarely, so always check the snapshot date before relying on the copy. In a query made on 23 December 2026, the year 2020 alone for wordpress.org returned a capture from 1 January 2021 at 00:00 UTC, just outside the year asked for. To see the copies on either side, open Calendar view.",
            ],
          },
          {
            h: "Why does the Wayback Snapshot Viewer say No snapshot?",
            p: [
              "The Wayback Snapshot Viewer says No snapshot when the Availability API returns no capture. The API documentation says this happens when a URL is not archived or is currently not accessible. The Internet Archive's help page gives the usual reasons a page is not archived: its crawlers did not know the page existed, the page was password protected or blocked by robots.txt, or the site owner asked for the site to be excluded from the Wayback Machine.",
              "No snapshot can also be a temporary answer. In tests on 23 December 2026, the Availability API sometimes returned no capture with a timeout error for wordpress.org, a page with many captures, and the Wayback Snapshot Viewer shows that answer as No snapshot. When a page you expect to be archived shows No snapshot, run the check again, try the address with and without a trailing slash or a date, or open the calendar at web.archive.org/web/ followed by the address.",
              "A page that is truly missing can be saved with the Wayback Machine's Save Page Now form at web.archive.org/save. The help page says Save Page Now saves that one page once and does not add it to future crawls. When the whole archive is busy or down, the tool shows Archive not answering instead, with the error the source sent.",
            ],
          },
          {
            h: "Example: what does the Wayback Snapshot Viewer report for wordpress.org?",
            p: ["The Wayback Snapshot Viewer's built-in example looks up https://wordpress.org/ with no date. In an availability query made on 23 December 2026, the same request the tool sends, the answer gave this result:"],
            list: [
              "Snapshot date: 2026-12-22, 18:02 UTC. Age: 1 day ago. Status when archived: 200.",
              "Verdict: Snapshot found. The most recent copy was taken on 2026-12-22.",
              "Archived page: https://web.archive.org/web/20261222180245/https://wordpress.org/",
              "Original HTML: the same address with id_ after the timestamp, https://web.archive.org/web/20261222180245id_/https://wordpress.org/",
            ],
          },
          {
            h: "What can you use a Wayback Machine snapshot for?",
            p: ["A Wayback Machine snapshot shows what a page said on a given day. Common uses:"],
            list: [
              "Dating a change: open the copies from before and after a traffic or ranking drop to see what changed on the page.",
              "Recovering your own content: copy the text of a page you deleted or lost in a site move, then republish it at the old address.",
              "Checking a competitor: see what a competitor's page said when it ranked for a search you care about.",
              "Checking an expired domain: see what a domain hosted before you buy it. The Domain History Checker shows the archive timeline year by year, and the Lost Page Finder lists the old pages of a domain.",
              "Proving what a page said: share the snapshot address, which points to one fixed capture.",
            ],
          },
          {
            h: "What can the Wayback Snapshot Viewer not do?",
            p: ["The Wayback Snapshot Viewer finds one capture of one URL per check. Its limits:"],
            list: [
              "One snapshot per request. The Availability API returns only the closest capture, so use Calendar view to see the others.",
              "No comparison. The tool does not show what changed between two captures; open both and compare them.",
              "Uneven coverage. Well linked pages are captured often and small sites rarely, and the help page says new crawls take 3 to 10 hours to appear.",
              "Incomplete copies. The help page notes that pages whose JavaScript must contact the original server fail when archived, so some snapshots look broken or empty.",
              "No saving. The tool does not save pages to the archive; use Save Page Now on the Wayback Machine.",
              "No rights. An archived copy does not give you the right to reuse content you do not own.",
            ],
          },
        ],
        faq: [
          ["How do I see an old version of a website?", "Enter the page address in the Wayback Snapshot Viewer and add a date. The tool returns the archived copy closest to that date in the Wayback Machine, with a link to the calendar of every capture so you can browse the other dates."],
          ["Why is there no snapshot of my page?", "The Wayback Machine has not archived that exact address, or could not answer in time. Pages with few links, pages blocked by robots.txt, password protected pages and sites excluded at the owner's request are often missing. Try the address with and without a trailing slash, run the check again, or save the page with Save Page Now."],
          ["Can I restore a deleted page from the Wayback Machine?", "Yes, if the content is yours and the page was archived. Open the snapshot in the Wayback Snapshot Viewer, use the original HTML link to see the page without the archive toolbar, copy the text and images, and republish the page at its old address."],
          ["How do I add a page to the Wayback Machine?", "Use the Save Page Now form at web.archive.org/save. The Internet Archive's help page says Save Page Now saves that one page once and does not add the address to future crawls, so save the page again after important changes."],
          ["What do the colours in the Wayback Machine calendar mean?", "The Wayback Machine colours each capture in its calendar by the status the page sent: blue for a 2xx status, a normal page, green for a 3xx redirect, orange for a 4xx client error and red for a 5xx server error. The help page suggests choosing the blue captures most of the time."],
        ],
      },
    },
    {
      slug: "common-crawl-checker", name: "Common Crawl Presence Checker", kind: "A", button: "Check Common Crawl",
      lead: "Check if a URL is in the two newest Common Crawl crawls, the open web archive used to train many AI models. Shows capture date, HTTP status and language.",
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
      guideUpdated: "December 2026 against Common Crawl's CCBot page, its About page and its August 2026 crawl release notes, and the GPT-3 paper (Brown et al., 2020)",
      guide: {
        about: [
          "The Common Crawl Presence Checker is a free Passive Array tool, with no sign-up, that looks up one exact URL in the indexes of the two most recent Common Crawl crawls. For each crawl it reports whether the URL was captured, and for each capture it lists the date, the HTTP status the page returned, the content type and the languages Common Crawl detected. A check can take up to 40 seconds, because the Common Crawl index is slow at busy times.",
          "Common Crawl is a non-profit that crawls the web with a bot called CCBot and publishes each crawl as a free, open dataset, roughly once a month. Each crawl in 2026 held about 2 billion pages; the August 2026 crawl, for example, contains 2.14 billion pages. Many large language models were trained partly on Common Crawl data: the GPT-3 paper (Brown et al., 2020) gave filtered Common Crawl a 60% weight in its training mix. Presence in Common Crawl is therefore a rough signal of whether a page reaches the open datasets that AI models learn from.",
        ],
        how: [
          "Enter the full page address, including https://. The tool checks that one address, not the whole site.",
          "Press Check Common Crawl and wait up to 40 seconds while both crawl indexes are searched.",
          "Read the verdict first, then the Result by crawl table, then the Captures table for the date and status of each copy.",
        ],
        sections: [
          {
            h: "What does each Common Crawl result mean?",
            p: ["The Common Crawl Presence Checker gives one of three verdicts, based on the two newest crawls. Up to three captures per crawl are listed under the verdict."],
            list: [
              "In Common Crawl: the URL was captured in one or both of the two latest crawls, and the verdict says which.",
              "Not found: the exact URL is not in the crawls that answered. That is common and does not mean Google or Bing has not indexed the page.",
              "Index not answering: neither crawl index answered, so presence could not be checked. Nothing is wrong with your page; try again in a minute.",
              "If only one crawl index answered, the verdict covers that crawl alone, and the Result by crawl table marks the other as No answer.",
              "In the Captures table, the Status column is the HTTP status CCBot received. A 301 or 404 there means CCBot stored a redirect or an error page, not the page's content.",
            ],
          },
          {
            h: "Why is my page not in Common Crawl?",
            p: ["Most pages on the web are missing from any single Common Crawl crawl. Each crawl is a sample of about 2 billion pages, and CCBot picks pages largely by how well linked a site is, so new pages, pages with few links and deep pages on small sites are often absent. The usual reasons a page is missing:"],
            list: [
              "The site's robots.txt disallows CCBot, or disallows all bots.",
              "The page is new, or no other site links to it.",
              "The page answered with a redirect or an error when CCBot visited.",
              "A firewall or bot-protection setting blocks crawlers it does not recognise.",
            ],
          },
          {
            h: "How do you allow or block CCBot in robots.txt?",
            p: ["CCBot, Common Crawl's crawler, obeys robots.txt and uses the user agent token CCBot. To block it, add a group with User-agent: CCBot and Disallow: /. To let it in when another rule blocks most bots, add a group with User-agent: CCBot and Allow: /. Blocking CCBot stops future crawls only: pages already in published Common Crawl datasets stay there. Common Crawl's CCBot page also warns that some crawlers falsely identify themselves as CCBot. The AI Bot Robots.txt Generator on Passive Array writes these rules for CCBot and other AI crawlers."],
          },
          {
            h: "Does being in Common Crawl mean AI models use my page?",
            p: ["No. Presence in Common Crawl means a copy of the page is in a public dataset; it does not show that a particular AI model was trained on the page or will cite it. AI companies filter Common Crawl heavily before training. AI search tools such as ChatGPT search and Perplexity also fetch pages with their own crawlers, such as OAI-SearchBot and PerplexityBot, when they answer a question, rather than reading Common Crawl. To check that those crawlers can reach a page, use the AI Crawler Access Checker on Passive Array."],
          },
          {
            h: "What are the limits of the Common Crawl Presence Checker?",
            p: ["The Common Crawl Presence Checker answers one narrow question: is this exact URL in the two newest crawls? It does not cover:"],
            list: [
              "Older crawls. Only the two most recent crawls are searched.",
              "Other pages on the site. The check is for one exact address, not a domain.",
              "Every capture. Up to three captures per crawl are listed.",
              "Live results within the hour. Answers are cached for up to an hour, so a repeat check of the same URL can return the earlier result.",
              "Search engine indexing. To see whether Google has indexed a page, use URL Inspection in Google Search Console.",
              "Unlimited checks. Each connection can run 40 checks an hour, shared with other slow checks on the site.",
            ],
          },
        ],
        faq: [
          ["What is Common Crawl?", "Common Crawl is a non-profit that crawls the web with its bot, CCBot, and publishes the results as free, open datasets that researchers and AI companies use. Each crawl in 2026 held about 2 billion pages."],
          ["How often does Common Crawl crawl the web?", "Common Crawl publishes a new crawl roughly once a month, according to its About page. The Common Crawl Presence Checker always searches the two most recent crawls."],
          ["How do I get my site into Common Crawl?", "You cannot submit pages to Common Crawl. CCBot finds pages by following links and favours well-linked sites, so earning links from other sites and allowing CCBot in robots.txt are the two things that help."],
          ["How do I keep my site out of Common Crawl?", "Add a robots.txt group with User-agent: CCBot and Disallow: /. CCBot obeys robots.txt. The rule stops future crawls only; pages in datasets that were already published stay there."],
          ["Is Common Crawl the same as the Wayback Machine?", "No. The Wayback Machine, run by the Internet Archive, keeps dated copies of pages for people to browse, while Common Crawl publishes bulk crawl data for research and machine learning. To see an old version of a page, use the Wayback Snapshot Viewer on Passive Array."],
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
      guideUpdated: "December 2026 against Google Search Central's link best practices and spam policies",
      guide: {
        about: [
          "The free Anchor Text Analyzer from Passive Array reads a backlink export and shows how the anchor text of the links pointing to your site splits between seven types: branded, exact match, partial match, naked URL, generic, image or empty, and other. Anchor text is the clickable wording of a link, and the shares of each type form your anchor text profile.",
          "The Anchor Text Analyzer accepts a CSV, TSV or text export from Google Search Console, Ahrefs, Semrush, Moz or any tool that has an anchor column, or anchors pasted one per line. The file is processed in your browser and is not uploaded. The tool is free and needs no account.",
          "Links that people give freely mostly use the brand name, the web address or whatever phrase suited their sentence. A profile in which one commercial keyword dominates looks arranged, which is the pattern Google's link spam policy describes. Google publishes no safe percentage for any anchor type, so the Anchor Text Analyzer reports shares and flags clear imbalances without inventing a target.",
        ],
        how: [
          "Export your backlinks as CSV from the tool you use, then choose the file, or paste the CSV or a list of anchors into the box.",
          "Enter your brand name, for example Acme, so branded anchors can be separated from the rest.",
          "Enter the main keyword you target, for example project management software, so exact and partial match anchors can be identified.",
          "Read the Anchor text distribution first, then the What it suggests checks.",
          "Open Anchors by frequency to find any single anchor that repeats suspiciously, and download the table as CSV if you want to work on it in a spreadsheet.",
        ],
        sections: [
          {
            h: "How does the Anchor Text Analyzer classify each anchor?",
            p: [
              "The Anchor Text Analyzer gives every anchor exactly one type, testing the types in a fixed order and stopping at the first match: image or empty, naked URL, exact match, branded, partial match, generic, then other.",
              "Because exact match is tested before branded, an anchor that is exactly your keyword counts as exact match even if your brand name is part of the keyword. Matching ignores capital letters and punctuation.",
            ],
            list: [
              "Image or empty: no text, or a placeholder such as [image], no text or n/a. For a linked image, Google uses the image's alt text as the anchor.",
              "Naked URL: the anchor is a web address, such as https://www.acme.example/ or acme.example.",
              "Exact match: the anchor is exactly your target keyword and nothing else.",
              "Branded: the anchor contains your brand name, with or without spaces.",
              "Partial match: the anchor contains your keyword phrase, or contains every meaningful word of the keyword, such as best project management software for small teams.",
              "Generic: wording such as click here, read more, this website, homepage, source or via.",
              "Other: everything else, usually topical phrases that people wrote naturally.",
            ],
          },
          {
            h: "What do the anchor text checks mean?",
            p: [
              "The Anchor Text Analyzer runs four checks on the distribution. The thresholds are Passive Array's rules of thumb for spotting imbalance, not Google rules:",
            ],
            list: [
              "Exact match share above 30%: flagged as a warning, because a profile dominated by one keyword phrase is the classic sign of links where someone chose the anchors.",
              "Branded plus naked URL share of 30% or more: marked as a pass, because naturally earned links usually name the brand or the address.",
              "One anchor that is neither branded nor a URL making up more than 40% of at least 10 links: flagged, because a share that large usually comes from one site-wide link in a footer or sidebar.",
              "Image or empty links above 25%: noted, with a reminder to ask for descriptive alt text on linked images.",
            ],
          },
          {
            h: "What does Google say about anchor text?",
            p: [
              "Google's link best practices say: \"Good anchor text is descriptive, reasonably concise, and relevant to the page that it's on and to the page it links to.\" The same page advises against generic wording such as \"click here\" and says that for images used as links, Google uses the alt attribute as anchor text.",
              "Google's spam policies say that links intended to manipulate rankings in Google Search may be considered link spam. Google says its systems ignore most unnatural links, and manual actions for unnatural links remain possible. If a manual action names your site, the Passive Array Disavow File Generator builds the file Google asks for.",
            ],
          },
          {
            h: "What are the limits of the Anchor Text Analyzer?",
            p: [
              "The Anchor Text Analyzer counts each row of the export as one link. If an export lists each anchor once with a separate count column, the tool counts rows, not the number in that column, so the shares describe unique anchors rather than total links.",
              "The Anchor Text Analyzer reads only the export you give it. Backlink tools find different subsets of the web, so a profile from one tool is a sample, not every link to your site. The tool does not judge the quality of the linking sites; check those separately before disavowing anything.",
            ],
          },
        ],
        faq: [
          ["What is a natural anchor text profile?", "A natural anchor text profile is led by branded and URL anchors, with a spread of topical phrases and generic wording behind them, and no single keyword phrase repeated across a large share of links. Google publishes no target percentage for any anchor type."],
          ["Is exact match anchor text bad?", "Exact match anchor text is not bad in small amounts: a few exact match links are normal. A high share is a risk signal, because it rarely happens without someone choosing the anchors. Google says its systems mostly ignore unnatural links, and manual actions remain possible."],
          ["What percentage of anchor text should be exact match?", "Google gives no percentage for exact match anchor text. The Anchor Text Analyzer flags an exact match share above 30% as a warning, which is a Passive Array rule of thumb for spotting imbalance, not a Google threshold."],
          ["Which column does the Anchor Text Analyzer read?", "The Anchor Text Analyzer reads the first column whose header is anchor text, anchor, link anchor, anchor_text, link text or text, and otherwise the first header that contains one of those words. If the input has only one column, each line is treated as an anchor."],
          ["Is my backlink file uploaded anywhere?", "Your backlink file is not uploaded. The Anchor Text Analyzer processes the file in your browser and keeps nothing after you close the page."],
        ],
      },
    },
    {
      slug: "disavow-file-generator", name: "Disavow File Generator", kind: "C",
      lead: "Turn a pasted list of spam domains and URLs into a disavow.txt in Google's format, with domain: lines, single URLs and # comments, and duplicates removed.",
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
      guideUpdated: "December 2026 against Google's Disavow links to your site help page (support.google.com/webmasters/answer/2648487)",
      guide: {
        about: [
          "The Disavow File Generator is a free Passive Array tool that turns a pasted list of domains and URLs into a disavow file in the format Google Search Console accepts, ready to download as disavow.txt. It runs in your browser, needs no sign-up and checks the finished file against Google's size limits. A disavow file asks Google to ignore the listed links when it assesses your site. It does not remove the links from the web, and Google keeps showing disavowed links in the Search Console Links report.",
          "The Disavow File Generator cleans a pasted list with five rules. It writes each domain as domain:example.com, lowercases host names and drops a leading www., removes duplicate lines, drops a single URL when its whole domain is already listed, and skips lines that are not a valid domain or URL. Pasted lines that start with # are left out. The optional comment you type goes at the top of the file as a # line, domain lines sit under a # Domains heading, and single URLs sit under # Individual pages.",
          "Google's disavow help page says most sites will not need the disavow tool, and that using it incorrectly can harm a site's performance in Google Search. Google advises disavowing only when a site has a considerable number of spammy, artificial or low quality links and those links have caused, or likely will cause, a manual action. Google also recommends removing as many of those links from the web as possible before disavowing the rest.",
        ],
        how: [
          "Paste the domains or page URLs you want Google to ignore, one per line. Lines that already start with domain: are accepted, and lines that start with # are skipped.",
          "Choose a format. Disavow whole domains turns every line into a domain: entry. Keep URLs as single pages keeps each full URL that has a path as a single page entry.",
          "Type an optional comment for the top of the file, such as where the links were found.",
          "Read the stats and the Checks list, then download disavow.txt.",
          "Open Google's disavow links tool, select the URL prefix property the links point to, and upload disavow.txt. Only an owner of the property can upload a list.",
        ],
        sections: [
          {
            h: "What does a disavow file look like?",
            p: ["A disavow file is a .txt file, encoded in UTF-8 or 7-bit ASCII, with one entry per line: domain:example.com disavows every link from a domain and its subdomains, a full URL disavows links from one page, and a line that starts with # is a comment Google ignores. With its default example, the Disavow File Generator turns four pasted lines (spammy-links.example twice, a page on www.link-farm.example and a page on cheap-seo.example) into a 5-line, 127-byte file in the Disavow whole domains format, with 1 duplicate removed. In the Keep URLs as single pages format, the same list gives 1 domain line for spammy-links.example, which was pasted without a path, and the two page URLs under # Individual pages. The Disavow whole domains file reads, line by line:"],
            list: ["# Spam links found in the links report", "# Domains", "domain:cheap-seo.example", "domain:link-farm.example", "domain:spammy-links.example"],
          },
          {
            h: "Should you disavow a whole domain or a single URL?",
            p: [
              "Disavow a whole domain for a spam site, because a domain: entry covers every page on that domain and its subdomains, while a URL entry covers one page only and spam sites often link from many pages. Disavow a single URL when the linking site is otherwise legitimate and one page carries the unwanted link. Google's help page says you cannot disavow a subpath such as example.com/en/, so for one section of a site the choice is each URL one by one, or the whole domain.",
              "In the Keep URLs as single pages format, the Disavow File Generator keeps a line as a single page only when it starts with http:// or https:// and has a path or a query. A bare host name, or a page address typed without http://, becomes a domain: entry. A leading www. is dropped, so www.example.com becomes domain:example.com, which also covers every other subdomain of example.com.",
            ],
          },
          {
            h: "What are Google's rules and limits for a disavow file?",
            p: ["Google's Disavow links to your site help page, checked in December 2026, sets these rules for a disavow file and the disavow links tool:"],
            list: [
              "File type: plain text, encoded in UTF-8 or 7-bit ASCII, with a name ending in .txt. The Disavow File Generator downloads disavow.txt as plain text.",
              "Size: at most 100,000 lines, counting blank and comment lines, and at most 2 MB. The tool's Checks list shows the line count and size, and fails a file that is over either limit.",
              "URL length: at most 2,048 characters per URL. The Disavow File Generator does not check URL length.",
              "One list per property: uploading a new list replaces the existing list for that property, so add the lines of any earlier file before you upload.",
              "Property type: the disavow links tool does not support Domain properties. A list applies to the property it was uploaded to and any child properties, such as m.example.com under example.com.",
              "Errors: if a file has errors, Search Console lists them at once and keeps the old list in place.",
              "Timing: Google says it can take a few weeks to incorporate a list into its index, as it recrawls the web and reprocesses the pages it sees.",
            ],
          },
        ],
        faq: [
          ["Should I disavow spammy backlinks?", "Usually not. Google's disavow help page says most sites will not need the disavow tool, because Google can assess which links to trust without help. Disavow only when a considerable number of spammy or artificial links has caused, or is likely to cause, a manual action, for example links that were paid for or built through a link scheme."],
          ["How long does a disavow take to work?", "Google says it can take a few weeks for a disavow list to be incorporated into its index, as Google recrawls the web and reprocesses the pages it sees. Disavowed links keep appearing in the Search Console Links report, so the report is not a way to confirm the disavow worked."],
          ["How do I remove or undo a disavow file?", "In Google's disavow links tool, select the property and click Cancel Disavowals to remove its whole list. To change the list instead, upload a new file, which replaces the old one. Google says cancelling can also take a few weeks to be reflected."],
          ["Does the disavow tool work with a Domain property in Search Console?", "No. Google's disavow help page says the disavow links tool does not support Domain properties. A site verified only as a Domain property needs a URL prefix property, such as https://www.example.com/, verified as well before a disavow list can be uploaded for it."],
          ["Does the Disavow File Generator send my list anywhere?", "No. The Disavow File Generator builds the file in your browser, and nothing you paste is sent to a server or to Google. You upload disavow.txt to Search Console yourself."],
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
      guideUpdated: "December 2026 against Google's Qualify your outbound links page and spam policies for web search",
      guide: {
        about: [
          "The Link Rel Attribute Generator is a free Passive Array tool, with no sign-up, that writes an HTML link with the right rel values for the kind of link you are making. The rel attribute on a link tells search engines and browsers how to treat it. Google's Qualify your outbound links page names three values for search: sponsored for advertisements and paid placements, ugc for user generated content such as comments and forum posts, and nofollow when the other values do not apply. Two more values protect visitors and your page: noopener and noreferrer.",
          "The Link Rel Attribute Generator builds the rel value from your choices. It adds sponsored or ugc for those kinds of link, adds nofollow for a site you do not want to vouch for, adds nofollow next to sponsored or ugc when the box for other search engines is ticked, adds target=\"_blank\" and noopener when the link opens in a new tab, and adds noreferrer when you choose to hide the referrer. An editorial link you vouch for gets no sponsored, ugc or nofollow value at all. The generator runs in your browser and sends nothing anywhere.",
          "The result has four parts: the HTML link ready to paste, three figures (the rel value, whether the link passes ranking credit, and whether it opens in a new tab or the same tab), a list that explains each part of the tag, and the rel attribute on its own, for a CMS (content management system) field that takes only the attribute.",
        ],
        how: [
          "Enter the link URL. An address without http:// or https:// gets https:// added, while mailto: and tel: links, paths starting with / and # anchors are kept as typed.",
          "Type the anchor text, the clickable words. If you leave it empty, the URL is used as the text.",
          "Choose what kind of link it is: an editorial link you vouch for, a paid, sponsored or affiliate link, a link added by a user such as a comment or forum post, or a site you do not want to vouch for.",
          "Set the options: an optional title attribute for a tooltip, nofollow alongside sponsored or ugc, opening in a new tab, and hiding the referrer with noreferrer.",
          "Copy the HTML link, or only the rel attribute, into your page or CMS.",
        ],
        sections: [
          {
            h: "Which rel value should you use for each kind of link?",
            p: ["Google's Qualify your outbound links page, checked in December 2026, sets out which value fits which link, and the Link Rel Attribute Generator follows it. With the default options (new tab on, nofollow alongside on), the generator writes:"],
            list: [
              "Editorial link you vouch for: no sponsored, ugc or nofollow value. With a new tab, the rel value is noopener only, and the link passes ranking credit.",
              "Paid, sponsored or affiliate link: sponsored, written as rel=\"sponsored nofollow noopener\". Google prefers sponsored for paid links and says nofollow is still acceptable for them.",
              "Link added by a user, such as a comment or forum post: ugc, written as rel=\"ugc nofollow noopener\". Google says links from trusted contributors may have the value removed.",
              "A site you do not want to vouch for: nofollow, written as rel=\"nofollow noopener\".",
              "Links to your own pages: no nofollow. For parts of your own site, Google's page recommends a robots.txt disallow rule to keep crawlers out and a noindex rule to keep a page out of search results, not rel values.",
            ],
          },
          {
            h: "Example: what does the Link Rel Attribute Generator build?",
            p: [
              "With its default settings, the Link Rel Attribute Generator makes a paid link to https://example.com/product/ with the anchor text Example product. The HTML link has href=\"https://example.com/product/\", target=\"_blank\" and rel=\"sponsored nofollow noopener\", with Example product as the clickable text. The figures read rel value: sponsored nofollow noopener, Passes ranking credit: No (hint), and Opens in: New tab. The attribute on its own is rel=\"sponsored nofollow noopener\".",
              "The Link Rel Attribute Generator also adds a note in two cases: a warning when the link uses http:// instead of https://, and a tip when the anchor text is only the bare URL, because descriptive words tell readers and search engines what the linked page is about. Ticking noreferrer adds a warning that the destination's analytics will show the visit as direct.",
            ],
          },
          {
            h: "Do nofollow, sponsored and ugc stop Google from following a link?",
            p: [
              "Nofollow, sponsored and ugc do not always stop Google from following a link, because Google treats them as hints. Google announced sponsored and ugc on September 10, 2019, said all three values work as hints for ranking, and made nofollow a hint for crawling and indexing on March 1, 2020. Google's Qualify your outbound links page says links with these values will generally not be followed, but the linked page may still be crawled if Google finds it another way, such as through a sitemap or a link from another site.",
              "To keep a page out of Google's index, use a noindex rule on that page, not nofollow on the links to it. Google also said there is no need to change nofollow links you already have, so an older paid link marked only nofollow is still acceptable.",
            ],
          },
        ],
        faq: [
          ["What is the difference between nofollow, sponsored and ugc?", "All three ask search engines not to treat the link as an endorsement. sponsored marks advertisements, sponsorships and other compensation agreements, which includes affiliate links, ugc marks links in user generated content such as comments and forum posts, and nofollow covers any other link you do not want to vouch for. Google reads all three as hints."],
          ["Do I need both sponsored and nofollow?", "No. Google accepts sponsored on its own, and says several rel values can be given as a space or comma separated list. Adding nofollow as well is harmless and covers search engines and tools that read only the older value, which is why the Link Rel Attribute Generator adds it by default."],
          ["Does opening a link in a new tab affect SEO?", "No. target=\"_blank\" is a usability choice. MDN Web Docs says target=\"_blank\" already gives the same behaviour as rel=\"noopener\", so the new page cannot reach back to your page through window.opener. The Link Rel Attribute Generator adds noopener anyway, for older browsers."],
          ["What does noreferrer do, and should I use it?", "noreferrer stops the browser sending the Referer header, so the destination site sees the visit as direct traffic instead of a referral from your page. noreferrer has no effect on rankings. Leave it off for affiliate and partner links whose tracking relies on the referrer."],
          ["Should I add nofollow to internal links?", "No. Links between your own pages should stay followed. Google's guidance is to use a robots.txt rule to keep crawlers away from parts of your site and a noindex rule to keep a page out of search results, rather than nofollow on internal links."],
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
      guideUpdated: "December 2026 against Google's Search Help page on refining web searches and Google's spam policies for web search",
      guide: {
        about: [
          "The Link Prospect Query Generator is a free Passive Array tool, with no sign-up, that turns a topic into ready-made Google searches for link building prospects: sites that might link to you. Each query combines your topic with a footprint, a phrase or URL pattern that pages of one kind tend to contain, such as \"write for us\" on guest post guidelines pages or resources in the title of a curated links page. The generator runs in your browser and sends nothing anywhere.",
          "The Link Prospect Query Generator writes 42 queries across six prospect types: 10 for guest posts, 9 for resource and links pages, 7 for link roundups, 6 for mentions and reviews, 4 for broken link building and 6 for interviews and podcasts. A topic of more than one word is put in quotation marks so Google matches the exact phrase, after any quotation marks you typed are removed. An optional domain to exclude adds -site: and that domain to the end of every query.",
          "The result shows three figures (the number of queries, the number of prospect types and the topic), a table with each query's type and a Search Google link that opens it, a CSV download named link-prospect-queries.csv, and every query as plain text, one per line, in link-prospect-queries.txt.",
        ],
        how: [
          "Type your topic or keyword, such as home coffee roasting. Use the words your prospects would write about, not your brand name.",
          "Choose a type of prospect, or keep All types to get all 42 queries.",
          "Optionally enter your own domain to exclude, so your own site does not fill the results. A leading www. is dropped.",
          "Open a few queries at a time with the Search Google links, or download the list.",
          "Check each site you find before you contact it, and note the pages worth pitching.",
        ],
        sections: [
          {
            h: "Which link prospect queries does the Link Prospect Query Generator write?",
            p: ["With the topic home coffee roasting and All types, the Link Prospect Query Generator starts every query with \"home coffee roasting\" in quotation marks and adds one footprint. The six prospect types and their main footprints:"],
            list: [
              "Guest posts, 10 queries: \"write for us\", \"guest post\", \"guest post guidelines\", \"become a contributor\", inurl:write-for-us and intitle:\"write for us\", among others.",
              "Resource and links pages, 9 queries: intitle:\"resources\", inurl:resources, \"useful links\", inurl:links, \"further reading\", and site:.edu inurl:resources for university resource pages.",
              "Link roundups, 7 queries: \"link roundup\", \"weekly roundup\", \"monthly roundup\", intitle:roundup and \"links we love\".",
              "Mentions and reviews, 6 queries: intitle:review, \"alternatives to\", \"top 10\" and intitle:\"best home coffee roasting\", to find lists where your product or page could be added.",
              "Broken link building, 4 queries: old resource pages with \"last updated\", and pages that say \"page not found\" or \"no longer available\", where a dead link could be replaced by your page.",
              "Interviews and podcasts, 6 queries: \"be a guest on\", intitle:interview, \"expert roundup\" and \"accepting guest\" podcast.",
            ],
          },
          {
            h: "Do Google search operators still work for link prospecting?",
            p: [
              "Some Google search operators are documented and some are not. Google's Search Help page on refining web searches, checked in December 2026, documents exact match quotation marks, the minus sign, site:, before:, after: and filetype:. The intitle:, inurl: and OR operators that many of the generator's queries use are not on that page. Link building guides still use them widely, but Google gives no promise about how they behave, so results can include near matches and miss some pages.",
              "Google's Search Central page on search operators adds that operators are bound by indexing and retrieval limits, so an operator search never lists every matching page. Treat each query as a starting list, not a complete one. Open a few queries at a time, because many operator searches in quick succession can trigger a captcha.",
            ],
          },
          {
            h: "How do you choose which link prospects to contact?",
            p: ["A good link prospect is a site on your topic with real readers and outbound links that look editorial. The Link Prospect Query Generator writes queries only: it does not run them or judge the results, so the quality check is yours. Check four things before you write to a site:"],
            list: [
              "Relevance: the site covers your topic, and the page you would pitch fits your content.",
              "A real audience: recent posts, comments or shares, not a site that publishes anything submitted to it.",
              "Editorial links: existing outbound links point to useful pages, not to unrelated sellers. A write for us page next to unrelated paid posts is a warning sign.",
              "A specific offer: a resource that fills a gap on their page, a replacement for a dead link, or an article their readers would want.",
            ],
          },
          {
            h: "Is guest posting for links against Google's guidelines?",
            p: [
              "Guest posting is not against Google's guidelines when the article is useful and any link in it is editorial. Google's spam policies for web search, checked in December 2026, list as link spam buying or selling links for ranking purposes, including exchanging money for links or for posts that contain links, and links with optimized anchor text in articles, guest posts or press releases distributed on other sites.",
              "Google's link spam policy also says such links are not a violation when they carry rel=\"nofollow\" or rel=\"sponsored\". Paying for followed links, or mass producing guest posts for the links alone, puts a site at risk, whichever queries found the prospects.",
            ],
          },
        ],
        faq: [
          ["What are link building footprints?", "Link building footprints are phrases or URL patterns that pages of one kind tend to contain, such as write for us on guest post guidelines pages or useful links on resource pages. Searching for a footprint together with your topic finds pages of that kind on your subject."],
          ["What is a resource page in link building?", "A resource page is a page that collects links to useful pages on one topic, often titled Resources, Useful links or Further reading. Resource pages exist to link out, so a site owner is more likely to add a relevant page to one than to an ordinary article."],
          ["What is broken link building?", "Broken link building means finding a dead link on someone else's page and suggesting your own page as a replacement. The Link Prospect Query Generator's broken link queries find old resource pages. To find the dead links on a page you have found, run it through a broken link checker such as the Passive Array Broken Link Checker."],
          ["Why does the generator put my topic in quotation marks?", "A topic of more than one word is wrapped in quotation marks so Google returns pages that contain the exact phrase. To match the words in any order, remove the quotation marks from a query before you search."],
          ["Why do some queries return few or off-topic results?", "Narrow topics and stacked operators return fewer pages, and Google does not document intitle:, inurl: or OR, so some results are near matches. Try a broader topic, such as coffee roasting instead of home coffee roasting, or remove one operator from the query."],
        ],
      },
    },
  ]);
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
