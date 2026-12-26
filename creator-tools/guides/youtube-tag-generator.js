// Long-form guide for /creator-tools/youtube-tag-generator/. Merged into tools.js by build-tools.js.
// Matches ytTagsLocal() / ytTagsOut() in public/shared.js and SCHEMAS.yt_tags in api/creator-ai.js:
// built-in list = topic + 10 fixed variations (tutorial, how to, for beginners, tips, year, explained, best, guide,
// mistakes, learn) + related keywords + the topic's first word, last word and first two words; tags over 30 characters
// are skipped and tags stop being added once sum(tag length + 1) would pass 480. The result's count joins tags with
// ", " (2 characters per separator) and does not add the Data API's 2 extra characters per tag containing a space.
// The AI writer is asked for 20 to 30 tags under 480 characters; its list is not capped in code.
module.exports = {
  seoTitle: "YouTube Tag Generator: Free Tags for Your Video | Passive Array",
  seoDescription: "Free YouTube tag generator, no sign-up. Type your topic for a copy-ready tag list sized for YouTube's 500-character limit, plus what tags still do in 2026.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube tag generator give you?",
      p: ["The Passive Array YouTube tag generator is a free tool, with no sign-up, that turns the topic you type into a comma-separated tag list you can paste straight into YouTube Studio. The list is built from five kinds of tag:"],
      list: [
        "<b>The exact keyword</b>, as you typed it, in lowercase.",
        "<b>Long-tail variations</b>: the keyword plus words such as <b>tutorial</b>, <b>for beginners</b>, <b>tips</b>, <b>explained</b>, <b>guide</b> or the current year.",
        "<b>Realistic misspellings</b>, only when the AI writer is on and your subject is commonly misspelled. The built-in list never invents misspellings.",
        "<b>Broad terms</b>: for a topic of two or more words, the built-in list adds its first word, its last word and its first two words.",
        "<b>Your related keywords</b>, if you add any in the optional box.",
      ],
      after: [
        "The result shows how many tags you got, how many of YouTube's 500 characters the list uses, and whether the AI writer or the built-in list wrote it. The built-in list fills fixed patterns with your topic, so some tags read awkwardly, such as \"how to home espresso machine\". Delete those before you paste.",
      ],
    },
    {
      h: "How does the generator keep the tag list under 500 characters?",
      p: [
        "The YouTube tag generator's built-in list stops adding tags once its own count reaches 480 characters, counting each tag plus one character for its separator, and it skips any single tag longer than 30 characters. The AI writer is asked for 20 to 30 tags under 480 characters.",
        "YouTube counts the same list differently. The <a href=\"https://developers.google.com/youtube/v3/docs/videos\" target=\"_blank\" rel=\"noopener\">YouTube Data API reference</a> (checked December 2026) says the tags have \"a maximum total length of 500 characters\", that the separators between tags count, and that \"tags containing spaces count as wrapped in quotation marks, adding 2 characters\". The count in the generator's result adds a comma and a space between tags but not those 2 extra characters, so a list of mostly multi-word tags uses more of YouTube's limit than the result shows. Lists made on December 23, 2026:",
      ],
      table: {
        head: ["Topic and related keywords typed", "Tags", "Count shown by the generator", "Count by the Data API rule"],
        rows: [
          ["squarespace seo, no related keywords", "13", "279", "289"],
          ["home espresso machine, 3 related keywords", "15", "341", "353"],
          ["sourdough, 18 related keywords", "24", "502", "525, over the limit"],
        ],
      },
      after: [
        "A short topic with a few related keywords lands well inside the limit. A long list of related keywords can push it over, so if the count passes about 450, delete the weakest tags. For an exact count, paste the list into the <a href=\"../youtube-tag-sorter/\">YouTube tag sorter</a>, which counts characters the way the Data API does and drops the tags that would go past 500.",
      ],
    },
    {
      h: "How do you add tags to a YouTube video?",
      ordered: true,
      list: [
        "Type your topic in the box above, add a few related keywords if you have them, and press <b>Generate</b>.",
        "Read the list and delete anything that does not describe your video. A tag that is true for a different video is worse than no tag.",
        "Press <b>Copy</b>.",
        "Sign in to YouTube Studio, select <b>Content</b> in the left menu, select the video, and click <b>Show more</b>. During an upload, the Tags box is under the more options section of the <b>Details</b> step.",
        "Paste into the <b>Tags</b> box. YouTube Studio splits the pasted list at each comma and turns every phrase into a tag.",
        "Press <b>Save</b>.",
      ],
      after: ["YouTube Help's <a href=\"https://support.google.com/youtube/answer/146402\" target=\"_blank\" rel=\"noopener\">tags page</a> gives the same Content and Show more steps, and says tags can also be edited in the YouTube mobile app. Changing tags after a video is published does not reset its views or comments."],
    },
    {
      h: "Do YouTube tags still help with ranking?",
      p: [
        "YouTube tags help a little with ranking, and less than most tag tools suggest. The YouTube Help page on tags (checked December 2026) says: \"Tags can be useful if the content of your video is commonly misspelled. Otherwise, tags play a minimal role in your video's discovery.\" The same page says \"Your video's title, thumbnail, and description are more important pieces of metadata for your video's discovery.\"",
        "YouTube's <a href=\"https://support.google.com/youtube/answer/16090438\" target=\"_blank\" rel=\"noopener\">How YouTube search works</a> page names relevance, engagement and quality as the ranking elements, and describes relevance as \"how well the title, tags, description, and video content match your search query.\" Tags are one relevance input among several, and no tag can supply engagement such as watch time. <a href=\"../../blog/do-youtube-tags-still-matter/\">Do YouTube tags still matter</a> covers the evidence in more detail.",
        "Treat tags as a five-minute job, not a ranking strategy. The generator makes that five minutes one click.",
      ],
      table: {
        head: ["Tags are good for", "Tags will not"],
        rows: [
          ["Catching common misspellings of your subject", "Rank a video with a weak title"],
          ["Brand and product names people spell several ways", "Rescue a video people leave in the first thirty seconds"],
          ["Terms in a second language your audience searches in", "Make up for a thumbnail nobody clicks"],
          ["Giving YouTube a hint when the title and transcript are thin", "Help if they describe a different video"],
        ],
      },
    },
    {
      h: "How many tags should a YouTube video have?",
      p: [
        "YouTube sets no number of tags, only the 500-character total for the whole tag field. That fits about 25 to 30 tags of around 15 characters each, but a focused list of 5 to 15 accurate tags covers the main keyword, its variations, its spellings and its other-language versions.",
        "More is not better. YouTube Help warns that \"Adding excessive tags to your video description is against our policies on spam, deceptive practices, and scams.\" If a tag would surprise a viewer who clicked on it, delete it.",
        "A sensible order is the main keyword first, then its long-tail variations, then names and spellings, then one or two broad category terms. Stop around 480 characters so a later edit does not push the list over the 500-character limit.",
      ],
    },
    {
      h: "What are better ways to choose tags for your video?",
      ordered: true,
      list: [
        "<b>See what top videos use.</b> Tags are hidden from viewers but still sit in the page. The <a href=\"../youtube-tag-extractor/\">YouTube tag extractor</a> reads any video's tags, and the guide on <a href=\"../../blog/how-to-find-youtube-video-tags/\">how to find any video's tags</a> shows free ways to read them by hand.",
        "<b>Get suggestions inside YouTube Studio.</b> The free <a href=\"../../youtube-extension/\">Passive Array extension</a> adds a panel under the Tags box, with tags ranked by how many of the top-ranking videos for your title actually use them.",
        "<b>Start from a real search phrase.</b> Use the <a href=\"../youtube-keyword-generator/\">keyword generator</a> to find the exact phrase your video answers, then generate tags from that phrase.",
        "<b>Put the effort where it counts.</b> Write the title with the <a href=\"../youtube-title-generator/\">title generator</a> and the first two lines with the <a href=\"../youtube-description-generator/\">description generator</a>. YouTube Help names the title, thumbnail and description as more important than tags.",
      ],
      after: ["Hashtags are a different field. They go in the title or description, and YouTube Help says \"up to three hashtags that are considered most engaging will appear by your video title\"; a video with more than 60 hashtags has all of them ignored. Build those with the <a href=\"../youtube-hashtag-generator/\">YouTube hashtag generator</a>."],
    },
    {
      h: "What does the YouTube tag generator not do?",
      p: ["The YouTube tag generator writes a tag list from the words you give it, so these checks are left to you:"],
      list: [
        "<b>Search demand.</b> No search volume is shown for any tag. Check demand for the main phrase in YouTube search or with the <a href=\"../youtube-keyword-generator/\">keyword generator</a>.",
        "<b>Exact YouTube character count.</b> The count leaves out the 2 extra characters YouTube adds for each tag with a space. Use the <a href=\"../youtube-tag-sorter/\">tag sorter</a> for the exact figure.",
        "<b>Misspellings on the built-in list.</b> Without the AI writer, add realistic misspellings yourself, such as \"expresso machine\" for an espresso video.",
        "<b>Ranking.</b> No tag list can make a video rank. The title, thumbnail, description and how long viewers watch carry far more weight.",
      ],
    },
  ],
  faq: [
    ["What is the character limit for YouTube tags?", "YouTube tags have a 500-character limit for the whole tag field, not per tag. The YouTube Data API counts the separators between tags, and each tag containing a space counts 2 extra characters, as if wrapped in quotation marks. The generator's count leaves out those 2 extra characters, so stop around 480 or check the list in the <a href=\"../youtube-tag-sorter/\">tag sorter</a>."],
    ["Do YouTube tags help with SEO?", "Only a little. YouTube Help says tags \"play a minimal role in your video's discovery\" and are mainly useful when your video's subject is commonly misspelled. Your title, thumbnail and description matter more, and so does how long viewers watch."],
    ["How many tags should I use on a YouTube video?", "YouTube sets no number, only the 500-character total. A focused list of 5 to 15 accurate tags is usually enough; the field fits about 25 to 30 short ones. Delete anything that does not describe this exact video."],
    ["Should I copy tags from a popular video?", "You can read them as research, but copying them wholesale is close to useless. Their tags describe their video. Read them with the <a href=\"../youtube-tag-extractor/\">tag extractor</a>, look for phrases several top videos share, then use those words in your title and description, where they do more work."],
    ["Are YouTube tags the same as hashtags?", "No. Tags are hidden in the Tags box in YouTube Studio. Hashtags are written in the title or description, are visible to viewers, and YouTube shows up to three of the most engaging ones by the title."],
    ["Can I change tags after I publish a video?", "Yes. Open the video in YouTube Studio, click Show more, edit the Tags box and save. YouTube Help says tags can also be edited in the YouTube mobile app. Changing tags does not reset views or comments."],
    ["Is this tag generator using AI?", "The YouTube tag generator uses an AI writer when one is switched on for the site, and its built-in list when it is not. The result says which one wrote your list. Neither adds tags unrelated to what you typed, and only the AI writer adds misspellings."],
  ],
};
