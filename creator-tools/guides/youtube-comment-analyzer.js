// Guide and FAQ for /creator-tools/youtube-comment-analyzer/. Merged into tools.js by build-tools.js.
// Matches COMPUTE["youtube-comment-analyzer"] in public/shared.js: getComments (official commentThreads.list,
// up to 2,000 top-level, up to 5 replies each, newest first or top), then in the browser: day-of-week x hour
// heat map and comments per day in the visitor's time zone (top-level comments only); questions = "?" or a
// leading question word (Q_START); answered = a loaded reply whose authorChannelId is the video's channelId;
// buying/collab = INTENT phrase regex; reply rate = viewer comments with a channel reply / viewer comments;
// top commenters (>1 comment, top 10); top words (stop words removed, 3+ letters, counted once per comment,
// up to 24 used in more than one comment). Publish-time fact: YouTube Help answer 16533387.
// YouTube Studio comparison: YouTube Help answer 9482367 (response status filter, AI comment summaries and topics).
module.exports = {
  seoTitle: "YouTube Comment Analyzer: Free Comment Analytics and Heat Map | Passive Array",
  seoDescription: "Free YouTube comment analyzer. See when viewers comment on a heat map, unanswered questions, reply rate, buying and collab comments, top commenters and top words.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube Comment Analyzer show?",
      p: ["The Passive Array YouTube Comment Analyzer is a free tool, with no sign-up, that reads up to 2,000 public comments on any YouTube video or Short through the official YouTube Data API and shows:"],
      list: [
        "<b>A heat map of when viewers comment</b>, by day of the week and hour, in your own time zone. Click any square to read the comments posted then.",
        "<b>Comments per day</b> since the first comment read, so you can see the launch spike and how long a video keeps a conversation going.",
        "<b>Questions without a reply from the channel</b>, most liked first, each linked straight to the comment so you can answer it.",
        "<b>Buying and collab comments</b>: people asking about prices, links, discounts, sponsors or working together.",
        "<b>The channel's reply rate</b>, the most active commenters and the words viewers use most.",
      ],
      after: ["The analyzer works on any public video or Short, yours or a competitor's, with no access to your channel. A CSV of the analyzed comments, with each one marked as a question, answered by the channel or a buying comment, is one click away."],
    },
    {
      h: "How is the comment analyzer different from YouTube Studio?",
      p: ["YouTube Studio covers only your own channel and, according to YouTube Help (as of December 2026), offers comment filters and AI summaries but no chart of when viewers comment. The YouTube Comment Analyzer reads any public video and counts everything with visible rules:"],
      table: {
        head: ["Question", "YouTube Studio", "YouTube Comment Analyzer"],
        rows: [
          ["Whose videos?", "Your own channel", "Any public video or Short"],
          ["When do viewers comment?", "No time chart described in YouTube Help", "Heat map by weekday and hour, and comments per day"],
          ["Which comments are unanswered?", "A response status filter: Unresponded, Responded, New replies to your response", "Questions with no reply from the channel, most liked first"],
          ["What are viewers talking about?", "AI comment summaries and comment topics, on videos with enough comments", "The words used in the most comments, counted without AI"],
          ["Who wants to buy or work with you?", "No filter for it described in YouTube Help", "Comments that mention prices, links, discounts, sponsors or collabs"],
        ],
      },
      after: ["Use YouTube Studio to reply and moderate, and the analyzer to measure. Studio's comment topics leave out comments that are held, contain blocked words or come from hidden users, YouTube Help says, and the analyzer never sees held or spam comments either."],
    },
    {
      h: "Is the busiest comment hour the best time to post on YouTube?",
      p: ["No. YouTube Help's page on the recommendation system says \"publish time is not known to impact a video's long-term performance\" and that YouTube has not \"observed any evidence it affects long-term viewership\", because the system keeps recommending a video to the people likely to enjoy it, whenever it went up."],
      after: [
        "The comment heat map shows when your audience is around and talking, which is useful for three things: <b>replying</b> while the conversation is live, picking a slot for a <b>live stream or Premiere</b>, which YouTube Help suggests planning around audience activity, and posting a <b>community update</b> when people are there to see it. More on the myth in <a href=\"../../blog/best-time-to-post-on-youtube/\">best time to post on YouTube</a>.",
      ],
    },
    {
      h: "How do you use the comment analysis?",
      ordered: true,
      list: [
        "Run your latest video with <b>Newest first</b> to see timing, then with <b>Top comments</b> to find the questions most people care about.",
        "Answer the unanswered questions with the most likes first. Each one is a viewer who wants a reason to come back.",
        "Read the buying and collab comments. A run of \"where can I get this?\" is a product or affiliate idea; a collab request may be a sponsor.",
        "Look at the top words for your next video ideas. The same unanswered question across several videos is a video of its own; the <a href=\"../youtube-video-ideas-generator/\">video ideas generator</a> can take it from there.",
        "Run a competitor's video to see what their audience asks that nobody is answering.",
      ],
    },
    {
      h: "How does the analyzer count questions, replies and buying comments?",
      p: ["The YouTube Comment Analyzer uses simple word rules in your browser, not AI or sentiment analysis, so every flag can be checked by reading the comment:"],
      table: {
        head: ["Measure", "How it is worked out", "Limits"],
        rows: [
          ["Heat map and per-day chart", "Each top-level comment's posting time, in your time zone", "Replies are not counted; on busy videos, only the newest or top 2,000 comments"],
          ["Questions", "A question mark, or a comment that starts with a question word such as how, why, where, can, does or \"what is\"", "Misses questions written as statements"],
          ["Answered by the channel", "A reply from the video's own channel among the replies read", "Only 5 replies per comment come back, so an answer deep in a long thread can be missed"],
          ["Buying and collab comments", "Phrases such as price, buy, \"where can I get\", \"drop the link\", discount, coupon, promo code, affiliate, sponsor, collab, merch", "Simple word rules, not AI: read them before acting"],
          ["Reply rate", "Viewer comments with a channel reply ÷ viewer comments (the channel's own comments are left out)", "Based on the sample read"],
          ["Most active commenters and top words", "People with more than one comment; words of 3 or more letters used in more than one comment, common words removed", "Based on the sample read"],
        ],
      },
    },
    {
      h: "What does the YouTube Comment Analyzer not see?",
      p: ["The YouTube Comment Analyzer reads only what the official YouTube Data API returns for public comments, so some comments are never counted:"],
      list: [
        "<b>Held, spam and deleted comments.</b> Comments held for review, flagged as likely spam or deleted are never returned by YouTube's API.",
        "<b>Comments past the limit.</b> On a video with more than 2,000 comments, the analysis covers the newest or top 2,000, and the result says so.",
        "<b>Videos with comments off or made for kids.</b> There is nothing public to read.",
      ],
      after: ["To find one specific comment, use the <a href=\"../youtube-comment-search/\">YouTube comment search</a>; to keep every comment, use the <a href=\"../youtube-comment-exporter/\">comment exporter</a>; to look across a whole channel's latest videos, run the <a href=\"../youtube-comment-audit/\">YouTube comment audit</a>; and to keep spam out of future comments, build a list with the <a href=\"../youtube-blocked-words-list/\">blocked words generator</a>."],
    },
  ],
  faq: [
    ["Does YouTube have comment analytics?", "Partly. YouTube Studio lets you filter your own comments by response status and, on videos with enough comments, gives AI comment summaries and topics, according to YouTube Help. YouTube Help describes no chart of when people comment, and Studio works only on your own channel. The analyzer adds the timing, unanswered questions and buying comments for any public video."],
    ["How do I see when people comment on my YouTube videos?", "Paste the video link, choose Newest first, and read the heat map. Each square is an hour of a weekday, in your own time zone, and clicking it shows the comments posted then."],
    ["Is the busiest comment hour the best time to post?", "No. YouTube says publish time is not known to affect a video's long-term performance. Use the busiest hours for replying, going live or posting a community update."],
    ["Can I analyze a competitor's comments?", "Yes. The analyzer works on any public video or Short. Nothing is posted and nobody is notified."],
    ["How does it find unanswered questions?", "The analyzer treats a comment as a question if it has a question mark or starts with a question word such as how, why or \"what is\", and counts it as answered if the channel itself replied. Only 5 replies per comment come back from YouTube, so check long threads yourself."],
    ["How many comments can it analyze?", "Up to 2,000 top-level comments per run, newest first or top comments, with up to 5 replies each. Choose 500, 1,000 or 2,000 in the form."],
    ["Does it use AI or sentiment analysis?", "No. Everything is counted with simple, visible rules in your browser, so you can see exactly why a comment was flagged."],
    ["Is it free?", "Yes. No account, no sign-up and no access to your YouTube channel."],
  ],
};
