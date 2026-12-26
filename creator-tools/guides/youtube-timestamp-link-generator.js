// Long-form guide for /creator-tools/youtube-timestamp-link-generator/. Merged into tools.js by build-tools.js.
// Matches COMPUTE["youtube-timestamp-link-generator"] in public/shared.js: watch link with &t=<s>s,
// youtu.be link with ?t=<s>, embed with ?start=<s>. Shorts links are refused. Runs in the browser.
// secondsFrom() reads 90, 90s, 1:30, 1:02:15, 1m30s and 1h2m15s; a minutes or seconds place over 59 is refused.
// Keep consistent with the blog post youtube-timestamp-link (Share button, mobile toggle, chapter rules, end parameter).
module.exports = {
  seoTitle: "YouTube Timestamp Link Generator: Start at Any Time | Passive Array",
  seoDescription: "Free YouTube timestamp link generator. Make a link that starts a video at any moment, plus the short link and embed code. Works with 1:30, 1:02:15 or seconds.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube timestamp link generator make?",
      p: ["The Passive Array YouTube timestamp link generator is a free tool, with no sign-up, that turns a YouTube video link and a start time into four ready-to-copy outputs. For a start time of 1:30 (90 seconds) it returns:"],
      table: {
        head: ["Output", "What the tool writes (start at 1:30)", "Use it for"],
        rows: [
          ["Watch link", "youtube.com/watch?v=VIDEOID&t=90s", "Messages, emails and documents"],
          ["Short link", "youtu.be/VIDEOID?t=90", "Social posts and anywhere characters count"],
          ["Embed code", "An iframe with youtube.com/embed/VIDEOID?start=90", "Putting the video on a website, starting at that moment"],
          ["Comment or description time", "1:30", "Typing into a YouTube comment or a chapter list"],
        ],
      },
      after: ["Above the table, the result shows the start time as a clock and a <b>Test the link</b> button that opens the watch link, so you can check it lands on the right moment before you send it. The links are built in your browser from the video's 11-character ID: nothing is sent to a server or stored."],
    },
    {
      h: "How do you use the YouTube timestamp link generator?",
      ordered: true,
      list: [
        "<b>Paste the video's link.</b> Watch links, youtu.be short links, embed links, live links and the 11-character video ID on its own all work. Shorts links are refused, because Shorts do not take a start time.",
        "<b>Type the start time</b> as 90, 1:30, 1:02:15, 1m30s or 1h2m15s.",
        "<b>Click Make link</b>, then copy the watch link, the short link or the embed code with its Copy button. Use <b>Test the link</b> to check the moment.",
      ],
      after: ["The generator keeps only the video ID, so anything else in the pasted link, such as a playlist (<code>&list=</code>) or an old start time, is left out of the new links."],
    },
    {
      h: "Which start time formats does the generator accept?",
      p: ["The YouTube timestamp link generator accepts a start time in five forms and converts each one to seconds, because YouTube's <code>t</code> parameter reads seconds, not a clock time:"],
      table: {
        head: ["You type", "Read as", "Watch link ends in"],
        rows: [
          ["90", "90 seconds", "&t=90s"],
          ["1:30", "1 minute 30 seconds", "&t=90s"],
          ["1:02:15", "1 hour 2 minutes 15 seconds", "&t=3735s"],
          ["1m30s", "1 minute 30 seconds", "&t=90s"],
          ["1h2m15s", "1 hour 2 minutes 15 seconds", "&t=3735s"],
        ],
      },
      after: ["A time with more than 59 in the minutes or seconds place, such as 1:75, is refused with a prompt to rewrite it, rather than turned into a link that starts somewhere unexpected."],
    },
    {
      h: "How do you add a timestamp to a YouTube link without a generator?",
      p: [
        "YouTube can add a start time itself. On a computer, pause the video at the moment you want, click <b>Share</b>, tick <b>Start at</b> and copy the link. In the YouTube app for phones and tablets, pause, tap <b>Share</b> and turn on the timestamp toggle in the share pop-up. 9to5Google reported on April 17, 2026 that YouTube had made the toggle available to everyone on phones and tablets.",
        "By hand, add <code>t</code> and the start time in seconds to the end of the link: <code>&t=90s</code> on a watch link, which already has <code>?v=</code>, or <code>?t=90</code> on a youtu.be link. A clock-style value such as <code>t=1:30</code> is not read, so the video starts from the beginning. The full how-to, including embeds and finding the exact moment in a transcript, is in <a href=\"../../blog/youtube-timestamp-link/\">how to link to a specific time in a YouTube video</a>.",
      ],
    },
    {
      h: "How do timestamps in YouTube comments and descriptions work?",
      p: [
        "A time typed into a YouTube comment, such as 4:32, becomes a clickable link to that moment in the same video. A comment timestamp works only inside the video it is posted on. To send someone to a moment from outside YouTube, use a timestamp link.",
        "In your own video description, a list of timestamps becomes chapters on the progress bar when it follows the three rules on YouTube Help's \"Video chapters\" page: the first timestamp is 0:00, there are at least three timestamps in ascending order, and each chapter is at least 10 seconds long. The <a href=\"../youtube-description-generator/\">YouTube description generator</a> includes a timestamps block to fill in with your real chapters.",
      ],
    },
    {
      h: "What can the timestamp link generator not do?",
      p: ["The YouTube timestamp link generator sets a start time and nothing else, so three things are left to you:"],
      list: [
        "<b>Shorts.</b> A YouTube Short loops from the beginning, and a Shorts link (youtube.com/shorts/...) does not take a start time. The generator refuses Shorts links instead of making a link that ignores the time.",
        "<b>End times.</b> Only embeds can stop at a set moment. YouTube's IFrame Player documentation defines an <code>end</code> parameter in seconds, so adding <code>&end=120</code> after <code>start=90</code> in the embed code plays the section from 1:30 to 2:00. Watch links play on to the end.",
        "<b>The video's length.</b> The generator does not look the video up, so it cannot warn you when a start time is past the end of the video. A link like that cannot start at a moment the video does not have.",
      ],
    },
  ],
  faq: [
    ["Does the timestamp link generator work on YouTube Shorts?", "No. YouTube Shorts loop from the beginning and do not take a start time, so the generator asks for a regular video link instead."],
    ["Why does my YouTube timestamp link start from the beginning?", "Usually the time was written as t=1:30, which YouTube does not read. Use seconds (t=90 or t=90s) or the 1m30s form; the generator writes it that way for you. The other common causes are adding the time with ? to a watch link that already has ?v= (use &), and a start time past the end of the video."],
    ["Can I set an end time?", "Only in an embed. Add &end= and the second where playback should stop after the start value in the embed code, such as ?start=90&end=120. Regular watch links have no end time, and the generator sets start times only."],
    ["How do I share a YouTube video at a specific time on my phone?", "In the YouTube app, pause at the moment, tap Share, turn on the timestamp toggle in the share pop-up and copy the link. If your app does not show the toggle, paste the link and the time into this generator instead."],
    ["Is the timestamp link generator free, and is anything sent to a server?", "It is free with no sign-up. The links are built in your browser from the video ID, so nothing is sent to a server or stored."],
  ],
};
