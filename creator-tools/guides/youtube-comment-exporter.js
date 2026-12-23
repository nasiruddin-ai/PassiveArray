// Guide and FAQ for /creator-tools/youtube-comment-exporter/. Merged into tools.js by build-tools.js.
// Facts checked against creator-tools/lib/youtube.js getComments (commentThreads.list, 100 per page,
// up to 2,000 top-level, up to 5 inline replies, textFormat plainText, results cached 6 hours per video,
// order and limit) and COMPUTE["youtube-comment-exporter"] / commentsCsv / csvCell in public/shared.js.
// API facts from developers.google.com/youtube/v3/docs/commentThreads(/list), checked December 2026.
module.exports = {
  seoTitle: "YouTube Comment Exporter: Download Comments to CSV Free | Passive Array",
  seoDescription: "Export YouTube comments to CSV for Excel or Google Sheets: author, comment text, likes, replies, date and a link to each comment. Free with a free account.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube Comment Exporter show?",
      p: ["The Passive Array YouTube Comment Exporter is a free tool that reads the public comments on a YouTube video or Short through the official YouTube Data API and gives you three things: a summary, a table of the first 50 comments, and a CSV file of every comment it read. The summary shows:"],
      list: [
        "<b>Comments exported</b>, split into top-level comments and replies included (up to 5 per comment).",
        "<b>The comment count YouTube reports</b> under the video, which includes every reply, so you can see how much the export covers.",
        "<b>Unique commenters</b>, counted by channel.",
        "<b>The most liked comment</b> and who wrote it.",
        "<b>The sort order</b> you chose: Top comments or Newest first.",
      ],
      after: ["Viewing the table needs no account. Downloading the CSV needs a free Passive Array account. You never connect your own YouTube account, because only public comments are read."],
    },
    {
      h: "What columns are in the YouTube comment CSV?",
      p: ["The YouTube comment CSV has one row per comment or reply, with these 11 columns:"],
      table: {
        head: ["Column", "What it holds"],
        rows: [
          ["comment_id, parent_id", "YouTube's ID for the comment, and for a reply the ID of the comment it answers"],
          ["type", "comment or reply"],
          ["author, author_channel_url", "The commenter's display name and a link to their channel"],
          ["text", "The full comment as plain text, line breaks kept"],
          ["likes, reply_count", "Likes on the comment and how many replies it has in total"],
          ["published_at, updated_at", "When it was posted and last edited, in UTC"],
          ["comment_url", "A link that opens the video with that comment highlighted"],
        ],
      },
      after: ["The CSV starts with a byte-order mark, so Excel shows emoji and accented letters correctly when you double-click the file. Cells that begin with =, +, - or @ get a leading apostrophe, so a spreadsheet never runs a comment as a formula."],
    },
    {
      h: "How do you export YouTube comments to CSV?",
      ordered: true,
      list: [
        "Copy the video link from the address bar or the Share button. Shorts links, youtu.be links and live stream links work too.",
        "Choose the order: <b>Top comments</b> as YouTube ranks them, or <b>Newest first</b>.",
        "Choose how many to read: up to 500, 1,000 (the default) or 2,000 top-level comments. Press <b>Export comments</b>.",
        "Skim the first 50 comments in the table, then press <b>Download</b> for the full CSV.",
        "Open the file in Excel, Google Sheets or Numbers. Filter the type column to <b>comment</b> if you want top-level comments only.",
      ],
    },
    {
      h: "Why can a YouTube comment export be smaller than the comment count?",
      p: [
        "A YouTube comment export can be smaller than the count under the video because that count includes every comment and reply, while the YouTube Data API returns only published comments and a limited number of replies. The gaps apply to every tool built on the API, as of December 2026:",
      ],
      list: [
        "<b>Held and spam comments are left out.</b> The API's commentThreads.list returns published comments by default. Comments held for review or flagged as likely spam can only be listed by the channel owner or someone who manages the channel's comments, and deleted comments are gone.",
        "<b>Replies stop at 5 per comment.</b> Google's API reference says each comment thread contains \"at most 5\" replies. The reply_count column still shows the true total, so you can see which threads were cut.",
        "<b>The limit you choose.</b> The exporter stops at 500, 1,000 or 2,000 top-level comments and says so when the video had more.",
        "<b>Recent comments.</b> Passive Array keeps each read for up to 6 hours, so a comment posted in the last few hours may not be in the export yet.",
      ],
    },
    {
      h: "Should you export Top comments or Newest first?",
      p: [
        "Export <b>Top comments</b> when you want the comments that viewers liked and replied to most, and <b>Newest first</b> when you want the latest reactions or a complete record of a short time window. The choice matters only when the video has more comments than your limit.",
        "On a video with 5,000 top-level comments and a limit of 2,000, Top comments gives the 2,000 that YouTube ranks highest, while Newest first gives the 2,000 most recent. To find the oldest comment instead, use the <a href=\"../youtube-first-comment-finder/\">first comment finder</a>.",
      ],
    },
    {
      h: "What do people use YouTube comment exports for?",
      list: [
        "Reading <b>questions and requests</b> in one sheet to plan the next video.",
        "Counting how often a product, topic or competitor is mentioned. The <a href=\"../youtube-comment-search/\">comment search</a> finds one word without a spreadsheet.",
        "Keeping a record of the comments on a giveaway, alongside the <a href=\"../youtube-comment-picker/\">YouTube comment picker</a>.",
        "Checking whether comments look real before paying for a sponsorship, together with the <a href=\"../youtube-engagement-rate-calculator/\">engagement rate calculator</a>.",
      ],
      after: ["For a summary without a spreadsheet, the <a href=\"../youtube-comment-analyzer/\">comment analyzer</a> reads the same comments and shows when viewers comment, the questions nobody answered, the reply rate, top commenters and the words that come up most."],
    },
    {
      h: "What does the YouTube Comment Exporter not do?",
      p: ["The YouTube Comment Exporter reads one public video at a time, so these jobs need another route:"],
      list: [
        "<b>Several videos at once.</b> The <a href=\"../youtube-comment-audit/\">YouTube comment audit</a> reads the newest comments on a channel's latest 5 or 10 videos.",
        "<b>Live chat.</b> Messages typed in a stream's live chat are not comments, so they are not in the export. Comments posted under the stream are.",
        "<b>Full reply threads.</b> Only the first 5 replies under each comment come through the API.",
        "<b>Private videos or videos with comments off.</b> If the creator turned comments off, there is nothing to export and the tool says so.",
      ],
      after: ["Comments are personal data written by other people. Use exports for your own analysis, and do not republish names and comments without a good reason."],
    },
  ],
  faq: [
    ["Can I export comments from any YouTube video?", "Any public video or Short with comments turned on. If the creator has turned comments off, there is nothing to export and the tool says so."],
    ["How many comments can I export?", "Up to 2,000 top-level comments per export, plus up to 5 replies under each one."],
    ["Do I need an account?", "You can see the comments without one. Downloading the CSV needs a free Passive Array account, which takes a few seconds, and you come straight back to your results. You never connect your YouTube account: only public comments are read, through Passive Array's own API key."],
    ["Why are some replies missing?", "The YouTube Data API includes at most 5 replies with each comment. The reply_count column still shows how many replies a comment really has."],
    ["Can I export comments to Excel?", "Yes. The CSV opens directly in Excel, Google Sheets and Numbers, with emoji and accents intact."],
    ["What time zone are the dates in?", "UTC. The published_at and updated_at columns use the ISO format YouTube returns, for example 2026-12-01T14:05:00Z, which Excel and Google Sheets can convert to your own time zone."],
    ["Can I export comments from a Short or a live stream?", "Yes. Paste the Shorts link or the stream link. For a stream you get the comments posted under it, not the live chat messages."],
  ],
};
