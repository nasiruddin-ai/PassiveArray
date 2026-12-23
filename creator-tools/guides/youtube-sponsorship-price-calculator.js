// Long-form guide for /creator-tools/youtube-sponsorship-price-calculator/. Merged into tools.js by build-tools.js.
// Multipliers, CPM defaults, engagement thresholds and grades match COMPUTE["youtube-sponsorship-price-calculator"],
// ytER() and ytGradeView() in public/shared.js, and summarizeRecent() in lib/youtube.js (last 10 uploads).
module.exports = {
  seoTitle: "YouTube Sponsorship Calculator: What to Charge | Passive Array",
  seoDescription: "What to charge for a YouTube sponsorship. Free, no sign-up: paste a channel to price an integration, a dedicated video and a Shorts mention from real views.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube sponsorship price calculator show?",
      p: ["The Passive Array YouTube sponsorship price calculator is a free, no sign-up tool that reads a channel's recent views from the YouTube Data API and returns a price range for the three most common sponsorship formats, plus the numbers a brand will look at:"],
      list: [
        "<b>60-second integration</b>: a sponsor segment inside a normal video. This is the base price.",
        "<b>Dedicated video</b>: a whole video about the product, priced at 1.75 times an integration.",
        "<b>Shorts mention</b>: a sponsor mention in a Short, priced at 0.25 times an integration.",
        "<b>Engagement rate by views</b>, with a grade: Low (under 1%), Below average (1% to 2%), Average (2% to 4%), Good (4% to 6%) or Excellent (6% and up).",
        "<b>Average views on the last 10 uploads</b> and the subscriber count.",
      ],
      after: ["The defaults assume brands pay $20 to $50 per 1,000 views. You can change both numbers to match your niche. If the low number is higher than the high number, the calculator swaps them."],
    },
    {
      h: "How much should I charge for a sponsored YouTube video?",
      p: [
        "A sponsored YouTube video is priced on the views the sponsor read will get: the calculator multiplies average views by the CPM a brand pays per 1,000 views of a sponsored placement.",
        "<b>Integration price = average views / 1,000 x CPM</b>",
        "Sponsorship CPM is not the ad CPM in YouTube Studio, and it is far higher than ad RPM, because the creator is recommending the product personally. Descript's 2026 sponsorship guide (Alex Boswell, updated July 29, 2026) puts YouTube sponsorship rates at \"often $20 or more per thousand views\", which is the bottom of the calculator's default range.",
        "Example: a channel averages 40,000 views on its last 10 uploads, with engagement between 1.5% and 4%. At $20 to $50 CPM, an integration is 40 x $20 = $800 to 40 x $50 = $2,000. A dedicated video is $1,400 to $3,500. A Shorts mention is $200 to $500.",
      ],
      after: ["Quote the range, not one number. A range shows the brand you understand what moves the price, and gives both sides room to agree. Our full walkthrough, with a price table from 10,000 to 500,000 average views, is in <a href=\"../../blog/how-much-to-charge-for-a-sponsored-youtube-video/\">how much to charge for a sponsored YouTube video</a>."],
    },
    {
      h: "How much does a dedicated video cost compared with an integration or a Shorts mention?",
      p: ["In the YouTube sponsorship price calculator, a dedicated video costs 1.75 times a 60-second integration and a Shorts mention costs 0.25 times an integration:"],
      table: {
        head: ["Format", "Price vs integration", "Why"],
        rows: [
          ["60-second integration", "1x", "The standard unit most deals are quoted in"],
          ["Dedicated video", "1.75x", "The whole video is the ad, and it takes one of your upload slots"],
          ["Shorts mention", "0.25x", "Short attention and fewer ways to click through"],
        ],
      },
      after: [
        "The 1.75x multiplier for a dedicated video is a cautious starting point. Descript's 2026 guide says that for a dedicated video \"you can charge three to 10 times your usual CPM\", so a creator with a strong fit for the product can quote well above the calculator's figure.",
        "All three prices are based on the channel's average views across its last 10 uploads, which can mix long videos and Shorts. If your Shorts get very different views from your long videos, price each format from its own average views and say so in the pitch.",
      ],
    },
    {
      h: "Why do brands price YouTube sponsorships on views, not subscribers?",
      p: [
        "Brands price YouTube sponsorships on average views because average views measure how many people will see the sponsor message, while a subscriber count only shows how many people once clicked Subscribe. A channel with 500,000 subscribers and 30,000 views a video is a 30,000-view channel to a brand. A smaller channel with higher average views earns more per deal.",
        "The calculator shows the subscriber count for reference only. Subscribers do not enter the price.",
      ],
    },
    {
      h: "How does engagement change a YouTube sponsorship price?",
      p: ["The YouTube sponsorship price calculator raises the price by 20% when engagement rate by views is above 4% and lowers it by 20% when it is below 1.5%:"],
      table: {
        head: ["Engagement rate by views", "Adjustment"],
        rows: [
          ["Above 4%", "Price raised by 20% (1.2x)"],
          ["1.5% to 4%", "No change"],
          ["Below 1.5%", "Price lowered by 20% (0.8x)"],
        ],
      },
      after: [
        "Engagement rate here is likes plus comments divided by views, averaged over the last 10 uploads. When an adjustment applies, the result line names it, for example \"engagement adjustment 1.2x\". Check the full breakdown with the <a href=\"../youtube-engagement-rate-calculator/\">YouTube engagement rate calculator</a>, and see where a rate sits in our <a href=\"../../blog/youtube-engagement-rate-benchmarks/\">YouTube engagement rate benchmarks</a>.",
      ],
    },
    {
      h: "What CPM should you enter for a YouTube sponsorship?",
      p: [
        "Start with the calculator's defaults of $20 to $50 per 1,000 views, then move both numbers for niche and audience country, which the calculator cannot read from public data.",
        "Finance, software and business audiences usually justify the top of the CPM range or more. Entertainment and general vlogs usually sit near the bottom. A mostly US, UK, Canadian or Australian audience tends to command more than the same views from a global audience. Published rates disagree widely, so treat any single CPM figure, including these defaults, as a starting point to check against real quotes.",
      ],
    },
    {
      h: "What should you add on top of the sponsorship price?",
      p: ["Usage rights, exclusivity and multi-video bundles are separate line items on top of the views-based price; the calculator suggests adding 20% to 50% when a deal includes exclusivity or usage rights:"],
      list: [
        "<b>Usage rights.</b> If the brand wants to run your video as its own ad, charge extra for a set period. Impact.com's guide to usage rights (Jacquelyn White) says \"Most influencers charge an additional 20 to 50 percent of their base rate for usage rights.\"",
        "<b>Exclusivity.</b> Agreeing not to work with competitors for a few months costs you future deals. Charge 20 to 50 percent for that too.",
        "<b>Bundles.</b> Several integrations across several videos can cost less per video and more in total. Brands like bundles because they lower risk.",
        "<b>Tracked links and codes.</b> Fine to include, but keep a flat fee. Do not let a commission replace it.",
        "<b>Your first price.</b> Do not undercharge to land the first deal. The rate you set tends to stick when the brand asks to renew.",
      ],
      after: ["Put the numbers in a one-page media kit: average views, engagement rate and audience countries. Our guide to <a href=\"../../blog/how-to-make-a-creator-media-kit/\">making a creator media kit</a> shows what brands read. To see what the same channel earns from ads alone, try the <a href=\"../youtube-money-calculator/\">YouTube money calculator</a>."],
    },
    {
      h: "What does the YouTube sponsorship calculator not account for?",
      p: ["The YouTube sponsorship price calculator sees only public numbers from the last 10 uploads, so these factors are left for you to price in:"],
      list: [
        "<b>Niche and audience country.</b> Neither is read from the channel. Set the CPM inputs yourself.",
        "<b>Shorts mixed into the average.</b> The last 10 uploads include Shorts and long videos alike, so a channel that posts both can get an average that fits neither format.",
        "<b>One viral video.</b> A single outlier in the last 10 uploads lifts average views and every price. Open the channel and check before you quote.",
        "<b>Private data.</b> Watch time, retention and audience demographics are only in YouTube Studio. Brands often ask for screenshots, so have them ready.",
        "<b>Recent uploads.</b> Channel data is cached for up to 6 hours, so a video posted this morning may not be counted yet.",
      ],
    },
  ],
  faq: [
    ["How much do YouTubers charge for sponsored videos?", "Most YouTubers price sponsorships on average views. At the calculator's default of $20 to $50 per 1,000 views, a channel averaging 10,000 views would charge about $200 to $500 for a 60-second integration, and 100,000 views would mean about $2,000 to $5,000. Niche, audience country and engagement move it up or down."],
    ["How much should a small YouTuber charge for a sponsorship?", "A small YouTuber should use the same formula as any other channel. A channel averaging 5,000 views would quote about $100 to $250 for an integration at the default CPM. Small channels with engagement above 4% get a 20% uplift in the calculator."],
    ["Should I price a sponsorship on subscribers or views?", "Price a sponsorship on views. Brands pay for the people who will see the sponsor read, and average views on recent uploads measure that. Subscriber counts include people who no longer watch."],
    ["What CPM should I use for a YouTube sponsorship?", "Start with the defaults of $20 to $50 per 1,000 views. Raise them for finance, software, business or high-ticket hobby niches. Lower them for entertainment or a mostly global audience. Treat the result as a negotiation band, not a fixed rate."],
    ["How much should I charge for a dedicated YouTube video?", "The calculator prices a dedicated video at 1.75 times a 60-second integration, because the whole video is about the product. Descript's 2026 guide suggests three to 10 times your usual CPM, so 1.75x is a cautious floor. Add usage rights or exclusivity on top if the brand asks for them."],
    ["How much is a YouTube Shorts sponsorship worth?", "The calculator prices a Shorts mention at a quarter of an integration. If your Shorts get far more or fewer views than your long videos, adjust from your Shorts' own average views."],
    ["Do I have to disclose a YouTube sponsorship?", "Yes. YouTube Help says that creators who feature sponsorships or other commercial relationships \"have to let YouTube know by selecting the paid promotion button in your video details\", which adds a disclosure label at the start of the video. Advertising rules in many countries also require a clear spoken or written disclosure."],
    ["Is this sponsorship price calculator free?", "Yes. There is no sign-up and no limit beyond a fair daily quota shared by all visitors."],
  ],
};
