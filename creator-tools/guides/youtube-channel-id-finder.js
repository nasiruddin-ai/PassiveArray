// Long-form guide for /creator-tools/youtube-channel-id-finder/. Merged into tools.js by build-tools.js.
// Matches COMPUTE["youtube-channel-id-finder"] in public/shared.js and parseChannelInput() / resolveChannelId() in
// lib/youtube.js: a UC... ID is used as is; an @handle goes to channels.list forHandle; /c/ and /user/ links try
// forUsername; a handle or username that finds nothing falls back to a channel search (first result); any other path or plain name is a channel search that takes the
// first result. Video links (/watch, /shorts) are not parsed as channels. The uploads playlist ID is built by
// replacing the leading "UC" with "UU"; the RSS URL is feeds/videos.xml?channel_id=<ID>. Cached for up to 6 hours.
module.exports = {
  seoTitle: "Free YouTube Channel ID Finder (UC ID & RSS URL) | Passive Array",
  seoDescription: "Find any YouTube channel's permanent UC channel ID from a link, @handle or name. Free, no sign-up, with the uploads playlist ID and RSS feed URL.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What is a YouTube channel ID?",
      p: [
        "A YouTube channel ID is the permanent code that identifies one YouTube channel: 24 characters that always start with <b>UC</b>, such as UC followed by 22 letters, digits, hyphens or underscores. <a href=\"https://support.google.com/youtube/answer/3250431\" target=\"_blank\" rel=\"noopener\">YouTube Help</a> (checked December 2026) says each channel has a unique channel ID and that \"These IDs are used to refer to the channel in certain apps and services.\"",
        "A channel ID is not the same as a handle. A handle starts with <b>@</b>, and <a href=\"https://support.google.com/youtube/answer/11585688\" target=\"_blank\" rel=\"noopener\">YouTube Help on handles</a> says it \"will also automatically become the new YouTube URL for your channel\". The owner can change a handle, and YouTube \"reserves the right to change, reclaim, or remove a handle at any time\". The channel ID stays the same through any change of name or handle, which is why apps and feeds ask for it.",
      ],
      table: {
        head: ["Identifier", "What it looks like", "Can it change?"],
        rows: [
          ["Channel ID", "UC + 22 characters (24 in total)", "No"],
          ["Handle", "@name, and youtube.com/@name", "Yes"],
          ["Legacy custom URL", "youtube.com/c/name", "Old format; YouTube Help says legacy URLs \"will continue to work\""],
          ["Legacy username", "youtube.com/user/name", "Old format, still used by some older channels"],
        ],
      },
    },
    {
      h: "What does the YouTube channel ID finder show?",
      p: ["The Passive Array YouTube channel ID finder is a free tool, with no sign-up, that turns a channel link, @handle or channel name into the channel's permanent ID and the identifiers built from it:"],
      list: [
        "<b>Channel ID (UC…)</b>, with a copy button.",
        "<b>Permanent channel URL</b>: youtube.com/channel/ followed by the ID. This link keeps working if the handle changes.",
        "<b>Handle</b>, or <b>Not set</b> if the channel has none.",
        "<b>Uploads playlist ID (UU…)</b>: the playlist that holds every public upload of the channel.",
        "<b>RSS feed URL</b>: youtube.com/feeds/videos.xml?channel_id= followed by the ID.",
        "<b>Country, subscribers and the date the channel was created</b>, plus the channel's name and picture, so you can confirm it is the right channel.",
      ],
      after: ["If the owner hides the subscriber count, the result shows <b>Hidden</b> instead of a number."],
    },
    {
      h: "How does the YouTube channel ID finder work?",
      p: [
        "The YouTube channel ID finder looks the channel up in the official YouTube Data API v3 and reads its ID. How it finds the channel depends on what you paste:",
      ],
      table: {
        head: ["You paste", "How the finder looks it up", "How reliable"],
        rows: [
          ["A UC… channel ID, or a youtube.com/channel/ link", "Uses the ID as it is", "Exact"],
          ["An @handle, or a youtube.com/@handle link", "Asks the Data API for the channel with that handle", "Exact when the handle exists"],
          ["A youtube.com/user/ link", "Asks the Data API for the channel with that legacy username", "Exact for most older channels"],
          ["A youtube.com/c/ link", "Tries the name as a legacy username, then searches YouTube for it", "Usually right; check the result"],
          ["A channel name", "Searches YouTube for channels and takes the first result", "Can pick a different channel with a similar name"],
        ],
      },
      after: [
        "If no channel has the handle or username you pasted, the finder falls back to a YouTube search for the same text, so always check the name and picture in the result. Once the ID is known, the finder builds the uploads playlist ID by replacing the first two letters, UC, with UU, and builds the RSS feed URL from the ID. Results are cached for up to 6 hours, so the subscriber count can be a few hours behind the live figure.",
      ],
    },
    {
      h: "How do you find a YouTube channel ID with this tool?",
      ordered: true,
      list: [
        "Open the channel on YouTube and copy its link from the address bar, or copy its @handle from the channel page.",
        "Paste the link or handle into the box above and press <b>Find Channel ID</b>.",
        "Check the name and picture in the result. If they match, press <b>Copy</b> to copy the ID.",
      ],
      after: ["A link or @handle is safer than a name. A name is matched by YouTube search, which returns the most relevant channel, not always the one you meant. Starting from a video? Click the channel name under the video to open the channel, then copy that link. The finder does not read channel IDs from video links."],
    },
    {
      h: "How do you find your own YouTube channel ID?",
      p: ["You can find your own YouTube channel ID in YouTube's settings, without any tool. <a href=\"https://support.google.com/youtube/answer/3250431\" target=\"_blank\" rel=\"noopener\">YouTube Help</a> gives these steps (checked December 2026):"],
      ordered: true,
      list: [
        "Sign in to YouTube.",
        "Select your profile picture in the top right, then <b>Settings</b>.",
        "Select <b>Advanced settings</b> in the left menu.",
        "Copy the channel ID shown there.",
      ],
      after: ["YouTube Help says you must be signed in as the channel's primary owner to see the IDs there. A manager or editor of a channel, or anyone looking up someone else's channel, can paste the channel link into the finder instead."],
    },
    {
      h: "What can you use a channel ID, uploads playlist ID and RSS feed for?",
      p: ["Each identifier in the result has its own use:"],
      list: [
        "<b>Channel ID.</b> Apps, website widgets, automation tools and the YouTube Data API ask for it, because it never changes. Use the permanent channel URL in places where a link must keep working after a rename.",
        "<b>Uploads playlist ID.</b> The YouTube Data API lists a channel's uploads through this playlist, so developers use it to fetch every public video a channel has posted.",
        "<b>RSS feed URL.</b> Paste it into a feed reader to follow new uploads without a YouTube account or notifications. YouTube does not document this feed; feed readers and developer libraries describe it as listing the channel's 15 most recent uploads.",
      ],
      after: ["Want the whole upload list instead? The <a href=\"../youtube-channel-video-exporter/\">YouTube channel video exporter</a> downloads a channel's videos to a CSV file. For the channel's numbers, use the <a href=\"../youtube-subscriber-count-checker/\">YouTube subscriber count checker</a>."],
    },
    {
      h: "What are the limits of the YouTube channel ID finder?",
      p: ["The YouTube channel ID finder reads public data, so it has these limits:"],
      list: [
        "<b>Name searches pick the top result.</b> Two channels with similar names can be confused. Paste a link or @handle when you need the exact channel.",
        "<b>Video links are not read as channels.</b> Open the channel from the video first.",
        "<b>Deleted and terminated channels</b> are no longer listed by the Data API. The finder then returns no result, or a different channel found by search, so check the name in the result.",
        "<b>Hidden subscriber counts</b> show as Hidden.",
        "<b>The shared daily quota.</b> All visitors share one YouTube Data API quota, and a name search uses more of it than a link or handle. If it runs out, the result says so, and it resets at midnight Pacific time.",
      ],
    },
  ],
  faq: [
    ["Is a YouTube channel ID the same as a handle?", "No. The channel ID is a fixed 24-character code that starts with UC. The handle is the @name the owner chose, which also works as the channel's URL and can be changed. The finder shows both."],
    ["Does a YouTube channel ID ever change?", "No. A channel keeps the same UC… ID when the owner renames it or changes its handle. That is why the youtube.com/channel/ link built from the ID keeps working when an @handle link breaks."],
    ["How many characters is a YouTube channel ID?", "A YouTube channel ID has 24 characters: the letters UC followed by 22 letters, digits, hyphens or underscores."],
    ["Can I find a channel ID from a video link?", "Not with this tool. Click the channel name under the video, copy the channel's link or @handle, and paste that into the finder."],
    ["What is the UU playlist ID?", "The UU… ID is the channel's uploads playlist, which holds every public upload. It is the channel ID with the first two letters, UC, replaced by UU, and the YouTube Data API uses it to list a channel's videos."],
    ["Is the YouTube channel ID finder free?", "Yes. It is free, needs no sign-up and no access to the channel, and works for any public channel from a link, @handle or name."],
  ],
};
