// Guide and FAQ for /creator-tools/tiktok-emv-calculator/. Merged into tools.js by build-tools.js.
// Rates match COMPUTE["tiktok-emv-calculator"] in public/shared.js: views $6 per 1,000 (range $3 to $12,
// or the user's own rate), likes $0.05, comments $0.50, shares $1.50, saves $0.40. Editorial assumptions.
// Section order matches the rewritten YouTube and Instagram EMV guides.
module.exports = {
  seoTitle: "TikTok EMV Calculator: Earned Media Value of a TikTok | Passive Array",
  seoDescription: "Calculate the earned media value of a TikTok video or campaign from views, likes, comments, shares and saves. Every rate shown, use your own view rate. Free.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What is earned media value (EMV) on TikTok?",
      p: [
        "Earned media value (EMV) on TikTok is an estimate of what the views, likes, comments, shares and saves a video earned would have cost to buy as TikTok ads. EMV asks one question: if you had paid for the same attention, roughly what would it have cost?",
        "EMV is a way to compare TikTok videos, creators and campaigns on one scale. EMV is not revenue, not Creator Rewards earnings and not what a creator should be paid. For a creator's fee, use the <a href=\"../tiktok-pricing-calculator/\">TikTok pricing calculator</a>; for what TikTok pays a creator, use the <a href=\"../tiktok-money-calculator/\">TikTok money calculator</a>.",
      ],
    },
    {
      h: "How does the calculator value TikTok views, likes, comments, shares and saves?",
      p: ["The Passive Array TikTok Earned Media Value Calculator values views at $6 per 1,000, adds a fixed amount for each like, comment, share and save, and shows every line in the result:"],
      table: {
        head: ["Action", "Value used"],
        rows: [
          ["Views", "$6 per 1,000, or your own rate (range shown: $3 to $12)"],
          ["Likes", "$0.05 each"],
          ["Comments", "$0.50 each"],
          ["Shares", "$1.50 each"],
          ["Saves (optional)", "$0.40 each"],
        ],
      },
      after: [
        "<b>EMV = views / 1,000 x view rate + likes x $0.05 + comments x $0.50 + shares x $1.50 + saves x $0.40</b>",
        "Actions that take more effort are worth more. A like on TikTok is a double tap, so a like carries $0.05, half the $0.10 the Passive Array <a href=\"../instagram-emv-calculator/\">Instagram EMV calculator</a> uses. A share sends the video to new people, so a share carries the highest value. These rates are Passive Array's editorial assumptions, and TikTok does not publish them. If you know what your own TikTok ads cost per 1,000 views, enter that rate and the calculator uses it instead of $6, without the range.",
      ],
    },
    {
      h: "Why does the calculator value 1,000 TikTok views at $6?",
      p: ["The calculator values 1,000 TikTok views at $6 because $6 sits inside the spread of TikTok ad prices published in 2026, and the result also shows the EMV at $3 and at $12 per 1,000 views to cover that spread. Published TikTok CPM (cost per 1,000 impressions) figures differ a lot by dataset:"],
      table: {
        head: ["Source (2026)", "TikTok CPM", "Basis"],
        rows: [
          ["<a href=\"https://metricool.com/tiktok-ads-cost/\" target=\"_blank\" rel=\"noopener\">Metricool 2026 Social Ads Study</a> (November 17, 2026)", "$0.38", "Top-of-funnel awareness campaigns; about 630,000 campaigns from more than 44,000 advertisers on TikTok and Meta"],
          ["<a href=\"https://megadigital.ai/en/blog/how-much-do-tiktok-ads-cost/\" target=\"_blank\" rel=\"noopener\">Mega Digital</a>, citing Triple Whale (December 21, 2026)", "$4.08 median", "Triple Whale advertiser data"],
          ["<a href=\"https://stackmatix.com/blog/tiktok-ads-cost-benchmarks\" target=\"_blank\" rel=\"noopener\">Stackmatix</a> (updated September 11, 2026)", "$6 to $12, $9 median", "In-Feed Ads for most advertisers; no dataset named"],
        ],
      },
      after: ["Real ad prices move with audience, country, industry, season and ad format, which is why the figures differ by more than ten times. Pick one view rate that fits your market, such as your own TikTok Ads Manager CPM, and use it for every campaign you compare."],
    },
    {
      h: "What is the EMV of a typical TikTok creator campaign?",
      p: ["A TikTok creator campaign with 300,000 views, 21,000 likes, 640 comments, 900 shares and 1,500 saves has an earned media value of $5,120 in the calculator, with views valued at the default $6 per 1,000:"],
      table: {
        head: ["Line", "Sum", "Value"],
        rows: [
          ["Views", "300,000 / 1,000 x $6", "$1,800"],
          ["Likes", "21,000 x $0.05", "$1,050"],
          ["Comments", "640 x $0.50", "$320"],
          ["Shares", "900 x $1.50", "$1,350"],
          ["Saves", "1,500 x $0.40", "$600"],
          ["<b>Earned media value</b>", "", "<b>$5,120</b>"],
        ],
      },
      after: [
        "Views make up $1,800 of the $5,120, about 35%, and engagement the other $3,320. With views valued at $3 per 1,000 the EMV falls to $4,220; at $12 it rises to $6,920. Shares and likes together add $2,400, so a campaign that got shared is worth far more than one with the same views and no shares.",
        "If the brand paid $3,000 for the campaign, an EMV of $5,120 says the attention was worth more than the fee. That is a comparison, not a profit figure: clicks, discount codes used and sales still show whether the deal paid off.",
      ],
    },
    {
      h: "Where do you find the numbers for TikTok EMV?",
      p: ["Views, likes, comments, shares and saves are public on TikTok, so a brand can read them without asking the creator:"],
      list: [
        "<b>Views:</b> shown on each video in the creator's profile grid. The <a href=\"../tiktok-average-views-calculator/\">TikTok average views calculator</a> turns a list of them into a median.",
        "<b>Likes, comments, saves and shares:</b> shown beside each video, under the heart, the speech bubble, the bookmark and the share arrow. Saves are optional in the calculator.",
        "<b>Your own videos:</b> the video's analytics in TikTok give the same counts, with exact numbers instead of rounded ones such as 21.0K.",
        "<b>A whole campaign:</b> add up the totals from every video, then enter the sums.",
        "<b>The same window every time:</b> take the numbers at the same point after posting, for example 30 days, so that campaigns are compared fairly.",
      ],
    },
    {
      h: "How should you use TikTok EMV, and what are its limits?",
      p: ["Use TikTok EMV to compare campaigns valued with identical rates, and report it next to real results, never instead of them:"],
      list: [
        "<b>Keep the rates fixed</b> across every campaign you compare. Changing the view rate between campaigns makes the comparison meaningless.",
        "<b>A public view is not a paid view.</b> TikTok Ads Manager counts an ad's video view each time it \"started to play\", and reports 2-second and 6-second views separately (<a href=\"https://ads.tiktok.com/help/article/video-play?lang=en\" target=\"_blank\" rel=\"noopener\">TikTok Ads help</a>, updated November 2025), while ad prices are quoted per 1,000 impressions. EMV is a rough equivalent, not a quote for the same attention.",
        "<b>Leave paid views out.</b> If the brand boosted the creator's video as a Spark Ad or with Promote, the paid views are paid media, not earned media. Subtract them before you calculate EMV.",
        "<b>Bought views and likes inflate EMV.</b> Fake engagement counts at the same rates. The <a href=\"../tiktok-fake-follower-checker/\">TikTok fake follower estimator</a> checks whether an account's views and engagement match its follower count.",
        "<b>EMV from different tools does not compare.</b> There is no industry-standard EMV formula, so each tool uses its own rates. Compare only figures built with the same rates, such as two runs of this calculator.",
      ],
      after: ["Comparing platforms? The <a href=\"../youtube-emv-calculator/\">YouTube</a> and <a href=\"../instagram-emv-calculator/\">Instagram</a> EMV calculators use the same approach with their own rates."],
    },
  ],
  faq: [
    ["What is EMV on TikTok?", "EMV on TikTok is earned media value: an estimate of what a TikTok's views and engagement would have cost as paid ads. EMV is used to compare campaigns, not to measure revenue."],
    ["How is TikTok EMV calculated?", "TikTok EMV in this calculator is views / 1,000 x the view rate (default $6, or your own rate), plus $0.05 per like, $0.50 per comment, $1.50 per share and $0.40 per save. Every line is shown in the result."],
    ["What is a good EMV for a TikTok?", "No EMV figure is good in itself. Compare a TikTok campaign's EMV with what was paid for it and with your own past campaigns valued at the same rates. An EMV above the fee means the attention was worth more than it would have cost to buy as ads."],
    ["Where do I find saves and shares?", "Saves and shares show beside every TikTok video, under the bookmark and share icons, and in the video's analytics if it is your own. Saves are optional in the calculator."],
    ["Is EMV what I should charge a brand?", "No. EMV values attention after the fact. Use the <a href=\"../tiktok-pricing-calculator/\">TikTok pricing calculator</a> to price a sponsored TikTok before it runs."],
    ["Why do different tools give different EMV for the same TikTok?", "Different tools give different EMV because there is no industry-standard formula: each tool picks its own view rate and value per action, and published TikTok CPMs for 2026 run from under $1 to $12. Compare EMV only between figures built with the same rates."],
    ["Is the TikTok EMV calculator free?", "Yes. The TikTok Earned Media Value Calculator is free, runs in your browser and needs no account."],
  ],
};
