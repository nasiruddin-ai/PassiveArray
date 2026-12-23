// Long-form guide for /creator-tools/youtube-channel-keywords-finder/. Matches
// COMPUTE["youtube-channel-keywords-finder"]: brandingSettings.channel.keywords via channels.list (action "channel").
// summarizeChannel() in lib/youtube.js splits the space-separated string, keeps "quoted phrases" together and
// keeps up to 100 keywords; topics are the last part of each topicDetails.topicCategories Wikipedia URL.
// The result shows keyword count, keyword chips, a copy box, a #/keyword/characters table, topics, subscribers,
// videos and country. It does not show the channel description.
// Facts checked 23 December 2026: developers.google.com/youtube/v3/docs/channels (keywords space-separated,
// quotes around multi-word keywords, max 500 characters; topicCategories = Wikipedia URLs), YouTube Help 2976814
// (Settings > Channel, Basic info, "You can add keywords related to your channel"), 146402 (tags "play a minimal
// role in your video's discovery").
module.exports = {
  seoTitle: "YouTube Channel Keywords Finder: See Any Channel's Keywords | Passive Array",
  seoDescription: "Free YouTube channel keywords finder. See the hidden channel keywords any YouTube channel set in its settings, plus its YouTube topics, ready to copy.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube channel keywords finder show?",
      p: ["The Passive Array YouTube channel keywords finder is a free tool, with no sign-up, that reads the channel keywords any YouTube channel saved in YouTube Studio, which viewers never see on the channel page. One lookup shows:"],
      list: [
        "<b>The keyword count</b>, or \"None set\" if the owner left the field empty.",
        "<b>Every keyword</b>, up to 100, as a numbered table with the length of each in characters, plus a box to copy the whole list.",
        "<b>The topics YouTube assigns</b> to the channel, such as \"Video game culture\" or \"Lifestyle (sociology)\".",
        "<b>The channel's subscribers, video count and country</b>, so you can check you found the right channel.",
      ],
      after: ["Everything is read live from the channel's public data in the official YouTube Data API. The finder only reads; it changes nothing on any channel."],
    },
    {
      h: "How do you see a YouTube channel's keywords?",
      ordered: true,
      list: [
        "Paste the channel's link or @handle. A plain name also works, but the finder takes YouTube's top search result for it, which can be the wrong channel.",
        "Press <b>Find channel keywords</b> and read the keyword list and the topics YouTube assigns to the channel.",
        "Copy the list to compare with your own channel settings.",
      ],
    },
    {
      h: "What are YouTube channel keywords?",
      p: [
        "YouTube channel keywords are words and phrases a channel owner types into YouTube Studio, under Settings, then Channel, then Basic info, to describe what the whole channel is about. They are separate from the tags on each video, and viewers never see them on the channel page.",
        "The YouTube Data API stores channel keywords as one string of up to 500 characters, separated by spaces, with quotation marks around multi-word keywords. The finder reads that string and keeps each quoted phrase together as one keyword. Because the keywords are part of the channel's public settings in the API, nothing private is involved.",
      ],
    },
    {
      h: "What is the difference between channel keywords and topics?",
      p: ["Channel keywords are chosen by the channel owner, while topics are YouTube's own classification of the channel's content, given in the YouTube Data API as links to Wikipedia articles. The finder shows each topic by its Wikipedia article name."],
      table: {
        head: ["", "Channel keywords", "Topics"],
        rows: [
          ["Who sets them", "The channel owner", "YouTube"],
          ["Where they come from", "Typed into Settings, Channel, Basic info in YouTube Studio", "YouTube's classification of the channel's content"],
          ["Format", "Free text, up to 500 characters", "Broad Wikipedia categories, such as \"Video game culture\""],
          ["What they tell you", "How the owner wants the channel to be understood", "How YouTube's systems describe the channel"],
        ],
      },
      after: ["When the two disagree, the topics show how YouTube classifies the content the channel actually uploads. YouTube does not publish how much either one affects search or recommendations."],
    },
    {
      h: "How are channel keywords different from video tags?",
      p: ["Channel keywords describe the whole YouTube channel once, while video tags are set separately on each video. YouTube Help says video tags \"play a minimal role in your video's discovery\" unless the video's topic is commonly misspelled, and it publishes no equivalent statement about channel keywords."],
      after: ["To see the tags on a single video, use the <a href=\"../youtube-tag-extractor/\">YouTube tag extractor</a>. To check a video's title, description and tags together, use the <a href=\"../youtube-video-seo-checker/\">video SEO checker</a>."],
    },
    {
      h: "How do you use channel keywords for competitor research?",
      p: ["Channel keywords show how competing YouTube channels describe their niche in their own words, so compare three or four of them:"],
      list: [
        "Look up the three or four channels closest to yours. The <a href=\"../youtube-lookalike-finder/\">lookalike finder</a> and <a href=\"../youtube-channel-comparison/\">channel comparison</a> help pick them.",
        "Note phrases several of them use. Those describe the niche the way creators in it see it.",
        "Use the descriptive words, not other channels' names. A keyword list full of rival brand names does not describe your channel.",
        "Then check how individual videos are tagged with the <a href=\"../youtube-tag-extractor/\">tag extractor</a>.",
      ],
    },
    {
      h: "What can the channel keywords finder not tell you?",
      p: ["The channel keywords finder shows what a channel owner saved, not whether those keywords work, and that leaves four limits:"],
      list: [
        "<b>No ranking effect.</b> YouTube does not say how much channel keywords count, so a long keyword list on a big channel is not proof that keywords made it big.",
        "<b>Empty lists are common.</b> Many channels never fill in the setting. \"None set\" is a real answer from the API, not an error.",
        "<b>Keywords can be stale.</b> An owner may have typed them years ago and changed direction since. Compare them with the channel's recent uploads and its topics.",
        "<b>A plain channel name can match the wrong channel.</b> Paste the link or @handle when two channels have similar names.",
      ],
    },
  ],
  faq: [
    ["Where do I add keywords to my own channel?", "In YouTube Studio, click Settings, then Channel, and find Keywords under Basic info. YouTube stores them as one space-separated list of up to 500 characters, with multi-word keywords in quotation marks, which is the format this finder reads back."],
    ["How many keywords can a YouTube channel have?", "The YouTube Data API limits channel keywords to 500 characters in total, not to a number of keywords. The finder shows up to 100 keywords for a channel."],
    ["Do channel keywords help a channel rank?", "YouTube does not say how much weight channel keywords carry. They are one of the few places you describe the whole channel, so fill them in accurately, but expect titles, descriptions and viewer behaviour to matter far more."],
    ["Why does a big channel have no keywords?", "Many channels never fill in this setting, including large ones that grew through their videos and audience. An empty list is common and not a mistake on this tool's side."],
    ["Are channel keywords the same as video tags?", "No. Channel keywords describe the whole channel and are set once in the channel settings. Video tags are set on each video, and YouTube says tags play a minimal role in discovery."],
    ["Is it allowed to look at another channel's keywords?", "Yes. Channel keywords are part of every channel's public data in the official YouTube Data API. This tool only reads them; it changes nothing."],
  ],
};
