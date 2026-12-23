// Long-form guide for /creator-tools/youtube-tag-extractor/. Merged into tools.js by build-tools.js.
// Matches COMPUTE["youtube-tag-extractor"] in public/shared.js and getVideos() / parseVideoId() in lib/youtube.js:
// tags come from snippet.tags of the Data API videos endpoint, capped at the first 60; the hero count is
// tags.join(", ").length (2 characters per separator, no extra 2 characters for a tag containing a space), so it is
// lower than the Data API's own count for multi-word tags. Accepted input: an 11-character ID, or a watch?v=,
// youtu.be/, /shorts/, /live/, /embed/ or /v/ link (www., m. and music. hosts). Results are cached for up to 6 hours.
module.exports = {
  seoTitle: "YouTube Tag Extractor: See Any Video's Tags | Passive Array",
  seoDescription: "Free YouTube tag extractor, no sign-up. Paste a video or Shorts link to see and copy every hidden tag, its character count and the video's views and likes.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube tag extractor show?",
      p: ["The Passive Array YouTube tag extractor is a free tool, with no sign-up, that shows the tags the creator added to any public YouTube video or Short. YouTube hides tags on the watch page, so the extractor reads them from the video's public data. One link gives you:"],
      list: [
        "<b>Every tag on the video</b>, up to the first 60.",
        "<b>The tag count</b> and how many of the 500 characters in the tag field the list uses.",
        "<b>A numbered table</b> with the length of each tag in characters.",
        "<b>A copy button</b> that copies the whole list, separated by commas, ready to paste.",
        "<b>The video's basics</b>: title, channel, views, likes, comments and publish date.",
      ],
      after: ["If the creator added no tags, the result says <b>No tags on this video</b>. Many videos, including ones from large channels, have none."],
    },
    {
      h: "How does the YouTube tag extractor work?",
      p: [
        "The YouTube tag extractor sends the video ID to the official YouTube Data API v3 videos endpoint and lists the <b>tags</b> field from the video's snippet. The Data API returns the same tags that YouTube sends to your browser in the page source. That source is how the manual method in <a href=\"../../blog/how-to-find-youtube-video-tags/\">how to find any YouTube video's tags</a> works.",
        "The extractor accepts a link in any common form: a normal watch link (<b>youtube.com/watch?v=</b>), a short link (<b>youtu.be/</b>), a Shorts link (<b>/shorts/</b>), a live link (<b>/live/</b>), an embed link, a mobile or YouTube Music link, or the 11-character video ID on its own. Results are cached for up to 6 hours, so a tag the creator changed in the last few hours may not show yet.",
      ],
    },
    {
      h: "How do you extract tags from a YouTube video?",
      ordered: true,
      list: [
        "Open the video or Short on YouTube and copy its link from the address bar or the <b>Share</b> button.",
        "Paste the link into the box above and press <b>Extract tags</b>.",
        "Read the tag table. Tags that several top videos on your topic share are the useful ones.",
        "Press <b>Copy</b> to take the whole list, or copy single tags from the table.",
        "Keep only the tags that describe your own video. Delete brand names, channel names and topics your video does not cover.",
      ],
      after: ["The extractor works in any browser, including on a phone, and needs no YouTube account."],
    },
    {
      h: "What does the character count in the result mean?",
      p: [
        "The character count under the tag count shows the length of the copied list: every tag plus a comma and a space between tags. YouTube counts the same tags a little differently. The <a href=\"https://developers.google.com/youtube/v3/docs/videos\" target=\"_blank\" rel=\"noopener\">YouTube Data API reference</a> (checked December 2026) gives the tag field \"a maximum total length of 500 characters\", counts \"each single-space separator between tags\", and says \"tags containing spaces count as wrapped in quotation marks, adding 2 characters\".",
        "So a video whose tags are mostly phrases uses more of YouTube's limit than the extractor's count shows. The first YouTube video, \"Me at the zoo\", listed three tags in its page source on December 22, 2026:",
      ],
      table: {
        head: ["Tags", "Count shown by the extractor", "Count by the Data API rule"],
        rows: [["me at the zoo, jawed karim, first youtube video", "47", "51"]],
      },
      after: ["The per-tag figures in the table are exact: each one is the tag's own length. For the count YouTube would use on your own list, paste it into the <a href=\"../youtube-tag-sorter/\">YouTube tag sorter</a>, which counts the way the Data API documents and trims the list to fit 500 characters."],
    },
    {
      h: "Is it worth copying another video's YouTube tags?",
      p: [
        "Copying another video's YouTube tags is worth little on its own, because YouTube gives tags little weight. The <a href=\"https://support.google.com/youtube/answer/146402\" target=\"_blank\" rel=\"noopener\">YouTube Help page on tags</a> (checked December 2026) says: \"Tags can be useful if the content of your video is commonly misspelled. Otherwise, tags play a minimal role in your video's discovery.\" The same page calls the title, thumbnail and description \"more important pieces of metadata for your video's discovery\".",
        "Extracted tags are more useful as research than as a list to paste. A phrase that appears in the tags of several top videos on your topic shows how those creators describe the subject, and that phrase belongs in your title and description, where it does more work. The YouTube Help page also warns that \"Adding excessive tags to your video description is against our policies on spam, deceptive practices, and scams.\" <a href=\"../../blog/do-youtube-tags-still-matter/\">Do YouTube tags still matter?</a> covers the evidence in more detail.",
      ],
      after: ["To write tags for your own video instead, use the <a href=\"../youtube-tag-generator/\">YouTube tag generator</a>."],
    },
    {
      h: "What is the difference between video tags and channel keywords?",
      p: [
        "YouTube video tags describe one video and sit in the Tags box of that video in YouTube Studio. YouTube channel keywords describe the whole channel and are set once in the channel's settings. Both are hidden from viewers, and both are public metadata that tools can read.",
        "The tag extractor reads video tags only. To see the keywords a channel set for itself, use the <a href=\"../youtube-channel-keywords-finder/\">YouTube channel keywords finder</a>. Reading both for a competitor shows how the creator describes the channel overall and how each video targets a narrower topic.",
      ],
    },
    {
      h: "How else can you see a YouTube video's tags?",
      p: ["Every method reads the same public data, so each one shows the same tags. Pick by where you are and how many videos you need:"],
      list: [
        "<b>Page source.</b> On a computer, open the video, press Ctrl+U and search for <b>keywords</b>. <a href=\"../../blog/how-to-find-youtube-video-tags/\">How to find any YouTube video's tags</a> shows each step.",
        "<b>The Passive Array Chrome extension.</b> The free <a href=\"../../youtube-extension/\">extension</a> shows the tags beside every video you watch on YouTube, with one-click copy.",
        "<b>A whole channel at once.</b> The <a href=\"../youtube-channel-video-exporter/\">YouTube channel video exporter</a> downloads a channel's videos to a CSV file, tags included.",
      ],
    },
    {
      h: "What are the limits of the YouTube tag extractor?",
      p: ["The YouTube tag extractor reads public data, so a few things are out of its reach:"],
      list: [
        "<b>Private and deleted videos.</b> The result says the video was not found or is private.",
        "<b>Tags beyond the first 60.</b> The extractor lists up to 60 tags. A 500-character field rarely holds more.",
        "<b>YouTube's exact character count.</b> The count leaves out the 2 extra characters YouTube adds for each tag with a space, as shown above.",
        "<b>Search volume and ranking.</b> The extractor shows which tags a video uses, not how many people search for them or whether the tags helped the video rank.",
        "<b>The shared daily quota.</b> All visitors share one YouTube Data API quota. If it runs out, the result says so, and it resets at midnight Pacific time.",
      ],
    },
  ],
  faq: [
    ["Can you see the tags on any YouTube video?", "You can see the tags on any public YouTube video or Short that has tags. Paste its link into the extractor. Private and deleted videos cannot be read, and many creators add no tags at all."],
    ["Why does the extractor say there are no tags on this video?", "The creator did not add any tags. Tags are optional in YouTube Studio, and YouTube Help says they play a minimal role in discovery, so many channels leave the field empty."],
    ["Does the tag extractor work on YouTube Shorts?", "Yes. Paste a Shorts link (youtube.com/shorts/…) or the Short's 11-character ID. Shorts carry tags in the same field as long videos."],
    ["Is it allowed to copy tags from another YouTube video?", "Tags are public metadata, so reading them is fine. Pasting another creator's list onto your video is a different matter: tags that do not describe your video mislead viewers, and YouTube Help says excessive tags are against its policies on spam, deceptive practices and scams. Keep only the tags that are true for your video."],
    ["What is the character limit for YouTube tags?", "YouTube allows 500 characters for the whole tag field, not per tag. The YouTube Data API counts one character for each separator and 2 extra characters for each tag that contains a space. The <a href=\"../youtube-tag-sorter/\">tag sorter</a> counts a list that way."],
    ["Are YouTube tags the same as hashtags?", "No. Tags are hidden in the Tags box in YouTube Studio, and the extractor reads those. Hashtags are written in the title or description, where viewers can see them. <a href=\"../../blog/youtube-hashtags-vs-tags/\">YouTube hashtags vs tags</a> compares the two."],
    ["Do I need to sign in or install anything?", "No. The tag extractor is free, needs no sign-up and runs in any browser. For tags on every video you watch without pasting links, install the free <a href=\"../../youtube-extension/\">Passive Array Chrome extension</a>."],
  ],
};
