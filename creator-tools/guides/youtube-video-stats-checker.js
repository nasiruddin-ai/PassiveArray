// Long-form guide for /creator-tools/youtube-video-stats-checker/. Matches COMPUTE["youtube-video-stats-checker"]:
// snippet.publishedAt shown in the browser's time zone and UTC, plus statistics (action "videodetails").
module.exports = {
  seoTitle: "YouTube Video Upload Date & Stats Checker (Exact Time) | Passive Array",
  seoDescription: "Free tool to see the exact upload date and time of any YouTube video in your time zone, plus live views, likes, comments and views per day.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube video stats checker show?",
      p: ["The Passive Array YouTube video stats checker is a free tool, with no sign-up, that reads a public or unlisted video's data from the YouTube Data API and shows when the video was published, how old it is and how it is performing:"],
      table: {
        head: ["Result", "What it shows"],
        rows: [
          ["Published", "The day, date and time to the second, in your device's time zone (named under the time), with the video title and channel"],
          ["Published (UTC)", "The same moment in UTC"],
          ["Live stream started", "Live streams only: when the stream started, or its scheduled start if it has not started yet"],
          ["Age", "In hours under 1 day, days under 60 days, months under 2 years, then years"],
          ["Views, likes, comments", "The counts the YouTube Data API reports. Likes show as Hidden when the creator hides the count; comments show as Turned off when the creator has disabled them"],
          ["Views per day", "Views divided by the video's age in days"],
          ["Like rate", "Likes divided by views, as a percentage"],
          ["Length", "Hours, minutes and seconds, marked \"may be a Short\" at 3 minutes or less"],
          ["Quality, captions, made for kids, embedding", "HD or SD, whether captions have been uploaded, the made-for-kids setting, and whether the video can be embedded on other sites"],
        ],
      },
    },
    {
      h: "How do you see the exact upload date and time of a YouTube video?",
      p: ["YouTube's watch page shows a date, or a relative time such as \"3 days ago\", but not the time of day. The YouTube video stats checker shows the exact publish time in three steps:"],
      ordered: true,
      list: [
        "Copy the video's link. Watch links, youtu.be links, Shorts links, live links and the 11-character video ID all work.",
        "Paste it and press Check video.",
        "Read the top line: the exact publish date and time in your own time zone. The UTC time is in the first row underneath.",
      ],
      after: ["The time comes from the publish timestamp YouTube stores for every video (<code>snippet.publishedAt</code>), which the YouTube Data API returns to the second."],
    },
    {
      h: "Is the publish time the same as the upload time?",
      p: ["The publish time and the upload time are the same only when a video goes public straight after upload. YouTube's Data API documentation defines the timestamp as \"the date and time that the video was published\", so for a video made public later, the checker shows when it went public:"],
      table: {
        head: ["Type of video", "What the time shows"],
        rows: [
          ["Published straight after upload", "When it went public, close to the upload time"],
          ["Uploaded as private or scheduled, made public later", "The moment it went public, not when the file was uploaded"],
          ["Premiere", "When it went public, not when the file was uploaded"],
          ["Unlisted, private or members-only, never made public", "The upload time: YouTube's documentation says a video that has never been published shows its creation or upload time"],
          ["Live stream", "The publish time, plus a separate Live stream started row with the time the stream actually began"],
        ],
      },
    },
    {
      h: "How are views per day and like rate worked out?",
      p: [
        "Views per day is total views divided by the video's age in days, and like rate is likes divided by views, times 100:",
        "<b>Views per day = views / age in days</b><br><b>Like rate = likes / views x 100</b>",
        "Example with made-up numbers: a video published 200 days ago with 50,000 views and 2,000 likes averages 250 views per day and has a 4.00% like rate.",
        "Views per day is an average over the video's whole life. A new video's first days are usually far above its long-run average, so compare videos of a similar age. For a video less than an hour old, the checker counts the age as one hour.",
        "Like rate leaves out comments. For the likes-plus-comments engagement rate and 2026 benchmarks, see <a href=\"../../blog/youtube-engagement-rate-benchmarks/\">what a good YouTube engagement rate is</a>.",
      ],
    },
    {
      h: "What can the YouTube video stats checker not show?",
      p: ["The YouTube video stats checker reads only the public data of a video, so these numbers are out of reach:"],
      list: [
        "<b>Dislikes.</b> YouTube made dislike counts private on November 10, 2021. Creators still see their exact dislike count in YouTube Studio; a dislike number from any other site is an estimate.",
        "<b>Watch time, impressions, click-through rate and retention.</b> Only the channel owner sees these, in YouTube Studio.",
        "<b>Private videos.</b> Only the owner can read a private video, so the checker returns \"Video not found, or it is private.\"",
        "<b>Whether a video is a Short.</b> The video data does not say. YouTube Shorts can be up to 3 minutes long for square or vertical videos uploaded from October 15, 2024, so the checker marks any video of 3 minutes or less as \"may be a Short\".",
        "<b>Up-to-the-second counts.</b> The view count from the YouTube Data API can trail the watch page, and YouTube says it \"may temporarily slow down, freeze, or change your metric count, and discard low-quality playbacks.\" Passive Array also keeps each video's data for up to 6 hours, so a repeat check within that time shows the earlier counts.",
      ],
    },
    {
      h: "What to check next on a YouTube video",
      p: ["To see the tags, use the <a href=\"../youtube-tag-extractor/\">tag extractor</a>. To score the title and description, use the <a href=\"../youtube-video-seo-checker/\">video SEO checker</a>. For the conversation under the video, the <a href=\"../youtube-comment-analyzer/\">comment analyzer</a> shows when people comment and which questions have no reply. To see when the channel usually uploads, use the <a href=\"../youtube-upload-schedule-checker/\">upload schedule checker</a>, and for the whole channel, see <a href=\"../../blog/how-to-check-any-youtube-channel-stats/\">how to check any YouTube channel's stats</a>."],
    },
  ],
  faq: [
    ["Why is the date different from what YouTube shows?", "The date can differ by a day because the checker converts YouTube's exact timestamp to your device's time zone, while YouTube shows a rounded date or a relative time such as \"2 years ago\". Near midnight, your local date and the UTC date can fall on different days. The UTC row shows the time without conversion."],
    ["Can I see when a private or unlisted video was uploaded?", "Unlisted videos work if you have the link, and the time shown is the upload time, because YouTube gives the creation or upload time for a video that has never been public. Private videos cannot be read by anyone but the owner."],
    ["Does it show the dislike count?", "No. YouTube made dislike counts private on November 10, 2021, and the YouTube Data API returns them only to the video's owner. Any dislike number from another site is an estimate."],
    ["Is the view count live?", "The view count is the number the YouTube Data API reports, which can trail the watch page, especially in a video's first hours. Passive Array keeps each video's data for up to 6 hours. <a href=\"../../blog/how-youtube-counts-views/\">How YouTube counts views</a> explains why counts stall or drop."],
    ["How do I find when a YouTube Short was uploaded?", "Paste the Shorts link (youtube.com/shorts/...) as it is. The checker reads the video ID from the link and shows the exact publish time, the same as for any other video."],
    ["Do I need to sign in?", "No. The YouTube video stats checker is free, needs no account and works on any public or unlisted video."],
  ],
};
