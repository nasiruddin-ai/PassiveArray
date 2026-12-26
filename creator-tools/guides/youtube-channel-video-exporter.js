// Long-form guide for /creator-tools/youtube-channel-video-exporter/. Matches COMPUTE["youtube-channel-video-exporter"]:
// action "channelvideos" (channelVideos() in lib/youtube.js: the channel's uploads playlist via playlistItems, then
// videos.list; newest 50/100/200 public uploads, cap 200, results cached 6 hours) and a CSV with title, url,
// published_at, length_seconds, views, likes, comments, tags, description (description cut at 5,000 characters;
// likes/comments blank when the API omits them; cells starting with = + - @ get a leading apostrophe).
// The on-page table shows the newest 50; the CSV download needs a free account (downloadNeedsAccount).
// YouTube Terms of Service (effective 5 January 2022) checked 23 December 2026 for the download restriction.
module.exports = {
  seoTitle: "YouTube Channel Video Exporter: Export Videos to CSV | Passive Array",
  seoDescription: "Free tool to export a YouTube channel's videos to CSV: titles, links, publish dates, views, likes, comments, lengths, tags and descriptions for up to 200 videos.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube channel video exporter export?",
      p: ["The Passive Array YouTube channel video exporter is a free tool that copies the newest 50, 100 or 200 public videos of any YouTube channel into a CSV file, one row per video, read from the official YouTube Data API. The CSV has nine columns:"],
      table: {
        head: ["Column", "What it holds"],
        rows: [
          ["title", "The video title"],
          ["url", "The watch link"],
          ["published_at", "When the video went public, in UTC"],
          ["length_seconds", "The video's length in seconds"],
          ["views", "Public view count when the data was read"],
          ["likes, comments", "Public counts when the data was read; blank where likes are hidden or comments are turned off"],
          ["tags", "The video's tags, which viewers do not see on the watch page, comma separated"],
          ["description", "The full description, up to 5,000 characters"],
        ],
      },
      after: ["Before you download, the page also shows the total and average views of the videos read, the most viewed video, how many of them have tags, and a table of the newest 50 with date, length, views, likes and comments."],
    },
    {
      h: "How do you export a YouTube channel's videos to CSV?",
      ordered: true,
      list: [
        "Paste the channel's link or @handle.",
        "Choose the newest 50, 100 or 200 videos and press <b>List videos</b>.",
        "Check the table, then press the CSV button (for example <b>Download all 50 as CSV</b>). The table is free without an account; the download needs a free account, and you come straight back to your result.",
        "Open the file in Excel or Google Sheets. It is named after the channel's handle, for example <b>channelname-videos.csv</b>.",
      ],
    },
    {
      h: "How many videos can you export from one YouTube channel?",
      p: ["The YouTube channel video exporter reads at most the newest 200 public uploads of a channel. If the channel has more videos than the number you chose, the result says so, and you can pick a larger number up to 200."],
      after: ["The on-page table shows the newest 50 videos; the CSV always has every video read. Videos older than the newest 200 are not included, so the exporter is not a full archive of a large channel."],
    },
    {
      h: "What can you do with the exported CSV?",
      p: ["The exported CSV turns a YouTube channel's titles, numbers, tags and descriptions into one sheet you can sort and filter, which is useful for three jobs:"],
      list: [
        "<b>A backup of your own metadata.</b> Titles, descriptions and tags in one file, before you change them in bulk or hand the channel to someone.",
        "<b>Competitor research.</b> Sort the sheet by views to see which topics and title shapes carry a channel. Filter <b>length_seconds</b> to 180 or less to separate likely Shorts from long videos, since YouTube treats square or vertical videos up to 3 minutes uploaded from 15 October 2024 as Shorts (60 seconds before that). The <a href=\"../../blog/youtube-competitor-analysis/\">YouTube competitor analysis guide</a> walks through it.",
        "<b>An audit.</b> Find videos with no tags, short descriptions or missing chapters in one pass. The <a href=\"../../blog/how-to-audit-a-youtube-channel/\">YouTube channel audit guide</a> lists what to check.",
      ],
      after: ["For when a channel publishes rather than what it publishes, use the <a href=\"../youtube-upload-schedule-checker/\">upload schedule checker</a>, which reads the same uploads list."],
    },
    {
      h: "What does the channel video exporter not include?",
      p: ["The YouTube channel video exporter reads public data only, so these are not in the CSV:"],
      list: [
        "<b>Private and unlisted videos.</b> They are not in a channel's public uploads list.",
        "<b>YouTube Studio analytics.</b> Watch time, impressions, click-through rate and revenue are visible only to the channel owner in YouTube Studio.",
        "<b>The video files.</b> The exporter copies text and numbers about each video, not the video itself.",
        "<b>Live counts to the second.</b> The exporter keeps each channel's result for up to 6 hours, so views, likes and comments can be a few hours old.",
      ],
      after: ["One formatting detail: a title, tag or description that starts with =, +, - or @ gets an apostrophe in front, so Excel and Google Sheets show it as text instead of running it as a formula."],
    },
  ],
  faq: [
    ["Can I export all videos from a YouTube channel?", "Up to the newest 200 public videos. Each row has the title, link, publish date, length, views, likes, comments, tags and description."],
    ["Does the export include YouTube Shorts?", "Yes. Shorts are public uploads, so they appear in the same CSV as long videos. There is no Shorts column, because the YouTube Data API does not label Shorts; filter length_seconds to 180 or less to find likely Shorts, and check the video shape, since a horizontal video under 3 minutes is not a Short."],
    ["Does it download the video files?", "No. The exporter copies text and numbers about the videos, not the videos. YouTube's Terms of Service do not allow downloading content unless YouTube expressly allows it or gives written permission."],
    ["Can I export another channel's videos?", "Yes. Everything exported is public data that anyone can see on the channel, read through the official YouTube Data API and collected into one file."],
    ["How up to date are the view counts?", "The counts are read from the YouTube Data API and kept for up to 6 hours, so they can be a few hours behind the watch page."],
    ["Why do I need an account to download?", "The table on the page is free without one. The CSV download asks for a free account, which takes a few seconds, and you come straight back to your result."],
  ],
};
