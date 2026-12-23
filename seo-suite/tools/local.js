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
      lead: "Work out how many new reviews you need to raise your average star rating to a target, with the rating after and the reviews needed for other targets.",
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
      guideUpdated: "December 2026 against Google Business Profile Help on review scores and getting reviews, Google Maps' user contributed content policy and the FTC rule on consumer reviews",
      guide: {
        about: [
          "The Review Rating Calculator is a free Passive Array tool, with no sign-up, that works out how many new reviews a business needs to raise its average star rating from the current figure to a target. It takes four numbers: the current average, the number of reviews, the target, and the average star rating the new reviews are expected to have. The calculation runs in your browser, so nothing you type is sent anywhere.",
          "The Review Rating Calculator uses the arithmetic of an average. With a current average c from n reviews, a target t and new reviews averaging s stars, the number of new reviews needed is n multiplied by (t minus c), divided by (s minus t), rounded up to a whole review. Each new review pulls the average towards its own star rating, and the more reviews a business already has, the smaller each pull.",
          "The formula matches how Google calculates the figure. Google Business Profile Help says, as of December 2026, that the review score is the average of all ratings published on Google for the place or business, on a scale of 1 to 5 stars, and that an updated score can take up to 2 weeks to appear after a new review. The same arithmetic works for any review site that shows a simple average; sites that weight reviews by age or other factors can show a different figure.",
        ],
        how: [
          "Enter the Current average rating as the profile shows it, such as 4.2.",
          "Enter the Number of reviews, such as 86.",
          "Enter the Target rating, such as 4.5.",
          "Enter what the New reviews will average. 5 means every new review is five stars; 4.8 is a more realistic mix of five-star and four-star reviews.",
          "Read the result, which updates as you type, then the table of reviews needed for other targets.",
        ],
        sections: [
          {
            h: "What do the Review Rating Calculator results mean?",
            p: ["The Review Rating Calculator shows three figures, a verdict, notes and a table:"],
            list: [
              "Reviews needed: the number of new reviews, at the average you entered, that brings the true average to the target.",
              "Average after: the average once those reviews are added, to two decimal places.",
              "Total reviews after: the current count plus the reviews needed.",
              "Verdict: the number of reviews needed; Already there when the current average already meets the target; Not reachable when the new reviews would not average more than the target; or Out of range when a rating is outside 1 to 5 or the count is negative.",
              "Displayed rating note: Google shows the score to one decimal place, so the profile may show the target sooner. The Review Rating Calculator assumes ordinary rounding and counts the reviews needed to pass the target minus 0.05.",
              "Reviews needed for other targets: the reviews needed for 4.0, 4.3, 4.5, 4.7, 4.8 and 4.9, listing only targets above the current average and below the new reviews' average.",
            ],
          },
          {
            h: "Example: how many five-star reviews does it take to go from 4.2 to 4.5?",
            p: ["With the Review Rating Calculator's default numbers, a current average of 4.2 from 86 reviews, a target of 4.5 and new reviews that are all five stars, the results are:"],
            list: [
              "Reviews needed: 52, which gives an average of 4.50 from 138 reviews.",
              "Displayed rating: the profile may show 4.5 after about 40 reviews, once the true average passes 4.45.",
              "Other targets: 13 reviews for 4.3, 144 for 4.7, 258 for 4.8 and 602 for 4.9.",
              "A realistic mix: with new reviews averaging 4.8 stars instead of 5, the same business needs 86 new reviews to reach 4.5, and the profile may show 4.5 after about 62.",
            ],
          },
          {
            h: "Why does a rating get harder to raise as it gets higher?",
            p: [
              "Each five-star review lifts the average by less as the average rises, because a five-star review sits only a little above a high average. In the example above, going from 4.2 to 4.3 takes 13 five-star reviews, while reaching 4.9 takes 602, against 258 for 4.8.",
              "The same arithmetic explains why one low rating weighs so much. At an average of A, one one-star review is offset by (A minus 1) divided by (5 minus A) five-star reviews: 4 at an average of 4.2, 7 at 4.5 and 19 at 4.8.",
            ],
          },
          {
            h: "Can I ask customers for reviews to raise my rating?",
            p: [
              "Yes, as long as every customer is asked in the same way for an honest review. Google Business Profile Help says businesses can ask customers to leave a review through a Google link or QR code, and Google prohibits offering incentives, such as free or discounted goods or services, in exchange for reviews. Google Maps' user contributed content policy, as of December 2026, also prohibits discouraging negative reviews, selectively soliciting positive reviews and asking staff to collect a certain number of reviews.",
              "In the United States, the FTC's rule on consumer reviews and testimonials, in force since October 21, 2024, prohibits fake reviews, incentives conditioned on writing reviews that express a particular sentiment, and groundless legal threats, physical threats or intimidation used to prevent or remove negative reviews. Use the Review Rating Calculator to plan how many genuine reviews to ask for, not to set a quota of five-star reviews. The Google Review Link Generator and the QR Code Generator in this toolkit make the review link and a printable code.",
            ],
          },
          {
            h: "What can the Review Rating Calculator not do?",
            p: ["The Review Rating Calculator is arithmetic on the numbers you type. Its limits:"],
            list: [
              "No live data. The Review Rating Calculator does not read a Google Business Profile, so type the average and the count from the profile.",
              "The current average is rounded. A profile that shows 4.2 can really average anywhere from 4.15 to 4.25, so the result is a close estimate, as the tool's own note says.",
              "No other new reviews. The calculation assumes only the planned reviews arrive. Lower ratings from other customers slow the climb.",
              "Removed reviews are not modelled. A review that Google removes changes both the count and the average, so enter the new figures and run the calculation again.",
              "Update delay. Google says an updated review score can take up to 2 weeks to appear.",
              "No reviews yet. With 0 reviews the calculator gives no useful answer; the first review simply sets the average to its own rating.",
            ],
          },
        ],
        faq: [
          ["How is a Google star rating calculated?", "Google Business Profile Help says the review score is the average of all ratings published on Google for the place or business, on a scale of 1 to 5 stars. After a new review, it may take up to 2 weeks for the score to update."],
          ["Can a business get back to a 5.0 rating?", "Not as a true average, once any review below five stars is published and stays up. An average that includes even one lower rating can only approach 5.0, so the Review Rating Calculator reports Not reachable for a target of 5. A displayed 5.0 needs a true average of at least 4.95 under ordinary rounding."],
          ["How many five-star reviews offset one one-star review?", "At an average of 4.2, one one-star review is offset by 4 five-star reviews. At 4.5 it takes 7, and at 4.8 it takes 19. The higher the average, the more five-star reviews each low rating costs."],
          ["Can I get a bad review removed to raise my rating?", "Only if it breaks Google's content policies. Google Business Profile Help says a business that believes a review violates those policies can flag it, and the policies cover issues such as fake engagement and conflicts of interest, so a review that breaks no policy stays up. Reply to the rest calmly; the Review Reply Generator in this toolkit drafts replies."],
          ["Is the Review Rating Calculator free?", "Yes. The Review Rating Calculator is free, needs no sign-up and runs in your browser, so the numbers you type are not sent anywhere."],
        ],
      },
    },
    {
      slug: "nap-consistency-checker", name: "NAP Consistency Checker", kind: "C",
      lead: "Compare your business name, address and phone number across your website, Google Business Profile and directories, and find the listings that do not match.",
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
      guideUpdated: "December 2026 against Google Business Profile Help on local ranking and the Google Business Profile guidelines",
      guide: {
        about: [
          "The NAP Consistency Checker is a free Passive Array tool, with no sign-up, that compares the business name, address and phone number in each of your listings with one correct reference version, and flags every listing where a detail really differs. The tool runs in your browser, so nothing you paste is sent anywhere.",
          "NAP stands for name, address and phone number, the three details that identify a local business on its website, its Google Business Profile, and directories and social profiles such as Bing Places, Yelp, Yell or Facebook. A listing that still shows an old address, an old phone number or a variation of the name sends customers to the wrong place and gives search engines conflicting information about the business.",
          "The NAP Consistency Checker compares each detail in two passes. First it looks for an exact match. If the text differs, it normalises both versions and compares again. Names are lowercased, & becomes and, punctuation is removed, and the words Ltd, Limited, LLC, Inc, Incorporated, Co, Corp, Corporation, PLC, Pty, GmbH and The are dropped. Addresses are lowercased, punctuation is removed and common words are shortened, so Street, Road, Avenue, Lane, Suite and North match St, Rd, Ave, Ln, Ste and N. Phone numbers are reduced to their digits and, when longer than 10 digits, compared on the last 10, so +44 113 496 0000 matches 0113 496 0000.",
        ],
        how: [
          "On the first line, enter the correct details in the form Source | Name | Address | Phone, for example Website | Northfield Leather Ltd | 12 Mill Lane, Leeds LS1 4AB | 0113 496 0000. The first line is the reference.",
          "Add one line for each listing below it, in the same order and separated by vertical bars: the source, such as Google, Yell or Facebook, then the name, address and phone exactly as that listing shows them.",
          "Read the result, which updates as you type. The form opens with four sample lines, so a result shows straight away.",
          "Fix every listing marked Different or Missing at its source, starting with the Google Business Profile and the main directories.",
          "Download nap-check.csv to keep a record of the check, and run it again after the listings are corrected.",
        ],
        sections: [
          {
            h: "What do the NAP Consistency Checker results mean?",
            p: ["The NAP Consistency Checker gives four figures, a verdict and a table with one row per listing:"],
            list: [
              "Listings checked: the number of lines below the reference line.",
              "Consistent: listings where the name, address and phone all match the reference, exactly or after normalising.",
              "Need fixing: listings with at least one detail marked Different or Missing.",
              "Format differences only: consistent listings where at least one detail matched only after normalising, such as Ln for Lane.",
              "Verdict: Consistent when every listing matches, or Inconsistent with the number of listings that show different details.",
              "Labels in the table: Exact, Same, different format, Different, or Missing when that field is empty in the listing.",
              "What it shows: the values that differ from the reference, so the wrong name, address or phone is visible at a glance. The table downloads as nap-check.csv.",
            ],
          },
          {
            h: "Example: what does the NAP Consistency Checker find in the sample listings?",
            p: ["The NAP Consistency Checker's sample uses the website as the reference, Northfield Leather Ltd, 12 Mill Lane, Leeds LS1 4AB, 0113 496 0000, and checks three listings against it:"],
            list: [
              "Google, with Northfield Leather, 12 Mill Ln, Leeds, LS1 4AB and +44 113 496 0000: all three details are Same, different format, so the listing is consistent.",
              "Yell, with Northfield Leathers: the name is Different, because the extra s is a real change, while the address and phone are Exact.",
              "Facebook, with 14 Mill Lane and 0113 496 0001: the address and phone are Different, while the name matches once Ltd is dropped.",
              "Result: 3 listings checked, 1 consistent, 2 need fixing and 1 with format differences only, with the verdict Inconsistent.",
            ],
          },
          {
            h: "Does NAP consistency affect local rankings?",
            p: [
              "Google does not name NAP consistency as a ranking factor. Google Business Profile Help says, as of December 2026, that local results are based mainly on relevance, distance and prominence, and that businesses with complete and accurate information are more likely to show up in local search results. Listings that disagree on the address or phone number make that information less reliable.",
              "The clearest cost of inconsistent NAP is practical: a customer who finds an old phone number or address in a directory calls the wrong number or travels to the wrong place.",
            ],
          },
          {
            h: "Which NAP differences matter, and which do not?",
            p: [
              "Differences that change where a customer goes or who they reach matter: a different business name, street number, street, suite, town, postcode or phone number. Differences in format only, such as St for Street, a missing comma, Ltd at the end of the name or a country code in front of the phone number, are treated as the same by the NAP Consistency Checker.",
              "The Google Business Profile guidelines, as of December 2026, ask for a business name that reflects the real-world name used consistently on the storefront, website and stationery, without added information such as taglines, and for a phone number under the direct control of the business, local where possible. Use that version of the name and number as the reference line.",
            ],
          },
          {
            h: "How do I find all my business listings?",
            p: ["Search for the business name together with the phone number, then with each old address and old phone number, to find listings that still show outdated details. Then check the main platforms for your country one by one, starting with Google Business Profile, Bing Places, Apple Business Connect and Facebook. The Local Citation Tracker Builder in this toolkit lists business directories by country and industry and gives a CSV sheet to track each listing."],
          },
          {
            h: "What can the NAP Consistency Checker not do?",
            p: ["The NAP Consistency Checker compares only the text you paste. Its limits:"],
            list: [
              "Listings are not fetched. You copy the name, address and phone from each listing yourself.",
              "Word order counts. Leeds LS1 4AB and LS1 4AB Leeds are reported as Different, and so is an address with and without the town, even when both describe the same place.",
              "Phone numbers are compared on their last 10 digits. A local number written without its area code is reported as Different, and two numbers that share their last 10 digits are treated as the same.",
              "Only common words are shortened. Spelling variants outside the tool's list, such as Center and Centre or Saint and St, are reported as Different.",
              "Each line needs a source and vertical bars. Lines with no source are skipped, and at least two lines are needed: the reference and one listing.",
              "Only name, address and phone are compared. Opening hours, the website address and business categories need checking separately.",
            ],
          },
        ],
        faq: [
          ["What does NAP stand for in local SEO?", "NAP stands for name, address and phone number, the three details that identify a local business across its website, Google Business Profile, directories and social profiles."],
          ["Does St versus Street count as inconsistent?", "No. The NAP Consistency Checker marks St and Street, Ln and Lane, and similar standard abbreviations as Same, different format, and counts the listing as consistent. A different street number, street, suite, postcode or phone number is marked Different."],
          ["Should I use a call tracking number in my listings?", "Keep the main local number as the primary phone on the Google Business Profile and the website, because the Google Business Profile guidelines ask for a number under the direct control of the business, local where possible. If you use a tracking number, keep the main number listed too, for example as an additional phone number where the platform allows one."],
          ["Which listing should be the reference line?", "Use the details on the Google Business Profile or the website, whichever is correct and current, and make sure the two match each other first. The NAP Consistency Checker compares every other line with the first line, so a mistake in the reference marks correct listings as Different."],
          ["Is the NAP Consistency Checker free?", "Yes. The NAP Consistency Checker is free, needs no sign-up and runs in your browser, so the listings you paste are not sent anywhere."],
        ],
      },
    },
    {
      slug: "google-maps-embed-generator", name: "Google Maps Embed Generator", kind: "C",
      lead: "Create the iframe code to embed a Google map of an address or business on your website, with your own size, zoom and map type and no API key.",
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
      guideUpdated: "December 2026 against Google's Maps Embed API and Maps URLs documentation, Google Maps Help on embedding a map and Google Business Profile Help on local ranking",
      guide: {
        about: [
          "The Google Maps Embed Generator is a free Passive Array tool, with no sign-up, that writes the iframe code for a Google map of any address or business name, with the width, height, zoom and map type you choose. The code needs no Google API key or Google Cloud account, and the tool runs in your browser, so nothing you type is sent anywhere.",
          "The Google Maps Embed Generator builds a map address from four parts: google.com/maps?q= followed by your search text, the zoom level (z), the map type (t) and output=embed. It wraps that address in an iframe with loading set to lazy, a referrer policy, a title for screen readers such as Map showing 12 Mill Lane, Leeds LS1 4AB, and allowfullscreen. Google Maps runs the search each time the page loads and centres the map on the first match.",
          "The Google Maps Embed Generator returns four parts: the embed code to paste into your page, a live preview of the map, a link to the place in Google Maps built with Google's documented Maps URLs format, and a note on lazy loading and Business Profile pins. The results update as you type.",
        ],
        how: [
          "Type the address or business name, such as 12 Mill Lane, Leeds LS1 4AB. A full address with the postcode, or the business name with the town, gives the most reliable pin.",
          "Set the Width in pixels, or as a percentage such as 100% to fill the column, and the Height in pixels.",
          "Choose a Zoom level from 1 (the whole world) to 20 (single buildings), and a Map type: Road map, Satellite, Hybrid or Terrain. Zoom 15 shows the streets around the place.",
          "Check the pin in the Preview. If it sits in the wrong place, make the search text more specific.",
          "Copy the Embed code and paste it into an HTML, code or embed block on your contact or location page.",
        ],
        sections: [
          {
            h: "What do the Google Maps Embed Generator settings do?",
            p: ["Each setting in the Google Maps Embed Generator controls one part of the iframe code, and values outside the allowed range are corrected rather than rejected:"],
            list: [
              "Address or business name: the search text that Google Maps looks up. Spaces become plus signs and other characters, such as commas, are URL-encoded.",
              "Width: a percentage such as 100% is kept as written. A number is rounded and held between 100 and 4,000 pixels, and anything else becomes 600 pixels.",
              "Height: rounded and held between 100 and 2,000 pixels, with 400 pixels as the default. The preview on this page is never taller than 420 pixels, whatever height you set.",
              "Zoom: rounded and held between 1 and 20, with 15 as the default.",
              "Map type: Road map (t=m), Satellite (t=k), Hybrid, which adds road labels to the satellite view (t=h), or Terrain (t=p).",
            ],
          },
          {
            h: "Example: what code does the Google Maps Embed Generator write?",
            p: [
              "For the built-in example, 12 Mill Lane, Leeds LS1 4AB at width 100%, height 400, zoom 15 and Road map, the Google Maps Embed Generator writes an iframe whose src is https://www.google.com/maps?q=12+Mill+Lane%2C+Leeds+LS1+4AB&z=15&t=m&output=embed. The iframe also sets width 100%, height 400, style border:0, loading lazy, referrerpolicy no-referrer-when-downgrade, the title Map showing 12 Mill Lane, Leeds LS1 4AB, and allowfullscreen. Inside the code, each & in the address is written as &amp;, the correct form inside an HTML attribute.",
              "The matching link to the map is https://www.google.com/maps/search/?api=1&query=12%20Mill%20Lane%2C%20Leeds%20LS1%204AB. Google's Maps URLs documentation says this format needs no API key, and it opens the same search in Google Maps on a computer or a phone.",
            ],
          },
          {
            h: "Do I need an API key to embed a Google map?",
            p: [
              "No. The code from the Google Maps Embed Generator and the Embed a map option in Google Maps both work without an API key. Google's Maps Embed API, the documented developer route, uses a Google Cloud API key in every request, although Google states that all Maps Embed API requests are available at no charge with unlimited usage (as of December 2026).",
              "The google.com/maps?q= address with output=embed that the Google Maps Embed Generator uses is not described in Google's developer documentation, so Google could change how it behaves. For a map that must keep working on a business-critical page, the Embed a map option in Google Maps and the Maps Embed API are the supported routes.",
            ],
          },
          {
            h: "How do I embed my Google Business Profile listing instead of an address?",
            p: [
              "Open the business listing in Google Maps on a computer, select Share, choose Embed a map and copy the HTML. Google Maps Help describes this Share, Embed a map and Copy HTML route as of December 2026. The copied code pins the listing itself, with the business name, rather than a search for the address, so it is the better choice for a business with a Google Business Profile.",
              "The Google Maps Embed Generator suits addresses with no listing, sites that need maps for many addresses, and pages where you want to set the size, zoom and map type before copying the code.",
            ],
          },
          {
            h: "Does embedding a Google map help local SEO?",
            p: ["Google does not list an embedded map as a local ranking factor. Google Business Profile Help says, as of December 2026, that local results are based mainly on relevance, distance and prominence, and that businesses with complete and accurate information are more likely to show up. An embedded map is for visitors: it shows where the business is and repeats the address on the page, which should match the address on the Google Business Profile. The NAP Consistency Checker in this toolkit compares that address across listings."],
          },
          {
            h: "What can the Google Maps Embed Generator not do?",
            p: ["The Google Maps Embed Generator writes the code for one simple map. Its limits:"],
            list: [
              "One place per map. Directions, several pins and custom map styles need other Google tools, such as the Maps Embed API or the Maps JavaScript API.",
              "No check of the pin. The tool does not look up the address itself; Google Maps picks the first match when the page loads, so an ambiguous search can land in another town. Always check the preview.",
              "Small maps. The tool accepts widths and heights down to 100 pixels, but Google's Maps Embed API documentation says embedded maps are not supported below 200 pixels in either dimension, so keep both at 200 pixels or more.",
              "Third-party content. The map loads from Google's servers when a visitor opens the page, so it falls under Google's terms and privacy policy, not your own.",
              "Lazy loading depends on the browser. A browser that does not support lazy loading for iframes loads the map together with the rest of the page.",
            ],
          },
        ],
        faq: [
          ["Is the Google Maps Embed Generator free?", "Yes. The Google Maps Embed Generator is free, needs no sign-up, and the code it writes needs no Google API key or billing account."],
          ["Why does the embedded map show the wrong place?", "The search text is ambiguous, so Google Maps matched another place. Use the full address with the postcode, or the business name with the town and country, and check the pin in the preview before copying the code."],
          ["How do I make an embedded Google map responsive?", "Set the Width to 100% so the map fills the width of its column on any screen. The Height stays fixed in pixels, so choose a value that also works on phones, such as 300 to 400 pixels."],
          ["Where do I paste the Google Maps embed code?", "Paste the code into the HTML of the page, usually the contact or location page. Most website builders, such as WordPress and Squarespace, have a block that accepts custom HTML or embed code."],
          ["What is the difference between the embed code and the link to the map?", "The embed code shows the map inside your page. The link to the map opens the place in Google Maps, so it suits a Get directions button, an email signature or a QR code."],
        ],
      },
    },
    {
      slug: "opening-hours-schema-generator", name: "Opening Hours Schema Generator", kind: "C",
      lead: "Turn your opening times into OpeningHoursSpecification JSON-LD for LocalBusiness markup, with split hours, closed days and holiday dates.",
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
      guideUpdated: "December 2026 against Google Search Central's LocalBusiness structured data guide, the schema.org OpeningHoursSpecification type and Google Business Profile Help on special hours",
      guide: {
        about: [
          "The Opening Hours Schema Generator is a free Passive Array tool, with no sign-up, that turns plain lines of opening hours such as Mo-Fr 09:00-17:30 into openingHoursSpecification JSON-LD for LocalBusiness structured data. The generator handles split hours, closed days, hours past midnight and one-off dates such as public holidays, and it runs in your browser, so nothing you type is sent anywhere.",
          "OpeningHoursSpecification is the schema.org type for the opening hours of a place. Each OpeningHoursSpecification object names one or more days in dayOfWeek and gives an opens and a closes time; validFrom and validThrough limit an object to a date range. Google's LocalBusiness structured data guide lists openingHoursSpecification as a recommended property, not a required one, as of December 2026.",
          "The Opening Hours Schema Generator writes one OpeningHoursSpecification object for each line you enter and returns three parts: checks on every line, a Your week table with the hours for each day, and the JSON-LD in a script block, ready to copy or to download as opening-hours-schema.html. The results update as you type.",
        ],
        how: [
          "Enter the Business name and the Business type: a schema.org type such as LocalBusiness, Restaurant or Store, as specific as fits the business.",
          "Write one line per rule under Opening hours: the days, then the opening and closing times in 24-hour form, such as Mo-Fr 09:00-17:30, Sa 10:00-16:00 or Su closed.",
          "For a lunch break or a split shift, add two lines for the same days, such as Mo-Fr 09:00-12:30 and Mo-Fr 13:30-17:30.",
          "Add any one-off dates under Special days, as a date followed by times or closed, such as 2026-12-25 closed or 2026-12-24 09:00-13:00.",
          "Fix any line the Checks list cannot read, compare the Your week table with your real hours, then copy the JSON-LD and merge its openingHoursSpecification property into the LocalBusiness markup already on the page.",
        ],
        sections: [
          {
            h: "Which formats does the Opening Hours Schema Generator accept?",
            p: ["The Opening Hours Schema Generator reads days and times in several common forms:"],
            list: [
              "Days: the two-letter codes Mo, Tu, We, Th, Fr, Sa and Su, or full day names, because only the first two letters of each day are read. Ranges such as Mo-Fr and lists such as Mo, We, Fr both work, and a range can wrap past Sunday, so Fr-Mo means Friday to Monday.",
              "Times: 24-hour times written as 09:00, 9.00, 0900 or 9, joined by a hyphen or the word to, such as Sa 10 to 16.",
              "Closed days: the days followed by closed, such as Su closed, which the generator writes as opens and closes both at 00:00.",
              "Invalid times: an hour above 24 or minutes above 59 stop that line with an error in the Checks list. The other lines are still converted, so fix every error before copying the markup.",
              "Hours past midnight: a closing time earlier than the opening time, such as Sa 18:00-02:00, is kept as written and noted in the checks as closing after midnight.",
              "Special days: a date in the form YYYY-MM-DD followed by closed or a time range. Each special day becomes an object with validFrom and validThrough both set to that date.",
              "Days left out: a day with no line shows as Not listed in Your week, and the checks note that days left out are treated as closed.",
            ],
          },
          {
            h: "Example: what JSON-LD does the Opening Hours Schema Generator write?",
            p: ["For the built-in example, Northfield Leather with Mo-Fr 09:00-17:30, Sa 10:00-16:00, Su closed and the special day 2026-12-25 closed, the Opening Hours Schema Generator reports All lines were read and writes a LocalBusiness block with four OpeningHoursSpecification objects:"],
            list: [
              "Monday, Tuesday, Wednesday, Thursday and Friday in one dayOfWeek list, opens 09:00, closes 17:30.",
              "Saturday, opens 10:00, closes 16:00.",
              "Sunday, opens 00:00, closes 00:00, which means closed all day.",
              "No dayOfWeek, opens 00:00, closes 00:00, validFrom 2026-12-25 and validThrough 2026-12-25, which marks Christmas Day 2026 as closed.",
            ],
          },
          {
            h: "How do I mark 24-hour opening, closed days and late-night hours in schema?",
            p: ["Google's LocalBusiness structured data guide, as of December 2026, sets the conventions below, and the Opening Hours Schema Generator follows them:"],
            list: [
              "Open 24 hours: opens 00:00 and closes 23:59. Write the line as Mo-Su 00:00-23:59.",
              "Closed all day: opens and closes both 00:00. Write the line as the days followed by closed, such as Su closed.",
              "Hours past midnight: one object whose closing time is earlier than its opening time, such as Sa 18:00-03:00. The schema.org definition of OpeningHoursSpecification says that when closes is earlier than opens, the hour range is assumed to span over the next day.",
              "Seasonal and holiday hours: an object with validFrom and validThrough dates. Google's own example uses one for a business closed over the winter holidays.",
            ],
          },
          {
            h: "Where does openingHoursSpecification go in LocalBusiness markup?",
            p: [
              "The openingHoursSpecification property belongs inside the page's existing LocalBusiness JSON-LD block, at the same level as name, address and telephone. Google's LocalBusiness structured data guide requires name and address and recommends telephone and openingHoursSpecification, as of December 2026.",
              "The Opening Hours Schema Generator writes a complete script block with @context, @type, name and openingHoursSpecification but no address, so either copy only the openingHoursSpecification array into the existing block, or add the address and telephone to the generated block and use it in place of the old one. Check the result with the Schema Markup Validator in this toolkit or with Google's Rich Results Test.",
            ],
          },
          {
            h: "Do opening hours in schema change the hours Google shows?",
            p: ["Opening hours markup states the hours given on the web page, while the hours on a Google Business Profile, including special hours for holidays, are managed in the Business Profile itself. Google Business Profile Help lists business hours, including special hours, among the information that makes a profile complete and accurate, as of December 2026. Keep the hours in the markup, on the page and on the Business Profile the same, because customers act on whichever version they see."],
          },
          {
            h: "What can the Opening Hours Schema Generator not do?",
            p: ["The Opening Hours Schema Generator converts hours only. Its limits:"],
            list: [
              "Hours only. Address, telephone, coordinates and other LocalBusiness properties need adding separately; the Latitude and Longitude Finder in this toolkit gives GeoCoordinates markup.",
              "One date per special day. A closure over several days needs one line per date, or the validThrough date edited by hand in the output.",
              "No time zone. Times are written as plain local times, as in Google's examples.",
              "No comparison with other sources. The hours are not checked against the web page or the Google Business Profile, so compare them before publishing.",
              "Overlapping lines are kept. Two lines that cover the same day both appear in the markup and in Your week, which is right for split hours but wrong for a line entered twice.",
              "The business type is not checked. Any text is accepted, so check the spelling against schema.org before publishing; a misspelled type is not a valid schema.org type.",
            ],
          },
        ],
        faq: [
          ["How do I show a lunch break in opening hours schema?", "Add two lines for the same days, one for each session, such as Mo-Fr 09:00-12:30 and Mo-Fr 13:30-17:30. The Opening Hours Schema Generator writes two OpeningHoursSpecification objects, and Your week shows both sessions for each day."],
          ["How do I mark a business open 24 hours in schema?", "Write the line as Mo-Su 00:00-23:59. Google's LocalBusiness structured data guide says that opens 00:00 with closes 23:59 shows a business as open 24 hours a day."],
          ["Do holiday hours need schema markup?", "Holiday markup is optional. Special days use the same OpeningHoursSpecification object with validFrom and validThrough dates. On Google, set the same dates as special hours in the Google Business Profile, which Google Business Profile Help says covers temporary changes and closures of up to 6 days in a row; longer closures use the Temporarily closed status."],
          ["What is the difference between openingHours and openingHoursSpecification?", "The schema.org openingHours property is a short text value, such as Mo-Fr 09:00-17:30, while openingHoursSpecification is a structured object with separate dayOfWeek, opens, closes, validFrom and validThrough fields. Google's LocalBusiness structured data guide documents openingHoursSpecification, the format the Opening Hours Schema Generator writes."],
          ["Is the Opening Hours Schema Generator free?", "Yes. The Opening Hours Schema Generator is free, needs no sign-up and runs in your browser, so nothing you type is sent anywhere."],
        ],
      },
    },
    {
      slug: "business-profile-post-preview", name: "Google Business Profile Post Preview", kind: "C",
      lead: "Check a Google Business Profile post against the 1,500-character limit, flag phone numbers and links, and preview the lines shown before the cut-off.",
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
      guideUpdated: "December 2026 against Google Business Profile Help on creating posts and its photos, videos and posts content policy",
      guide: {
        about: [
          "The Google Business Profile Post Preview is a free Passive Array tool, with no sign-up, that counts the characters in a Google Business Profile post, checks the text for content Google may reject, and shows roughly how the opening lines look before a reader taps for more. The tool runs in the browser, so the post text is not sent anywhere.",
          "A Google Business Profile post is a short update that a business publishes on its own listing. As of December 2026, Google Business Profile Help lists three post types, Updates, Offers and Events, and says posts appear in Google Search and Google Maps: in the From the owner section on a computer, and in the Updates or Overview tab on mobile. A post can carry a description, a photo or video, and an action button with a link.",
          "The post text can be up to 1,500 characters. Google set the 1,500-character limit in September 2018, as reported by Search Engine Roundtable; Google's help page does not print a number. Only the start of the text shows before the tap, so the Google Business Profile Post Preview cuts its preview card at about 100 characters, on the last whole word.",
        ],
        how: [
          "Enter the business name as it appears on the Google Business Profile. The name is used only in the preview card.",
          "Choose the button you plan to attach to the post: Book, Order online, Buy, Learn more, Sign up, Call now, or None.",
          "Type or paste the post text. The figures, checks and preview update as you type.",
          "Read the checks and fix every line marked as a warning or a failure.",
          "Rewrite the first sentence until the preview card shows the news or offer on its own, then copy the text into Add post in your Business Profile.",
        ],
        sections: [
          {
            h: "What do the Google Business Profile Post Preview results mean?",
            p: ["The Google Business Profile Post Preview shows three figures: Characters, the length of the post including spaces; Remaining, the characters left under the 1,500 limit, shown as a negative number when the post is too long; and Words. Under the figures, the checks list gives one line per test:"],
            list: [
              "Length: a pass at 1,500 characters or fewer, and a failure above that, with the number of characters to cut.",
              "Reading length: a pass at 300 characters or fewer, and a note above 300 characters. The tool uses 150 to 300 characters as a common guide for posts read at a glance; the range is a rule of thumb, not a Google rule.",
              "Phone number: a warning when the text holds something that looks like a phone number, a run of at least 10 digits, spaces, brackets or hyphens that starts and ends with a digit. Google may reject posts with unverified contact details, and the Call now button uses the verified number on the profile instead.",
              "Link: a note when the text contains a web address that starts with http or www. Google Business Profile Help attaches links to posts through the action button, so the address belongs on the button.",
              "All capitals: a warning when the whole post is written in capital letters, which reads as shouting and can be rejected.",
            ],
          },
          {
            h: "Why do Google Business Profile posts get rejected?",
            p: [
              "Google Business Profile rejects posts that break its photos, videos and posts content policy, and a rejected post shows the status Not approved. As of December 2026, the policy says Google may remove posts with unverified contact information, which includes phone numbers, email addresses and social media handles, and suggests attaching a Call now button instead. A separate help page says a post with a phone number in the description might get rejected if the number cannot be verified as connected to the business.",
              "Search Engine Roundtable reported the current contact wording on September 25, 2026. The earlier version of the Google Posts policy barred phone numbers in post text outright. Google's prohibited and restricted content policies also apply to the photos and videos attached to a post.",
              "A post marked Not approved does not show on Search or Maps, and a question mark next to the status names the policy the post broke. A post marked Pending is still uploading or processing, or belongs to a profile that is not verified yet, and does not show on Search or Maps either.",
            ],
          },
          {
            h: "How much of a Google Business Profile post shows before the tap?",
            p: [
              "About the first 100 characters of a Google Business Profile post show before a reader has to tap for more, which is why the Google Business Profile Post Preview cuts its preview card there. Whitespark's Google Business Profile guide puts the visible part at roughly the first 16 to 20 words, about 75 to 100 characters on desktop and less on mobile. The exact cut-off depends on the device and on where the post appears.",
              "The practical rule is to put the news or offer, and any price or date, in the first sentence. In the tool's default example, a 216-character post about card holders, the preview stops after \"Each one is cut from full grain leather...\". The product and the three colours are visible, but the free UK delivery at the end of the post is not.",
            ],
          },
          {
            h: "How long do Google Business Profile posts stay visible?",
            p: [
              "Google Business Profile archives posts older than 6 months unless a date range is set, according to Google Business Profile Help as of December 2026. An Event post without start or end times shows as lasting 24 hours on the event dates. Offer posts carry an offer title and start and end dates, and Google adds a View offer button to them automatically.",
              "A business that wants recent posts on its listing therefore needs to post at least once every 6 months, or set dates on Event and Offer posts that match the real event or offer.",
            ],
          },
          {
            h: "Do Google Business Profile posts help local rankings?",
            p: ["Google does not name posts as a local ranking factor. Google Business Profile Help says local results are mainly based on relevance, distance and prominence, and describes prominence through how many websites link to a business and how many reviews and ratings it has. Google Business Profile posts are better treated as a way to keep a listing current and to give searchers a reason to call, book or visit."],
          },
          {
            h: "What can the Google Business Profile Post Preview not check?",
            p: ["The Google Business Profile Post Preview checks the text of a post only. Its limits:"],
            list: [
              "Images and videos are not checked. Photos and videos follow Google's separate content rules.",
              "Email addresses and social media handles are not detected. Google's policy names them alongside phone numbers, but the tool looks only for phone numbers, web addresses and all capitals.",
              "Offer and Event details are not previewed. The preview card shows the business name, the text and the button of an update, not the title, dates or coupon code of an Offer or Event post.",
              "The cut-off is approximate. The preview stops at about 100 characters on a whole word; the real cut-off varies by device.",
              "Emoji count as two characters. The tool counts text the way JavaScript does, so an emoji and some other symbols add two to the count, and Google's editor may count them differently.",
              "A clean result is not an approval. Google reviews every post against all of its content policies.",
            ],
          },
        ],
        faq: [
          ["What is the character limit for a Google Business Profile post?", "A Google Business Profile post can be up to 1,500 characters, the limit Google has used since September 2018. Posts of 150 to 300 characters are easier to read, because only about the first 100 characters show before a tap."],
          ["Can I put a phone number in a Google Business Profile post?", "It is safer not to. As of December 2026, Google may remove posts with unverified contact information, including phone numbers, and a post with a number that cannot be verified might be rejected. Attach the Call now button, which uses the verified phone number on the Business Profile."],
          ["How do I add a link to a Google Business Profile post?", "Choose an action button such as Learn more, Book or Order online in the post editor and add the web address to the button. Google Business Profile Help describes an update post as having an action button with a link, so the button is the place for the address, not the post text."],
          ["Why is my Google Business Profile post pending?", "A Google Business Profile post shows as Pending while it uploads or is processed, or while the Business Profile is not verified. A pending post does not show on Search or Maps. A post marked Not approved has broken a content policy instead."],
        ],
      },
    },
    {
      slug: "service-area-title-generator", name: "Service Area Page Title Generator", kind: "C",
      lead: "Generate title tags, H1 headings and URL slugs for every service and town you cover, with a check on titles likely to be cut off in Google results.",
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
      guideUpdated: "December 2026 against Google Search Central on title links, URL structure and spam policies, and Google Business Profile Help on service areas",
      guide: {
        about: [
          "The Service Area Page Title Generator is a free Passive Array tool, with no sign-up, that writes a title tag, an H1 heading and a URL slug for every combination of the services a business offers and the towns or areas it covers. Two services and three towns give six pages. The tool runs in your browser, so nothing you type is sent anywhere.",
          "A service area page is a page about one service in one town, such as Boiler Repair in Leeds, built by businesses that travel to their customers. The Service Area Page Title Generator fills the chosen title pattern with each service, each town and the business name, builds the H1 as the service in the town, and builds the URL slug from the service and the town in lowercase words joined by hyphens, such as /boiler-repair-leeds/.",
          "The Service Area Page Title Generator measures each title in pixels, using Arial at 20 pixels, because search results limit titles by width rather than by characters. A title wider than 580 pixels is marked Long and counted under Titles likely to be cut. Google Search Central says title links are truncated in search results as needed, typically to fit the device width, so 580 pixels is the tool's estimate of a safe width, not a fixed Google limit.",
        ],
        how: [
          "Type the services in Services, one per line, such as Boiler Repair and Boiler Installation.",
          "Type the towns or areas in Towns or areas, one per line, such as Leeds, Bradford and Wakefield.",
          "Type the Business name. Left empty, the pipe and the brand at the end of each title are removed.",
          "Choose a Title pattern from the four options.",
          "Read the table, which updates as you type, and shorten any title marked Long.",
          "Download service-area-titles.csv and use it as the plan for the pages you will write.",
        ],
        sections: [
          {
            h: "What do the Service Area Page Title Generator results mean?",
            p: ["The Service Area Page Title Generator shows two figures and a table with one row per page:"],
            list: [
              "Pages: the number of service and town combinations, up to 500 per run.",
              "Titles likely to be cut: the number of titles wider than 580 pixels.",
              "Title tag: the chosen pattern filled with the service, the town and the business name.",
              "Characters: the length of the title tag in characters.",
              "Width: Fits, or Long when the title is wider than 580 pixels in Arial at 20 pixels.",
              "H1: the service in the town, such as Boiler Installation in Bradford, whichever title pattern is chosen.",
              "URL slug: the service and the town in lowercase, with accents removed, & written as and, and other characters replaced by hyphens, such as /boiler-installation-bradford/.",
              "Below the table: a reminder about doorway pages. The table downloads as service-area-titles.csv.",
            ],
          },
          {
            h: "Which title pattern should I choose?",
            p: ["The Service Area Page Title Generator offers four title patterns. With the sample inputs, two services, three towns and the business name Aire Heating, they give these results:"],
            list: [
              "{service} in {city} | {brand}: the plainest pattern, such as Boiler Repair in Leeds | Aire Heating. All 6 sample titles fit, at 37 to 47 characters.",
              "{city} {service} | {brand}: the town first, such as Leeds Boiler Repair | Aire Heating, for trades where people search with the town first.",
              "{service} {city}: Local, Insured Engineers | {brand}: adds a selling point. The sample titles run to 60 to 70 characters, and the longest, such as Boiler Installation Wakefield, are likely to be marked Long. Use it only if the business really is local and insured.",
              "{service} in {city}: Free Quotes | {brand}: adds an offer, such as Boiler Repair in Leeds: Free Quotes | Aire Heating. Use it only if quotes really are free.",
            ],
          },
          {
            h: "What makes a good title for a service area page?",
            p: [
              "A good service area page title names the service and the town in plain words, followed by the business name. Google Search Central's title link guidance, as of December 2026, asks for descriptive and concise titles, says there is no reason to repeat the same words, and calls long titles that vary by only a single piece of information boilerplate titles. It suggests branding titles concisely, with the site name at the start or end, separated by a delimiter such as a hyphen, colon or pipe.",
              "Google can show a different title link from the title tag. Google Search Central lists reasons such as a title that is inaccurate for the page, obsolete, or repetitive boilerplate shared by a group of pages, in which case Google may take text from the page instead. A short title that matches the page's H1 and content gives the best chance of being shown as written.",
            ],
          },
          {
            h: "Are service area pages doorway pages?",
            p: [
              "Service area pages become doorway pages when they are near-identical copies that swap only the town name. Google's spam policies, as of December 2026, define doorway abuse as sites or pages created to rank for specific, similar search queries that lead users to intermediate pages that are not as useful as the final destination. The examples include multiple pages targeted at specific regions or cities that funnel users to one page, and substantially similar pages that are closer to search results than a clearly defined, browseable hierarchy.",
              "Build a page for a town only if you can say something specific about the work there: jobs completed in that town, travel times, local regulations or permits, and photos and reviews from customers in that area. The Service Area Page Title Generator's own note gives the same advice. A few strong pages for the towns that matter are better than hundreds of copies.",
            ],
          },
          {
            h: "Do I need an office in each town to rank there?",
            p: [
              "No, not for the ordinary search results: a service area page can rank in a town's organic results without an office there, as long as the page is useful to searchers in that town. The map results are different, because they draw on the Google Business Profile and its location.",
              "Google Business Profile Help says, as of December 2026, that a business that does not serve customers at its address should remove the address from its Business Profile, that a business can have up to 20 service areas based on cities, postal codes or other areas, and that the overall area should not extend more than about 2 hours of driving time from where the business is based. Google also says local results are based mainly on relevance, distance and prominence.",
            ],
          },
          {
            h: "What can the Service Area Page Title Generator not do?",
            p: ["The Service Area Page Title Generator plans titles; it does not build pages. Its limits:"],
            list: [
              "No page content. The tool writes titles, headings and slugs only; each page still needs its own text about that service in that town.",
              "No search demand. The tool does not show how many people search for each service in each town, so check demand with a keyword tool before building every combination.",
              "Widths are estimates. The 580 pixel limit is the tool's estimate, the width is measured in Arial at 20 pixels in your browser, and Google may still shorten or rewrite a title.",
              "One H1 and slug format. The H1 is always the service in the town and the slug is always the service followed by the town; edit them in your own copy if your site uses another structure.",
              "Only exact duplicates are removed. Leeds and leeds count as two towns, so check the lists for differences in capitals and spelling.",
              "Up to 500 combinations per run. Above that, the tool asks you to keep the run to 500 or fewer.",
              "Pattern claims are not checked. Local, Insured Engineers and Free Quotes are fixed words, so use those patterns only when they are true.",
            ],
          },
        ],
        faq: [
          ["How many location pages should I make?", "As many as you can write real, distinct content for. A few strong pages for the towns where you work most often are better than a page for every town in range, because near-identical pages that swap only the town are doorway pages under Google's spam policies."],
          ["Should the town or the service come first in the title?", "Either order works. Lead with the order people use when they search for your trade, which you can check in your own keyword research or in the queries report of Google Search Console. The Service Area Page Title Generator offers both orders, with the {service} in {city} and {city} {service} patterns."],
          ["How long should a service area page title be?", "There is no fixed character limit. Google Search Central says title links are truncated as needed to fit the device width, and the Service Area Page Title Generator marks titles wider than 580 pixels in Arial at 20 pixels as Long. Titles of around 60 characters or fewer usually fit, but wide letters such as W and M take more room, so check the Width column."],
          ["Should the URL slug include the town?", "Yes, a short slug with the service and the town, such as /boiler-repair-leeds/, tells people and search engines what the page is about. Google Search Central recommends readable words rather than long ID numbers in URLs, and hyphens rather than underscores to separate words, which is the format the Service Area Page Title Generator uses."],
          ["Is the Service Area Page Title Generator free?", "Yes. The Service Area Page Title Generator is free, needs no sign-up and runs in your browser, so the services, towns and business name you type are not sent anywhere."],
        ],
      },
    },
    {
      slug: "citation-tracker-builder", name: "Local Citation Tracker Builder", kind: "C",
      lead: "Build a local citation checklist of business directories for your country and industry, and download it as a CSV sheet to track each listing.",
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
      guideUpdated: "December 2026 against Google Business Profile Help on local ranking and Whitespark's 2026 Local Search Ranking Factors survey",
      guide: {
        about: [
          "The Local Citation Tracker Builder is a free Passive Array tool, with no sign-up, that builds a checklist of business directories for a chosen country and industry and exports it as a CSV spreadsheet with columns for tracking each listing. The tool runs in the browser, so nothing you type is sent anywhere.",
          "A local citation is any mention of a business's name, address and phone number, often shortened to NAP, on another website: most often a business directory, a map service or a social platform. Accurate citations confirm where a business is and how to reach it, and each listing is one more place where customers can find the business.",
          "The Local Citation Tracker Builder draws on a built-in list of 51 directories. Every checklist starts with the same 4 core listings, Google Business Profile, Bing Places, Apple Business Connect and a Facebook Page, then adds the directories that apply in every country, the directories for the chosen country and the industry sites for the chosen industry.",
        ],
        how: [
          "Choose the Country: United States, United Kingdom, Canada, Australia, India, or Other.",
          "Choose the Industry: General, Home services and trades, Restaurants and food, Hotels and travel, Legal, Medical and dental, Property, or Automotive.",
          "Optionally type the business name, which goes into the title of the checklist, and any extra directories, one per line, such as a regional directory or a trade association.",
          "Download the checklist as a CSV file, citation-tracker.csv, and open it in Excel, Google Sheets or Numbers.",
          "Work down the sheet from the core listings, and fill in Status, Listing URL and NAP matches? for each directory as you go.",
        ],
        sections: [
          {
            h: "What does the Local Citation Tracker Builder checklist contain?",
            p: ["The Local Citation Tracker Builder shows three figures, Directories, Core listings and Industry sites, then the checklist itself with six columns:"],
            list: [
              "Directory: the name of the site, such as Yelp or Checkatrade.",
              "Type: Core, Directory, Data provider, Social, Community, Reviews, Trust, Maps, Local or Industry, or Added by you for the extra directories you typed.",
              "Where to list: a link to the directory's sign-up or business page. The local chamber of commerce has no link and shows Search for yours.",
              "Status: To do on every row, to change to Listed, Claimed, Pending or any words you prefer.",
              "Listing URL: an empty column for the address of the live listing.",
              "NAP matches?: an empty column to record whether the listing's name, address and phone number match the website.",
            ],
          },
          {
            h: "How many directories does the checklist include for each country?",
            p: [
              "The size of a Local Citation Tracker Builder checklist depends on the country and industry chosen. With the General industry, the checklist holds 18 directories for the United States, 18 for the United Kingdom, 16 for Canada, 16 for Australia, 13 for India and 10 for Other.",
              "An industry adds up to 4 industry sites. A United Kingdom home services business gets 22 directories, including Houzz, Checkatrade, TrustATrader and MyBuilder, and a United States home services business gets 21, including Houzz, Angi and Thumbtack.",
              "The legal, medical and dental, and automotive sites in the list are for the United States only, so a United Kingdom law firm gets the 18 general entries and should add the legal directories it knows in the Extra directories box. With Other selected, the checklist holds only the 10 entries that apply in every country, such as Foursquare, Trustpilot, Hotfrog and Cylex, so a business outside the five listed countries should add its national directories by hand.",
            ],
          },
          {
            h: "Which citations matter most for local SEO?",
            p: [
              "The core listings matter most. Google Business Profile, Bing Places and Apple Business Connect control how a business appears in Google Maps, Bing Maps and Apple Maps, and the Local Citation Tracker Builder marks them, with a Facebook Page, as Core. After those come the directories people in a country and industry really use, and data providers such as Foursquare that supply places data to other services.",
              "Google does not name citations in its local ranking guidance. As of December 2026, Google Business Profile Help says local results are mainly based on relevance, distance and prominence, and that prominence draws on information such as how many websites link to a business and how many reviews it has.",
              "Local SEO specialists disagree on how much citations still count. In Whitespark's 2026 Local Search Ranking Factors survey of 47 experts, published November 6, 2025, several experts said they rely less on citations for map rankings, while others, such as Andrew Shotland, said citations appear to be a large factor for appearing in AI search results.",
            ],
          },
          {
            h: "How do you keep local citations consistent?",
            p: [
              "Consistent citations use the same business name, address and phone number as the website and the Google Business Profile. The NAP matches? column in the Local Citation Tracker Builder sheet records that check for each listing.",
              "To compare listings in bulk, paste them into the NAP Consistency Checker in this toolkit, which treats format differences such as St for Street as the same and flags real differences such as a different street number or phone number. Fix the listings that differ, starting with the core listings, and record each fix in the sheet.",
            ],
          },
          {
            h: "Are paid directory listings worth it?",
            p: ["A paid directory listing is rarely worth it for search alone, because a free basic listing already gives the citation. The Local Citation Tracker Builder's own note says a basic listing is normally free and that some directories charge for extras. Pay only when the directory itself sends customers, which you can check through referral traffic in your analytics or by asking new customers how they found you."],
          },
          {
            h: "What can the Local Citation Tracker Builder not do?",
            p: ["The Local Citation Tracker Builder builds a list; it does not visit the directories. Its limits:"],
            list: [
              "Existing listings are not checked. Every row starts as To do, so search each directory for the business name and phone number to find existing or duplicate listings.",
              "Listings are not submitted. Each directory has its own sign-up and verification steps.",
              "The directory list is fixed. The 51 built-in directories cover five countries and seven industries, and directories close, merge and change their terms, so check each one before signing up.",
              "Progress is not saved on the site. The checklist is a download, and progress lives in your own copy of the CSV file.",
              "The table on the page shows up to 200 rows.",
            ],
          },
        ],
        faq: [
          ["What is a local citation?", "A local citation is a mention of a business's name, address and phone number on another website, such as a directory, a map service or a social platform. Structured citations sit in directory listings; unstructured citations appear in articles, blogs and news pages."],
          ["How many citations does a local business need?", "There is no target number of citations. Cover the core platforms, the main directories in your country and the leading sites for your industry, and keep every listing accurate. The Local Citation Tracker Builder gives 10 to 22 directories, depending on the country and industry."],
          ["What is the difference between a citation and a backlink?", "A citation is a mention of a business's name, address and phone number, with or without a link. A backlink is a link from another website. Many directory listings give both, but a listing without a link is still a citation."],
          ["Can I add my own directories to the tracker?", "Yes. Type one directory per line in the Extra directories box of the Local Citation Tracker Builder. Each one is added to the end of the checklist with the type Added by you and the status To do, and it is included in the CSV download."],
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
      guideUpdated: "December 2026 against the qrcode-generator library (version 2.0.4), Denso Wave's QR code pages and Google Business Profile Help on review links",
      guide: {
        about: [
          "The QR Code Generator is a free Passive Array tool, with no sign-up, that turns a link or any short text into a QR code and gives it as a PNG image and an SVG file. The code is drawn in your browser with the open-source qrcode-generator library by Kazuhiko Arase, so the link or text you type is not sent to a server.",
          "A QR code (Quick Response code) is a square two-dimensional barcode, developed by Denso Wave, that a phone camera can read. The pattern is a grid of dark and light squares called modules: version 1 has 21 x 21 modules and the largest, version 40, has 177 x 177. The QR Code Generator stores the text in byte mode, picks the smallest version that fits the text at the chosen error correction level, and adds the four-module quiet zone, the blank margin that Denso Wave says a QR code needs on all sides.",
          "Every code from the QR Code Generator is static: the link itself is stored in the pattern, with no redirect service in between. A static code works for as long as the link works, with no subscription, expiry or scan limit, and nothing tracks who scans it. The trade-off is that the destination cannot be changed after printing and scans cannot be counted.",
        ],
        how: [
          "Type or paste the link or text into Link or text, for example a review link, a booking page or an online menu. The code updates as you type.",
          "Choose the Size in pixels: 256, 512, 1024 or 2048. Choose 1024 or 2048 for print.",
          "Choose the Error correction: Low, Medium, High or Highest. Medium is the default.",
          "Optionally change the Colour and Background, written as hex codes such as #000000 and #ffffff.",
          "Press Download PNG for screens and documents, or download qr-code.svg from the SVG, for print box for print work.",
          "Scan the code with two or three different phones before printing, and check that it opens the right page.",
        ],
        sections: [
          {
            h: "What does the QR Code Generator give you?",
            p: ["The QR Code Generator shows a preview of the code, three figures and two download files:"],
            list: [
              "Preview: the code as it will look, in the colours you chose.",
              "Modules: the size of the grid, such as 25 x 25 for a short link at Medium error correction. More text or a higher error correction level gives more modules.",
              "Characters: the length of the text you typed.",
              "Error correction: the level used, shown as L, M, Q or H.",
              "Download PNG: a qr-code.png image. Each module is drawn as a whole number of pixels, so the image is the chosen size or slightly smaller, for example 495 x 495 pixels when 512 is chosen for a 25 x 25 code.",
              "SVG, for print: the SVG code to copy, and a qr-code.svg download. The SVG is a vector file that stays sharp at any size.",
              "Low contrast: a warning when the code colour is not much darker than the background.",
            ],
          },
          {
            h: "Which error correction level should you choose?",
            p: [
              "Error correction lets a phone read a QR code that is partly dirty, damaged or covered. The QR code standard has four levels, L, M, Q and H, which can restore roughly 7%, 15%, 25% and 30% of the code's data. The QR Code Generator labels them Low (smallest code), Medium, High and Highest (best with a logo or wear). Denso Wave says level M, at 15%, is the level most often chosen.",
              "A higher level adds modules, so the same text gives a denser code. For the link https://example.com/review, the QR Code Generator makes a 25 x 25 code at Low and Medium, 29 x 29 at High and 33 x 33 at Highest. Choose Highest for a code that will be printed outdoors, handled often or partly covered by a logo, and Low or Medium for a long link that must stay easy to scan at a small size.",
            ],
          },
          {
            h: "How much text can a QR code hold?",
            p: [
              "A code from the QR Code Generator holds at most 2,953 characters at Low, 2,331 at Medium, 1,663 at High and 1,273 at Highest, the byte mode limits of the largest QR code, version 40. These limits count single-byte characters: plain letters, digits and the symbols used in web addresses.",
              "Shorter is better in practice. A short link gives fewer, larger modules, which scan faster, from further away and at a smaller printed size. A long web address with tracking parameters can often be shortened by removing the parameters the page does not need.",
            ],
          },
          {
            h: "How big should a printed QR code be?",
            p: [
              "The QR Code Generator's own note recommends printing a code at least 2 cm (0.8 in) wide and testing it with a phone before printing. A code that people scan from further away, such as on a van, a shop window or a poster, needs to be larger.",
              "Keep the blank margin around the code. The PNG and SVG files already include the four-module quiet zone, so do not crop it or put text or graphics inside it. For print, use the SVG file or the 2048 pixel PNG. For a website, an email or a slide, the 512 or 1024 pixel PNG is enough.",
            ],
          },
          {
            h: "How do I make a QR code for Google reviews?",
            p: [
              "Copy your Google review link, paste it into the QR Code Generator and download the code. Google Business Profile Help gives the official route to the link as of December 2026: open your Business Profile, click Read reviews, choose Get more reviews, then copy the link or save Google's own QR code, which can only be generated in a computer browser. The Google Review Link Generator in this toolkit builds a review link from a Place ID instead.",
              "Google's rules apply to how the code is used. Google Maps' user contributed content policy prohibits offering incentives such as payment, discounts or free goods for reviews, and prohibits selectively soliciting positive reviews, so show the same code to every customer, for example on receipts, a counter card or a thank-you email.",
            ],
          },
          {
            h: "What can the QR Code Generator not do?",
            p: ["The QR Code Generator makes static codes from the text you type. Its limits:"],
            list: [
              "No editing after printing. The destination is stored in the pattern, so a new link needs a new code. Point the code at a page you control if the destination may change.",
              "No scan counts. Add campaign parameters to the link, such as utm_source=qr, and read the visits in your analytics instead.",
              "No logo. The code is plain squares. Add a logo in a design app, keep it small and choose Highest error correction.",
              "Plain characters only. Each character is stored as one byte, so emoji, symbols such as the euro sign and letters outside Western European alphabets are not encoded correctly, and accented letters such as é use the older ISO-8859-1 encoding, which some scanner apps read differently. Keep the text to plain letters, digits and web address symbols.",
              "Text over the limit gives no code. Above 2,331 characters at Medium, or the limit for the chosen level, the preview disappears without a message. Shorten the text or choose Low.",
              "Colours must be hex codes in the form #rgb or #rrggbb. Any other value falls back to black for the code or white for the background.",
              "Links are not checked. The QR Code Generator does not test whether the link works, so open it yourself first.",
            ],
          },
        ],
        faq: [
          ["Do QR codes from this generator expire?", "No. The QR Code Generator makes static codes that hold the link itself, so a code works for as long as the link does, with no subscription or scan limit. Codes that stop working are usually dynamic codes, which route through a paid redirect service."],
          ["What is the difference between a static and a dynamic QR code?", "A static QR code stores the link or text directly in the pattern, so it cannot be changed or tracked but never depends on a service. A dynamic QR code stores a short link to a redirect service, which lets the owner change the destination and count scans, and it stops working if the service or subscription ends. The QR Code Generator makes static codes only."],
          ["Should I download the PNG or the SVG?", "Use the SVG for print, signs and anything that may be enlarged, because a vector file stays sharp at any size. Use the PNG for websites, emails, documents and slides, and choose 1024 or 2048 pixels if the image will be printed."],
          ["Can I change the colours of a QR code?", "Yes. Set the Colour and Background as hex codes. Keep the code colour much darker than the background: the QR Code Generator warns Low contrast when the difference is small or the code is lighter than the background, because many phone cameras then fail to read it."],
          ["Is the QR Code Generator free and private?", "Yes. The QR Code Generator is free, needs no sign-up and draws the code in your browser, so the link or text you type is not sent to Passive Array or anyone else."],
        ],
      },
    },
    {
      slug: "geo-meta-tag-generator", name: "Geo Meta Tag Generator", kind: "C",
      lead: "Generate geo.region, geo.placename, geo.position and ICBM meta tags for a location, with checks on the region code and coordinates.",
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
      guideUpdated: "December 2026 against Google Search Central's list of supported meta tags, the Daviel and Kaegi geo tag Internet-Draft and Search Engine Roundtable reports from 2009 and 2020",
      guide: {
        about: [
          "The Geo Meta Tag Generator is a free Passive Array tool, with no sign-up, that writes the four geo meta tags for a location, geo.region, geo.placename, geo.position and ICBM, and checks that the region code and coordinates are valid. The tool runs in the browser, so nothing you type is sent anywhere.",
          "Geo meta tags are HTML meta elements in the head of a page that state where the page's subject is located. The geo.region, geo.placename and geo.position names come from an Internet-Draft by Andrew Daviel and Felix Kaegi, Geographic registration of HTML documents, which never became a standard; its last version, 08 from October 2007, has expired. The ICBM tag carries the same coordinates in an older format that the GeoURL service made popular.",
          "Geo meta tags have little effect on search. Google has said it generally ignores them, and Google's list of supported meta tags, as of December 2026, does not include them. The tags are quick to add and harmless, but they do not replace LocalBusiness structured data, a verified Google Business Profile or a visible address on the page.",
        ],
        how: [
          "Enter the place name, such as Leeds. The Geo Meta Tag Generator writes it into geo.placename.",
          "Enter the region code in ISO 3166 form: a two-letter country code such as GB, or a country code and subdivision such as GB-LDS for Leeds or US-NY for New York. Lower-case letters are changed to capitals.",
          "Enter the latitude and longitude in decimal degrees, such as 53.7997 and -1.5492. The Latitude and Longitude Finder in this toolkit looks them up from an address.",
          "Read the checks. A field that fails a check is left out of the output.",
          "Copy the tags from Add inside <head> and paste them into the head section of the page, or into the header code setting of your website builder.",
        ],
        sections: [
          {
            h: "What does each geo meta tag mean?",
            p: ["The Geo Meta Tag Generator writes up to four tags, each from one or two fields of the form. Every field is optional, so a page about an area with no single point can carry geo.region alone."],
            list: [
              "geo.region: the ISO 3166 country code, optionally followed by a hyphen and a subdivision code, such as GB-LDS. The tool accepts two letters, or two letters, a hyphen and 1 to 3 letters or digits.",
              "geo.placename: the place name as free text, such as Leeds.",
              "geo.position: latitude and longitude in decimal degrees separated by a semicolon, such as 53.7997;-1.5492. Latitude comes first, and the draft that defined the tag asks for WGS 84 coordinates, the datum GPS uses.",
              "ICBM: the same latitude and longitude separated by a comma and a space, such as 53.7997, -1.5492.",
            ],
          },
          {
            h: "Example: what are the geo meta tags for Leeds?",
            p: ["The Geo Meta Tag Generator's default example, the place name Leeds, the region code GB-LDS and the coordinates 53.7997 and -1.5492, gives the check \"4 tag(s) generated\" and these four tags:"],
            list: [
              "<meta name=\"geo.region\" content=\"GB-LDS\">",
              "<meta name=\"geo.placename\" content=\"Leeds\">",
              "<meta name=\"geo.position\" content=\"53.7997;-1.5492\">",
              "<meta name=\"ICBM\" content=\"53.7997, -1.5492\">",
            ],
          },
          {
            h: "What do the Geo Meta Tag Generator checks mean?",
            p: ["The Geo Meta Tag Generator shows a pass with the number of tags generated when every filled field is valid, and a failure for each field that is not:"],
            list: [
              "Region code: a failure when the code is not a two-letter country code, optionally with a subdivision, such as US-NY or GB-LDS. The code is checked for its shape only, not against the ISO 3166 list, so a well-formed but unknown code such as XX-ABC passes.",
              "Coordinates: a failure when the latitude is not a number between -90 and 90, or the longitude is not a number between -180 and 180. The geo.position and ICBM tags are written only when both values are valid.",
              "Empty form: when no field produces a tag, the tool asks for a place, a region code or coordinates.",
            ],
          },
          {
            h: "Do geo meta tags help local SEO?",
            p: [
              "Geo meta tags do not help rankings in Google. John Mueller of Google said in 2009 that Google generally ignores geo meta tags because they are generally incorrect, often copied and pasted from a template, and Matt Cutts said Google tends not to use them, as reported by Search Engine Roundtable on September 29, 2009. As of December 2026, Google Search Central's page on supported meta tags does not list geo meta tags and says Google ignores meta tags it does not support.",
              "Bing's position is less clear. Bing was reported in 2009 to use geo meta tags to work out where a site is located. In 2020, after Bing Webmaster Tools removed its geo-targeting setting, Bing's Fabrice Canel said metadata in HTML or HTTP headers is the best way to signal location, according to Search Engine Roundtable on September 9, 2020. Bing has not published a current statement on geo meta tags.",
              "For local search, Google documents the Google Business Profile and its relevance, distance and prominence as the main factors. LocalBusiness structured data and a visible address on the page state the same location in formats that search engines document and read.",
            ],
          },
          {
            h: "Where do I find the ISO 3166 region code?",
            p: [
              "ISO 3166-2 codes combine the two-letter country code from ISO 3166-1 with a subdivision code of up to three letters or digits, such as US-CA for California, GB-LDS for Leeds or AU-NSW for New South Wales. The country code alone, such as GB or US, is also accepted by the Geo Meta Tag Generator. The United Kingdom's ISO country code is GB, not UK.",
              "The ISO Online Browsing Platform lists the official subdivision codes for every country, and Wikipedia has a page of ISO 3166-2 codes for each country.",
            ],
          },
          {
            h: "Should I use geo meta tags or LocalBusiness schema?",
            p: [
              "Use LocalBusiness schema first. Google Search Central documents LocalBusiness structured data, including a recommended geo property with latitude and longitude to at least 5 decimal places, and documents no use of geo meta tags. Geo meta tags can be added as well, as long as the place and coordinates match the structured data and the address on the page.",
              "The Latitude and Longitude Finder and the Opening Hours Schema Generator in this toolkit produce two parts of LocalBusiness markup that are often missing: the coordinates and the opening hours.",
            ],
          },
          {
            h: "What can the Geo Meta Tag Generator not do?",
            p: ["The Geo Meta Tag Generator formats and checks the values you enter. Its limits:"],
            list: [
              "Region codes are checked for shape only, not against the official ISO 3166-2 list.",
              "Coordinates are not looked up. Enter them yourself, or find them with the Latitude and Longitude Finder.",
              "Decimal commas are not supported. Commas are removed before a number is read, so 53,7997 becomes 537997 and fails the range check; use a point as the decimal separator.",
              "Elevation is not included. The draft allows an optional third value in geo.position, but the tool writes latitude and longitude only.",
              "No ranking effect is promised. Google has said it does not use geo meta tags.",
            ],
          },
        ],
        faq: [
          ["What is the ICBM meta tag?", "The ICBM meta tag gives a page's latitude and longitude as a comma-separated pair, such as 53.7997, -1.5492. The name comes from the Usenet custom of an ICBM address, a person's coordinates in a signature, and the GeoURL service used the tag to map websites. The geo.position tag carries the same coordinates with a semicolon, so the two are normally added together."],
          ["Do geo meta tags help rankings?", "Not in Google, which said in 2009 that it generally ignores geo meta tags and, as of December 2026, does not list them among its supported meta tags. Bing was reported to use them in 2009 but has made no recent statement about them."],
          ["Where do geo meta tags go?", "Geo meta tags go inside the head element of the HTML page, next to the title and the meta description. Website builders such as WordPress, Squarespace and Wix accept them through a header code injection setting or a plugin."],
        ],
      },
    },
    {
      slug: "coordinates-finder", name: "Latitude and Longitude Finder", kind: "A", button: "Find coordinates",
      lead: "Find the latitude and longitude of any address or place from OpenStreetMap, with GeoCoordinates markup ready for LocalBusiness schema.",
      fields: [{ id: "q", label: "Address or place", type: "text", placeholder: "10 Downing Street, London" }],
      test: { q: "10 Downing Street, London" },
      run: function (v, ctx) {
        var q = v.q.trim();
        if (!q) throw new Error("Type an address or place name.");
        return ctx.up("nominatim", { q: q }).then(function (d) {
          if (!d.results || !d.results.length) return [{ verdict: ["warn", "Not found", "OpenStreetMap has no match for \"" + q + "\". Try a simpler form: street, town and country."] }];
          var r = d.results[0], lat = +r.lat.toFixed(6), lon = +r.lon.toFixed(6);
          return [
            { stats: [["Latitude", lat], ["Longitude", lon], ["Country", r.countryCode || r.country || "Unknown"]] },
            { title: "Best match", text: r.name },
            { title: "Matches", csv: "coordinates.csv", table: { head: ["Place", "Latitude", "Longitude", "Type", "Map"], rows: d.results.map(function (x) { return [x.name, +x.lat.toFixed(6), +x.lon.toFixed(6), x.type, { href: "https://www.openstreetmap.org/?mlat=" + x.lat + "&mlon=" + x.lon + "#map=17/" + x.lat + "/" + x.lon, text: "View" }]; }) } },
            { title: "Schema markup for the best match", code: JSON.stringify({ geo: { "@type": "GeoCoordinates", latitude: lat, longitude: lon } }, null, 2).replace(/^\{\n|\n\}$/g, "").replace(/^  /gm, "") },
            { title: "Decimal pair", code: lat + ", " + lon },
            { note: "Geocoding by OpenStreetMap Nominatim. Data © OpenStreetMap contributors. Check the pin on the map: a match can land on the street or postcode centre instead of the building." },
          ];
        });
      },
      guideUpdated: "December 2026 against Google Search Central's LocalBusiness structured data guide, Google Maps Help on coordinates and the OpenStreetMap Foundation's Nominatim usage policy",
      guide: {
        about: [
          "The Latitude and Longitude Finder is a free Passive Array tool, with no sign-up, that looks up an address or place name in OpenStreetMap and returns its latitude and longitude in decimal degrees, with GeoCoordinates markup ready to paste into LocalBusiness structured data. The lookup is live, and nothing is stored.",
          "Latitude is the north-south position, from -90 at the South Pole to 90 at the North Pole. Longitude is the east-west position, from -180 to 180, measured from the prime meridian at Greenwich. Several local SEO tasks need the pair: the geo property in LocalBusiness markup, geo meta tags and store locator data.",
          "The Latitude and Longitude Finder sends the search to Nominatim, the geocoding service of OpenStreetMap, and asks for up to 5 matches with English place names. The first match becomes the best match, and its coordinates are rounded to 6 decimal places.",
        ],
        how: [
          "Type an address or place name, such as 10 Downing Street, London. A full address with the town and country gives the most precise match.",
          "Press Find coordinates, or press Try an example to look up 10 Downing Street.",
          "Check the Best match line, then open View in the Matches table to see the pin on the OpenStreetMap map.",
          "If the pin sits on the street or the postcode centre, find the building on a map and read its exact position there instead. In Google Maps on a computer, right-click the building and the latitude and longitude appear at the top of the menu.",
          "Copy the decimal pair, or the GeoCoordinates markup, into your LocalBusiness schema, geo meta tags or store locator.",
        ],
        sections: [
          {
            h: "What do the Latitude and Longitude Finder results mean?",
            p: ["The Latitude and Longitude Finder returns six parts for each search:"],
            list: [
              "Latitude, Longitude and Country: the coordinates of the best match in decimal degrees, and its two-letter country code, such as GB.",
              "Best match: the full OpenStreetMap name of the first result, with street, district, city, region, postcode and country.",
              "Matches: a table of up to 5 results with their coordinates, the OpenStreetMap type of each place, such as house or government, and a View link to the map. The table downloads as coordinates.csv.",
              "Schema markup for the best match: a geo property holding a GeoCoordinates object, ready to paste inside LocalBusiness JSON-LD.",
              "Decimal pair: latitude and longitude separated by a comma, the format most map applications and spreadsheets accept.",
              "Not found: when OpenStreetMap has no match, the tool says so and suggests a simpler form, such as street, town and country.",
            ],
          },
          {
            h: "Example: what are the coordinates of 10 Downing Street?",
            p: [
              "The Latitude and Longitude Finder's built-in example, 10 Downing Street, London, returned one match in December 2026: latitude 51.503488 and longitude -0.127696, country GB, with the OpenStreetMap type government. The GeoCoordinates markup for that match is a geo property with @type GeoCoordinates, latitude 51.503488 and longitude -0.127696.",
              "OpenStreetMap is edited continuously by its contributors, so the same search can return slightly different coordinates, or more matches, at a later date.",
            ],
          },
          {
            h: "How many decimal places do latitude and longitude need?",
            p: [
              "Five decimal places locate a point to about 1.1 metres, and six decimal places to about 11 centimetres, because one degree of latitude spans about 111 kilometres. One degree of longitude spans the same distance at the equator and less towards the poles, so the same number of decimals is even more precise for longitude away from the equator.",
              "Google's LocalBusiness structured data guide, as of December 2026, says the latitude and longitude in the geo property must have a precision of at least 5 decimal places. The Latitude and Longitude Finder rounds to 6 decimal places but drops trailing zeros, so a value such as 51.50340 shows as 51.5034. In that case, add the zero back before publishing the markup.",
            ],
          },
          {
            h: "Which comes first, latitude or longitude?",
            p: ["Latitude comes first in most formats, including the decimal pair the Latitude and Longitude Finder shows, Google Maps and geo meta tags. Negative latitude is south of the equator and negative longitude is west of the prime meridian, so London has a negative longitude and Sydney a negative latitude. The main exception is GeoJSON, which lists longitude first."],
          },
          {
            h: "How do I add coordinates to LocalBusiness schema?",
            p: [
              "Add the geo property to the existing LocalBusiness JSON-LD block, at the same level as name and address. The Latitude and Longitude Finder's markup output is the geo property itself, a GeoCoordinates object with latitude and longitude as numbers, so it can be pasted straight after the address property, with a comma between the two.",
              "Google lists geo as a recommended LocalBusiness property, not a required one, as of December 2026. The coordinates should match the address in the markup, the address shown on the page and the pin on the Google Business Profile. The Geo Meta Tag Generator in this toolkit turns the same coordinates into geo meta tags.",
            ],
          },
          {
            h: "Why is an address not found, or found in the wrong place?",
            p: [
              "OpenStreetMap coverage of house numbers varies by country and town, so the Latitude and Longitude Finder may return no match, or a match on the street or postcode centre instead of the building. Try the street and town alone, a postcode or a nearby landmark, then check the pin on the map.",
              "A geocoder can also resolve an ambiguous name to the wrong town. Adding the region and country to the search reduces wrong matches, and the Matches table shows up to 5 candidates to compare.",
            ],
          },
          {
            h: "What can the Latitude and Longitude Finder not do?",
            p: ["The Latitude and Longitude Finder looks up one place at a time from OpenStreetMap data. Its limits:"],
            list: [
              "Only the first match becomes markup. When several places share a name, compare the Matches table and copy the right row by hand.",
              "Searches are cut to 250 characters.",
              "Coordinates are not compared with Google Maps. OpenStreetMap data can place a pin a few metres from the pin on a Google Business Profile.",
              "Bulk geocoding is not supported. The OpenStreetMap Foundation's Nominatim usage policy limits the public service to an absolute maximum of 1 request per second and restricts bulk geocoding, so the tool takes one address per search.",
              "The data belongs to OpenStreetMap. Data is © OpenStreetMap contributors under the Open Database Licence (ODbL), and the attribution is shown under every result.",
            ],
          },
        ],
        faq: [
          ["Is the Latitude and Longitude Finder free?", "Yes. The Latitude and Longitude Finder is free, needs no sign-up or API key, and uses the public Nominatim service of OpenStreetMap."],
          ["What format are the coordinates in?", "The Latitude and Longitude Finder gives decimal degrees, such as 51.503488, -0.127696, the format used in schema.org markup, Google Maps and most spreadsheets. Coordinates in degrees, minutes and seconds need converting to decimal degrees before they go into LocalBusiness markup."],
          ["How do I find the coordinates of my business on Google Maps?", "Open Google Maps in a desktop browser and right-click the building. A pop-up shows the latitude and longitude in decimal format at the top, and clicking them copies the pair, according to Google Maps Help as of December 2026."],
        ],
      },
    },
    {
      slug: "google-review-link-generator", name: "Google Review Link Generator", kind: "A", button: "Create review link",
      premium: [{ feature: "places", fields: ["q"], title: "Business name search", text: "Type your business name and town and get the review link in one step. Until it opens, paste your Place ID instead; it gives exactly the same link." }],
      lead: "Create a direct link that opens the Google review form for your business, built from its Place ID, to share by email, text or QR code.",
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
      guideUpdated: "December 2026 against Google Business Profile Help on review links, Google Maps' user contributed content policy and the Google Maps Platform place ID documentation",
      guide: {
        about: [
          "The Google Review Link Generator is a free Passive Array tool, with no sign-up, that turns a Google Place ID into a direct link to the review form for that business on Google. A customer who opens the link sees the star rating and the review box straight away, without searching for the business first.",
          "A Place ID is the textual identifier that uniquely identifies a place in the Google Places database and on Google Maps, according to the Google Maps Platform documentation. Place IDs for businesses usually start with ChIJ. The Google Review Link Generator adds the Place ID to the address search.google.com/local/writereview?placeid= to make the review link, and also builds a link to the listing itself on Google Maps.",
          "Business name search, where you type the business name and town instead of the Place ID, is a premium feature marked Coming soon, and its box stays locked until it opens. Until then the Google Review Link Generator builds the link from a pasted Place ID, which gives exactly the same link. With a pasted Place ID, the link is built in your browser and nothing is stored.",
        ],
        how: [
          "Find your Place ID: open Google's Place ID Finder on the Google Maps Platform website, type the business name into its map search and copy the ID that starts with ChIJ.",
          "Paste the Place ID into the Or your Place ID box. The ID must be at least 20 characters of letters, numbers, hyphens or underscores, or the tool asks you to check it.",
          "Press Create review link, or press Try an example to see the result for a sample Place ID.",
          "Press Test the link and check that the review form opens for the right business.",
          "Copy the Review link and share it in thank-you emails, text messages, receipts or a QR code.",
        ],
        sections: [
          {
            h: "What does the Google Review Link Generator return?",
            p: ["The Google Review Link Generator returns four parts for a valid Place ID, or an error for an invalid one:"],
            list: [
              "Review link: https://search.google.com/local/writereview?placeid= followed by your Place ID. Opening it shows the review form for that business.",
              "Test the link: a button that opens the review link in a new tab, so you can check the business name before sharing the link.",
              "Link to the listing: https://www.google.com/maps/place/?q=place_id: followed by the Place ID, which opens the business on Google Maps with its reviews, hours and directions.",
              "A reminder of Google's review rules: ask every customer for an honest review, without rewards.",
              "Error: an ID shorter than 20 characters, or one with spaces or other symbols, is rejected with the message That does not look like a Place ID.",
            ],
          },
          {
            h: "Example: what review link does the Google Review Link Generator build?",
            p: ["For the built-in example Place ID, ChIJN1t_tDeuEmsRUsoyG83frY4, the Google Review Link Generator returns the review link https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4 and the listing link https://www.google.com/maps/place/?q=place_id:ChIJN1t_tDeuEmsRUsoyG83frY4. Replacing the example ID with your own Place ID gives the same two links for your business."],
          },
          {
            h: "Is a Place ID review link the same as the link in Google Business Profile?",
            p: [
              "Both links open the review form for the same business. Google Business Profile Help gives the official route, as of December 2026: open your Business Profile, click Read reviews, choose Get more reviews, then copy the link or save the QR code. Google says review QR codes can only be generated in a computer browser, not on a mobile device.",
              "Google's help pages do not document the search.google.com/local/writereview address, so the Business Profile link is the one Google supports. The Google Review Link Generator is useful when you manage several locations or client listings and are not a manager of every profile, because a Place ID is public and anyone can look it up.",
            ],
          },
          {
            h: "Can I ask customers for Google reviews?",
            p: [
              "Yes. Google Business Profile Help says businesses can ask customers to leave reviews through a Google link or QR code, and suggests sharing it on receipts, in thank-you emails, at the end of chat conversations or on a printed display in the store. Customers must be signed in to a Google Account to leave a review.",
              "Google Maps' user contributed content policy, as of December 2026, prohibits offering incentives such as payment, discounts or free goods or services in exchange for posting a review, and prohibits discouraging negative reviews or selectively soliciting positive reviews from customers. Send the same review link to every customer, not only to the happy ones.",
            ],
          },
          {
            h: "Can a Google Place ID change?",
            p: ["Yes. The Google Maps Platform documentation says place IDs may change over time and recommends refreshing place IDs that are more than 12 months old. A review link built from an old Place ID can stop opening the right review form, so test saved review links at least once a year and after a move or a major change to the listing."],
          },
          {
            h: "What can the Google Review Link Generator not do?",
            p: ["The Google Review Link Generator builds links from a Place ID. Its limits:"],
            list: [
              "Business name search is not open yet. The name box is locked as a premium feature marked Coming soon, so a Place ID is needed for now.",
              "The Place ID is not checked against your business. A valid-looking ID for another place builds a working link to the wrong review form, so always press Test the link.",
              "Google does not document the link format. The writereview address has been in public use since at least 2017, but Google could change it; the link from Google Business Profile is the supported alternative.",
              "No QR code. To print the link, paste it into the QR Code Generator in this toolkit.",
              "One business per run. Build the links for several locations one at a time.",
            ],
          },
        ],
        faq: [
          ["What is a Place ID?", "A Place ID is a textual identifier that uniquely identifies one place in the Google Places database and on Google Maps, according to the Google Maps Platform documentation. Place IDs for businesses usually start with ChIJ, such as ChIJN1t_tDeuEmsRUsoyG83frY4."],
          ["How do I find my Google Place ID?", "Open Google's Place ID Finder on the Google Maps Platform website, search for the business on its map and copy the Place ID it shows. The finder looks up one place at a time in a browser."],
          ["Does the reviewer need a Google account?", "Yes. Google Business Profile Help says customers must be signed in to a Google Account to leave a review, and they can create one with a non-Gmail email address."],
          ["Can I ask customers to leave five stars?", "No. Ask for an honest review. Google Maps' user contributed content policy prohibits selectively soliciting positive reviews and offering incentives for reviews, so ask every customer in the same way."],
          ["Is the Google Review Link Generator free?", "Yes. The Google Review Link Generator is free and needs no sign-up. With a pasted Place ID, the link is built in your browser and nothing is stored."],
        ],
      },
    },
    {
      slug: "review-reply-generator", name: "Review Reply Generator", kind: "AI", button: "Write replies",
      lead: "Draft three polite replies to a customer review, for praise, mixed feedback or complaints, ready to edit and post on Google or any review site.",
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
      guideUpdated: "December 2026 against Google Business Profile Help on replying to reviews, getting reviews and local ranking, and the FTC rule on consumer reviews",
      guide: {
        about: [
          "The Review Reply Generator is a free Passive Array tool, with no sign-up, that drafts three replies to a customer review, matched to its star rating and the tone you choose. For praise, the replies thank the customer. For mixed and negative reviews, they apologise without arguing and invite the customer to continue the conversation directly, using the contact details you give.",
          "The Review Reply Generator works in two modes. With AI writing switched off, which the page shows as a premium card above the button, it fills built-in replies with the reviewer's first name, the business name and the contact: three replies for ratings of 4 or 5 stars, three for 3 stars and three for 1 or 2 stars. With AI writing on, the review and the other inputs are sent through Passive Array's server to Anthropic's Claude, which is asked for three replies of 40 to 90 words that refer to something specific in the review, do not promise refunds or compensation and include no personal details.",
          "Replies matter because they are public. Google Business Profile Help says, as of December 2026, that an approved reply is posted publicly under the customer's review, that the reviewer is notified, and that replying to customer reviews shows that the business values their feedback.",
        ],
        how: [
          "Paste the customer's review into The review.",
          "Choose the Star rating the customer gave, from 5 to 1, and the Tone: Warm, Professional or Brief.",
          "Add the Business name and the Reviewer's first name. Left empty, the replies say our business and leave the name out.",
          "For a rating of 3 or below, add a Contact for follow-up, such as an email address or phone number, so the reply can invite the customer to get in touch.",
          "Press Write replies, or press Try an example to see replies to a sample five-star review.",
          "Copy the reply that fits best, add a detail from the review, check the facts and post it.",
        ],
        sections: [
          {
            h: "What does the Review Reply Generator write for each star rating?",
            p: ["The Review Reply Generator returns three replies, each with its length in characters and a copy button, plus a reminder to read every reply before posting. In template mode, the star rating decides which replies you get:"],
            list: [
              "5 or 4 stars: thank-you replies that welcome the customer back, with the business name in two of the three.",
              "3 stars: replies that thank the customer for honest feedback, say sorry that the experience fell short, and ask the customer to get in touch, followed by the word on and your contact details.",
              "2 or 1 stars: replies that apologise, say the business wants to understand what happened, and ask the customer to contact the business directly or ask for the manager, with your contact details.",
              "Brief tone: the first two sentences of each template reply.",
              "Warm and Professional: in template mode both give the same wording. The tone changes the wording only when AI writing is on.",
            ],
          },
          {
            h: "Example: what replies does the Review Reply Generator write for a five-star review?",
            p: ["Press Try an example and the Review Reply Generator fills in a five-star review from Priya for Aire Heating: Great service, the engineer arrived on time and fixed our boiler in under an hour. In template mode it returns the three replies below. Each one is general, so add a detail from the review, such as the on-time arrival, before posting."],
            list: [
              "Reply 1, 144 characters: Thank you, Priya. We are really glad to hear this, and the team will be pleased to read it. We look forward to seeing you again at Aire Heating.",
              "Reply 2, 126 characters: Priya, thank you for taking the time to write this. Feedback like yours means a lot to a business our size. See you next time.",
              "Reply 3, 122 characters: Thanks so much for the kind words, Priya. It was a pleasure to help, and we hope to welcome you back to Aire Heating soon.",
            ],
          },
          {
            h: "How should a business reply to a negative review?",
            p: [
              "Reply calmly, apologise once, keep it short and move the details to a private conversation. Google Business Profile Help's tips, as of December 2026, are to keep replies short and simple, avoid sending everyone the same thank-you, never share a reviewer's private information or make personal attacks, and offer a genuine apology where one is due. The Review Reply Generator's replies to low ratings follow that pattern: an apology, no argument and an invitation to contact the business directly.",
              "Do not confirm private details in public, such as the treatment a patient had or the amount a client paid; the tool's own note says this matters most for medical, legal and financial businesses. Do not threaten the reviewer: in the United States, the FTC's rule on consumer reviews and testimonials, in force since October 21, 2024, prohibits groundless legal threats, physical threats and intimidation used to prevent or remove negative reviews. If a review breaks Google's content policies, for example fake engagement or a conflict of interest, flag it rather than arguing in the reply.",
            ],
          },
          {
            h: "How do I post a reply to a Google review?",
            p: [
              "Google Business Profile Help gives these steps as of December 2026: go to your Business Profile, select Read reviews, select the Reply icon next to the review, enter the reply and select Reply. The Business Profile must be verified before you can reply to reviews.",
              "Google checks replies against its content policies before posting them. Google says replies usually take up to 10 minutes to review but can sometimes take up to 30 days, and a reply that is not approved has to be edited. The reviewer is notified when the reply is posted, the reply appears as the business's reply rather than under your personal name, and it can be edited or deleted later from Read reviews.",
            ],
          },
          {
            h: "What can the Review Reply Generator not do?",
            p: ["The Review Reply Generator drafts text; you decide what is posted. Its limits:"],
            list: [
              "Template replies do not read the review. In template mode only the star rating, the names and the contact change the text, so add a detail from the review yourself.",
              "Brief replies drop the contact offer. For 1 to 3 stars, the Brief tone keeps only the first two sentences of each template reply, which removes the sentence with the contact details. Choose Warm or Professional to invite the customer to get in touch.",
              "No facts are checked. The Review Reply Generator does not know what happened, so correct any detail before posting, and do not promise a refund or compensation you have not agreed.",
              "Nothing is posted. Copy the reply and post it yourself in Google Business Profile or on the review site.",
              "AI writing is a premium feature. While it is switched off, every reply comes from the built-in templates.",
              "One review per run. Reply to several reviews one at a time.",
            ],
          },
        ],
        faq: [
          ["Should I reply to every review?", "Reply to every negative and mixed review, and to as many positive reviews as you reasonably can. Google Business Profile Help says replying to customer reviews shows that a business values their feedback, and its tips advise against sending everyone the same thank-you, so vary short replies to praise."],
          ["Do review replies help local rankings?", "Google does not name review replies as a ranking factor. Google Business Profile Help says, as of December 2026, that local results are based mainly on relevance, distance and prominence, that more reviews and positive ratings can help a business's local ranking, and that replying to reviews shows customers their feedback is valued. Replies are read by future customers as much as by the reviewer."],
          ["Can I offer a discount or refund in a review reply?", "Do not offer anything in exchange for changing or removing a review. Google Business Profile Help says offering incentives, such as free or discounted goods or services, for reviews is prohibited, including offers tied to changing a review or removing a negative one. Sort out refunds privately, after the customer contacts you, and keep the public reply to an apology and an invitation to get in touch."],
          ["Can I edit or delete a reply to a Google review?", "Yes. Google Business Profile Help says a business can select Edit under its reply in Read reviews, change the text and select Update, or select Delete and confirm. An edited reply must follow the same content policies as the first version."],
          ["Is the Review Reply Generator free, and is the review sent anywhere?", "Yes, the Review Reply Generator is free and needs no sign-up. With AI writing off, the replies come from built-in templates and the review is not passed to an AI model. With AI writing on, the review and the other inputs go through Passive Array's server to Anthropic's Claude to write the replies."],
        ],
      },
    },
  ]);
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
