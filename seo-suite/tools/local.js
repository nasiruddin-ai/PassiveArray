/* SEO suite: local SEO tools. Contract in seo-suite/README.md. */
(function (PA) {
  "use strict";
  var fmt = PA.fmt, esc = PA.esc;
  var num = function (s) { var n = parseFloat(String(s === undefined ? "" : s).replace(/,/g, "")); return isNaN(n) ? null : n; };
  var script = function (ld) { return '<script type="application/ld+json">\n' + JSON.stringify(ld, null, 2) + "\n</script>"; };

  /* "Mo-Fr 09:00-17:30" lines -> { spec: OpeningHoursSpecification[], rows: [[day, opens, closes]], errors: [] } */
  var DAYS = { mo: "Monday", tu: "Tuesday", we: "Wednesday", th: "Thursday", fr: "Friday", sa: "Saturday", su: "Sunday" }, ORDER = Object.keys(DAYS);
  function hours(text) {
    var spec = [], errors = [], byDay = {};
    PA.lines(text).forEach(function (line) {
      var m = line.match(/^(.+?)\s+(\d{1,2})[:.]?(\d{2})?\s*(?:-|to)\s*(\d{1,2})[:.]?(\d{2})?$/i), closed = /^(.+?)\s+closed$/i.exec(line);
      if (!m && !closed) { errors.push("Could not read \"" + line.slice(0, 50) + "\". Use the form Mo-Fr 09:00-17:30, or Su closed."); return; }
      var days = [], bad = false;
      (m || closed)[1].split(/\s*,\s*/).forEach(function (part) {
        var r = part.toLowerCase().split(/\s*-\s*/).map(function (x) { return x.trim().slice(0, 2); }), a = ORDER.indexOf(r[0]), b = r.length > 1 ? ORDER.indexOf(r[1]) : a;
        if (a < 0 || b < 0) { bad = true; return; }
        for (var i = a; ; i = (i + 1) % 7) { days.push(DAYS[ORDER[i]]); if (i === b) break; }
      });
      if (bad || !days.length) { errors.push("Could not read the days in \"" + line.slice(0, 50) + "\". Use Mo Tu We Th Fr Sa Su."); return; }
      var pad = function (h, mm) { return ("0" + h).slice(-2) + ":" + (mm || "00"); };
      if (m && (+m[2] > 24 || +m[4] > 24 || +(m[3] || 0) > 59 || +(m[5] || 0) > 59)) { errors.push("The times in \"" + line.slice(0, 50) + "\" are not valid 24-hour times."); return; }
      var o = closed ? "00:00" : pad(m[2], m[3]), c = closed ? "00:00" : pad(m[4], m[5]);
      spec.push({ "@type": "OpeningHoursSpecification", dayOfWeek: days.length === 1 ? days[0] : days, opens: o, closes: c });
      days.forEach(function (d) { (byDay[d] = byDay[d] || []).push(closed ? "Closed" : o + " to " + c); });
    });
    return { spec: spec, errors: errors, rows: ORDER.map(function (k) { var d = DAYS[k]; return [d, byDay[d] ? byDay[d].join(", ") : "Not listed"]; }), byDay: byDay };
  }

  /* NAP normalisers */
  var ABBR = { street: "st", road: "rd", avenue: "ave", boulevard: "blvd", drive: "dr", lane: "ln", court: "ct", place: "pl", square: "sq", highway: "hwy", parkway: "pkwy", terrace: "ter", suite: "ste", apartment: "apt", building: "bldg", floor: "fl", north: "n", south: "s", east: "e", west: "w", unit: "unit", number: "no" };
  var normName = function (s) { return String(s || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9 ]+/g, " ").replace(/\b(ltd|limited|llc|inc|incorporated|co|corp|corporation|plc|pty|gmbh|the)\b/g, " ").replace(/\s+/g, " ").trim(); };
  var normAddr = function (s) { return String(s || "").toLowerCase().replace(/[.,#]/g, " ").replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(Boolean).map(function (w) { return ABBR[w] || w; }).join(" "); };
  var normPhone = function (s) { var d = String(s || "").replace(/\D+/g, ""); return d.length > 10 ? d.slice(-10) : d; };

  var DIRS = [
    ["Google Business Profile", "https://business.google.com/", "all", "all", "Core"], ["Bing Places", "https://www.bingplaces.com/", "all", "all", "Core"], ["Apple Business Connect", "https://businessconnect.apple.com/", "all", "all", "Core"], ["Facebook Page", "https://www.facebook.com/pages/create", "all", "all", "Core"],
    ["Yelp", "https://biz.yelp.com/", "US,CA,GB,AU", "all", "Directory"], ["Foursquare", "https://foursquare.com/", "all", "all", "Data provider"], ["LinkedIn company page", "https://www.linkedin.com/company/setup/new/", "all", "all", "Social"], ["Instagram business profile", "https://www.instagram.com/", "all", "all", "Social"], ["Nextdoor business page", "https://business.nextdoor.com/", "US,CA,GB,AU", "all", "Community"], ["Trustpilot", "https://business.trustpilot.com/", "all", "all", "Reviews"], ["Hotfrog", "https://www.hotfrog.com/", "all", "all", "Directory"], ["Cylex", "https://www.cylex.com/", "all", "all", "Directory"],
    ["Yellow Pages (YP.com)", "https://www.yellowpages.com/", "US", "all", "Directory"], ["Better Business Bureau", "https://www.bbb.org/", "US,CA", "all", "Trust"], ["MapQuest", "https://www.mapquest.com/", "US", "all", "Maps"], ["Manta", "https://www.manta.com/", "US", "all", "Directory"], ["Superpages", "https://www.superpages.com/", "US", "all", "Directory"], ["Local chamber of commerce", "", "US,CA,GB,AU", "all", "Local"],
    ["Yell", "https://business.yell.com/", "GB", "all", "Directory"], ["Thomson Local", "https://www.thomsonlocal.com/", "GB", "all", "Directory"], ["Scoot", "https://www.scoot.co.uk/", "GB", "all", "Directory"], ["FreeIndex", "https://www.freeindex.co.uk/", "GB", "all", "Directory"], ["192.com", "https://www.192.com/", "GB", "all", "Directory"],
    ["Yellow Pages Canada", "https://www.yellowpages.ca/", "CA", "all", "Directory"], ["Canada411", "https://www.canada411.ca/", "CA", "all", "Directory"],
    ["Yellow Pages Australia", "https://www.yellowpages.com.au/", "AU", "all", "Directory"], ["True Local", "https://www.truelocal.com.au/", "AU", "all", "Directory"], ["Localsearch", "https://www.localsearch.com.au/", "AU", "all", "Directory"],
    ["Justdial", "https://www.justdial.com/", "IN", "all", "Directory"], ["Sulekha", "https://www.sulekha.com/", "IN", "all", "Directory"], ["IndiaMART", "https://www.indiamart.com/", "IN", "all", "Directory"],
    ["Houzz", "https://www.houzz.com/", "all", "home", "Industry"], ["Angi", "https://www.angi.com/", "US", "home", "Industry"], ["Thumbtack", "https://www.thumbtack.com/", "US", "home", "Industry"], ["Checkatrade", "https://www.checkatrade.com/", "GB", "home", "Industry"], ["TrustATrader", "https://www.trustatrader.com/", "GB", "home", "Industry"], ["MyBuilder", "https://www.mybuilder.com/", "GB", "home", "Industry"],
    ["Tripadvisor", "https://www.tripadvisor.com/Owners", "all", "food,travel", "Industry"], ["OpenTable", "https://restaurant.opentable.com/", "all", "food", "Industry"], ["Booking.com", "https://join.booking.com/", "all", "travel", "Industry"],
    ["Avvo", "https://www.avvo.com/", "US", "legal", "Industry"], ["FindLaw", "https://www.findlaw.com/", "US", "legal", "Industry"], ["Justia", "https://www.justia.com/", "US", "legal", "Industry"],
    ["Healthgrades", "https://www.healthgrades.com/", "US", "health", "Industry"], ["Zocdoc", "https://www.zocdoc.com/", "US", "health", "Industry"], ["WebMD Care", "https://doctor.webmd.com/", "US", "health", "Industry"],
    ["Zillow", "https://www.zillow.com/", "US", "property", "Industry"], ["Realtor.com", "https://www.realtor.com/", "US", "property", "Industry"], ["Rightmove", "https://www.rightmove.co.uk/", "GB", "property", "Industry"],
    ["Cars.com", "https://www.cars.com/", "US", "auto", "Industry"], ["Carfax service shops", "https://www.carfax.com/", "US", "auto", "Industry"],
  ];

  var REPLY = {
    pos: ["Thank you, {name}. We are really glad to hear this, and the team will be pleased to read it. We look forward to seeing you again at {biz}.", "{name}, thank you for taking the time to write this. Feedback like yours means a lot to a business our size. See you next time.", "Thanks so much for the kind words, {name}. It was a pleasure to help, and we hope to welcome you back to {biz} soon."],
    mid: ["Thank you for the honest feedback, {name}. We are glad parts of your visit went well and sorry that it was not right throughout. We would like to hear more so we can improve. Please contact us directly{contact}.", "{name}, thanks for letting us know. We are sorry we fell short of what you expected. Your comments have been passed to the team, and we would welcome the chance to talk it through{contact}.", "We appreciate you sharing this, {name}. It is clear we have room to do better, and we are sorry for that. If you are willing, please get in touch{contact} so we can understand what happened."],
    neg: ["{name}, we are sorry to read this. It is not the experience we want anyone to have at {biz}. We would like to look into what happened. Please contact us directly{contact} so we can put it right.", "Thank you for telling us, {name}, and we apologise that we let you down. We take this seriously and want to understand it properly. Please reach out{contact} and ask for the manager.", "We are sorry, {name}. Your feedback has been shared with the team so we can learn from it. We would value the chance to speak with you directly{contact}."],
  };

  PA.add("local", [
    {
      slug: "review-rating-calculator", name: "Review Rating Calculator", kind: "C",
      lead: "Work out how many five-star reviews you need to raise your average rating to a target.",
      fields: [{ id: "cur", label: "Current average rating", type: "number", value: "4.2", half: true, min: 1 }, { id: "count", label: "Number of reviews", type: "number", value: "86", half: true, min: 0 }, { id: "target", label: "Target rating", type: "number", value: "4.5", half: true, min: 1 }, { id: "stars", label: "New reviews will average", hint: "5 means every new review is five stars", type: "number", value: "5", half: true, min: 1 }],
      run: function (v) {
        var cur = num(v.cur), n = num(v.count), t = num(v.target), s = num(v.stars);
        if (cur === null || n === null || t === null || s === null) return { note: "Fill in all four numbers." };
        if (cur < 1 || cur > 5 || t < 1 || t > 5 || s < 1 || s > 5) return { verdict: ["bad", "Out of range", "Ratings must be between 1 and 5."] };
        if (n < 0) return { verdict: ["bad", "Out of range", "The number of reviews cannot be negative."] };
        if (t <= cur) return { verdict: ["ok", "Already there", "Your current rating of " + cur + " already meets the target of " + t + "."] };
        if (s <= t) return { verdict: ["bad", "Not reachable", "New reviews averaging " + s + " stars can never lift the average to " + t + ". The new reviews must average higher than the target."] };
        var need = Math.ceil(n * (t - cur) / (s - t) - 1e-9), after = (cur * n + s * need) / (n + need);
        var shown = Math.ceil(n * ((t - 0.05) - cur) / (s - (t - 0.05)) - 1e-9);
        var rows = [4.0, 4.3, 4.5, 4.7, 4.8, 4.9].filter(function (x) { return x > cur && x < s; }).map(function (x) { return [x.toFixed(1), fmt(Math.ceil(n * (x - cur) / (s - x) - 1e-9))]; });
        return [
          { stats: [["Reviews needed", fmt(need)], ["Average after", after.toFixed(2)], ["Total reviews after", fmt(n + need)]] },
          { verdict: ["ok", fmt(need) + " reviews", "You need " + fmt(need) + " new review(s) averaging " + s + " stars to move from " + cur + " to a true average of " + t + "."] },
          shown > 0 && shown < need ? { note: "Google rounds the displayed rating to one decimal, so the profile may show " + t.toFixed(1) + " after about " + fmt(shown) + " reviews." } : null,
          rows.length ? { title: "Reviews needed for other targets", table: { head: ["Target rating", "New " + s + "-star reviews needed"], rows: rows } } : null,
          { note: "This assumes no other reviews arrive in the meantime and uses the average you entered, which is itself rounded. Treat the result as a close estimate." },
        ];
      },
      guide: {
        about: [
          "An average rating gets harder to move as reviews pile up. This calculator shows how many new reviews you need to reach a target, from your current average and review count. The formula is simple: each new review pulls the average towards its own value, and the more reviews you already have, the smaller the pull.",
          "The higher the target, the steeper the climb. Going from 4.2 to 4.5 takes far fewer reviews than going from 4.5 to 4.8, because a five-star review is only slightly above a 4.8 average.",
        ],
        faq: [
          ["Can I reach a 5.0 rating again?", "Not once you have any review below five stars. The average can get close to 5.0 but never return to it, though the displayed figure may round up."],
          ["Is it allowed to ask customers for reviews?", "Yes. Google allows you to ask all customers for honest reviews. Offering rewards for them, or asking only happy customers, is against its policies."],
          ["Does removing a bad review help more?", "One removed one-star review can equal many new five-star reviews. Reviews can only be removed if they break the platform's policies, so reply to the rest professionally."],
        ],
      },
    },
    {
      slug: "nap-consistency-checker", name: "NAP Consistency Checker", kind: "C",
      lead: "Compare your business name, address and phone number across listings and spot the ones that do not match.",
      fields: [{ id: "rows", label: "Listings", hint: "one per line: Source | Name | Address | Phone. The first line is the correct version.", type: "textarea", rows: 7, value: "Website | Northfield Leather Ltd | 12 Mill Lane, Leeds LS1 4AB | 0113 496 0000\nGoogle | Northfield Leather | 12 Mill Ln, Leeds, LS1 4AB | +44 113 496 0000\nYell | Northfield Leathers | 12 Mill Lane, Leeds LS1 4AB | 0113 496 0000\nFacebook | Northfield Leather | 14 Mill Lane, Leeds LS1 4AB | 0113 496 0001" }],
      run: function (v) {
        var L = PA.lines(v.rows).map(function (l) { var p = l.split(/\s*\|\s*/); return { src: p[0] || "", name: p[1] || "", addr: p[2] || "", phone: p[3] || "" }; }).filter(function (x) { return x.src; });
        if (L.length < 2) return { note: "Add at least two lines: the correct details first, then each listing to compare." };
        var ref = L[0], bad = 0, minor = 0;
        var cmp = function (a, b, norm) { if (!a.trim()) return { badge: "warn", text: "Missing" }; if (a.trim() === b.trim()) return { badge: "ok", text: "Exact" }; if (norm(a) === norm(b)) return { badge: "ok", text: "Same, different format" }; return { badge: "bad", text: "Different" }; };
        var rows = L.slice(1).map(function (x) {
          var c = [cmp(x.name, ref.name, normName), cmp(x.addr, ref.addr, normAddr), cmp(x.phone, ref.phone, normPhone)], diff = c.filter(function (k) { return k.badge !== "ok"; }).length;
          if (diff) bad++; else if (c.some(function (k) { return k.text !== "Exact"; })) minor++;
          return [x.src, c[0], c[1], c[2], [c[0].badge !== "ok" ? x.name || "(none)" : "", c[1].badge !== "ok" ? x.addr || "(none)" : "", c[2].badge !== "ok" ? x.phone || "(none)" : ""].filter(Boolean).join(" / ")];
        });
        return [
          { stats: [["Listings checked", L.length - 1], ["Consistent", L.length - 1 - bad], ["Need fixing", bad], ["Format differences only", minor]] },
          { verdict: bad ? ["warn", "Inconsistent", bad + " listing(s) show different details from your reference."] : ["ok", "Consistent", "Every listing matches the reference details."] },
          { title: "Reference: " + ref.name + ", " + ref.addr + ", " + ref.phone, csv: "nap-check.csv", table: { head: ["Source", "Name", "Address", "Phone", "What it shows"], rows: rows } },
          { note: "Differences in format only, such as St for Street, Ltd on the end or a country code on the phone number, are treated as the same. Search engines handle those too." },
        ];
      },
      guide: {
        about: [
          "NAP stands for name, address and phone number. Search engines compare these details across your website, your Google Business Profile and directories to decide whether the listings all describe one business. Old addresses, tracking numbers and name variations weaken that confidence and send customers to the wrong place.",
          "Paste your correct details on the first line and each listing below it. The checker normalises common abbreviations and phone formats, then flags listings where the name, address or phone really differ.",
        ],
        faq: [
          ["Does St versus Street count as inconsistent?", "No. Search engines understand standard abbreviations and punctuation. What matters is a different number, street, suite or phone."],
          ["How do I find all my listings?", "Search your business name with your phone number, then with your old addresses and numbers. Check the main directories for your country one by one."],
          ["Should I use a call tracking number?", "Keep your main number as the primary one on your Business Profile and site. If you use tracking numbers, add the main number as an additional number where the platform allows."],
        ],
      },
    },
    {
      slug: "google-maps-embed-generator", name: "Google Maps Embed Generator", kind: "C",
      lead: "Create the iframe code to embed a Google map of an address or business on your website.",
      fields: [{ id: "q", label: "Address or business name", type: "text", value: "12 Mill Lane, Leeds LS1 4AB" }, { id: "w", label: "Width", hint: "pixels, or 100% to fill", type: "text", value: "100%", half: true }, { id: "h", label: "Height in pixels", type: "number", value: "400", half: true, min: 100 }, { id: "z", label: "Zoom", hint: "1 world to 20 building", type: "number", value: "15", half: true, min: 1 }, { id: "type", label: "Map type", type: "select", half: true, value: "m", options: [["m", "Road map"], ["k", "Satellite"], ["h", "Hybrid"], ["p", "Terrain"]] }],
      run: function (v) {
        var q = v.q.trim();
        if (!q) return { note: "Type an address or business name." };
        var z = PA.clamp(Math.round(num(v.z) || 15), 1, 20), h = PA.clamp(Math.round(num(v.h) || 400), 100, 2000), w = /^\d+%$/.test(v.w.trim()) ? v.w.trim() : String(PA.clamp(Math.round(num(v.w) || 600), 100, 4000));
        var src = "https://www.google.com/maps?q=" + encodeURIComponent(q).replace(/%20/g, "+") + "&z=" + z + "&t=" + v.type + "&output=embed";
        var code = '<iframe src="' + esc(src) + '" width="' + w + '" height="' + h + '" style="border:0" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map showing ' + esc(q) + '" allowfullscreen></iframe>';
        return [
          { title: "Embed code", code: code },
          { title: "Preview", html: '<iframe src="' + esc(src) + '" width="100%" height="' + Math.min(h, 420) + '" style="border:0;border-radius:10px" loading="lazy" title="Map preview"></iframe>' },
          { title: "Link to the map", code: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q) },
          { note: "The code includes loading=\"lazy\" so the map does not slow the first view of the page, and a title for screen readers. To pin your exact Business Profile listing, use Share, then Embed a map, on the listing in Google Maps." },
        ];
      },
      guide: {
        about: [
          "A map on your contact or location page helps visitors find you and confirms your address. This generator writes the iframe code for a Google map of any address or place name, with the size, zoom and map type you choose. No API key or account is needed.",
          "The code loads lazily, which matters for speed: an embedded map pulls in a lot of script, and without lazy loading it would compete with your main content.",
        ],
        faq: [
          ["Does embedding a Google map help local SEO?", "There is no evidence it is a ranking factor. It is useful to visitors and reinforces your address on the page, which is reason enough."],
          ["Is the embed free?", "Yes. A basic iframe embed like this one has no charge and needs no key. The paid Maps platform is for custom, interactive maps."],
          ["Why does the map show the wrong place?", "The search text is ambiguous. Use the full address with postcode, or the business name and city together."],
        ],
      },
    },
    {
      slug: "opening-hours-schema-generator", name: "Opening Hours Schema Generator", kind: "C",
      lead: "Turn your opening times into OpeningHoursSpecification JSON-LD for LocalBusiness markup.",
      fields: [{ id: "name", label: "Business name", type: "text", value: "Northfield Leather", half: true }, { id: "type", label: "Business type", type: "text", value: "LocalBusiness", half: true, hint: "a schema.org type such as Restaurant or Store" }, { id: "hours", label: "Opening hours", hint: "one per line: days then 24-hour times. Example: Mo-Fr 09:00-17:30, or Su closed. Add two lines for split hours.", type: "textarea", rows: 5, value: "Mo-Fr 09:00-17:30\nSa 10:00-16:00\nSu closed" }, { id: "special", label: "Special days", hint: "optional: date then times or closed, e.g. 2026-12-25 closed", type: "textarea", rows: 2, value: "2026-12-25 closed" }],
      run: function (v) {
        var h = hours(v.hours), c = h.errors.map(function (e) { return ["fail", e]; }), spec = h.spec.slice();
        PA.lines(v.special).forEach(function (l) {
          var m = l.match(/^(\d{4}-\d{2}-\d{2})\s+(?:(closed)|(\d{1,2})[:.]?(\d{2})?\s*(?:-|to)\s*(\d{1,2})[:.]?(\d{2})?)$/i);
          if (!m) { c.push(["fail", "Could not read the special day \"" + l.slice(0, 50) + "\". Use 2026-12-25 closed, or 2026-12-24 09:00-13:00."]); return; }
          var pad = function (x, mm) { return ("0" + x).slice(-2) + ":" + (mm || "00"); };
          spec.push({ "@type": "OpeningHoursSpecification", opens: m[2] ? "00:00" : pad(m[3], m[4]), closes: m[2] ? "00:00" : pad(m[5], m[6]), validFrom: m[1], validThrough: m[1] });
        });
        if (!spec.length) return [{ note: "Add at least one line of opening hours." }].concat(c.length ? [{ title: "Problems", checks: c }] : []);
        var missing = h.rows.filter(function (r) { return r[1] === "Not listed"; }).map(function (r) { return r[0]; });
        if (missing.length) c.push(["info", "No hours given for " + missing.join(", ") + ". Days left out are treated as closed; you can also write them as closed."]);
        h.spec.forEach(function (s) { if (s.opens !== "00:00" && s.closes !== "00:00" && s.closes < s.opens) c.push(["info", "Closing at " + s.closes + " after opening at " + s.opens + " is read as closing after midnight the next day."]); });
        if (!c.some(function (x) { return x[0] === "fail"; })) c.unshift(["pass", "All lines were read."]);
        return [
          { title: "Checks", checks: c },
          { title: "Your week", table: { head: ["Day", "Hours"], rows: h.rows } },
          { title: "JSON-LD", code: script({ "@context": "https://schema.org", "@type": v.type.trim() || "LocalBusiness", name: v.name.trim() || undefined, openingHoursSpecification: spec }), download: "opening-hours-schema.html" },
          { note: "Merge the openingHoursSpecification property into your existing LocalBusiness markup instead of adding a second block. Opens and closes both at 00:00 means closed all day; 00:00 to 23:59 means open all day." },
        ];
      },
      guide: {
        about: [
          "Opening hours in structured data use a format that is easy to get wrong: each rule names the days and gives opening and closing times in 24-hour form. This generator converts plain lines such as Mo-Fr 09:00-17:30 into valid OpeningHoursSpecification objects, including split shifts, closed days and one-off dates such as public holidays.",
          "Keep the markup in step with the hours on your page and on your Google Business Profile. Conflicting hours are worse than none, because customers act on them.",
        ],
        faq: [
          ["How do I show a lunch break?", "Add two lines for the same days, one for each session, for example Mo-Fr 09:00-12:30 and Mo-Fr 13:30-17:30."],
          ["How do I mark a business open 24 hours?", "Set opens to 00:00 and closes to 23:59 for those days. Write the line as Mo-Su 00:00-23:59."],
          ["Do holiday hours need markup?", "It is optional. Special days use the same object with validFrom and validThrough dates. Updating your Business Profile's special hours matters more to customers."],
        ],
      },
    },
    {
      slug: "business-profile-post-preview", name: "Google Business Profile Post Preview", kind: "C",
      lead: "Check the length of a Google Business Profile post and preview how the opening lines appear before the cut-off.",
      fields: [{ id: "biz", label: "Business name", type: "text", value: "Northfield Leather", half: true }, { id: "cta", label: "Button", type: "select", half: true, value: "Learn more", options: ["None", "Book", "Order online", "Buy", "Learn more", "Sign up", "Call now"] }, { id: "text", label: "Post text", type: "textarea", rows: 6, value: "New this week: hand stitched card holders in three colours. Each one is cut from full grain leather in our Leeds studio and will last for years. Drop in on Saturday to see them, or order online with free UK delivery." }],
      run: function (v) {
        var t = v.text.trim(), n = t.length, LIMIT = 1500, FOLD = 100;
        if (!t) return { note: "Write a post to preview it." };
        var c = [];
        c.push(n > LIMIT ? ["fail", "The post is " + fmt(n) + " characters. The limit is " + fmt(LIMIT) + ".", "Cut " + fmt(n - LIMIT) + " characters."] : ["pass", fmt(n) + " of " + fmt(LIMIT) + " characters used."]);
        c.push(n > 300 ? ["info", "Posts are easier to read when short. Around 150 to 300 characters is a common guide."] : ["pass", "Short enough to read at a glance."]);
        if (/\b(\+?\d[\d ()-]{8,}\d)\b/.test(t)) c.push(["warn", "The text seems to contain a phone number. Google can reject posts with phone numbers in the text; use the Call now button instead."]);
        if (/https?:\/\/|www\./i.test(t)) c.push(["info", "The text contains a link. Links in the text are not clickable; put the address on the button instead."]);
        if (t === t.toUpperCase() && /[A-Z]{12,}/.test(t)) c.push(["warn", "The post is all capitals, which reads as shouting and can be rejected."]);
        var cut = n > FOLD ? t.slice(0, FOLD).replace(/\s+\S*$/, "") + "..." : t;
        var html = '<div style="max-width:420px;font-family:Arial,sans-serif;background:#fff;color:#202124;border:1px solid #e3e3e3;border-radius:12px;padding:14px 16px"><div style="font-weight:700;font-size:15px">' + esc(v.biz.trim() || "Business name") + '</div><div style="font-size:12px;color:#70757a;margin-bottom:8px">Posted just now</div><div style="font-size:14px;line-height:1.5">' + esc(cut) + "</div>" + (v.cta !== "None" ? '<div style="margin-top:10px;color:#1a73e8;font-size:14px;font-weight:700">' + esc(v.cta) + "</div>" : "") + "</div>";
        return [{ stats: [["Characters", fmt(n)], ["Remaining", fmt(LIMIT - n)], ["Words", fmt(PA.words(t).length)]] }, { title: "Checks", checks: c }, { title: "Preview before the cut-off", html: html }, { note: "The preview shows roughly the first 100 characters, which is about what appears before a reader has to tap for more. The exact cut-off varies by device, so lead with the important part." }];
      },
      guide: {
        about: [
          "Posts on a Google Business Profile appear on your listing in Search and Maps. The text can run to 1,500 characters, but only the opening lines show until someone taps the post, so the first sentence carries the message. This tool counts the characters, flags things that commonly get posts rejected, and previews the visible part.",
          "Write the offer or news first, then the detail. Use the button for the action you want, since links and phone numbers typed into the text do not work as links.",
        ],
        faq: [
          ["How long should a Business Profile post be?", "Up to 1,500 characters is allowed. Short posts of a few sentences usually work best because little of the text shows without a tap."],
          ["Why was my post rejected?", "Common causes are a phone number in the text, content judged off-topic or promotional in a restricted category, or an image that breaks the content rules."],
          ["Do posts help rankings?", "They are not known to be a direct ranking factor. They keep the listing current and give searchers a reason to click or call."],
        ],
      },
    },
    {
      slug: "service-area-title-generator", name: "Service Area Page Title Generator", kind: "C",
      lead: "Generate title tags, H1 headings and URL slugs for every combination of your services and the towns you cover.",
      fields: [{ id: "services", label: "Services", hint: "one per line", type: "textarea", rows: 3, value: "Boiler Repair\nBoiler Installation", half: true }, { id: "cities", label: "Towns or areas", hint: "one per line", type: "textarea", rows: 3, value: "Leeds\nBradford\nWakefield", half: true }, { id: "brand", label: "Business name", type: "text", value: "Aire Heating", half: true }, { id: "pattern", label: "Title pattern", type: "select", half: true, value: "{service} in {city} | {brand}", options: ["{service} in {city} | {brand}", "{city} {service} | {brand}", "{service} {city}: Local, Insured Engineers | {brand}", "{service} in {city}: Free Quotes | {brand}"] }],
      run: function (v) {
        var S = PA.uniq(PA.lines(v.services)), C = PA.uniq(PA.lines(v.cities)), brand = v.brand.trim();
        if (!S.length || !C.length) return { note: "Add at least one service and one town." };
        if (S.length * C.length > 500) return { verdict: ["bad", "Too many", "That is " + fmt(S.length * C.length) + " combinations. Keep it to 500 or fewer per run."] };
        var rows = [], long = 0, fill = function (p, s, c) { var t = p.replace(/\{service\}/g, s).replace(/\{city\}/g, c).replace(/\{brand\}/g, brand); return brand ? t : t.replace(/\s*\|\s*$/, ""); };
        S.forEach(function (s) { C.forEach(function (c) { var t = fill(v.pattern, s, c), px = PA.pixelWidth ? Math.round(PA.pixelWidth(t, 20)) : t.length * 9; if (px > 580) long++; rows.push([t, t.length, px > 580 ? { badge: "warn", text: "Long" } : { badge: "ok", text: "Fits" }, s + " in " + c, "/" + PA.slugify(s) + "-" + PA.slugify(c) + "/"]); }); });
        return [
          { stats: [["Pages", rows.length], ["Titles likely to be cut", long]] },
          { title: "Titles, headings and URLs", csv: "service-area-titles.csv", table: { head: ["Title tag", "Characters", "Width", "H1", "URL slug"], rows: rows, max: 500 } },
          { note: "Only build a page for a town if you can say something specific about working there: jobs completed, travel time, local regulations, reviews from that area. Pages that differ only in the town name are doorway pages under Google's spam policies." },
        ];
      },
      guide: {
        about: [
          "A business that travels to customers often needs a page for each service in each town it covers. This generator produces a consistent title tag, H1 and URL slug for every combination, and flags titles that are likely to be cut off in search results.",
          "Titles are the easy part. Each page must earn its place with content specific to that town. Google's spam policies name doorway pages, sets of near-identical pages that swap only the location, as a violation, and they tend to be ignored or filtered even when no penalty follows.",
        ],
        faq: [
          ["How many location pages should I make?", "As many as you can write real, distinct content for. A few strong pages for the towns that matter beat hundreds of copies."],
          ["Should the town or the service come first in the title?", "Either works. Lead with what people in your trade search for most; many searchers type the service first and the town second."],
          ["Do I need an address in each town?", "No. Service area pages can rank in the normal results without an office there. The map pack is different: it depends on your Business Profile's location."],
        ],
      },
    },
    {
      slug: "citation-tracker-builder", name: "Local Citation Tracker Builder", kind: "C",
      lead: "Build a checklist of business directories for your country and trade, and export it as a spreadsheet to track each listing.",
      fields: [{ id: "country", label: "Country", type: "select", half: true, value: "US", options: [["US", "United States"], ["GB", "United Kingdom"], ["CA", "Canada"], ["AU", "Australia"], ["IN", "India"], ["other", "Other"]] }, { id: "trade", label: "Industry", type: "select", half: true, value: "home", options: [["none", "General"], ["home", "Home services and trades"], ["food", "Restaurants and food"], ["travel", "Hotels and travel"], ["legal", "Legal"], ["health", "Medical and dental"], ["property", "Property"], ["auto", "Automotive"]] }, { id: "biz", label: "Business name", type: "text", value: "", half: true, hint: "optional, added to the sheet" }, { id: "extra", label: "Extra directories", hint: "optional, one per line", type: "textarea", rows: 2, value: "", half: true }],
      run: function (v) {
        var list = DIRS.filter(function (d) { return (d[2] === "all" || d[2].split(",").indexOf(v.country) > -1) && (d[3] === "all" || d[3].split(",").indexOf(v.trade) > -1); });
        var rows = list.map(function (d) { return [d[0], d[4], d[1] ? { href: d[1], text: PA.host(d[1]) } : "Search for yours", "To do", "", ""]; });
        PA.lines(v.extra).forEach(function (x) { rows.push([x, "Added by you", "", "To do", "", ""]); });
        return [
          { stats: [["Directories", rows.length], ["Core listings", list.filter(function (d) { return d[4] === "Core"; }).length], ["Industry sites", list.filter(function (d) { return d[4] === "Industry"; }).length]] },
          { title: "Citation tracker" + (v.biz.trim() ? " for " + v.biz.trim() : ""), csv: "citation-tracker.csv", table: { head: ["Directory", "Type", "Where to list", "Status", "Listing URL", "NAP matches?"], rows: rows, max: 200 } },
          { note: "Download the CSV and fill in Status, Listing URL and NAP matches as you go. Start with the core listings; they carry the most weight. Directories change their terms and some charge for extras, so check each one before signing up. A basic listing is normally free." },
        ];
      },
      guide: {
        about: [
          "A citation is any mention of your business name, address and phone number on another site, most often a directory. A consistent set of listings on the main platforms helps search engines trust your details and gives customers more ways to find you. This tool builds a starting list for your country and industry and exports it as a sheet with columns for tracking.",
          "Quality beats quantity. The core four, Google Business Profile, Bing Places, Apple Business Connect and Facebook, matter most, followed by the directories people in your country and trade really use.",
        ],
        faq: [
          ["How many citations do I need?", "There is no target number. Cover the core platforms, the main directories in your country and the leading sites for your industry, and make sure every one is accurate."],
          ["Are paid directory listings worth it?", "Rarely for SEO. A free basic listing gives the citation. Pay only if the directory itself sends you customers."],
          ["Do citations still matter for local rankings?", "They matter less than they once did compared with your Business Profile, reviews and website, but accurate core listings remain a basic expectation."],
        ],
      },
    },
    {
      slug: "qr-code-generator", name: "QR Code Generator", kind: "C", live: true,
      lead: "Create a QR code for a review link, website, menu or any text, and download it as PNG or SVG. Free, with no sign-up or expiry.",
      fields: [{ id: "text", label: "Link or text", type: "text", value: "https://example.com/review" }, { id: "size", label: "Size in pixels", type: "select", half: true, value: "512", options: ["256", "512", "1024", "2048"] }, { id: "ec", label: "Error correction", type: "select", half: true, value: "M", options: [["L", "Low (smallest code)"], ["M", "Medium"], ["Q", "High"], ["H", "Highest (best with a logo or wear)"]] }, { id: "fg", label: "Colour", type: "text", value: "#000000", half: true }, { id: "bg", label: "Background", type: "text", value: "#ffffff", half: true }],
      run: function (v, ctx) {
        var text = v.text.trim();
        if (!text) return { note: "Type a link or some text." };
        var hex = function (s, d) { return /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(String(s).trim()) ? String(s).trim() : d; }, fg = hex(v.fg, "#000000"), bg = hex(v.bg, "#ffffff"), size = +v.size || 512;
        return ctx.lib("qrcode").then(function () {
          var make = typeof qrcode === "function" ? qrcode : (typeof window !== "undefined" && window.qrcode); // eslint-disable-line no-undef
          if (!make) throw new Error("The QR library did not load. Reload the page and try again.");
          if (make.stringToBytesFuncs && make.stringToBytesFuncs["UTF-8"]) make.stringToBytes = make.stringToBytesFuncs["UTF-8"]; // the default keeps only the low byte of each character
          var qr = make(0, v.ec);
          qr.addData(text, "Byte"); qr.make();
          var n = qr.getModuleCount(), quiet = 4, total = n + quiet * 2, path = "";
          for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (qr.isDark(r, c)) path += "M" + (c + quiet) + " " + (r + quiet) + "h1v1h-1z";
          var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + " " + total + '" width="' + size + '" height="' + size + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="' + bg + '"/><path d="' + path + '" fill="' + fg + '"/></svg>';
          var png = "";
          if (typeof document !== "undefined" && document.createElement) { try { var cv = document.createElement("canvas"), k = Math.max(1, Math.floor(size / total)); cv.width = cv.height = k * total; var g = cv.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = fg; for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (qr.isDark(y, x)) g.fillRect((x + quiet) * k, (y + quiet) * k, k, k); png = cv.toDataURL("image/png"); } catch (e) { png = ""; } }
          var lum = function (h) { h = h.slice(1); if (h.length === 3) h = h.replace(/./g, "$&$&"); return (parseInt(h.slice(0, 2), 16) * 299 + parseInt(h.slice(2, 4), 16) * 587 + parseInt(h.slice(4, 6), 16) * 114) / 1000; };
          return [
            { html: '<div style="text-align:center"><div style="display:inline-block;max-width:280px;width:100%;line-height:0">' + svg.replace(/width="\d+" height="\d+"/, 'width="100%"') + "</div>" + (png ? '<p style="margin-top:14px"><a class="btn" download="qr-code.png" href="' + png + '">Download PNG</a></p>' : "") + "</div>" },
            { stats: [["Modules", n + " x " + n], ["Characters", text.length], ["Error correction", v.ec]] },
            lum(fg) > lum(bg) - 80 ? { verdict: ["warn", "Low contrast", "The code colour should be much darker than the background, or many phone cameras will fail to read it."] } : null,
            { title: "SVG, for print", code: svg, download: "qr-code.svg", mime: "image/svg+xml" },
            { note: "The code holds your link directly, so it never expires and nothing tracks the scans. Test it with a phone before printing, and print it at least 2 cm (0.8 in) wide." },
          ];
        }, function () { return [{ note: "The QR code is drawn in your browser. If it does not appear, reload the page." }]; });
      },
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against Denso Wave's QR code documentation and Google Business Profile Help",
      guideSources: [
        { name: "DENSO WAVE: QR Code standardization", url: "https://www.qrcode.com/en/about/standards.html" },
        { name: "DENSO WAVE: Error correction feature", url: "https://www.qrcode.com/en/about/error_correction.html" },
        { name: "DENSO WAVE: Information capacity and versions of QR Code", url: "https://www.qrcode.com/en/about/version.html" },
        { name: "DENSO WAVE: Point for determining the code area", url: "https://www.qrcode.com/en/howto/code.html" },
        { name: "Google Business Profile Help: Tips to get more reviews", url: "https://support.google.com/business/answer/3474122?hl=en" },
      ],
      guide: {
        about: [
          "A QR code turns a link into a pattern a phone camera can read. Local businesses put them on counters, receipts, menus and vans to send people straight to a review form, booking page or website. This generator draws the code in your browser and gives you a PNG for screens and an SVG that stays sharp at any print size.",
          "The code is static: it stores the link itself, with no redirect service in between. It works for as long as the link does, with no subscription and no scan limit. The trade-off is that you cannot change the destination later or count scans from the code alone.",
          "The pattern grows with what you put in it. According to [Denso Wave](https://www.qrcode.com/en/about/version.html), which invented the QR code, there are 40 versions, from 21 by 21 modules (the small squares) at Version 1 to 177 by 177 at Version 40, adding 4 modules per side at each step. The generator picks the smallest version that holds your text at the error correction level you choose.",
        ],
        how: [
          "Paste the full link, including https://, into Link or text. A shorter link gives a smaller, easier to scan pattern.",
          "Choose Size in pixels: 512 suits screens and documents, 2048 suits large prints. The SVG download is a vector, so it scales to any size.",
          "Pick an error correction level. Medium is the default; choose Highest if the code will be small, outdoors or partly covered by a logo.",
          "Keep the code colour much darker than the background. The tool warns when the contrast looks too low for phone cameras.",
          "Scan the result with two different phones, then download the PNG or copy the SVG.",
        ],
        sections: [
          {
            h: "Which QR code error correction level should I choose?",
            p: [
              "Error correction is extra data that lets a scanner rebuild a code that is dirty, scratched or partly covered. Denso Wave's [standards page](https://www.qrcode.com/en/about/standards.html) says the four levels restore about 7% (L), 15% (M), 25% (Q) and 30% (H) of the codewords, and its [error correction page](https://www.qrcode.com/en/about/error_correction.html) notes that Level M is the one most often chosen. The menu here labels them Low, Medium, High and Highest.",
              "More correction costs space. The same link needs more modules at a higher level, so each module prints smaller at a fixed width. The table shows the grid this generator draws for a 50 character and a 100 character link, before the margin is added.",
            ],
            table: {
              head: ["Level", "Restores about", "50 character link", "100 character link"],
              rows: [
                ["L, Low", "7%", "29 x 29, Version 3", "37 x 37, Version 5"],
                ["M, Medium", "15%", "33 x 33, Version 4", "41 x 41, Version 6"],
                ["Q, High", "25%", "37 x 37, Version 5", "49 x 49, Version 8"],
                ["H, Highest", "30%", "41 x 41, Version 6", "57 x 57, Version 10"],
              ],
            },
            after: [
              "Denso Wave suggests Q or H where codes get dirty, such as a factory floor, and L for clean surfaces carrying a lot of data. For a sticker on a counter or a table tent, M is enough. For a code with a logo over its centre, or one that will live outdoors, use H.",
            ],
          },
          {
            h: "How big should a printed QR code be?",
            p: [
              "Work it out from the module size. Denso Wave's [sizing guide](https://www.qrcode.com/en/howto/code.html) requires a clear margin, the quiet zone, four modules wide on every side. The printed width is therefore the module count plus 8, multiplied by the width of one module. This generator always includes that margin, so do not crop it away.",
              "Take the default example, https://example.com/review, at Medium: 25 by 25 modules, or 33 with the margin. Printed 2 cm wide, the smallest size the tool suggests, each module is about 0.6 mm. A 100 character link at Highest is 57 modules, 65 with the margin, so at the same 2 cm each module shrinks to about 0.3 mm. To keep 0.6 mm modules, print that code about 4 cm wide, or shorten the link.",
              "Distance matters as much as size: a poster read from across a room needs a far larger code than a business card read at arm's length. Test the printed proof at the real distance.",
              "The PNG is drawn with a whole number of pixels per module, so it can come out slightly under the size you pick. At 512 pixels the default example is 495 pixels wide, 15 per module. Use the SVG for print work.",
            ],
          },
          {
            h: "Static and dynamic QR codes",
            p: [
              "A static code, the kind made here, carries your link in the pattern. It never expires, needs no account, cannot be switched off by anyone else, and records nothing about who scans it. It is also fixed: to change where it points you print a new code, so encode a link you control, such as a page on your own site that you can redirect later.",
              "A dynamic code carries a short link on a service that forwards each scan to your real address. That lets you change the destination and count scans, but the code stops working if the subscription lapses or the service closes.",
              "Plain text works as well as links. The generator encodes it as UTF-8, so accented letters, other scripts and emoji survive, though phones only offer to open text that is a web address. Denso Wave gives the largest capacity as 2,953 bytes of binary data, which fills a 177 by 177 grid.",
            ],
          },
        ],
        faq: [
          ["Do these QR codes expire?", "No. The link is encoded in the pattern itself, so the code works for as long as the link does. Codes that expire are dynamic codes that route through a paid service."],
          ["Can I put a logo in the middle of a QR code?", "Yes, if you choose Highest error correction and keep the logo small. A logo hides modules, and the code only scans while the hidden part is within what error correction can rebuild. Test the finished design on several phones before printing."],
          ["How do I make a QR code for Google reviews?", "[Google Business Profile Help](https://support.google.com/business/answer/3474122?hl=en) suggests asking customers to visit a Google link or scan a QR code to leave a review. Copy the review link from your Business Profile, or build one with the review link generator in this toolkit, paste it here and print the code where customers finish their visit."],
          ["Can I count how many people scan my code?", "Not from the code itself, because a static code has no service in between. Add UTM parameters to the link before you generate the code, for example utm_source=qr and utm_medium=print, and the visits show up in your analytics under that source."],
          ["Why will my QR code not scan?", "The usual causes are low contrast, a light code on a dark background that some scanners cannot read, a margin cropped away, or modules printed too small. Make the code dark on light, keep the white border, print it larger, or shorten the link so the pattern is less dense."],
        ],
      },
    },
    {
      slug: "geo-meta-tag-generator", name: "Geo Meta Tag Generator", kind: "C",
      lead: "Generate geo.region, geo.placename, geo.position and ICBM meta tags for a location.",
      fields: [{ id: "place", label: "Place name", type: "text", value: "Leeds", half: true }, { id: "region", label: "Region code", hint: "ISO 3166, e.g. GB-LDS or US-NY", type: "text", value: "GB-LDS", half: true }, { id: "lat", label: "Latitude", type: "text", value: "53.7997", half: true }, { id: "lng", label: "Longitude", type: "text", value: "-1.5492", half: true }],
      run: function (v) {
        var lat = num(v.lat), lng = num(v.lng), c = [], tags = [], region = v.region.trim().toUpperCase();
        if (region) { if (/^[A-Z]{2}(-[A-Z0-9]{1,3})?$/.test(region)) tags.push('<meta name="geo.region" content="' + region + '">'); else c.push(["fail", "The region code should be a country code, optionally with a subdivision, such as US-NY or GB-LDS."]); }
        if (v.place.trim()) tags.push('<meta name="geo.placename" content="' + esc(v.place.trim()) + '">');
        if (v.lat.trim() || v.lng.trim()) {
          if (lat === null || lng === null || Math.abs(lat) > 90 || Math.abs(lng) > 180) c.push(["fail", "Latitude must be between -90 and 90 and longitude between -180 and 180."]);
          else { tags.push('<meta name="geo.position" content="' + lat + ";" + lng + '">'); tags.push('<meta name="ICBM" content="' + lat + ", " + lng + '">'); }
        }
        if (!tags.length) return [{ note: "Fill in a place, region code or coordinates." }].concat(c.length ? [{ title: "Problems", checks: c }] : []);
        if (!c.length) c.push(["pass", tags.length + " tag(s) generated."]);
        return [{ title: "Checks", checks: c }, { title: "Add inside <head>", code: tags.join("\n") }, { note: "Google has said it does not use geo meta tags. Bing has said it may use them as one signal of a page's location. For local search, LocalBusiness structured data and a Business Profile carry far more weight." }];
      },
      guide: {
        about: [
          "Geo meta tags state where a page's subject is located: the country and region, the place name, and the latitude and longitude. This generator writes all four from a short form and checks that the values are in range.",
          "Keep expectations modest. Google has stated that it ignores these tags and relies on other signals. Bing has said it can use them. They are quick to add and harmless, but they are no substitute for structured data, a verified Business Profile and a visible address on the page.",
        ],
        faq: [
          ["Do geo meta tags help rankings?", "Not in Google, which has said it does not use them. They may be one small location signal for Bing."],
          ["What is the ICBM tag?", "An older format for the same coordinates as geo.position. Some directories and tools still read it, so the two are normally added together."],
          ["Where do I find the region code?", "ISO 3166-2 codes combine the country code and a subdivision, such as US-CA for California. The country code alone is also valid."],
        ],
      },
    },
    {
      slug: "coordinates-finder", name: "Latitude and Longitude Finder", kind: "A", button: "Find coordinates",
      lead: "Find the latitude and longitude of any address or place, with the GeoCoordinates markup for your schema.",
      fields: [{ id: "q", label: "Address or place", type: "text", placeholder: "10 Downing Street, London" }],
      test: { q: "10 Downing Street, London" },
      run: function (v, ctx) {
        var q = v.q.trim();
        if (!q) throw new Error("Type an address or place name.");
        return ctx.up("nominatim", { q: q }).then(function (d) {
          if (!d.results || !d.results.length) return [{ verdict: ["warn", "Not found", "OpenStreetMap has no match for \"" + q + "\". Try a simpler form: street, town and country."] }];
          /* Keep six decimals as written: Google's LocalBusiness geo needs at least five, and Number() would drop trailing zeros. */
          var r = d.results[0], lat = r.lat.toFixed(6), lon = r.lon.toFixed(6);
          return [
            { stats: [["Latitude", lat], ["Longitude", lon], ["Country", r.countryCode || r.country || "Unknown"]] },
            { title: "Best match", text: r.name },
            { title: "Matches", csv: "coordinates.csv", table: { head: ["Place", "Latitude", "Longitude", "Type", "Map"], rows: d.results.map(function (x) { return [x.name, x.lat.toFixed(6), x.lon.toFixed(6), x.type, { href: "https://www.openstreetmap.org/?mlat=" + x.lat + "&mlon=" + x.lon + "#map=17/" + x.lat + "/" + x.lon, text: "View" }]; }) } },
            { title: "Schema markup for the best match", code: '"geo": {\n  "@type": "GeoCoordinates",\n  "latitude": ' + lat + ',\n  "longitude": ' + lon + '\n}' },
            { title: "Decimal pair", code: lat + ", " + lon },
            { note: "Geocoding by OpenStreetMap Nominatim. Data © OpenStreetMap contributors. Check the pin on the map: a match can land on the street or postcode centre instead of the building." },
          ];
        });
      },
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against Google Search Central's LocalBusiness structured data documentation and the Nominatim usage policy",
      guideSources: [
        { name: "Google Search Central: LocalBusiness structured data", url: "https://developers.google.com/search/docs/appearance/structured-data/local-business" },
        { name: "OpenStreetMap Foundation: Nominatim usage policy", url: "https://operations.osmfoundation.org/policies/nominatim/" },
      ],
      guide: {
        about: [
          "Latitude and longitude pin a location exactly, and several SEO tasks need them: the geo property in LocalBusiness markup, geo meta tags, and store locator data. This tool looks up an address or place name in OpenStreetMap and returns the coordinates in decimal degrees, ready to paste.",
          "Always check the result on the map. Free geocoders sometimes resolve an address to the middle of the street or postcode. For a shopfront, a few metres can matter, and you can read the exact position by right-clicking the building in any map application.",
        ],
        how: [
          "Type an address or place name. A full postal address works best, and landmarks and business names often work too. The test address, 10 Downing Street, London, returns 51.503488, -0.127696.",
          "Press Find coordinates. The best match comes first, and up to five matches are listed with their type and a link to view each one on OpenStreetMap.",
          "Open the View link for the best match and check that the pin sits on the building, not in the middle of the street or the postcode area.",
          "Copy the schema snippet into your LocalBusiness markup, or copy the decimal pair for a map embed, a spreadsheet or a store locator.",
        ],
        sections: [
          {
            h: "What precision does LocalBusiness markup need?",
            p: [
              "Google's [LocalBusiness structured data documentation](https://developers.google.com/search/docs/appearance/structured-data/local-business) lists geo as GeoCoordinates, with geo.latitude and geo.longitude as numbers, and for each one says the precision must be at least 5 decimal places. The tool always writes six. A degree of latitude is about 111 kilometres, so the fifth decimal place is worth about 1.1 metres and the sixth about 11 centimetres, which is finer than any geocoder's pin.",
              "The six places are kept exactly as written, trailing zeros included. The Eiffel Tower geocodes to 48.858260, 2.294501. Converted to an ordinary number the latitude would lose its last zero and read 48.85826, which still has five places, but a coordinate ending in two zeros would drop to four and miss Google's rule. JSON allows trailing zeros in a number, so the snippet keeps them.",
            ],
            table: {
              head: ["Decimal places", "Example latitude", "Roughly how precise"],
              rows: [
                ["2", "51.50", "1.1 km"],
                ["3", "51.503", "110 m"],
                ["4", "51.5035", "11 m"],
                ["5", "51.50349", "1.1 m"],
                ["6", "51.503488", "11 cm"],
              ],
            },
            after: ["These distances are for latitude. A degree of longitude narrows towards the poles, so at London's latitude each place of longitude is about 60 percent as wide."],
          },
          {
            h: "Why does the pin land in the wrong place?",
            p: [
              "Geocoding matches text against a database, and OpenStreetMap's coverage of house numbers varies from country to country and town to town. When there is no exact number it falls back to the street, the postcode area or the town, and returns the centre of that shape. The Type column shows what kind of feature matched, so a road or a whole town in that column means the pin is only approximate.",
              "For a shopfront, correct the position by hand. Open the View link, find the building, and read its coordinates from the map, or right click the entrance in any map application. Use the entrance or the middle of the building, and use the same pair everywhere the business appears: the website markup, the business profile and directory listings.",
              "Latitude comes first and is negative south of the equator; longitude is negative west of Greenwich. Swapping them is the most common mistake: 51.503488, -0.127696 is in Westminster, while -0.127696, 51.503488 is in the Indian Ocean.",
            ],
          },
          {
            h: "How does the tool use OpenStreetMap?",
            p: [
              "Lookups go to Nominatim, OpenStreetMap's geocoder, from this site's server. The [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/) sets an absolute maximum of 1 request per second, asks for a User-Agent that identifies the application, asks for attribution to be clearly displayed, and says bulk geocoding of larger amounts of data is not encouraged and results must be cached. The tool sends an identifying User-Agent, shows the OpenStreetMap credit with every result, and caches each answer for an hour.",
              "That makes it the right tool for looking up a handful of locations, not for geocoding a spreadsheet of thousands of addresses. For bulk work use a commercial geocoding service or run your own Nominatim server, and keep the OpenStreetMap credit wherever you publish its data.",
            ],
          },
        ],
        faq: [
          ["How many decimal places do I need?", "Google's LocalBusiness markup needs at least five, which is about a metre. The tool gives six, about 11 centimetres, and keeps them even when the last digits are zeros."],
          ["Which comes first, latitude or longitude?", "Latitude, the north-south value, is written first. Negative latitude is south of the equator and negative longitude is west of Greenwich."],
          ["Why is my address not found?", "OpenStreetMap coverage of house numbers varies. Try the street and town alone, or a nearby landmark, then fine-tune on the map."],
          ["Can I paste the schema snippet straight into my markup?", "Yes, inside the object that describes your business, next to properties such as name, address and telephone in a LocalBusiness block. The snippet is a single geo property, not a complete JSON-LD script, so it needs a comma before or after it."],
          ["Do I need to credit OpenStreetMap?", "The Nominatim usage policy asks for clear attribution, which is why every result carries the OpenStreetMap credit. Coordinates for your own business in your own markup need nothing extra; if you publish maps or data built from OpenStreetMap, credit its contributors."],
        ],
      },
    },
    {
      slug: "google-review-link-generator", name: "Google Review Link Generator", kind: "A", button: "Create review link",
      premium: [{ feature: "places", fields: ["q"], title: "Business name search", text: "Type your business name and town and get the review link in one step. Until it opens, paste your Place ID instead; it gives exactly the same link." }],
      lead: "Create a direct link that opens the write-a-review box for your business on Google.",
      fields: [{ id: "q", label: "Business name and town", type: "text", placeholder: "Northfield Leather, Leeds", half: true }, { id: "pid", label: "Or your Place ID", hint: "starts with ChIJ; skips the search", type: "text", placeholder: "ChIJ...", half: true }],
      test: { pid: "ChIJN1t_tDeuEmsRUsoyG83frY4" },
      run: function (v, ctx) {
        var pid = v.pid.trim(), q = v.q.trim();
        var links = function (id, label) { var u = "https://search.google.com/local/writereview?placeid=" + encodeURIComponent(id); return [{ title: "Review link" + (label ? " for " + label : ""), code: u }, { html: '<p><a class="btn" href="' + esc(u) + '" target="_blank" rel="noopener">Test the link</a></p>' }, { title: "Link to the listing", code: "https://www.google.com/maps/place/?q=place_id:" + encodeURIComponent(id) }, { note: "Share the review link by email, text or a QR code. Google's rules allow asking every customer for an honest review, but not offering rewards or asking only satisfied customers." }]; };
        var manual = { title: "Find your Place ID yourself", text: ["Search for Google's Place ID Finder, type your business name into its map, and copy the ID that starts with ChIJ.", "Or sign in to your Google Business Profile, choose Ask for reviews, and copy the short link Google gives you. That link does the same job."] };
        if (pid) { if (!/^[A-Za-z0-9_-]{20,}$/.test(pid)) throw new Error("That does not look like a Place ID. It is a long code that usually starts with ChIJ."); return links(pid, ""); }
        if (!q) throw new Error(ctx.features && ctx.features.places ? "Type your business name and town, or paste a Place ID." : "Paste your Place ID to build the link. It is a long code that usually starts with ChIJ.");
        return ctx.up("places", { q: q }).then(null, function () { return { ok: false }; }).then(function (d) {
          if (d && d.ok === false) return [{ premium: ["Business name search", "Finding your business by name is a premium feature, coming soon. You can build the same link right now with your Place ID."] }, manual, { note: "Paste the Place ID into the second box above to build your link." }];
          if (!d.results || !d.results.length) return [{ verdict: ["warn", "No match", "Google returned no business for \"" + q + "\". Add the town, or paste the Place ID."] }, manual];
          var r = d.results[0];
          return [{ title: "Matches", table: { head: ["Business", "Address", "Rating", "Reviews", "Place ID"], rows: d.results.map(function (x) { return [x.maps ? { href: x.maps, text: x.name } : x.name, x.address, x.rating === null ? "None" : x.rating, fmt(x.reviews), x.placeId]; }) } }].concat(links(r.placeId, r.name));
        });
      },
      guide: {
        about: [
          "The fewer steps between a customer and the review form, the more reviews you get. Google has a link format that opens the review box for a specific business directly. It is built from the business's Place ID, the identifier Google Maps uses for every listing. This tool finds the ID from your business name, or takes one you paste, and builds the link.",
          "You can get the same result from inside your Business Profile under Ask for reviews. This tool is handy when you manage listings for clients or want links for several locations.",
        ],
        faq: [
          ["What is a Place ID?", "A code, usually starting with ChIJ, that identifies one place in Google Maps. It stays the same unless the listing is merged or substantially changed."],
          ["Does the reviewer need a Google account?", "Yes. The link opens the review form, and Google asks people to sign in before posting."],
          ["Can I ask customers to leave five stars?", "Ask for an honest review. Telling customers which rating to give, or rewarding reviews, breaks Google's policies and can get reviews removed."],
        ],
      },
    },
    {
      slug: "review-reply-generator", name: "Review Reply Generator", kind: "AI", button: "Write replies",
      lead: "Draft polite, professional replies to customer reviews, for praise and for complaints.",
      fields: [{ id: "review", label: "The review", type: "textarea", rows: 4, placeholder: "Paste the customer's review" }, { id: "rating", label: "Star rating", type: "select", half: true, value: "5", options: ["5", "4", "3", "2", "1"] }, { id: "tone", label: "Tone", type: "select", half: true, value: "warm", options: [["warm", "Warm"], ["professional", "Professional"], ["brief", "Brief"]] }, { id: "biz", label: "Business name", type: "text", half: true, value: "" }, { id: "name", label: "Reviewer's first name", type: "text", half: true, value: "" }, { id: "contact", label: "Contact for follow-up", hint: "optional email or phone, used in replies to low ratings", type: "text", value: "" }],
      test: { review: "Great service, the engineer arrived on time and fixed our boiler in under an hour.", rating: "5", biz: "Aire Heating", name: "Priya" },
      run: function (v, ctx) {
        var review = v.review.trim(), stars = +v.rating || 5, biz = v.biz.trim() || "our business", name = v.name.trim();
        if (!review) throw new Error("Paste the review you want to reply to.");
        var set = REPLY[stars >= 4 ? "pos" : stars === 3 ? "mid" : "neg"], contact = v.contact.trim() ? " on " + v.contact.trim() : "";
        var tpl = set.map(function (t) { var s = t.replace(/\{biz\}/g, biz).replace(/\{contact\}/g, contact); s = name ? s.replace(/\{name\}/g, name) : s.replace(/^\{name\}, (\w)/, function (m, c) { return c.toUpperCase(); }).replace(/, \{name\}/g, "").replace(/\{name\}\s*/g, ""); if (v.tone === "brief") s = PA.sentences(s).slice(0, 2).join(" "); return s; });
        return ctx.ai("seo_review_reply", { review: review, rating: String(stars), tone: v.tone, business: biz, reviewer: name, contact: v.contact.trim() }).then(function (ai) {
          var list = ai && Array.isArray(ai.replies) && ai.replies.length ? ai.replies.map(String) : tpl, out = [];
          list.slice(0, 3).forEach(function (r, i) { out.push({ title: "Reply " + (i + 1) + " (" + r.length + " characters)", code: r }); });
          out.push({ note: (ai ? "Written by AI from the review you pasted." : "Standard replies for a " + stars + "-star review. Add a detail from the review so it reads as personal.") + " Read every reply before posting and check the facts. Never confirm private details about a customer in public, which matters most for medical, legal and financial businesses." });
          return out;
        });
      },
      guide: {
        about: [
          "Replying to reviews shows future customers how you treat people, and Google recommends that businesses respond. This tool drafts three replies for any review. For praise, it thanks the customer without sounding scripted. For complaints, it apologises once, does not argue, and moves the conversation to a private channel.",
          "Treat the drafts as a start. The best replies mention something specific from the review, and a negative review deserves a reply written with the facts in front of you.",
        ],
        faq: [
          ["Should I reply to every review?", "Reply to all negative and mixed reviews, and to as many positive ones as you reasonably can. A short thank-you is enough for praise."],
          ["How should I answer an unfair review?", "Stay calm and factual, keep it short, and invite the person to contact you directly. You are writing for the next reader as much as for the reviewer. Flag reviews that break the platform's rules."],
          ["Do review replies help local rankings?", "Google says responding to reviews shows you value customers. Whether it directly moves rankings is not confirmed; it clearly affects whether searchers choose you."],
        ],
      },
    },
  ]);
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
