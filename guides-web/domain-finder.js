// Long-form guide for /domain-finder/.
// Every behaviour described here matches domain-finder/public/index.html and domain-finder/lib/check.js
// (live site: api/pro.js sets a 4 second timeout per registry request).
module.exports = {
  seoTitle: "Domain Name Finder: Check Availability Free | Passive Array",
  seoDescription: "Free domain name finder: check which names are free across .com, .io, .ai and 21 more endings, with live answers from DNS, RDAP and WHOIS.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Domain Name Finder do?",
      p: ["The Domain Name Finder is a free Passive Array tool, with no sign-up, that checks whether domain names are free to register by asking DNS, RDAP and WHOIS, the public systems registrars use. Type one or more name ideas, and the tool checks every idea with every ending you pick:"],
      list: [
        "<b>Eight endings are ticked by default:</b> .com, .net, .org, .io, .co, .ai, .app and .dev.",
        "<b>Sixteen more are one click away:</b> .xyz, .me, .in, .co.uk, .us, .ca, .tech, .store, .shop, .online, .site, .pro, .agency, .studio, .digital and .cloud. You can also type any other ending, such as pk or co.in.",
        "<b>Variations are optional.</b> Tick the box and each idea is also tried with get, try, my and use in front, and app, hq, hub, labs and ly on the end.",
        "<b>Full domains are checked exactly.</b> Type myshop.io and only myshop.io is checked.",
        "<b>Up to 300 domains per search.</b> The counter under the form shows how many your list adds up to before you start.",
      ],
      after: ["Each free name gets links to Namecheap, Porkbun and GoDaddy, where you see the price and can register it. The Domain Name Finder itself does not sell, reserve or register anything."],
    },
    {
      h: "How do you find an available domain name?",
      p: ["To find an available domain name, give the Domain Name Finder your ideas and endings, then filter the results:"],
      ordered: true,
      list: [
        "Type your name ideas, one per line or separated by commas.",
        "Tick the endings you want, and type any others in the box below them.",
        "Tick <b>Also try variations</b> if the plain names are likely to be taken.",
        "Check the counter, then press <b>Find available domains</b>. Results arrive one by one, and <b>Stop</b> ends the search early.",
        "When the search finishes, free names move to the top. Tick <b>Show only available</b> to hide the rest, or press <b>Copy available list</b> to copy every free name.",
      ],
      after: ["The counter is plain arithmetic: ideas times variations times endings. One idea with the 8 default endings is 8 domains. With variations on, each idea becomes 10 names (the idea plus 4 prefixes and 5 suffixes), so the same search is 80 domains. One idea with variations across all 24 endings is 240, and two such ideas make 480, which is over the 300 limit, so the tool asks you to trim the list."],
    },
    {
      h: "How does the Domain Name Finder know if a domain is available?",
      p: ["The Domain Name Finder asks three public systems, cheapest check first, and stops as soon as one gives a firm answer:"],
      ordered: true,
      list: [
        "<b>DNS.</b> If the name has live name servers, someone owns it. The answer is Taken, with no need to ask further.",
        "<b>RDAP.</b> RDAP (Registration Data Access Protocol) is the registry lookup system ICANN created to replace WHOIS. The tool finds the right registry in the bootstrap list IANA publishes for each ending (the method set out in RFC 9224), trying the longest ending first (for shop.co.uk it tries co.uk, then uk). If the registry says it has no record, the name is free.",
        "<b>WHOIS.</b> Some endings, mostly country codes, still have no RDAP service. For those, the tool asks the WHOIS server that IANA lists for the ending, on port 43 as defined in RFC 3912, and reads the reply for phrases such as \"no match\" or \"creation date\".",
      ],
      after: ["On the live site, each registry request waits up to 4 seconds. The browser runs 4 checks at a time so no registry is flooded, and the server keeps each answer for up to 10 minutes. If a registry is slow or busy, that one name shows Could not check rather than a guess."],
    },
    {
      h: "Example: checking one name across the 8 default endings",
      p: ["The name idea kettlequill, checked with the 8 default endings on 23 December 2026, gave this result:"],
      table: {
        head: ["Domain", "Result", "Answered by"],
        rows: [
          ["kettlequill.com", "Taken", "DNS: the domain has live name servers"],
          ["kettlequill.net", "Available", "RDAP: the registry has no record"],
          ["kettlequill.org", "Available", "RDAP"],
          ["kettlequill.ai", "Available", "RDAP"],
          ["kettlequill.app", "Available", "RDAP"],
          ["kettlequill.dev", "Available", "RDAP"],
          ["kettlequill.io", "Available", "WHOIS: IANA lists no RDAP service for .io"],
          ["kettlequill.co", "Available", "WHOIS: IANA lists no RDAP service for .co"],
        ],
      },
      after: ["The .com was gone, so the next move is to tick Also try variations and see whether getkettlequill.com or kettlequillhq.com is free, or to settle for .co or .io. Results change as people register names, so a name that was free on the day of this example may be taken now."],
    },
    {
      h: "What do the four Domain Name Finder results mean?",
      p: ["The Domain Name Finder gives every domain one of four results: Available, Probably available, Taken or Could not check."],
      table: {
        head: ["Result", "What it means", "What to do"],
        rows: [
          ["Available", "The registry (through RDAP or WHOIS) confirmed it has no record for the name.", "Check the price at a registrar and register it if you want it."],
          ["Probably available", "No name servers were found, but the registry did not answer.", "Confirm at a registrar before you rely on it."],
          ["Taken", "Name servers exist, or the registry has a record. The registrar name is shown when it is published.", "Try a variation, or look up how long it has been owned."],
          ["Could not check", "The registry timed out, rate-limited the lookup, or gave a reply the tool did not understand.", "Wait a minute and search that one name again."],
        ],
      },
      after: ["The copied list marks names that are only probably available as such, so they are not mistaken for confirmed ones."],
    },
    {
      h: "Why might an available domain still cost more or be blocked?",
      p: [
        "Available means the registry has no record of anyone owning the name. It does not give the price, and it does not promise the registry sells the name at the standard rate.",
        "Some registries keep short or dictionary-word names as <b>premium</b> names, priced far above a normal registration. Others hold back <b>reserved</b> names they never sell to the public. Neither shows up in a plain availability lookup, which is why the Domain Name Finder links to the registrar's own page for the final price.",
        "A name can also be registered by someone else between your search and your purchase. If you find one you like, do not wait days to buy it.",
      ],
    },
    {
      h: "How do you choose a domain name that works?",
      p: ["A domain name works when people can say it, spell it and remember it after hearing it once:"],
      list: [
        "<b>Say it out loud.</b> If you have to spell it for someone, it will be mistyped. Avoid hyphens and numbers for the same reason.",
        "<b>Keep it short.</b> Shorter names fit on a logo, a business card and a phone screen.",
        "<b>Prefer .com if it is free,</b> because people type it by habit. If it is taken, pick an ending that suits what you do: .io and .dev for software, .shop or .store for retail, a country ending for a local business.",
        "<b>Use the variations box</b> when the plain name is gone. A prefix like get or try often frees up the .com.",
        "<b>Check the name is not someone's trademark</b> before you build a brand on it.",
      ],
      after: [
        "If the name you want is taken, the <a href=\"/domain-age-checker/\">domain age checker</a> shows when it was registered and when it expires, so you know how long the current owner has held it and when it is due for renewal. Once your site is live, the <a href=\"/seo-roi-calculator/\">SEO ROI calculator</a> estimates what search traffic to it could be worth.",
      ],
    },
  ],
  faq: [
    ["Is the Domain Name Finder free?", "Yes. There is no sign-up and no paid tier. You can check up to 300 domains in one search."],
    ["Does searching for a domain let someone else grab it first?", "The Domain Name Finder does not register, reserve or resell names. Lookups go to DNS, RDAP and WHOIS servers, the same public systems every registrar uses. Still, if you find a name you want, register it soon, because anyone can buy it."],
    ["Does the Domain Name Finder show domain prices?", "No. Registries do not publish prices through RDAP or WHOIS. Each free name links to Namecheap, Porkbun and GoDaddy, where you see the real price, including any premium pricing."],
    ["What is the difference between RDAP and WHOIS?", "Both answer the question \"who holds this domain?\". WHOIS is the older system and returns plain text in a different layout for every registry. RDAP is its replacement and returns structured data, and since 28 January 2025 ICANN no longer requires generic endings other than .com, .name and .post to run WHOIS. The Domain Name Finder uses RDAP where a registry offers it and WHOIS where it does not."],
    ["Can I check country endings like .pk, .co.uk or .co.in?", "Yes. .co.uk is in the list, and you can type any other ending in the box below the buttons. Whether a result comes back depends on that country's registry offering RDAP or WHOIS. If it offers neither, you see Could not check, or Probably available when DNS shows no name servers."],
    ["Why do some names say Could not check?", "The registry took too long, rate-limited the request, or replied in a way the Domain Name Finder could not read. Wait a minute and search that single name again. Smaller searches are less likely to be rate-limited."],
    ["What does Probably available mean?", "Probably available means the name has no name servers, which usually means it is not registered, but the registry could not confirm it. Treat it as a lead, not an answer, and confirm at a registrar."],
  ],
};
