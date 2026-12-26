// Long-form guide for /creator-tools/youtube-rpm-calculator/. Matches COMPUTE["youtube-rpm-calculator"]:
// RPM = revenue / views x 1000, earnings = RPM x views / 1000, views needed = target / RPM x 1000. YouTube Help 9314357.
// Rewritten 22 Dec 2026 (GEO Step 4): YouTube Help 9314357, 9314488, 72902 and 6175006 re-checked that day.
module.exports = {
  seoTitle: "YouTube RPM Calculator: RPM, Earnings and Views Needed | Passive Array",
  seoDescription: "Free YouTube RPM calculator. Work out your RPM from revenue and views, your earnings from any RPM, or how many views you need to reach an income target.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube RPM calculator do?",
      p: ["The Passive Array YouTube RPM calculator is a free tool, with no sign-up, that works out a YouTube channel's RPM (revenue per 1,000 views) from its revenue and views, or turns the same formula around. It has three modes:"],
      table: {
        head: ["Mode", "You enter", "You get"],
        rows: [
          ["RPM", "Revenue and views for the same period", "Your RPM, revenue per single view, and earnings at 1,000 to 10 million views"],
          ["Earnings", "An RPM and a number of views", "Estimated earnings for those views"],
          ["Views needed", "A target income and an RPM", "Views needed, views a day if the target is monthly, and the yearly total"],
        ],
      },
      after: ["The calculator runs in your browser, and nothing you type is stored. It does not connect to your YouTube account, so you copy the numbers from YouTube Studio yourself."],
    },
    {
      h: "How do you calculate YouTube RPM?",
      p: ["YouTube RPM is your revenue divided by your views, multiplied by 1,000: <b>RPM = revenue / views x 1,000</b>. Use the estimated revenue and the views from the same period, for example the last 28 days. To get both numbers from YouTube Studio:"],
      ordered: true,
      list: [
        "Sign in to YouTube Studio, choose Insights in the left menu and open the Revenue tab. YouTube Help says the Content performance report there \"also includes Revenue Per Mille (RPM)\".",
        "Note the estimated revenue and the views for one period. Leave out the last 2 days: YouTube Help says \"It takes 2 days for revenue to show\".",
        "In the calculator, choose RPM, enter both numbers and press Calculate.",
        "Switch to Earnings to project income at that RPM for any number of views, or to Views needed to see what a target income takes.",
      ],
      after: ["Menu names are as YouTube Help gives them in December 2026. If the labels in YouTube Studio have moved, look for the Revenue tab under Insights or Analytics."],
    },
    {
      h: "Worked example: $250 from 100,000 views",
      p: ["A channel that earned $250 from 100,000 views has a YouTube RPM of $2.50: 250 / 100,000 x 1,000 = $2.50. That is $0.0025, a quarter of a cent, per view. At that RPM the calculator projects:"],
      table: {
        head: ["Views", "Earnings at a $2.50 RPM"],
        rows: [
          ["1,000", "$2.50"],
          ["10,000", "$25.00"],
          ["100,000", "$250"],
          ["1,000,000", "$2,500"],
          ["10,000,000", "$25,000"],
        ],
      },
      after: ["The projection holds only while the RPM stays the same. A channel's RPM moves from month to month, so treat the larger rows as a rough guide."],
    },
    {
      h: "How many views do you need for a target income?",
      p: [
        "The views a target income needs are the target divided by your RPM, multiplied by 1,000. At a $2 RPM, $1,000 a month takes 500,000 views a month, which is 16,667 views a day, and $12,000 a year. At a $5 RPM the same $1,000 takes 200,000 views a month.",
        "Choose Views needed in the calculator and enter your own RPM from YouTube Studio. A target built on someone else's RPM can be off by several times, because RPM differs so much between channels.",
      ],
    },
    {
      h: "What does YouTube RPM include?",
      p: ["YouTube Help defines RPM as \"how much money you've earned per 1,000 video views\" and calls it a \"creator-focused metric\". YouTube RPM is counted after YouTube's revenue share, and it divides by all views, including views that showed no ad. For Shorts, YouTube Help says RPM counts all engaged views."],
      table: {
        head: ["YouTube RPM includes", "YouTube RPM does not include"],
        rows: [
          ["Ad revenue, after YouTube's share", "Merchandise and merch shelf sales"],
          ["YouTube Premium revenue", "Brand deals and sponsorships (except YouTube Creator Partnerships)"],
          ["Channel memberships", "Income earned indirectly through YouTube, such as services, speaking or consulting fees"],
          ["Super Chat and Super Stickers", ""],
          ["All views, including those with no ad", ""],
        ],
      },
      after: ["Because sponsorships and merchandise are left out, a channel's total income can be well above its RPM times its views. To price a sponsored video, use the <a href=\"../youtube-sponsorship-price-calculator/\">YouTube sponsorship price calculator</a>."],
    },
    {
      h: "Why is YouTube RPM lower than CPM?",
      p: [
        "YouTube RPM is lower than CPM because, as YouTube Help puts it, RPM \"is calculated after YouTube's revenue share\" and \"includes all views, including ones that weren't monetized.\" CPM is what advertisers paid per 1,000 ad impressions, before the share.",
        "YouTube's partner earnings overview gives the shares: partners receive 55% of net revenue from ads on their public videos on the Watch Page, and 45% of the revenue allocated to them from the Shorts Creator Pool. YouTube Help also notes that \"your RPM may go down when there's an increase in unmonetized views, even if your revenue was the same.\"",
        "The <a href=\"../youtube-cpm-calculator/\">YouTube CPM calculator</a> covers the advertiser side, and <a href=\"../../blog/why-is-my-youtube-rpm-low/\">why your YouTube RPM is low</a> goes through the usual causes.",
      ],
    },
    {
      h: "How can you raise your YouTube RPM?",
      p: ["YouTube Help lists three ways to raise RPM:"],
      list: [
        "Turn on monetization on all eligible videos.",
        "Turn on mid-roll ads. YouTube Help says mid-roll ads can run on monetized videos that are 8 minutes or longer.",
        "Turn on other revenue features, such as channel memberships and Super Chat, each with its own requirements.",
      ],
      after: ["Beyond those three settings, YouTube RPM depends on choices that change slowly: your niche, your audience's countries and your video length. YouTube Help says CPMs \"vary by geography\" and that advertisers \"bid higher or lower depending on the time of year\", and a change in CPM feeds through to RPM. To estimate any channel's income from its public views, use the <a href=\"../youtube-money-calculator/\">YouTube money calculator</a>."],
    },
    {
      h: "What does the YouTube RPM calculator not account for?",
      p: ["The YouTube RPM calculator does exact arithmetic on the numbers you enter, so these limits come from the inputs, not the formula:"],
      list: [
        "<b>Estimated revenue changes.</b> The revenue in YouTube Studio is an estimate and can be adjusted later, so an RPM from recent days can shift.",
        "<b>RPM is not fixed.</b> Earnings and Views needed assume your RPM stays the same. Season, audience country and the mix of videos all move it.",
        "<b>Shorts and long-form are mixed.</b> A channel-wide RPM blends long-form views with Shorts views, which usually earn less per view. Check the two separately in YouTube Studio before projecting either.",
        "<b>Income outside RPM.</b> Sponsorships, merchandise and off-YouTube income are not in RPM, so the calculator does not include them.",
        "<b>Monetization first.</b> RPM only applies to a channel in the YouTube Partner Program. The <a href=\"../youtube-monetization-checker/\">YouTube monetization checker</a> shows how far a channel is from the thresholds.",
      ],
    },
  ],
  faq: [
    ["What does RPM stand for on YouTube?", "RPM stands for revenue per mille, which means revenue per 1,000 views. On YouTube it is what the creator earned per 1,000 views after YouTube's revenue share, from ads, memberships, Premium, Super Chat and Super Stickers."],
    ["How do I calculate RPM on YouTube?", "Divide your revenue by your views and multiply by 1,000. Use the revenue and the views from the same period in YouTube Studio, for example the last 28 days. $250 from 100,000 views is a $2.50 RPM."],
    ["What is a good RPM on YouTube?", "There is no fixed figure. YouTube RPM varies a lot by niche, audience country, video length and time of year, and YouTube does not publish averages. The useful comparison is your own RPM over time, from YouTube Studio."],
    ["How many views do I need to make $1,000 a month?", "Divide $1,000 by your RPM and multiply by 1,000. At a $2 RPM that is 500,000 views a month; at $5 it is 200,000. Choose Views needed in the calculator to try your own RPM."],
    ["Does RPM include Shorts?", "Yes. YouTube Help says that for Shorts, RPM counts all engaged views. Shorts revenue is shared differently from long-form ads: YouTube's partner earnings overview says partners receive 45% of the revenue allocated to them from the Creator Pool, against 55% of net ad revenue on their Watch Page videos."],
    ["Is RPM the same as how much YouTube pays per view?", "Nearly. YouTube RPM divided by 1,000 is your average revenue per view across all views. It includes memberships, Premium, Super Chat and Super Stickers as well as ads. <a href=\"../../blog/how-much-does-youtube-pay-per-view/\">How much YouTube pays per view</a> goes into the per-view numbers."],
  ],
};
