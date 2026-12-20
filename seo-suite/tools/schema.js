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
      lead: "Check the JSON-LD on a page or in pasted code for syntax errors and for the properties Google requires for rich results.",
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
      guideUpdated: "December 2026 against Google Search Central documentation on structured data (the introduction, the general guidelines and the testing tools page), the Search Central documentation changelog and the schema.org vocabulary",
      guideSources: [
        { name: "Google Search Central: Intro to structured data", url: "https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data" },
        { name: "Google Search Central: General structured data guidelines", url: "https://developers.google.com/search/docs/appearance/structured-data/sd-policies" },
        { name: "Schema.org vocabulary", url: "https://schema.org/docs/full.html" },
      ],
      guide: {
        about: [
          "A schema validator reads structured data and tells you whether it is well formed and complete. Enter a page URL, or paste JSON-LD into the second box, and press Validate. Pasted code takes priority: whenever that box holds anything, the URL is ignored. You get four counts (items, errors, warnings and JSON-LD blocks), a one line verdict, and a list of checks for every item found.",
          "The checks run in two layers. Syntax comes first: a block that is not valid JSON is reported with the parser's own message, and pasted code whose top-level object has no @context is flagged. Then each item is matched by its @type to a rule set written from Google's structured data documentation. There are rules for 24 types, among them Product, Article, Event, Recipe, LocalBusiness, BreadcrumbList, VideoObject, JobPosting and FAQPage, and common subtypes such as BlogPosting, NewsArticle or Restaurant are checked against the rules of their parent type.",
          "Google's introduction to structured data says you must include all the required properties for an object to be eligible for enhanced display in Search, and its general guidelines add that Google does not guarantee your structured data will show up even when the page is marked up correctly. A clean result here therefore means the markup is complete by those rules. It does not mean a rich result will appear.",
        ],
        how: [
          "Type the address into Page URL, or paste one or more script blocks, or bare JSON, into Or paste JSON-LD. Several script blocks can be pasted together; each is parsed on its own and numbered.",
          "Press Validate. For a URL, the page is fetched by our server and only the HTML it sends back is read, so markup injected later by JavaScript or a tag manager is not seen.",
          "Check the counts and the verdict, then work down the numbered items. Fix every failing line before you spend time on warnings.",
          "Paste the corrected markup into the box and validate again until the Errors count reaches zero.",
          "When the live page is clean here, confirm it in Google's Rich Results Test, which is what the note under the results recommends for important pages.",
        ],
        sections: [
          {
            h: "How to read the validation results",
            p: [
              "Items counts the top-level objects that were found. A block using @graph contributes each object in the graph as its own item, while nested objects, such as an Offer inside a Product or a PostalAddress inside a LocalBusiness, are checked as part of their parent. Errors adds up every failing check plus every syntax problem. Warnings counts warning lines: one per item that lacks recommended properties, however many are missing, plus softer format concerns such as an image address that is not a full URL.",
              "The verdict has four forms. Valid means no errors and no warnings. Valid, with warnings means nothing required is missing but recommended properties could be added. Errors gives the number of failures to fix. No JSON-LD means nothing was found; on a URL check that usually means the markup is added by a script after the page loads, which this check cannot see.",
              "Each item's heading shows its number, its type and, in brackets, the Google rich result its rules were written for. Read the bracket as the source of the rules, not as a promise that Google will show it. HowTo, Dataset and FAQPage items get no bracket: Google retired HowTo results in 2023, says Dataset markup is used by Dataset Search rather than Google Search, and, according to its Search Central changelog, stopped showing FAQ rich results on May 7, 2026, so a FAQPage item can pass every check and still produce nothing visible in Google. A note under the item says so.",
              "A type with no rule set gets an information line saying no Google rich result uses it. The tool does not look the type up in the schema.org vocabulary, so a misspelling such as Prodcut or product also lands here. Check spelling and capital letters before deciding the type is simply unsupported.",
            ],
          },
          {
            h: "Common errors and how to fix them",
            p: ["These are the messages you are most likely to see, with the fix for each. Property names are matched exactly, capital letters included, so dateModified and datemodified are different properties."],
            list: [
              "Block is not valid JSON: look for a trailing comma after the last property, a missing comma between two properties, curly quotes pasted from a word processor, or a double quote inside a text value that is not escaped with a backslash.",
              "Block has no @context: add \"@context\": \"https://schema.org\" as the first property of the top-level object.",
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
            h: "This validator, the Rich Results Test and the schema.org validator",
            p: [
              "This tool is quick, works on code you have not published yet, and explains each problem in plain words. It reads JSON-LD only, applies Google's required and recommended properties for the 24 types it knows, and does not render JavaScript. It also does not check that every property name exists in schema.org, so a misspelled recommended property simply shows as missing.",
              "Google's own testing tools page describes the Rich Results Test as the official Google tool for seeing which Google rich results your structured data can generate, and Google recommends starting with it. It is the final word on Google eligibility for features Google still shows.",
              "The same page describes the Schema Markup Validator at validator.schema.org as checking all schema.org based structured data embedded in web pages, without Google feature specific warnings. Use it for vocabulary questions and for types Google has no feature for. Google's introduction also says to rely on Search Central documentation as definitive for Google Search behaviour, since schema.org lists properties that Google does not need.",
            ],
          },
        ],
        faq: [
          ["What is the difference between required and recommended properties?", "Google says all required properties must be present for an item to be eligible for an enhanced result. Recommended properties can help, but Google advises supplying fewer complete and accurate recommended properties rather than filling every field with incomplete or inaccurate data."],
          ["My markup is valid. Why is there no rich result?", "Google states that it does not guarantee structured data will show up even when it is correct. The feature may also have been retired, as FAQ and HowTo results have been. Check that the markup describes content visible on the page and that the page is not blocked by robots.txt or noindex, which Google's guidelines both ask for."],
          ["Does this check microdata or RDFa?", "No, it validates JSON-LD only. Google supports all three formats and recommends JSON-LD. To see microdata and RDFa on a page, use the Schema Markup Extractor; to move microdata to JSON-LD, use the Microdata to JSON-LD Converter, then validate the result here."],
          ["Why does the validator find no JSON-LD when my plugin adds schema?", "On a URL check only the HTML sent by the server is read. If a plugin, theme script or tag manager inserts the markup after the page loads, it is not in that HTML. Copy the rendered script from your browser's developer tools, paste it into the second box and validate it there."],
          ["Can I validate a page's whole @graph at once?", "Yes. Every object in an @graph array is pulled out and checked as its own numbered item, whether the graph comes from a URL or from pasted code, so one Validate covers the Organization, WebSite, WebPage and BreadcrumbList that many site builders put in a single block."],
        ],
      },
    },
    {
      slug: "schema-extractor", name: "Schema Markup Extractor", kind: "F", button: "Extract schema",
      lead: "List every structured data block on a page: JSON-LD items with their types and properties, plus any microdata and RDFa.",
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
      guide: {
        about: [
          "This tool pulls the structured data out of any page so you can read it. It lists each JSON-LD item with its type and property names, shows the full code of each, and reports microdata and RDFa found in the HTML. Use it to see what a competitor marks up, to confirm a plugin is producing what you expect, or to copy a working example.",
          "It reads the HTML the server sends. Markup that a tag manager or script injects after the page loads will not appear, which is itself worth knowing: search engines have to render the page to see that markup.",
        ],
        faq: [
          ["What are JSON-LD, microdata and RDFa?", "Three ways to write the same schema.org vocabulary. JSON-LD sits in a script tag apart from the content. Microdata and RDFa are attributes added to the visible HTML."],
          ["Why does the page show duplicate items?", "Often a theme and a plugin each add their own markup. Duplicates with conflicting values can confuse search engines, so keep one source per type."],
          ["Can I copy another site's schema?", "You can copy the structure. The values must describe your own page truthfully, or the markup breaks Google's guidelines."],
        ],
      },
    },
    {
      slug: "rich-result-eligibility-checker", name: "Rich Result Eligibility Checker", kind: "F", button: "Check eligibility",
      lead: "See which Google rich results a page's structured data can qualify for, and which required properties are holding it back.",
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
      guide: {
        about: [
          "A rich result is a search listing with something extra: review stars, a price, a breadcrumb trail, an event date, a recipe photo. Google builds them from structured data, and each one has its own list of required properties. This checker reads a page's JSON-LD, matches every item to the rich result it could produce, and tells you whether the requirements are met.",
          "It also flags markup that no longer earns anything visible. Google has retired or restricted several rich result types over the years, so a perfectly valid block can be eligible for nothing.",
        ],
        faq: [
          ["Which schema types give rich results?", "Among the common ones: Product, Review, Recipe, Event, Article, Breadcrumb, Video, Job posting, Local business and Organization. Google's search gallery documentation has the current list."],
          ["Does FAQ schema still work?", "Not in Google: the FAQ rich result was removed from Google Search on May 7, 2026, for every site. The markup is still valid schema.org vocabulary and can stay, but it will not bring back the expanded listing."],
          ["How long until a rich result appears?", "After Google recrawls the page, which can take days or weeks. Search Console's enhancement reports show what Google has detected."],
        ],
      },
    },
    {
      slug: "microdata-to-json-ld-converter", name: "Microdata to JSON-LD Converter", kind: "C",
      lead: "Convert HTML microdata (itemscope, itemtype, itemprop) into the equivalent JSON-LD script.",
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
      guide: {
        about: [
          "Microdata writes structured data as attributes spread through the visible HTML. It works, but it ties the markup to the page layout, so a template change can silently break it. JSON-LD holds the same information in one script block that is independent of the layout, and it is the format Google recommends. This converter reads microdata and writes the equivalent JSON-LD.",
          "Paste the HTML fragment that carries the itemscope attributes. Nested items, such as an Offer inside a Product, become nested objects, and repeated properties become arrays.",
        ],
        faq: [
          ["Is JSON-LD better than microdata for SEO?", "Search engines read both and treat them equally. JSON-LD is easier to maintain and less likely to break, which is why Google recommends it."],
          ["Should I keep both formats on the page?", "No. Two descriptions of the same item can disagree. Move to JSON-LD and remove the microdata attributes."],
          ["Why are some values wrong after converting?", "Microdata takes a value from the element's text unless it is a link, image, meta or time element. Text with extra words, such as a price with a label, carries over as written and needs tidying."],
        ],
      },
    },
    gen({
      slug: "faq-schema-generator", name: "FAQ Schema Generator",
      lead: "Create FAQPage JSON-LD from your questions and answers, ready to paste into a page.",
      fields: [{ id: "qa", label: "Questions and answers", hint: "question on one line, answer on the next, blank line between pairs", type: "textarea", rows: 9, value: "How long does delivery take?\nOrders ship within two working days and arrive in three to five days.\n\nCan I return an item?\nYes. Returns are accepted within 30 days of delivery." }],
      note: "Google no longer shows FAQ rich results (removed May 7, 2026). The markup still describes the page's questions and answers to any system that reads schema.org.",
      build: function (v, c) {
        var pairs = v.qa.split(/\n\s*\n/).map(function (b) { var l = PA.lines(b); return { q: l[0] || "", a: l.slice(1).join(" ") }; }).filter(function (p) { return p.q; });
        if (!pairs.length) return null;
        pairs.forEach(function (p, i) { if (!p.a) c.push(["fail", "Question " + (i + 1) + " has no answer.", "Put the answer on the line after the question."]); });
        if (pairs.length < 2) c.push(["info", "Only one question. A FAQ normally has at least two."]);
        return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: pairs.map(function (p) { return { "@type": "Question", name: p.q, acceptedAnswer: { "@type": "Answer", text: p.a } }; }) };
      },
      guideUpdated: "December 2026 against the Google Search Central documentation changelog (FAQ rich result deprecation, May and June 2026), the Search Central blog post on HowTo and FAQ changes (August 2023), Google's structured data general guidelines and Q&A page documentation, and the schema.org FAQPage and QAPage definitions",
      guide: {
        about: [
          "An FAQ schema generator turns a list of questions and answers into FAQPage structured data: a JSON-LD script that labels each question and its answer using the schema.org vocabulary. Type a question on one line, put its answer on the line below, leave a blank line, and start the next pair. The markup is rebuilt under the box as you type, with a Copy button and a download.",
          "Know what it will not do in Google before you add it. In August 2023 Google limited FAQ rich results to well-known, authoritative government and health websites. Its Search Central changelog then announced that the feature would no longer appear in Google Search starting May 7, 2026, and in June 2026 Google removed the FAQ rich result documentation, stating that the feature is no longer shown in Google Search results. No site, government or otherwise, now gets the expandable list of questions under its Google listing.",
          "FAQPage itself is still a valid schema.org type, defined there as a web page presenting one or more frequently asked questions. When Google cut back FAQ results in 2023, its announcement said there was no need to proactively remove the markup, and that structured data which is not used does not cause problems for Search, though it has no visible effect. The case for adding it today is modest: it gives software that reads schema.org markup an unambiguous copy of your questions and answers, at almost no cost.",
        ],
        how: [
          "Replace the sample in the Questions and answers box with your own pairs: the question on its first line, the answer on the line or lines after it, then one blank line before the next question.",
          "Keep blank lines out of the middle of an answer. A blank line always starts a new pair, so a two paragraph answer would be cut in half and its second paragraph read as a new question. Lines inside one block after the question are joined into a single answer, separated by spaces.",
          "Read the Checks list. It names any question that has no answer and points out when there is only one question; when every question has an answer it reports that all required properties are present.",
          "Copy the JSON-LD with the Copy button, or download it as faq-schema.html, and paste the script into the page's HTML, in the head or the body.",
          "Once the page is live, run its address through the Schema Markup Validator in this toolkit, which reads the JSON-LD your server sends and fails any question that lacks a name or answer text.",
        ],
        sections: [
          {
            h: "What changed for FAQ rich results, and what is left",
            p: [
              "The change happened in two steps. The first, announced on the Search Central blog in August 2023, kept the FAQ result only for well-known, authoritative government and health sites and stopped showing it regularly for everyone else. The second, recorded in the Search Central changelog in May 2026, removed it for all sites from May 7, 2026; a June 2026 entry says the documentation was taken down because the feature is no longer shown.",
              "Older advice, including notes in some SEO tools, still says FAQ results appear for government and health sites. That describes the 2023 rule, which the 2026 removal replaced. If a client or colleague asks why their FAQ dropdowns disappeared from Google, this is the reason, and no change to the markup will bring them back.",
              "What remains is the vocabulary. FAQPage, Question and Answer are defined by schema.org, not by Google, and they keep working as a label. Treat the markup as tidy housekeeping for a page that genuinely is a list of questions, not as a route to more clicks.",
            ],
          },
          {
            h: "Writing questions and answers that hold up",
            p: [
              "Google's general structured data guidelines say not to mark up content that is not visible to readers of the page, and that structured data must be a true representation of the page content. Those rules apply to every type, so copy each question and answer from the page word for word, or write them here first and publish the same text on the page.",
              "Write the answer so it stands on its own. Put the direct answer in the first sentence, then the detail, and avoid replies such as see above or click here that only make sense next to the rest of the page. When you later edit the visible FAQ, regenerate the markup so the two never drift apart.",
              "Match the type to the page. Google's Q&A page documentation says QAPage is for a page focused on a single question where users can submit answers, such as a forum thread, and lists an FAQ page written by the site itself as a case where QAPage must not be used. A support page with several questions answered by you is an FAQPage; a community thread with one question and many replies is a QAPage.",
            ],
          },
          {
            h: "Generator, validator or Rich Results Test?",
            p: [
              "This generator writes markup and checks only what it builds: that each question has an answer and that there is more than one question. To test markup that is already on a page, or code written by a plugin, use the Schema Markup Validator in this toolkit, which reads every JSON-LD block, reports syntax errors and checks each FAQ question for a name and answer text.",
              "Google describes its Rich Results Test as the tool for seeing which Google rich results your structured data can generate. Since Google no longer generates an FAQ result, that test is not the right yardstick for FAQPage markup. The schema.org Schema Markup Validator at validator.schema.org, which Google describes as validating schema.org structured data without Google feature specific warnings, is the better outside check.",
            ],
          },
        ],
        faq: [
          ["Is FAQ schema still worth adding?", "Not for Google's search results: the FAQ rich result has not appeared in Google Search since May 7, 2026, for any site. Add it if you want your questions and answers labelled in a standard vocabulary for other software, and leave it out if your only goal was the expanded listing."],
          ["Do the questions need to be visible on the page?", "Yes. Google's general structured data guidelines say not to mark up content that readers cannot see and that the markup must truly represent the page. Every question and answer in the JSON-LD should appear on the page in the same words."],
          ["Can I use FAQ schema on a forum or product Q&A page?", "No. FAQPage is for questions the site itself answers. Google's documentation reserves QAPage for a page built around a single question where users can submit answers, and says an FAQ written by the site must not use QAPage."],
          ["Should I remove FAQ markup I already have?", "You do not have to. Google's 2023 announcement said there was no need to proactively remove it and that unused structured data does not cause problems for Search. If you keep it, keep it accurate: update the markup whenever the visible questions change."],
          ["Why does the check say a question has no answer?", "The tool reads the first line of each block as the question and every following line in that block as the answer. A blank line between a question and its answer splits them into two blocks: the question is left with no answer, and the answer is read as a question of its own. Remove that blank line and the check clears."],
        ],
      },
    }),
    gen({
      slug: "howto-schema-generator", name: "HowTo Schema Generator",
      lead: "Build HowTo JSON-LD with steps, tools, supplies and total time from a simple list.",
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
      guide: {
        about: [
          "HowTo markup describes a set of instructions: the steps in order, the tools and supplies needed, and how long the task takes. This generator builds it from plain lists.",
          "Google removed HowTo rich results from search in 2023, on both mobile and desktop. The schema.org type still exists and is still valid, so other search engines and AI systems can read it, but it will not add step previews to a Google listing.",
        ],
        faq: [
          ["Does HowTo schema still show in Google?", "No. Google stopped showing HowTo rich results in September 2023."],
          ["Is there any reason to keep it?", "It gives machines an unambiguous version of your steps, and it costs nothing to leave in place. It should not be a priority."],
          ["Should a recipe use HowTo?", "No. Use Recipe markup for food and drink, which has its own rich result."],
        ],
      },
    }),
    gen({
      slug: "local-business-schema-generator", name: "LocalBusiness Schema Generator",
      lead: "Generate LocalBusiness JSON-LD with address, phone, opening hours, map coordinates and service area.",
      fields: [{ id: "type", label: "Business type", type: "select", half: true, value: "LocalBusiness", options: LB_TYPES }, F("name", "Business name", "Northfield Leather"), F("url", "Website", "https://example.com/"), F("phone", "Phone", "+44 113 496 0000"), F("image", "Image URL", "https://example.com/shop.jpg"), F("price", "Price range", "$$")].concat(ADDR, [F("lat", "Latitude", "53.7997"), F("lng", "Longitude", "-1.5492"),
        { id: "hours", label: "Opening hours", hint: "one per line: days then times, e.g. Mo-Fr 09:00-17:30", type: "textarea", rows: 3, value: "Mo-Fr 09:00-17:30\nSa 10:00-16:00", half: true }, { id: "area", label: "Areas served", hint: "optional, one per line", type: "textarea", rows: 3, value: "", half: true }]),
      build: function (v, c) {
        req(c, [[v.name, "Business name"], [v.street, "Street address"], [v.city, "City"]]); rec(c, [[v.phone, "Phone"], [v.url, "Website"], [v.postal, "Postal code"], [v.country, "Country code"], [v.image, "Image URL"]]); urls(c, [[v.url, "Website"], [v.image, "Image URL"]]);
        var hours = hoursSpec(v.hours, c), lat = numOr(v.lat), lng = numOr(v.lng);
        if ((v.lat.trim() || v.lng.trim()) && (lat === undefined || lng === undefined || Math.abs(lat) > 90 || Math.abs(lng) > 180)) c.push(["fail", "Latitude must be between -90 and 90 and longitude between -180 and 180."]);
        return { "@context": "https://schema.org", "@type": v.type, name: v.name, url: v.url, telephone: v.phone, image: v.image, priceRange: v.price, address: address(v), geo: lat !== undefined && lng !== undefined ? { "@type": "GeoCoordinates", latitude: lat, longitude: lng } : undefined, openingHoursSpecification: hours, areaServed: PA.lines(v.area) };
      },
      guide: {
        about: [
          "LocalBusiness markup gives search engines the facts about a physical business in a form they can trust: its name, address, phone number, opening hours and location on the map. This generator writes the JSON-LD for you. Choose the most specific business type available, since Dentist or Restaurant says more than the generic LocalBusiness.",
          "The details must match what is on the page and on your Google Business Profile. Consistent name, address and phone across the web is one of the basic signals local search relies on.",
        ],
        faq: [
          ["Which page should carry LocalBusiness schema?", "The home page for a single-location business, or each location's own page when there are several. Do not repeat the same block on every page."],
          ["Does it improve local rankings?", "It is not a direct ranking factor. It helps search engines read your details accurately and can support the knowledge panel."],
          ["What if I serve customers at their location?", "List the towns or regions in Areas served. If you have no public premises, you can omit the street address from your Business Profile, but the markup works best with a real address."],
        ],
      },
    }),
    gen({
      slug: "product-schema-generator", name: "Product Schema Generator",
      lead: "Create Product JSON-LD with price, availability, brand and review ratings for rich results.",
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
      guide: {
        about: [
          "Product markup lets a search listing show the price, stock status and review stars for an item. This generator builds the JSON-LD from a short form: name, image, brand, an offer with price and currency, and optionally an aggregate rating.",
          "Google requires the product name plus at least one of an offer, a review or an aggregate rating. The rating must come from real reviews shown on that page; marking up ratings that visitors cannot see is against Google's guidelines and can lead to a manual action.",
        ],
        faq: [
          ["Can I add review stars without reviews on the page?", "No. The rating and review count in the markup must match genuine reviews visible on the same page."],
          ["What is the difference between product snippets and merchant listings?", "Product snippets suit any page about a product, including reviews. Merchant listings are for pages where the item can be bought and need more detail such as shipping and returns."],
          ["Do I need a GTIN?", "It is optional but helps search engines match your product to the same item sold elsewhere. Use the barcode number if the product has one."],
        ],
      },
    }),
    gen({
      slug: "article-schema-generator", name: "Article Schema Generator",
      lead: "Generate Article, NewsArticle or BlogPosting JSON-LD with headline, author, publisher and dates.",
      fields: [{ id: "type", label: "Type", type: "select", half: true, value: "BlogPosting", options: ["Article", "BlogPosting", "NewsArticle"] }, F("url", "Article URL", "https://example.com/blog/leather-care/"), F("headline", "Headline", "How to care for a leather wallet", { half: false }), F("desc", "Description", "", { half: false }), F("image", "Image URL", "https://example.com/img/leather-care.jpg"), F("author", "Author name", "Sam Carter"), F("aurl", "Author page URL", "https://example.com/about/sam/"), { id: "atype", label: "Author is", type: "select", half: true, value: "Person", options: ["Person", "Organization"] }, F("pub", "Publisher name", "Northfield Leather"), F("logo", "Publisher logo URL", ""), F("published", "Date published", "2026-03-01", { hint: "YYYY-MM-DD" }), F("modified", "Date modified", "2026-04-12", { hint: "YYYY-MM-DD" })],
      build: function (v, c) {
        req(c, [[v.headline, "Headline"]]); rec(c, [[v.image, "Image URL"], [v.author, "Author name"], [v.published, "Date published"], [v.modified, "Date modified"], [v.aurl, "Author page URL"]]);
        dates(c, [[v.published, "Date published"], [v.modified, "Date modified"]]); urls(c, [[v.url, "Article URL"], [v.image, "Image URL"], [v.aurl, "Author page URL"], [v.logo, "Publisher logo URL"]]);
        if (isDate(v.published) && isDate(v.modified) && v.modified.trim() < v.published.trim()) c.push(["warn", "The modified date is earlier than the published date."]);
        return { "@context": "https://schema.org", "@type": v.type, headline: v.headline, description: v.desc, image: v.image, datePublished: v.published, dateModified: v.modified, author: v.author.trim() ? { "@type": v.atype, name: v.author, url: v.aurl } : undefined, publisher: v.pub.trim() ? { "@type": "Organization", name: v.pub, logo: v.logo.trim() ? { "@type": "ImageObject", url: v.logo } : undefined } : undefined, mainEntityOfPage: v.url.trim() ? { "@type": "WebPage", "@id": v.url.trim() } : undefined };
      },
      guide: {
        about: [
          "Article markup tells search engines the headline, image, author and dates of a piece of writing. It helps Google show the right title, picture and date in search results and in surfaces such as Discover and Top stories. Use NewsArticle for news reporting, BlogPosting for blog posts, and Article for anything else.",
          "Google lists no required properties for Article, only recommended ones, so the value comes from accuracy: a real author with a page of their own, an image that represents the article, and dates in ISO format with the modified date kept current.",
        ],
        faq: [
          ["Which type should I choose?", "BlogPosting for blog posts, NewsArticle for news, Article as the general option. Google treats all three the same way for rich results."],
          ["Does the author need a URL?", "It is recommended. Linking the author to a profile page helps search engines identify the right person among others with the same name."],
          ["Should dateModified change with every edit?", "Update it when the content changes in a meaningful way. Changing the date without changing the article is misleading and can be ignored."],
        ],
      },
    }),
    gen({
      slug: "breadcrumb-schema-generator", name: "Breadcrumb Schema Generator",
      lead: "Build BreadcrumbList JSON-LD from a page URL, with a name for each level of the path.",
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
      guide: {
        about: [
          "Breadcrumb markup describes where a page sits in the site: Home, then a category, then the page itself. Google uses it to replace the raw URL in a search listing with a readable trail. This generator splits a URL into its folders and writes a BreadcrumbList with one entry per level.",
          "The names are guessed from the URL slugs, so type your own if the visible labels differ. The trail should match the breadcrumb links people see on the page.",
        ],
        faq: [
          ["Do I need visible breadcrumbs as well?", "It is strongly advised. Markup should reflect what is on the page, and visible breadcrumbs help visitors move around the site."],
          ["Can a page have more than one breadcrumb trail?", "Yes. If a page can be reached through two categories you can include two BreadcrumbList blocks."],
          ["Does the last item need a URL?", "No. The final item is the current page, and Google uses the page's own address when it is left out."],
        ],
      },
    }),
    gen({
      slug: "organization-schema-generator", name: "Organization Schema Generator",
      lead: "Create Organization JSON-LD with logo, contact details, address and sameAs links to official profiles.",
      fields: [{ id: "type", label: "Type", type: "select", half: true, value: "Organization", options: ["Organization", "Corporation", "OnlineStore", "NGO", "EducationalOrganization"] }, F("name", "Name", "Northfield Leather"), F("legal", "Legal name", "", { hint: "optional" }), F("url", "Website", "https://example.com/"), F("logo", "Logo URL", "https://example.com/logo.png"), F("desc", "Description", "", { half: false }), F("email", "Email", ""), F("phone", "Phone", "+44 113 496 0000"), { id: "ctype", label: "Contact type", type: "select", half: true, value: "customer service", options: ["customer service", "sales", "technical support", "billing support"] }, F("founded", "Founding date", "", { hint: "YYYY or YYYY-MM-DD" })].concat(ADDR.map(function (f) { return F(f.id, f.label, "", f.hint ? { hint: f.hint } : null); }), [{ id: "same", label: "Official profiles (sameAs)", hint: "one URL per line", type: "textarea", rows: 3, value: "https://www.linkedin.com/company/example\nhttps://www.instagram.com/example" }]),
      build: function (v, c) {
        rec(c, [[v.name, "Name"], [v.url, "Website"], [v.logo, "Logo URL"]]); urls(c, [[v.url, "Website"], [v.logo, "Logo URL"]]);
        var same = PA.lines(v.same); same.forEach(function (s) { if (!isUrl(s)) c.push(["warn", "sameAs entry \"" + s.slice(0, 60) + "\" is not a full URL."]); });
        if (!same.length) c.push(["info", "No sameAs links. Add official social or directory profiles to help search engines identify the organisation."]);
        if (v.founded.trim() && !/^\d{4}(-\d{2}(-\d{2})?)?$/.test(v.founded.trim())) c.push(["fail", "Founding date should be a year or an ISO date."]);
        return { "@context": "https://schema.org", "@type": v.type, name: v.name, legalName: v.legal, url: v.url, logo: v.logo, description: v.desc, email: v.email, foundingDate: v.founded, address: address(v), contactPoint: v.phone.trim() ? { "@type": "ContactPoint", telephone: v.phone, contactType: v.ctype } : undefined, sameAs: same };
      },
      guide: {
        about: [
          "Organization markup states who is behind a website: the name, logo, contact details and the official profiles elsewhere on the web. Google uses it to choose the logo shown in search and the knowledge panel, and to connect the site to the right entity. It belongs on the home page or the about page.",
          "The sameAs list matters most. Each link to an official profile, such as LinkedIn, a Wikipedia article or a Wikidata entry, is a statement that these all describe one organisation.",
        ],
        faq: [
          ["Where should Organization schema go?", "On one page, normally the home page. It does not need to be repeated across the whole site."],
          ["What logo does Google need?", "An image at least 112 by 112 pixels that looks right on a white background, at a URL Google can crawl."],
          ["Organization or LocalBusiness?", "Use LocalBusiness when customers visit a physical location or you serve a local area. Use Organization for companies and brands without that local focus."],
        ],
      },
    }),
    gen({
      slug: "review-schema-generator", name: "Review Schema Generator",
      lead: "Generate Review or AggregateRating JSON-LD for a product, business, book, course or other reviewed item.",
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
      guide: {
        about: [
          "Review markup can add star ratings to a search listing. There are two kinds: a single Review written by one person, and an AggregateRating that summarises many ratings. Both must name the item being reviewed. This generator builds either from a short form.",
          "Google limits which reviews earn stars. It supports a fixed list of item types, and it ignores self-serving reviews: a business marking up reviews of itself on its own website. Reviews of your products, courses, recipes or software are fine when the reviews are genuine and visible on the page.",
        ],
        faq: [
          ["Why are my review stars not showing?", "The usual reasons are an unsupported item type, self-serving reviews of your own business, ratings that are not visible on the page, or simply Google choosing not to show them."],
          ["Can I mark up reviews copied from Google or Trustpilot?", "No. Google's guidelines require reviews to be collected by the site itself, not taken from other review platforms."],
          ["What rating scale should I use?", "One to five is assumed. If you use another scale, set the best possible rating so the value is read correctly."],
        ],
      },
    }),
    gen({
      slug: "event-schema-generator", name: "Event Schema Generator",
      lead: "Create Event JSON-LD with dates, venue or online link, tickets, organiser and status.",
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
      guide: {
        about: [
          "Event markup lets Google list an event with its date, place and ticket link, both in normal results and in its events experience. Google requires three things: the name, the start date and the location. This generator adds the recommended details as well, such as the end time, organiser and ticket offer.",
          "Write dates in ISO 8601 with the local UTC offset, for example 2026-06-14T10:00+01:00, so the time is shown correctly to people in other time zones. If plans change, keep the page and update the status to cancelled or postponed instead of deleting it.",
        ],
        faq: [
          ["Can I mark up an online event?", "Yes. Set attendance to online and give the URL where people join. Mixed events list both a place and a virtual location."],
          ["What should I do if the event is cancelled?", "Change the status to EventCancelled and keep the original dates. That tells search engines to label the listing instead of dropping it."],
          ["Can I use Event schema for a sale or opening hours?", "No. Google's guidelines exclude promotions and time-limited offers; Event is for things people attend."],
        ],
      },
    }),
    gen({
      slug: "video-schema-generator", name: "Video Schema Generator",
      lead: "Generate VideoObject JSON-LD with thumbnail, upload date, duration and the video or embed URL.",
      fields: [F("name", "Video title", "How to oil a leather wallet", { half: false }), F("desc", "Description", "A two minute guide to conditioning leather.", { half: false }), F("thumb", "Thumbnail URL", "https://example.com/video/thumb.jpg"), F("date", "Upload date", "2026-03-01", { hint: "YYYY-MM-DD" }), F("min", "Minutes", "2", { type: "number", min: 0 }), F("sec", "Seconds", "15", { type: "number", min: 0 }), F("content", "Video file URL", "", { hint: "the .mp4 or stream" }), F("embed", "Embed URL", "https://www.youtube.com/embed/VIDEO_ID", { hint: "the player address" })],
      build: function (v, c) {
        req(c, [[v.name, "Video title"], [v.thumb, "Thumbnail URL"], [v.date, "Upload date"]]); dates(c, [[v.date, "Upload date"]]); urls(c, [[v.thumb, "Thumbnail URL"], [v.content, "Video file URL"], [v.embed, "Embed URL"]]);
        if (!v.content.trim() && !v.embed.trim()) c.push(["warn", "Add the video file URL or the embed URL so search engines can find the video."]);
        rec(c, [[v.desc, "Description"]]);
        var s = Math.round((numOr(v.min) || 0) * 60 + (numOr(v.sec) || 0)), d = s > 0 ? "PT" + (s >= 3600 ? Math.floor(s / 3600) + "H" : "") + (Math.floor(s % 3600 / 60) ? Math.floor(s % 3600 / 60) + "M" : "") + (s % 60 ? (s % 60) + "S" : "") : undefined;
        if (!d) c.push(["warn", "Duration is recommended."]);
        return { "@context": "https://schema.org", "@type": "VideoObject", name: v.name, description: v.desc, thumbnailUrl: v.thumb, uploadDate: v.date, duration: d, contentUrl: v.content, embedUrl: v.embed };
      },
      guide: {
        about: [
          "VideoObject markup helps Google find a video on a page and show it with a thumbnail, duration and upload date in search and in the video tab. The required properties are the title, a thumbnail image and the upload date. A link to the video file or the embedded player is strongly recommended, because without one Google may not be able to fetch the video.",
          "Durations use the ISO 8601 form, so two minutes fifteen seconds becomes PT2M15S. The generator converts minutes and seconds for you.",
        ],
        faq: [
          ["Do I need this for a YouTube embed?", "Google can often detect YouTube embeds on its own. Adding VideoObject makes the title, thumbnail and date explicit and is the safer choice for important pages."],
          ["What is the difference between contentUrl and embedUrl?", "contentUrl points to the actual media file. embedUrl points to a player page, such as a YouTube embed address. Provide whichever you have, or both."],
          ["Why is my video not indexed?", "Google indexes a video only when it is the main content of the page. A video placed as a small extra on a text page is usually skipped."],
        ],
      },
    }),
    gen({
      slug: "recipe-schema-generator", name: "Recipe Schema Generator",
      lead: "Create Recipe JSON-LD with ingredients, steps, cooking times, yield and nutrition.",
      fields: [F("name", "Recipe name", "Lemon drizzle cake"), F("author", "Author", "Sam Carter"), F("desc", "Description", "A soft sponge soaked in lemon syrup.", { half: false }), F("image", "Image URL", "https://example.com/img/lemon-cake.jpg"), F("yield", "Yield", "8 slices"), F("prep", "Prep time in minutes", "15", { type: "number", min: 0 }), F("cook", "Cook time in minutes", "45", { type: "number", min: 0 }), F("cat", "Category", "Dessert"), F("cuisine", "Cuisine", "British"), F("kw", "Keywords", "lemon, cake, baking"), F("cal", "Calories per serving", "320"),
        { id: "ing", label: "Ingredients", hint: "one per line", type: "textarea", rows: 4, value: "225g butter\n225g caster sugar\n4 eggs\n225g self-raising flour\n2 lemons", half: true }, { id: "steps", label: "Steps", hint: "one per line", type: "textarea", rows: 4, value: "Beat the butter and sugar until pale, then add the eggs.\nFold in the flour and lemon zest.\nBake at 180C for 45 minutes.\nPour over the lemon juice mixed with sugar while warm.", half: true }],
      build: function (v, c) {
        req(c, [[v.name, "Recipe name"], [v.image, "Image URL"]]); urls(c, [[v.image, "Image URL"]]);
        var ing = PA.lines(v.ing), steps = PA.lines(v.steps), prep = numOr(v.prep) || 0, cook = numOr(v.cook) || 0, cal = numOr(v.cal);
        rec(c, [[ing.length ? "x" : "", "Ingredients"], [steps.length ? "x" : "", "Steps"], [v.author, "Author"], [prep + cook ? "x" : "", "Prep and cook time"], [v.yield, "Yield"]]);
        return { "@context": "https://schema.org", "@type": "Recipe", name: v.name, description: v.desc, image: v.image, author: v.author.trim() ? { "@type": "Person", name: v.author } : undefined, prepTime: dur(prep), cookTime: dur(cook), totalTime: dur(prep + cook), recipeYield: v.yield, recipeCategory: v.cat, recipeCuisine: v.cuisine, keywords: v.kw, nutrition: cal !== undefined ? { "@type": "NutritionInformation", calories: Math.round(cal) + " calories" } : undefined, recipeIngredient: ing, recipeInstructions: steps.map(function (s) { return { "@type": "HowToStep", text: s }; }) };
      },
      guide: {
        about: [
          "Recipe markup is what puts a photo, cooking time and rating beside a recipe in Google and makes it eligible for the recipe carousel. Google requires only the name and an image, but the listing is much richer with ingredients, step by step instructions, times and yield, so fill in as much as you can.",
          "Times are converted to the ISO 8601 duration format automatically. Each instruction becomes its own step, which is the structure Google recommends over one block of text.",
        ],
        faq: [
          ["Can I add star ratings to a recipe?", "Yes, with an aggregateRating, as long as the ratings come from real visitors and are shown on the page. Add it to the generated code by hand."],
          ["Should total time include resting or chilling?", "Yes. Total time is everything from start to serving. Prep and cook time should add up to it where they apply."],
          ["Does every recipe need a video?", "No. A video is optional and can earn extra placement, but most recipe results rely on the image."],
        ],
      },
    }),
    gen({
      slug: "job-posting-schema-generator", name: "JobPosting Schema Generator",
      lead: "Generate JobPosting JSON-LD with salary, location or remote status, employment type and closing date.",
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
      guide: {
        about: [
          "JobPosting markup makes a vacancy eligible for the jobs experience in Google Search, where listings appear with the company logo, location and salary. Google requires the title, a full description, the posting date, the hiring organisation and the job location, or for remote roles the country applicants must be in.",
          "Keep it accurate and current. Remove the markup or set the closing date when a role is filled; expired listings left in place are the most common cause of manual actions for job sites.",
        ],
        faq: [
          ["How do I mark up a remote job?", "Tick fully remote and give the country or countries applicants may work from. The markup then uses TELECOMMUTE with an applicant location requirement instead of an address."],
          ["Is salary required?", "No, but it is recommended, and listings with a salary give searchers more to go on. Use the real range offered by the employer."],
          ["Can one page list several jobs?", "Each job needs its own page with its own JobPosting. Do not add the markup to a page that lists many vacancies."],
        ],
      },
    }),
    {
      slug: "json-ld-formatter", name: "JSON-LD Formatter and Syntax Checker", kind: "C",
      lead: "Pretty-print or minify JSON-LD and find syntax errors such as trailing commas, missing quotes and bad brackets.",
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
      guide: {
        about: [
          "JSON-LD is strict. One trailing comma, a curly quote pasted from a word processor or a missing bracket makes the whole block unreadable, and search engines then ignore all of it without telling you. This tool parses your code, points to the place where it breaks, and names the likely cause.",
          "When the code is valid it prints it with clean indentation for reading, or minified on one line for production, and confirms the two things every JSON-LD block needs: an @context and an @type.",
        ],
        faq: [
          ["Why did my schema stop working after I edited it?", "Most often a syntax slip: a comma left after the last property, or straight quotes replaced by curly ones. Paste the code here to find the spot."],
          ["Should JSON-LD be minified?", "It makes little difference to page speed. Minify if you like; formatted code is easier to maintain."],
          ["Does this validate the schema itself?", "It checks the JSON syntax and the basics. Use the schema validator in this toolkit to check required properties for rich results."],
        ],
      },
    },
    {
      slug: "rich-snippet-preview", name: "Rich Snippet Preview", kind: "C",
      lead: "Preview how a search result could look with review stars, price, breadcrumbs and FAQ questions.",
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
      guide: {
        about: [
          "A rich snippet is an ordinary search result with added detail drawn from structured data: star ratings, a price, stock status, a breadcrumb trail. This tool sketches how a listing could look with those extras, so you can show a client or colleague what the markup is for before any code is written.",
          "It is a mock-up. The extras appear only when the page carries valid structured data, the content matches it, and the search engine chooses to display them.",
        ],
        faq: [
          ["How do I get stars in my search result?", "Add Review or AggregateRating markup for a supported type such as Product, Recipe or Course, based on genuine reviews shown on the page."],
          ["Why does the breadcrumb replace my URL?", "Search engines show the site name and a breadcrumb trail above the title. Breadcrumb markup lets you control the labels in that trail."],
          ["Is the preview exact?", "No. Fonts, widths and features change often and differ between phones and desktops. Treat it as a guide to what is possible."],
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
