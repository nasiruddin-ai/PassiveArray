// Guide and FAQ for /creator-tools/youtube-comment-audit/. Merged into tools.js by build-tools.js.
// Matches getChannelComments in lib/youtube.js (latest 5 or 10 uploads from getChannel, newest 100/200/300
// comments each through getComments; made-for-kids and comment-less videos listed, not read) and
// COMPUTE["youtube-comment-audit"] in public/shared.js. Score = reply rate min(35, rr/30%*35) + questions
// answered 25*share (25 when there are no questions) + comments per 1,000 views min(20, per1k/5*20) + regulars
// min(10, share/10%*10) + scam spam max(0, 10 - share/5%*10). Bands: 80 Thriving, 60 Healthy, 40 Needs attention,
// else Neglected. Spam = phrases from the blocked words generator's scam, crypto/investment and fake-link sets
// (BLOCK_SETS ids scam, money, links), on top-level viewer comments. Worked example below recomputed by hand.
module.exports = {
  seoTitle: "YouTube Comment Audit: Free Channel Comment Health Check | Passive Array",
  seoDescription: "Free YouTube comment audit for any channel. Reply rate, unanswered questions, loyal commenters, spam and a comment health score across the latest videos. No sign-up.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube Comment Audit check?",
      p: ["The Passive Array YouTube Comment Audit is a free tool, with no sign-up, that reads the newest 100, 200 or 300 comments on a channel's latest 5 or 10 uploads through the official YouTube Data API and scores the comment section as a whole. One video's comments tell you about that video; the audit looks at the whole channel. You get:"],
      list: [
        "<b>A comment health score out of 100</b>, with every point explained, so you can see exactly what to fix.",
        "<b>The channel's reply rate</b> and <b>every unanswered question</b> across the videos, in one list, most liked first.",
        "<b>Regulars</b>: the viewers who comment on two or more of the videos. A returning commenter is already a loyal viewer, so these are the people worth replying to by name.",
        "<b>Buying and collab comments</b>, and <b>scam or link spam</b> that slipped past the channel's filters.",
        "<b>A video-by-video table</b>, a <b>heat map of when viewers comment</b> across all the videos, and a CSV of every comment read with the audit's flags.",
      ],
      after: ["The audit works on any public channel, yours or a competitor's, with no access to anyone's channel."],
    },
    {
      h: "How is the comment health score worked out?",
      p: ["The comment health score is Passive Array's own rubric, not a number YouTube publishes: five parts worth 100 points in total, each shown in the result with the figures behind it:"],
      table: {
        head: ["Part", "Points", "Full marks at"],
        rows: [
          ["Reply rate", "35", "The channel replies to 30% or more of viewer comments"],
          ["Questions answered", "25", "Every viewer question has a reply from the channel (full marks too when there are no questions)"],
          ["Conversation", "20", "5 or more comments per 1,000 views, using YouTube's own comment counts"],
          ["Regular commenters", "10", "10% or more of commenters commented on two or more of the videos"],
          ["Free of scam spam", "10", "No scam or link spam visible; zero points once it reaches 5% of viewer comments"],
        ],
      },
      after: [
        "80 and above reads as <b>Thriving</b>, 60 to 79 <b>Healthy</b>, 40 to 59 <b>Needs attention</b>, and below 40 <b>Neglected</b>. The thresholds are editorial choices, picked so a small channel that answers its viewers can score well. A huge channel that never replies will score low on purpose, even with millions of views, because the score is about the conversation, not the size.",
        "Outside benchmarks are thin. YouTube publishes no target reply rate. For comment volume, OutlierKit's channel health guide (updated September 13, 2026) calls 2 to 5 comments per 1,000 views healthy, so the audit's full marks at 5 sit at the top of that range.",
      ],
    },
    {
      h: "Worked example: a channel that scores 61",
      p: ["A channel that replies to 15% of viewer comments, has answered 8 of 10 questions, gets 2.5 comments per 1,000 views, has 5% regular commenters and 1% scam spam scores 61 out of 100, Healthy:"],
      table: {
        head: ["Part", "Figure", "Points"],
        rows: [
          ["Reply rate", "15% (half of the 30% target)", "17.5 of 35"],
          ["Questions answered", "8 of 10", "20 of 25"],
          ["Conversation", "2.5 per 1,000 views (half of 5)", "10 of 20"],
          ["Regular commenters", "5% (half of 10%)", "5 of 10"],
          ["Free of scam spam", "1% (a fifth of the 5% limit)", "8 of 10"],
          ["Total", "", "60.5, rounded to 61"],
        ],
      },
      after: ["The biggest gain for that channel is the reply rate: replying to 30% of viewer comments would add 17.5 points and take the score to 78, near the top of Healthy."],
    },
    {
      h: "How is a comment audit different from the comment analyzer?",
      p: [
        "The YouTube Comment Audit looks across a channel's latest 5 or 10 uploads and scores the comment section; the <a href=\"../youtube-comment-analyzer/\">YouTube Comment Analyzer</a> reads up to 2,000 comments on one video and shows when viewers comment, its questions and its top words. Use the audit for the habit (does the channel answer?) and the analyzer for one video's conversation.",
        "Both read comments the same way and use the same question and buying-comment rules. Only the audit finds regulars across videos, checks for scam spam and gives a score.",
      ],
    },
    {
      h: "How do you raise your comment health score?",
      ordered: true,
      list: [
        "<b>Answer the unanswered questions first</b>, most liked at the top. They are the easiest points and the most useful replies.",
        "<b>Reply to your regulars by name.</b> They come back anyway; a reply makes it a habit.",
        "<b>Hide the scam comments</b> the audit found, then add a blocked words list so the next wave is held for review. The <a href=\"../youtube-blocked-words-list/\">blocked words list generator</a> builds one in seconds.",
        "<b>Ask a specific question</b> in the video or a pinned comment. \"Which of these would you try first?\" gives viewers something concrete to answer, where \"let me know what you think\" does not.",
        "<b>Run the audit again in a month</b> and compare.",
      ],
      after: ["To keep every comment on one video, use the <a href=\"../youtube-comment-exporter/\">comment exporter</a>."],
    },
    {
      h: "What does the YouTube Comment Audit not see?",
      p: ["The YouTube Comment Audit reads only what the official YouTube Data API returns, so it misses:"],
      list: [
        "<b>Older comments on busy videos.</b> The audit reads the newest 100, 200 or 300 comments on each video, so on a video with thousands of comments it is a recent sample.",
        "<b>Replies deep in long threads.</b> YouTube's API returns up to 5 replies per comment, so a channel reply further down can be missed.",
        "<b>Hidden comments.</b> Comments held for review, flagged as likely spam or deleted are never returned, so spam the channel already caught does not count against it.",
        "<b>Videos made for kids or with comments off.</b> They are listed in the table but not read.",
        "<b>Meaning.</b> Questions, buying comments and spam are found with simple word rules, not AI. Read the lists before acting on them.",
      ],
    },
  ],
  faq: [
    ["What is a YouTube comment audit?", "A YouTube comment audit is a check of a channel's comment section across several videos: how often the channel replies, which questions are waiting, who keeps coming back, and whether spam is getting through. The Passive Array audit also gives a 0 to 100 score with each point explained."],
    ["What is a good YouTube comment reply rate?", "YouTube does not publish one. The audit gives full marks at 30% of viewer comments replied to, which is realistic for small and mid-size channels. Very large channels rarely reach it and score lower on purpose."],
    ["How many comments per 1,000 views is good?", "The audit gives full marks at 5 comments per 1,000 views, counted from YouTube's own comment totals. OutlierKit's channel health guide (September 2026) calls 2 to 5 per 1,000 views healthy."],
    ["Can I audit a competitor's comments?", "Yes. The audit works on any public channel. Nothing is posted and nobody is notified."],
    ["How many videos does it check?", "The latest 5 or 10 uploads, reading the newest 100, 200 or 300 comments on each. Videos made for kids or with comments turned off are listed but not read."],
    ["How does the audit spot scam spam?", "It looks for the phrases in the scam, crypto investment and fake link sets of the blocked words list generator, such as \"whatsapp me\", \"guaranteed profit\" or shortened links, in viewer comments that are still visible."],
    ["Is the comment health score a YouTube metric?", "No. It is Passive Array's rubric, shown part by part with its thresholds, so you can disagree with any of it and still use the numbers underneath."],
    ["Does it use AI?", "No. Everything is counted with simple visible rules in your browser."],
    ["Is it free?", "Yes. No account, no sign-up and no access to your YouTube channel."],
  ],
};
