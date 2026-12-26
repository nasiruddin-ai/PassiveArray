// Long-form guide for /utm-url-builder/.
// Describes only what the tool does (creator-tools/public/seo-tools.js, "SEO URL slug & UTM builder"): slug = lowercase,
// accents stripped (NFKD), anything but a-z 0-9 becomes a word break, 17 stop words removed when the title has 3+ words;
// slug appended to the base URL when a title is typed; utm_source/medium/campaign/content lowercased, spaces to "_",
// set with URLSearchParams (existing query and #fragment kept, same-name utm_ values replaced); 4 presets.
module.exports = {
  seoTitle: "Free URL Slug Generator & UTM Builder for GA4 | Passive Array",
  seoDescription: "Free tool: turn a headline into a clean URL slug and build a UTM campaign link for GA4 with source, medium, campaign and content, in your browser.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the SEO URL Slug & UTM Builder do?",
      p: [
        "The SEO URL Slug & UTM Builder is a free Passive Array tool that does two jobs. It turns a headline into a clean URL slug (lowercase words joined by hyphens), and it builds a campaign link with UTM parameters that Google Analytics 4 (GA4) reads to report where a visit came from. The tool runs in your browser, needs no sign-up and sends nothing you type to a server.",
        "Both results update as you type, each with its own copy button. The builder fills in four UTM fields, and four presets load common values with one click:",
      ],
      table: {
        head: ["Preset", "utm_source", "utm_medium", "utm_campaign", "utm_content"],
        rows: [
          ["YouTube Description", "youtube", "video_description", "channel_growth", "pinned_link"],
          ["Facebook Post", "facebook", "social", "reels_promo", "bio_link"],
          ["Email Newsletter", "newsletter", "email", "weekly_digest", "cta_button"],
          ["X / Twitter", "twitter", "social", "thread_launch", "reply_link"],
        ],
      },
      after: ["The preset values are examples. Change the campaign and content values to names your team will recognise in GA4 reports. When the page first opens, the fields hold youtube, video_description, global_seo_launch and pinned_comment; pressing a preset replaces all four."],
    },
    {
      h: "How does the slug cleaner turn a headline into a URL slug?",
      p: ["The SEO URL Slug & UTM Builder cleans a headline in five steps:"],
      ordered: true,
      list: [
        "It lowercases the text.",
        "It removes accents, so café becomes cafe and über becomes uber.",
        "It treats every character other than a to z, 0 to 9, spaces and hyphens as a word break. Punctuation, symbols and apostrophes split words, so What's becomes what-s.",
        "If the headline has three words or more and <b>Remove filler stop words</b> is ticked (it is by default), it drops 17 short words: a, an, the, and, or, but, to, of, in, for, on, with, at, by, from, is and are.",
        "It joins the remaining words with single hyphens and shows the slug between slashes.",
      ],
      table: {
        head: ["Headline typed", "Slug with stop words removed", "Slug with the box unticked"],
        rows: [
          ["10 Best Ways to Grow a YouTube Channel in 2026", "/10-best-ways-grow-youtube-channel-2026/", "/10-best-ways-to-grow-a-youtube-channel-in-2026/"],
          ["The Art of War", "/art-war/", "/the-art-of-war/"],
          ["Café &amp; Crème: What's New?", "/cafe-creme-what-s-new/", "/cafe-creme-what-s-new/"],
          ["To Be", "/to-be/ (two words, so nothing is removed)", "/to-be/"],
        ],
      },
      after: ["These slugs come from running the tool's own code on 23 December 2026. Numbers are kept, so a year in the headline stays in the slug; remove it by hand if the page will be updated next year."],
    },
    {
      h: "How does the UTM builder put the campaign URL together?",
      p: ["The SEO URL Slug & UTM Builder builds the final campaign URL from the destination base URL, the slug and the four UTM fields:"],
      list: [
        "<b>With a headline typed,</b> the slug is added to the end of the base URL, so https://example.com/blog/ plus the headline above gives https://example.com/blog/10-best-ways-grow-youtube-channel-2026/. Leave the headline empty to tag the base URL as it is.",
        "<b>A base URL without https://</b> gets https:// added in front.",
        "<b>UTM values are lowercased and spaces become underscores,</b> so Spring Sale becomes spring_sale. Characters with a special meaning in URLs are percent-encoded: Black Friday &amp; More becomes black_friday_%26_more.",
        "<b>Empty fields are left out.</b> utm_content is optional; the source, medium and campaign fields are marked required but the tool does not block an empty one.",
        "<b>Existing parameters and #fragments are kept.</b> example.com/shop?ref=abc#reviews becomes https://example.com/shop?ref=abc&amp;utm_source=…#reviews, with the UTM tags before the fragment. A utm_ parameter already in the base URL is replaced by the new value.",
        "<b>An address that is not a valid URL</b> shows \"Enter a valid destination URL starting with https://\" in place of the link.",
      ],
      after: ["Example, run through the tool's code on 23 December 2026: with the base https://passivearray.com/youtube-seo-service/, no headline and the values the page opens with, the final URL is https://passivearray.com/youtube-seo-service/?utm_source=youtube&amp;utm_medium=video_description&amp;utm_campaign=global_seo_launch&amp;utm_content=pinned_comment."],
    },
    {
      h: "How do you build a UTM link for a campaign?",
      p: ["To make a tagged link with the SEO URL Slug & UTM Builder:"],
      ordered: true,
      list: [
        "Paste the page you want people to land on into <b>Destination base URL</b>. To plan the address of a new page, enter the folder it will live in (for example https://example.com/blog/) and type the headline in the title box.",
        "Press a preset that matches where the link will be posted, or type your own values.",
        "Set <b>utm_source</b> to the site or sender (youtube, facebook, newsletter), <b>utm_medium</b> to the channel type (social, email, cpc) and <b>utm_campaign</b> to the campaign name.",
        "Use <b>utm_content</b> to tell two links in the same campaign apart, such as a pinned comment and a description link.",
        "Press <b>Copy UTM URL</b> and use that link in the post, email or ad. Press <b>Copy slug</b> if you are creating the page.",
        "After the first clicks, check that the campaign appears under Traffic acquisition in GA4 with the source and medium you set.",
      ],
    },
    {
      h: "Which UTM parameters does Google Analytics 4 read?",
      p: [
        "Google Analytics 4 reads nine UTM parameters, and Google's Analytics Help says you \"should always use utm_source, utm_medium, and utm_campaign\" when you tag a URL. The SEO URL Slug & UTM Builder fills in those three and utm_content:",
      ],
      table: {
        head: ["Parameter", "What GA4 uses it for", "In this builder"],
        rows: [
          ["utm_source", "The referrer, such as google, newsletter or youtube", "Yes (required)"],
          ["utm_medium", "The marketing medium, such as cpc, email or social", "Yes (required)"],
          ["utm_campaign", "The product, slogan or promotion", "Yes (required)"],
          ["utm_content", "Tells creatives or links in one campaign apart", "Yes (optional)"],
          ["utm_term", "The paid keyword", "No: add it by hand"],
          ["utm_id", "The campaign ID", "No: add it by hand"],
          ["utm_source_platform", "The platform sending the traffic", "No: add it by hand"],
          ["utm_creative_format", "The creative type (not reported in GA4 yet)", "No"],
          ["utm_marketing_tactic", "The targeting criteria (not reported in GA4 yet)", "No"],
        ],
      },
      after: ["GA4 values are case-sensitive: Google's help page says utm_source=google is different from utm_source=Google. The builder lowercases every value for that reason, so one source never splits into two rows in your reports."],
    },
    {
      h: "Which utm_medium puts traffic in the right GA4 channel?",
      p: ["GA4 sorts tagged visits into default channel groups mostly by utm_medium, so the medium value decides which channel the visit is reported under. These rules are from Google's Analytics Help page on default channel groups:"],
      table: {
        head: ["GA4 channel", "utm_medium values that match"],
        rows: [
          ["Email", "email, e-mail, e_mail or e mail (or the same words as the source)"],
          ["Organic Social", "social, social-network, social-media, sm, social network or social media (or a source on Google's list of social sites)"],
          ["Paid Social", "A medium that contains cp, or is ppc, retargeting or starts with paid, with a source on the social sites list"],
          ["Organic Video", "Any medium that contains video (or a source on Google's list of video sites)"],
          ["Display", "display, banner, expandable, interstitial or cpm"],
          ["Affiliates", "affiliate"],
          ["Referral", "referral, app or link"],
        ],
      },
      after: [
        "The Facebook and X presets use social and the newsletter preset uses email, which match the Organic Social and Email channels. The YouTube preset's video_description contains video, which matches the Organic Video rule; GA4 checks the channels in a fixed order, so a source on its social sites list can be reported under Organic Social first.",
        "A medium that matches no rule, such as newsletter_link, lands in Unassigned. Pick a value from the table to keep campaigns in a named channel.",
      ],
    },
    {
      h: "What makes a good URL slug for SEO?",
      p: [
        "A good URL slug is a few readable words separated by hyphens, in lowercase. Google's URL structure guide for Google Search says to use \"readable words rather than long ID numbers\", and recommends \"using hyphens (-) instead of underscores (_)\" because hyphens clearly signal a word boundary. The same guide says Google treats URLs as case-sensitive, so /APPLE and /apple are different URLs; a lowercase slug avoids that.",
        "Change the slug of a published page only with a reason. A new slug is a new URL, so the old one needs a 301 redirect; the <a href=\"/redirect-generator/\">301 Redirect Rule Generator</a> writes the rule.",
      ],
      list: [
        "<b>Keep the main words.</b> Removing stop words shortens a slug, but check that it still reads naturally: /art-war/ is shorter than /the-art-of-war/, but less clear.",
        "<b>Leave dates out of evergreen pages.</b> A year in the slug dates the page and forces a new URL when you update it.",
        "<b>Non-English slugs are allowed.</b> Google's guide says characters outside ASCII should be percent-encoded in URLs; this builder keeps only a to z and 0 to 9, so write non-Latin slugs by hand.",
      ],
    },
    {
      h: "Do UTM parameters hurt SEO?",
      p: [
        "UTM parameters do not hurt SEO when each page has a canonical tag that points to the clean URL. A tagged link shared on another site or in social posts can be crawled, and every set of UTM values is a separate URL for the same page. Google's URL structure guide lists referral parameters among the extra parameters that create many URLs for the same content.",
        "A self-referencing &lt;link rel=\"canonical\"&gt; tag on the page tells Google which URL to index. The <a href=\"/meta-tag-checker/\">Meta Tag Checker</a> shows whether a page has one.",
        "Keep UTM tags off links inside your own site. GA4 treats utm_source as the referrer, so a tagged internal link reports your own site as a campaign and can replace the search or social source that really brought the visitor.",
      ],
    },
    {
      h: "What can't the URL slug and UTM builder do?",
      list: [
        "<b>It does not add utm_term, utm_id or utm_source_platform.</b> Add them to the copied link by hand, for example &amp;utm_term=running+shoes.",
        "<b>The slug is added to the base URL, not swapped in.</b> With a headline typed, a base URL that already ends in a page path (such as /youtube-seo-service/) gets the slug added after it. Enter the folder, not a page, when you plan a new URL.",
        "<b>Non-Latin text gives an empty slug.</b> A headline in Bengali, Arabic or Chinese is removed entirely, and some letters such as ß are dropped rather than converted.",
        "<b>The slug has no length limit.</b> Long headlines give long slugs; cut them to the main words by hand.",
        "<b>It does not shorten links or make QR codes.</b> The full tagged URL is what you copy.",
        "<b>It does not check that the page exists.</b> Open the final link once before you publish it.",
      ],
    },
  ],
  faq: [
    ["Do UTM parameters hurt SEO or cause duplicate content?", "Not when the page has a self-referencing canonical tag pointing to the URL without UTM parameters. Each set of UTM values makes a new URL for the same page, and the canonical tag tells Google which one to index."],
    ["Should I use UTM links on internal links inside my own website?", "No. GA4 treats utm_source as the referrer, so a UTM tag on an internal link reports your own site as a campaign and can replace the source that really brought the visitor. Use UTM tags only on links placed outside your site."],
    ["Which UTM parameters are required?", "Google's Analytics Help says to always use utm_source, utm_medium and utm_campaign. utm_content, utm_term and the other parameters are optional. The SEO URL Slug & UTM Builder fills in the three required parameters and utm_content."],
    ["Are UTM parameters case-sensitive?", "Yes. GA4 treats utm_source=google and utm_source=Google as two different values, so the SEO URL Slug & UTM Builder lowercases every value it adds."],
    ["Should a URL slug use hyphens or underscores?", "Hyphens. Google's URL structure guide recommends hyphens instead of underscores because hyphens clearly signal a word boundary. The slug cleaner joins words with hyphens; underscores appear only in UTM values, where they replace spaces."],
    ["Is anything I type sent to a server?", "No. The SEO URL Slug & UTM Builder runs entirely in your browser, and nothing you type is sent anywhere."],
  ],
};
