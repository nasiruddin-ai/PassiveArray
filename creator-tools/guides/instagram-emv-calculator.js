// Guide and FAQ for /creator-tools/instagram-emv-calculator/. Merged into tools.js by build-tools.js.
// Weights match COMPUTE["instagram-emv-calculator"] in public/shared.js:
// impressions $6 CPM (range $4 to $10), likes $0.10, comments $0.50, shares $1.50, saves $0.40, link clicks $0.60.
module.exports = {
  seoTitle: "Earned Media Value Calculator for Instagram | Passive Array",
  seoDescription: "Calculate earned media value for an Instagram post or campaign. Enter impressions, likes, comments, shares, saves and clicks to see EMV line by line. Free.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What is earned media value (EMV)?",
      p: [
        "Earned media value, or EMV, is an estimate of what the attention a post or campaign earned would have cost to buy as ads. EMV asks one question: if you had bought the same impressions, likes, comments, shares, saves and clicks through ads, roughly what would they have cost?",
        "EMV is not revenue and it is not cash. EMV is a way to compare campaigns, creators and posts on one scale. Its value comes from using the same weights every time, so a $3,000 campaign this quarter can be set honestly against a $2,000 one last quarter.",
      ],
    },
    {
      h: "How do you calculate earned media value for Instagram?",
      p: ["The Passive Array Earned Media Value Calculator values each Instagram action at a fixed rate and adds the results:"],
      table: {
        head: ["Action", "Value used"],
        rows: [
          ["Impressions (views)", "$6 per 1,000 (range $4 to $10)"],
          ["Likes", "$0.10 each"],
          ["Comments", "$0.50 each"],
          ["Shares", "$1.50 each"],
          ["Saves", "$0.40 each"],
          ["Link clicks (optional)", "$0.60 each"],
        ],
      },
      after: [
        "<b>EMV = impressions / 1,000 x $6 + likes x $0.10 + comments x $0.50 + shares x $1.50 + saves x $0.40 + clicks x $0.60</b>",
        "Actions that take more effort, or that spread a post further, are worth more. A share puts the post in front of new people, so a share carries the highest weight. The $6 rate for impressions is the calculator's assumption for a typical Instagram ad CPM, the price of 1,000 ad impressions. Real ad prices move with audience, country and season, which is why the result also shows a range using $4 and $10.",
      ],
    },
    {
      h: "What is the EMV of a typical sponsored Instagram post?",
      p: ["A sponsored Instagram post with 250,000 impressions, 8,000 likes, 300 comments, 150 shares and 400 saves, and no link clicks, has an earned media value of $2,835 in the calculator:"],
      table: {
        head: ["Line", "Sum", "Value"],
        rows: [
          ["Impressions", "250 x $6", "$1,500"],
          ["Likes", "8,000 x $0.10", "$800"],
          ["Comments", "300 x $0.50", "$150"],
          ["Shares", "150 x $1.50", "$225"],
          ["Saves", "400 x $0.40", "$160"],
          ["Earned media value", "", "$2,835"],
        ],
      },
      after: [
        "With impressions valued at $4 instead, EMV falls to $2,335. At $10 it rises to $3,835. In this example impressions are about half the total, so the CPM you assume matters a lot. If your team uses its own CPM from real ad campaigns, apply it consistently and say so in the report.",
        "If the post cost $1,500, an EMV of $2,835 suggests the brand got attention worth almost twice what it paid. That is a useful comparison, not a profit figure. Sales, sign-ups and discount code use are still the numbers that prove a deal paid off.",
      ],
    },
    {
      h: "Where do you find the numbers for EMV in Instagram Insights?",
      p: ["The numbers for EMV are in the post's Instagram Insights. Views (impressions), shares and saves are private, so only the account owner can see them, and a brand needs the creator to share a screenshot of the post's insights."],
      ordered: true,
      list: [
        "On a professional (creator or business) account, open the post and tap <b>View insights</b>.",
        "Copy the likes, comments, shares and saves, and the link clicks if the post or story had a link.",
        "For impressions, use the views figure. Instagram replaced impressions with views as its headline count, and Meta removed impressions from the Instagram API on 21 April 2025, according to analytics vendors such as Emplifi and Supermetrics. Use whichever total the app shows for the post, and use the same one every time.",
        "For a whole campaign, add the totals from every post, reel and story, then enter the sums.",
      ],
      after: ["Menus in the app change. If a label has moved, look in the Professional dashboard. Ask creators for insights screenshots when you agree the deal, as the <a href=\"../../blog/how-to-vet-an-influencer-before-you-pay/\">brand's vetting checklist</a> suggests, not after the campaign ends."],
    },
    {
      h: "Why does EMV differ between tools and over time?",
      p: [
        "EMV differs between tools because there is no industry-standard EMV formula: every platform picks its own weights and CPM, so an EMV from one vendor cannot be compared with an EMV from another. Compare only figures built with the same weights, such as two runs of this calculator.",
        "EMV also changed over time on Instagram. Views generally count higher than the old impressions figure; some analytics vendors note, for example, that views count each image in a carousel separately. An EMV built on views from 2025 onward is therefore not directly comparable with one built on impressions before the switch. When you compare old and new campaigns, say which count each one used.",
        "EMV has critics. Traackr, an influencer marketing platform, argues that EMV misses how to understand value and how to do better next time, and Adweek has published \"7 Reasons Why EMV Is Outdated for Influencer Marketing Measurement\". Defenders, such as Kolsquare, treat EMV as one indicator among many rather than a verdict.",
      ],
    },
    {
      h: "How should you use EMV, and what are its limits?",
      p: ["Use EMV to compare campaigns built on identical weights, never as revenue:"],
      list: [
        "<b>Keep the weights fixed.</b> EMV only means something next to another EMV built the same way. The Passive Array calculator never changes its weights between runs.",
        "<b>Do not add EMV to revenue.</b> EMV is what the attention might have cost, not money anyone received.",
        "<b>Bought engagement inflates EMV.</b> Likes from fake accounts count at the same $0.10. Check a creator with the <a href=\"../instagram-fake-follower-checker/\">fake follower estimator</a> before you report their EMV.",
        "<b>Compare with the fee.</b> To see what a creator would normally charge for the same post, run their numbers through the <a href=\"../instagram-pricing-calculator/\">Instagram pricing calculator</a>.",
      ],
      after: ["Before a campaign, the <a href=\"../instagram-engagement-rate-calculator/\">engagement rate calculator</a> helps you predict roughly what engagement a creator's post will bring. After the campaign, EMV tells you what that engagement was worth."],
    },
  ],
  faq: [
    ["What is earned media value?", "Earned media value (EMV) is an estimate of what the attention a post earned would have cost to buy as ads. EMV turns impressions, likes, comments, shares, saves and clicks into one dollar figure so campaigns can be compared."],
    ["How do you calculate EMV for Instagram?", "Calculate Instagram EMV by multiplying each action by a fixed value and adding the results. The Passive Array calculator uses $6 per 1,000 impressions, $0.10 per like, $0.50 per comment, $1.50 per share, $0.40 per save and $0.60 per link click."],
    ["What is a good EMV?", "No universal EMV figure counts as good. Compare EMV with what you paid for the content, and with your own past campaigns built on the same weights. EMV above the fee means the attention was worth more than it would have cost to buy."],
    ["Is EMV the same as ROI?", "EMV is not ROI. ROI compares money made with money spent, while EMV estimates what the attention would have cost. A campaign can have a high EMV and still sell nothing, so track sales or sign-ups too."],
    ["Why does the result show a range?", "The EMV result shows a range because impressions are valued at a typical ad CPM, which varies. The range recalculates impressions at $4 and $10 per 1,000 while keeping the other values the same."],
    ["Can I calculate EMV for a creator's post if I am not the creator?", "You can calculate EMV for another creator's post only partly. Likes and comments are public, but views, shares and saves are in the creator's insights, so ask the creator for a screenshot of the post's insights."],
    ["Why do different tools give different EMV for the same post?", "Different tools give different EMV because there is no industry-standard formula: each tool uses its own CPM and weights per action. Compare EMV only between figures built with the same weights."],
    ["Does EMV work for TikTok or YouTube?", "The EMV idea works on any platform, but the Passive Array weights are set for Instagram. Use the same tool and weights across every campaign you compare so the numbers stay consistent."],
  ],
};
