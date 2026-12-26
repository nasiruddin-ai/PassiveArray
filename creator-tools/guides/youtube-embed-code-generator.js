// Long-form guide for /creator-tools/youtube-embed-code-generator/. Matches COMPUTE["youtube-embed-code-generator"]:
// iframe with start, end, autoplay, mute, loop (+playlist), cc_load_policy, controls; youtube-nocookie.com option. Browser only.
// Defaults (tools-youtube-extra.js inputs): privacy on (youtube-nocookie.com), controls shown, size responsive, all yes/no options off.
// Privacy-enhanced mode wording follows YouTube Help answer 171780 as read on 2026-12-22 ("prevents the use of views ... from influencing
// the viewer's browsing experience on YouTube"); do not go back to the old "does not store information" wording.
module.exports = {
  seoTitle: "YouTube Embed Code Generator: Start Time, Autoplay, Loop | Passive Array",
  seoDescription: "Free YouTube embed code generator. Get iframe code with start and end times, autoplay, mute, loop, captions and privacy-enhanced mode, plus a responsive version.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube embed code generator make?",
      p: ["The Passive Array YouTube embed code generator is a free tool, with no sign-up, that turns a YouTube link into ready-to-paste embed code with the start time, stop time and player options you choose. For each video you get three things to copy:"],
      table: {
        head: ["Output", "What it is", "Where to use it"],
        rows: [
          ["Embed code", "An <code>&lt;iframe&gt;</code> in a fixed size, or wrapped in a responsive 16:9 box", "The HTML of your page, or an HTML or embed block in a site builder"],
          ["Player URL", "The address inside the iframe, for example <code>https://www.youtube-nocookie.com/embed/VIDEO_ID?start=90</code>", "A field that asks for an embed URL instead of code"],
          ["Watch link", "<code>https://www.youtube.com/watch?v=VIDEO_ID</code>, with <code>&amp;t=90s</code> added when you set a start time", "Sharing a link to the video on YouTube itself"],
        ],
      },
      after: ["The generator accepts a watch link, a youtu.be link, a Shorts, live or embed link, or the 11-character video ID. The code is built in your browser; only the preview loads the video from YouTube."],
    },
    {
      h: "How do you embed a YouTube video with this tool?",
      p: ["To embed a YouTube video, paste its link, choose the options and copy the code into your page:"],
      ordered: true,
      list: [
        "Paste the video's link or its 11-character ID.",
        "Add a Start at or Stop at time if you only want part of the video. Write it as 90, 1:30, 1:02:15 or 1m30s.",
        "Choose the player options: autoplay, start muted, loop, captions on by default, player controls and privacy-enhanced mode.",
        "Pick Responsive, or a fixed size: 560 x 315, 640 x 360, 853 x 480 or 1280 x 720.",
        "Copy the embed code and paste it into your page's HTML, or into an HTML or embed block.",
      ],
      after: ["The preview plays exactly what the code will show, so you can check the start time and options before you publish. A stop time has to be after the start time, or the tool asks you to change it."],
    },
    {
      h: "Which embed options does the YouTube embed code generator support?",
      p: ["Each option you turn on adds one YouTube embedded-player parameter to the player URL. Everything starts switched off except player controls, which are shown, and privacy-enhanced mode, which is on:"],
      table: {
        head: ["Option", "What the tool adds", "What it does", "Default"],
        rows: [
          ["Start at", "<code>start=90</code>", "Begins playback at that second. The tool converts 1:30 to 90.", "Empty"],
          ["Stop at", "<code>end=165</code>", "Stops playback at that second, counted from the beginning of the video, not from the start time", "Empty"],
          ["Autoplay", "<code>autoplay=1</code>", "Starts playing when the page loads. Browsers usually allow it only with the sound off.", "Off"],
          ["Start muted", "<code>mute=1</code>", "Starts without sound", "Off"],
          ["Loop", "<code>loop=1&amp;playlist=VIDEO_ID</code>", "Plays the video again when it ends. A single video needs the playlist parameter set to its own ID, which the tool adds.", "Off"],
          ["Captions on by default", "<code>cc_load_policy=1</code>", "Shows captions by default, where the video has them", "Off"],
          ["Player controls: Hide", "<code>controls=0</code>", "Removes the player controls", "Show"],
          ["Privacy-enhanced mode", "The <code>youtube-nocookie.com</code> domain", "Loads the player from YouTube's privacy-enhanced domain instead of youtube.com", "On"],
        ],
      },
      after: ["YouTube's player parameters page (IFrame Player API, for developers) documents <code>start</code>, <code>end</code>, <code>autoplay</code>, <code>loop</code>, <code>playlist</code>, <code>cc_load_policy</code> and <code>controls</code>. <code>mute=1</code> is not listed on that page, so check in the preview that the video starts silently."],
    },
    {
      h: "What does the rest of the YouTube embed code do?",
      p: ["Besides the player URL, the embed code carries a few fixed attributes. Keep them when you paste the code:"],
      list: [
        "<b>title=\"YouTube video player\"</b> names the frame for screen readers.",
        "<b>allow=\"accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share\"</b> lists the browser features the player may use. The <code>autoplay</code> entry matters: Chrome lets a page pass autoplay permission to a cross-origin iframe through <code>allow=\"autoplay\"</code>.",
        "<b>referrerpolicy=\"strict-origin-when-cross-origin\"</b> sends your site's address to YouTube. YouTube Help says its Terms of Service require embedders to provide an HTTP Referer, and playback without one is blocked with error 153.",
        "<b>allowfullscreen</b> lets viewers switch the player to full screen.",
      ],
    },
    {
      h: "Should you use responsive or fixed-size YouTube embed code?",
      p: [
        "Use the responsive embed code on most sites: it fills the width of whatever it sits in and keeps a 16:9 shape, while a fixed size like 560 x 315 can overflow the screen on phones. Responsive is the tool's default.",
        "The responsive version wraps the iframe in a box with <code>width:100%</code> and <code>aspect-ratio:16/9</code>, and the iframe fills that box. A fixed size suits a layout where you control the exact width, such as a sidebar or an email-style column.",
        "YouTube's player parameters page says embedded players must have a viewport of at least 200 x 200 pixels, and recommends that 16:9 players be at least 480 pixels wide and 270 pixels tall. Place the responsive code in a column at least 480 pixels wide where you can.",
        "Squarespace, WordPress and Wix all accept the code in an HTML or embed block.",
      ],
    },
    {
      h: "Why does autoplay not work in a YouTube embed?",
      p: [
        "Autoplay in a YouTube embed usually fails because the browser blocks videos that start with sound. Chrome's autoplay policy says \"Muted autoplay is always allowed\", while autoplay with sound is allowed only in some cases, such as after the visitor has clicked or tapped on your site. Turn on Start muted together with Autoplay and the video starts on its own; the tool warns you when Autoplay is on without it.",
        "Autoplay also has a cost: YouTube Help says \"Embedded videos that are autoplayed don't increment video views.\" If the embed is there to grow the video's view count, leave Autoplay off and let visitors press play.",
      ],
    },
    {
      h: "Why will an embedded YouTube video not play?",
      p: ["An embedded YouTube video that shows an error instead of playing usually has one of these causes:"],
      list: [
        "<b>The owner turned off embedding.</b> The setting is Allow embedding, in the video's details in YouTube Studio. The preview shows an error, and only the owner can change it.",
        "<b>The video is private.</b> YouTube says private videos \"can only be seen by you and whomever you choose\", so visitors to your site cannot watch one.",
        "<b>The video is age-restricted.</b> YouTube Help says \"Age-restricted videos can't be watched on most 3rd party websites\"; viewers are sent to YouTube instead.",
        "<b>Error 153.</b> The page sent no HTTP Referer. Keep the <code>referrerpolicy</code> attribute in the code. A player URL typed straight into the address bar sends no Referer either, so test the embed on a web page, not on its own.",
        "<b>Autoplay with sound is blocked.</b> Turn on Start muted.",
      ],
      after: ["For a plain link that starts at a moment instead of an embed, use the <a href=\"../youtube-timestamp-link-generator/\">timestamp link generator</a>."],
    },
    {
      h: "What does YouTube privacy-enhanced mode change?",
      p: [
        "YouTube privacy-enhanced mode loads the embedded player from youtube-nocookie.com instead of youtube.com. YouTube Help says the mode \"prevents the use of views of embedded YouTube content from influencing the viewer's browsing experience on YouTube\": a view of your embed is not used to personalize what that visitor is shown on YouTube later.",
        "Privacy-enhanced mode is on by default in the generator. Turn it off to get a standard youtube.com embed. YouTube Help says the mode is available only for embedded players on websites, and the page does not say that it stores no data at all, so treat it as reduced personalization, not a replacement for your own privacy notice.",
      ],
    },
  ],
  faq: [
    ["How do I make an embedded YouTube video start at a certain time?", "Type the time in Start at, for example 1:30. The tool converts it to seconds and adds start=90 to the embed code. 1:02:15 becomes start=3735."],
    ["How do I make an embedded YouTube video stop at a certain time?", "Type the time in Stop at. The tool adds end= with that time in seconds, counted from the beginning of the video. The stop time has to be after the start time."],
    ["Why does autoplay not work?", "Most browsers block videos that start playing with sound. Turn on Start muted together with Autoplay and the video starts on its own. Autoplayed embeds do not add to the video's YouTube view count."],
    ["What is privacy-enhanced mode?", "An embed from youtube-nocookie.com. YouTube says this mode prevents views of the embedded video from influencing the viewer's browsing experience on YouTube. The generator turns it on by default."],
    ["How do I loop an embedded YouTube video?", "Turn on Loop. The tool adds loop=1 and playlist= with the same video ID, because YouTube's loop parameter needs a playlist to repeat a single video."],
    ["Can I embed a YouTube Short?", "Yes. Paste the Shorts link; the tool uses the video's ID, so the Short plays in the standard embedded player. The responsive box is 16:9, so a vertical Short shows inside a landscape frame."],
  ],
};
