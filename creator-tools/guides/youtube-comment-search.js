// Guide and FAQ for /creator-tools/youtube-comment-search/. Merged into tools.js by build-tools.js.
// Matches COMPUTE["youtube-comment-search"] in public/shared.js: comments from getComments (official
// commentThreads.list, up to 2,000 top-level, up to 5 replies each, order relevance or time, cached 6 hours),
// filtered in the browser by a case-insensitive substring on text and/or author (leading @ ignored),
// optional replies; table shows the first 100 matches, CSV (7 columns, no account) has all of them.
// Facts checked 23 December 2026: Comment History support.google.com/youtube/answer/6000976; YouTube Studio
// comment search support.google.com/youtube/answer/9482367 (desktop only, last 90 days, 100 characters, no
// search by user); "at most 5" replies and moderationStatus default developers.google.com/youtube/v3/docs/commentThreads(/list).
module.exports = {
  seoTitle: "YouTube Comment Search: Find Comments by Keyword or User | Passive Array",
  seoDescription: "Search YouTube comments on any video by keyword, phrase, hashtag or username. Free, no sign-up. See every match with a direct link and download them as CSV.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube Comment Search show?",
      p: ["The Passive Array YouTube Comment Search is a free tool, with no sign-up or browser extension, that reads the public comments on one YouTube video or Short through the official YouTube Data API and lists every comment containing the word, phrase, hashtag or username you type. The result shows:"],
      list: [
        "<b>Matching comments:</b> how many comments contain your search term.",
        "<b>Comments searched</b>, with or without replies, so you can see how much of the comment section was read.",
        "<b>Different people</b> who wrote the matches, and the total <b>likes on matching comments</b>.",
        "<b>A table of the first 100 matches</b> with the author, comment, likes and date. Your search term is highlighted, replies are marked, and each comment links straight to it on YouTube.",
      ],
      after: ["The <b>Download</b> button saves every match as a CSV file for Excel or Google Sheets, with 7 columns: author, author channel URL, comment text, likes, type (comment or reply), date posted and a link to the comment. The download needs no account."],
    },
    {
      h: "How do you search comments on a YouTube video?",
      p: ["To search the comments on a YouTube video, paste the video's link into YouTube Comment Search, type what you are looking for and press <b>Search comments</b>:"],
      ordered: true,
      list: [
        "Copy the video's link from the address bar or the Share button. Shorts, youtu.be and live stream links work too.",
        "Paste it above and type the word, phrase, hashtag or username to find.",
        "Choose where to search: comment text and usernames (the default), text only, or usernames only.",
        "Choose whether to include replies, whether to read top comments or the newest first, and how many comments to read: up to 500, 1,000 or 2,000.",
        "Press <b>Search comments</b>. Click any match to open it on YouTube, or download the list.",
      ],
      after: ["The search ignores capital letters and matches any part of a word: \"refund\" matches \"refunds\" and \"refunded\", while \"refund policy\" only matches comments with that exact phrase. Shorter search terms find more."],
    },
    {
      h: "How do you search YouTube comments by username?",
      p: [
        "To search YouTube comments by username, choose <b>Usernames only</b> and type the commenter's name, with or without the @. YouTube Comment Search then lists every comment and reply by that person among the comments it read on that video. Part of a name is enough: \"maya\" finds @maya and @mayacooks.",
        "The default setting, <b>Comment text and usernames</b>, also finds comments that mention the person, so typing @maya finds comments by @maya and comments that tag @maya.",
        "A username search works inside one video only. No tool can list one person's comments across all of YouTube: the YouTube Data API returns comments by video or channel, not by commenter, and YouTube Help says YouTube Studio's own comment search cannot search for comments from specific users.",
      ],
    },
    {
      h: "Can you search comments on YouTube itself?",
      p: [
        "Viewers cannot: a YouTube watch page has no box for searching a video's comments, as of December 2026. Channel owners get one comment search, in YouTube Studio. YouTube Help says the Search filter on YouTube Studio's Comments page is \"only available on YouTube Studio on your computer\", covers comments from the last 90 days, takes a query of up to 100 characters, uses AI to match meaning as well as keywords, and cannot search for comments from specific users.",
      ],
      table: {
        head: ["", "YouTube Studio comment search", "Passive Array YouTube Comment Search"],
        rows: [
          ["Videos it searches", "Your own channel only", "Any public video or Short"],
          ["Comments it covers", "The last 90 days", "Up to 2,000 top-level comments, plus up to 5 replies each"],
          ["Search by username", "No", "Yes"],
          ["How it matches", "Keywords plus AI meaning", "Exact text, ignoring capital letters"],
        ],
      },
      after: ["Use YouTube Studio for meaning-based searches on your own channel, and YouTube Comment Search for exact words, usernames or another creator's video."],
    },
    {
      h: "How do you find your own comments on YouTube?",
      p: ["To find a comment you wrote yourself, open <b>Comment History</b> in your YouTube account. YouTube Help says Comment History lets you \"view public comments you've left across YouTube\", and clicking a comment opens the video it is on. If you already know the video, a <b>Usernames only</b> search for your own name in YouTube Comment Search finds your comments on it too."],
    },
    {
      h: "What can YouTube Comment Search not find?",
      p: ["YouTube Comment Search reads up to 2,000 top-level comments per video, plus up to 5 replies to each, so very busy videos and long reply threads are only partly searched. These limits come from the YouTube Data API and apply to every tool built on it, as of December 2026:"],
      table: {
        head: ["It can", "It cannot"],
        rows: [
          ["Search up to 2,000 comments on one video, plus up to 5 replies to each", "Search every comment on a video with hundreds of thousands of them"],
          ["Find everything one username wrote on that video", "Find one person's comments across all of YouTube"],
          ["Find comments that mention a word, link, hashtag or emoji", "Find comments that are held for review, flagged as likely spam or deleted"],
          ["Read top comments or the newest first", "Read replies beyond the first 5 in a long thread"],
        ],
      },
      after: [
        "Google's API reference says each comment thread includes \"at most 5\" replies. The API returns published comments by default: comments held for review, including those YouTube classes as likely spam, can be listed only by the channel owner or someone who manages the channel's comments, and deleted comments are gone. Passive Array keeps each read of a video for up to 6 hours, so a comment posted in the last few hours may not show up yet.",
        "On a very busy video, run the search twice, once with top comments and once with newest first, to cover two different slices of the comment section. The result says when a video has more comments than were read.",
      ],
    },
    {
      h: "What do creators and brands use YouTube comment search for?",
      list: [
        "<b>Find questions to answer:</b> search \"how\", \"why\" or \"?\" and reply to the ones still waiting. A reply is a reason for that viewer to come back.",
        "<b>Check a giveaway:</b> search the giveaway keyword to see how many people entered, then draw fairly with the <a href=\"../youtube-comment-picker/\">YouTube comment picker</a>.",
        "<b>Spot spam patterns:</b> search \"telegram\" or \"whatsapp\" to see if scammers are working your comments, then block the phrases with the <a href=\"../youtube-blocked-words-list/\">blocked words list generator</a>.",
        "<b>Track a sponsor or product mention:</b> brands can see how viewers reacted to an integration before booking the next one.",
        "<b>Keep everything:</b> to save the full comment section rather than the matches, use the <a href=\"../youtube-comment-exporter/\">YouTube comment exporter</a>. For a summary of questions, reply rate and top words, use the <a href=\"../youtube-comment-analyzer/\">YouTube comment analyzer</a>.",
      ],
    },
  ],
  faq: [
    ["Can you search YouTube comments?", "Yes, with a tool. A YouTube watch page has no comment search, and the Search filter in YouTube Studio covers only your own channel's comments from the last 90 days. Paste any public video link into YouTube Comment Search, type a word or a username, and every matching comment it can read is listed with a link to it."],
    ["How do I search YouTube comments by user?", "Choose \"Usernames only\" and type the name, with or without the @. You see everything that person wrote among the comments read on that video. No tool can search one person's comments across all of YouTube."],
    ["How do I find a specific comment on a YouTube video?", "Search a word you remember from it. Short, distinctive words work best. If the video is very busy, search once with top comments and once with newest first."],
    ["How do I find a comment I made on YouTube?", "Open Comment History in your YouTube account. YouTube Help says it shows the public comments you have left across YouTube, and clicking one takes you to the video."],
    ["Why can't I find a comment I know is there?", "The comment may be held for review, flagged as spam, deleted, or a reply beyond the first 5 in a long thread, and the YouTube Data API does not return those. On huge videos it may be beyond the 2,000 comments read, and a comment posted in the last few hours may not be in the results yet, because each read is kept for up to 6 hours."],
    ["Does the search include replies?", "Yes, by default. The YouTube Data API sends up to 5 replies with each comment, and those are searched too; matching replies are marked as replies in the table. Choose \"Leave out\" to search top-level comments only."],
    ["Is this YouTube comment search free?", "Yes. No account, no extension and no sign-up, and the CSV download is free too. It reads public comments only and posts nothing."],
    ["Can I search comments on Shorts?", "Yes. Paste the Shorts link the same way as a normal video. Live stream links work too, but live chat messages are not comments, so they are not searched."],
  ],
};
