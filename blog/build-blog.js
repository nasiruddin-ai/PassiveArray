// Builds the blog from blog/posts/*.md into dist/blog/.
//   dist/blog/index.html                     list of articles, grouped by category
//   dist/blog/<slug>/index.html              one page per article
//   dist/blog/category/<cat>/index.html      one page per category
//
// Front matter at the top of each post:
//   ---
//   title: ...
//   description: ...          one sentence, shows on cards and in search results
//   date: 2026-09-01
//   category: Earnings        must match a label in CATEGORIES below
//   keyword: how much does youtube pay for 1000 views    the search this answers
//   tools: slug-one, slug-two creator-tool slugs to show at the end, optional
//   updated: 2026-09-20       optional
//   related: slug-one, slug-two   hand-picked posts for "Read next", optional (filled up from the category)
//   image: Alt text for the cover  optional; needs blog/images/<slug>/cover.webp (page) and cover.jpg (share preview)
//   ---
// A post dated in the future stays out of the build until that day, and links to it from other
// posts render as plain text until then, so a batch can be committed ahead and go live day by day.
// Markdown supported: ## and ### headings, paragraphs, - and 1. lists, **bold**,
// *italic*, `code`, [links](url), > quotes, | tables |, --- rules, and figures on their own line:
// ![Alt text](file.webp "Optional caption") with the file in blog/images/<slug>/.

const fs = require("fs");
const path = require("path");
const site = require("../creator-tools/build-tools.js");
const seoLinks = require("../pages/related-seo-tools.js");
const { isWaiting } = require("../pages/index-priority.js");

const POSTS_DIR = path.join(__dirname, "posts");
const IMAGES_DIR = path.join(__dirname, "images");

