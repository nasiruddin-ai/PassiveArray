// Long-form guide for /seo-roi-calculator/.
// Every formula and behaviour here matches calculate(), num(), fmtMoney(), toQuery() and defaults in seo-roi-calculator/index.html.
// The page already has its own "How the calculation works", ROI benchmark table and FAQ; this guide avoids repeating them.
module.exports = {
  seoTitle: "SEO ROI Calculator: Estimate Traffic and Revenue | Passive Array",
  seoDescription: "Estimate what first-page Google rankings are worth. Free SEO ROI calculator: visitors, conversions, revenue, profit and ROI from your own numbers. No sign-up.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the SEO ROI Calculator estimate?",
      p: ["The SEO ROI Calculator is a free Passive Array tool, with no sign-up, that estimates the monthly searches, visitors, conversions, revenue, profit and return on investment (ROI) that first-page Google rankings could bring, from six numbers you enter. The calculator shows:"],
      list: [
        "<b>Total estimated searches</b> a month across the keywords you rank for.",
        "<b>Expected monthly visitors</b> from those searches.",
        "<b>Monthly conversions,</b> meaning sales or enquiries.",
        "<b>Estimated monthly revenue</b> and <b>annual revenue</b> (monthly × 12).",
        "<b>Monthly profit after SEO cost</b> and <b>SEO ROI</b> as a percentage, once you enter a monthly SEO cost.",
      ],
      after: ["Results update as you type. The calculation runs in your browser, so the numbers you enter are not sent anywhere. <b>Copy link</b> saves every input and the currency in the page address, so a scenario can be shared or reopened later, and <b>Reset to example</b> restores the worked example: 50 keywords, 300 searches each, 15% visit rate, 2.5% conversion rate, $120 per sale and no SEO cost."],
    },
    {
      h: "How do you calculate SEO ROI?",
      p: ["SEO ROI is (revenue from organic search − SEO cost) ÷ SEO cost × 100. The SEO ROI Calculator first estimates that revenue in four steps, the same chain <a href=\"https://www.seerinteractive.com/insights/how-to-calculate-roi\">Seer Interactive publishes</a> for SEO revenue forecasts (search volume × CTR × conversion rate × goal value). Here are the five steps with a second example, different from the one above:"],
      table: {
        head: ["Step", "Formula", "Example"],
        rows: [
          ["Searches", "keywords × average monthly search volume", "20 × 500 = 10,000"],
          ["Visitors", "searches × visit %", "10,000 × 10% = 1,000"],
          ["Conversions", "visitors × conversion rate", "1,000 × 2% = 20"],
          ["Revenue", "conversions × average sale value", "20 × $250 = $5,000"],
          ["ROI", "(revenue − SEO cost) ÷ SEO cost × 100", "($5,000 − $1,500) ÷ $1,500 × 100 = 233%"],
        ],
      },
      after: [
        "At that ROI, every $1 spent on SEO brings back $3.33 in revenue; the calculator prints that line under the result whenever revenue covers the SEO cost. The SEO ROI Calculator shows ROI rounded to a whole percent with a plus sign when positive (+233%), and money rounded to whole currency units.",
        "Conversions and visitors are displayed as whole numbers, but revenue uses the exact fraction, so small inputs are not rounded down to zero.",
      ],
    },
    {
      h: "What do the SEO ROI Calculator's results and messages mean?",
      p: ["The SEO ROI Calculator treats unusual inputs in fixed ways, so a dash or \"n/a\" in the results has a specific cause:"],
      table: {
        head: ["What you enter", "What the calculator shows"],
        rows: [
          ["Monthly SEO cost left blank", "Profit and SEO ROI show \"–\", with the note \"Enter a monthly SEO cost to see profit and ROI.\""],
          ["Monthly SEO cost of 0", "Profit equals revenue; SEO ROI shows \"n/a\", because ROI cannot be calculated when SEO cost is zero."],
          ["Revenue below SEO cost", "SEO ROI is shown in red as a negative percentage, with a prompt to try more keywords, better rankings or a higher conversion rate."],
          ["Any other field left blank", "The field counts as 0."],
          ["A negative value", "The field is outlined in red and counts as 0 (for the SEO cost, as blank)."],
        ],
      },
      after: ["The currency menu offers the Indian rupee, US dollar (the default), euro, British pound and UAE dirham. The menu changes the symbol and number format only, with no conversion: the rupee uses Indian digit grouping (₹6,75,000) and the euro uses German formatting (6.750 €)."],
    },
    {
      h: "Where do you find honest numbers for each input?",
      p: ["The most honest inputs come from your own Google Search Console and analytics data, with industry figures only as a fallback:"],
      list: [
        "<b>Keywords on the first page:</b> in Google Search Console, open the Performance report, sort the Queries table by Average position and count the queries at 10 or better. To measure new demand only, apply the Query filter's Non-branded option; <a href=\"https://support.google.com/webmasters/answer/17010961\">Google says</a> that filter is not available for sub-properties or sites with few impressions.",
        "<b>Average monthly search volume:</b> Google Keyword Planner or a paid SEO tool. Every source is an estimate, and Keyword Planner shows ranges such as 100–1K instead of exact figures to some accounts with low ad spend. Use a typical value across your keywords, not your single biggest term.",
        "<b>Visit %:</b> use the click-through rate (CTR) Search Console shows for those queries. If you have no data, note that <a href=\"https://seranking.com/blog/google-organic-ctr-benchmarks/\">SE Ranking's 2026 study</a> of 33,553 websites found a median CTR of 9.0% at position 1, 4.0% at position 2 and 3.0% at position 3 for non-branded queries (May to August 2026), so the example's 15% is optimistic for most sites.",
        "<b>Conversion rate:</b> your analytics, filtered to organic search visitors (in Google Analytics 4, the Organic Search channel).",
        "<b>Value of a sale or lead:</b> your average order value, or for leads, the average deal size times the share of leads that become customers.",
      ],
    },
    {
      h: "Revenue ROI or profit ROI: which one are you measuring?",
      p: [
        "The SEO ROI Calculator measures ROI on revenue, which flatters the result, because a sale is not all profit. A shop with a 30 percent margin that shows 200 percent ROI on revenue is losing money once the cost of the goods is paid: revenue of three times the SEO cost leaves a gross profit of only 0.9 times that cost.",
        "To see ROI on profit instead, enter the <b>profit</b> from a typical sale in the average value box rather than the price. The rest of the calculation stays the same, and the ROI shown is then the one that pays the bills.",
      ],
    },
    {
      h: "What is the break-even point for SEO?",
      p: [
        "The SEO break-even point is the number of conversions a month that covers the monthly SEO cost: divide the SEO cost by the value of one conversion. At $1,500 a month and $250 a sale, break-even is 6 sales a month.",
        "The same numbers give the traffic you need. Divide the break-even conversions by your conversion rate to get visitors (6 ÷ 2% = 300 visitors), then divide by the visit % to get searches (300 ÷ 10% = 3,000 searches a month). Anything above break-even is return; the SEO ROI Calculator shows +0% ROI at exactly that point.",
      ],
    },
    {
      h: "Why do real SEO results differ from the estimate?",
      p: ["Real SEO results differ from the SEO ROI Calculator's estimate because the calculator applies one average to every keyword and every month. The main gaps:"],
      list: [
        "<b>Rankings are not even.</b> The calculator applies one visit % to every keyword, but position 1 takes far more clicks than the rest of page one: SE Ranking's 2026 medians fall from 9.0% at position 1 to 3.0% at position 3.",
        "<b>Search volume is modelled.</b> Every keyword tool estimates search volume, and the estimates disagree.",
        "<b>Not every search ends in a click.</b> In <a href=\"https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/\">Pew Research Center's</a> March 2025 browsing data from 900 US adults, Google users clicked a traditional result in 8% of visits when an AI summary appeared, against 15% when none appeared. Answers, maps and product grids have a similar effect.",
        "<b>Demand moves with the season.</b> A monthly average hides busy and quiet months.",
        "<b>SEO takes time.</b> Costs start on day one, while rankings and traffic build over months. Early months often show a negative ROI.",
        "<b>Some value is missed.</b> Repeat customers, and visitors who come back later through another channel, are not counted.",
      ],
      after: ["Use the result as a scenario, not a promise: run a cautious version and a hopeful version, and plan around the gap. To model clicks by position from your own data, use the <a href=\"/ctr-curve-builder/\">CTR curve builder</a>; to project traffic month by month, the <a href=\"/traffic-forecast-calculator/\">traffic forecast calculator</a>; to price the SEO work itself, the <a href=\"/seo-pricing-calculator/\">SEO pricing calculator</a>. The <a href=\"/plagiarism-checker/\">plagiarism checker</a> makes sure the content you publish is your own."],
    },
  ],
  faq: [
    ["How do you calculate SEO ROI?", "SEO ROI = (revenue from organic search − SEO cost) ÷ SEO cost × 100. The SEO ROI Calculator estimates the revenue from your rankings, search volume, visit %, conversion rate and sale value, then applies that formula."],
    ["What is a break-even point for SEO?", "The SEO break-even point is the number of conversions that covers your SEO cost. Divide the monthly SEO cost by the value of one conversion: $1,500 ÷ $250 = 6 sales a month. Anything above that number is return."],
    ["Should I use revenue or profit in the calculator?", "Revenue gives the figure most agencies quote; profit gives the truer one. Enter the profit per sale in the average value box to see ROI on profit."],
    ["What visit % should I enter?", "Enter the click-through rate Google Search Console shows for the queries you rank for. Without your own data, SE Ranking's 2026 study found median CTRs of 9.0% at position 1 and 3.0% at position 3 for non-branded queries, lower than the 25 to 30% older studies gave for position 1."],
    ["Does the currency setting convert my numbers?", "No. The currency setting changes the symbol and number format only. Enter every amount in the currency you choose. The options are Indian rupee, US dollar, euro, British pound and UAE dirham."],
    ["Can I share my SEO ROI estimate?", "Yes. Click Copy link. The link contains every input and the currency, so whoever opens it sees the same numbers and result."],
    ["Can I use this to check an SEO agency's quote?", "Yes. Enter the agency's monthly fee as the SEO cost, then the rankings they promise. If the result only works with very optimistic inputs, such as a visit % far above your Search Console CTR, ask the agency to explain theirs."],
    ["Is the SEO ROI Calculator free?", "Yes. The SEO ROI Calculator is free with no sign-up, and nothing you type leaves your browser."],
  ],
};
