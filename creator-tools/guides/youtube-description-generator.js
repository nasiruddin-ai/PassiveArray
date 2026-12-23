// Long-form guide for /creator-tools/youtube-description-generator/. Merged into tools.js by build-tools.js.
// Matches the yt_description prompt in api/creator-ai.js and ytDescriptionLocal()/ytDescriptionOut() in public/shared.js:
// 5,000 character limit shown, first two lines previewed (first 90 characters), AI writes 4 to 6 placeholder chapters
// and 3 to 5 hashtags; the built-in template writes 5 chapters, 2 placeholder links, a "Related:" line with up to
// 4 related keywords, and hashtags from the topic plus up to 3 related keywords (spaces and symbols removed).
// YouTube facts checked December 2026: Help 57404 and 12948449 (5,000 characters, description tips),
// 9884579 (chapters), 6390658 (hashtags), 2801973 (spam policy, malicious clickbait).
module.exports = {
  seoTitle: "YouTube Description Generator With Timestamps | Passive Array",
  seoDescription: "Free YouTube description generator, no sign-up. Get a keyword-led opening, chapter timestamps, links and hashtags, with [placeholders] instead of made-up facts.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube Description Generator write?",
      p: ["The Passive Array YouTube Description Generator is a free tool, with no sign-up, that turns your video topic, optional notes and related keywords into one draft description, laid out in this order:"],
      list: [
        "<b>Two opening lines</b> that repeat your main keyword. These are the lines viewers see before they tap \"more\".",
        "<b>A short paragraph</b> on what the viewer will learn, taken from your notes.",
        "<b>A Timestamps section</b> with placeholder chapters in the form 00:00 Chapter name.",
        "<b>A Links section</b> with lines like [Your website] for you to fill in.",
        "<b>Hashtags</b> on the last line.",
      ],
      after: [
        "Under the text you see the character count against YouTube's 5,000-character limit, a preview of the first two lines, and how many timestamps and hashtags the description contains. Copy it with one click and paste it into YouTube Studio.",
      ],
    },
    {
      h: "Does the YouTube Description Generator make anything up?",
      p: [
        "No. The YouTube Description Generator writes anything it does not know as a placeholder in square brackets, so it does not invent your results, your client count, your sponsors or your links.",
        "When the AI writer is available, it is told to use only what your notes say and to put anything unknown in [square brackets]. The note under the result says \"Written by AI from your notes\" when it was used.",
        "When the AI writer is not available, a fixed template is filled with your topic instead. It writes five sample chapters (Intro, what the topic is, step by step, common mistakes, final tips), two placeholder links, a \"Related:\" line with up to four of your related keywords, and hashtags built from your topic plus up to three related keywords. If you leave the notes empty, it leaves a bracketed prompt for you to write two or three sentences yourself.",
        "Either way, the output is a draft. Replace every [square bracket], rewrite the template's \"In this video I walk through…\" line in your own voice, and set every timestamp to a real moment in your video before you publish.",
      ],
    },
    {
      h: "How do you write a good YouTube description?",
      p: ["A good YouTube description says what the video is about in its first lines, uses the words people search, and gives viewers a clear next step. YouTube's own tips for video descriptions (YouTube Help, checked December 2026) advise picking \"1-2 main words\" that describe the video and featuring them in both the title and the description, and writing a unique description for each video."],
      ordered: true,
      list: [
        "<b>Put the main phrase in the first line.</b> Use the words people search, the same ones that lead your title. The <a href=\"../youtube-keyword-generator/\">keyword generator</a> finds them.",
        "<b>Make the first two lines a reason to watch.</b> The start of the description is what viewers see before \"Show more\", so do not spend it on \"Hi everyone\" or a list of your socials.",
        "<b>Say what the viewer will learn, plainly.</b> Two or three sentences in your own words. This also tells YouTube what the video is about.",
        "<b>Add real chapter timestamps.</b> They let viewers skip to what they need and can show up as chapters on the progress bar.",
        "<b>Put links after the summary, not before it.</b> Your website, a free resource, a playlist of related videos. One clear next step beats ten links.",
        "<b>End with a few hashtags.</b> Three to five specific ones is plenty. Build a set with the <a href=\"../youtube-hashtag-generator/\">hashtag generator</a>.",
      ],
      after: ["For ready-made layouts for tutorials, reviews, vlogs, gaming, podcasts, music and Shorts, see <a href=\"../../blog/youtube-description-templates/\">YouTube description templates and examples</a>."],
    },
    {
      h: "How do you add chapters to a YouTube video with timestamps?",
      p: [
        "You add chapters to a YouTube video by listing timestamps in the description. As of December 2026, YouTube Help sets three rules: the first timestamp must be 00:00, the video needs at least three timestamps in ascending order, and each chapter must be at least 10 seconds long. Timestamps you add override YouTube's automatic chapters.",
        "Chapters are not available on every video. YouTube Help says they do not show on channels with an active strike, or on content that may be inappropriate for some viewers.",
        "The generator's timestamps are placeholders, not your real chapters. Here is how the template's sample list compares with what you should end up with:",
      ],
      table: {
        head: ["Template line", "What to replace it with"],
        rows: [
          ["00:00 Intro", "Keep 00:00, but name it after what happens, such as \"The problem\""],
          ["00:45 What the topic is", "The real second the explanation starts"],
          ["03:10 Step by step", "One line per step if the steps are long"],
          ["07:30 Common mistakes", "Delete it if your video has no such section"],
          ["10:00 Final tips", "The time your closing section actually begins"],
        ],
      },
      after: ["Name chapters with words people search, not inside jokes: a chapter called \"How to fix blurry photos\" tells viewers exactly what that part covers. Check the finished list with the <a href=\"../youtube-chapters-checker/\">YouTube chapters checker</a>."],
    },
    {
      h: "How many hashtags should a YouTube description have?",
      p: [
        "Three to five specific hashtags is enough for most YouTube descriptions. YouTube Help (checked December 2026) says up to three hashtags it considers most engaging appear by the video title, and if a video has more than 60 hashtags, YouTube ignores every hashtag on it.",
        "Hashtags contain no spaces and must relate directly to the video. The AI writer adds three to five. The built-in template joins the words of your topic into one hashtag, so a long topic such as \"how to price a sponsorship\" becomes #howtopriceasponsorship: swap it for a shorter one people actually use.",
        "Hashtags are not the same as tags. <a href=\"../../blog/youtube-hashtags-vs-tags/\">YouTube hashtags vs tags</a> explains what each one does.",
      ],
    },
    {
      h: "How long should a YouTube description be?",
      p: [
        "A YouTube description can be up to 5,000 characters, according to YouTube Help, but most videos need far fewer. What matters is that the first lines work on their own and that the rest is useful to someone who opens it.",
        "A description built by this tool is usually a few hundred characters before you add your own notes and links. A longer description only helps if the extra text is real: a fuller summary, chapter names, the resources you mention. Repeating keywords does not help, and YouTube's spam policy bans maliciously misleading titles, thumbnails and descriptions, so keep every line true to the video.",
        "The description supports the title rather than replacing it. Write the title first with the <a href=\"../youtube-title-generator/\">title generator</a>, then add tags last with the <a href=\"../youtube-tag-generator/\">tag generator</a>. Tags play a small role, as we explain in <a href=\"../../blog/do-youtube-tags-still-matter/\">do YouTube tags still matter</a>.",
      ],
    },
  ],
  faq: [
    ["What is the character limit for a YouTube description?", "5,000 characters, according to YouTube Help. The tool shows how many you have used. Only the start of the description shows before viewers tap \"more\", so put the important part there."],
    ["Will the AI invent facts about me or my video?", "No. It is told to use only what your notes say and to write anything unknown as a [placeholder]. The built-in template does the same. Replace every bracket before you publish."],
    ["Should I put keywords in my YouTube description?", "Yes, naturally. YouTube's own tips say to feature one or two main words in both the title and the description. Use your main phrase in the first line and related phrases where they describe the video. Repeating a keyword over and over does not help."],
    ["Do timestamps in the description really create chapters?", "Yes, when they follow YouTube's format: the first one at 00:00, at least three in ascending order, and each chapter at least 10 seconds long (YouTube Help, as of December 2026). The generated timestamps are samples, so set them to your real chapters."],
    ["How many hashtags should a YouTube description have?", "Three to five specific ones. The AI writes three to five; the built-in template makes one from your topic and one from each of up to three related keywords. Up to three appear by your title, and more than 60 makes YouTube ignore them all."],
    ["Can I edit a description after the video is live?", "Yes, at any time in YouTube Studio. Updating an old description with chapters, a clearer opening or a link to a newer video is a quick improvement."],
    ["What should I fill in the notes box?", "Three to five bullet points in your own words on what the video covers. The more specific they are, the better the summary paragraph. If you leave it empty, the tool leaves a placeholder for you to write that part."],
    ["Is the YouTube Description Generator free?", "Yes. It is free with no sign-up, and you never connect your YouTube account. Copy the result and paste it into YouTube Studio yourself."],
  ],
};
