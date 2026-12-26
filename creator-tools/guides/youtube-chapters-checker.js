// Long-form guide for /creator-tools/youtube-chapters-checker/. Matches COMPUTE["youtube-chapters-checker"]:
// rules from YouTube Help 9884579 (first 00:00, at least three ascending timestamps, chapters at least 10 seconds).
// The checker also flags lines with no title, times at or past the video length and minutes or seconds above 59;
// the cleaned list is sorted, adds "00:00 Intro" if the first time is not 0, and uses h:mm:ss when anything passes an hour.
module.exports = {
  seoTitle: "YouTube Chapters Checker: Why Chapters Are Not Showing | Passive Array",
  seoDescription: "Free YouTube chapters checker. Paste your description to see whether your timestamps become chapters, which rule they break, and get a clean list to copy back.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube Chapters Checker show?",
      p: ["The Passive Array YouTube Chapters Checker is a free tool, with no sign-up, that reads a pasted YouTube description or timestamp list and tells you whether YouTube will turn it into chapters. It runs in your browser, so nothing you paste is sent anywhere. For each check you get:"],
      table: {
        head: ["Part of the result", "What it tells you"],
        rows: [
          ["Verdict", "\"Chapters will work\" with the chapter count, or \"Chapters will not show\" with the number of problems"],
          ["Chapter table", "Every chapter's start time, title, length and an OK or problem label"],
          ["Problem list", "Each broken rule, with the line number or timestamp it is on"],
          ["Cleaned list", "The chapters sorted by time, in the 00:00 form (0:00:00 when the video passes an hour), ready to copy back into the description"],
        ],
      },
      after: ["The checker reads every line that starts or ends with a time like 1:30 or 1:02:15, with or without brackets. Other lines in the description, such as links and hashtags, are ignored, as they are by YouTube."],
    },
    {
      h: "How do you check your YouTube chapters?",
      ordered: true,
      list: [
        "Copy the video description from YouTube Studio, or just your list of timestamps and titles.",
        "Paste it into the checker, add the video length if you know it, and press Check chapters. The length lets the checker measure the last chapter.",
        "Fix anything flagged, or copy the cleaned list, then paste it back into the description in YouTube Studio and save.",
      ],
    },
    {
      h: "What are YouTube's rules for chapters?",
      p: ["YouTube chapters need a first timestamp of 00:00, at least three timestamps in ascending order and a minimum chapter length of 10 seconds, according to YouTube Help's \"Video chapters\" page (as of December 2026). The YouTube Chapters Checker tests each rule:"],
      table: {
        head: ["Rule", "From YouTube Help"],
        rows: [
          ["Start at zero", "\"Make sure that the first timestamp you list starts with 00:00.\""],
          ["Three or more", "\"Your video should have at least three timestamps listed in ascending order.\""],
          ["In order", "Ascending order: the checker flags any timestamp that is not later than the one before it"],
          ["10 seconds minimum", "\"The minimum length for video chapters is 10 seconds.\""],
        ],
      },
      after: ["To add chapters, YouTube Help says to sign in to YouTube Studio, select Content, click the video, add a list of timestamps and titles in the Description and click Save."],
    },
    {
      h: "Why are YouTube chapters not showing?",
      p: ["YouTube chapters usually fail to show because the timestamp list breaks one of YouTube's three rules, or because the channel or video is not eligible for chapters. The common causes:"],
      list: [
        "<b>The list does not start at 00:00.</b> The most common cause. Add a first line like 00:00 Intro.",
        "<b>Fewer than three timestamps</b>, or two that are out of order.",
        "<b>A chapter under 10 seconds</b>, often a last chapter too close to the end of the video. Add the video length to the checker to catch it.",
        "<b>Chapters are not available on the channel yet.</b> YouTube Help says to apply for access to Advanced features if you do not have chapters. Advanced features come with enough channel history, or with video or ID verification.",
        "<b>Active strikes or content that may be inappropriate for some viewers.</b> YouTube Help says the video chapters feature is not available in those cases.",
      ],
      after: ["The checker can only test the first three causes, the ones in the text. If the list passes and chapters still do not show, check the channel's access to Advanced features and its strikes in YouTube Studio."],
    },
    {
      h: "What else does the checker flag beyond YouTube's rules?",
      p: ["The YouTube Chapters Checker also flags three mistakes that YouTube Help does not list as rules but that break or spoil a chapter list:"],
      list: [
        "<b>A time with no title.</b> A line such as \"04:30\" on its own gives a chapter with no name.",
        "<b>A time at or after the end of the video</b>, when you enter the video length.",
        "<b>An impossible time</b>, with a minutes or seconds value above 59, such as 1:75.",
      ],
      after: ["The cleaned list puts the times in order, adds \"00:00 Intro\" if the first time is not zero and switches to the 1:02:15 form when the video runs past an hour. It does not move or shorten chapters for you, so check the times before you paste it back."],
    },
    {
      h: "Do your own chapters replace YouTube's automatic chapters?",
      p: [
        "Yes. YouTube Help says adding your own timestamps overrides automatic video chapters. Automatic chapters are switched on by default for new uploads, but not every video is eligible for them, and not every eligible video gets them.",
        "To turn automatic chapters off for one video, open its Show more section in YouTube Studio and untick \"Allow automatic chapters\". To turn them off for all new uploads, go to Settings, Upload defaults, Advanced settings and untick \"Allow automatic chapters (when available and eligible)\".",
      ],
    },
    {
      h: "Do YouTube chapters show up in Google Search?",
      p: [
        "YouTube chapters can show in Google Search as key moments. Google Search Central's video guidelines say Google will \"prioritize key moments set by you, either through structured data or the YouTube description\", and that for a video hosted on YouTube \"you can specify the exact timestamps and labels in the video description on YouTube.\"",
        "Google can also detect key moments on its own, and it decides whether to show them, so a valid chapter list is no guarantee. The guide to <a href=\"../../blog/how-to-rank-youtube-videos-on-google/\">ranking YouTube videos on Google</a> covers the rest.",
      ],
    },
    {
      h: "How do you write chapter titles that help viewers?",
      p: [
        "Chapter titles show on the progress bar and let viewers jump to what they came for, so short, specific titles work best: \"Flights\" or \"Where to sleep\" rather than \"Part 2\". This is our advice, not a YouTube rule.",
        "For a link that starts at one moment instead of a full chapter list, use the <a href=\"../youtube-timestamp-link-generator/\">timestamp link generator</a> or read <a href=\"../../blog/youtube-timestamp-link/\">how to link to a specific time in a YouTube video</a>. To check the rest of the description, title and tags, run the <a href=\"../youtube-video-seo-checker/\">video SEO checker</a>.",
      ],
    },
    {
      h: "What does the YouTube Chapters Checker not check?",
      p: ["The YouTube Chapters Checker sees only the text you paste, so it cannot tell you:"],
      list: [
        "<b>Whether your channel has chapters.</b> Access to Advanced features, active strikes and content limits are only visible in YouTube Studio.",
        "<b>What the live video shows.</b> The checker does not read your video on YouTube, so save the description and look at the progress bar there.",
        "<b>The last chapter's length</b>, unless you enter the video length.",
      ],
    },
  ],
  faq: [
    ["Why are my YouTube chapters not showing?", "Usually because the first timestamp is not 00:00, there are fewer than three timestamps, they are out of order, or one chapter is shorter than 10 seconds. Paste the description into the checker to see which. If the list passes, check that chapters are available on your channel: YouTube Help says to apply for access to Advanced features, and channels with active strikes do not get chapters."],
    ["Do YouTube chapters have to start at 0:00?", "Yes. YouTube Help says the first timestamp you list must start with 00:00."],
    ["How many chapters do I need?", "At least three, in ascending order, according to YouTube Help. Each chapter must be at least 10 seconds long."],
    ["Can I have chapters and automatic chapters at the same time?", "No. YouTube Help says adding your own timestamps overrides automatic video chapters. You can also turn automatic chapters off for a video or in Upload defaults."],
    ["Does the format matter, 0:00 or 00:00?", "YouTube Help's wording is 00:00. The checker reads both. Its cleaned list uses the 00:00 form, so it matches Help exactly, or 0:00:00 when the video runs past an hour."],
    ["How do I write timestamps for a video longer than an hour?", "Write hours, minutes and seconds, such as 1:02:15. The checker reads that form, and its cleaned list uses it for every chapter when the video runs past an hour."],
    ["Is the YouTube Chapters Checker free?", "Yes. The checker is free, needs no account and runs in your browser, so nothing you paste is sent anywhere."],
  ],
};
