// Guide and FAQ for /creator-tools/youtube-niche-finder/. Merged into tools.js by build-tools.js.
// Every weight and score matches NICHE_DATA and COMPUTE["youtube-niche-finder"] in public/shared.js:
// 26 niches in 6 areas; RPM band High 100 / Mid 62 / Low 28; openness = (6 - competition) x 20; ease = (6 - effort) x 20;
// money 0.6/0.3/0.1, growth 0.2 money + 0.5 openness + 0.3 ease, easy 0.1/0.3/0.6, balanced 0.34/0.33/0.33;
// faceless only drops on-camera niches and adds 6 to faceless-native ones; top 14 shown. Worked scores checked in node.
// The NICHE_DATA dollar ranges ($2 to $40) are editorial and sit far above measured medians (AIR Media-Tech, July 2026:
// about $2.30 RPM across 300 channels). Say so on the page and send measured figures to the blog post youtube-cpm-by-niche.
module.exports = {
  seoTitle: "YouTube Niche Finder: Compare Profitable Niches | Passive Array",
  seoDescription: "Compare 26 YouTube niches on editorial RPM bands, competition and effort, ranked for your goal: money, growth or an easy start. Faceless filter. Free.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube Niche Finder show?",
      p: ["The Passive Array YouTube Niche Finder is a free tool, with no sign-up, that ranks 26 YouTube niches for your goal (money, growth, an easy start or a balance) and shows the trade-off behind each score. Choose what matters most, the area you could film about and whether you will be on camera, and you get up to 14 niches, each with:"],
      list: [
        "<b>A score from 0 to 100</b> for your goal. The top niche is shown first with a one-line reason.",
        "<b>An RPM band</b>, High, Mid or Low, with an editorial dollar range per 1,000 views.",
        "<b>Competition</b> and <b>effort</b>, each rated 1 to 5. More filled circles means more competition or more work.",
        "<b>Faceless</b>: Yes if the niche works well without showing your face, Possible if it can go either way, No if viewers expect a person on screen.",
      ],
      after: [
        "The 26 niches sit in six areas: money and business, tech and software, lifestyle and home, health and fitness, gaming and entertainment, and education and skills.",
        "The RPM bands, competition ratings and effort ratings are Passive Array's editorial judgement, not measured data. The tool is a structured way to compare trade-offs between niches, and it says so on the page.",
      ],
    },
    {
      h: "Are the niche finder's RPM bands what a channel will earn?",
      p: [
        "No. The YouTube Niche Finder's RPM bands, from $2 to $6 per 1,000 views for gaming walkthroughs up to $15 to $40 for B2B software reviews, are an editorial read of public creator reports and sit well above what a typical monetized channel earns. Use them to compare niches with each other, not to forecast income.",
        "Measured data is much lower. AIR Media-Tech's study of 300 monetized channels (3,595 channel-months, May 2025 to May 2026, updated 1 July 2026) found a median RPM of about $2.30 across all niches. Its business and finance median was $2.01, from only three channels, while education and science led at $10.22. vidIQ's free niche finder, also an estimate, shows personal finance at $4.80 to $12.80 per 1,000 US long-form views as of December 2026.",
        "Treat the top of each band as what a strong channel with a mostly US, UK or Canadian audience can reach, and the measured median as the safer planning figure. Our breakdown of <a href=\"../../blog/youtube-cpm-by-niche/\">YouTube CPM by niche</a> has the full measured table and explains why CPM and RPM differ.",
      ],
    },
    {
      h: "How is the niche score worked out?",
      p: [
        "The niche score combines three part scores out of 100. <b>Money</b> comes from the RPM band: High is 100, Mid is 62, Low is 28. <b>Openness</b> is the reverse of competition: a 1 out of 5 for competition scores 100, a 5 scores 20. <b>Ease</b> is the reverse of effort, worked out the same way.",
        "Your goal decides how the three are weighted:",
      ],
      table: {
        head: ["Your goal", "Money", "Openness", "Ease"],
        rows: [
          ["Earning the most per view", "60%", "30%", "10%"],
          ["Growing subscribers fastest", "20%", "50%", "30%"],
          ["Getting started with the least effort", "10%", "30%", "60%"],
          ["A balance of all three", "34%", "33%", "33%"],
        ],
      },
      after: [
        "If you choose <b>No, faceless only</b>, niches where viewers expect a face are removed, and niches that are naturally faceless get 6 extra points. Choosing <b>Yes, on camera</b> removes nothing, because someone happy to be on camera can make any of them.",
        "Only the band (High, Mid or Low) feeds the score, not the dollar range, so the ranking does not depend on how accurate the dollar figures are.",
      ],
    },
    {
      h: "Worked example: why is personal finance not top for money?",
      p: ["Pick <b>Earning the most per view</b> with every area shown. The top four niches are:"],
      table: {
        head: ["Niche", "RPM band", "Competition", "Effort", "Score"],
        rows: [
          ["Insurance and legal explainers", "High, $15 to $35", "2 of 5", "4 of 5", "88"],
          ["B2B software and SaaS reviews", "High, $15 to $40", "3 of 5", "4 of 5", "82"],
          ["Real estate and property", "High, $10 to $25", "4 of 5", "4 of 5", "76"],
          ["Personal finance and investing", "High, $12 to $30", "5 of 5", "3 of 5", "72"],
        ],
      },
      after: [
        "All four niches earn full money points. Personal finance falls to fourth because its competition is rated 5 out of 5, so it gets only 20 openness points against 80 for insurance and legal explainers. A high-paying niche that everyone is already in can be a worse bet than a high-paying one that few people make watchable.",
        "Switch the goal to <b>Growing subscribers fastest</b> and exam prep and study skills moves to the top with 76, because it is rated low on both competition and effort. Switch on <b>faceless only</b> with the money goal and insurance and legal explainers rises to 94.",
      ],
    },
    {
      h: "How do you check a niche before you commit?",
      p: ["Treat the niche finder's ranking as a shortlist, then test the top two or three niches against real data:"],
      ordered: true,
      list: [
        "Put the niche's main phrase into the <a href=\"../youtube-keyword-generator/\">keyword generator</a> to see the specific searches people type around it.",
        "Look those phrases up in our <a href=\"../../research/\">keyword research</a>. It shows what the top results are actually getting: views per day, how big the ranking channels are, and how fresh the videos are. If small channels rank with recent videos, the niche is open.",
        "Check the <a href=\"../../research/outliers/\">outlier videos</a> for the topic. Videos that beat their own channel's usual views by three times or more show which angles are working right now.",
        "Find five channels already in the niche with the <a href=\"../find-youtube-influencers-by-niche/\">niche influencer finder</a> and look at how often they post and how many views they get.",
        "Run one of those channels through the <a href=\"../youtube-money-calculator/\">YouTube money calculator</a>. Try the bottom of the niche's band and a measured figure near $2.30 to see the realistic range, not only the best case.",
      ],
      after: ["Our <a href=\"../../blog/free-youtube-keyword-research/\">free keyword research method</a> explains how to judge demand without paying for a tool that guesses search volume."],
    },
    {
      h: "What can't the YouTube Niche Finder tell you?",
      list: [
        "<b>Your real RPM.</b> RPM depends heavily on where your viewers live, the season and how many ads each view carries. The same finance video earns far less per view from some countries than others, and a typical channel earns well below the top of its band. See <a href=\"../../blog/how-much-does-youtube-pay-per-view/\">how much YouTube pays per view</a>.",
        "<b>Live competition.</b> The competition ratings are a snapshot of our judgement. A niche can fill up in months, especially around new tools and trends.",
        "<b>Whether you will last.</b> The score has no input for how much you like the subject. A Mid niche you can film for three years beats a High one you quit after ten videos.",
        "<b>Sponsorship income.</b> Some niches with modest RPM, such as home office and productivity or parenting, attract brands that pay well for a genuine voice. The tool notes this in the one-line reason where it applies.",
        "<b>Shorts.</b> The bands describe long-form videos. Shorts pay far less per view in every niche: vidIQ's 2026 estimate is $0.03 to $0.10 per 1,000 Shorts views, and creators keep 45% of Shorts ad revenue against 55% for long-form videos.",
      ],
    },
  ],
  faq: [
    ["What is the most profitable YouTube niche?", "In the YouTube Niche Finder's editorial bands, personal finance, B2B software reviews, real estate, and insurance and legal explainers sit in the High RPM band. Measured data can disagree: in AIR Media-Tech's 2026 study of 300 monetized channels, education and science had the highest median RPM ($10.22). Profit also depends on competition and on how long each video takes to make, which is why the tool scores those too."],
    ["Where do the RPM ranges come from?", "The RPM ranges are Passive Array's editorial read of RPM figures creators share publicly, not measured earnings. They sit well above the measured median of about $2.30 per 1,000 views that AIR Media-Tech found across 300 monetized channels in 2026. Once monetized, use the RPM YouTube Studio shows for your own channel."],
    ["What is a good faceless YouTube niche?", "Choose <b>No, faceless only</b> to see them. For the money goal, insurance and legal explainers, B2B software reviews and software tutorials rank highest. For the least effort, software tutorials and exam prep lead."],
    ["What YouTube niche grows fastest?", "No niche guarantees growth. The growth setting favours low competition and low effort, because a new channel is more likely to be found where few others post. Exam prep and study skills ranks first on that setting."],
    ["How many niches does the tool compare?", "The YouTube Niche Finder compares 26 niches across six areas. The results table shows the top 14 for your settings."],
    ["Is the niche score measured data?", "No. The niche score combines our editorial ratings for RPM band, competition and effort using the weights shown above. Check demand with real numbers in our <a href=\"../../research/\">keyword research</a> before you commit."],
    ["Can I pick a niche that is not on the list?", "Yes. Find the closest match to see its likely trade-offs, then test your exact topic with the keyword generator and our research pages."],
  ],
};
