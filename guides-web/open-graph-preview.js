// Long-form guide for /open-graph-preview/.
// Describes only what the tool does (creator-tools/public/seo-tools.js, "Open Graph & social card preview"): browser
// previews (Facebook/LinkedIn card, X large or summary card, cut by characters), up to 10 generated tags, and the
// "Fetch from URL" button that calls /api/meta. Platform specs from Meta, LinkedIn, X and ogp.me (read 2026-12-23).
module.exports = {
  seoTitle: "Open Graph Preview: Check Social Link Cards | Passive Array",
  seoDescription: "Free Open Graph preview: see how a link card looks on Facebook, LinkedIn and X, generate og: and twitter: meta tags, and check each platform's image size.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Open Graph & Social Card Preview do?",
      p: [
        "The Open Graph & Social Card Preview is a free Passive Array tool that shows how a link will look when it is shared on Facebook, LinkedIn and X, and writes the Open Graph and Twitter card meta tags that produce that card. You type or fetch a page's title, description and image, and the previews and tags update as you type. The previews and tags are built in your browser, with no sign-up.",
        "Open Graph tags (og:title, og:description, og:image and others) are meta tags in a page's &lt;head&gt; that social networks and messaging apps read to build a link preview. Without them, a shared link may show the wrong title, a random image or no card at all.",
      ],
      table: {
        head: ["Part", "What it does"],
        rows: [
          ["Page URL and <b>Fetch from URL</b>", "Loads a live page's address, title and description into the form (see below for what it reads)"],
          ["og:title, og:site_name, og:description, og:image URL", "The text and image the card uses; the image field suggests 1200 × 630 px"],
          ["twitter:card type", "summary_large_image (a wide image above the title) or summary (a small square image beside the text)"],
          ["Facebook / LinkedIn Preview", "A card with a 1.91:1 image, the domain in capitals, the title and the description"],
          ["X (Twitter) Preview", "The large-image or summary card, depending on the twitter:card type"],
          ["Generated Open Graph &amp; Twitter Meta Tags", "Up to 10 meta tags, with a <b>Copy HTML tags</b> button"],
        ],
      },
    },
    {
      h: "How does the Open Graph preview build its cards and tags?",
      p: [
        "The Open Graph & Social Card Preview draws each card from the form fields and cuts long text by character count, as a feed would cut it on screen:",
      ],
      table: {
        head: ["Card", "Image", "Title shown", "Description shown"],
        rows: [
          ["Facebook / LinkedIn", "1.91:1, cropped to fill", "First 90 characters", "First 140 characters"],
          ["X, summary_large_image", "1.91:1, cropped to fill", "First 70 characters", "Not shown (domain shown instead)"],
          ["X, summary", "Square thumbnail, 110 px wide", "First 70 characters", "First 110 characters"],
        ],
      },
      after: [
        "The generated code always contains og:type (set to website), og:url, og:title, og:description, og:site_name, twitter:card, twitter:title and twitter:description. og:image and twitter:image are added when the image field is filled, for 10 tags in all. If og:site_name is empty, the page's domain is used.",
        "The image in the previews loads straight from the URL you enter. If it does not load, because the address is wrong or the server blocks it, the image area is left blank.",
      ],
    },
    {
      h: "How do you preview and fix a link's social card?",
      p: ["To check and fix a page's link preview with the Open Graph & Social Card Preview:"],
      ordered: true,
      list: [
        "Paste the page URL and press <b>Fetch from URL</b> to load its live address, title and description, or type the values yourself.",
        "Enter or check the og:image URL. It must be a full https:// address to an image that is publicly reachable.",
        "Choose the twitter:card type: summary_large_image for a wide banner, summary for a small square image.",
        "Read both previews. Shorten a title that is cut off, and make sure the description makes sense in its first 110 to 140 characters.",
        "Press <b>Copy HTML tags</b> and paste the tags into the page's &lt;head&gt;, replacing any old og: and twitter: tags.",
        "Publish, then ask each platform to read the page again: Facebook's Sharing Debugger and LinkedIn's Post Inspector both fetch the page fresh.",
      ],
    },
    {
      h: "What does Fetch from URL load?",
      p: [
        "Fetch from URL reads the live page through Passive Array's server, the same fetch the <a href=\"/meta-tag-checker/\">Meta Tag Checker</a> uses, and fills the form. It follows redirects and puts the final address in the URL field. Only public http and https pages are fetched, the fetch waits up to 8 seconds, and the two tools share a limit of 60 fetches an hour from one IP address.",
        "As of December 2026, Fetch from URL fills the title and description fields from the page's title tag and meta description, not from its og:title and og:description, and it does not load og:image or og:site_name. Check those two fields by hand after a fetch. To see a page's actual og:title, og:description and og:image, run it through the Meta Tag Checker, whose Social group lists them.",
      ],
    },
    {
      h: "What image size should an Open Graph image be?",
      p: ["A 1200 × 630 pixel image (a 1.91:1 ratio) works on Facebook, LinkedIn and WhatsApp, and X's large card, which uses a 2:1 ratio, accepts it too. Each platform's own limits, as published on 23 December 2026:"],
      table: {
        head: ["Platform", "Recommended or minimum size", "Ratio", "Largest file"],
        rows: [
          ["Facebook (Meta)", "At least 1200 × 630 px for high-resolution screens; 600 × 315 px minimum for a large card; 200 × 200 px absolute minimum", "As close to 1.91:1 as possible", "8 MB"],
          ["LinkedIn", "At least 1200 × 627 px; under 401 px wide shows as a small thumbnail", "1.91:1", "5 MB"],
          ["X, summary_large_image", "300 × 157 px minimum, 4096 × 4096 px maximum", "2:1", "5 MB (JPG, PNG, WEBP or GIF)"],
          ["WhatsApp", "300 px wide or more", "4:1 or less (width to height)", "600 KB"],
        ],
      },
      after: [
        "WhatsApp's 600 KB cap is the tightest, so a 1200 × 630 image saved as a compressed JPG or WEBP meets every platform at once. Meta's documentation also recommends adding og:image:width and og:image:height so its crawler can render the image on the first share; the tool does not generate those two tags, so add them by hand.",
        "X's figures come from its Cards documentation for the summary card with large image; that page now redirects to X's developer home, so the archived copies are the latest published version.",
      ],
    },
    {
      h: "Which Open Graph tags are required?",
      p: [
        "The Open Graph protocol (ogp.me) names four required properties: og:title, og:type, og:image and og:url. og:description, og:site_name and og:image:alt are optional, but most platforms show the description.",
      ],
      list: [
        "<b>LinkedIn</b> says og:title, og:image and og:description must exist in the correct format for a full preview.",
        "<b>WhatsApp</b> asks for og:title, og:description and og:url inside the &lt;head&gt;, not empty, with og:image as an absolute URL. The &lt;head&gt; must sit within the first 300 KB of the page's HTML, and Meta suggests about 80 characters for the description.",
        "<b>X</b> reads twitter:card to choose the card type. When twitter:title, twitter:description or twitter:image are missing, X falls back to og:title, og:description and og:image, so the twitter: copies matter only when you want different text on X.",
      ],
      after: ["The Open Graph & Social Card Preview writes all four required properties when the image field is filled, plus the description, site name and the four twitter: tags."],
    },
    {
      h: "Example: the Open Graph tags on this page",
      p: ["The tags on passivearray.com/open-graph-preview/ itself, read with the Meta Tag Checker's server fetch on 23 December 2026, show a typical setup:"],
      table: {
        head: ["Tag", "Value found", "What a platform does with it"],
        rows: [
          ["og:title", "Present, the same text as the title tag", "The card title on Facebook, LinkedIn, WhatsApp and X"],
          ["og:description", "Present, the same text as the meta description", "The text under the title; WhatsApp shows one or two lines of it"],
          ["og:image", "og-image-1200x630.png, 1200 × 630 px, 241 KB", "Meets the Facebook, LinkedIn and WhatsApp limits"],
          ["og:type / og:url", "website / the page's own URL", "Completes the four required properties"],
          ["twitter:card", "summary_large_image", "X shows the wide card"],
          ["twitter:title, twitter:image", "Not set", "X falls back to og:title and og:image"],
        ],
      },
      after: ["The page passes every platform's rules without twitter:title or twitter:image, because X reads the Open Graph tags instead."],
    },
    {
      h: "Why does Facebook or LinkedIn still show the old preview?",
      p: [
        "Facebook and LinkedIn cache a link's preview the first time someone shares it, so new tags do not show until the platform reads the page again. Meta's documentation says its crawler \"has to see an image at least once before it can be rendered\", and recommends running the URL through the Sharing Debugger to fetch the page's tags in advance.",
      ],
      list: [
        "<b>Facebook:</b> paste the URL into Meta's Sharing Debugger and choose to scrape again.",
        "<b>LinkedIn:</b> paste the URL into LinkedIn's Post Inspector, which fetches the page again.",
        "<b>Still wrong?</b> Check that the image URL opens in a private browser window. LinkedIn notes that a site blocking its crawler, or an image in a protected folder, stops the image from showing.",
      ],
      after: ["Posts that were already published usually keep the card they were shared with; the refresh applies to new shares."],
    },
    {
      h: "What can't the Open Graph preview do?",
      list: [
        "<b>The cards are close copies, not screenshots.</b> Each platform changes its layout and cuts text by screen width, so treat the character cuts as a guide.",
        "<b>No WhatsApp preview.</b> WhatsApp uses the same Open Graph tags, but the tool draws only the Facebook/LinkedIn and X cards.",
        "<b>The image is not measured.</b> The tool does not check the image's pixel size or file size; compare them with the table above.",
        "<b>Placeholders go into the code.</b> An empty title becomes \"Your Page Title\" and an empty description becomes placeholder text in the generated tags, so fill every field before copying.",
        "<b>og:type is always website.</b> Change it to article by hand for blog posts if you want, and add og:image:width, og:image:height and og:image:alt yourself.",
        "<b>Fetch reads the title tag.</b> As described above, Fetch from URL does not load the page's og: values or image.",
      ],
    },
  ],
  faq: [
    ["What size should an og:image be?", "Use 1200 × 630 pixels (1.91:1). Meta recommends at least 1200 × 630 for Facebook, LinkedIn asks for at least 1200 × 627, and X's large card uses a 2:1 ratio. Keep the file under 600 KB, WhatsApp's limit, so one image works everywhere."],
    ["Why does Facebook or LinkedIn still show my old preview image?", "Both platforms cache a link's preview. After you change the tags, run the URL through Meta's Sharing Debugger or LinkedIn's Post Inspector so they fetch the page again. Posts already published usually keep their old card."],
    ["Does WhatsApp use Open Graph tags?", "Yes. WhatsApp reads og:title, og:description, og:url and og:image. Meta's WhatsApp documentation asks for an image under 600 KB, at least 300 px wide, with a width-to-height ratio of 4:1 or less."],
    ["Do I need Twitter card tags if I already have Open Graph tags?", "You need twitter:card to choose the card type. X falls back to og:title, og:description and og:image when the matching twitter: tags are missing, so the other twitter: tags are needed only for different text or images on X."],
    ["Why did Fetch from URL not load my og:image?", "As of December 2026, Fetch from URL fills only the URL, title and description, taking the title and description from the page's title tag and meta description. Paste the image URL by hand, or check the page's og: tags with the Meta Tag Checker."],
    ["Do Open Graph tags help Google rankings?", "Open Graph tags are built to control how links look on social networks and messaging apps, not to rank pages. Google's title link documentation does list og:title among the sources Google may use for the title shown in search results, alongside the title element, the main visible title and headings."],
  ],
};