// Pixel size of a WebP, PNG or JPEG, so every <img> carries width and height and the page never shifts.
function imageSize(file) {
  const b = fs.readFileSync(file);
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const kind = b.toString("ascii", 12, 16);
    if (kind === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (kind === "VP8L") { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
    return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  }
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  for (let i = 2; i < b.length;) {
    const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + len;
  }
  throw new Error("Unknown image format: " + file);
}
const { esc } = site;

/* ------------------------------------------------------------------ categories
   Each one is a group of people we want to reach, not just a topic. The blurb is
   what the category page leads with; the meta line is its search description. */
const CATEGORIES = [
  {
    slug: "earnings", label: "Earnings",
    who: "Creators working out what their views are actually worth",
    blurb: "What platforms pay, how RPM and CPM differ, and why every honest answer is a range. Each article shows the formula and links to the calculator that runs it on your numbers.",
    meta: "How much YouTube, Instagram and TikTok pay creators, with the formulas behind every estimate and free calculators to run your own numbers.",
    tools: ["youtube-money-calculator", "instagram-money-calculator", "tiktok-money-calculator"],
  },
  {
    slug: "sponsorships", label: "Sponsorships",
    who: "Creators pricing a brand deal, and brands setting a budget",
    blurb: "What to charge for an integration, a reel or a TikTok, how usage rights and exclusivity change the number, and what belongs in a media kit.",
    meta: "How much to charge for sponsored videos, posts and reels, how brands price creators, and how to build a media kit that holds up.",
    tools: ["youtube-sponsorship-price-calculator", "instagram-pricing-calculator", "tiktok-pricing-calculator"],
  },
  {
    slug: "engagement", label: "Engagement",
    who: "Anyone judging whether an audience is real and awake",
    blurb: "The benchmarks behind every grade on this site: what a good rate looks like at each account size, on each platform, and why the numbers differ so much between them.",
    meta: "Engagement rate benchmarks by follower count for YouTube, Instagram and TikTok, the formulas, and free calculators for each.",
    tools: ["youtube-engagement-rate-calculator", "instagram-engagement-rate-calculator", "tiktok-engagement-rate-calculator"],
  },
  {
    slug: "youtube-seo", label: "YouTube SEO",
    who: "YouTube creators who want the next video to get found",
    blurb: "Tags, keywords, titles and what actually moves a video in search and suggested. Free methods only, with the tool or extension that does each job.",
    meta: "Free YouTube SEO guides: keyword research, tags, titles and what really affects ranking, with free tools and a Chrome extension.",
    tools: ["youtube-channel-quality-checker", "youtube-subscriber-count-checker"],
  },
  {
    slug: "growth", label: "Growth",
    who: "Creators tracking their own channel week to week",
    blurb: "The numbers worth watching, what they mean at your size, and how to read a channel honestly, including your own.",
    meta: "How to read channel statistics honestly: views per subscriber, upload consistency, audience quality and the numbers that predict growth.",
    tools: ["youtube-subscriber-count-checker", "youtube-channel-quality-checker", "youtube-channel-comparison"],
  },
  {
    slug: "for-brands", label: "For brands",
    who: "Brands and agencies about to pay a creator",
    blurb: "How to check an audience is real, what to ask for before money changes hands, and how to compare a shortlist without guessing.",
    meta: "How brands vet creators: spotting fake followers, checking audience quality, comparing a shortlist and pricing a deal fairly.",
    tools: ["instagram-fake-follower-checker", "tiktok-fake-follower-checker", "youtube-channel-comparison"],
  },
];
const CAT_BY_LABEL = new Map(CATEGORIES.map((c) => [c.label.toLowerCase(), c]));

/* ------------------------------------------------------------------ markdown */
function inline(s) {
  s = esc(s);
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, text, href) => `<a href="${href}"${/^https?:/.test(href) ? ' rel="noopener"' : ""}>${text}</a>`);
  return s;
}
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function markdown(src, slug) {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let i = 0;
  const para = [];
  const flush = () => { if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para.length = 0; } };
  while (i < lines.length) {
    const line = lines[i];
    const t = line.trim();
    if (!t) { flush(); i++; continue; }
    let m;
    if ((m = /^(#{2,4})\s+(.+)$/.exec(t))) {
      flush();
      const lvl = m[1].length;
      out.push(`<h${lvl} id="${slugify(m[2])}">${inline(m[2])}</h${lvl}>`);
      i++; continue;
    }
    if (/^---+$/.test(t)) { flush(); out.push("<hr>"); i++; continue; }
    if ((m = /^!\[([^\]]+)\]\(([\w.-]+)(?:\s+"([^"]+)")?\)$/.exec(t))) {
      flush();
      if (!slug) throw new Error("Images are only allowed in post bodies: " + t);
      const file = path.join(IMAGES_DIR, slug, m[2]);
      if (!fs.existsSync(file)) throw new Error(slug + " uses a missing image: blog/images/" + slug + "/" + m[2]);
      const [w, h] = imageSize(file);
      out.push(`<figure><img src="/blog/${slug}/${m[2]}" alt="${esc(m[1])}" width="${w}" height="${h}" loading="lazy" decoding="async">${m[3] ? `<figcaption>${inline(m[3])}</figcaption>` : ""}</figure>`);
      i++; continue;
    }
    if (t.startsWith("> ")) {
      flush();
      const q = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) { q.push(lines[i].trim().slice(2)); i++; }
      out.push(`<blockquote><p>${inline(q.join(" "))}</p></blockquote>`);
      continue;
    }
    if (t.startsWith("|")) {
      flush();
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) { rows.push(lines[i].trim()); i++; }
      const cells = (r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const head = cells(rows[0]);
      const body = rows.slice(rows[1] && /^\|?\s*:?-+/.test(rows[1]) ? 2 : 1);
      // Wrapped so a wide table scrolls sideways inside the article instead of widening the page on phones.
      out.push(`<div class="tablewrap"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    if (/^([-*]|\d+\.)\s+/.test(t)) {
      flush();
      const ordered = /^\d+\./.test(t);
      const items = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        items.push(lines[i].trim().replace(/^([-*]|\d+\.)\s+/, ""));
        i++;
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+\.)\s+/.test(lines[i])) { items[items.length - 1] += " " + lines[i].trim(); i++; }
      }
      out.push(`<${ordered ? "ol" : "ul"}>${items.map((x) => `<li>${inline(x)}</li>`).join("")}</${ordered ? "ol" : "ul"}>`);
      continue;
    }
    para.push(t);
    i++;
  }
  flush();
  return out.join("\n");
}

/* ------------------------------------------------------------------ posts */
function parse(file) {
  const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf8").replace(/\r\n/g, "\n");
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw);
  if (!m) throw new Error("No front matter in " + file);
  const meta = {};
  m[1].split("\n").forEach((l) => { const k = l.indexOf(":"); if (k > 0) meta[l.slice(0, k).trim()] = l.slice(k + 1).trim(); });
  for (const k of ["title", "description", "date", "category"]) if (!meta[k]) throw new Error(file + " is missing " + k);
  const cat = CAT_BY_LABEL.get(meta.category.toLowerCase());
  if (!cat) throw new Error(file + ' has unknown category "' + meta.category + '". Use one of: ' + CATEGORIES.map((c) => c.label).join(", "));
  let body = m[2].trim();
  // A closing "## Frequently asked questions" section, with each question as a ### heading and its
  // answer as plain paragraphs, becomes an accordion plus FAQPage structured data.
  const faq = [];
  const fm = /\n## Frequently asked questions\s*\n([\s\S]*)$/.exec("\n" + body);
  if (fm) {
    body = body.slice(0, body.length - fm[0].length + 1).trim();
    for (const block of fm[1].split(/\n(?=### )/)) {
      const q = /^### (.+)\n([\s\S]*)$/.exec(block.trim());
      if (q) faq.push([q[1].trim(), q[2].trim()]);
    }
  }
  const words = body.split(/\s+/).length;
  const slug = file.replace(/\.md$/, "");
  return {
    slug,
    title: meta.title,
    description: meta.description,
    date: meta.date,
    updated: meta.updated || meta.date,
    category: cat,
    keyword: meta.keyword || "",
    tools: (meta.tools || "").split(",").map((s) => s.trim()).filter(Boolean),
    related: (meta.related || "").split(",").map((s) => s.trim()).filter(Boolean),
    minutes: Math.max(1, Math.round(words / 220)),
    html: markdown(body, slug),
    image: cover(slug, meta.image),
    faq,
  };
}

// The cover is optional: a WebP for the page and a JPEG for share previews, which not every app reads as WebP.
function cover(slug, alt) {
  if (!alt) return null;
  const webp = path.join(IMAGES_DIR, slug, "cover.webp");
  if (!fs.existsSync(webp) || !fs.existsSync(path.join(IMAGES_DIR, slug, "cover.jpg"))) throw new Error(slug + " has image: but no cover.webp and cover.jpg in blog/images/" + slug + "/");
  const [w, h] = imageSize(webp);
  // cover-720.webp (made by scripts/blog-images) lets phones and card grids skip the 1200px file.
  return { alt, w, h, small: fs.existsSync(path.join(IMAGES_DIR, slug, "cover-720.webp")) };
}

// Displayed widths, from shared.css: cards are 1 column to 640px, 2 to 1000px, then about 400px;
// the blog feature image is full width to 760px; the post hero is full width to 1000px, then about 880px.
const COVER_SIZES = {
  card: "(max-width: 640px) calc(100vw - 32px), (max-width: 1000px) calc(50vw - 32px), 400px",
  feature: "(max-width: 760px) calc(100vw - 32px), 660px",
  hero: "(max-width: 1000px) calc(100vw - 32px), 880px",
};
function coverImg(p, alt, kind, attrs) {
  const src = `/blog/${p.slug}/cover.webp`;
  const set = p.image.small ? ` srcset="/blog/${p.slug}/cover-720.webp 720w, ${src} ${p.image.w}w" sizes="${COVER_SIZES[kind]}"` : "";
  return `<img src="${src}"${set} alt="${esc(alt)}" width="${p.image.w}" height="${p.image.h}" ${attrs}>`;
}

function loadPosts(today = "2099-12-31") {
  if (!fs.existsSync(POSTS_DIR)) return [];
  const all = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".md")).map(parse);
  const live = all.filter((p) => p.date <= today);
  const liveSlugs = new Set(live.map((p) => p.slug));
  const known = new Set(all.map((p) => p.slug));
  const toolSlugs = new Set(site.tools.map((t) => t.slug));
  for (const p of live) {
    p.html = p.html.replace(/<a href="([^"]+)">([\s\S]*?)<\/a>/g, (m, href, text) => {
      const b = /^(?:\.\.\/|\/blog\/)([a-z0-9-]+)\/(?:#[\w-]*)?$/.exec(href);
      if (b) {
        if (!known.has(b[1])) throw new Error(p.slug + " links to a post that does not exist: " + href);
        return liveSlugs.has(b[1]) ? m : text;
      }
      const t = /creator-tools\/([a-z0-9-]+)\//.exec(href);
      if (t && !toolSlugs.has(t[1])) throw new Error(p.slug + " links to a tool that does not exist: " + href);
      return m;
    });
    p.related = p.related.filter((s) => liveSlugs.has(s));
  }
  return live.sort((a, b) => (a.date < b.date ? 1 : -1));
}

/* ------------------------------------------------------------------ pieces */
function card(p, root, eager) {
  // The cover is decorative here (the title follows it), so its alt is empty.
  const img = p.image
    ? `<span class="pc-img">${coverImg(p, "", "card", eager ? 'decoding="async"' : 'loading="lazy" decoding="async"')}</span>`
    : `<span class="pc-img pc-noimg"><span>${esc(p.category.label)}</span></span>`;
  return `<a class="card post pc" href="${root}blog/${p.slug}/" data-text="${esc((p.title + " " + p.description + " " + p.category.label).toLowerCase())}">${img}<span class="pc-body"><span class="tagline"><span class="plat" style="color:var(--deep)">${esc(p.category.label.toUpperCase())}</span><span class="muted" style="font-size:.78rem">${p.minutes} min read</span></span><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p><span class="pdate">${site.fmtDate(p.date)}</span></span></a>`;
}

// The search box on the blog index and category pages; site.js filters the cards as you type.
const blogSearch = (n, what) => `<div class="search-row hub-search">${SEARCH_ICON}<label for="bq" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);margin:0">Search articles</label><input id="bq" type="search" placeholder="Search ${n} ${what}"></div>`;
const SEARCH_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';

function catNav(activeSlug, root, counts) {
  return `<nav class="catnav">
    <a href="${root}blog/"${activeSlug ? "" : ' class="on"'}>All articles</a>
    ${CATEGORIES.map((c) => `<a href="${root}blog/category/${c.slug}/"${activeSlug === c.slug ? ' class="on"' : ""}>${esc(c.label)}<span>${counts[c.slug] || 0}</span></a>`).join("")}
  </nav>`;
}

function toolCards(slugs, root, heading) {
  const list = slugs.map((s) => site.tools.find((t) => t.slug === s)).filter(Boolean);
  if (!list.length) return "";
  return `<section class="tools-used"><h2>${esc(heading || "Try it on your own numbers")}</h2><div class="grid c3">${list.map((t) => `<a class="card" href="${root}creator-tools/${t.slug}/"><span class="tagline"><span class="plat ${t.platform}">${t.platform.toUpperCase()}</span></span><h3>${esc(t.name)}</h3><p>${esc(t.short)}</p></a>`).join("")}</div></section>`;
}

const signupBand = (title, text) => `<div class="cta-band"><div><h3>${esc(title)}</h3><p>${esc(text)}</p></div><button type="button" class="btn mint" data-signup>Sign up free</button></div>`;

/* ------------------------------------------------------------------ pages */
function postPage(p, prev, next, related) {
  const root = "../../";
  // "On this page": the article's own h2 headings, plus the FAQ.
  const toc = [];
  p.html.replace(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g, (_, id, text) => { toc.push([id, text.replace(/<[^>]+>/g, "")]); return _; });
  if (p.faq.length) toc.push(["faq", "Frequently asked questions"]);
  const tool = (p.tools || []).map((sl) => site.tools.find((t) => t.slug === sl)).filter(Boolean)[0];
  const body = `
  <div class="post-wrap">
  <div class="tp-head post-head">
    <div class="crumbs"><a href="${root}">Home</a> / <a href="../">Blog</a> / <a href="../category/${p.category.slug}/">${esc(p.category.label)}</a></div>
    <h1>${esc(p.title)}</h1>
    <p class="tp-lead">${esc(p.description)}</p>
    <div class="post-meta"><b>${esc(p.category.label.toUpperCase())}</b><span>${site.fmtDate(p.date)}</span><span>${p.minutes} min read</span>${p.updated !== p.date ? `<span>Updated ${site.fmtDate(p.updated)}</span>` : ""}<span>By <a href="${root}founder/">Nasir Uddin</a></span></div>
  </div>
  <div class="post-layout">
  ${p.image ? `<figure class="post-hero">${coverImg(p, p.image.alt, "hero", 'fetchpriority="high" decoding="async"')}</figure>` : '<span class="post-hero"></span>'}
  <aside class="post-side">
    ${toc.length > 1 ? `<nav class="post-toc" aria-label="On this page"><span class="post-toc-k">On this page</span>${toc.map(([id, text]) => `<a href="#${id}">${esc(text)}</a>`).join("")}</nav>` : ""}
    ${tool ? `<a class="post-tool" href="${root}creator-tools/${tool.slug}/"><span class="post-tool-k">Free tool for this article</span><b>${esc(tool.name)}</b><span class="post-tool-d">${esc(tool.short)}</span><span class="btn mint">Open the tool</span></a>` : ""}
  </aside>
  <article class="prose">
${p.html}
${p.faq.length ? `<section class="guide-faq" id="faq"><h2>Frequently asked questions</h2><div class="faq">${p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary>${markdown(a)}</details>`).join("")}</div></section>` : ""}
  ${site.authorBox("Written by", site.fmtDate(p.updated))}
  </article>
  </div>
  ${toolCards(p.tools, root)}
  ${seoLinks.blogSection(seoLinks.forPost(p))}
  ${related.length ? `<section class="tools-used" data-links><h2>Read next</h2><div class="grid c3">${related.map((r) => card(r, root)).join("")}</div></section>` : ""}
  ${signupBand("Get the weekly creator report", "Benchmarks, rate changes and new tools, one email a week.")}
  <nav class="post-nav">
    ${prev ? `<a href="../${prev.slug}/"><span>Newer</span>${esc(prev.title)}</a>` : "<span></span>"}
    ${next ? `<a href="../${next.slug}/" style="text-align:right"><span>Older</span>${esc(next.title)}</a>` : ""}
  </nav>
  </div>`;
  const posting = postingLd(p);
  return site.shell({
    title: p.title,
    description: p.description,
    path: `/blog/${p.slug}/`,
    active: "blog",
    body,
    image: p.image ? site.SITE + `/blog/${p.slug}/cover.jpg` : undefined,
    jsonld: p.faq.length ? [posting, site.faqLd(p.faq.map(([q, a]) => [q, markdown(a)]))] : posting,
  });
}
function isoDateTime(d) {
  const s = String(d || "");
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s + "T00:00:00Z" : s;
}
function postingLd(p) {
  return {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: p.title,
      description: p.description,
      datePublished: isoDateTime(p.date),
      dateModified: isoDateTime(p.updated || p.date),
      articleSection: p.category.label,
      image: p.image ? site.SITE + `/blog/${p.slug}/cover.jpg` : site.SITE + "/og-image-1200x630.png",
      author: { "@type": "Person", name: "Nasir Uddin", url: site.SITE + "/founder/", image: site.SITE + "/founder-nasir.jpg", jobTitle: "SEO and AI automation specialist", sameAs: [site.AUTHOR.linkedin] },
      publisher: { "@type": "Organization", name: site.BRAND, url: site.SITE + "/", logo: { "@type": "ImageObject", url: site.SITE + "/icon-512.png" } },
      mainEntityOfPage: { "@type": "WebPage", "@id": site.SITE + `/blog/${p.slug}/` },
  };
}

let CAT_INTROS = {};
try { CAT_INTROS = require("./category-intros.js"); } catch (_) { /* optional */ }

function categoryPage(cat, posts, counts) {
  const root = "../../../";
  const mine = posts.filter((p) => p.category.slug === cat.slug);
  const CHUNK = 15;
  const headings = [
    `Latest ${cat.label.toLowerCase()} guides`,
    `More ${cat.label.toLowerCase()} benchmarks & tutorials`,
    `Foundational ${cat.label.toLowerCase()} guides`,
  ];
  const groups = [];
  for (let i = 0; i < mine.length; i += CHUNK) {
    const slice = mine.slice(i, i + CHUNK);
    const h = headings[Math.min(groups.length, headings.length - 1)];
    groups.push(`<section class="blog-sec" data-blog-sec><h2 style="font-size:1.18rem;margin:${groups.length ? "28px" : "8px"} 0 14px">${esc(h)}</h2><div class="grid c3">${slice.map((p, j) => card(p, root, i === 0 && j < 3)).join("")}</div></section>`);
  }
  const body = `
  <div class="hub-hero blog-hero">
    <div class="crumbs"><a href="${root}">Home</a> / <a href="${root}blog/">Blog</a> / ${esc(cat.label)}</div>
    <h1>${esc(cat.label)}</h1>
    <p class="intro">${esc(cat.blurb)}</p>
    ${blogSearch(mine.length, cat.label.toLowerCase() + " articles")}
    ${catNav(cat.slug, root, counts)}
  </div>
  <div data-blog>
  ${groups.join("")}
  <p class="empty" style="display:none">No article matches. Try another word.</p>
  </div>
  ${CAT_INTROS[cat.slug] ? site.guideHtml({ guide: CAT_INTROS[cat.slug].sections }) : ""}
  ${toolCards(cat.tools, root, "The tools behind these articles")}
  ${signupBand("New " + cat.label.toLowerCase() + " articles, once a week", "One email a week with the new benchmarks and tools. Unsubscribe any time.")}`;
  return site.shell({
    title: `${cat.label} Guides & Calculators for Creators`,
    ogTitle: cat.label + " guides for creators",
    description: cat.meta,
    path: `/blog/category/${cat.slug}/`,
    active: "blog",
    body,
  });
}

function indexPage(posts, counts) {
  const root = "../";
  const [lead, ...rest] = posts;
  const SHOW = 12;
  const shownCards = rest.slice(0, SHOW).map((p, i) => card(p, root, i < 3)).join("");
  const moreCards = rest.slice(SHOW).map((p) => card(p, root, false).replace('<a class="card post pc"', '<a class="card post pc" hidden data-more'));
  const body = `
  <div class="hub-hero blog-hero">
    <div class="crumbs"><a href="${root}">Home</a> / Blog</div>
    <h1>Creator numbers, explained</h1>
    <p class="intro">Benchmarks, formulas and honest ranges, each checked against the platforms' own pages and linked to the free tool that does the math.</p>
    ${blogSearch(posts.length, "articles")}
    ${catNav("", root, counts)}
  </div>
  <div data-blog>
  <h2 class="sr">Latest articles</h2>
  <a class="blog-feature" data-feature href="${root}blog/${lead.slug}/">
    ${lead.image ? `<span class="bf-img">${coverImg(lead, "", "feature", 'fetchpriority="high" decoding="async"')}</span>` : ""}
    <span class="bf-body"><span class="bf-k">Latest · ${esc(lead.category.label)}</span><span class="bf-title">${esc(lead.title)}</span><span class="bf-d">${esc(lead.description)}</span><span class="bf-meta">${site.fmtDate(lead.date)} · ${site.esc(lead.minutes)} min read</span><span class="btn mint">Read the article</span></span>
  </a>
  <div class="grid c3 blog-grid" data-blog-grid>${shownCards}</div>
  ${moreCards.length ? `<script type="application/json" data-more-cards>${JSON.stringify(moreCards).replace(/</g, "\\u003c")}</script>` : ""}
  ${rest.length > SHOW ? `<div class="blog-more"><button type="button" class="btn ghost" data-show-all>Show all ${posts.length} articles</button></div>` : ""}
  <p class="empty" style="display:none">No article matches. Try another word.</p>
  </div>
  <section class="tools-used blog-all" data-links>
    <h2>All articles by topic</h2>
    ${CATEGORIES.map((c) => [c, posts.filter((p) => p.category.slug === c.slug)]).filter(([, list]) => list.length).map(([c, list]) => `<h3 style="margin:22px 0 10px">${esc(c.label)}</h3><div class="card related-posts"><div class="rp-list rp-dir">${list.map((p) => `<a href="${root}blog/${p.slug}/">${esc(p.title)}</a>`).join("")}</div></div>`).join("")}
  </section>
  <section class="tools-used">
    <h2>Browse by what you need</h2>
    <div class="grid c3">${CATEGORIES.map((c) => `<a class="card" href="${root}blog/category/${c.slug}/"><span class="tagline"><span class="plat" style="color:var(--deep)">${esc(c.label.toUpperCase())}</span><span class="muted" style="font-size:.78rem">${counts[c.slug] || 0} article${(counts[c.slug] || 0) === 1 ? "" : "s"}</span></span><h3>${esc(c.who)}</h3><p>${esc(c.blurb)}</p></a>`).join("")}</div>
  </section>
  ${signupBand("New articles land in the weekly report first", "One email a week. Unsubscribe any time.")}`;
  return site.shell({
    title: "YouTube & Creator Growth Blog: SEO, RPM & Monetization Guides",
    ogTitle: "Passive Array blog: creator numbers, explained",
    description: "Benchmarks and formulas behind engagement rates, YouTube earnings, sponsorship prices and fake-follower checks, with the free tool for each.",
    path: "/blog/",
    active: "blog",
    body,
  });
}

/* ------------------------------------------------------------------ read next */
const READ_NEXT = 6;
const LOOSE = new Set("how to a an the is do does can be on for of your you in with by and what why did my i vs much long youtube guide video count find use".split(" "));
const topicWords = (p) => new Set((p.slug + " " + (p.keyword || "")).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w && !LOOSE.has(w)).map((w) => w.replace(/s$/, "")));

// Six posts for each article: the hand-picked ones, then the closest by topic and category. Posts
// already linked often score lower, so links spread over the whole blog instead of piling onto the
// newest three. On articles Google already crawls, posts still waiting for a first crawl go ahead.
function readNext(posts) {
  const url = (p) => `/blog/${p.slug}/`;
  const words = new Map(posts.map((p) => [p, topicWords(p)]));
  const df = {};
  for (const set of words.values()) for (const w of set) df[w] = (df[w] || 0) + 1;
  const links = new Map(posts.map((p) => [p, 0]));
  const out = new Map();
  const fit = (p, r) => {
    let topic = r.category.slug === p.category.slug ? 1 : 0;
    for (const w of words.get(r)) if (words.get(p).has(w)) topic += 2 / Math.sqrt(df[w]);
    return topic;
  };
  const crawledFirst = posts.filter((p) => !isWaiting(url(p))).concat(posts.filter((p) => isWaiting(url(p))));
  for (const p of crawledFirst) {
    const list = p.related.map((s) => posts.find((r) => r.slug === s)).filter(Boolean).slice(0, READ_NEXT);
    list.forEach((r) => links.set(r, links.get(r) + 1));
    while (list.length < READ_NEXT) {
      let best = null, top = 0;
      for (const r of posts) {
        if (r === p || list.includes(r)) continue;
        const score = fit(p, r) * (isWaiting(url(r)) && !isWaiting(url(p)) ? 2 : 1) / (1 + links.get(r));
        if (score > top) { best = r; top = score; }
      }
      if (!best) break;
      list.push(best);
      links.set(best, links.get(best) + 1);
    }
    out.set(p, list);
  }
  return out;
}

/* ------------------------------------------------------------------ build */
function buildInto(outDir, posts) {
  posts = posts || loadPosts();
  const counts = {};
  posts.forEach((p) => { counts[p.category.slug] = (counts[p.category.slug] || 0) + 1; });

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "index.html"), indexPage(posts, counts));

  const next = readNext(posts);
  posts.forEach((p, i) => {
    const dir = path.join(outDir, p.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), postPage(p, posts[i - 1], posts[i + 1], next.get(p)));
    const imgs = path.join(IMAGES_DIR, p.slug);
    if (fs.existsSync(imgs)) for (const f of fs.readdirSync(imgs)) fs.copyFileSync(path.join(imgs, f), path.join(dir, f));
  });

  for (const cat of CATEGORIES) {
    const dir = path.join(outDir, "category", cat.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), categoryPage(cat, posts, counts));
  }

  return { posts: posts.length, categories: CATEGORIES.length };
}

module.exports = { readNext, loadPosts, buildInto, markdown, CATEGORIES };
