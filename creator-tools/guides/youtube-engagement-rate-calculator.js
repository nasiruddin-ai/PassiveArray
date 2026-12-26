// Long-form guide for /creator-tools/youtube-engagement-rate-calculator/. Merged into tools.js by build-tools.js.
// Formulas and grade thresholds match ytER() and ytGradeView() in public/shared.js; the 10-upload sample is recentVideos() in lib/youtube.js.
// Benchmarks (OverSeer, Sociality.io 2026) match the blog post youtube-engagement-rate-benchmarks; keep the two in step.
module.exports = {
  seoTitle: "YouTube Engagement Rate Calculator: What's Good? | Passive Array",
  seoDescription: "Calculate any YouTube channel's engagement rate, free with no sign-up. Paste a link or @handle for engagement by views and by subscribers, with a grade.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube engagement rate calculator show?",
      p: ["The Passive Array YouTube engagement rate calculator is a free tool, with no sign-up, that reads a channel's last 10 public uploads through the official YouTube Data API and shows:"],
      list: [
        "<b>Engagement rate by views</b>, the main result, with a grade from Low to Excellent.",
        "<b>Engagement rate by subscribers</b>, which shows how much of the subscribed audience reacts.",
        "<b>Like rate</b> and <b>comment rate</b> per view, shown separately so you can see which one drives the result.",
        "<b>Average views, likes and comments</b> on the last 10 uploads, and the subscriber count.",
      ],
      after: ["The calculator works on any public channel, not only your own. Everything is read from public data, so no login and no channel access are needed."],
    },
    {
      h: "How is YouTube engagement rate calculated?",
      p: [
        "YouTube engagement rate is likes plus comments, divided by views, times 100. The calculator averages views, likes and comments across the channel's last 10 uploads, then applies two formulas:",
        "<b>Engagement by views = (likes + comments) / views x 100</b>",
        "<b>Engagement by subscribers = (likes + comments) / subscribers x 100</b>",
        "Example: a channel averages 20,000 views, 800 likes and 60 comments per video, and has 50,000 subscribers. Engagement by views is 860 / 20,000 = 4.3%, which grades Good. Engagement by subscribers is 860 / 50,000 = 1.72%. The like rate is 4.0% and the comment rate 0.3%.",
        "Comments count the same as likes, which is the usual convention. Shares and dislikes are left out because YouTube does not make them public, so the same formula works on every channel. Averaging 10 uploads means one viral video or one flop does not decide the result.",
      ],
    },
    {
      h: "What is a good engagement rate on YouTube?",
      p: ["A good YouTube engagement rate is 4% to 6% of views, and above 6% is excellent, on the scale the calculator uses:"],
      table: {
        head: ["Engagement rate by views", "Grade"],
        rows: [
          ["Under 1%", "Low"],
          ["1% to 2%", "Below average"],
          ["2% to 4%", "Average"],
          ["4% to 6%", "Good"],
          ["Above 6%", "Excellent"],
        ],
      },
      after: [
        "The scale is Passive Array's own, not a YouTube figure; YouTube publishes no engagement benchmark. 2026 studies land close to it. OverSeer's study of 1,272 long-form videos published July 12 to August 12, 2026 found a median of 3.48% of views, with the top quarter starting at 4.91% and the top 10% at 7.26%. Sociality.io's 2026 study of the 100 biggest brand channels found a lower median, 1.76%, so brand channels and creators are different benchmarks.",
        "The same scale is used on every YouTube tool on this site and in the <a href=\"../../youtube-extension/\">Passive Array extension</a>, so a grade means the same thing everywhere. The studies, the channel-size data and the Shorts comparison are in <a href=\"../../blog/youtube-engagement-rate-benchmarks/\">what is a good YouTube engagement rate</a>.",
      ],
    },
    {
      h: "Should you measure YouTube engagement by views or by subscribers?",
      p: [
        "Measure YouTube engagement by views for most decisions, because views count the people who actually saw the videos, while subscribers count people who opted in at some point. Many channels get most of their views from search and recommendations, and dividing by subscribers punishes exactly those channels.",
        "The two methods give very different numbers. In Sociality.io's December 2026 study of the 100 biggest brand channels, the median engagement rate was 1.76% by views but 0.011% by subscribers. Engagement by subscribers still answers a narrower question: whether the subscribed audience still shows up. A very low figure on a large channel often means many subscribers have stopped watching; the <a href=\"../../blog/views-per-subscriber/\">views per subscriber</a> guide covers that pattern.",
        "Brands usually care most about the by-views figure, because it describes the audience that will see a sponsor message. The by-views figure also feeds the engagement adjustment in the <a href=\"../youtube-sponsorship-price-calculator/\">sponsorship price calculator</a>.",
      ],
    },
    {
      h: "Why is a YouTube channel's engagement rate low?",
      p: ["Reach beyond the usual audience is the most common reason a YouTube channel's engagement rate is low, and a low rate is not always a problem:"],
      list: [
        "<b>A video that reaches far beyond the usual audience.</b> New viewers from browse features and the Shorts feed watch and move on, so a breakout video often has a lower rate than the channel's normal videos.",
        "<b>Search traffic.</b> Tutorials collect views for years from people who want an answer, not a channel to follow.",
        "<b>Comments turned off.</b> Half of the formula disappears.",
        "<b>YouTube's 2026 view-count changes.</b> As of December 2026, YouTube Help says \"Views are counted the moment a video starts to play across all formats\", and from November 2026 public view counts also include an estimate of people watching together on a TV. More views with the same likes and comments gives a lower rate, so allow for the change when you compare with a channel's own 2025 figures.",
      ],
    },
    {
      h: "How do you raise a YouTube engagement rate?",
      p: ["A specific request to the viewer raises a YouTube engagement rate more than any setting:"],
      ordered: true,
      list: [
        "<b>Ask one specific question</b> in the video and pin it as a comment. \"Tell me which one you picked\" gives viewers a reason to comment; a generic \"like and subscribe\" does not.",
        "<b>Reply to early comments.</b> A reply gives the commenter a reason to come back, and an active comment section invites more comments.",
        "<b>Make the first minute deliver what the title promised</b>, so viewers stay long enough to react.",
      ],
      after: ["Then compare the channel with itself over time, and with channels of a similar size and format. To see engagement next to growth and upload frequency, try the <a href=\"../youtube-channel-quality-checker/\">channel quality checker</a>, or put two channels side by side with <a href=\"../youtube-channel-comparison/\">compare YouTube channels</a>."],
    },
    {
      h: "What does the YouTube engagement rate calculator not account for?",
      p: ["The YouTube engagement rate calculator sees only the public counts on the last 10 uploads, so these limits apply:"],
      list: [
        "<b>Shorts and long videos are mixed.</b> The last 10 uploads are averaged whatever their format. Shorts do not reliably score higher or lower: in 2026 Sociality.io found Shorts ahead on brand channels (1.90% against 1.36%), while OverSeer found creators' short-form videos behind (2.71% against 3.48%). Compare Shorts with Shorts and long videos with long videos.",
        "<b>Very recent uploads.</b> A video posted in the last day or two has not settled yet, and with only 10 uploads it can move the average.",
        "<b>Private metrics.</b> Shares, watch time and engaged views are visible only to the channel owner in YouTube Studio, so they are not part of the rate.",
        "<b>Bought engagement.</b> The calculator trusts the public counts. Bought likes or comments raise the rate without raising real attention.",
      ],
    },
  ],
  faq: [
    ["What is a good engagement rate on YouTube?", "Measured by views, 4% to 6% is good and above 6% is excellent on the Passive Array scale; 2% to 4% is average and under 1% is low. OverSeer's 2026 study of creator videos found a long-form median of 3.48%, in line with that scale."],
    ["How do I calculate my YouTube engagement rate?", "Add likes and comments, divide by views, and multiply by 100. The calculator does it for you across your last 10 uploads, so one viral video or one flop does not skew the result."],
    ["Does YouTube show engagement rate in YouTube Studio?", "No, not as a single likes-plus-comments figure. As of December 2026, YouTube Studio's desktop analytics page is called Insights, and its Engagement tab for a video reports watch time, average view duration and engaged views. Likes and comments are counted separately. The calculator gives one figure you can compare across channels."],
    ["Do smaller YouTube channels get a higher engagement rate?", "Not for long videos, according to OverSeer's 2026 study: the long-form median stayed between 3.33% and 3.66% in every size tier, from under 10,000 subscribers to over 1 million. Short-form engagement rose with channel size in the same study. A small channel cannot assume a higher rate."],
    ["Why are YouTube engagement rates lower than Instagram's?", "YouTube rates are measured against views, which include many people who are not subscribers, while Instagram rates are usually measured against followers. Liking a YouTube video also takes more effort than a double tap. The two numbers are not directly comparable."],
    ["Is a low engagement rate bad?", "Not always. Search traffic and videos that reach new audiences both lower the rate while growing the channel. It is a warning sign when a small channel with a loyal audience scores low, or when the rate keeps falling over time."],
    ["Should I measure engagement by views or by subscribers?", "Views, for most decisions, because views reflect the people who actually watched. Engagement by subscribers is useful as a second check on whether your subscribed audience is still active."],
    ["Can I check the engagement rate of a single video?", "Yes. The free <a href=\"../../youtube-extension/\">Passive Array extension</a> shows the engagement rate and grade on every YouTube watch page."],
    ["Is this YouTube engagement rate calculator free?", "Yes. There is no sign-up and no limit beyond a fair daily quota shared by all visitors."],
  ],
};
