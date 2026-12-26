/* SEO suite: structured data tools. Contract in seo-suite/README.md. */
(function (PA) {
  "use strict";
  var P = PA.P, TEST_URL = "https://passivearray.com/";

  /* ---------- shared helpers ---------- */
  function clean(o) {
    if (Array.isArray(o)) { var a = o.map(clean).filter(function (x) { return x !== undefined; }); return a.length ? a : undefined; }
    if (o && typeof o === "object") {
      var r = {}, n = 0;
      Object.keys(o).forEach(function (k) { var x = clean(o[k]); if (x !== undefined) { r[k] = x; if (k.charAt(0) !== "@") n++; } });
      return n ? r : undefined;
    }
    if (o === null || o === undefined || o === "" || (typeof o === "number" && isNaN(o))) return undefined;
    return typeof o === "string" ? o.trim() || undefined : o;
  }
  var script = function (ld) { return '<script type="application/ld+json">\n' + JSON.stringify(ld, null, 2).replace(/</g, "\\u003c") + "\n</script>"; };
  var isDate = function (s) { return /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/.test(String(s || "").trim()); };
  var isUrl = function (s) { return /^https?:\/\/[^\s]+\.[^\s]+/i.test(String(s || "").trim()); };
  var numOr = function (s) { var n = parseFloat(String(s || "").replace(/,/g, "")); return isNaN(n) ? undefined : n; };
  var dur = function (min) { var m = Math.round(numOr(min) || 0); if (m <= 0) return undefined; return "PT" + (m >= 60 ? Math.floor(m / 60) + "H" : "") + (m % 60 ? (m % 60) + "M" : ""); };
  function req(c, pairs) { pairs.forEach(function (p) { if (!String(p[0] || "").trim()) c.push(["fail", p[1] + " is required.", p[2] || "Fill it in above."]); }); }
  function rec(c, pairs) { var miss = pairs.filter(function (p) { return !String(p[0] || "").trim(); }).map(function (p) { return p[1]; }); if (miss.length) c.push(["warn", "Recommended but empty: " + miss.join(", ") + "."]); }
  function urls(c, pairs) { pairs.forEach(function (p) { if (String(p[0] || "").trim() && !isUrl(p[0])) c.push(["warn", p[1] + " should be a full address starting with https://."]); }); }
  function dates(c, pairs) { pairs.forEach(function (p) { if (String(p[0] || "").trim() && !isDate(p[0])) c.push(["fail", p[1] + " is not an ISO 8601 date.", "Use the form 2026-03-01 or 2026-03-01T19:00+00:00."]); }); }
  function result(ld, c, file, note) {
    if (!ld) return [{ note: "Fill in the fields to build the markup." }];
    if (!c.some(function (x) { return x[0] === "fail"; })) c.unshift(["pass", "All required properties are present."]);
    return [{ title: "Checks", checks: c }, { title: "JSON-LD", code: script(ld), download: file + ".html" }, { note: (note ? note + " " : "") + "Paste the code into the page's HTML, in the head or the body. The markup must describe content that visitors can see on that page." }];
  }
  function gen(o) {
    return { slug: o.slug, name: o.name, kind: "C", lead: o.lead, fields: o.fields, guide: o.guide, guideUpdated: o.guideUpdated, guideSources: o.guideSources, checkedOn: o.checkedOn, run: function (v) { var c = []; var ld = clean(o.build(v, c)); return result(ld, c, o.slug.replace(/-generator$/, ""), o.note); } };
  }
  var F = function (id, label, value, extra) { var f = { id: id, label: label, type: "text", value: value || "", half: true }; if (extra) Object.keys(extra).forEach(function (k) { f[k] = extra[k]; }); return f; };
  var address = function (v) { return { "@type": "PostalAddress", streetAddress: v.street, addressLocality: v.city, addressRegion: v.region, postalCode: v.postal, addressCountry: v.country }; };
  var ADDR = [F("street", "Street address", "12 Mill Lane"), F("city", "City", "Leeds"), F("region", "State or region", "West Yorkshire"), F("postal", "Postal code", "LS1 4AB"), F("country", "Country code", "GB", { hint: "two letters" })];

  /* ---------- validation rules, from Google's structured data documentation ---------- */
  var LB_TYPES = "LocalBusiness,Restaurant,Store,Dentist,Physician,MedicalClinic,LegalService,Attorney,Plumber,Electrician,HVACBusiness,RoofingContractor,GeneralContractor,AutoRepair,AutoDealer,BeautySalon,HairSalon,DaySpa,HealthClub,RealEstateAgent,AccountingService,FinancialService,InsuranceAgency,TravelAgency,Hotel,LodgingBusiness,CafeOrCoffeeShop,Bakery,BarOrPub,FastFoodRestaurant,VeterinaryCare,ChildCare,MovingCompany,Locksmith,HomeAndConstructionBusiness,ProfessionalService,FoodEstablishment,MedicalBusiness,AutomotiveBusiness,ClothingStore,FurnitureStore,Florist,Optician,Pharmacy,HousePainter".split(",");
  var RULES = {
    Article: { rich: "Article", req: [], rec: ["headline", "image", "datePublished", "dateModified", "author"] },
    BreadcrumbList: { rich: "Breadcrumb", req: ["itemListElement"], rec: [] },
    Event: { rich: "Event", req: ["name", "startDate", "location"], rec: ["endDate", "description", "image", "offers", "organizer", "performer", "eventStatus"] },
    FAQPage: { rich: null, req: ["mainEntity"], rec: [], note: "Google no longer shows FAQ rich results: the feature was removed from Google Search on May 7, 2026. FAQPage is still valid schema.org vocabulary." },
    HowTo: { rich: null, req: ["name", "step"], rec: [], note: "Google retired HowTo rich results in 2023. The markup is still valid vocabulary." },
    JobPosting: { rich: "Job posting", req: ["title", "description", "datePosted", "hiringOrganization"], any: [["jobLocation", "applicantLocationRequirements"]], rec: ["baseSalary", "employmentType", "validThrough", "identifier"] },
    LocalBusiness: { rich: "Local business", req: ["name", "address"], rec: ["telephone", "url", "openingHoursSpecification", "geo", "image", "priceRange"] },
    Organization: { rich: "Organization", req: [], rec: ["name", "url", "logo", "sameAs"] },
    Product: { rich: "Product", req: ["name"], any: [["offers", "review", "aggregateRating"]], rec: ["image", "description", "brand", "sku"] },
    Recipe: { rich: "Recipe", req: ["name", "image"], rec: ["recipeIngredient", "recipeInstructions", "author", "totalTime", "recipeYield", "nutrition", "aggregateRating"] },
    Review: { rich: "Review snippet", req: ["author", "itemReviewed", "reviewRating"], rec: ["datePublished"] },
    AggregateRating: { rich: "Review snippet", req: ["itemReviewed", "ratingValue"], any: [["ratingCount", "reviewCount"]], rec: [] },
    VideoObject: { rich: "Video", req: ["name", "thumbnailUrl", "uploadDate"], rec: ["description", "duration"], anyRec: [["contentUrl", "embedUrl"]] },
    SoftwareApplication: { rich: "Software app", req: ["name", "offers"], any: [["aggregateRating", "review"]], rec: ["applicationCategory", "operatingSystem"] },
    Course: { rich: "Course list", req: ["name", "description", "provider"], rec: [] },
    QAPage: { rich: "Q&A", req: ["mainEntity"], rec: [] },
    ProfilePage: { rich: "Profile page", req: ["mainEntity"], rec: ["dateCreated", "dateModified"] },
    DiscussionForumPosting: { rich: "Discussion forum", req: ["author", "datePublished"], any: [["text", "image", "video"]], rec: ["headline", "url"] },
    Dataset: { rich: null, req: ["name", "description"], rec: ["creator", "license"], note: "Google says Dataset structured data is used by Dataset Search, not Google Search (November 2025)." },
    Movie: { rich: "Movie carousel", req: ["name", "image"], rec: ["dateCreated", "director", "aggregateRating"] },
    WebSite: { rich: "Site name", req: ["name", "url"], rec: ["alternateName"] },
    Person: { rich: null, req: [], rec: ["name", "url", "sameAs"] },
    WebPage: { rich: null, req: [], rec: [] }, ItemList: { rich: "Carousel", req: ["itemListElement"], rec: [] },
  };
  var ALIAS = { NewsArticle: "Article", BlogPosting: "Article", TechArticle: "Article", Report: "Article", MobileApplication: "SoftwareApplication", WebApplication: "SoftwareApplication", VideoGame: "SoftwareApplication", ProductGroup: "Product", Corporation: "Organization", NGO: "Organization", EducationalOrganization: "Organization", OnlineStore: "Organization", OnlineBusiness: "Organization", MusicEvent: "Event", BusinessEvent: "Event", Festival: "Event", SportsEvent: "Event", TheaterEvent: "Event", EducationEvent: "Event", SocialMediaPosting: "DiscussionForumPosting" };
  LB_TYPES.forEach(function (t) { if (t !== "LocalBusiness") ALIAS[t] = "LocalBusiness"; });
  var ruleFor = function (t) { t = String(t).replace(/^https?:\/\/schema\.org\//, ""); var k = RULES[t] ? t : ALIAS[t]; return k ? { key: k, rule: RULES[k] } : null; };
  var has = function (o, k) { var x = o ? o[k] : undefined; return !(x === undefined || x === null || x === "" || (Array.isArray(x) && !x.length)); };
  var first = function (x) { return Array.isArray(x) ? x[0] : x; };
  var arr = function (x) { return x === undefined || x === null ? [] : [].concat(x); };
  var DATE_PROPS = ["datePublished", "dateModified", "startDate", "endDate", "uploadDate", "datePosted", "validThrough", "dateCreated"];

  /* validate(item) -> { type, rich, note, checks: [[status, text]] } */
  function validate(item) {
    var types = P.types(item), c = [], hit = null;
    types.forEach(function (t) { hit = hit || ruleFor(t); });
    var label = types.join(", ") || "(no @type)";
    if (!types.length) c.push(["fail", "The object has no @type."]);
    if (!hit) { if (types.length) c.push(["info", "No Google rich result uses " + label + ". It can still be valid schema.org vocabulary; check the spelling and capital letters."]); }
    else {
      var r = hit.rule;
      r.req.forEach(function (k) { c.push(has(item, k) ? ["pass", "Required property " + k + " is present."] : ["fail", "Required property " + k + " is missing."]); });
      (r.any || []).forEach(function (g) { c.push(g.some(function (k) { return has(item, k); }) ? ["pass", "Has one of: " + g.join(", ") + "."] : ["fail", "Needs at least one of: " + g.join(", ") + "."]); });
      (r.anyRec || []).forEach(function (g) { if (!g.some(function (k) { return has(item, k); })) c.push(["warn", "Recommended: one of " + g.join(", ") + "."]); });
      var miss = r.rec.filter(function (k) { return !has(item, k); });
      if (miss.length) c.push(["warn", "Recommended properties missing: " + miss.join(", ") + "."]);
      if (hit.key === "FAQPage" || hit.key === "QAPage") arr(item.mainEntity).forEach(function (q, i) { if (!q || !has(q, "name")) c.push(["fail", "Question " + (i + 1) + " has no name (the question text)."]); var a = q && first(q.acceptedAnswer || q.suggestedAnswer); if (!a || !has(a, "text")) c.push(["fail", "Question " + (i + 1) + " has no answer text."]); });
      if (hit.key === "BreadcrumbList") { var els = arr(item.itemListElement); els.forEach(function (e, i) { if (!e || !has(e, "position")) c.push(["fail", "Breadcrumb " + (i + 1) + " has no position."]); if (!e || !(has(e, "name") || (e.item && e.item.name))) c.push(["fail", "Breadcrumb " + (i + 1) + " has no name."]); if (i < els.length - 1 && (!e || !has(e, "item"))) c.push(["fail", "Breadcrumb " + (i + 1) + " has no item URL. Only the last one may leave it out."]); }); }
      if (hit.key === "Review") { var rr = first(item.reviewRating); if (rr && !has(rr, "ratingValue")) c.push(["fail", "reviewRating has no ratingValue."]); }
      if (hit.key === "HowTo") arr(item.step).forEach(function (s, i) { if (s && typeof s === "object" && !has(s, "text") && !has(s, "itemListElement")) c.push(["warn", "Step " + (i + 1) + " has no text."]); });
      if (hit.key === "JobPosting" && !has(item, "jobLocation") && String(item.jobLocationType || "") !== "TELECOMMUTE" && has(item, "applicantLocationRequirements")) c.push(["warn", "Remote jobs need jobLocationType set to TELECOMMUTE."]);
      if (hit.key === "LocalBusiness") { var ad = first(item.address); if (ad && typeof ad === "object") { var am = ["streetAddress", "addressLocality", "addressCountry"].filter(function (k) { return !has(ad, k); }); if (am.length) c.push(["warn", "The address is missing: " + am.join(", ") + "."]); } }
    }
    arr(item.offers).forEach(function (o) {
      if (!o || typeof o !== "object") return;
      if (has(o, "price") && isNaN(parseFloat(o.price))) c.push(["fail", "offers.price \"" + o.price + "\" is not a number. Leave out the currency symbol."]);
      if (has(o, "price") && !has(o, "priceCurrency")) c.push(["fail", "offers has a price but no priceCurrency."]);
      if (has(o, "priceCurrency") && !/^[A-Z]{3}$/.test(String(o.priceCurrency))) c.push(["fail", "priceCurrency \"" + o.priceCurrency + "\" should be a three-letter code such as USD."]);
      if (hit && hit.key === "Product" && !has(o, "price") && !has(o, "lowPrice") && !has(o, "priceSpecification")) c.push(["fail", "The offer has no price."]);
      if (hit && hit.key === "Product" && !has(o, "availability")) c.push(["warn", "The offer has no availability."]);
    });
    var ag = first(item.aggregateRating);
    if (ag && typeof ag === "object") { if (!has(ag, "ratingValue")) c.push(["fail", "aggregateRating has no ratingValue."]); if (!has(ag, "ratingCount") && !has(ag, "reviewCount")) c.push(["fail", "aggregateRating needs ratingCount or reviewCount."]); }
    DATE_PROPS.forEach(function (k) { if (has(item, k) && typeof item[k] === "string" && !isDate(item[k])) c.push(["fail", k + " \"" + item[k] + "\" is not an ISO 8601 date."]); });
    ["url", "image", "logo", "thumbnailUrl", "contentUrl", "embedUrl"].forEach(function (k) { var x = first(item[k]); if (typeof x === "string" && x && !isUrl(x)) c.push(["warn", k + " \"" + x.slice(0, 80) + "\" is not a full URL."]); });
    return { type: label, rich: hit ? hit.rule.rich : null, note: hit ? hit.rule.note : "", known: !!hit, checks: c, fails: c.filter(function (x) { return x[0] === "fail"; }).length, warns: c.filter(function (x) { return x[0] === "warn"; }).length };
  }
  function flat(x, out) { out = out || []; if (Array.isArray(x)) x.forEach(function (y) { flat(y, out); }); else if (x && typeof x === "object") { if (Array.isArray(x["@graph"])) flat(x["@graph"], out); else out.push(x); } return out; }
  /* load(v, ctx) -> Promise<{ items, errors, where }> from a URL or pasted code */
  function load(v, ctx) {
    var code = String(v.code || "").trim();
    if (code) {
      var chunks = [], m, re = /<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;
      while ((m = re.exec(code))) chunks.push(m[1]);
      if (!chunks.length) chunks = [code.replace(/^<script[^>]*>|<\/script>$/gi, "")];
      var items = [], errors = [];
      chunks.forEach(function (ch, i) { try { var j = JSON.parse(ch); if (!Array.isArray(j) && !j["@context"]) errors.push("Block " + (i + 1) + " has no @context. Add \"@context\": \"https://schema.org\"."); flat(j, items); } catch (e) { errors.push("Block " + (i + 1) + " is not valid JSON: " + e.message); } });
      return Promise.resolve({ items: items, errors: errors, where: "pasted code", blocks: chunks.length });
    }
    return PA.getPage(ctx, v.url).then(function (pg) { var ld = P.jsonld(pg.doc); return { items: ld.items, errors: ld.errors || [], where: pg.url, blocks: ld.blocks, doc: pg.doc }; });
  }
  var SRC = [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/product/" }, { id: "code", label: "Or paste JSON-LD", hint: "used instead of the URL when filled", type: "textarea", rows: 4, placeholder: '{ "@context": "https://schema.org", "@type": "Product", "name": "..." }' }];
  var SAMPLE = '{"@context":"https://schema.org","@type":"Product","name":"Leather wallet","offers":{"@type":"Offer","price":"49.00","priceCurrency":"USD"}}';

  /* microdata -> JSON-LD */
  function mdValue(el, base) {
    var t = el.tagName.toLowerCase(), g = function (a) { return el.getAttribute(a) || ""; }, abs = function (u) { return u ? PA.abs(u, base) || u : ""; };
    if (t === "meta") return g("content");
    if (/^(a|link|area)$/.test(t)) return abs(g("href"));
    if (/^(img|audio|video|source|iframe|embed|track)$/.test(t)) return abs(g("src"));
    if (t === "object") return abs(g("data"));
    if (t === "data" || t === "meter") return g("value");
    if (t === "time") return g("datetime") || P.txt(el);
    return P.txt(el);
  }
  function mdItem(el, base) {
    var o = {}, type = (el.getAttribute("itemtype") || "").trim().split(/\s+/)[0];
    if (type) o["@type"] = type.replace(/^https?:\/\/schema\.org\//, "");
    if (el.getAttribute("itemid")) o["@id"] = el.getAttribute("itemid");
    (function walk(node) {
      for (var i = 0; i < node.children.length; i++) {
        var ch = node.children[i], names = (ch.getAttribute("itemprop") || "").trim().split(/\s+/).filter(Boolean), scope = ch.hasAttribute("itemscope");
        if (names.length) { var val = scope ? mdItem(ch, base) : mdValue(ch, base); names.forEach(function (n) { if (o[n] === undefined) o[n] = val; else o[n] = [].concat(o[n], [val]); }); }
        if (!scope) walk(ch);
      }
    })(el);
    return o;
  }

  var stars = function (n) { var f = Math.round(PA.clamp(n, 0, 5) * 2) / 2, s = ""; for (var i = 1; i <= 5; i++) s += '<span style="color:' + (i <= f ? "#e7711b" : i - 0.5 === f ? "#f0a868" : "#d0d0d0") + '">&#9733;</span>'; return s; };

  PA.add("schema", [
    {
      slug: "schema-validator", name: "Schema Markup Validator", kind: "F", button: "Validate",
      lead: "Check JSON-LD from a page URL or pasted code for syntax errors and missing required properties, using Google's rules for 24 schema types. Free, no sign-up.",
      fields: SRC, test: { url: TEST_URL },
      selftest: function () { var r = validate(JSON.parse(SAMPLE)); if (r.fails !== 0) return "sample product should pass"; var b = validate({ "@type": "Product", name: "x" }); return b.fails === 1 || "product without offers should fail once, got " + b.fails; },
      run: function (v, ctx) {
        if (!String(v.code || "").trim() && !String(v.url || "").trim()) throw new Error("Enter a page URL or paste JSON-LD code.");
        return load(v, ctx).then(function (d) {
          var res = d.items.map(validate), fails = res.reduce(function (a, r) { return a + r.fails; }, 0) + d.errors.length, warns = res.reduce(function (a, r) { return a + r.warns; }, 0);
          var out = [{ stats: [["Items", d.items.length], ["Errors", fails], ["Warnings", warns], ["JSON-LD blocks", d.blocks]] }];
          out.push({ verdict: !d.items.length && !d.errors.length ? ["warn", "No JSON-LD", "No JSON-LD structured data was found in the " + (d.doc ? "page's HTML. Markup added by JavaScript after load is not visible to this check." : "pasted code.")] : fails ? ["bad", "Errors", fails + " error(s) need fixing before this markup can earn rich results."] : warns ? ["ok", "Valid, with warnings", "No errors. Adding the recommended properties makes the markup more useful."] : ["ok", "Valid", "No errors or warnings."] });
          if (d.errors.length) out.push({ title: "Syntax problems", checks: d.errors.map(function (e) { return ["fail", e]; }) });
          res.forEach(function (r, i) { out.push({ title: (i + 1) + ". " + r.type + (r.rich ? " (" + r.rich + " rich result)" : ""), checks: r.checks.length ? r.checks : [["pass", "Nothing to flag."]] }); if (r.note) out.push({ note: r.note }); });
          out.push({ note: "The rules follow Google's published requirements for each rich result type. Passing makes a page eligible; Google decides whether to show a rich result. Confirm important pages in Google's Rich Results Test." });
          return out;
        });
      },
      guideUpdated: "December 2026 against Google Search Central documentation on structured data (the introduction, the general guidelines, the testing tools page and the page on JavaScript-generated structured data), the Search Central documentation changelog and the schema.org vocabulary",
      guideSources: [
        { name: "Google Search Central: Intro to structured data", url: "https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data" },
        { name: "Google Search Central: General structured data guidelines", url: "https://developers.google.com/search/docs/appearance/structured-data/sd-policies" },
        { name: "Schema.org vocabulary", url: "https://schema.org/docs/full.html" },
      ],
      guide: {
        about: [
          "The Schema Markup Validator is a free Passive Array tool, with no sign-up, that checks JSON-LD structured data for syntax errors and for the properties Google requires for rich results. Enter a page URL, or paste JSON-LD into the second box, and press Validate. Pasted code takes priority: whenever that box holds anything, the URL is ignored. The result shows four counts (items, errors, warnings and JSON-LD blocks), a one line verdict, and a numbered list of checks for every item found.",
          "The Schema Markup Validator checks in two layers. Syntax comes first: a block that is not valid JSON is reported with the parser's own message, and in pasted code a top-level object with no @context, or any top-level object with no @type, is flagged. Then each item is matched by its @type to a rule set written from Google's structured data documentation. There are rule sets for 24 types, among them Product, Article, Event, Recipe, LocalBusiness, BreadcrumbList, VideoObject, JobPosting and FAQPage, and common subtypes such as BlogPosting, NewsArticle, WebApplication or Restaurant are checked against the rules of their parent type. Prices, ratings, dates and URLs get extra format checks on every item, whatever its type.",
          "A clean result means the markup is complete by Google's rules; it does not mean a rich result will appear. Google's introduction to structured data says you must include all the required properties for an object to be eligible, and its general guidelines state that Google does not guarantee your structured data will show up in search results. The rules in this tool were last checked against Google's documentation in December 2026.",
        ],
        how: [
          "Type the address into Page URL, or paste one or more script blocks, or bare JSON, into Or paste JSON-LD. Several script blocks can be pasted together; each is parsed on its own and numbered.",
          "Press Validate. For a URL, our server fetches the page, follows up to 8 redirects and reads only the HTML that comes back, so markup injected later by JavaScript or a tag manager is not seen.",
          "Check the counts and the verdict, then work down the numbered items. Fix every failing line before you spend time on warnings.",
          "Paste the corrected markup into the box and validate again until the Errors count reaches zero.",
          "When the live page is clean here, confirm it in Google's Rich Results Test, as the note under the results recommends for important pages.",
        ],
        sections: [
          {
            h: "How do you read the schema validation results?",
            p: [
              "The Schema Markup Validator reports four counts. Items counts the top-level objects found: a block using @graph contributes each object in the graph as its own item, while nested objects, such as an Offer inside a Product or a PostalAddress inside a LocalBusiness, are checked as part of their parent. Errors adds up every failing check plus every syntax problem. Warnings counts warning lines: one per item that lacks recommended properties, however many are missing, plus softer format concerns such as an image address that is not a full URL. JSON-LD blocks counts the script blocks that were read.",
              "The verdict has four forms. Valid means no errors and no warnings. Valid, with warnings means nothing required is missing but recommended properties could be added. Errors gives the number of failures to fix before the markup can earn rich results. No JSON-LD means nothing was found; on a URL check that usually means the markup is added by a script after the page loads, which this check cannot see.",
              "Each item's heading shows its number, its type and, in brackets, the Google rich result its rules were written for. Read the bracket as the source of the rules, not as a promise that Google will show it. Items of type FAQPage, HowTo, Dataset, Person and WebPage get no bracket. For the first three a note under the item explains why: Google retired HowTo results in 2023, said in November 2025 that Dataset markup is used by Dataset Search rather than Google Search, and, according to its Search Central changelog, stopped showing FAQ rich results on May 7, 2026. A FAQPage item can therefore pass every check and still produce nothing visible in Google.",
              "A type with no rule set gets an information line saying no Google rich result uses it. The validator does not look the type up in the schema.org vocabulary, so a misspelling such as Prodcut or product also lands here. Check spelling and capital letters before deciding the type is simply unsupported.",
            ],
          },
          {
            h: "What are the most common schema errors, and how do you fix them?",
            p: ["Most schema errors come from a syntax slip, a missing required property or a value in the wrong format. These are the messages you are most likely to see, with the fix for each. Property names are matched exactly, capital letters included, so dateModified and datemodified are different properties."],
            list: [
              "Block is not valid JSON: look for a trailing comma after the last property, a missing comma between two properties, curly quotes pasted from a word processor, or a double quote inside a text value that is not escaped with a backslash.",
              "Block has no @context: add \"@context\": \"https://schema.org\" as the first property of the top-level object.",
              "The object has no @type: add \"@type\" with the schema.org type name, such as Product or Article, spelled with its capital letters.",
              "Required property is missing, or Needs at least one of: add the property with a real value taken from the page. A Product, for example, needs at least one of offers, review or aggregateRating.",
              "offers.price is not a number: write the amount alone, such as 49.00, with no currency symbol in front.",
              "offers has a price but no priceCurrency, or priceCurrency should be a three-letter code: add priceCurrency with an ISO code in capitals such as USD, EUR or GBP.",
              "A date is not an ISO 8601 date: use 2026-03-01, or 2026-03-01T19:00+00:00 when the time matters.",
              "A url, image or logo is not a full URL: use the complete address beginning with https, not a path such as /images/logo.png.",
              "aggregateRating needs ratingCount or reviewCount: add the number of ratings or reviews the average is based on.",
              "Breadcrumb has no item URL: every breadcrumb except the last one needs the address of the page it names.",
            ],
          },
          {
            h: "What does this validator not check, and when should you use Google's tools?",
            p: [
              "The Schema Markup Validator is quick, works on code you have not published yet, and explains each problem in plain words, but it has limits. It reads JSON-LD only, not microdata or RDFa. It does not render JavaScript, and on a URL check it reads about the first 1.5 MB of the page's HTML. It applies Google's required and recommended properties for 24 types only, and it does not check that every property name exists in schema.org, so a misspelled recommended property simply shows as missing. Live URL checks are limited to 600 an hour per connection, shared with the other live checks on Passive Array.",
              "Google's Rich Results Test is the final word on Google eligibility for the rich results Google still shows. Google's testing tools page describes it as the official Google tool for seeing which Google rich results your structured data can generate, and Google recommends starting with it. Google's page on JavaScript-generated structured data adds that Google Search can process structured data that is in the DOM when it renders the page, and recommends testing that kind of markup in the Rich Results Test with a URL rather than pasted code.",
              "The same testing tools page describes the Schema Markup Validator at validator.schema.org as checking all schema.org based structured data embedded in web pages, without Google feature specific warnings. Use it for vocabulary questions and for types Google has no feature for. Google's introduction also says to rely on Search Central documentation as definitive for Google Search behaviour, since schema.org lists properties that Google does not need.",
            ],
          },
        ],
        faq: [
          ["What is the difference between required and recommended properties?", "Required properties decide eligibility: Google says all required properties must be present for an item to be eligible for an enhanced result, so the Schema Markup Validator marks a missing one as an error. Recommended properties only add information, so a missing one is a warning. Google advises that it is more important to supply fewer but complete and accurate recommended properties than to fill every field with incomplete or inaccurate data."],
          ["My markup is valid. Why is there no rich result?", "Valid markup makes a page eligible, but Google states that it does not guarantee structured data will show up in search results. The feature may also be retired: FAQ rich results stopped appearing in Google Search on May 7, 2026, and HowTo results were retired in 2023. Also check that the markup describes content visible on the page and that the page is not blocked by robots.txt or noindex, which Google's general guidelines both ask for."],
          ["Does this check microdata or RDFa?", "No. The Schema Markup Validator checks JSON-LD only. Google supports JSON-LD, microdata and RDFa, and recommends JSON-LD where a site's setup allows it. To see microdata and RDFa on a page, use the Schema Markup Extractor; to move microdata to JSON-LD, use the Microdata to JSON-LD Converter, then validate the result here."],
          ["Why does the validator find no JSON-LD when my plugin adds schema?", "A URL check reads only the HTML sent by the server. If a plugin, theme script or tag manager inserts the markup after the page loads, it is not in that HTML. Copy the rendered script from your browser's developer tools, paste it into the second box and validate it there, or test the URL in Google's Rich Results Test, which renders the page."],
          ["Can I validate a page's whole @graph at once?", "Yes. Every object in an @graph array is pulled out and checked as its own numbered item, whether the graph comes from a URL or from pasted code, so one Validate covers the Organization, WebSite, WebPage and BreadcrumbList that many site builders put in a single block."],
        ],
      },
    },
    {
      slug: "schema-extractor", name: "Schema Markup Extractor", kind: "F", button: "Extract schema",
      lead: "List the structured data on any page: every JSON-LD item with its type, properties and code, plus microdata and RDFa items. Free, no sign-up.",
      fields: [SRC[0]], test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var ld = P.jsonld(pg.doc), md = P.all(pg.doc, "[itemscope]").filter(function (e) { return !e.hasAttribute("itemprop"); }), rdfa = P.all(pg.doc, "[typeof]");
          var out = [{ stats: [["JSON-LD items", ld.items.length], ["JSON-LD blocks", ld.blocks], ["Microdata items", md.length], ["RDFa items", rdfa.length]] }];
          if (!ld.items.length && !md.length && !rdfa.length) out.push({ verdict: ["warn", "None found", "This page has no structured data in the HTML the server sends."] });
          if (ld.errors && ld.errors.length) out.push({ title: "Blocks that failed to parse", checks: ld.errors.map(function (e) { return ["fail", e]; }) });
          if (ld.items.length) out.push({ title: "JSON-LD items", csv: "schema-items.csv", table: { head: ["#", "Type", "Properties", "Name or headline"], rows: ld.items.map(function (it, i) { return [i + 1, P.types(it).join(", ") || "(none)", Object.keys(it).filter(function (k) { return k.charAt(0) !== "@"; }).join(", "), String(first(it.name) || first(it.headline) || "").slice(0, 90)]; }) } });
          if (md.length) out.push({ title: "Microdata items", table: { head: ["Type", "Properties"], rows: md.slice(0, 40).map(function (e) { var o = mdItem(e, pg.url); return [o["@type"] || "(no itemtype)", Object.keys(o).filter(function (k) { return k.charAt(0) !== "@"; }).join(", ")]; }) } });
          if (rdfa.length) out.push({ title: "RDFa items", table: { head: ["typeof"], rows: PA.count(rdfa.map(function (e) { return e.getAttribute("typeof"); })).map(function (x) { return [x[0] + (x[1] > 1 ? " (" + x[1] + ")" : "")]; }) } });
          ld.items.slice(0, 12).forEach(function (it, i) { out.push({ title: "Item " + (i + 1) + ": " + (P.types(it).join(", ") || "no type"), code: JSON.stringify(it, null, 2) }); });
          return out;
        });
      },
      guideUpdated: "December 2026 against Google Search Central documentation on structured data (the introduction, the general guidelines and the page on JavaScript-generated structured data)",
      guide: {
        about: [
          "The Schema Markup Extractor is a free Passive Array tool, with no sign-up, that lists the structured data on a web page. Enter a page URL and press Extract schema. Our server fetches the page, and the tool reports every JSON-LD item with its type and property names, prints the full JSON-LD of the first 12 items, and lists the microdata and RDFa items in the HTML. Use the Schema Markup Extractor to see what a competitor marks up, to confirm that a theme or plugin outputs the markup you expect, or to find duplicate items before you clean them up.",
          "Structured data is written in one of three formats, all using the schema.org vocabulary. JSON-LD sits in a script tag of type application/ld+json, apart from the visible content. Microdata and RDFa are attributes, such as itemscope and itemprop or typeof and property, added to the visible HTML. Google's introduction to structured data says all three formats are equally fine for Google when the markup is valid, and recommends JSON-LD in most cases because it is the easiest for website owners to implement and maintain at scale.",
          "The Schema Markup Extractor reads each format in its own way. For JSON-LD, it parses every script block and lists every top-level object that has an @type. An @graph array is split so that each object in the graph becomes its own item, while nested objects, such as an Offer inside a Product or the author of an Article, stay inside their parent's properties and code. For microdata, it lists every element with itemscope that is not itself the value of an itemprop, with the type taken from itemtype and the property names from the itemprop attributes inside it. For RDFa, it counts every element with a typeof attribute, nested ones included, and groups them by type.",
          "The Schema Markup Extractor reads the HTML that the server sends, without running JavaScript. Markup that a tag manager, plugin script or app inserts after the page loads does not appear. Google's page on JavaScript-generated structured data says Google Search can process structured data that is in the DOM when it renders the page, so markup missing here may still reach Google; test that page in Google's Rich Results Test with its URL.",
        ],
        how: [
          "Enter the full address of one page in Page URL, such as https://example.com/product/. The Schema Markup Extractor checks one page per run and has no box for pasted code; to read markup that is not published yet, paste it into the Schema Markup Validator instead.",
          "Press Extract schema, or Try an example to run it on the Passive Array home page. Our server fetches the page, follows up to 8 redirects and reads up to about 1.5 MB of its HTML.",
          "Read the four counts at the top, then the JSON-LD items table, which can be copied or downloaded as schema-items.csv to compare pages side by side.",
          "Open the panels named Item 1, Item 2 and so on to read the full JSON-LD of each item, and press Copy on any item you want to reuse or test.",
          "Check the Microdata items and RDFa items tables when the page uses those formats, then paste any JSON-LD item into the Schema Markup Validator or check the page with the Rich Result Eligibility Checker to see whether it meets Google's required properties.",
        ],
        sections: [
          {
            h: "What do the Schema Markup Extractor results mean?",
            p: [
              "The Schema Markup Extractor reports four counts. JSON-LD items is the number of top-level objects with an @type, counting each object in an @graph separately. JSON-LD blocks is the number of script tags of type application/ld+json, broken ones included, so a page with one @graph block can show 1 block and 5 items. Microdata items counts top-level itemscope elements, and RDFa items counts every element with a typeof attribute.",
              "Below the counts, the results list what was found, in this order. A block that is not valid JSON appears under Blocks that failed to parse, with the parser's error message, and its items are left out of every table. The JSON-LD items table has four columns: the item number, its type, the names of its properties, and its name or headline cut at 90 characters. The Microdata items table shows the type and property names of up to 40 items. The RDFa items table shows each typeof value once, with the number of elements in brackets when it appears more than once. Code panels then show the full JSON-LD of the first 12 items.",
              "When the page has no JSON-LD, microdata or RDFa at all, the verdict reads None found: the page has no structured data in the HTML the server sends.",
            ],
          },
          {
            h: "What does the Schema Markup Extractor find on an example page?",
            p: ["Try an example runs the Schema Markup Extractor on the Passive Array home page. On December 23, 2026 it found 4 JSON-LD items in 4 blocks, and no microdata or RDFa:"],
            list: [
              "WebSite, named Passive Array, with the properties name, url, description and potentialAction.",
              "Organization, named Passive Array, with name, url, logo, description, foundingDate, founder and sameAs.",
              "WebPage, with name, description, url, isAccessibleForFree, isPartOf and publisher.",
              "FAQPage, with mainEntity only, so the Name or headline column is empty; its code panel shows each question and answer.",
            ],
          },
          {
            h: "Why does a page show duplicate or unexpected schema items?",
            p: [
              "Duplicate schema items usually come from two sources writing the same type: a theme and an SEO plugin, or a plugin and code added by hand, each output their own Organization, WebSite or Product. The Schema Markup Extractor lists every copy as a separate item, so two items of the same type with different names or properties point to two sources.",
              "Google's general structured data guidelines describe pages with more than one item, either nested under a main item or given as separate blocks, so several items on one page are normal. Two copies of the same thing with conflicting values are a maintenance problem rather than a syntax error: decide which source should own each type, turn the other off, and run the Schema Markup Extractor again to confirm that one item remains.",
            ],
          },
          {
            h: "Why does the Schema Markup Extractor find no structured data when a page has it?",
            p: ["A page can carry structured data that the Schema Markup Extractor does not see. The common causes:"],
            list: [
              "JavaScript. The markup is added after the page loads by a tag manager, plugin script or single-page app, so it is not in the server's HTML. Check the page in Google's Rich Results Test, or copy the rendered script from your browser's developer tools into the Schema Markup Validator.",
              "Size. Only about the first 1.5 MB of HTML is read. JSON-LD placed near the end of a very large page can be cut off, which shows up as a missing item or a block that failed to parse.",
              "Blocked requests. Some servers or firewalls refuse automated requests or send a challenge page instead of the real one, and the tool then reads whatever page came back.",
              "Not HTML. An address that returns a PDF, an image or JSON gives an error saying it is not an HTML page.",
              "A different page. A redirect to a login, country or consent page means the markup of that page is listed, not the one you asked for. Open the address in a browser to see where it leads.",
            ],
          },
          {
            h: "What does the Schema Markup Extractor not check?",
            p: ["The Schema Markup Extractor shows what markup exists; it does not judge it. Its limits:"],
            list: [
              "No validation. Apart from JSON syntax errors, nothing is checked: missing required properties, wrong date formats and misspelled types are listed as they are. Use the Schema Markup Validator or the Rich Result Eligibility Checker for that.",
              "RDFa types only. RDFa items are counted and grouped by typeof, but their properties are not listed or converted.",
              "Display caps. Code panels cover the first 12 JSON-LD items and the microdata table the first 40 items, although the counts include all of them.",
              "No Open Graph or Twitter Card tags. Those meta tags are not schema.org structured data and are not read.",
              "One page per run, with live checks limited to 600 an hour per connection, shared with the other live checks on Passive Array.",
            ],
          },
        ],
        faq: [
          ["What are JSON-LD, microdata and RDFa?", "JSON-LD, microdata and RDFa are three ways to write the same schema.org vocabulary. JSON-LD is a block of JSON in a script tag, separate from the visible content. Microdata and RDFa are attributes added to the HTML elements that show the content. Google supports all three and recommends JSON-LD in most cases, and the Schema Markup Extractor reads all three."],
          ["Does the Schema Markup Extractor check whether markup is valid?", "Only for JSON syntax. A block that cannot be parsed is reported with the parser's error message; everything else is listed as found. To check required and recommended properties, paste an item into the Schema Markup Validator, or check the page with the Rich Result Eligibility Checker."],
          ["Can I copy another site's schema markup?", "You can copy the structure, such as which types and properties a competitor uses, but every value must describe your own page. Google's general structured data guidelines say structured data must be a true representation of the page content, must not mark up content that is not visible to readers, and must not be used to deceive or mislead users."],
          ["Why is the Name or headline column empty for some items?", "The Name or headline column shows the item's name, or its headline when it has no name. Types such as FAQPage and ItemList often have neither, so the column stays empty; open the item's code panel to read its content."],
          ["Can Google see JSON-LD added with Google Tag Manager?", "Google Search can process structured data that is in the DOM when it renders the page, according to Google's page on JavaScript-generated structured data, which also describes adding JSON-LD with a Custom HTML tag in Google Tag Manager. The Schema Markup Extractor does not run JavaScript, so that markup does not appear here; test the URL in Google's Rich Results Test instead."],
        ],
      },
    },
    {
      slug: "rich-result-eligibility-checker", name: "Rich Result Eligibility Checker", kind: "F", button: "Check eligibility",
      lead: "Check which Google rich results a page's JSON-LD can qualify for, which required properties block them, and which types Google no longer shows. Free, no sign-up.",
      fields: SRC, test: { url: TEST_URL },
      run: function (v, ctx) {
        if (!String(v.code || "").trim() && !String(v.url || "").trim()) throw new Error("Enter a page URL or paste JSON-LD code.");
        return load(v, ctx).then(function (d) {
          if (!d.items.length) return [{ verdict: ["warn", "No structured data", "No JSON-LD was found, so the page is not eligible for any rich result that depends on markup."] }].concat(d.errors.length ? [{ title: "Syntax problems", checks: d.errors.map(function (e) { return ["fail", e]; }) }] : []);
          var res = d.items.map(validate), ok = 0;
          var rows = res.map(function (r) {
            var st = !r.known || !r.rich ? { badge: "warn", text: "No rich result" } : r.fails ? { badge: "bad", text: "Not eligible" } : { badge: "ok", text: "Eligible" };
            if (st.text === "Eligible") ok++;
            return [r.type, r.rich || "None", st, r.fails ? r.checks.filter(function (c) { return c[0] === "fail"; }).map(function (c) { return c[1]; }).join(" ") : r.note || (r.warns ? r.warns + " recommended addition(s)" : "")];
          });
          return [
            { stats: [["Items", res.length], ["Eligible", ok], ["Blocked by errors", res.filter(function (r) { return r.rich && r.fails; }).length]] },
            { verdict: ok ? ["ok", "Eligible", ok + " item(s) meet the requirements for a rich result."] : ["warn", "Not eligible", "None of the items on this page currently qualifies for a rich result."] },
            { title: "Structured data found", csv: "rich-results.csv", table: { head: ["Type", "Rich result", "Status", "Details"], rows: rows } },
            { note: "Eligible means the required properties are present. Google shows rich results at its own discretion, and some types are no longer shown: Google removed FAQ results from Google Search on May 7, 2026, and HowTo results were retired in 2023." },
          ];
        });
      },
      guideUpdated: "December 2026 against Google Search Central's search gallery, its general structured data guidelines and its documentation updates up to December 11, 2026",
      guide: {
        about: [
          "The Passive Array Rich Result Eligibility Checker is a free tool, with no sign-up, that reads the JSON-LD structured data on a page and reports, for each item, which Google rich result it could produce and whether the properties Google requires for that result are present. A rich result is a search listing with extra features built from structured data, such as review stars, a price, a breadcrumb trail or a recipe photo. Enter a URL and the Passive Array server fetches the page at that moment; paste code instead and it is checked as it is.",
          "The Rich Result Eligibility Checker matches each item by its @type to one of 24 rule sets written from Google's structured data documentation. 19 of them map to a rich result, among them Product, Review snippet, Recipe, Event, Article, Breadcrumb, Video, Job posting, Local business, Organization, Software app, Course list, Q&A, Profile page, Discussion forum, Movie carousel, Site name and Carousel. Common subtypes are checked against their parent type, so BlogPosting and NewsArticle use the Article rules and Restaurant uses the LocalBusiness rules.",
          "Eligible, in the Rich Result Eligibility Checker, means that every required property and every required either-or group is present, and that no format check failed, such as a price that is not a number or a date that is not in ISO 8601 form. Missing recommended properties do not block eligibility; the Details column counts them as recommended additions. Google's general structured data guidelines say structured data enables a feature to be present but does not guarantee that it will be present.",
        ],
        how: [
          "Enter the full Page URL, such as https://example.com/product/, or paste JSON-LD into the box below it. Pasted code is used instead of the URL when both are filled, and it can be a bare JSON object or one or more complete script elements.",
          "Press Check eligibility.",
          "Read the three figures: Items, Eligible, and Blocked by errors, which counts the items that map to a rich result but fail a required property or a format check.",
          "Read the Structured data found table. Each row shows the item's type, the rich result it maps to, a status of Eligible, Not eligible or No rich result, and the details: the failed checks, a note on a retired feature, or the number of recommended additions.",
          "Fix the failed properties with the matching generator in this toolkit, such as the Product Schema Generator or the Recipe Schema Generator, publish the change and run the check again. The table can be downloaded as rich-results.csv.",
        ],
        sections: [
          {
            h: "What do Eligible, Not eligible and No rich result mean?",
            p: ["Each row in the Rich Result Eligibility Checker's table gets one of three statuses, and the verdict above the table is Eligible when at least one item is eligible:"],
            list: [
              "Eligible: the item's type maps to a Google rich result, and no required property or format check failed.",
              "Not eligible: the type maps to a rich result, but at least one check failed. The Details column lists the failures, such as Required property image is missing.",
              "No rich result: the type has no Google rich result in the checker's rules, or Google no longer shows the feature. FAQPage, HowTo, Dataset, Person and WebPage are reported this way, as is any type the rules do not know, such as Thing.",
              "When no JSON-LD is found at all, the verdict is No structured data, and any block that could not be parsed is listed under Syntax problems, for example a block with a comma left after the last property.",
            ],
          },
          {
            h: "Which rich result types has Google retired?",
            p: ["Google has removed several structured data features from Google Search since 2023, so markup for them can be valid schema.org vocabulary that earns no visible feature. As recorded in Google Search Central's documentation updates, as of December 2026:"],
            list: [
              "HowTo rich results were retired in 2023.",
              "Course info, Estimated salary, Learning video, Special announcement and Vehicle listing got phase-out notices on June 12, 2025. Their documentation was removed on September 9, 2025, when Google said they are no longer shown in Google Search results.",
              "Fact check markup (ClaimReview) was named in the same June 12, 2025 phase-out notice and is no longer listed in Google's search gallery.",
              "Practice problem results were removed, and the documentation was dropped on January 6, 2026.",
              "FAQ rich results stopped appearing in Google Search on May 7, 2026, and the FAQ documentation was removed on June 15, 2026.",
              "Dataset markup is used by Dataset Search, not by Google Search results, as Google clarified on November 5, 2025.",
            ],
          },
          {
            h: "What can the Rich Result Eligibility Checker not confirm?",
            p: ["The Rich Result Eligibility Checker tests markup against required properties, not everything Google weighs before it shows a rich result. Limits:"],
            list: [
              "JSON-LD only. Microdata and RDFa are not read, while Google's Rich Results Test reads all three formats. The Microdata to JSON-LD Converter in this toolkit converts microdata.",
              "No JavaScript rendering. A URL check reads the HTML the server returns, so JSON-LD that JavaScript adds after the page loads is not seen.",
              "Top-level items only. A review nested inside a Product is checked as part of the Product, not against the Review snippet rules.",
              "Syntax errors are listed only when no item could be read. On a page with one broken block and one working block, the result covers the working block alone.",
              "Not every feature is covered. Education Q&A, Employer aggregate rating, Image metadata, Math solver, Speakable, Subscription and paywalled content, and Vacation rental, all in Google's search gallery, have no rule set here.",
              "No policy check. The checker cannot see whether the marked-up content is visible on the page, whether reviews are self-serving, or whether the page has a manual action, and each of those can stop a rich result.",
              "One fetch. Some servers block automated requests; if the fetch fails, paste the JSON-LD instead.",
            ],
          },
        ],
        faq: [
          ["What is the difference between this checker and Google's Rich Results Test?", "Google's Rich Results Test is the official tool: it tests a live page or pasted code, as a smartphone by default, reads JSON-LD, RDFa and Microdata, and shows a preview for some result types. The Rich Result Eligibility Checker reads JSON-LD only, without rendering JavaScript, and puts every item with its rich result status in one table that can be downloaded as a CSV file. Use the checker for a quick pass and the Rich Results Test before you rely on the result."],
          ["Does eligible mean Google will show a rich result?", "No. Google's general structured data guidelines say structured data enables a feature to be present but does not guarantee that it will be present. Google can leave a rich result out when the markup does not represent the main content, describes hidden content, is misleading or breaks the guidelines, and a structured data manual action removes eligibility altogether."],
          ["Does FAQ schema still give a rich result?", "No. Google stopped showing FAQ rich results in Google Search on May 7, 2026, for every site, and removed the FAQ documentation on June 15, 2026. The Rich Result Eligibility Checker reports FAQPage as No rich result with that note. FAQPage is still valid schema.org vocabulary, so the markup can stay on the page."],
          ["How long does it take for a rich result to appear?", "There is no fixed time, because Google has to recrawl and reprocess the page first. Search Console's rich result reports show which items Google has detected on the site, and the URL Inspection tool in Search Console can ask Google to recrawl a single page."],
          ["Why does the checker show No rich result for my schema type?", "Either Google has no rich result for that type, or it no longer shows one. Types such as Thing, Person and WebPage are valid schema.org vocabulary with no rich result of their own, FAQPage and HowTo results were retired, and Dataset markup feeds Dataset Search instead of Google Search. A misspelled type, or a wrong capital letter such as product instead of Product, is reported the same way, because the checker matches type names exactly."],
        ],
      },
    },
    {
      slug: "microdata-to-json-ld-converter", name: "Microdata to JSON-LD Converter", kind: "C",
      lead: "Convert HTML microdata (itemscope, itemtype, itemprop) into the equivalent JSON-LD script, with nested items, arrays and full URLs. Free, no sign-up, runs in your browser.",
      fields: [{ id: "html", label: "HTML with microdata", type: "textarea", rows: 9, value: '<div itemscope itemtype="https://schema.org/Product">\n  <h1 itemprop="name">Leather wallet</h1>\n  <img itemprop="image" src="https://example.com/wallet.jpg" alt="">\n  <div itemprop="offers" itemscope itemtype="https://schema.org/Offer">\n    <meta itemprop="priceCurrency" content="USD">\n    <span itemprop="price">49.00</span>\n    <link itemprop="availability" href="https://schema.org/InStock">\n  </div>\n</div>' }, { id: "base", label: "Page URL", hint: "optional, makes relative links absolute", type: "text", value: "" }],
      run: function (v, ctx) {
        if (!v.html.trim()) return { note: "Paste HTML that contains microdata." };
        var doc = ctx.parse(v.html), tops = P.all(doc, "[itemscope]").filter(function (e) { return !e.hasAttribute("itemprop"); });
        if (!tops.length) return [{ verdict: ["warn", "No microdata", "No element with an itemscope attribute was found."] }];
        var items = tops.map(function (e) { return mdItem(e, v.base.trim() || "https://example.com/"); }), ld = items.length === 1 ? Object.assign({ "@context": "https://schema.org" }, items[0]) : { "@context": "https://schema.org", "@graph": items };
        var c = [];
        if (P.all(doc, "[itemref]").length) c.push(["warn", "The markup uses itemref, which this converter does not follow. Check the output for missing properties."]);
        items.forEach(function (it) { if (!it["@type"]) c.push(["warn", "An item has no itemtype, so it has no @type."]); });
        return [{ stats: [["Top-level items", items.length], ["Properties", items.reduce(function (a, it) { return a + Object.keys(it).length - (it["@type"] ? 1 : 0); }, 0)]] }, c.length ? { title: "Notes", checks: c } : null, { title: "JSON-LD", code: script(ld), download: "converted-schema.html" }, { note: "After adding the JSON-LD, remove the microdata attributes so the page does not describe the same thing twice." }];
      },
      guideUpdated: "December 2026 against the WHATWG HTML Living Standard's microdata section and Google Search Central's intro to structured data (last updated 2025-12-10)",
      guide: {
        about: [
          "The Passive Array Microdata to JSON-LD Converter is a free tool, with no sign-up, that reads HTML marked up with microdata and writes the same structured data as a JSON-LD script. Microdata spreads structured data through the visible HTML in three attributes: itemscope starts an item, itemtype names its schema.org type, and itemprop names each property. JSON-LD holds the same facts in one script block, separate from the layout. The conversion runs in your browser, and the result comes with a Copy button and a download as converted-schema.html.",
          "Google Search supports JSON-LD, Microdata and RDFa, and Google's intro to structured data says all three are equally fine when the markup is valid and follows the feature's documentation. Google recommends using the format that is easiest to implement and maintain, which in most cases is JSON-LD. Moving to JSON-LD also means a template change can no longer break the markup by moving or deleting an attribute.",
          "The Microdata to JSON-LD Converter follows the value rules of the WHATWG HTML Living Standard: a meta element gives its content attribute, a, area and link give their href, media elements such as img give their src, object gives its data attribute, data and meter give their value, time gives its datetime, and any other element gives its text. Nested items, such as an Offer inside a Product, become nested objects, a property that repeats becomes an array, and an itemid becomes @id.",
        ],
        how: [
          "Paste the HTML that carries the microdata into HTML with microdata. A fragment is enough, as long as it includes the element with itemscope and everything inside it.",
          "Enter the Page URL the HTML comes from. The converter uses it to turn relative links such as /wallet.jpg into full URLs; left empty, relative links are resolved against https://example.com/.",
          "Read the stats: Top-level items counts the items that are not a property of another item, and Properties counts their direct properties. Any Notes warn about itemref attributes or items without an itemtype.",
          "Copy the JSON-LD or download it, add the script to the page, and remove the microdata attributes so the page does not describe the same item twice.",
          "Test the live page with the Schema Markup Validator in this toolkit.",
        ],
        sections: [
          {
            h: "What does the Microdata to JSON-LD Converter produce from its default example?",
            p: [
              "The default HTML is a Product block for a leather wallet: an h1 with the name, an img with the image, and a nested Offer with a meta element for the currency, a span for the price and a link for the availability. The Microdata to JSON-LD Converter reports 1 top-level item with 3 properties. It removes the schema.org prefix from each itemtype, so https://schema.org/Product becomes the type Product, adds the @context https://schema.org, and writes:",
            ],
            list: [
              "@type: Product, with the name Leather wallet, taken from the h1 text.",
              "image: https://example.com/wallet.jpg, taken from the img src.",
              "offers: an Offer with priceCurrency USD from the meta content, price 49.00 from the span text, and availability https://schema.org/InStock from the link href.",
            ],
          },
          {
            h: "Why do some values look wrong after converting microdata?",
            p: [
              "Microdata takes most values from visible text, so the JSON-LD copies whatever the text says. A price written as Price: $49.00 inside the itemprop element carries over with the label and the currency symbol, and a rating written as 4.5 stars keeps the word stars. Google's review snippet documentation expects ratingValue as a number, fraction or percentage, so tidy those values in the JSON-LD after converting.",
              "The converter writes every value as text in quotes, such as 49.00 for the default price, because microdata has no separate number type. Properties placed outside the item and linked with itemref are not followed. The converter adds a note when the HTML uses itemref, so check the output for missing properties and copy them in by hand.",
            ],
          },
          {
            h: "What are the limits of the Microdata to JSON-LD Converter?",
            p: ["The Microdata to JSON-LD Converter works only on the HTML you paste. Limits:"],
            list: [
              "No URL fetching. Copy the HTML from the page source or the browser's inspector; the converter does not load pages.",
              "No RDFa. Attributes such as vocab, typeof and property are ignored.",
              "itemref is not followed, as described above.",
              "Only the first itemtype counts. An element with two types in itemtype keeps the first, and types outside schema.org keep their full URL.",
              "No property checks. The converter copies what the microdata says, including missing required properties, so run the result through the Schema Markup Validator.",
              "Several top-level items go into one @graph list under a single @context.",
            ],
          },
        ],
        faq: [
          ["Is JSON-LD better than microdata for SEO?", "Google treats them the same. Google's intro to structured data says JSON-LD, Microdata and RDFa are all fine when the markup is valid and follows the feature's documentation. Google recommends JSON-LD because it is usually the easiest format to implement and maintain, and a JSON-LD block cannot be broken by a change to the page layout."],
          ["Should I keep both microdata and JSON-LD on the page?", "No. Two copies of the same item can drift apart when one is edited and the other is not, and search engines then read two different descriptions. Add the JSON-LD from the Microdata to JSON-LD Converter, then remove the itemscope, itemtype and itemprop attributes."],
          ["Why are some values wrong after converting?", "Microdata takes a value from the element's text unless it is a meta, link, media, object, data, meter or time element. Text with extra words, such as a price with a label or a rating with the word stars, carries over as written and needs tidying in the JSON-LD."],
          ["Why do my image URLs start with example.com?", "The Page URL field was empty. The Microdata to JSON-LD Converter resolves relative links against the Page URL and falls back to https://example.com/ when none is given, so enter the address of the page the HTML came from and convert again."],
          ["Does the converter handle nested items?", "Yes. An element with both itemprop and itemscope becomes a nested object under that property, such as an Offer inside a Product or a PostalAddress inside a LocalBusiness, and the converter keeps nesting as deep as the microdata goes. A property name that appears twice becomes an array."],
        ],
      },
    },
    gen({
      slug: "faq-schema-generator", name: "FAQ Schema Generator",
      lead: "Turn questions and answers into FAQPage JSON-LD to paste into a page. Free, no sign-up. Google has not shown FAQ rich results since May 7, 2026.",
      fields: [{ id: "qa", label: "Questions and answers", hint: "question on one line, answer on the next, blank line between pairs", type: "textarea", rows: 9, value: "How long does delivery take?\nOrders ship within two working days and arrive in three to five days.\n\nCan I return an item?\nYes. Returns are accepted within 30 days of delivery." }],
      note: "Google no longer shows FAQ rich results (removed May 7, 2026). The markup still describes the page's questions and answers to any system that reads schema.org.",
      build: function (v, c) {
        var pairs = v.qa.split(/\n\s*\n/).map(function (b) { var l = PA.lines(b); return { q: l[0] || "", a: l.slice(1).join(" ") }; }).filter(function (p) { return p.q; });
        if (!pairs.length) return null;
        pairs.forEach(function (p, i) { if (!p.a) c.push(["fail", "Question " + (i + 1) + " has no answer.", "Put the answer on the line after the question."]); });
        if (pairs.length < 2) c.push(["info", "Only one question. A FAQ normally has at least two."]);
        return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: pairs.map(function (p) { return { "@type": "Question", name: p.q, acceptedAnswer: { "@type": "Answer", text: p.a } }; }) };
      },
      guideUpdated: "December 2026 against the Google Search Central documentation changelog (FAQ rich result deprecation, May and June 2026), the Search Central blog post on HowTo and FAQ changes (August 2023), Google's structured data general guidelines, Q&A page documentation and guidance on AI features, and the schema.org FAQPage definition",
      guide: {
        about: [
          "The Passive Array FAQ Schema Generator is a free tool, with no sign-up, that turns a list of questions and answers into FAQPage structured data: a JSON-LD script that labels each question and its answer in the schema.org vocabulary. Type a question on one line, put its answer on the line below, leave a blank line, and start the next pair. The markup is rebuilt under the box as you type, with a Copy button and a download, and it runs in your browser, so nothing you type is sent anywhere.",
          "Each pair becomes a Question object whose name is the question, with an acceptedAnswer of type Answer whose text is the answer. All the questions sit in the mainEntity list of one FAQPage object. The answer is copied as plain text, and every less-than sign in the script is written as an escape code, so an answer that mentions a closing script tag cannot break out of the markup on your page.",
          "Schema.org defines FAQPage as a web page presenting one or more frequently asked questions, and that definition is unchanged. What changed is Google: FAQ rich results have not appeared in Google Search for any site since May 7, 2026. The markup this generator writes labels your questions and answers for software that reads schema.org; it will not add expandable questions under your Google listing.",
        ],
        how: [
          "Replace the sample in the Questions and answers box with your own pairs: the question on its first line, the answer on the line or lines after it, then one blank line before the next question.",
          "Keep blank lines out of the middle of an answer. A blank line always starts a new pair, so a two paragraph answer would be cut in half and its second paragraph read as a new question. Lines inside one block after the question are joined into a single answer, separated by spaces.",
          "Read the Checks list. A failing line such as Question 2 has no answer names the pair to fix, an info line points out when there is only one question, and when every question has an answer the list reports that all required properties are present.",
          "Copy the JSON-LD with the Copy button, or download it as faq-schema.html, and paste the script into the page's HTML, in the head or the body.",
          "Once the page is live, run its address through the Schema Markup Validator in this toolkit, which reads the JSON-LD your server sends and fails any question that lacks a name or answer text.",
        ],
        sections: [
          {
            h: "Does Google still show FAQ rich results?",
            p: [
              "No. Google no longer shows FAQ rich results for any website. A Search Central documentation changelog entry dated May 8, 2026, titled Deprecating the FAQ rich result feature, says the feature will no longer appear in Google Search starting May 7, 2026. A second entry, dated June 15, 2026, removed the FAQ rich result documentation because the feature is no longer shown in Google Search results.",
              "The 2026 removal was the second step. The first, announced on the Search Central blog on August 8, 2023, kept FAQ rich results only for well-known, authoritative government and health websites and stopped showing them regularly for all other sites. Older advice, including notes in some SEO tools, still says FAQ results appear for government and health sites. That describes the 2023 rule, which the 2026 removal replaced.",
              "If a client or colleague asks why their FAQ dropdowns disappeared from Google, the 2026 removal is the reason, and no change to the markup will bring them back. FAQPage, Question and Answer are defined by schema.org, not by Google, so the vocabulary itself is still valid.",
            ],
          },
          {
            h: "Is FAQ schema still worth adding, including for AI search?",
            p: [
              "FAQ schema is worth adding only as low-cost labelling for a page that genuinely is a list of questions, not as a route to more clicks or AI citations. Google's guidance on AI features says structured data is not required for generative AI search and that there is no special schema.org markup you need to add, while still calling structured data a good idea as part of an overall SEO strategy.",
              "Outside Google the evidence is thinner. OpenAI's publishers and developers FAQ covers crawler access and referral tracking but does not say how ChatGPT search reads schema markup, and as of December 2026 we found no official documentation from the main AI search providers on how they use FAQPage. Treat claims that FAQ schema raises AI citations as unproven.",
              "The practical case is still reasonable. The markup gives any software that reads schema.org an unambiguous copy of your questions and answers, it takes a few minutes, and Google's 2023 announcement said structured data that is not used does not cause problems for Search. The visible questions and answers are what readers see and what any search system can quote, so they deserve more care than the markup.",
            ],
          },
          {
            h: "How should you write FAQ questions and answers for schema?",
            p: [
              "Copy every question and answer from the visible page word for word. Google's general structured data guidelines say not to mark up content that is not visible to readers of the page, and that structured data must be a true representation of the page content. Those rules apply to every schema type, so either write the FAQ on the page first and paste it here, or write it here and publish the same text on the page.",
              "Write each answer so it stands on its own. Put the direct answer in the first sentence, then the detail, and avoid replies such as see above or click here that only make sense next to the rest of the page. When you later edit the visible FAQ, regenerate the markup so the two never drift apart.",
              "Match the type to the page. A support or product page with several questions that you answer yourself is an FAQPage. A community thread built around one question, with answers submitted by users, is a QAPage, and Google's Q&A page documentation says QAPage must not be used for FAQ pages or for pages with several questions.",
            ],
          },
        ],
        faq: [
          ["Do the questions need to be visible on the page?", "Yes. Google's general structured data guidelines say not to mark up content that readers cannot see and that the markup must truly represent the page. Every question and answer in the JSON-LD should appear on the page in the same words."],
          ["Can I use FAQ schema on a forum or product Q&A page?", "Not where users submit the answers. FAQPage is for questions the site itself answers. Google's Q&A page documentation reserves QAPage for a page focused on one question and its answers, and lists an FAQ page written by the site itself, with no way for users to submit answers, as a case where QAPage must not be used."],
          ["How do I test FAQ schema now that Google shows no FAQ result?", "Use a validator that checks schema.org markup rather than Google features. Google describes its Rich Results Test as the tool for seeing which Google rich results your structured data can generate, so it is not the right yardstick for FAQPage. The Schema Markup Validator in this toolkit reads the JSON-LD a live page sends and fails any question without a name or answer text, and validator.schema.org checks schema.org structured data without Google feature specific warnings."],
          ["Should I remove FAQ markup I already have?", "You do not have to. Google's August 2023 announcement said there was no need to proactively remove it and that structured data that is not used does not cause problems for Search. If you keep it, keep it accurate: update the markup whenever the visible questions change."],
          ["Why does the check say a question has no answer?", "The tool reads the first line of each block as the question and every following line in that block as the answer. A blank line between a question and its answer splits them into two blocks: the question is left with no answer, and the answer is read as a question of its own. Remove that blank line and the check clears."],
        ],
      },
    }),
    gen({
      slug: "howto-schema-generator", name: "HowTo Schema Generator",
      lead: "Build HowTo JSON-LD with steps, tools, supplies, total time and cost from simple lists. Free, no sign-up. Google has not shown HowTo rich results since September 13, 2023.",
      fields: [F("name", "Title", "How to oil a leather wallet"), F("mins", "Total time in minutes", "20", { type: "number", min: 0 }), F("desc", "Description", "A simple way to condition leather so it stays soft.", { half: false }), F("image", "Image URL", ""), F("cost", "Estimated cost", "", { hint: "e.g. USD 10" }),
        { id: "tools", label: "Tools", hint: "one per line", type: "textarea", rows: 2, value: "Soft cloth", half: true }, { id: "supplies", label: "Supplies", hint: "one per line", type: "textarea", rows: 2, value: "Leather conditioner", half: true },
        { id: "steps", label: "Steps", hint: "one per line; optional short name before a | sign", type: "textarea", rows: 5, value: "Clean | Wipe the wallet with a dry cloth to remove dust.\nApply | Rub a small amount of conditioner into the leather in circles.\nRest | Leave it to absorb for fifteen minutes, then buff." }],
      note: "Google retired HowTo rich results in 2023, so this markup no longer changes the look of a Google listing.",
      build: function (v, c) {
        var steps = PA.lines(v.steps).map(function (l) { var p = l.split(/\s*\|\s*/); return p.length > 1 ? { name: p[0], text: p.slice(1).join(" | ") } : { text: l }; });
        req(c, [[v.name, "Title"], [steps.length ? "x" : "", "At least one step"]]); urls(c, [[v.image, "Image URL"]]);
        if (steps.length === 1) c.push(["warn", "A how-to normally has at least two steps."]);
        var cost = v.cost.trim().match(/^([A-Za-z]{3})\s*([\d.,]+)$/);
        return { "@context": "https://schema.org", "@type": "HowTo", name: v.name, description: v.desc, image: v.image, totalTime: dur(v.mins), estimatedCost: cost ? { "@type": "MonetaryAmount", currency: cost[1].toUpperCase(), value: cost[2] } : undefined, tool: PA.lines(v.tools).map(function (t) { return { "@type": "HowToTool", name: t }; }), supply: PA.lines(v.supplies).map(function (t) { return { "@type": "HowToSupply", name: t }; }), step: steps.map(function (s, i) { return { "@type": "HowToStep", position: i + 1, name: s.name, text: s.text }; }) };
      },
      guideUpdated: "December 2026 against the Google Search Central blog post on HowTo and FAQ changes (August 8, 2023, updated September 14, 2023), the documentation changelog (September 14, 2023), Google's guidance on AI features and the schema.org HowTo definition",
      guide: {
        about: [
          "The Passive Array HowTo Schema Generator is a free tool, with no sign-up, that writes HowTo structured data: a JSON-LD script that describes a set of instructions as numbered steps, with the tools, supplies, total time and estimated cost. Schema.org defines HowTo as instructions that explain how to achieve a result by performing a sequence of steps. Type the lists into the form and the markup is rebuilt as you type, with a Copy button and a download as howto-schema.html; nothing you type leaves your browser.",
          "Each line in Steps becomes a HowToStep with a position, starting at 1. Text before a | sign becomes the step's short name and the rest becomes its text. Each line in Tools becomes a HowToTool, an item that is used but not used up, and each line in Supplies becomes a HowToSupply, an item that is consumed. Total time in minutes is written as an ISO 8601 duration, so 20 becomes PT20M and 90 becomes PT1H30M.",
          "Google no longer shows HowTo rich results. Google's Search Central blog announced on August 8, 2023 that HowTo rich results would be shown only to desktop users, and an update to that post says that as of September 13, 2023 Google Search no longer shows them on desktop either. Google's documentation changelog entry of September 14, 2023 removed the HowTo structured data documentation. HowTo is still valid schema.org vocabulary, so the markup labels your steps for any software that reads schema.org, but it will not add steps to a Google listing.",
        ],
        how: [
          "Enter the Title of the instructions, such as How to oil a leather wallet, and a one-sentence Description.",
          "Enter Total time in minutes and, if you want, an Estimated cost written as a three-letter currency code and a number, such as USD 10. A cost in any other form, such as $10, is left out of the markup.",
          "List the Tools and the Supplies, one per line.",
          "Write the Steps one per line, in order. Put an optional short name before a | sign, such as Clean | Wipe the wallet with a dry cloth.",
          "Read the Checks list: a Title and at least one step are required, and a single step gets a warning. Then copy the JSON-LD or download it, and paste the script into the page that shows the same steps.",
        ],
        sections: [
          {
            h: "What does the HowTo Schema Generator produce with its default example?",
            p: [
              "With its default inputs, the HowTo Schema Generator writes a HowTo named How to oil a leather wallet, and the Checks list reports that all required properties are present. The defaults are sample values, so replace them before you publish. The Image URL and Estimated cost fields are empty in the example, so the script has no image and no estimatedCost. The script contains:",
            ],
            list: [
              "name: How to oil a leather wallet, and description: A simple way to condition leather so it stays soft.",
              "totalTime: PT20M, from 20 minutes.",
              "tool: one HowToTool, Soft cloth, and supply: one HowToSupply, Leather conditioner.",
              "Step 1, Clean: Wipe the wallet with a dry cloth to remove dust.",
              "Step 2, Apply: Rub a small amount of conditioner into the leather in circles.",
              "Step 3, Rest: Leave it to absorb for fifteen minutes, then buff.",
            ],
          },
          {
            h: "Is HowTo schema still worth adding after Google dropped HowTo rich results?",
            p: [
              "HowTo schema is worth adding only as low-cost labelling for a page that genuinely is a set of steps, not as a way to change how the page looks in Google. Google's post of August 8, 2023 says structured data that is not used does not cause problems for Search but has no visible effect there, and that there is no need to proactively remove it.",
              "For AI search, Google's guidance on AI features says structured data is not required for generative AI search and that there is no special schema.org markup to add. As of December 2026 we found no official documentation from other AI search providers on how they use HowTo markup, so treat claims that it raises AI citations as unproven. The steps written on the page, in an ordered list with one action per step, are what readers and search systems can actually quote.",
              "Use the right type for food and drink. Recipe is the more specific schema.org type of HowTo, and Google still documents Recipe structured data for recipe results, so a recipe page should use the Recipe Schema Generator in this toolkit instead.",
            ],
          },
          {
            h: "What are the limits of the HowTo Schema Generator?",
            p: ["The HowTo Schema Generator writes one flat list of steps and cannot see the page the markup goes on. Limits:"],
            list: [
              "No sections. Long instructions grouped into parts need HowToSection objects, added by hand.",
              "No image or video per step. The single Image URL applies to the whole HowTo.",
              "Total time only. Schema.org also defines prepTime, performTime and yield for HowTo, which the generator does not write.",
              "An Estimated cost that is not in the form USD 10 is dropped without a warning.",
              "No check against the page. The steps in the markup should match the steps readers see, word for word.",
            ],
          },
        ],
        faq: [
          ["Does HowTo schema still show in Google?", "No. Google announced on August 8, 2023 that HowTo rich results would no longer be shown on mobile, and stopped showing them on desktop on September 13, 2023, according to the update on that Search Central blog post. Google removed the HowTo documentation on September 14, 2023, and no change to the markup will bring the step previews back."],
          ["Should I remove HowTo markup I already have?", "You do not have to. Google's post of August 8, 2023 says there is no need to proactively remove it and that structured data that is not used does not cause problems for Search. If you keep it, update it whenever the visible steps change."],
          ["Should a recipe use HowTo schema?", "No. Use Recipe markup for food and drink. Recipe is the more specific schema.org type of HowTo, and Google documents Recipe structured data separately for recipe results."],
          ["Does HowTo schema help with AI Overviews or ChatGPT?", "There is no evidence that it does. Google's guidance on AI features says no special schema.org markup is needed for generative AI search, and as of December 2026 we found no official statement from OpenAI or other AI search providers that they use HowTo markup. Clear, numbered steps on the page matter more."],
          ["How do I test HowTo markup now that Google has no HowTo result?", "Use a validator that checks schema.org vocabulary rather than Google features. The Schema Markup Validator in this toolkit reads the JSON-LD a live page sends, and validator.schema.org checks schema.org structured data without Google feature warnings. Google describes its Rich Results Test as a tool for the rich results Google can show, and HowTo is no longer one of them."],
        ],
      },
    }),
    gen({
      slug: "local-business-schema-generator", name: "LocalBusiness Schema Generator",
      lead: "Generate LocalBusiness JSON-LD with address, phone, opening hours, map coordinates and areas served, checked against Google's required name and address. Free, no sign-up.",
      fields: [{ id: "type", label: "Business type", type: "select", half: true, value: "LocalBusiness", options: LB_TYPES }, F("name", "Business name", "Northfield Leather"), F("url", "Website", "https://example.com/"), F("phone", "Phone", "+44 113 496 0000"), F("image", "Image URL", "https://example.com/shop.jpg"), F("price", "Price range", "$$")].concat(ADDR, [F("lat", "Latitude", "53.7997"), F("lng", "Longitude", "-1.5492"),
        { id: "hours", label: "Opening hours", hint: "one per line: days then times, e.g. Mo-Fr 09:00-17:30", type: "textarea", rows: 3, value: "Mo-Fr 09:00-17:30\nSa 10:00-16:00", half: true }, { id: "area", label: "Areas served", hint: "optional, one per line", type: "textarea", rows: 3, value: "", half: true }]),
      build: function (v, c) {
        req(c, [[v.name, "Business name"], [v.street, "Street address"], [v.city, "City"]]); rec(c, [[v.phone, "Phone"], [v.url, "Website"], [v.postal, "Postal code"], [v.country, "Country code"], [v.image, "Image URL"]]); urls(c, [[v.url, "Website"], [v.image, "Image URL"]]);
        var hours = hoursSpec(v.hours, c), lat = numOr(v.lat), lng = numOr(v.lng);
        if ((v.lat.trim() || v.lng.trim()) && (lat === undefined || lng === undefined || Math.abs(lat) > 90 || Math.abs(lng) > 180)) c.push(["fail", "Latitude must be between -90 and 90 and longitude between -180 and 180."]);
        return { "@context": "https://schema.org", "@type": v.type, name: v.name, url: v.url, telephone: v.phone, image: v.image, priceRange: v.price, address: address(v), geo: lat !== undefined && lng !== undefined ? { "@type": "GeoCoordinates", latitude: lat, longitude: lng } : undefined, openingHoursSpecification: hours, areaServed: PA.lines(v.area) };
      },
      guideUpdated: "December 2026 against Google Search Central's LocalBusiness structured data documentation (last updated 2026-09-08) and Google Business Profile Help on local ranking",
      guide: {
        about: [
          "The Passive Array LocalBusiness Schema Generator is a free tool, with no sign-up, that writes LocalBusiness structured data: a JSON-LD script that gives search engines a business's name, type, street address, phone number, website, image, price range, opening hours, map coordinates and areas served. Fill in the form and the markup is rebuilt as you type, with a Copy button and a download as local-business-schema.html. Everything runs in your browser, so nothing you type is sent to a server.",
          "Google's LocalBusiness documentation requires two properties, name and address, and recommends geo, openingHoursSpecification, priceRange, telephone and url, among others. Google says the markup can feed the knowledge panel shown when people search for a business on Google Search or Maps. The generator fails the markup when the Business name, Street address or City is empty, lists Phone, Website, Postal code, Country code and Image URL as recommended when they are empty, and fails coordinates outside the valid range of -90 to 90 for latitude and -180 to 180 for longitude.",
          "Google asks for the most specific LocalBusiness subtype possible, such as Restaurant or DaySpa, so the Business type list offers 45 types, from LocalBusiness itself to Dentist, Plumber, HairSalon and Hotel. Keep every detail the same as the business's visible contact page and its Google Business Profile, so the markup, the page and the profile describe one business.",
        ],
        how: [
          "Choose the Business type: the most specific one that fits, such as Dentist in place of MedicalBusiness or LocalBusiness.",
          "Enter the Business name as customers see it, then the Website, the Phone with the country code and area code (Google asks for both), the Image URL and the Price range, such as $$.",
          "Enter the address: Street address, City, State or region, Postal code and a two-letter Country code such as GB or US. Add Latitude and Longitude with at least 5 decimal places, the precision Google's documentation asks for.",
          "Type the Opening hours, one line per group of days: two-letter days, then 24-hour times, such as Mo-Fr 09:00-17:30. Write Su closed for a day the business is closed, and list towns or regions in Areas served if you serve customers at their location.",
          "Read the Checks list, copy or download the JSON-LD, paste it into the page that describes the business, and test the live page with the Schema Markup Validator in this toolkit.",
        ],
        sections: [
          {
            h: "What does the LocalBusiness Schema Generator produce with its default example?",
            p: [
              "With its default inputs, the LocalBusiness Schema Generator writes a LocalBusiness for a made-up shop called Northfield Leather in Leeds, and the Checks list reports that all required properties are present. Areas served is empty, so the script has no areaServed. Replace every sample value before you publish. The script contains:",
            ],
            list: [
              "name: Northfield Leather, url: https://example.com/, and telephone: +44 113 496 0000.",
              "image: https://example.com/shop.jpg, and priceRange: $$.",
              "address: a PostalAddress of 12 Mill Lane, Leeds, West Yorkshire, LS1 4AB, GB.",
              "geo: GeoCoordinates with latitude 53.7997 and longitude -1.5492. These sample values have 4 decimal places, one fewer than Google asks for, so give your own coordinates to 5 or more.",
              "openingHoursSpecification: Monday to Friday, opens 09:00 and closes 17:30; Saturday, opens 10:00 and closes 16:00.",
            ],
          },
          {
            h: "How do you write opening hours in LocalBusiness schema?",
            p: [
              "Google's LocalBusiness documentation describes opening hours as openingHoursSpecification objects, each with dayOfWeek, opens and closes. For a day closed all day, Google says to set both opens and closes to 00:00, and for a business open 24 hours, to set opens to 00:00 and closes to 23:59. Hours that run past midnight go in a single object, and seasonal hours use validFrom and validThrough.",
              "The LocalBusiness Schema Generator turns each line of the Opening hours box into one object. It reads two-letter days (Mo Tu We Th Fr Sa Su) as a range such as Mo-Fr, a list such as Mo,We or a single day, then two times in 24-hour form separated by a hyphen or the word to. A line such as Su closed becomes opens 00:00 and closes 00:00, and Mo-Su 00:00-23:59 marks a business open around the clock.",
              "Times with am or pm cannot be read and fail the check, and a line such as Mo-Fr 9-5 is read as 09:00 to 05:00, so always write 24-hour times.",
            ],
          },
          {
            h: "What are the limits of the LocalBusiness Schema Generator?",
            p: ["The LocalBusiness Schema Generator writes one location of one business, and it cannot see the page or the Business Profile. Limits:"],
            list: [
              "One location per block. Google asks for each location to be defined as its own LocalBusiness, so run the generator once per location page.",
              "No check of coordinate precision or price range length. Google wants at least 5 decimal places for latitude and longitude and a priceRange shorter than 100 characters; the generator checks only that the coordinates are in range.",
              "No seasonal hours, departments, menu, servesCuisine, reviews or ratings. Add those properties to the code by hand. Google recommends review and aggregateRating only for sites that capture reviews about other local businesses.",
              "One type only. Google accepts several types as an array, so edit @type in the code to add a second one.",
              "Areas served are written as plain names, not as Place or GeoShape objects.",
            ],
          },
        ],
        faq: [
          ["Which page should carry LocalBusiness schema?", "The page that describes the business: the home page or contact page for a single location, or each location's own page when there are several. Google's LocalBusiness documentation says the markup can go on any page but makes more sense on a page with information about the business, and asks for each location to be its own LocalBusiness."],
          ["Does LocalBusiness schema improve local rankings?", "Not directly. Google Business Profile Help says local results are based mainly on relevance, distance and prominence, and it does not mention structured data. LocalBusiness markup states the business's name, address, hours and location in a form Google can read, which supports the knowledge panel described in Google's LocalBusiness documentation."],
          ["What if I serve customers at their location?", "List the towns or regions in Areas served, and the LocalBusiness Schema Generator writes them as areaServed. Google's LocalBusiness documentation still lists address as required, and the generator requires a Street address and City, so the markup needs a real address even for a business that travels to its customers. Organization markup, which has no required properties, is the alternative for a business with no address it can publish."],
          ["How precise should latitude and longitude be?", "At least 5 decimal places. Google's LocalBusiness documentation says the precision of geo.latitude and geo.longitude must be at least 5 decimal places, which is about 1.1 metres at the equator. The generator's sample coordinates have 4, so replace them with your own, copied from a map at full precision."],
          ["How do I mark a day as closed in LocalBusiness schema?", "Write the day followed by closed, such as Su closed. The LocalBusiness Schema Generator writes that day with opens and closes both set to 00:00, which is how Google's LocalBusiness documentation says to show a business that is closed all day."],
        ],
      },
    }),
    gen({
      slug: "product-schema-generator", name: "Product Schema Generator",
      lead: "Create Product JSON-LD with price, currency, availability, condition, brand, SKU, GTIN and review ratings, checked against Google's product snippet rules. Free, no sign-up.",
      fields: [F("name", "Product name", "Leather bifold wallet"), F("brand", "Brand", "Northfield"), F("desc", "Description", "Full grain leather wallet with six card slots.", { half: false }), F("image", "Image URL", "https://example.com/wallet.jpg"), F("url", "Product page URL", "https://example.com/wallet/"), F("sku", "SKU", "NF-W-01"), F("gtin", "GTIN", "", { hint: "barcode number, optional" }), F("price", "Price", "49.00"), F("cur", "Currency", "USD", { hint: "three-letter code" }),
        { id: "avail", label: "Availability", type: "select", half: true, value: "InStock", options: ["InStock", "OutOfStock", "PreOrder", "BackOrder", "Discontinued", "LimitedAvailability"] }, { id: "cond", label: "Condition", type: "select", half: true, value: "NewCondition", options: ["NewCondition", "UsedCondition", "RefurbishedCondition"] }, F("rating", "Average rating", "4.7", { hint: "optional" }), F("count", "Number of reviews", "38", { hint: "optional" })],
      build: function (v, c) {
        req(c, [[v.name, "Product name"]]);
        var price = numOr(v.price), rating = numOr(v.rating), count = numOr(v.count);
        if (price === undefined && rating === undefined) c.push(["fail", "Add a price, or a rating with a review count. Google needs offers, review or aggregateRating."]);
        if (v.price.trim() && price === undefined) c.push(["fail", "Price must be a number without a currency symbol."]);
        if (price !== undefined && !/^[A-Za-z]{3}$/.test(v.cur.trim())) c.push(["fail", "Currency must be a three-letter code such as USD, EUR or GBP."]);
        if (rating !== undefined && !(count > 0)) c.push(["fail", "A rating needs the number of reviews it is based on."]);
        if (rating !== undefined && (rating < 1 || rating > 5)) c.push(["warn", "Ratings are expected on a 1 to 5 scale."]);
        rec(c, [[v.image, "Image URL"], [v.desc, "Description"], [v.brand, "Brand"], [v.sku, "SKU"]]); urls(c, [[v.image, "Image URL"], [v.url, "Product page URL"]]);
        return { "@context": "https://schema.org", "@type": "Product", name: v.name, description: v.desc, image: v.image, sku: v.sku, gtin: v.gtin, brand: v.brand.trim() ? { "@type": "Brand", name: v.brand } : undefined,
          offers: price !== undefined ? { "@type": "Offer", url: v.url, price: price.toFixed(2), priceCurrency: v.cur.trim().toUpperCase(), availability: "https://schema.org/" + v.avail, itemCondition: "https://schema.org/" + v.cond } : undefined,
          aggregateRating: rating !== undefined && count > 0 ? { "@type": "AggregateRating", ratingValue: rating, reviewCount: Math.round(count) } : undefined };
      },
      guideUpdated: "December 2026 against Google Search Central's product snippet, merchant listing and review snippet structured data documentation (each last updated 2026-09-08) and its general structured data guidelines (last updated 2026-07-10)",
      guide: {
        about: [
          "The Passive Array Product Schema Generator is a free tool, with no sign-up, that writes Product structured data: a JSON-LD script that gives search engines a product's name, description, image, brand, SKU and GTIN, an Offer with price, currency, availability and condition, and an optional aggregate rating. Fill in the form and the markup is rebuilt as you type, with a Copy button and a download as product-schema.html. Everything runs in your browser, so nothing you type is sent to a server.",
          "Google's product snippet documentation requires name plus at least one of review, aggregateRating or offers, and a product snippet can show ratings, review information, price and availability in the search result. The generator fails the markup when the Product name is empty, when there is neither a price nor a rating, when the price is not a number, when the currency is not a three-letter code, and when a rating has no review count. It warns when a rating is outside 1 to 5 and lists Image URL, Description, Brand and SKU as recommended when they are empty.",
          "Google has two sets of Product rules. Product snippets suit any page about a product, such as an editorial review. Merchant listings are for pages where shoppers can buy the product, and they require name, image and an Offer with a price above zero and a priceCurrency, with recommended properties such as availability, itemCondition, brand, description, GTIN, SKU, shipping and returns. The generator's default example meets the merchant listing requirements as well as the product snippet ones.",
        ],
        how: [
          "Enter the Product name, Brand and Description exactly as they appear on the product page, then the Image URL. Google prefers pictures that clearly show the product and recommends high-resolution images of at least 50,000 pixels (width multiplied by height).",
          "Enter the Product page URL, the SKU (your own stock code, with no spaces) and the GTIN, the barcode number, if the product has one.",
          "Enter the Price as a number without a currency symbol, such as 49.00, a three-letter Currency such as USD, EUR or GBP, and choose the Availability and Condition.",
          "If the page shows genuine customer reviews, enter the Average rating on a 1 to 5 scale and the Number of reviews; otherwise leave both empty.",
          "Read the Checks list, copy or download the JSON-LD, paste it into the product page, and test the live page with the Schema Markup Validator in this toolkit.",
        ],
        sections: [
          {
            h: "What does the Product Schema Generator produce with its default example?",
            p: [
              "With its default inputs, the Product Schema Generator writes a Product for a made-up Leather bifold wallet, and the Checks list reports that all required properties are present, with no warnings. The GTIN field is empty, so the script has no gtin. Replace every sample value before you publish. The script contains:",
            ],
            list: [
              "name: Leather bifold wallet, with the description Full grain leather wallet with six card slots.",
              "image: https://example.com/wallet.jpg, sku: NF-W-01, and brand: a Brand named Northfield.",
              "offers: an Offer with url https://example.com/wallet/, price 49.00, priceCurrency USD, availability https://schema.org/InStock and itemCondition https://schema.org/NewCondition.",
              "aggregateRating: an AggregateRating with ratingValue 4.7 and reviewCount 38.",
            ],
          },
          {
            h: "When can a product page use review ratings in Product schema?",
            p: [
              "Only when the page shows the genuine reviews that the rating summarizes. Google's review snippet guidelines say the marked-up review content must be readily available to users on the page, so an AggregateRating must be visible there, and they forbid aggregating ratings from other websites and fake or undisclosed incentivized reviews. Google's general structured data guidelines add that marking up content hidden from users can lead to a manual action, which removes the page's eligibility for rich results.",
              "Google reads ratingValue on a 5-point scale from 1 to 5 unless bestRating and worstRating say otherwise, and an AggregateRating needs ratingCount or reviewCount. The Product Schema Generator writes reviewCount, rounded to a whole number, and warns about ratings outside 1 to 5, since it has no fields for another scale. It always writes the price with two decimal places and removes commas, so 1,299 becomes 1299.00, and it turns the currency code into capitals.",
            ],
          },
          {
            h: "What are the limits of the Product Schema Generator?",
            p: ["The Product Schema Generator writes one product with one offer, and it cannot see the product page. Limits:"],
            list: [
              "One image URL. Google recommends several images in 16x9, 4x3 and 1x1 ratios, so turn image into a list of URLs by hand.",
              "No shipping, returns or price end date. Add shippingDetails, hasMerchantReturnPolicy or priceValidUntil by hand, or give shipping and return policies once in Organization markup, which Google recommends.",
              "No individual reviews, pros and cons, or variants. Product variants need ProductGroup markup, which the generator does not write.",
              "A price of 0 passes the checks, but merchant listings require a price greater than zero.",
              "The GTIN is written as the generic gtin property. Google recommends the most specific property that applies, such as gtin13 for a 13-digit barcode, so rename it in the code if you prefer.",
              "No check against the page. The name, price, stock status and rating must match what shoppers see.",
            ],
          },
        ],
        faq: [
          ["Can I add review stars without reviews on the page?", "No. Google's review snippet guidelines require the reviews and ratings you mark up to be readily available to users on the page, so the rating and review count in the markup must match genuine reviews shown there. Ratings gathered from other websites are not allowed either."],
          ["What is the difference between product snippets and merchant listings?", "Product snippets suit any page about a product, including editorial reviews, and need name plus a review, a rating or an offer. Merchant listings are for pages where the product can be bought, and they need name, image and an Offer with a price above zero; Google can then show details such as price, availability, shipping and returns."],
          ["Do I need a GTIN in Product schema?", "No. Google's merchant listing documentation lists GTIN as recommended, not required, and asks you to include all identifiers that apply, in numerical form. Use the barcode number if the product has one; if it does not, leave the GTIN field empty and the Product Schema Generator leaves the property out."],
          ["Should the price in Product schema include the currency symbol?", "No. Put the number in price and the three-letter ISO 4217 code in priceCurrency, such as 49.00 and USD. The Product Schema Generator fails a price that is not a number and a currency that is not three letters."],
          ["Which availability value should I use?", "Use the single value that matches what the product page says now. The Product Schema Generator offers InStock, OutOfStock, PreOrder, BackOrder, Discontinued and LimitedAvailability. Google's merchant listing documentation also lists InStoreOnly, OnlineOnly, PreSale and SoldOut, and asks for no more than one value, so edit the code to use one of those."],
        ],
      },
    }),
    gen({
      slug: "article-schema-generator", name: "Article Schema Generator",
      lead: "Generate Article, BlogPosting or NewsArticle JSON-LD with headline, image, author, publisher and ISO 8601 dates, checked against Google's recommended properties.",
      fields: [{ id: "type", label: "Type", type: "select", half: true, value: "BlogPosting", options: ["Article", "BlogPosting", "NewsArticle"] }, F("url", "Article URL", "https://example.com/blog/leather-care/"), F("headline", "Headline", "How to care for a leather wallet", { half: false }), F("desc", "Description", "", { half: false }), F("image", "Image URL", "https://example.com/img/leather-care.jpg"), F("author", "Author name", "Sam Carter"), F("aurl", "Author page URL", "https://example.com/about/sam/"), { id: "atype", label: "Author is", type: "select", half: true, value: "Person", options: ["Person", "Organization"] }, F("pub", "Publisher name", "Northfield Leather"), F("logo", "Publisher logo URL", ""), F("published", "Date published", "2026-03-01", { hint: "YYYY-MM-DD" }), F("modified", "Date modified", "2026-04-12", { hint: "YYYY-MM-DD" })],
      build: function (v, c) {
        req(c, [[v.headline, "Headline"]]); rec(c, [[v.image, "Image URL"], [v.author, "Author name"], [v.published, "Date published"], [v.modified, "Date modified"], [v.aurl, "Author page URL"]]);
        dates(c, [[v.published, "Date published"], [v.modified, "Date modified"]]); urls(c, [[v.url, "Article URL"], [v.image, "Image URL"], [v.aurl, "Author page URL"], [v.logo, "Publisher logo URL"]]);
        if (isDate(v.published) && isDate(v.modified) && v.modified.trim() < v.published.trim()) c.push(["warn", "The modified date is earlier than the published date."]);
        return { "@context": "https://schema.org", "@type": v.type, headline: v.headline, description: v.desc, image: v.image, datePublished: v.published, dateModified: v.modified, author: v.author.trim() ? { "@type": v.atype, name: v.author, url: v.aurl } : undefined, publisher: v.pub.trim() ? { "@type": "Organization", name: v.pub, logo: v.logo.trim() ? { "@type": "ImageObject", url: v.logo } : undefined } : undefined, mainEntityOfPage: v.url.trim() ? { "@type": "WebPage", "@id": v.url.trim() } : undefined };
      },
      guideUpdated: "December 2026 against Google Search Central's Article structured data documentation (last updated 2026-09-08) and its guidance on AI features",
      guide: {
        about: [
          "The Passive Array Article Schema Generator is a free tool, with no sign-up, that writes Article structured data: a JSON-LD script that tells search engines the headline, image, author, publisher and dates of a piece of writing. Pick the type (Article, BlogPosting or NewsArticle) and fill in the form. The markup is rebuilt under the form as you type, with a Copy button and a download as article-schema.html, and everything runs in your browser, so nothing you type is sent to a server.",
          "Google's Article documentation lists no required properties for Article, BlogPosting or NewsArticle, only recommended ones: author (with author.name and author.url), datePublished, dateModified, headline and image. Google says the markup can help it show better title text, images and date information for the article in Google Search and on other Google properties such as Google News. The generator therefore requires only the Headline, so the markup always names the article, and lists the Image URL, Author name, Author page URL, Date published and Date modified as recommended whenever they are empty.",
          "Article markup states facts about a page; it does not guarantee any particular display. Google's Article documentation also says there is no markup requirement to be eligible for Google News features such as Top stories, so treat the markup as a clear, machine-readable label for the article rather than a ticket into a search feature.",
        ],
        how: [
          "Choose the Type: BlogPosting for a post on a blog, NewsArticle for news reporting, or Article for any other piece of writing, such as a guide. Google's Article documentation supports all three types with the same recommended properties.",
          "Enter the Headline exactly as it appears on the page, then the Image URL of a picture that represents the article. Google recommends high-resolution images of at least 50,000 pixels (width multiplied by height) and asks for relevant images rather than logos.",
          "Enter the Author name, with the name only: no job title, honorific or words such as posted by. Set Author is to Person or Organization, and add the Author page URL, a page that identifies that author, such as a profile or about page.",
          "Enter the Publisher name and, if you want, the Publisher logo URL. Then enter Date published and Date modified in ISO 8601 form: a date such as 2026-03-01 works, and the generator also accepts a time and time zone, such as 2026-03-01T08:00:00+00:00, which Google recommends.",
          "Read the Checks list, copy the JSON-LD or download it, and paste the script into the article's HTML, in the head or the body. Once the page is live, test its address with the Schema Markup Validator in this toolkit.",
        ],
        sections: [
          {
            h: "What does the Article Schema Generator produce with its default example?",
            p: [
              "With its default inputs, the Article Schema Generator writes a BlogPosting for a post headlined How to care for a leather wallet, and the Checks list reports that all required properties are present. The defaults are sample values for a made-up leather shop, so replace every one of them before you publish.",
              "Empty fields are dropped from the script instead of being written as blank values. In the default example the Description and Publisher logo URL are empty, so the script has no description and the publisher has no logo. After the @context and @type lines, the script holds six properties:",
            ],
            list: [
              "headline: How to care for a leather wallet.",
              "image: https://example.com/img/leather-care.jpg.",
              "datePublished: 2026-03-01.",
              "dateModified: 2026-04-12.",
              "author: a Person named Sam Carter, with the url https://example.com/about/sam/.",
              "publisher: an Organization named Northfield Leather.",
            ],
          },
          {
            h: "How should you mark up the author and dates of an article for Google?",
            p: [
              "Google's Article documentation asks for every author shown on the page to be included in the markup, each in their own author entry, with only the person's name in author.name. Publisher names, job titles, honorifics and introductory words such as posted by do not belong there. Use the Person type for people and the Organization type for organizations, and give a URL that uniquely identifies the author, such as a profile page; Google names sameAs as an alternative to author.url.",
              "Google defines datePublished as the date and time the article was first published and dateModified as the date and time it was most recently modified, both in ISO 8601 format, and recommends adding time zone information. The Article Schema Generator fails a date it cannot read as ISO 8601 and warns when the modified date is earlier than the published date. Change dateModified only when the article itself has changed, and keep any date shown on the page consistent with the markup.",
            ],
          },
          {
            h: "What are the limits of the Article Schema Generator?",
            p: ["The Article Schema Generator writes one article with one author and one image, and it cannot see the page the markup goes on. Other limits:"],
            list: [
              "One author only. For an article with several authors, copy the author object in the generated code and add one entry per author, as Google asks.",
              "One image URL. To give Google the 16x9, 4x3 and 1x1 versions it recommends, turn image into a list of URLs by hand.",
              "The Article URL field is checked for format but is not written into the code. Google's Article documentation does not list mainEntityOfPage, so leaving it out does not affect the properties Google recommends.",
              "No paywall markup. A paywalled article needs the properties from Google's subscription and paywalled content documentation, added by hand.",
              "No check against the page. The generator cannot tell whether the headline, author and dates match what readers see, and Google's general structured data guidelines require the markup to represent the visible page.",
            ],
          },
        ],
        faq: [
          ["Should I use Article, BlogPosting or NewsArticle?", "Use BlogPosting for blog posts, NewsArticle for news reporting and Article for other writing such as guides. Google's Article documentation supports all three types and lists the same recommended properties for each, so the choice describes the content more precisely rather than unlocking a different feature."],
          ["Are any Article schema properties required by Google?", "No. Google's Article documentation says there are no required properties and asks you to add the recommended ones that apply: author, author.name, author.url, datePublished, dateModified, headline and image. The Article Schema Generator requires only the Headline, so that the markup always names the article."],
          ["Does the author need a URL in Article schema?", "Google recommends one. author.url should link to a page that uniquely identifies the author, such as a profile or about page, which separates them from other people with the same name, and Google accepts sameAs as an alternative. The Article Schema Generator lists the Author page URL as recommended when it is empty."],
          ["Should dateModified change with every edit?", "No. Change dateModified when the content of the article changes in a meaningful way, such as new facts or a rewritten section. Updating the date after a typo fix, or with no change at all, misstates the age of the article to readers and search engines."],
          ["Does Article schema help with AI Overviews or AI Mode?", "Not directly. Google's guidance on AI features says structured data is not required for generative AI search and that there is no special schema.org markup to add. Article markup still states the headline, author and dates without ambiguity, which is worth doing for ordinary Google Search results."],
        ],
      },
    }),
    gen({
      slug: "breadcrumb-schema-generator", name: "Breadcrumb Schema Generator",
      lead: "Build BreadcrumbList JSON-LD from a page URL, with a name for each level of the path. Free, no sign-up. Google shows breadcrumbs in desktop results only since January 2025.",
      fields: [F("url", "Page URL", "https://example.com/shop/wallets/bifold-wallet/", { half: false }), F("home", "Name for the home page", "Home"), { id: "names", label: "Names for each level", hint: "optional, one per line in order; leave empty to build them from the URL", type: "textarea", rows: 3, value: "" }],
      build: function (v, c) {
        var u = PA.url(v.url);
        if (!u) { if (v.url.trim()) c.push(["fail", "That does not look like a URL."]); return null; }
        var segs = u.pathname.split("/").filter(Boolean), names = PA.lines(v.names), path = u.origin + "/", list = [{ name: v.home.trim() || "Home", item: path }];
        segs.forEach(function (s, i) { path += s + (i < segs.length - 1 || /\/$/.test(u.pathname) ? "/" : ""); var nm = s; try { nm = decodeURIComponent(s); } catch (e) {} list.push({ name: names[i] || PA.titleCase(nm.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[-_+]+/g, " ")), item: path }); });
        if (names.length && names.length !== segs.length) c.push(["warn", "You gave " + names.length + " name(s) for " + segs.length + " level(s). Missing names were built from the URL."]);
        if (!segs.length) c.push(["info", "This is the home page, which needs no breadcrumb."]);
        c.push(["info", "Each level's URL must be a real page. Remove levels that do not exist on your site."]);
        return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: list.map(function (x, i) { return { "@type": "ListItem", position: i + 1, name: x.name, item: x.item }; }) };
      },
      guideUpdated: "December 2026 against Google Search Central's breadcrumb structured data documentation (last updated 2026-09-08) and its blog post on breadcrumbs in mobile results (January 23, 2025)",
      guide: {
        about: [
          "The Passive Array Breadcrumb Schema Generator is a free tool, with no sign-up, that turns a page URL into BreadcrumbList structured data: a JSON-LD script that lists the trail from the home page to the current page, one ListItem per level. Paste the URL, name the home page, and optionally type a name for each level. The markup is rebuilt as you type, with a Copy button and a download as breadcrumb-schema.html, and everything runs in your browser.",
          "The generator splits the URL path at each slash. Each folder becomes a ListItem with a position (1 for the home page, then 2, 3 and so on), a name, and an item URL that runs from the site's origin to that folder. When Names for each level is empty, each name is built from the slug: hyphens, underscores and plus signs become spaces, a file extension such as .html is dropped, and the words are put in title case, so bifold-wallet becomes Bifold Wallet. The query string and any fragment are ignored.",
          "Google Search uses breadcrumb markup to categorize the information from a page in search results and to show the page's trail in the result. Since January 2025 that trail appears only on desktop. Google's Search Central blog post of January 23, 2025 says mobile results now show the domain only, because breadcrumbs were cut off on smaller screens, and that site owners need to do nothing, since breadcrumb markup is still supported for desktop results.",
        ],
        how: [
          "Paste the full Page URL of the page that will carry the markup. An address typed without https:// is read as https.",
          "Type the Name for the home page as it appears in the visible breadcrumb, such as Home or the site name.",
          "In Names for each level, type the visible label of each level below the home page, one per line, in order from the top. Leave the box empty to build the names from the URL. If you give fewer or more names than there are levels, a warning says so and any missing names are built from the URL.",
          "Read the Checks list. An info line reminds you that every level's URL must be a real page: if a folder such as /shop/ has no page of its own, remove that ListItem from the code and renumber the positions.",
          "Copy the JSON-LD or download it, paste the script into the page's HTML, and test the live page with the Schema Markup Validator in this toolkit.",
        ],
        sections: [
          {
            h: "What does the Breadcrumb Schema Generator build from its default URL?",
            p: [
              "For the default Page URL, https://example.com/shop/wallets/bifold-wallet/, the Breadcrumb Schema Generator builds a BreadcrumbList with four ListItems, and the Checks list reports that all required properties are present. The URL belongs to a made-up shop, so replace it with your own.",
              "The last ListItem is the page itself. The generator writes its item URL too. Google's breadcrumb documentation says item is not required for the last item and that Google uses the URL of the containing page when it is left out, so both forms are accepted. The four levels:",
            ],
            list: [
              "Position 1: Home, https://example.com/.",
              "Position 2: Shop, https://example.com/shop/.",
              "Position 3: Wallets, https://example.com/shop/wallets/.",
              "Position 4: Bifold Wallet, https://example.com/shop/wallets/bifold-wallet/.",
            ],
          },
          {
            h: "What does Google require in breadcrumb markup?",
            p: [
              "Google's breadcrumb documentation requires a BreadcrumbList whose itemListElement contains at least two ListItems, and every ListItem needs a position, a name and an item URL, except that the last item may leave out item. Position 1 is the start of the trail. The same documentation says a ListItem for the top level path (the site's domain) or for the page itself is not required.",
              "Google recommends breadcrumbs that represent a typical user path to a page, instead of mirroring the URL structure. The Breadcrumb Schema Generator starts from the URL because that is quick, so edit the names, or the levels in the code, when the visible breadcrumb on your page follows the site's categories rather than its folders. A page that sits in two categories can carry two BreadcrumbList blocks, and Google's documentation shows an example with two trails for one page.",
              "A home page URL produces a single ListItem, which is below the two Google needs, so the generator notes that the home page needs no breadcrumb. Google's documentation states that the breadcrumb feature is available on desktop in all regions and languages where Google Search is available.",
            ],
          },
          {
            h: "What are the limits of the Breadcrumb Schema Generator?",
            p: ["The Breadcrumb Schema Generator reads only the URL you paste; it does not visit the site. Limits:"],
            list: [
              "It cannot tell whether each level is a real page. Open each item URL before you publish and remove the levels that return an error.",
              "One trail at a time. For a second trail, run the generator again and place the second BreadcrumbList next to the first.",
              "Names come from slugs unless you type them, and slugs such as p, 2026 or an ID number make poor names.",
              "A trailing slash on the last level follows the URL you paste, so paste the canonical form of the page's address.",
              "The markup should match the visible breadcrumb links on the page, and the generator cannot see the page to compare them.",
            ],
          },
        ],
        faq: [
          ["Does Google still show breadcrumbs in search results?", "Yes, on desktop. Since January 2025 Google shows breadcrumbs only in desktop search results, and mobile results show the domain only. Google's Search Central blog post of January 23, 2025 says nothing needs to change, because breadcrumb markup is still supported for desktop results."],
          ["Do I need visible breadcrumbs as well as the markup?", "Yes, in practice. Google's general structured data guidelines ask for markup that represents content visible on the page, and a visible breadcrumb trail also lets visitors move up the site one level at a time. Keep the names in the markup the same as the visible links."],
          ["Does the last breadcrumb item need a URL?", "No. Google's breadcrumb documentation says item is not required for the last ListItem and that Google uses the URL of the containing page when it is missing. The Breadcrumb Schema Generator includes it anyway, which is also valid."],
          ["Can a page have more than one breadcrumb trail?", "Yes. Google's breadcrumb documentation allows several trails for one page, each written as its own BreadcrumbList. Use two trails when a page sits in two categories, as in Google's example of an award winners page reached through both Books, then Science Fiction, and Literature."],
          ["Should breadcrumbs follow the URL structure?", "Not necessarily. Google recommends breadcrumbs that represent a typical user path to the page instead of mirroring the URL. The Breadcrumb Schema Generator builds a first draft from the URL; type your own names in Names for each level, or edit the item URLs in the code, when your site's categories differ from its folders."],
        ],
      },
    }),
    gen({
      slug: "organization-schema-generator", name: "Organization Schema Generator",
      lead: "Create Organization JSON-LD with name, logo, contact point, address, founding date and sameAs links, checked against Google's recommended properties. Free, no sign-up.",
      fields: [{ id: "type", label: "Type", type: "select", half: true, value: "Organization", options: ["Organization", "Corporation", "OnlineStore", "NGO", "EducationalOrganization"] }, F("name", "Name", "Northfield Leather"), F("legal", "Legal name", "", { hint: "optional" }), F("url", "Website", "https://example.com/"), F("logo", "Logo URL", "https://example.com/logo.png"), F("desc", "Description", "", { half: false }), F("email", "Email", ""), F("phone", "Phone", "+44 113 496 0000"), { id: "ctype", label: "Contact type", type: "select", half: true, value: "customer service", options: ["customer service", "sales", "technical support", "billing support"] }, F("founded", "Founding date", "", { hint: "YYYY or YYYY-MM-DD" })].concat(ADDR.map(function (f) { return F(f.id, f.label, "", f.hint ? { hint: f.hint } : null); }), [{ id: "same", label: "Official profiles (sameAs)", hint: "one URL per line", type: "textarea", rows: 3, value: "https://www.linkedin.com/company/example\nhttps://www.instagram.com/example" }]),
      build: function (v, c) {
        rec(c, [[v.name, "Name"], [v.url, "Website"], [v.logo, "Logo URL"]]); urls(c, [[v.url, "Website"], [v.logo, "Logo URL"]]);
        var same = PA.lines(v.same); same.forEach(function (s) { if (!isUrl(s)) c.push(["warn", "sameAs entry \"" + s.slice(0, 60) + "\" is not a full URL."]); });
        if (!same.length) c.push(["info", "No sameAs links. Add official social or directory profiles to help search engines identify the organisation."]);
        if (v.founded.trim() && !/^\d{4}(-\d{2}(-\d{2})?)?$/.test(v.founded.trim())) c.push(["fail", "Founding date should be a year or an ISO date."]);
        return { "@context": "https://schema.org", "@type": v.type, name: v.name, legalName: v.legal, url: v.url, logo: v.logo, description: v.desc, email: v.email, foundingDate: v.founded, address: address(v), contactPoint: v.phone.trim() ? { "@type": "ContactPoint", telephone: v.phone, contactType: v.ctype } : undefined, sameAs: same };
      },
      guideUpdated: "December 2026 against Google Search Central's Organization structured data documentation (last updated 2026-09-08) and its guidance on AI features",
      guide: {
        about: [
          "The Passive Array Organization Schema Generator is a free tool, with no sign-up, that writes Organization structured data: a JSON-LD script that states who is behind a website, with the name, legal name, website, logo, description, email, phone contact point, founding date, address and links to official profiles (sameAs). Fill in the form and the markup is rebuilt as you type, with a Copy button and a download as organization-schema.html. Everything runs in your browser, so nothing you type is sent to a server.",
          "Google's Organization documentation lists no required properties and recommends adding as many relevant ones as possible. Google says the markup helps it disambiguate an organization in search results, and that some properties influence what people see, such as which logo is shown in Search results and in the knowledge panel. The generator therefore requires nothing, lists the Name, Website and Logo URL as recommended when they are empty, warns when a URL or a sameAs entry is not a full address, and fails a Founding date that is not a year or an ISO date.",
          "Google recommends placing Organization markup on the home page or on a single page that describes the organization, such as the about page, and says it does not need to be on every page. Google also asks for the most specific Organization subtype, such as OnlineStore for an ecommerce site, while local businesses should use LocalBusiness subtypes, which the LocalBusiness Schema Generator in this toolkit writes.",
        ],
        how: [
          "Choose the Type: Organization, Corporation, OnlineStore, NGO or EducationalOrganization, whichever is most specific.",
          "Enter the Name people know the organization by, the Legal name if it differs, the Website and the Logo URL. Google asks for a logo of at least 112 by 112 pixels, at a crawlable and indexable URL, that looks as intended on a purely white background.",
          "Add a Description, an Email, a Phone with its Contact type (customer service, sales, technical support or billing support) and a Founding date as a year or a date such as 2019-04-01. The phone is written inside a contactPoint, which appears only when Phone is filled.",
          "Fill in the address fields if the organization has a public address, and list the Official profiles (sameAs), one URL per line.",
          "Read the Checks list, copy or download the JSON-LD, paste it into the home page or the about page, and test the live page with the Schema Markup Validator in this toolkit.",
        ],
        sections: [
          {
            h: "What does the Organization Schema Generator produce with its default example?",
            p: [
              "With its default inputs, the Organization Schema Generator writes an Organization for a made-up shop called Northfield Leather, and the Checks list reports that all required properties are present. Legal name, Description, Email, Founding date and the address fields are empty, so the script leaves them out instead of writing blank values. Replace every sample value before you publish. After the @context and @type lines, the script holds five properties:",
            ],
            list: [
              "name: Northfield Leather.",
              "url: https://example.com/.",
              "logo: https://example.com/logo.png.",
              "contactPoint: a ContactPoint with telephone +44 113 496 0000 and contactType customer service.",
              "sameAs: https://www.linkedin.com/company/example and https://www.instagram.com/example.",
            ],
          },
          {
            h: "What should go in the sameAs list of Organization schema?",
            p: [
              "Google's Organization documentation defines sameAs as the URL of a page on another website with additional information about the organization, and accepts several. Google's own example is the organization's profile page on a social media or review site; a Wikipedia article or a Wikidata entry about the organization fits the same definition. List only pages that clearly describe the same organization.",
              "The Organization Schema Generator writes one sameAs entry per line and warns about any line that is not a full URL. With no lines at all, it adds an info note, because without sameAs links nothing in the markup connects the website to the organization's profiles elsewhere.",
            ],
          },
          {
            h: "What are the limits of the Organization Schema Generator?",
            p: ["The Organization Schema Generator writes one organization with one phone contact, and it cannot see your page or your profiles. Limits:"],
            list: [
              "One contact point, and only when Phone is filled. Email is written as a top-level email property, not inside the contact point. Copy the contactPoint object by hand for a second department.",
              "No identifiers. Google also recommends properties such as alternateName, vatID, taxID, duns, leiCode, naics and numberOfEmployees; add them to the code by hand where they apply.",
              "No return or shipping policy. An online store can add hasMerchantReturnPolicy and hasShippingService, which Google recommends at the organization level, by hand.",
              "Logo size is not checked. Open the logo URL and confirm it is at least 112 by 112 pixels.",
              "No @id. The script has no @id value, so other blocks on the site cannot refer to it until you add one, such as https://example.com/#organization.",
            ],
          },
        ],
        faq: [
          ["Where should Organization schema go?", "On the home page or on one page that describes the organization, such as the about page. Google's Organization documentation recommends that placement and says the markup does not need to be on every page of the site."],
          ["What logo does Google need for Organization schema?", "An image at least 112 by 112 pixels, at a URL Google can crawl and index, in a file format Google Images supports. Google's Organization documentation also asks you to check that the logo looks as intended on a purely white background, since a mostly white or grey logo may not."],
          ["Should I use Organization or LocalBusiness schema?", "Use LocalBusiness when customers visit a physical location or the business serves a local area, and Organization for companies and brands without that local focus. Google's Organization documentation asks local businesses to use the most specific LocalBusiness subtype, and LocalBusiness is itself a subtype of Organization."],
          ["Are any Organization schema properties required by Google?", "No. Google's Organization documentation says there are no required properties and recommends adding as many relevant properties as possible. The Organization Schema Generator lists Name, Website and Logo URL as recommended when they are empty."],
          ["Does Organization schema help with AI Overviews or AI Mode?", "Not directly. Google's guidance on AI features says structured data is not required for generative AI search and that there is no special schema.org markup to add, while recommending structured data as part of overall SEO for rich results. Organization markup still names the organization, its logo and its official profiles in one machine-readable place."],
        ],
      },
    }),
    gen({
      slug: "review-schema-generator", name: "Review Schema Generator",
      lead: "Generate Review or AggregateRating JSON-LD for a product, book, course, event, recipe, app or other item, checked against Google's review snippet rules. Free, no sign-up.",
      fields: [{ id: "mode", label: "Markup", type: "select", half: true, value: "Review", options: [["Review", "Single review"], ["AggregateRating", "Aggregate rating"]] }, { id: "itype", label: "Item being reviewed", type: "select", half: true, value: "Product", options: ["Product", "LocalBusiness", "Book", "Course", "Event", "Movie", "Recipe", "SoftwareApplication", "Organization"] }, F("item", "Item name", "Leather bifold wallet"), F("rating", "Rating", "4.5"), F("best", "Best possible rating", "5"), F("count", "Number of ratings", "38", { hint: "aggregate only" }), F("author", "Reviewer name", "Alex Morgan", { hint: "single review only" }), F("date", "Review date", "2026-02-10", { hint: "YYYY-MM-DD" }), F("body", "Review text", "Well made and holds its shape after months of use.", { half: false })],
      build: function (v, c) {
        var rating = numOr(v.rating), best = numOr(v.best) || 5, agg = v.mode === "AggregateRating", count = numOr(v.count);
        req(c, [[v.item, "Item name"], [v.rating, "Rating"]]);
        if (v.rating.trim() && rating === undefined) c.push(["fail", "Rating must be a number."]);
        if (rating !== undefined && rating > best) c.push(["fail", "The rating is higher than the best possible rating."]);
        if (agg && !(count > 0)) c.push(["fail", "An aggregate rating needs the number of ratings."]);
        if (!agg) { req(c, [[v.author, "Reviewer name"]]); dates(c, [[v.date, "Review date"]]); }
        if (/LocalBusiness|Organization/.test(v.itype)) c.push(["warn", "Google does not show stars for reviews of a business or organisation that are published on that business's own site."]);
        var item = { "@type": v.itype, name: v.item }, rv = { "@type": "Rating", ratingValue: rating, bestRating: best };
        return agg ? { "@context": "https://schema.org", "@type": "AggregateRating", itemReviewed: item, ratingValue: rating, bestRating: best, ratingCount: count ? Math.round(count) : undefined }
          : { "@context": "https://schema.org", "@type": "Review", itemReviewed: item, reviewRating: rv, author: { "@type": "Person", name: v.author }, datePublished: v.date, reviewBody: v.body };
      },
      guideUpdated: "December 2026 against Google Search Central's Review snippet documentation and its documentation updates of November 12, 2025 and July 24, 2026",
      guide: {
        about: [
          "The Passive Array Review Schema Generator is a free tool, with no sign-up, that writes review structured data in one of two forms: a single Review written by one person, or an AggregateRating that summarises many ratings. Both name the item being reviewed. Fill in the form and the markup is rebuilt as you type, with a Copy button and a download as review-schema.html. Everything runs in your browser, so nothing you type is sent to a server.",
          "Google calls the search feature a review snippet: a short excerpt of a review or a rating, which may appear with stars and other summary information in rich results or Google Knowledge Panels. Google's Review snippet documentation requires author, itemReviewed with a name, and reviewRating with a ratingValue for a Review. For an AggregateRating it requires itemReviewed with a name, ratingValue, and either ratingCount or reviewCount.",
          "The Review Schema Generator fails the markup when the Item name or the Rating is empty, when the Rating is not a number or is higher than the Best possible rating, when an aggregate rating has no Number of ratings, and, for a single review, when the Reviewer name is empty or the Review date is not an ISO 8601 date. It warns when the item is a LocalBusiness or an Organization, because Google does not show stars for reviews that a business controls about itself.",
        ],
        how: [
          "Choose the Markup: Single review for one person's review, or Aggregate rating for the average of many ratings.",
          "Choose the Item being reviewed: Product, LocalBusiness, Book, Course, Event, Movie, Recipe, SoftwareApplication or Organization, all types that Google's Review snippet documentation supports. Then enter the Item name.",
          "Enter the Rating and the Best possible rating. Google assumes a scale of 1 to 5 when bestRating is missing; the generator writes 5 when the field is empty and always includes bestRating.",
          "For a single review, enter the Reviewer name, the Review date as YYYY-MM-DD and the Review text. For an aggregate rating, enter the Number of ratings; the reviewer, date and text fields are then ignored.",
          "Read the Checks list, copy the JSON-LD or download it, paste it into the page where the review or rating is visible, and test the live page with the Rich Result Eligibility Checker in this toolkit.",
        ],
        sections: [
          {
            h: "What does the Review Schema Generator produce with its default example?",
            p: [
              "With its default inputs, the Review Schema Generator writes a single Review of a product called Leather bifold wallet, and the Checks list reports that all required properties are present. The reviewer and the review text are made up, so replace them with a genuine review that is shown on your page. After the @context and @type lines, the script holds:",
            ],
            list: [
              "itemReviewed: a Product named Leather bifold wallet.",
              "reviewRating: a Rating with ratingValue 4.5 and bestRating 5.",
              "author: a Person named Alex Morgan, and datePublished: 2026-02-10.",
              "reviewBody: Well made and holds its shape after months of use.",
              "Switched to Aggregate rating, the same inputs give an AggregateRating with the same itemReviewed, ratingValue 4.5, bestRating 5 and ratingCount 38.",
            ],
          },
          {
            h: "Why are review stars not showing for my page?",
            p: ["Review stars are not guaranteed even when the markup is valid: Google's general structured data guidelines say structured data enables a feature to be present but does not guarantee that it will be present. When the markup passes, the usual reasons in Google's Review snippet guidelines are:"],
            list: [
              "Self-serving reviews. Pages where the reviewed LocalBusiness or Organization controls the reviews about itself are ineligible for star reviews, for example a company marking up testimonials about itself on its own site.",
              "Hidden reviews. The review text and the rating must be readily available to users on the marked-up page.",
              "Reviews from other sites. Google says not to aggregate reviews or ratings from other websites.",
              "Fake or undisclosed incentivized reviews. On July 24, 2026, Google added a guideline against reviews that are not based on a genuine experience, and against reviews written in exchange for money, discounts, vouchers or free products without a clear disclosure.",
              "A review of a category or a list. Google asks for reviews about one specific item, of a type its documentation supports.",
              "A manual action. A structured data manual action removes a page's eligibility for rich results; Search Console's Manual Actions report shows it.",
            ],
          },
          {
            h: "What are the limits of the Review Schema Generator?",
            p: ["The Review Schema Generator writes one review or one rating summary for one item, and it cannot see your page. Limits:"],
            list: [
              "Stand-alone markup. The script names the item with itemReviewed. Google also accepts a review or a rating nested inside the item's own markup, such as the review or aggregateRating property of a Product; to nest it, move the object into the item's block and remove itemReviewed.",
              "One review at a time. Google asks for an aggregate rating as well when a page marks up several individual reviews.",
              "No worstRating. Google assumes 1 as the lowest rating, so add worstRating to the code for a scale that starts at 0. The generator does not check a rating below the lowest point of the scale.",
              "Ratings, not reviews, are counted. The aggregate form writes ratingCount; replace it with reviewCount in the code when you count written reviews instead.",
              "The reviewer is always a Person. Change the author type to Organization in the code for a review by a publication. Google also says the reviewer's name must be a valid name shorter than 100 characters, not text such as 50% off until Saturday.",
            ],
          },
        ],
        faq: [
          ["What is the difference between Review and AggregateRating schema?", "A Review is one person's review of an item, with an author, a reviewRating and usually a date and the review text. An AggregateRating is the average of many ratings, with a ratingValue and a ratingCount or reviewCount. Google's Review snippet documentation says a page that marks up several individual reviews should also include an aggregate rating of them."],
          ["Can I mark up reviews copied from Google, Yelp or Trustpilot?", "No. Google's Review snippet guidelines say not to aggregate reviews or ratings from other websites, and that ratings for local businesses and organizations must be sourced directly from users. Mark up only reviews that your own site collected and shows on the page."],
          ["Can a business add review schema for its own testimonials?", "Not to get star ratings in Google. Google's Review snippet documentation says pages where the reviewed LocalBusiness or Organization controls the reviews about itself are ineligible for the star review feature, and the Review Schema Generator warns when the item is a LocalBusiness or an Organization for that reason. The rule is about reviews of the business itself, not customer reviews of products, books, courses, recipes or apps that it sells."],
          ["What rating scale should review schema use?", "Any scale, as long as the markup says what it is. Google assumes a 5-point scale from 1 to 5 when bestRating and worstRating are missing, and accepts numbers, fractions and percentages for ratingValue, with a dot as the decimal separator. The Review Schema Generator writes bestRating from the Best possible rating field, or 5 when it is empty."],
          ["Which item types can show review stars in Google?", "Google's Review snippet documentation lists Book, Course, CreativeWorkSeason, CreativeWorkSeries, Episode, Event, Game, HowTo, LocalBusiness, MediaObject, Movie, MusicPlaylist, MusicRecording, Organization, Product, Recipe and SoftwareApplication, with their subtypes. The Review Schema Generator offers nine of them in the Item being reviewed menu."],
        ],
      },
    }),
    gen({
      slug: "event-schema-generator", name: "Event Schema Generator",
      lead: "Create Event JSON-LD with start and end times, venue address, tickets, organiser and status, checked against Google's required properties. Free, no sign-up.",
      fields: [F("name", "Event name", "Leathercraft workshop for beginners", { half: false }), F("start", "Start", "2026-06-14T10:00+01:00", { hint: "ISO date and time with offset" }), F("end", "End", "2026-06-14T16:00+01:00"), { id: "mode", label: "Attendance", type: "select", half: true, value: "Offline", options: [["Offline", "In person"], ["Online", "Online"], ["Mixed", "In person and online"]] }, { id: "status", label: "Status", type: "select", half: true, value: "EventScheduled", options: ["EventScheduled", "EventCancelled", "EventPostponed", "EventRescheduled", "EventMovedOnline"] }, F("venue", "Venue name", "Northfield Studio")].concat(ADDR, [F("online", "Online event URL", ""), F("image", "Image URL", ""), F("desc", "Description", "", { half: false }), F("performer", "Performer or speaker", ""), F("org", "Organiser name", "Northfield Leather"), F("orgurl", "Organiser URL", "https://example.com/"), F("price", "Ticket price", "85"), F("cur", "Currency", "GBP"), F("tickets", "Ticket page URL", "https://example.com/workshop/")]),
      build: function (v, c) {
        var off = v.mode !== "Online", on = v.mode !== "Offline", price = numOr(v.price);
        req(c, [[v.name, "Event name"], [v.start, "Start"]]); dates(c, [[v.start, "Start"], [v.end, "End"]]);
        if (off) req(c, [[v.venue, "Venue name"], [v.city, "City"]]);
        if (on) req(c, [[v.online, "Online event URL"]]);
        if (isDate(v.start) && !/T/.test(v.start)) c.push(["info", "The start has no time. Add one, with a UTC offset, unless the event lasts all day."]);
        if (isDate(v.start) && isDate(v.end) && v.end.trim() < v.start.trim()) c.push(["fail", "The event ends before it starts."]);
        rec(c, [[v.end, "End"], [v.image, "Image URL"], [v.desc, "Description"], [v.org, "Organiser name"]]); urls(c, [[v.online, "Online event URL"], [v.image, "Image URL"], [v.tickets, "Ticket page URL"]]);
        var place = { "@type": "Place", name: v.venue, address: address(v) }, virt = { "@type": "VirtualLocation", url: v.online };
        return { "@context": "https://schema.org", "@type": "Event", name: v.name, description: v.desc, image: v.image, startDate: v.start, endDate: v.end, eventStatus: "https://schema.org/" + v.status, eventAttendanceMode: "https://schema.org/" + v.mode + "EventAttendanceMode", location: v.mode === "Mixed" ? [place, virt] : on ? virt : place, performer: v.performer.trim() ? { "@type": "Person", name: v.performer } : undefined, organizer: v.org.trim() ? { "@type": "Organization", name: v.org, url: v.orgurl } : undefined,
          offers: price !== undefined ? { "@type": "Offer", price: price.toFixed(2), priceCurrency: v.cur.trim().toUpperCase(), url: v.tickets, availability: "https://schema.org/InStock" } : undefined };
      },
      guideUpdated: "December 2026 against Google Search Central's Event structured data documentation (last updated 2026-09-08) and its documentation changelog entry of June 5, 2025",
      guide: {
        about: [
          "The Passive Array Event Schema Generator is a free tool, with no sign-up, that writes Event structured data: a JSON-LD script that gives search engines an event's name, start and end time, venue, status, organiser, performer and ticket offer. Fill in the form and the markup is rebuilt as you type, with a Copy button and a download as event-schema.html. Everything runs in your browser, so nothing you type is sent to a server.",
          "Google's Event documentation requires three properties: name, startDate and location, where location is a Place with the venue's street address. The generator fails the markup when the Event name or Start is missing, and, for an in-person event, when the Venue name or City is missing. It lists End, Image URL, Description and Organiser name as recommended when they are empty, and it fails a start or end that is not an ISO 8601 date, or an event that ends before it starts.",
          "Google's event experience lists events in Google Search for a set of regions and languages, including the United States, the United Kingdom, Canada, Australia and India in English. Since June 5, 2025, Google's documentation says events must be bookable by the general public and take place in a physical location: virtual experiences with no real-world component are not supported, and the online event properties were removed from the documentation on that date.",
        ],
        how: [
          "Enter the Event name as the full title of the event, then Start and End as ISO 8601 dates with a time and UTC offset, such as 2026-06-14T10:00+01:00. For an all-day event, give the date alone; the generator adds an info line for a start with no time so you can confirm that is intended.",
          "Set Attendance. In person is the option Google's event experience supports. In person and online writes a virtual location next to the venue. Online writes a VirtualLocation only, which Google no longer supports.",
          "Set Status to EventScheduled for an event going ahead, or to EventCancelled, EventPostponed, EventRescheduled or EventMovedOnline when plans change.",
          "Enter the Venue name and address, the Organiser name and URL, an optional Performer or speaker, and the Ticket price, Currency and Ticket page URL. Add an Image URL and a Description too; both are recommended.",
          "Read the Checks list, copy the JSON-LD or download it, paste the script into the event's own page, and test the live page with the Schema Markup Validator in this toolkit.",
        ],
        sections: [
          {
            h: "What does the Event Schema Generator produce with its default example?",
            p: [
              "With its default inputs, the Event Schema Generator writes an Event for a beginners' leathercraft workshop on June 14, 2026, from 10:00 to 16:00 at UTC+01:00. The Checks list reports that all required properties are present, with one warning: Image URL and Description are recommended but empty. The defaults describe a made-up venue, so replace every value before you publish. The script contains:",
            ],
            list: [
              "name: Leathercraft workshop for beginners.",
              "startDate: 2026-06-14T10:00+01:00, and endDate: 2026-06-14T16:00+01:00.",
              "eventStatus: https://schema.org/EventScheduled, and eventAttendanceMode: https://schema.org/OfflineEventAttendanceMode.",
              "location: a Place named Northfield Studio, with a PostalAddress of 12 Mill Lane, Leeds, West Yorkshire, LS1 4AB, GB.",
              "organizer: an Organization named Northfield Leather, with the url https://example.com/.",
              "offers: an Offer with price 85.00, priceCurrency GBP, availability InStock and the ticket url https://example.com/workshop/.",
            ],
          },
          {
            h: "How do you mark up a cancelled, postponed or rescheduled event?",
            p: [
              "Keep the event page and its markup, and change the status. Google's Event documentation says to keep startDate and location unchanged and set eventStatus to EventCancelled for a cancelled event, and to keep the original startDate with EventPostponed when no new date is known yet. For a rescheduled event, update startDate and endDate to the new dates; EventRescheduled and the previousStartDate property are optional. Google treats an event with no eventStatus as EventScheduled.",
              "Do not delete startDate when the status changes, because Google says it helps identify the unique event. The Event Schema Generator has no previousStartDate field, so add that property to the code by hand for a rescheduled event.",
              "Google's current Event documentation lists four status values: EventScheduled, EventCancelled, EventPostponed and EventRescheduled. EventMovedOnline is still a schema.org value, but an event that moves fully online no longer meets Google's rule that events take place in a physical location.",
            ],
          },
          {
            h: "What are the limits of the Event Schema Generator?",
            p: ["The Event Schema Generator writes one event with one ticket type, and it cannot see the event page. Limits:"],
            list: [
              "Online events. The Online option writes a VirtualLocation, which is valid schema.org vocabulary but has not been supported by Google's event experience since June 5, 2025.",
              "One ticket type. Google asks for one Offer per ticket type, so copy the offers object by hand for each extra type.",
              "Ticket availability is always written as InStock, and there is no validFrom date for when tickets go on sale. Edit the code when tickets sell out.",
              "The performer is always written as a Person. For a band or a theatre company, change the type to PerformingGroup in the code.",
              "No eligibility check. Google excludes promotions, business hours, coupons, trip packages and membership-only events from its event experience, whatever the markup says.",
            ],
          },
        ],
        faq: [
          ["Can I use Event schema for an online event?", "Not for Google's event experience. Since June 5, 2025, Google's Event documentation says virtual experiences with no real-world component are not supported and that events must take place in a physical location. The Event Schema Generator still writes a VirtualLocation for the Online option, because it is valid schema.org vocabulary that other systems can read, but it will not get an online-only event listed by Google."],
          ["What should I do if the event is cancelled?", "Set Status to EventCancelled and keep the original start date and location. Google's Event documentation says to leave startDate and location unchanged and change only eventStatus, so the listing can be shown as cancelled instead of disappearing."],
          ["Do I need to include a time zone in Event schema?", "Yes, include the UTC offset in startDate and endDate, such as 2026-06-14T10:00+01:00. Google's Event documentation says it uses the time zone of the event's location when no offset is given, and that an all-day event should use the date alone, not a placeholder time such as midnight."],
          ["Can I use Event schema for a sale, a promotion or opening hours?", "No. Google's Event documentation excludes non-event products or services, short-term promotions, business hours, and coupons or vouchers. Events must also be bookable by the general public, so events that need a membership or an invitation before booking are not eligible."],
          ["Which Event properties does Google require?", "Google requires name, startDate and location, with location given as a Place that has the venue's street address. Its recommended properties are description, endDate, eventStatus, image, location.name, offers, organizer, performer and previousStartDate. The Event Schema Generator covers all of them except previousStartDate."],
        ],
      },
    }),
    gen({
      slug: "video-schema-generator", name: "Video Schema Generator",
      lead: "Generate VideoObject JSON-LD with title, thumbnail, upload date, duration and the video file or embed URL, checked against Google's required properties. Free, no sign-up.",
      fields: [F("name", "Video title", "How to oil a leather wallet", { half: false }), F("desc", "Description", "A two minute guide to conditioning leather.", { half: false }), F("thumb", "Thumbnail URL", "https://example.com/video/thumb.jpg"), F("date", "Upload date", "2026-03-01", { hint: "YYYY-MM-DD" }), F("min", "Minutes", "2", { type: "number", min: 0 }), F("sec", "Seconds", "15", { type: "number", min: 0 }), F("content", "Video file URL", "", { hint: "the .mp4 or stream" }), F("embed", "Embed URL", "https://www.youtube.com/embed/VIDEO_ID", { hint: "the player address" })],
      build: function (v, c) {
        req(c, [[v.name, "Video title"], [v.thumb, "Thumbnail URL"], [v.date, "Upload date"]]); dates(c, [[v.date, "Upload date"]]); urls(c, [[v.thumb, "Thumbnail URL"], [v.content, "Video file URL"], [v.embed, "Embed URL"]]);
        if (!v.content.trim() && !v.embed.trim()) c.push(["warn", "Add the video file URL or the embed URL so search engines can find the video."]);
        rec(c, [[v.desc, "Description"]]);
        var s = Math.round((numOr(v.min) || 0) * 60 + (numOr(v.sec) || 0)), d = s > 0 ? "PT" + (s >= 3600 ? Math.floor(s / 3600) + "H" : "") + (Math.floor(s % 3600 / 60) ? Math.floor(s % 3600 / 60) + "M" : "") + (s % 60 ? (s % 60) + "S" : "") : undefined;
        if (!d) c.push(["warn", "Duration is recommended."]);
        return { "@context": "https://schema.org", "@type": "VideoObject", name: v.name, description: v.desc, thumbnailUrl: v.thumb, uploadDate: v.date, duration: d, contentUrl: v.content, embedUrl: v.embed };
      },
      guideUpdated: "December 2026 against Google Search Central's Video structured data documentation, its video SEO best practices and its general structured data guidelines",
      guide: {
        about: [
          "The Video Schema Generator is a free Passive Array tool, with no sign-up, that writes VideoObject structured data: a JSON-LD script that tells search engines a video's title, description, thumbnail, upload date, duration and the address of the video file or player. The markup is rebuilt as you type, with a Copy button and a download as video-schema.html. Everything runs in your browser, so nothing you type is sent to a server.",
          "Google's Video structured data documentation requires three properties: name, the title of the video; thumbnailUrl, the address of its thumbnail image; and uploadDate, the date and time the video was first published, in ISO 8601 format. The Video Schema Generator fails the markup when the Video title, Thumbnail URL or Upload date is empty, or when the upload date is not an ISO 8601 date. It warns when neither a Video file URL nor an Embed URL is given, when the Description or the duration is empty, and when an address is not a full URL.",
          "The Video Schema Generator converts Minutes and Seconds into an ISO 8601 duration. The two are added up as seconds and rounded, then written as hours, minutes and seconds, so 2 minutes 15 seconds becomes PT2M15S and 75 minutes becomes PT1H15M. A duration of zero leaves the duration property out, and any other empty field is dropped from the code rather than written as an empty value.",
        ],
        how: [
          "Enter the Video title and a Description. Google asks for a unique name for each video on a site, so do not reuse one title across several videos.",
          "Enter the Thumbnail URL as the full address of the image file. Google's video best practices accept BMP, GIF, JPEG, PNG, WebP, SVG and AVIF thumbnails of at least 60x30 pixels, larger preferred, and Googlebot and Googlebot Images must be able to fetch the file.",
          "Enter the Upload date as YYYY-MM-DD, or as a date and time with a UTC offset, such as 2026-03-01T08:00:00+00:00. Google recommends giving time zone information and otherwise uses the time zone of Googlebot.",
          "Enter the length in Minutes and Seconds, then the Video file URL, the address of the file itself such as an .mp4 file or an .m3u8 stream, and the Embed URL, the address of the player, such as a YouTube embed address. Give one of the two or both.",
          "Read the Checks list, copy the JSON-LD or download it, paste it into the HTML of the page where the video plays, and test the live page with the Schema Markup Validator in this toolkit or Google's Rich Results Test.",
        ],
        sections: [
          {
            h: "What does the Video Schema Generator produce with its default example?",
            p: ["With its default inputs, the Video Schema Generator writes a VideoObject for a made-up guide called How to oil a leather wallet, and the Checks list reports that all required properties are present, with no warnings. The thumbnail address is a placeholder on example.com and the embed address holds VIDEO_ID in place of a real ID, so replace every value before you publish. After the @context and @type lines, the script holds:"],
            list: [
              "name: How to oil a leather wallet.",
              "description: A two minute guide to conditioning leather.",
              "thumbnailUrl: https://example.com/video/thumb.jpg.",
              "uploadDate: 2026-03-01, a date with no time or time zone.",
              "duration: PT2M15S, from 2 minutes and 15 seconds.",
              "embedUrl: https://www.youtube.com/embed/VIDEO_ID. There is no contentUrl, because the default Video file URL is empty.",
            ],
          },
          {
            h: "What do the Video Schema Generator checks mean?",
            p: ["The Checks list above the code has pass, fail and warning lines. Fix every failure before you publish; warnings are worth fixing when you have the information."],
            list: [
              "All required properties are present: the Video title, Thumbnail URL and Upload date are filled in and the date is valid. The line appears only when nothing fails.",
              "Video title is required, Thumbnail URL is required or Upload date is required: a failure, because Google's documentation lists name, thumbnailUrl and uploadDate as required.",
              "Upload date is not an ISO 8601 date: a failure. Use the form 2026-03-01, or a date and time with an offset.",
              "Add the video file URL or the embed URL so search engines can find the video: a warning, shown when both fields are empty.",
              "Recommended but empty: Description, and Duration is recommended: warnings for the two other recommended properties that the form covers.",
              "Should be a full address starting with https://: a warning, shown when the Thumbnail URL, Video file URL or Embed URL is not a full URL.",
            ],
          },
          {
            h: "Should VideoObject use contentUrl, embedUrl or both?",
            p: [
              "Google's Video structured data documentation recommends contentUrl as the most effective way for Google to fetch video content files, and says it must be the URL of the video file's actual content bytes, not the page where the video lives. embedUrl is the address of a player for the specific video, used when contentUrl is not available. Giving both is allowed, and the Video Schema Generator writes whichever of the two fields are filled in.",
              "Google's video best practices say Google needs to fetch the actual bytes of a video file to enable some video features, and the Video structured data documentation says Google must be able to fetch the video files for key moments marked with SeekToAction. Videos hosted on YouTube or another platform usually have only an embed address, and markup with embedUrl alone still has every required property.",
            ],
          },
          {
            h: "Which page should carry VideoObject markup?",
            p: [
              "VideoObject markup belongs on the page where people can watch the video. Google's Video structured data documentation says the markup must be added to a page where users can watch the video, and Google's video best practices define a watch page as a page whose main purpose is to show users a single video.",
              "A page where the video supports the text, such as an article with an embedded clip, is not a watch page. Google's video best practices say watch pages are eligible for video features, while other pages can still appear as text results and as image results with a video badge. Keep the markup on the page that plays the video, and keep its title, thumbnail and date matching the video that is shown.",
            ],
          },
          {
            h: "What are the limits of the Video Schema Generator?",
            p: ["The Video Schema Generator writes one basic VideoObject, and it cannot see your page or your video. Limits:"],
            list: [
              "No key moments. Clip segments in hasPart and SeekToAction are not written; add them to the code by hand, or rely on YouTube timestamps for videos hosted on YouTube.",
              "No LIVE badge. The publication property with a BroadcastEvent, which Google uses for livestreams, is not written.",
              "No expiry, region or view count. expires, regionsAllowed, ineligibleRegion and interactionStatistic, which Google recommends where they apply, are left out.",
              "No file checks. The generator does not fetch the thumbnail or the video, so it cannot tell whether the image meets Google's size and format rules or whether Googlebot can reach it.",
              "Upload date as typed. The date is not compared with the real publish date, and a date without a time zone is accepted.",
              "Nothing read from YouTube. Title, thumbnail, date and length must be typed in; the tool does not look a video up.",
            ],
          },
        ],
        faq: [
          ["Which properties does Google require for video schema?", "Three: name, thumbnailUrl and uploadDate. Google's Video structured data documentation lists contentUrl, description, duration, embedUrl, expires, hasPart, ineligibleRegion, interactionStatistic, publication and regionsAllowed as recommended. The Video Schema Generator covers the three required properties plus contentUrl, description, duration and embedUrl."],
          ["Do I need VideoObject schema for an embedded YouTube video?", "Not for Google to find the video. Google's video best practices say Google can find videos referenced by a video, embed, iframe or object element, and that it also supports structured data, video sitemaps and the Open Graph protocol. VideoObject markup states the title, thumbnail, upload date and length explicitly, so it is worth adding on a watch page built around one video, with the YouTube embed address as embedUrl."],
          ["How do I write a video duration in ISO 8601?", "Start with PT, then the hours followed by H, the minutes followed by M and the seconds followed by S, leaving out any part that is zero. Two minutes 15 seconds is PT2M15S, and 1 hour 4 minutes is PT1H4M. Google's documentation gives PT00H30M5S as an example for thirty minutes and five seconds. The Video Schema Generator writes the duration from the Minutes and Seconds fields."],
          ["Why does my video not show as a video result in Google?", "Valid VideoObject markup makes a video eligible, but Google decides what to show. Check that the video is on a watch page, whose main purpose is to show that one video; that the thumbnail file is at a stable URL that Googlebot and Googlebot Images can fetch; and that the page is not blocked by robots.txt or noindex, which Google's general structured data guidelines rule out."],
          ["Can video schema get key moments or a LIVE badge?", "Yes, with extra properties. Google's Video structured data documentation enables key moments through Clip markup in hasPart, SeekToAction markup or YouTube timestamps, and the LIVE badge through a BroadcastEvent in the publication property. The Video Schema Generator writes neither, so add those objects to the code by hand."],
        ],
      },
    }),
    gen({
      slug: "recipe-schema-generator", name: "Recipe Schema Generator",
      lead: "Create Recipe JSON-LD with ingredients, steps, prep and cook times, yield, category, cuisine and calories, checked against Google's required properties. Free, no sign-up.",
      fields: [F("name", "Recipe name", "Lemon drizzle cake"), F("author", "Author", "Sam Carter"), F("desc", "Description", "A soft sponge soaked in lemon syrup.", { half: false }), F("image", "Image URL", "https://example.com/img/lemon-cake.jpg"), F("yield", "Yield", "8 slices"), F("prep", "Prep time in minutes", "15", { type: "number", min: 0 }), F("cook", "Cook time in minutes", "45", { type: "number", min: 0 }), F("cat", "Category", "Dessert"), F("cuisine", "Cuisine", "British"), F("kw", "Keywords", "lemon, cake, baking"), F("cal", "Calories per serving", "320"),
        { id: "ing", label: "Ingredients", hint: "one per line", type: "textarea", rows: 4, value: "225g butter\n225g caster sugar\n4 eggs\n225g self-raising flour\n2 lemons", half: true }, { id: "steps", label: "Steps", hint: "one per line", type: "textarea", rows: 4, value: "Beat the butter and sugar until pale, then add the eggs.\nFold in the flour and lemon zest.\nBake at 180C for 45 minutes.\nPour over the lemon juice mixed with sugar while warm.", half: true }],
      build: function (v, c) {
        req(c, [[v.name, "Recipe name"], [v.image, "Image URL"]]); urls(c, [[v.image, "Image URL"]]);
        var ing = PA.lines(v.ing), steps = PA.lines(v.steps), prep = numOr(v.prep) || 0, cook = numOr(v.cook) || 0, cal = numOr(v.cal);
        rec(c, [[ing.length ? "x" : "", "Ingredients"], [steps.length ? "x" : "", "Steps"], [v.author, "Author"], [prep + cook ? "x" : "", "Prep and cook time"], [v.yield, "Yield"]]);
        return { "@context": "https://schema.org", "@type": "Recipe", name: v.name, description: v.desc, image: v.image, author: v.author.trim() ? { "@type": "Person", name: v.author } : undefined, prepTime: dur(prep), cookTime: dur(cook), totalTime: dur(prep + cook), recipeYield: v.yield, recipeCategory: v.cat, recipeCuisine: v.cuisine, keywords: v.kw, nutrition: cal !== undefined ? { "@type": "NutritionInformation", calories: Math.round(cal) + " calories" } : undefined, recipeIngredient: ing, recipeInstructions: steps.map(function (s) { return { "@type": "HowToStep", text: s }; }) };
      },
      guideUpdated: "December 2026 against Google Search Central's Recipe structured data documentation and its documentation update of June 5, 2025",
      guide: {
        about: [
          "The Passive Array Recipe Schema Generator is a free tool, with no sign-up, that writes Recipe structured data: a JSON-LD script that gives search engines a dish's name, image, author, description, prep and cook times, yield, category, cuisine, keywords, calories, ingredients and steps. Fill in the form and the markup is rebuilt as you type, with a Copy button and a download as recipe-schema.html. Everything runs in your browser, so nothing you type is sent to a server.",
          "Google's Recipe documentation requires two properties, name and image, and says recipes with that markup can appear in Google Search results and Google Images. The Recipe Schema Generator fails the markup when the Recipe name or the Image URL is empty, warns when the Image URL is not a full address starting with https://, and lists Ingredients, Steps, Author, Prep and cook time and Yield as recommended when they are empty. Of the properties Google recommends, the generator writes all but three: aggregateRating, datePublished and video.",
          "The Recipe Schema Generator converts times to ISO 8601 durations. Prep time in minutes becomes prepTime, Cook time in minutes becomes cookTime, and their sum becomes totalTime, so 15 and 45 minutes give PT15M, PT45M and PT1H. Each line of Steps becomes its own HowToStep with a text property, the structure Google recommends over one block of text, and each line of Ingredients becomes one recipeIngredient entry. Calories per serving is written as NutritionInformation, such as 320 calories.",
        ],
        how: [
          "Enter the Recipe name as the name of the dish, the Author, a short Description and the Image URL of a photo of the finished dish. Google recommends several high-resolution images in 16x9, 4x3 and 1x1 aspect ratios, each at least 50,000 pixels when the width is multiplied by the height.",
          "Enter the Yield with the number of servings, such as 8 slices, and the Prep time in minutes and Cook time in minutes as whole numbers. Fill in both times, because Google asks for prepTime and cookTime to be used together, or for totalTime alone.",
          "Add the Category, such as Dessert, the Cuisine, such as British, and Keywords separated by commas. Google asks for keywords that are not already the category or the cuisine, so use words such as lemon or baking, not dessert or British.",
          "Enter the Calories per serving, then the Ingredients and the Steps, one per line. Write each step as an instruction only, without labels such as Step 1 or Directions, which Google asks you to leave out of the markup.",
          "Read the Checks list, copy the JSON-LD or download it, paste it into the recipe's own page, and test the live page with the Rich Result Eligibility Checker or the Schema Markup Validator in this toolkit.",
        ],
        sections: [
          {
            h: "What does the Recipe Schema Generator produce with its default example?",
            p: [
              "With its default inputs, the Recipe Schema Generator writes a Recipe for a lemon drizzle cake by a made-up author, Sam Carter, and the Checks list reports that all required properties are present, with no warnings. The image address is a placeholder on example.com, so replace every value before you publish. After the @context and @type lines, the script holds:",
            ],
            list: [
              "name: Lemon drizzle cake, with the description A soft sponge soaked in lemon syrup.",
              "image: https://example.com/img/lemon-cake.jpg, and author: a Person named Sam Carter.",
              "prepTime: PT15M, cookTime: PT45M and totalTime: PT1H.",
              "recipeYield: 8 slices, recipeCategory: Dessert, recipeCuisine: British, and keywords: lemon, cake, baking.",
              "nutrition: a NutritionInformation with calories set to 320 calories.",
              "recipeIngredient: five lines, from 225g butter to 2 lemons, and recipeInstructions: four HowToStep items, from beating the butter and sugar to pouring the lemon syrup over the warm cake.",
            ],
          },
          {
            h: "Which Recipe properties does Google require, and which rules apply to the rest?",
            p: ["Google's Recipe documentation requires only name, the name of the dish, and image, a photo of the completed dish. The other properties are recommended, and Google's guidelines add rules that the Recipe Schema Generator does not enforce for you:"],
            list: [
              "prepTime and cookTime go together, or totalTime is used alone. The generator leaves out a time of 0, so a recipe with only a Cook time gets cookTime and totalTime but no prepTime; fill in both times, or delete cookTime from the code.",
              "nutrition.calories is the number of calories in each serving, and when it is set, Google asks for recipeYield to include the number of servings, such as 8 servings or 8 slices.",
              "keywords should not repeat the recipeCategory or the recipeCuisine. Google gives dessert, American as an example of keywords to avoid.",
              "recipeInstructions works best as a list of HowToStep items, which the generator writes. Google tries to split plain text into steps, but recommends HowToStep.",
              "The image in Recipe markup does not change the image Google shows next to the text result. Google added that clarification to its Recipe documentation on June 5, 2025.",
            ],
          },
          {
            h: "What are the limits of the Recipe Schema Generator?",
            p: ["The Recipe Schema Generator writes one recipe from one form, and it cannot see your page. Limits:"],
            list: [
              "One image. Google recommends several images in different aspect ratios, so turn image into a list of URLs in the code by hand.",
              "No ratings, video or publication date. Add aggregateRating only for ratings from real visitors that are shown on the page, following Google's Review snippet guidelines; video and datePublished can also be added by hand.",
              "Total time is prep time plus cook time. Resting, chilling or rising time is not included, so edit totalTime in the code when the recipe has waiting time.",
              "Times are whole minutes. Decimals are rounded, and 60 minutes or more is written in hours and minutes, such as PT1H15M.",
              "No sections. Steps are one flat list, with no HowToSection groups for parts such as the cake and the icing, and no step names, images or URLs.",
              "No recipe carousel. Google's host carousel needs ItemList markup on a summary page that lists the recipes, which this generator does not write.",
            ],
          },
        ],
        faq: [
          ["Which properties does Google require for Recipe schema?", "Two: name, the name of the dish, and image, a photo of the finished dish. Google's Recipe documentation lists everything else as recommended, including author, prepTime, cookTime, totalTime, recipeYield, recipeIngredient, recipeInstructions, nutrition.calories, aggregateRating and video. The Recipe Schema Generator fails the markup only when the Recipe name or the Image URL is empty."],
          ["Can I add star ratings to Recipe schema?", "Yes, with an aggregateRating, when the ratings come from real visitors and the rating is visible on the page. Google's Recipe documentation says aggregateRating follows the Review snippet guidelines, which also rule out fake reviews and undisclosed incentivized reviews. The Recipe Schema Generator has no rating field, so add the aggregateRating object to the code by hand."],
          ["Should total time include resting or chilling time?", "Yes, when the recipe needs it. Schema.org defines totalTime as the total time required to perform the instructions, including the time to prepare the supplies. The Recipe Schema Generator sets totalTime to prep time plus cook time, so edit totalTime in the code when a recipe also needs time to rest, chill or rise."],
          ["Does Recipe schema need a video?", "No. Google's Recipe documentation lists video as recommended, not required, and asks that a video follow the Video structured data properties. The Recipe Schema Generator writes no video; the Video Schema Generator in this toolkit writes a VideoObject whose properties can be pasted into the recipe's video property."],
          ["Is Recipe still a Google rich result in 2026?", "Yes. As of December 2026, Recipe is listed in Google Search Central's search gallery, and its documentation says recipes can appear in Google Search results and Google Images. Several other features were retired in 2025 and 2026, including FAQ rich results, which Google stopped showing on May 7, 2026."],
        ],
      },
    }),
    gen({
      slug: "job-posting-schema-generator", name: "JobPosting Schema Generator",
      lead: "Generate JobPosting JSON-LD with salary, location or remote status, employment type and closing date, checked against Google's required properties. Free, no sign-up.",
      fields: [F("title", "Job title", "Leather Craftsperson"), { id: "etype", label: "Employment type", type: "select", half: true, value: "FULL_TIME", options: ["FULL_TIME", "PART_TIME", "CONTRACTOR", "TEMPORARY", "INTERN", "VOLUNTEER", "PER_DIEM", "OTHER"] }, { id: "desc", label: "Job description", hint: "full text; simple HTML is allowed", type: "textarea", rows: 3, value: "We are hiring an experienced craftsperson to cut, stitch and finish small leather goods in our Leeds studio." }, F("posted", "Date posted", "2026-03-01", { hint: "YYYY-MM-DD" }), F("valid", "Closing date", "2026-04-30", { hint: "YYYY-MM-DD" }), F("org", "Company name", "Northfield Leather"), F("orgurl", "Company website", "https://example.com/"), F("logo", "Company logo URL", ""), { id: "remote", label: "Fully remote job", type: "checkbox", value: false, half: true }, F("remotein", "Country applicants must be in", "", { hint: "remote jobs only" })].concat(ADDR, [F("min", "Salary from", "28000"), F("max", "Salary to", "34000"), F("cur", "Currency", "GBP"), { id: "unit", label: "Salary period", type: "select", half: true, value: "YEAR", options: ["HOUR", "DAY", "WEEK", "MONTH", "YEAR"] }]),
      build: function (v, c) {
        req(c, [[v.title, "Job title"], [v.desc, "Job description"], [v.posted, "Date posted"], [v.org, "Company name"]]); dates(c, [[v.posted, "Date posted"], [v.valid, "Closing date"]]); urls(c, [[v.orgurl, "Company website"], [v.logo, "Company logo URL"]]);
        if (v.remote) req(c, [[v.remotein, "Country applicants must be in", "Remote jobs must say where applicants may be based."]]); else req(c, [[v.city, "City"], [v.country, "Country code"]]);
        var min = numOr(v.min), max = numOr(v.max);
        if (min === undefined && max === undefined) c.push(["warn", "Salary is recommended."]);
        if (min !== undefined && max !== undefined && max < min) c.push(["fail", "The top of the salary range is below the bottom."]);
        rec(c, [[v.valid, "Closing date"]]);
        if (PA.words(v.desc).length < 15) c.push(["warn", "The description is very short. Google expects the full job description."]);
        return { "@context": "https://schema.org", "@type": "JobPosting", title: v.title, description: v.desc, datePosted: v.posted, validThrough: v.valid, employmentType: v.etype, hiringOrganization: { "@type": "Organization", name: v.org, sameAs: v.orgurl, logo: v.logo },
          jobLocationType: v.remote ? "TELECOMMUTE" : undefined, applicantLocationRequirements: v.remote && v.remotein.trim() ? { "@type": "Country", name: v.remotein } : undefined, jobLocation: v.remote ? undefined : { "@type": "Place", address: address(v) },
          baseSalary: min !== undefined || max !== undefined ? { "@type": "MonetaryAmount", currency: v.cur.trim().toUpperCase(), value: { "@type": "QuantitativeValue", minValue: min, maxValue: max, value: min !== undefined && max !== undefined ? undefined : (min !== undefined ? min : max), unitText: v.unit } } : undefined };
      },
      guideUpdated: "December 2026 against Google Search Central's job posting structured data documentation (last updated 2026-09-08)",
      guide: {
        about: [
          "The Passive Array JobPosting Schema Generator is a free tool, with no sign-up, that writes JobPosting structured data: a JSON-LD script that gives search engines a vacancy's title, description, posting and closing dates, employer, location or remote status, employment type and salary. Fill in the form and the markup is rebuilt as you type, with a Copy button and a download as job-posting-schema.html. Everything runs in your browser, so nothing you type is sent to a server.",
          "Google's job posting documentation requires five properties: datePosted, description, hiringOrganization, jobLocation and title. For a fully remote job, jobLocation can be replaced by applicantLocationRequirements, with jobLocationType set to TELECOMMUTE, and validThrough becomes required when a job has an expiration date. The generator fails the markup when the Job title, Job description, Date posted or Company name is missing, when City or Country code is missing for an on-site job, and when the applicant country is missing for a remote one.",
          "Valid markup makes a job page eligible for Google's job search experience in the regions Google lists, which include all of North America, Latin America and Sub-Saharan Africa and countries such as the United Kingdom, Germany, India and Japan. Google can still decide not to show a posting, and it applies separate job posting content policies on top of the markup rules.",
        ],
        how: [
          "Enter the Job title as the title of the job, not of the posting: Google says to leave out job codes, addresses, dates, salaries and company names. Then choose the Employment type.",
          "Paste the full Job description, with the responsibilities, qualifications, skills, working hours and experience required. Simple HTML paragraph and list tags are allowed, and the generator warns when the description is under 15 words.",
          "Enter Date posted and, if the job has one, the Closing date, both in the form YYYY-MM-DD. Leave the closing date empty only if the job never expires or you do not know when it will; Google says to leave validThrough out in that case.",
          "Enter the Company name, website and an optional logo. For an on-site job, enter the address with at least the City and the two-letter Country code. For a fully remote job, tick Fully remote job and enter the Country applicants must be in.",
          "Enter Salary from, Salary to, the Currency and the Salary period, read the Checks list, then copy or download the JSON-LD and paste it into the job's own page.",
        ],
        sections: [
          {
            h: "What does the JobPosting Schema Generator produce with its default example?",
            p: [
              "With its default inputs, the JobPosting Schema Generator writes a full-time JobPosting for a Leather Craftsperson, and the Checks list reports that all required properties are present. The defaults describe a made-up employer, so replace every value before you publish. The sample description has 18 words, which clears the generator's 15-word warning but is far shorter than a real job description should be. The script contains:",
            ],
            list: [
              "title: Leather Craftsperson, and employmentType: FULL_TIME.",
              "datePosted: 2026-03-01, and validThrough: 2026-04-30.",
              "hiringOrganization: an Organization named Northfield Leather, with sameAs https://example.com/.",
              "jobLocation: a Place with a PostalAddress of 12 Mill Lane, Leeds, West Yorkshire, LS1 4AB, GB.",
              "baseSalary: a MonetaryAmount in GBP with minValue 28000, maxValue 34000 and unitText YEAR.",
            ],
          },
          {
            h: "How do you mark up a remote job or a job that has been filled?",
            p: [
              "For a job done 100% remotely, Google's job posting documentation asks for jobLocationType set to TELECOMMUTE and at least one country in applicantLocationRequirements, with the description stating clearly that the job is fully remote. Jobs with only occasional remote work must not be marked as TELECOMMUTE. Ticking Fully remote job in the JobPosting Schema Generator writes TELECOMMUTE and the applicant country, and leaves out the street address.",
              "When a job is filled or closes, take it out of Google's listings promptly. Google lists three ways: a validThrough date in the past, a 404 or 410 status for the page, or removing the JobPosting markup, and it warns that failure to take timely action on expired jobs may result in a manual action. For job posting URLs, Google also recommends the Indexing API over sitemaps, because the Indexing API prompts Googlebot to crawl the page sooner.",
              "JobPosting markup belongs only on a page that contains a single job posting. Google says not to add it to pages that present a list of jobs, such as search results pages.",
            ],
          },
          {
            h: "What are the limits of the JobPosting Schema Generator?",
            p: ["The JobPosting Schema Generator writes one job at one address, and it cannot check the job page. Limits:"],
            list: [
              "Remote and on-site together. A job that can be done at an office or remotely needs jobLocation, TELECOMMUTE and applicantLocationRequirements together, as in Google's example, but the generator writes either the address or the remote fields, so add the other by hand.",
              "One employment type. Google accepts several values in a list, such as FULL_TIME and PART_TIME, so edit the code to add a second.",
              "One location and one applicant country. Add more Place or Country entries by hand.",
              "No identifier, directApply, education or experience fields. Add them by hand if you use them.",
              "The Company website is written as the organization's sameAs, as in Google's example, and the logo is not checked against Google's width to height ratio of 0.75 to 2.5.",
            ],
          },
        ],
        faq: [
          ["How do I mark up a remote job in JobPosting schema?", "Tick Fully remote job and enter the country applicants must be in. The JobPosting Schema Generator then writes jobLocationType TELECOMMUTE and an applicantLocationRequirements country instead of an address, which is what Google's job posting documentation asks for when a job is 100% remote. The job description should also say that the job is fully remote."],
          ["Is salary required in JobPosting schema?", "No. baseSalary is recommended, not required, in Google's job posting documentation, and it must be the actual base salary provided by the employer, not an estimate. The generator warns when both salary fields are empty and fails a range whose top is below its bottom."],
          ["Does a job posting need a closing date?", "Only if the job has one. Google requires validThrough for job postings that have an expiration date and says to leave it out when a job never expires or the expiry is unknown. The JobPosting Schema Generator lists the Closing date as recommended when it is empty."],
          ["Can one page list several jobs with JobPosting schema?", "No. Google says JobPosting markup must only be used on pages that contain a single job posting, and not on pages that present a list of jobs, such as search results. Give each vacancy its own page with its own markup."],
          ["What happens if I leave expired jobs marked up?", "Google warns that failing to take timely action on expired jobs may result in a manual action, and under a structured data manual action the markup on the page is ignored. Remove a filled job by setting validThrough to a past date, returning a 404 or 410 status, or removing the JobPosting markup."],
        ],
      },
    }),
    {
      slug: "json-ld-formatter", name: "JSON-LD Formatter and Syntax Checker", kind: "C",
      lead: "Pretty-print or minify JSON-LD and find syntax errors such as trailing commas, curly quotes and unbalanced brackets, then check @context and @type. Free, no sign-up.",
      fields: [{ id: "code", label: "JSON-LD", type: "textarea", rows: 9, value: '{"@context":"https://schema.org","@type":"Organization","name":"Northfield Leather","url":"https://example.com/","sameAs":["https://www.linkedin.com/company/example"]}' }, { id: "mode", label: "Output", type: "select", half: true, value: "pretty", options: [["pretty", "Pretty-print"], ["min", "Minify"]] }, { id: "wrap", label: "Wrap in a script tag", type: "checkbox", value: true, half: true }],
      run: function (v) {
        var raw = v.code.trim();
        if (!raw) return { note: "Paste JSON-LD to format it." };
        var src = raw.replace(/^<script[^>]*>\s*/i, "").replace(/\s*<\/script>\s*$/i, ""), j;
        try { j = JSON.parse(src); } catch (e) {
          var m = /position (\d+)/.exec(e.message), hints = [], pos = m ? +m[1] : -1;
          if (/,\s*[}\]]/.test(src)) hints.push(["fail", "There is a comma before a closing bracket. JSON does not allow trailing commas."]);
          if (/[“”‘’]/.test(src)) hints.push(["fail", "The code contains curly quotes. Replace them with straight double quotes."]);
          if (/(^|[{,]\s*)'[^']*'\s*:/.test(src) || /:\s*'[^']*'/.test(src)) hints.push(["fail", "Single quotes are used. JSON needs double quotes around names and text."]);
          if (/[{,]\s*[A-Za-z_@][\w@]*\s*:/.test(src)) hints.push(["fail", "A property name is not in double quotes."]);
          if (/\/\/|\/\*/.test(src.replace(/"(?:[^"\\]|\\.)*"/g, '""'))) hints.push(["fail", "Comments are not allowed in JSON."]);
          var open = (src.match(/[{\[]/g) || []).length, close = (src.match(/[}\]]/g) || []).length;
          if (open !== close) hints.push(["fail", "Brackets do not balance: " + open + " opening and " + close + " closing."]);
          var line = pos >= 0 ? src.slice(0, pos).split("\n").length : 0;
          return [{ verdict: ["bad", "Invalid JSON", e.message + (line ? " (line " + line + ")" : "")] }, hints.length ? { title: "Likely causes", checks: hints } : null, pos >= 0 ? { title: "Around the error", code: src.slice(Math.max(0, pos - 60), pos) + " <<< HERE >>> " + src.slice(pos, pos + 60) } : null];
        }
        var c = [], items = flat(j), txt = v.mode === "min" ? JSON.stringify(j) : JSON.stringify(j, null, 2);
        var ctxs = Array.isArray(j) ? j.map(function (x) { return x && x["@context"]; }) : [j && j["@context"]];
        c.push(ctxs.every(Boolean) ? (ctxs.every(function (x) { return typeof x !== "string" || /^https?:\/\/schema\.org\/?$/.test(x); }) ? ["pass", "@context is set."] : ["warn", "@context is \"" + ctxs[0] + "\". schema.org markup normally uses https://schema.org."]) : ["fail", "@context is missing.", "Add \"@context\": \"https://schema.org\" at the top level."]);
        var untyped = items.filter(function (x) { return !P.types(x).length; }).length;
        c.push(untyped ? ["fail", untyped + " top-level item(s) have no @type."] : ["pass", "Every top-level item has an @type: " + PA.uniq([].concat.apply([], items.map(P.types))).join(", ") + "."]);
        return [{ stats: [["Items", items.length], ["Before", PA.bytes(raw.length)], ["After", PA.bytes(txt.length)]] }, { verdict: ["ok", "Valid JSON", "The code parses without syntax errors."] }, { title: "Checks", checks: c }, { title: v.mode === "min" ? "Minified" : "Formatted", code: v.wrap ? '<script type="application/ld+json">\n' + txt + "\n</script>" : txt, download: "schema.json" }];
      },
      guideUpdated: "December 2026 against RFC 8259 (the JSON standard), Google Search Central's intro to structured data (last updated 2025-12-10) and Search Console Help on the Unparsable structured data report",
      guide: {
        about: [
          "The Passive Array JSON-LD Formatter and Syntax Checker is a free tool, with no sign-up, that reads a block of JSON-LD structured data, says whether it is valid JSON, and prints it again, either pretty-printed with two spaces of indentation per level or minified on one line. Paste the code with or without its script tag: the tool removes one surrounding script tag before parsing and, with Wrap in a script tag ticked, puts the tag back around the output. Everything runs in your browser, so nothing you paste is sent to a server.",
          "JSON-LD is JSON, so it follows the JSON grammar in RFC 8259: names and text values sit inside straight double quotation marks, members are separated by commas with no comma after the last one, and the grammar has no comments. One break in those rules makes the whole block unreadable. Search Console's Unparsable structured data report lists such blocks as critical errors and says the intended type of structured data could not be determined because of the parsing error.",
          "When the code parses, the JSON-LD Formatter runs the two checks every schema.org block needs: an @context at the top level, which should be https://schema.org, and an @type on every top-level item, including each item inside an @graph list. It does not check the properties of a type against Google's rules; the Schema Markup Validator in this toolkit does that.",
        ],
        how: [
          "Paste the JSON-LD into the box. A whole script element is fine, as long as it holds one block.",
          "Choose Output: Pretty-print for reading and editing, or Minify for the shortest copy on one line.",
          "Leave Wrap in a script tag ticked to get code ready to paste into a page, or untick it to get the bare JSON.",
          "Read the result. Valid code shows the item count, the size before and after, the two checks and the formatted code with a Copy button. Invalid code shows the parser's error message, a list of likely causes and the text around the error.",
          "Fix the code at the place shown and paste it again until it reads Valid JSON, then test the live page with the Schema Markup Validator in this toolkit.",
        ],
        sections: [
          {
            h: "What does the JSON-LD Formatter show for its default example?",
            p: [
              "The default input is a minified Organization block for a made-up shop called Northfield Leather, 167 characters long, with an @context, an @type, a name, a url and one sameAs link. The JSON-LD Formatter reports Valid JSON, 1 item, and two passed checks: @context is set, and every top-level item has an @type, here Organization.",
              "Pretty-printed, the same block grows to 196 characters, because each property moves to its own line with two spaces of indentation per level. Minified, it stays at 167 characters, since the input was already on one line. The Before and After figures count characters and show them as bytes, which is the same number for plain ASCII text.",
            ],
          },
          {
            h: "Which syntax errors break JSON-LD, and how does the checker find them?",
            p: [
              "Most broken JSON-LD comes from a handful of slips, and the JSON-LD Formatter names each one it detects under Likely causes when the code fails to parse. For example, a comma after the last property of the default block makes Chrome report Expected double-quoted property name at position 113, and the checker lists the trailing comma as the likely cause.",
              "The error message itself comes from the browser's own JSON parser, so its wording differs between Chrome, Firefox and Safari. When the message gives a character position, as Chrome's does, the tool adds the line number and shows up to 60 characters either side of the break, with a HERE marker at the exact spot. The likely causes it looks for:",
            ],
            list: [
              "A trailing comma before a closing brace or square bracket, often left after deleting the last property.",
              "Curly quotes, pasted from a word processor or a chat app, in place of straight double quotes.",
              "Single quotes around names or text values.",
              "A property name without quotes, such as name: in place of the quoted name.",
              "Comments written with two slashes or slash and star, which JSON does not allow.",
              "Unbalanced brackets: the tool counts the opening and closing braces and square brackets and reports both numbers.",
            ],
          },
          {
            h: "What are the limits of the JSON-LD Formatter?",
            p: ["The JSON-LD Formatter checks syntax and two basics, not meaning. Limits:"],
            list: [
              "One block at a time. Two script blocks pasted together fail to parse, so format them one by one.",
              "No property checks. A valid block can still miss the properties Google requires, use a misspelled type, or describe content that is not on the page. Use the Schema Markup Validator for those.",
              "Likely causes are pattern matches, not proof. A comma, quote or bracket inside a text value can trigger a hint that does not apply, so trust the parser's message first.",
              "The download is named schema.json even when the output is wrapped in a script tag; rename the file if you save the wrapped version.",
              "Formatting does not change the data. RFC 8259 treats whitespace outside strings as insignificant, so minified and pretty-printed copies carry the same structured data.",
            ],
          },
        ],
        faq: [
          ["Why did my schema stop working after I edited it?", "A syntax slip is the most common cause: a comma left after the last property, a curly quote pasted from a document, or a missing bracket. Any one of them makes the whole JSON-LD block invalid JSON, and Search Console's Unparsable structured data report then lists it as a critical error. Paste the block into the JSON-LD Formatter to see the error and its likely cause."],
          ["Should JSON-LD be minified?", "Minifying is optional. Whitespace between JSON tokens carries no data under RFC 8259, so a minified block and a pretty-printed block describe the same thing; the default example is 196 characters pretty-printed and 167 minified. Keep the formatted version in your source files, where it is easier to edit."],
          ["Does the JSON-LD Formatter validate the schema itself?", "No. The JSON-LD Formatter checks that the code is valid JSON, that @context is set, and that every top-level item has an @type. It does not check required or recommended properties for rich results; the Schema Markup Validator in this toolkit and Google's Rich Results Test do that."],
          ["Can JSON-LD contain comments?", "No. The JSON grammar in RFC 8259 has no comments, so comments written with two slashes or with slash and star make a JSON-LD block fail to parse. Keep notes in an HTML comment outside the script element instead."],
          ["Where does JSON-LD go on the page?", "Inside a script element with the type application/ld+json, in the head or the body of the HTML. Google's intro to structured data describes JSON-LD embedded this way and says Google can also read JSON-LD that JavaScript injects into the page."],
        ],
      },
    },
    {
      slug: "rich-snippet-preview", name: "Rich Snippet Preview", kind: "C",
      lead: "Preview how a search result could look with review stars, price, stock and a breadcrumb trail, with checks on title width and description length. Free, no sign-up.",
      fields: [F("title", "Page title", "Leather Bifold Wallet, Handmade in Leeds | Northfield", { half: false }), F("site", "Site name", "Northfield Leather"), F("crumb", "Breadcrumb", "https://example.com > Shop > Wallets"), F("desc", "Description", "Full grain leather wallet with six card slots and a slim profile. Hand stitched and built to last for years.", { half: false }), F("rating", "Rating", "4.7"), F("count", "Reviews", "38"), F("price", "Price", "$49.00"), F("stock", "Stock text", "In stock"), { id: "faq", label: "FAQ questions", hint: "optional, one per line", type: "textarea", rows: 2, value: "" }],
      run: function (v) {
        var e = PA.esc, rating = numOr(v.rating), parts = [], tw = PA.pixelWidth ? PA.pixelWidth(v.title, 20) : v.title.length * 10;
        if (rating !== undefined) parts.push(stars(rating) + ' <span>Rating: ' + e(String(rating)) + (v.count.trim() ? " &middot; " + e(v.count.trim()) + " reviews" : "") + "</span>");
        if (v.price.trim()) parts.push(e(v.price.trim()));
        if (v.stock.trim()) parts.push(e(v.stock.trim()));
        var faq = PA.lines(v.faq).slice(0, 4);
        var html = '<div style="max-width:600px;font-family:Arial,sans-serif;background:#fff;color:#202124;padding:16px 18px;border:1px solid #e3e3e3;border-radius:10px">' +
          '<div style="font-size:14px;color:#202124">' + e(v.site.trim() || "Site name") + '</div><div style="font-size:12px;color:#4d5156;margin-bottom:6px">' + e(v.crumb.trim().replace(/\s*>\s*/g, " › ")) + "</div>" +
          '<div style="font-size:20px;line-height:1.3;color:#1a0dab;margin-bottom:4px">' + e(v.title.trim() || "Page title") + "</div>" +
          '<div style="font-size:14px;line-height:1.58;color:#4d5156">' + e(v.desc.trim().length > 160 ? v.desc.trim().slice(0, 157) + "..." : v.desc.trim()) + "</div>" +
          (parts.length ? '<div style="font-size:14px;color:#70757a;margin-top:6px">' + parts.join(" &middot; ") + "</div>" : "") +
          faq.map(function (q) { return '<div style="font-size:14px;color:#202124;border-top:1px solid #ebebeb;margin-top:8px;padding-top:8px;display:flex;justify-content:space-between"><span>' + e(q) + '</span><span style="color:#70757a">&#8964;</span></div>'; }).join("") + "</div>";
        var c = [];
        c.push(tw > 580 ? ["warn", "The title is about " + Math.round(tw) + " pixels wide and is likely to be cut off at around 580."] : ["pass", "The title fits the usual width limit."]);
        c.push(v.desc.trim().length > 160 ? ["warn", "The description is " + v.desc.trim().length + " characters and is shown shortened here."] : ["pass", "The description fits in about 160 characters."]);
        if (rating !== undefined) c.push(["info", "Stars need Review or AggregateRating markup for a supported item type, with ratings visible on the page."]);
        if (v.price.trim()) c.push(["info", "Price and stock come from an Offer inside Product markup."]);
        if (faq.length) c.push(["info", "Google removed FAQ rich results from Google Search on May 7, 2026, so the questions are shown here only as an illustration."]);
        return [{ title: "Preview", html: html }, { title: "Notes", checks: c }, { note: "An illustration of the layout, not a copy of any search engine's page. Real results vary by device and query, and the search engine decides which extras to show." }];
      },
      guideUpdated: "December 2026 against Google Search Central's title link, snippet, product snippet, review snippet and breadcrumb documentation",
      guide: {
        about: [
          "The Passive Array Rich Snippet Preview is a free tool, with no sign-up, that draws a mock-up of a search result with the extras that structured data can add: star ratings with a review count, a price, a stock line and a breadcrumb trail under the site name. A rich snippet is an ordinary search result with that added detail. Type in the fields and the preview is redrawn as you type. Everything runs in your browser, so nothing you type is sent to a server.",
          "The Rich Snippet Preview reads no markup and fetches no page. The tool is built for the planning stage, so a client or a colleague can see what structured data is for before any code is written. Under the preview, the Notes list checks the title width and the description length, and says which structured data each extra needs.",
          "The title width is estimated in pixels for Arial at 20 pixels, and the Notes list warns when the title is wider than about 580 pixels. A description longer than 160 characters is cut to 157 characters plus three dots, with a warning. Both numbers are rules of thumb: Google's documentation sets no length limit for titles or meta descriptions, and says both are truncated in Google Search results as needed, typically to fit the device width.",
        ],
        how: [
          "Enter the Page title as it appears in the page's title element, and the Site name as you want it to show above the result.",
          "Enter the Breadcrumb as a path with a greater-than sign between levels, as in the default example; the preview shows each sign as an arrow.",
          "Enter the Description, the meta description you plan to use.",
          "Enter the Rating, such as 4.7, the number of Reviews, the Price with its currency symbol and the Stock text, such as In stock. Leave a field empty to hide that extra.",
          "Read the Notes list, shorten the title or the description until both pass, then add the structured data each extra needs with the generators in this toolkit.",
        ],
        sections: [
          {
            h: "What does the Rich Snippet Preview show with its default example?",
            p: ["With its default inputs, the Rich Snippet Preview draws a listing for a made-up wallet shop, and the Notes list reports that the title fits the usual width limit and that the description fits in about 160 characters. From top to bottom, the preview shows:"],
            list: [
              "The site name, Northfield Leather, and the breadcrumb https://example.com › Shop › Wallets.",
              "The title, Leather Bifold Wallet, Handmade in Leeds | Northfield, in blue.",
              "The description, Full grain leather wallet with six card slots and a slim profile. Hand stitched and built to last for years.",
              "A line with four full stars and a half star, Rating: 4.7 and 38 reviews, the price $49.00 and In stock. Stars are rounded to the nearest half, so 4.7 is drawn as four and a half stars.",
              "Two info notes: stars need Review or AggregateRating markup for a supported item type, with ratings visible on the page, and price and stock come from an Offer inside Product markup.",
            ],
          },
          {
            h: "Which structured data does each rich snippet extra need?",
            p: ["Each extra in the Rich Snippet Preview comes from a different kind of structured data, and each has its own Google Search Central documentation:"],
            list: [
              "Stars and a review count: Review or AggregateRating markup for an item type Google supports, such as Product, Recipe, Course, Book or SoftwareApplication, with the ratings visible on the page. The Review Schema Generator in this toolkit writes it.",
              "Price and stock: an Offer with price, priceCurrency and availability inside Product markup. Google's product snippet documentation says a product snippet can show ratings, review information, price and availability. The Product Schema Generator writes it.",
              "Breadcrumb trail: BreadcrumbList markup. Google's breadcrumb documentation lists the feature as available on desktop in all regions and languages where Google Search is available. The Breadcrumb Schema Generator writes it.",
              "FAQ questions: none. Google stopped showing FAQ rich results in Google Search on May 7, 2026, so the FAQ questions field draws up to four questions only as an illustration, with a note saying so.",
            ],
          },
          {
            h: "How accurate is the Rich Snippet Preview?",
            p: [
              "The Rich Snippet Preview is an illustration of the layout, not a copy of any search engine's page. Fonts, spacing and features differ between phones and desktops and change over time, and the search engine decides which extras to show for each query. The preview also leaves out parts of a real result, such as the favicon, a date, image thumbnails and sitelinks.",
              "Three things in a real result are outside any preview's control. Google's general structured data guidelines say structured data enables a feature to be present but does not guarantee that it will be present. Google's title link documentation says Google may generate a title link from anchors, on-page text or other sources when it detects a problem with the title element. Google's snippet documentation says Google builds snippets mainly from the page content, and uses the meta description when it gives a more accurate description of the page.",
            ],
          },
        ],
        faq: [
          ["How do I get star ratings in my search result?", "Add Review or AggregateRating markup for an item type Google supports, such as Product, Recipe, Course, Book or SoftwareApplication, based on genuine reviews that are shown on the page. Google's Review snippet documentation says pages where a LocalBusiness or Organization controls the reviews about itself are ineligible for stars, so a company's testimonials about itself do not qualify."],
          ["Is the Rich Snippet Preview exact?", "No. The Rich Snippet Preview is a mock-up with approximate fonts and widths, and real results differ between phones and desktops and between queries. Google's Rich Results Test shows a preview for some result types from real markup, although Google says it does not guarantee that the result will look exactly as shown."],
          ["How long can a title be before Google cuts it off?", "There is no fixed length. Google's title link documentation says there is no limit on how long a title element can be, and that the title link is truncated as needed, typically to fit the device width. The Rich Snippet Preview warns above about 580 pixels as a rule of thumb, so keep the words that matter most at the start of the title."],
          ["How long should a meta description be?", "Google sets no limit. Google's snippet documentation says there is no limit on how long a meta description can be, and that the snippet is truncated as needed, typically to fit the device width. The Rich Snippet Preview cuts descriptions longer than 160 characters as a rule of thumb, which keeps the main point inside what most results show."],
          ["Can the Rich Snippet Preview show FAQ questions under my result?", "Only as an illustration. Google stopped showing FAQ rich results in Google Search on May 7, 2026, for every site. The Rich Snippet Preview still draws up to four lines from the FAQ questions field, with a note saying the questions are shown only as an illustration, so leave the field empty for a realistic preview."],
        ],
      },
    },
  ]);

  /* "Mo-Fr 09:00-17:30" lines -> OpeningHoursSpecification[] (shared with the local category via PA.hoursSpec) */
  function hoursSpec(text, c) {
    var D = { mo: "Monday", tu: "Tuesday", we: "Wednesday", th: "Thursday", fr: "Friday", sa: "Saturday", su: "Sunday" }, order = Object.keys(D), out = [];
    PA.lines(text).forEach(function (line) {
      var m = line.match(/^(.+?)\s+(\d{1,2})[:.]?(\d{2})?\s*(?:-|to)\s*(\d{1,2})[:.]?(\d{2})?$/i), closed = /^(.+?)\s+closed$/i.exec(line);
      if (!m && !closed) { if (c) c.push(["fail", "Could not read the hours line \"" + line.slice(0, 50) + "\".", "Use the form Mo-Fr 09:00-17:30."]); return; }
      var days = [], bad = false;
      (m || closed)[1].split(/\s*,\s*/).forEach(function (part) {
        var r = part.toLowerCase().split(/\s*-\s*/).map(function (x) { return x.slice(0, 2); }), a = order.indexOf(r[0]), b = r.length > 1 ? order.indexOf(r[1]) : a;
        if (a < 0 || b < 0) { bad = true; return; }
        for (var i = a; ; i = (i + 1) % 7) { days.push(D[order[i]]); if (i === b) break; }
      });
      if (bad || !days.length) { if (c) c.push(["fail", "Could not read the days in \"" + line.slice(0, 50) + "\".", "Use two-letter days: Mo Tu We Th Fr Sa Su."]); return; }
      var pad = function (h, mm) { return ("0" + h).slice(-2) + ":" + (mm || "00"); };
      out.push(closed ? { "@type": "OpeningHoursSpecification", dayOfWeek: days, opens: "00:00", closes: "00:00" } : { "@type": "OpeningHoursSpecification", dayOfWeek: days, opens: pad(m[2], m[3]), closes: pad(m[4], m[5]) });
    });
    return out;
  }
  PA.hoursSpec = hoursSpec;
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
