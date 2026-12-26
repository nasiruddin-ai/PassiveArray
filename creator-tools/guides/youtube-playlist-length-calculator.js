// Long-form guide for /creator-tools/youtube-playlist-length-calculator/. Matches
// COMPUTE["youtube-playlist-length-calculator"]: playlists + playlistItems + videos.list, first 500 videos (action "playlist").
// Speeds shown: 1.25x, 1.5x, 1.75x, 2x (total / speed, rounded to the second by hms()). Live and upcoming videos count as 0 s.
// Worked example (40 videos, 36,000 s) computed with hms(): 8h 0m 0s, 6h 40m 0s, 5h 42m 51s, 5h 0m 0s, average 15m 0s.
module.exports = {
  seoTitle: "YouTube Playlist Length Calculator: Total Run Time | Passive Array",
  seoDescription: "Free YouTube playlist length calculator. Get the total run time of any public playlist, plus how long it takes at 1.25x, 1.5x and 2x speed.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube playlist length calculator show?",
      p: ["The Passive Array YouTube playlist length calculator is a free tool, with no sign-up, that reads the length of every video in a public or unlisted YouTube playlist from the YouTube Data API and adds them up. One paste gives you:"],
      table: {
        head: ["Result", "What it tells you"],
        rows: [
          ["Total length", "The lengths of every available video in the playlist, added up"],
          ["At 1.25x, 1.5x, 1.75x and 2x speed", "How long the playlist takes at each playback speed"],
          ["Average video", "Total length divided by the number of videos counted"],
          ["Longest and shortest video", "The two extremes, with their titles"],
          ["Videos in playlist", "The count YouTube shows, which can include unavailable videos"],
          ["Running total", "A table of every video with where you will be in the playlist after it"],
        ],
      },
      after: ["The YouTube playlist page lists each video's length but leaves the adding up to you, which is slow for a 50-video course. The calculator does it in one step and shows its working."],
    },
    {
      h: "How do you find a YouTube playlist's total length?",
      ordered: true,
      list: [
        "Open the playlist on YouTube and copy its link from the address bar, or use the playlist's Share button in the YouTube app. A link to any video inside the playlist works too, as long as it contains list=. A bare playlist ID (starting with PL) also works.",
        "Paste the link into the calculator and press Calculate length.",
        "Read the total length at the top, the times at faster speeds below it, and the running total beside each video in the table.",
      ],
    },
    {
      h: "How is the playlist length worked out?",
      p: ["The YouTube playlist length calculator adds up the exact length in seconds of each available video, as the YouTube Data API reports it, and divides that total for each speed:"],
      list: [
        "<b>Total length</b> = the sum of every available video's length",
        "<b>Time at a faster speed</b> = total length / speed (for example, total / 1.5)",
        "<b>Average video</b> = total length / number of videos counted",
        "<b>Running total</b> = the lengths of all videos up to and including that one",
      ],
      after: ["Each video's length comes from the contentDetails.duration field of the YouTube Data API, an ISO 8601 duration such as PT14M32S. Times at faster speeds are rounded to the nearest second."],
    },
    {
      h: "Worked example: a 40-video course that runs 10 hours",
      p: ["A course playlist with 40 available videos that add up to exactly 10 hours gives these results:"],
      table: {
        head: ["Result", "Time"],
        rows: [
          ["Total length", "10h 0m 0s"],
          ["At 1.25x speed", "8h 0m 0s"],
          ["At 1.5x speed", "6h 40m 0s"],
          ["At 1.75x speed", "5h 42m 51s"],
          ["At 2x speed", "5h 0m 0s"],
          ["Average video", "15m 0s"],
        ],
      },
      after: ["At 1.5x and one hour a day, that course takes 7 days (6h 40m spread over 7 sittings)."],
    },
    {
      h: "Why are some videos not counted in the total?",
      p: ["Some videos in a YouTube playlist have no length the calculator can read, so they are left out of the total or counted as zero:"],
      list: [
        "<b>Private or deleted videos</b> stay in a playlist as placeholders (\"Private video\", \"Deleted video\") but have no length to read. They are left out and reported as unavailable.",
        "<b>Region-blocked videos</b> may not be readable either, and are then reported as unavailable too.",
        "<b>Live streams in progress and premieres that have not ended</b> have no fixed length yet. They count as 0 seconds, which also pulls the average video down.",
        "<b>Very long playlists</b>: only the first 500 videos are measured, and the result says \"first 500 only\".",
      ],
      after: ["The \"Videos in playlist\" number is the count YouTube shows for the playlist, and it can include those placeholders. That is why it may be higher than the number of videos counted here."],
    },
    {
      h: "How do you plan a course or a binge with the playlist length?",
      p: [
        "Courses and lecture playlists are the most common use: pick a speed, then divide by the time you have each day. At 1.5x, a 12-hour course takes 8 hours.",
        "YouTube's standard speed menu goes up to 2x, which is the fastest speed the calculator shows. YouTube Premium announced speeds up to 4x on mobile on January 22, 2025. For 3x or 4x, divide the total length by 3 or 4.",
        "The running total column tells you where to stop each day: find the video where the running total passes your daily time. To jump back in at an exact point later, make a link with the <a href=\"../youtube-timestamp-link-generator/\">timestamp link generator</a>. For the details of a single video, use the <a href=\"../youtube-video-stats-checker/\">video stats checker</a>.",
      ],
    },
    {
      h: "What does the playlist length calculator not account for?",
      p: ["The YouTube playlist length calculator measures video length only, so the time you actually spend can differ:"],
      list: [
        "<b>Ads.</b> Ads that play before or during videos are not part of a video's length and are not in the total.",
        "<b>What you have already watched.</b> The calculator measures the whole playlist. Use the running total column to see how much is left from the video you are on.",
        "<b>Pauses, rewinds and skipped parts.</b> The total assumes every video is watched once, start to finish.",
        "<b>Playlists over 500 videos.</b> Only the first 500 are measured. A YouTube playlist can hold more than that [SOURCE NEEDED: current official YouTube limit on videos per playlist, widely reported as 5,000].",
      ],
    },
  ],
  faq: [
    ["Does it work with private playlists?", "No. A private playlist is visible only to its owner, and the YouTube Data API cannot read it from a link either. Unlisted playlists work if you have the link."],
    ["Can I measure a Mix or the Watch Later list?", "No. A YouTube Mix changes for every viewer and Watch Later is private to your account, so neither can be read from a link. Save the videos to a normal playlist first, then measure that."],
    ["Why is the total different from adding up the times on YouTube?", "The usual reasons are unavailable videos, which are left out here, and rounding: YouTube shows minutes and seconds for each video, while the calculator adds the exact second counts."],
    ["Is there a limit on playlist size?", "Yes. The calculator measures the first 500 videos of a playlist. That covers nearly every course and series; for longer playlists the result notes that it stopped at 500."],
    ["How long is a playlist at 2x speed?", "Exactly half its total length: a 10-hour playlist takes 5 hours at 2x. The calculator shows 1.25x, 1.5x, 1.75x and 2x for every playlist."],
    ["Can I measure all of a channel's uploads?", "Yes, up to the first 500 videos. Every channel has an uploads playlist whose ID starts with UU. Find it with the <a href=\"../youtube-channel-id-finder/\">channel ID finder</a> and paste it here."],
  ],
};
