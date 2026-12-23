// Long-form guide for /domain-age-checker/.
// Every behaviour described here matches domain-age-checker/index.html and domain-age-checker/lib/age.js
// (live site: api/pro.js sets a 4 second timeout per registry request).
module.exports = {
  seoTitle: "Domain Age Checker: How Old Is a Domain? | Passive Array",
  seoDescription: "Free domain age checker: see when any domain was registered, when it expires, its registrar and status codes, read live from the RDAP registry.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Domain Age Checker show?",
      p: ["The Domain Age Checker is a free Passive Array tool, with no sign-up, that reads a domain's registration record from the public RDAP registry system and works out its age from the registration date. One lookup shows:"],
      list: [
        "<b>Age</b> in years, months and days, plus the total number of days since registration.",
        "<b>Registered on</b>, the date the current registration was created.",
        "<b>Expires on</b>, the date the registration runs out unless it is renewed.",
        "<b>Last updated</b>, the last time the registry record changed.",
        "<b>Registrar</b>, the company the domain is registered through.",
        "<b>Status</b>, the registry's status codes for the domain.",
      ],
      after: ["Any field the registry does not publish is shown as Not published, rather than left blank or guessed."],
    },
    {
      h: "How does the Domain Age Checker find a domain's registration date?",
      p: ["The Domain Age Checker asks the registry that holds the domain, in four steps:"],
      ordered: true,
      list: [
        "It cleans what you typed. A full address such as https://www.example.com/page becomes example.com, and an email address is reduced to its domain.",
        "It asks RDAP for that domain: first through rdap.org, then through the registry server that IANA lists for the domain ending. On the live site, each registry request waits up to 4 seconds.",
        "If you entered a subdomain such as blog.example.com, it drops one level at a time until it reaches the domain the registry holds, and says so above the result.",
        "It reads the registration, expiration and last-changed events from the record and calculates the age from the registration date, in UTC.",
      ],
      after: [
        "RDAP (Registration Data Access Protocol) is the system ICANN created as the replacement for WHOIS. ICANN requires every registry and registrar of generic endings such as .com and .org to run RDAP, and since 28 January 2025 they are no longer required to run WHOIS, except for .com, .name and .post. Country-code registries are not covered by that ICANN rule, which is why some of them publish less.",
        "Nothing is estimated. If the registry does not publish a date, the Domain Age Checker says so.",
      ],
    },
    {
      h: "Example: how old is google.com?",
      p: ["google.com was 29 years, 3 months and 8 days old when it was checked with the Domain Age Checker on 23 December 2026. The full result was:"],
      table: {
        head: ["Field", "Result"],
        rows: [
          ["Age", "29 years, 3 months, 8 days (10,691 days since registration)"],
          ["Registered on", "September 15, 1997"],
          ["Expires on", "September 14, 2028"],
          ["Last updated", "September 9, 2019"],
          ["Registrar", "MarkMonitor Inc."],
          ["Status", "client delete prohibited, client transfer prohibited, client update prohibited, server delete prohibited, server transfer prohibited, server update prohibited"],
        ],
      },
      after: ["The six status codes are locks: three set by the registrar and three by the registry, the extra protection a high-value domain typically carries. Typing mail.google.com gives the same result with a note that the data belongs to google.com, and news.bbc.co.uk returns the record for bbc.co.uk, registered on December 13, 1994."],
    },
    {
      h: "Why does the Domain Age Checker show no age for some domains?",
      p: ["An empty result usually has one of four causes:"],
      list: [
        "<b>The registry does not publish RDAP data,</b> or publishes it without a registration date. This is most common with country-code endings. A record without a date reads Age unavailable.",
        "<b>The domain is not registered.</b> The registry has no record, so there is no date to read.",
        "<b>The registry is rate-limiting lookups or answering too slowly.</b> The tool says which. Wait a minute and try again.",
        "<b>The registry rejects the subdomain.</b> Some registries answer a subdomain query with an error instead of \"not found\", and the lookup stops there. Type the main domain (example.org rather than blog.example.org) and check again.",
      ],
      after: ["The date shown is when the <b>current</b> registration began. If a domain expired, was deleted and was registered again later, the registry shows the newer date, even though the name existed years earlier under a different owner."],
    },
    {
      h: "What do domain status codes mean?",
      p: ["Domain status codes are the EPP (Extensible Provisioning Protocol) codes a registry attaches to a domain, and RDAP shows them as plain words. ICANN's guide to EPP status codes defines the common ones:"],
      table: {
        head: ["Status code", "What it means"],
        rows: [
          ["active (ok)", "The standard status: no pending operations or prohibitions."],
          ["client transfer prohibited", "The registrar has told the registry to reject transfers to another registrar. Most well-kept domains have this lock."],
          ["client delete prohibited / client update prohibited", "Registrar locks against deleting or changing the domain."],
          ["server delete, transfer or update prohibited", "The same locks set by the registry itself. ICANN calls them uncommon, used during legal disputes, at the owner's request or during a redemption period."],
          ["client hold / server hold", "The domain is registered but not active in the DNS, so it does not resolve."],
          ["redemption period", "The domain expired and was deleted. It stays in this status for 30 days, during which the old owner can still restore it."],
          ["pending delete", "The domain will be purged within several days and may then become available to register."],
          ["add period / auto renew period", "Information only: the first days after registration, or the time after an automatic renewal."],
        ],
      },
    },
    {
      h: "Does domain age matter for SEO?",
      p: [
        "Domain age on its own is not a Google ranking factor. Asked on Twitter in April 2017 whether domain age matters for ranking, Google's John Mueller answered \"no\", and Google representatives have repeated the point since.",
        "Older domains often rank well for other reasons: links from other sites, pages that have earned trust, and a brand people search for. A domain bought last week with a long registration term and none of that history gets no head start.",
        "Use a domain's age as a clue, not a score. If you are buying an expired or second-hand domain, also check what it was used for before, because a domain with a spam history can be a liability whatever its age.",
      ],
    },
    {
      h: "When should you check a domain's age?",
      list: [
        "<b>Before you buy from an online shop you have never heard of.</b> A domain registered a few weeks ago is not proof of a scam, but it is a reason to look harder.",
        "<b>Before you buy a domain on the aftermarket,</b> to confirm the age the seller claims.",
        "<b>To track your own renewal date.</b> The expiry date comes from the registry, whatever your registrar's emails say.",
        "<b>To size up a competitor</b> and see how long it has been around.",
        "<b>To read the status codes,</b> which say whether a domain is locked, switched off or close to being released.",
      ],
      after: ["Looking for a new name instead? The <a href=\"/domain-finder/\">domain finder</a> checks which names are free across its 24 listed endings, or any ending you type, in one search."],
    },
  ],
  faq: [
    ["How do I find out how old a domain is?", "Type the domain into the Domain Age Checker and press Check age. The tool reads the registration date from the public RDAP registry and shows the age in years, months and days, plus the total number of days."],
    ["Is the Domain Age Checker the same as a WHOIS lookup?", "The Domain Age Checker answers the same question as a WHOIS lookup. RDAP is the system ICANN created to replace WHOIS, and generic endings such as .com have had to offer it; since 28 January 2025 most of them no longer have to run WHOIS. RDAP returns the registration, expiry and registrar details in a structured form, and the Domain Age Checker shows the fields that matter for age and status."],
    ["Why does the Domain Age Checker say the registry does not publish the registration date?", "Some registries, mostly for country-code endings, publish a record without a creation date or offer no RDAP service at all. The Domain Age Checker cannot show a date the registry does not share."],
    ["Does the Domain Age Checker show who owns the domain?", "No. The Domain Age Checker shows the registrar, not the owner. Most owner details are hidden by privacy rules and privacy services, and the tool does not try to work around that."],
    ["Can I check a subdomain?", "Yes, for most endings. Type blog.example.com and the Domain Age Checker looks up example.com, because subdomains are not registered separately, and a note says which domain the data belongs to. If a registry rejects the subdomain query, type the main domain instead."],
    ["Is an older domain better for SEO?", "Not on its own. Google's John Mueller has said domain age is not a ranking factor. Older domains often rank well because they have links, content and a brand behind them, not because of the date."],
    ["Is the Domain Age Checker free?", "Yes, with no sign-up. If you run many checks quickly, the registry may rate-limit lookups for a minute."],
  ],
};
