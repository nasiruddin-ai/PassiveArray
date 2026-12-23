// Guide and FAQ for /creator-tools/youtube-emv-calculator/. Merged into tools.js by build-tools.js.
// Rates match COMPUTE["youtube-emv-calculator"] in public/shared.js: views $10 per 1,000 (range $5 to $20,
// or the user's own rate), likes $0.10, comments $0.50, shares $1.50. Editorial assumptions, labelled as such.
module.exports = {
  seoTitle: "YouTube EMV Calculator: Earned Media Value of a Video | Passive Array",
  seoDescription: "Calculate the earned media value of a YouTube video or campaign from views, likes, comments and shares. Every rate shown, use your own view rate. Free, no sign-up.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What is earned media value (EMV) on YouTube?",
      p: [
        "Earned media value (EMV) on YouTube is an estimate of what the views, likes, comments and shares a video earned would have cost to buy as YouTube ads. EMV asks one question: if you had paid for the same attention, roughly what would it have cost?",
        "EMV is a way to compare videos, creators and campaigns on one scale. EMV is not revenue, not AdSense earnings and not what a creator should be paid. For a creator's fee, use the <a href=\"../youtube-sponsorship-price-calculator/\">YouTube sponsorship price calculator</a>; for ad earnings, use the <a href=\"../youtube-money-calculator/\">YouTube money calculator</a>.",
      ],
    },
    {
      h: "How does the calculator value YouTube views, likes, comments and shares?",
      p: ["The Passive Array YouTube Earned Media Value Calculator values views at $10 per 1,000, adds a fixed amount for each like, comment and share, and shows every line in the result:"],
      table: {
        head: ["Action", "Value used"],
        rows: [
          ["Views", "$10 per 1,000, or your own rate (range shown: $5 to $20)"],
          ["Likes", "$0.10 each"],
          ["Comments", "$0.50 each"],
          ["Shares (optional)", "$1.50 each"],
        ],
      },
      after: [
        "<b>EMV = views / 1,000 x view rate + likes x $0.10 + comments x $0.50 + shares x $1.50</b>",
        "Actions that take more effort are worth more: a share puts the video in front of new people, so a share carries the highest value. These rates are Passive Array's editorial assumptions, set to sit alongside our <a href=\"../instagram-emv-calculator/\">Instagram</a> and <a href=\"../tiktok-emv-calculator/\">TikTok</a> EMV calculators. YouTube does not publish them. If you know what your own YouTube ads cost per 1,000 views, enter that rate and the calculator uses it instead of $10, without the range.",
      ],
    },
    {
      h: "Why does the calculator value 1,000 YouTube views at $10?",
      p: [
        "The calculator values 1,000 YouTube views at $10 because $10 sits at the upper end of what YouTube ads typically cost per 1,000 impressions. Store Growers' YouTube ads benchmarks (Dennis Moons, updated 19 February 2026) put the average YouTube ads CPM at $5 to $10 for most advertisers, and cite an Adzoola analysis of $14.3 billion in spend that puts standard video ads at $9.29.",
        "Real ad prices move with audience, country, season and ad format, so the result also shows the EMV with views valued at $5 and at $20 per 1,000. YouTube Shorts ads are cheaper: the same Store Growers page gives an average Shorts ads CPM of $4 (Strike Social, 2024). For a campaign made of Shorts, enter a lower view rate of your own and use it every time.",
      ],
    },
    {
      h: "What is the EMV of a typical sponsored YouTube video?",
      p: ["A sponsored YouTube video with 120,000 views, 4,800 likes, 350 comments and 200 shares has an earned media value of $2,155 in the calculator, with views valued at the default $10 per 1,000:"],
      table: {
        head: ["Line", "Sum", "Value"],
        rows: [
          ["Views", "120,000 / 1,000 x $10", "$1,200"],
          ["Likes", "4,800 x $0.10", "$480"],
          ["Comments", "350 x $0.50", "$175"],
          ["Shares", "200 x $1.50", "$300"],
          ["<b>Earned media value</b>", "", "<b>$2,155</b>"],
        ],
      },
      after: [
        "Views make up $1,200 of the $2,155, about 56%, so the view rate moves the total most. With views valued at $5 per 1,000 the EMV falls to $1,555; at $20 it rises to $3,355. If your own YouTube ads cost $9 per 1,000 views and you enter that rate, the EMV is $2,035.",
        "If the brand paid $1,500 for the video, an EMV of $2,155 says the attention was worth more than the fee. That is a comparison, not a profit figure: clicks, sign-ups and sales still show whether the deal paid off.",
      ],
    },
    {
      h: "Where do you find the numbers for YouTube EMV?",
      p: ["Views, likes and comments are public on every YouTube video, but shares are visible only to the channel owner in YouTube Studio:"],
      list: [
        "<b>Views, likes and comments:</b> read them under the video, or paste the link into the <a href=\"../youtube-video-stats-checker/\">YouTube video stats checker</a> to get the exact counts.",
        "<b>Shares:</b> in YouTube Studio, open the video's analytics and look for Shares, or add Shares as a metric in Advanced mode. A brand needs the creator to send a screenshot. Shares are optional in the calculator; leave the field blank if you do not have them.",
        "<b>A whole campaign:</b> add up the totals from every video, then enter the sums.",
        "<b>The same window every time:</b> take the numbers at the same point after publishing, for example 30 days, so that campaigns are compared fairly.",
      ],
    },
    {
      h: "How should you use YouTube EMV, and what are its limits?",
      p: ["Use YouTube EMV to compare campaigns valued with identical rates, and report it next to real results, never instead of them:"],
      list: [
        "<b>Keep the rates fixed</b> across every campaign you compare. Changing the view rate between campaigns makes the comparison meaningless.",
        "<b>A public view is not a paid view.</b> Google Ads counts a view for skippable in-stream ads when someone watches 30 seconds of the ad (or all of it, if shorter) or interacts with it. YouTube's public view count follows its own rules, so EMV is a rough equivalent, not a quote for the same attention.",
        "<b>Bought views and likes inflate EMV.</b> Fake engagement counts at the same rates. The <a href=\"../youtube-channel-quality-checker/\">YouTube channel quality checker</a> scores a channel's engagement, reach and consistency from 0 to 100, which helps you spot numbers worth a closer look before you report its EMV.",
        "<b>EMV from different tools does not compare.</b> There is no industry-standard EMV formula, so each tool uses its own rates. Compare only figures built with the same rates, such as two runs of this calculator.",
        "<b>Report EMV next to real results</b> such as clicks, sign-ups or sales, and never add EMV to revenue.",
      ],
    },
  ],
  faq: [
    ["What is EMV on YouTube?", "EMV on YouTube is earned media value: an estimate of what the views and reactions a video earned would have cost as paid advertising. EMV is used to compare campaigns, not to measure revenue."],
    ["How is YouTube EMV calculated?", "YouTube EMV in this calculator is views / 1,000 x the view rate (default $10, or your own rate), plus $0.10 per like, $0.50 per comment and $1.50 per share. Every line is shown in the result."],
    ["What is a good EMV for a YouTube video?", "No EMV figure is good in itself. Compare a video's EMV with what was paid for it and with your own past campaigns valued at the same rates. An EMV above the fee means the attention was worth more than it would have cost to buy as ads."],
    ["Where do I find shares for a YouTube video?", "Shares for a YouTube video are only in YouTube Studio, visible to the channel owner: open the video's analytics and look for Shares, or add it as a metric in Advanced mode. Shares are optional in the calculator; leave the field blank if you do not have them."],
    ["Do YouTube Shorts views count the same as long-form views?", "The calculator values every view at the same rate. YouTube Shorts ads usually cost less per 1,000 views than long-form video ads, so for a Shorts campaign you can enter a lower view rate of your own, and keep using it."],
    ["Is EMV the same as what a creator earns?", "No. EMV is not what a creator earns. A creator's ad earnings depend on RPM, and sponsorship fees are negotiated. Use the <a href=\"../youtube-money-calculator/\">YouTube money calculator</a> or the <a href=\"../youtube-sponsorship-price-calculator/\">sponsorship price calculator</a> for those."],
    ["Why do different tools give different EMV for the same video?", "Different tools give different EMV because there is no industry-standard formula: each tool picks its own view rate and value per action. Compare EMV only between figures built with the same rates."],
    ["Is the YouTube EMV calculator free?", "Yes. The YouTube Earned Media Value Calculator is free, runs in your browser and needs no account. Nothing you enter is stored."],
  ],
};
