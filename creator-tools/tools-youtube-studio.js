// YouTube creation and ranking tools. Kept in their own file so tools.js stays
// readable; tools.js concatenates this list onto its own.
//
// These close the gap with the free-tool sections vidIQ and TubeBuddy use to
// bring people in. Ours differ in two ways that matter: none of them need an
// account, and every one that produces a number shows how it got there.

const YEAR = new Date().getFullYear();

const VIDEO_INPUT = {
  id: "video",
  label: "Video link or ID",
  type: "text",
  placeholder: "Paste a YouTube link or video ID",
  hint: "Works with watch links, youtu.be links, Shorts links, or the 11-character ID on its own",
};

module.exports = function (NICHES) {
  const nicheOptions = NICHES.map((n) => [n, n[0].toUpperCase() + n.slice(1)]);

  return [
    /* ---------------------------------------------------- added Oct 2026 */
    {
      slug: "youtube-thumbnail-tester",
      name: "YouTube Thumbnail Tester",
      platform: "YouTube",
      intent: "create",
      buttonLabel: "Test thumbnail",
      short: "Preview a thumbnail at real feed sizes in light and dark mode, and check size, ratio and clutter.",
      intro: "Preview a YouTube thumbnail the way viewers see it, free and with no sign-up: about 360 pixels wide in the phone home feed and 168 in suggested videos, next to your title, in light and dark mode. Seven checks cover dimensions, 16:9 ratio, file size, format, contrast, clutter and the bottom-right corner. The image never leaves your browser.",
      inputs: [
        { id: "image", label: "Thumbnail image", type: "file", accept: "image/jpeg,image/png,image/gif,image/webp", hint: "JPG, PNG or GIF, ideally 1280 x 720" },
        { id: "title", label: "Video title", type: "text", placeholder: "Optional, to preview beside the thumbnail", optional: true },
        { id: "channel", label: "Channel name", type: "text", placeholder: "Optional", optional: true },
      ],
      how: [
        "Dimensions, aspect ratio, file size and format are compared with YouTube's published thumbnail rules: 1280 x 720, at least 640 wide, 16:9, under 2 MB, JPG, PNG or GIF.",
        "Contrast and clutter are measured on a copy shrunk to 168 pixels wide, the size of a suggested-video thumbnail on desktop, because that is the size a thumbnail has to survive.",
        "Everything runs in your browser. The image is not uploaded or stored.",
      ],
      next: ["youtube-thumbnail-downloader", "youtube-title-analyzer", "youtube-title-generator"],
    },
    {
      slug: "youtube-timestamp-link-generator",
      name: "YouTube Timestamp Link Generator",
      platform: "YouTube",
      intent: "create",
      buttonLabel: "Make link",
      short: "Make a YouTube link that starts at any moment: watch link, short link and embed code.",
      intro: "Make a YouTube link that starts at any moment, free and with no sign-up. Paste a video link and a start time written as 1:30, 1:02:15, 90 or 1m30s, and get the watch link, the youtu.be short link and the embed code, all set to start there and ready to copy.",
      inputs: [
        VIDEO_INPUT,
        { id: "time", label: "Start time", type: "text", placeholder: "e.g. 1:30, 1:02:15, 90 or 1m30s" },
      ],
      how: [
        "Watch and short links use YouTube's t parameter in seconds; embed code uses start. Both are the standard way YouTube reads a start time.",
        "Shorts loop and do not support start times, so Shorts links are refused rather than given a link that ignores the time.",
        "Nothing is sent anywhere. The link is built in your browser from the video ID.",
      ],
      next: ["youtube-description-generator", "youtube-thumbnail-downloader", "youtube-comment-picker"],
    },

    /* ------------------------------------------------------------ create */
    {
      slug: "youtube-title-generator",
      name: "YouTube Title Generator",
      platform: "YouTube",
      intent: "create",
      api: "ai",
      action: "yt_titles",
      short: "Ten title angles for any topic, each with a character count and a click check.",
      intro: "Get ten YouTube title ideas for any topic, free and with no sign-up. Type what the video is about and get titles across eight angles, from how-to to contrarian, each with a character count checked against the 60 characters where YouTube starts cutting titles off in search.",
      inputs: [
        { id: "topic", label: "What the video is about", type: "text", placeholder: "Type your topic, e.g. squarespace seo for beginners" },
        { id: "related", label: "Related keywords", type: "text", placeholder: "Comma separated, optional", optional: true, hint: "A few phrases you want worked in naturally" },
      ],
      how: [
        "Ten angles are used so you are not choosing between ten versions of the same sentence: how-to, mistakes, list, comparison, question, story, contrarian and beginner.",
        "Each title is measured against 60 characters, which is roughly where YouTube truncates in search results and on mobile.",
        "With a Claude API key set on the server the titles are written by AI from your topic. Without one, proven title patterns are filled with your words. Neither invents facts about you.",
      ],
      next: ["youtube-title-analyzer", "youtube-description-generator", "youtube-tag-generator"],
    },
    {
      slug: "youtube-description-generator",
      name: "YouTube Description Generator",
      platform: "YouTube",
      intent: "create",
      api: "ai",
      action: "yt_description",
      short: "A full description with a keyword-led hook, timestamps, links and hashtags.",
      intro: "Write a YouTube video description from your topic and notes, free and with no sign-up: the main keyword in the first two lines viewers see before \"more\", then what the viewer learns, placeholder chapter timestamps, links and hashtags. Anything the tool does not know is left as a [placeholder] for you to fill in.",
      inputs: [
        { id: "topic", label: "What the video is about", type: "text", placeholder: "Type your topic, e.g. how to price a sponsorship" },
        { id: "notes", label: "What the video covers", type: "textarea", rows: 5, placeholder: "Three to five bullet points in your own words", optional: true },
        { id: "related", label: "Related keywords", type: "text", placeholder: "Comma separated, optional", optional: true },
      ],
      how: [
        "The first two lines carry the main keyword, because that is all a viewer sees before tapping \"more\".",
        "Timestamps are included as placeholders. Filling them in creates chapters, which give you a second set of entries in search.",
        "Anything the notes do not cover is written as a [placeholder] in square brackets rather than invented.",
      ],
      next: ["youtube-title-generator", "youtube-tag-generator", "youtube-hashtag-generator"],
    },
    {
      slug: "youtube-video-ideas-generator",
      name: "YouTube Video Ideas Generator",
      platform: "YouTube",
      intent: "create",
      api: "ai",
      action: "yt_ideas",
      short: "Twelve specific video ideas for your niche, each with a hook and a format.",
      intro: "Free YouTube video ideas for any niche, with no sign-up. Say what your channel is about and who watches it. You get twelve concrete ideas, not categories: a title you could publish, the opening line that earns the first thirty seconds, and the format that suits it.",
      inputs: [
        { id: "niche", label: "What your channel is about", type: "text", placeholder: "Type your niche, e.g. budget camera gear" },
        { id: "audience", label: "Who watches it", type: "text", placeholder: "Describe your audience, e.g. wedding videographers" },
        { id: "format", label: "Format", type: "select", options: [["mixed", "A mix"], ["long", "Long-form only"], ["short", "Shorts only"]], value: "mixed" },
      ],
      how: [
        "Ideas are built from patterns that reliably earn clicks in any niche, filled with your subject and audience.",
        "Each idea includes a hook, because retention in the first thirty seconds decides whether the video gets shown to more people.",
        "The same inputs always give the same ideas. Change the niche or audience wording to get a different set.",
      ],
      next: ["youtube-title-generator", "youtube-keyword-generator", "youtube-niche-finder"],
    },
    {
      slug: "youtube-script-outline-generator",
      name: "YouTube Script Outline Generator",
      platform: "YouTube",
      intent: "create",
      api: "ai",
      action: "yt_script",
      short: "A section-by-section outline with a hook, beats, timings and a close.",
      intro: "Turn a topic and a target length into a timed YouTube script outline: the hook written out in full, the beats in order with rough start times, and a close that points to one next video. It is a structure to film from, not a word-for-word script.",
      inputs: [
        { id: "topic", label: "What the video is about", type: "text", placeholder: "Type your topic, e.g. five lighting mistakes" },
        { id: "audience", label: "Who it is for", type: "text", placeholder: "Describe your audience, e.g. beginners with one light", optional: true },
        { id: "minutes", label: "Target length", type: "select", options: [["1", "Under a minute (Shorts)"], ["5", "About 5 minutes"], ["8", "8 to 10 minutes"], ["15", "15 minutes or more"]], value: "8" },
      ],
      how: [
        "The opening is written in full because the first thirty seconds decide retention, and retention decides reach.",
        "Timings are spread across your target length so you can see whether a section is carrying too much.",
        "Videos over eight minutes can carry mid-roll ads, which is why that option exists. Only use it if the content really fills the time.",
      ],
      next: ["youtube-title-generator", "youtube-description-generator", "youtube-video-ideas-generator"],
    },
    {
      slug: "youtube-channel-name-generator",
      name: "YouTube Channel Name Generator",
      platform: "YouTube",
      intent: "create",
      short: "Up to 20 channel name ideas in the style you pick, with a length check.",
      intro: "Get up to 20 YouTube channel name ideas from your subject in one of four styles: descriptive, personal, authority or playful. Each name shows its character count, and names over 20 characters are flagged as likely to be cut off on a phone.",
      inputs: [
        { id: "topic", label: "What the channel is about", type: "text", placeholder: "Type your subject, e.g. home coffee" },
        { id: "word", label: "A word about you", type: "text", placeholder: "Your name or a word you like, optional", optional: true },
        {
          id: "style", label: "Style", type: "select", value: "descriptive",
          options: [["descriptive", "Descriptive, says what it is"], ["personal", "Personal, built on your name"], ["authority", "Authority, sounds established"], ["playful", "Playful, easy to remember"]],
        },
      ],
      how: [
        "Names are built from patterns that work on YouTube: a subject plus a role, a subject plus a place, or a short compound you can say out loud.",
        "Anything over 20 characters is flagged, because longer names get cut off next to a video on a phone.",
        "We cannot tell you whether a handle is free. Check it at youtube.com/@thename before you commit.",
      ],
      next: ["youtube-niche-finder", "youtube-video-ideas-generator", "youtube-keyword-generator"],
    },
    {
      slug: "youtube-thumbnail-downloader",
      name: "YouTube Thumbnail Downloader",
      platform: "YouTube",
      intent: "create",
      short: "Grab any video's thumbnail in every size YouTube stores, straight from the source.",
      intro: "Download any public YouTube video's thumbnail, free and with no sign-up: paste a video or Shorts link to preview and save all five sizes YouTube stores, from 1280 x 720 down to 120 x 90. Useful for studying a competitor's thumbnail at the size viewers see it.",
      inputs: [VIDEO_INPUT],
      how: [
        "YouTube stores several fixed sizes for every video at public addresses. This tool works those addresses out from the video ID; nothing is uploaded and no API is used.",
        "Maximum resolution (1280 by 720) only exists for videos uploaded with a thumbnail that large. Older or smaller videos stop at 640 by 480.",
        "Thumbnails belong to the creator who made them. Use them for research and comparison, not for republishing.",
      ],
      next: ["youtube-title-analyzer", "youtube-channel-quality-checker", "youtube-subscriber-count-checker"],
    },

    /* -------------------------------------------------------------- rank */
    {
      slug: "youtube-keyword-generator",
      name: "YouTube Keyword Generator",
      platform: "YouTube",
      intent: "rank",
      short: "Turn one keyword into dozens of long-tail keyword ideas to check in YouTube search.",
      intro: "Type one seed keyword to get 35 long-tail YouTube keyword ideas in seven groups by search intent, each with the kind of video that wins it. No search volume is shown, because no tool outside YouTube has it; check each phrase in YouTube search instead.",
      inputs: [
        { id: "keyword", label: "Seed keyword", type: "text", placeholder: "Type a keyword, e.g. youtube seo" },
        { id: "niche", label: "Niche", type: "select", options: [["", "Not sure"]].concat(nicheOptions), optional: true },
      ],
      how: [
        "Your keyword is combined with the modifiers that appear most often in real YouTube searches: how, best, vs, for beginners, tutorial, mistakes, and the current year.",
        "Phrases are grouped by what the searcher wants, because a how-to and a comparison need different videos.",
        "We do not show a search volume, because no tool outside Google has YouTube's volume data. Anything you see quoted elsewhere is modelled. Check demand by searching the phrase and seeing who ranks.",
      ],
      next: ["youtube-tag-generator", "youtube-title-generator", "youtube-niche-finder"],
    },
    {
      slug: "youtube-tag-generator",
      name: "YouTube Tag Generator",
      platform: "YouTube",
      intent: "rank",
      api: "ai",
      action: "yt_tags",
      short: "A copy-ready tag list that fits YouTube's 500-character limit.",
      intro: "Turn a video topic into a copy-ready YouTube tag list, free and with no sign-up: the exact keyword, long-tail variations, broad category terms and, when the AI writer is on, realistic misspellings, sized for YouTube's 500-character tag limit. Paste it into the Tags box in YouTube Studio.",
      inputs: [
        { id: "topic", label: "What the video is about", type: "text", placeholder: "Type your topic, e.g. squarespace seo" },
        { id: "related", label: "Related keywords", type: "text", placeholder: "Comma separated, optional", optional: true },
      ],
      how: [
        "The list stays under 500 characters including commas, which is YouTube's hard limit for the whole tag field.",
        "Tags play a small role in ranking. YouTube says they mainly help when your subject is commonly misspelled, which is why realistic misspellings are included and nonsense tags are not.",
        "Paste the copied list straight into the Tags box in YouTube Studio.",
      ],
      next: ["youtube-keyword-generator", "youtube-title-analyzer", "youtube-description-generator"],
    },
    {
      slug: "youtube-title-analyzer",
      name: "YouTube Title Analyzer",
      platform: "YouTube",
      intent: "rank",
      short: "Score a title out of 100 on length, keyword position and click appeal.",
      intro: "Score a YouTube title out of 100, free and in your browser. The analyzer rates length against 60 characters, where your keyword sits, click appeal and trust, and shows each part on its own bar with a reason and tips to fix the weak spots, so you see which part is weak, not just a number.",
      inputs: [
        { id: "title", label: "Your title", type: "text", placeholder: "Paste the title you are considering", example: "How I Travel Europe for $40 a Day (Budget Tips)" },
        { id: "keyword", label: "Main keyword", type: "text", placeholder: "Type the phrase you want to rank for, optional", optional: true },
      ],
      how: [
        "Length is scored against 60 characters, where YouTube starts truncating in search and on mobile. Under 30 characters usually means you left room unused.",
        "A keyword near the front is worth more than the same keyword at the end, both for search and for the viewer deciding in half a second.",
        "Numbers, brackets and a clear promise all correlate with higher click-through. Shouting in capitals and stacked punctuation correlate with lower trust, so they lose points.",
      ],
      next: ["youtube-title-generator", "youtube-tag-generator", "youtube-thumbnail-downloader"],
    },
    {
      slug: "youtube-hashtag-generator",
      name: "YouTube Hashtag Generator",
      platform: "YouTube",
      intent: "rank",
      short: "Hashtags for a YouTube video, specific ones first, ready to paste into your description.",
      intro: "Type what your video is about to get 5 to 15 copy-ready YouTube hashtags, specific ones first and broad ones last. YouTube shows up to three hashtags it considers most engaging by your title, so keep only tags you would be happy to see there.",
      inputs: [
        { id: "topic", label: "What the video is about", type: "text", placeholder: "Type your topic, e.g. home coffee brewing" },
        { id: "count", label: "How many", type: "select", options: [["5", "5"], ["8", "8"], ["12", "12"], ["15", "15"]], value: "8" },
      ],
      how: [
        "Only up to three appear by your title, so keep the list short and the specific tags first.",
        "YouTube ignores every hashtag on a video that has more than 60, and only the first three show with the title, so a short, specific list works best.",
        "Hashtags are a small signal. They help people browsing a tag, they do not rescue a weak title.",
      ],
      next: ["youtube-tag-generator", "youtube-description-generator", "youtube-keyword-generator"],
    },
    {
      slug: "youtube-niche-finder",
      name: "YouTube Niche Finder",
      platform: "YouTube",
      intent: "rank",
      short: "Compare niches on earning potential, competition and how hard they are to film.",
      intro: "Rank 26 YouTube niches for your goal: earning the most per view, growing fastest or the easiest start. Each niche shows an editorial RPM band, competition and effort, so the trade-off behind the score is spelled out rather than hidden.",
      inputs: [
        {
          id: "goal", label: "What matters most", type: "select", value: "money",
          options: [["money", "Earning the most per view"], ["growth", "Growing subscribers fastest"], ["easy", "Getting started with the least effort"], ["balanced", "A balance of all three"]],
        },
        {
          id: "area", label: "Area you could film about", type: "select", value: "",
          options: [["", "Show me everything"], ["money", "Money and business"], ["tech", "Tech and software"], ["life", "Lifestyle and home"], ["body", "Health and fitness"], ["play", "Gaming and entertainment"], ["learn", "Education and skills"]],
        },
        { id: "camera", label: "Are you willing to be on camera?", type: "select", value: "either", options: [["either", "Either way"], ["yes", "Yes, on camera"], ["no", "No, faceless only"]] },
      ],
      how: [
        "Advertiser demand varies enormously by subject, which is why a finance channel and a gaming channel with identical views earn very differently. The RPM band shows where each niche sits.",
        "Competition and effort are scored 1 to 5. A high-paying niche with heavy competition can be a worse bet than a mid-paying one nobody has covered properly.",
        "These bands are our editorial read of public RPM reports and of what currently ranks in each niche. They are a starting point for your own research, not measured data, and we would rather say so than dress a judgement up as a statistic.",
      ],
      next: ["youtube-keyword-generator", "youtube-money-calculator", "youtube-video-ideas-generator"],
    },
  ];
};
