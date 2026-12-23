// Long-form guide for /creator-tools/youtube-upload-schedule-checker/. Matches COMPUTE["youtube-upload-schedule-checker"]
// in public/shared.js and channelVideos() in lib/youtube.js: publish times (snippet.publishedAt) of the newest 100 public
// uploads, grouped by weekday and hour (getDay/getHours) in the browser's time zone; ties go to the first day (Sunday first)
// or the earliest hour; uploads per week = (uploads - 1) / days between oldest and newest x 7; Shorts-length = 1 to 180 seconds;
// fewer than 3 uploads shows no pattern; results are cached for 6 hours.
module.exports = {
  seoTitle: "YouTube Upload Schedule Checker: When Does a Channel Post? | Passive Array",
  seoDescription: "Free tool to see when any YouTube channel uploads: its most common days and hours in your time zone, uploads per week and the share of Shorts.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube upload schedule checker show?",
      p: ["The Passive Array YouTube upload schedule checker is a free tool, with no sign-up, that reads the publish times of any channel's newest 100 public uploads and shows when that channel publishes, in your own time zone:"],
      table: {
        head: ["Figure", "How it is worked out"],
        rows: [
          ["Most common upload day", "The weekday with the most of the uploads read, with a bar for each of the 7 days"],
          ["Most common hour", "The clock hour with the most uploads, plus a table of the top 6 hours"],
          ["Uploads per week", "The uploads after the oldest one, divided by the weeks between the oldest and newest upload read"],
          ["Shorts-length uploads", "Videos of 3 minutes or less, counted by length"],
          ["Latest upload", "The date of the newest public upload"],
        ],
      },
      after: ["It works on any public channel: a competitor, a channel you collaborate with, or your own. The checker shows when a channel publishes, not when its viewers watch."],
    },
    {
      h: "How do you check when a YouTube channel uploads?",
      ordered: true,
      list: [
        "Paste the channel's link or @handle into the checker and press <b>Check schedule</b>.",
        "Read the most common upload day and hour at the top. The time zone it uses is named next to the hour.",
        "Look at the weekday bars and the hour table to see how regular the schedule is. One tall bar means a fixed day; even bars mean the channel posts any day.",
      ],
    },
    {
      h: "How does the checker work out a channel's schedule?",
      p: [
        "The upload schedule checker reads the channel's public uploads list from the YouTube Data API, newest first, and uses each video's publish time. YouTube's API documentation describes that field as \"the date and time that the video was published\", so a video uploaded early and scheduled to go public later counts at the moment it went public, which is the time that matters for a schedule.",
        "Each publish time is converted to your browser's time zone, then counted by weekday and by clock hour. An hour of 3 PM means between 3:00 and 3:59 PM. If two days tie, the checker shows the one that comes first in the week, starting on Sunday; if two hours tie, it shows the earlier one.",
        "<b>Uploads per week = (uploads read - 1) / days between the oldest and newest upload x 7</b>",
        "The checker needs at least 3 public uploads to show a pattern. Results are kept for up to 6 hours, so a video published in the last few hours may not be counted yet.",
      ],
    },
    {
      h: "Worked example: reading a result",
      p: ["Say the checker reads 100 uploads from a channel, the oldest published 198 days before the newest, and 30 of them went public on a Thursday, most often in the 3 PM hour in your time zone. The result would read:"],
      table: {
        head: ["Figure", "Result"],
        rows: [
          ["Most common upload day", "Thursday: 30 of the last 100 uploads, most often around 3 PM"],
          ["Uploads per week", "99 / 198 x 7 = 3.5"],
          ["Shorts-length uploads", "For example, 40 of 100"],
        ],
      },
      after: ["30 of 100 on one day is a clear habit, since an even spread would be about 14 a day. 3.5 uploads a week with 40 Shorts-length videos suggests a channel that mixes Shorts with long videos rather than posting one long video a week. These figures are an illustration, not a real channel."],
    },
    {
      h: "How does the checker count YouTube Shorts?",
      p: [
        "The checker counts a video as Shorts-length when it runs 3 minutes (180 seconds) or less, because YouTube's public data does not say whether a video is a Short. YouTube Help says Shorts can be up to 3 minutes long, with a square or vertical aspect ratio, for videos uploaded on or after October 15, 2024.",
        "A length test can be wrong in two ways. A horizontal video of 3 minutes or less is counted, although it is a regular video. A video of 1 to 3 minutes uploaded before October 15, 2024 is also counted, although Shorts were limited to 60 seconds then. Treat the Shorts figure as an estimate of the channel's mix, not an exact count.",
      ],
    },
    {
      h: "Does a channel's upload schedule tell you the best time to post?",
      p: [
        "No. A channel's upload schedule shows when that channel publishes, not when its viewers are watching, and the two match only if the channel chose its times well.",
        "Your own best time is in YouTube Studio: open Analytics, then Audience, and find the report \"When your viewers are on YouTube\". YouTube Help says it \"shows you when your viewers are online across YouTube in the last 28 days\". Only the channel owner can see it. Our guide to the <a href=\"../../blog/best-time-to-post-on-youtube/\">best time to post on YouTube</a> explains how to read it.",
      ],
    },
    {
      h: "How can you use a competitor's upload schedule?",
      list: [
        "<b>Look for consistency.</b> A channel that posts on the same two days every week has trained its viewers to expect it.",
        "<b>Compare a few channels.</b> If several channels in your niche publish on the same day, that tells you when the audience is used to new videos. The <a href=\"../youtube-channel-comparison/\">channel comparison tool</a> puts their numbers side by side.",
        "<b>Go further.</b> Export the same videos with the <a href=\"../youtube-channel-video-exporter/\">channel video exporter</a> to see which of them performed.",
      ],
      after: ["This is our advice, not a YouTube rule."],
    },
    {
      h: "What does the upload schedule checker not account for?",
      p: ["The YouTube upload schedule checker sees only the publish times of public uploads, so keep these limits in mind:"],
      list: [
        "<b>Only public videos.</b> Private, unlisted and deleted videos are not in the public uploads list, so a video the channel later hid is not counted.",
        "<b>Only the newest 100.</b> A channel that changed its schedule recently can show a mix of the old and new pattern. A channel with fewer than 100 public uploads is read in full.",
        "<b>Live streams and premieres count too.</b> They are in the same uploads list, at the publish time the YouTube Data API reports for them, so a channel that streams at night can show night hours.",
        "<b>Daylight saving time.</b> If the channel's country and yours change clocks on different dates, the same upload slot can show one hour apart for part of the year.",
      ],
    },
  ],
  faq: [
    ["How can I see when a YouTube channel uploads?", "Paste the channel into the checker. It reads the publish times of the channel's newest 100 public uploads and shows the days and hours they went public, in your time zone."],
    ["What time zone are the times in?", "Your browser's time zone, named next to the most common hour. The same channel shows different hours to someone in another country."],
    ["Does this tell me the best time to post?", "No. The checker shows another channel's habit. Your best time depends on when your own viewers are online, which YouTube Studio shows under Analytics, Audience, in the report \"When your viewers are on YouTube\"."],
    ["How are Shorts counted?", "By length: videos of 3 minutes or less are counted as Shorts-length. YouTube's public data does not say whether a video is a Short, so a short horizontal video is counted too."],
    ["How many videos does the checker read?", "The newest 100 public uploads, or all of them if the channel has fewer. With fewer than 3 public uploads there is no pattern to show."],
    ["Are live streams and premieres counted?", "Yes. Past live streams and premieres in the channel's public uploads list are counted at the publish time the YouTube Data API reports for them."],
    ["Is the YouTube upload schedule checker free?", "Yes. The checker is free and needs no account. It reads only public data from the YouTube Data API."],
  ],
};
