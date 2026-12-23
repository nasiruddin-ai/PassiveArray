// Guide and FAQ for /creator-tools/youtube-first-comment-finder/. Merged into tools.js by build-tools.js.
// Matches COMPUTE["youtube-first-comment-finder"] in public/shared.js: getComments with fixed params
// order=time, max=2000 (official commentThreads.list, newest first), top-level comments sorted by
// publishedAt ascending; d.truncated decides "first still visible" vs "oldest we could reach".
// Timing = comment publishedAt minus video publishedAt. Edited comments keep their original publishedAt.
module.exports = {
  seoTitle: "YouTube First Comment Finder: See a Video's Oldest Comment | Passive Array",
  seoDescription: "Find the first comment on any YouTube video or Short, how many minutes after upload it came, and the earliest ten. Free, no sign-up, honest about its limits.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube first comment finder show?",
      p: ["The Passive Array YouTube first comment finder is a free tool, with no sign-up, that shows the oldest public comment on a YouTube video or Short and how soon after upload it was posted. Paste a link and you get:"],
      list: [
        "<b>The oldest comment still visible</b>, with its author, its text and a link to it on YouTube.",
        "<b>How soon after upload it was posted</b>, such as \"within a minute of upload\", \"4 minutes after upload\" or \"3 days after upload\", plus the exact posting time in UTC and its likes.",
        "<b>The earliest ten comments</b>, in order, so you can see who showed up first.",
        "<b>Whether the answer is complete</b>: on a video with more than 2,000 top-level comments, the result says it is the oldest comment the finder could reach, not the first ever.",
      ],
      after: ["The result also shows how many comments were read, the comment count YouTube reports for the video and the upload date. The finder reads public comments only, and nothing is stored."],
    },
    {
      h: "How do you find the first comment on a YouTube video?",
      ordered: true,
      list: [
        "Copy the video's link. Shorts, live replays and unlisted videos all work; private videos do not.",
        "Paste it above and press <b>Find first comment</b>.",
        "Read the label on the result. <b>First comment still visible</b> means the finder read every public top-level comment. <b>Oldest comment we could reach</b> means the video has too many comments to read in full.",
      ],
      after: ["YouTube itself has no oldest-first sort. As of December 2026, YouTube's help pages describe only two sorts on the watch page, Top comments and Newest first, and the same two, Top and Newest, in YouTube Studio. That is why finding the first comment by scrolling is impractical on anything but a small video."],
    },
    {
      h: "How does the first comment finder work out the first comment?",
      p: ["The first comment finder reads a video's top-level comments from the official YouTube Data API, newest first, and sorts them by the time each one was posted:"],
      ordered: true,
      list: [
        "The finder asks the API's commentThreads list for the video's comments in time order, newest first, 100 per page.",
        "The finder keeps reading pages until it reaches the oldest comment or has read 2,000 top-level comments, whichever comes first.",
        "The finder sorts those comments from oldest to newest. The oldest is the result, and the next nine fill the earliest-ten table.",
        "The timing is the comment's posting time minus the video's publish time, shown in minutes under an hour, hours up to 48 hours, days up to two years and years after that.",
      ],
      after: [
        "Replies are not counted, because a reply cannot come before the comment it answers. A pinned comment is left out when the video has more comments than the finder can read, because YouTube puts the pinned comment at the top of the newest-first list whatever its age, so it is not part of the newest 2,000.",
        "Results for the same video are cached for up to 6 hours, so a comment posted in the last few hours may not appear yet. That does not change the first comment on a video that already has one.",
      ],
    },
    {
      h: "Why is the true first comment sometimes impossible to find?",
      p: ["The true first comment on a YouTube video cannot be found when the video has more comments than anyone can read back through, or when the first comment no longer exists in public. Both limits apply to every tool that uses YouTube's API, so be wary of any tool that promises the first comment on every video:"],
      list: [
        "<b>Reading depth.</b> YouTube's API returns comments newest first, at most 100 per page, and the finder reads back through up to 2,000 top-level comments. On a video with hundreds of thousands of comments, the first one is far beyond that, so the result is the oldest of the newest 2,000, and the page says so.",
        "<b>Missing comments.</b> The API returns published comments only. Deleted comments, comments a channel holds for review, comments flagged as likely spam and comments removed for breaking YouTube's rules are never returned. If the real first comment was removed, nobody outside YouTube can see it any more.",
      ],
      table: {
        head: ["Example video (checked December 22, 2026)", "What the finder read"],
        rows: [
          ["\"Me at the zoo\", uploaded April 24, 2005, with 10,642,418 comments reported by YouTube", "The newest 2,000 top-level comments, which covered only December 16 to 22, 2026. The result is labelled <b>Oldest comment we could reach</b>, and a pinned comment from 2020 is left out."],
        ],
      },
      after: ["For a video with fewer than 2,000 top-level comments, the answer is complete: it is the earliest public comment that still exists. The comment count YouTube shows includes replies, so a video showing more than 2,000 comments can still give a complete answer if many of them are replies. Posting times are when the comment was first written, even if it was edited later."],
    },
    {
      h: "What do creators use the first comment finder for?",
      list: [
        "<b>Thank your earliest viewers.</b> The first people to comment are often regular viewers who watch new uploads quickly. Pinning or replying to them costs nothing.",
        "<b>See how fast your audience arrives.</b> A first comment within a minute of upload suggests some subscribers watch new uploads as soon as they go live. A first comment hours later suggests the early views came slowly, or that early viewers watched without commenting.",
        "<b>Settle a \"first!\" argument</b> or check a first-commenter giveaway fairly, with timestamps. For a random giveaway draw from all comments, use the <a href=\"../youtube-comment-picker/\">YouTube comment picker</a>.",
      ],
      after: [
        "To search the rest of the comments by keyword or username, use the <a href=\"../youtube-comment-search/\">YouTube comment search</a>. To keep a copy of the whole comment section, use the <a href=\"../youtube-comment-exporter/\">YouTube comment exporter</a>.",
      ],
    },
  ],
  faq: [
    ["How do I find the first comment on a YouTube video?", "Paste the video link into the first comment finder above. The finder reads the comments newest first, up to 2,000 top-level comments, and shows the oldest one still visible along with the earliest ten."],
    ["Is this the very first comment ever posted?", "If the result says \"First comment still visible\", it is the earliest public comment that still exists. If it says \"Oldest comment we could reach\", the video has more comments than can be read, so an earlier one exists."],
    ["Why does YouTube not let me sort comments oldest first?", "YouTube only offers Top comments and Newest first on the watch page, and Top and Newest in YouTube Studio. The finder reads newest first and sorts the comments oldest first for you."],
    ["Does it work on Shorts?", "Yes. Paste the Shorts link like any other video."],
    ["Can it find deleted first comments?", "No. Deleted comments, comments held for review and likely spam are never returned by YouTube's API, so nobody outside YouTube can see them."],
    ["Does a reply count as the first comment?", "No. The finder looks at top-level comments only, because a reply always comes after the comment it answers."],
    ["What does \"minutes after upload\" mean?", "It is the time between when the video was published and when the comment was posted. Premieres and scheduled videos count from their publish time."],
    ["Is it free?", "Yes. The first comment finder is free, with no account and no sign-up. It reads public comments only."],
  ],
};
