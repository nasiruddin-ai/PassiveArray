// Long-form guide for /creator-tools/youtube-title-generator/. Merged into tools.js by build-tools.js.
// Matches COMPUTE["youtube-title-generator"] in public/shared.js: AI writer (api/creator-ai.js, schema yt_titles)
// when the server has an Anthropic API key, otherwise ytTitlesLocal(): all 10 YT_TITLE_PATTERNS in a seeded order,
// topic title-cased, counts 3, 5, 7, 10 by position. Related keywords reach the AI writer only.
// Length bands match analyzeTitle() so this page and the title analyzer agree.
module.exports = {
  seoTitle: "YouTube Title Generator: 10 Free Title Ideas | Passive Array",
  seoDescription: "Free YouTube title generator, no sign-up. Type your topic and get ten titles across different angles, each checked against the 60 characters shown in search.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube title generator give you?",
      p: ["The Passive Array YouTube title generator is a free tool, with no sign-up, that turns a video topic into ten YouTube title ideas. Type what your video is about, and optionally a few related keywords. Each of the ten titles comes with:"],
      list: [
        "<b>An angle label.</b> The titles are spread across eight angles (how-to, mistakes, list, comparison, question, story, contrarian and beginner), so you are choosing between real options rather than ten versions of one sentence.",
        "<b>A character count</b>, marked as fine up to 60 characters and flagged above that, roughly where YouTube starts cutting titles off in search and on phones.",
        "<b>A copy button for the whole set</b>, so you can paste all ten into your notes and pick later.",
      ],
      after: [
        "Two writers sit behind the tool, and the note under the result says which one wrote your titles. When the AI writer (Claude, from Anthropic) is available, it is told to keep each title under 60 characters with the main keyword near the start, to avoid clickbait the video cannot deliver and words in capitals, to use at most one emoji across the set, to work in your related keywords, and never to invent facts, numbers, results or names, using a [placeholder] instead. When it is not available, ten built-in title patterns are filled with your topic.",
        "Pick your favourite and score it with the <a href=\"../youtube-title-analyzer/\">YouTube title analyzer</a>.",
      ],
    },
    {
      h: "What are the ten built-in title patterns?",
      p: ["When the AI writer is off, the YouTube title generator uses the same ten patterns every time, in an order set by your topic. For the topic \"home coffee brewing\" it writes:"],
      table: {
        head: ["Pattern", "Angle", "Example (characters)"],
        rows: [
          ["How to {topic} (Step by Step)", "How-to", "How to Home Coffee Brewing (Step by Step) (41)"],
          ["{topic}: {n} Mistakes Everyone Makes", "Mistakes", "Home Coffee Brewing: 10 Mistakes Everyone Makes (47)"],
          ["Stop Doing This With {topic}", "Mistakes", "Stop Doing This With Home Coffee Brewing (40)"],
          ["{n} {topic} Tips That Actually Work", "List", "3 Home Coffee Brewing Tips That Actually Work (45)"],
          ["{topic} vs The Alternatives: Which Wins?", "Comparison", "Home Coffee Brewing vs The Alternatives: Which Wins? (52)"],
          ["Is {topic} Worth It? Honest Answer", "Question", "Is Home Coffee Brewing Worth It? Honest Answer (46)"],
          ["I Tried {topic} for 30 Days", "Story", "I Tried Home Coffee Brewing for 30 Days (39)"],
          ["The Truth About {topic} Nobody Tells You", "Contrarian", "The Truth About Home Coffee Brewing Nobody Tells You (52)"],
          ["{topic} Explained in Under 10 Minutes", "Beginner", "Home Coffee Brewing Explained in Under 10 Minutes (49)"],
          ["{topic} for Beginners: Everything You Need", "Beginner", "Home Coffee Brewing for Beginners: Everything You Need (54)"],
        ],
      },
      after: [
        "The patterns are starting points, not finished titles. Your topic goes in as you typed it with every word capitalised, so fix grammar (\"How to Home Coffee Brewing\" reads better as \"How to Brew Coffee at Home\") and acronyms (\"Seo\" back to \"SEO\"). The count of 3, 5, 7 or 10, \"for 30 Days\" and \"Under 10 Minutes\" are pattern words: change them to match your video, or drop them. Related keywords reach the AI writer only, and a long topic can push some patterns past 60 characters.",
      ],
    },
    {
      h: "How do you write a good YouTube title?",
      p: ["A good YouTube title leads with the phrase people search, makes one clear promise and keeps the important words inside the first 60 characters. Step by step:"],
      ordered: true,
      list: [
        "<b>Lead with the phrase people search.</b> If your video answers \"how to edit videos on iPhone\", those words belong at the start, not after a clever opener.",
        "<b>Make one clear promise.</b> A viewer should know what they get from the title alone: a fix, a list, a verdict, a story.",
        "<b>Keep the important part inside 60 characters.</b> Anything after that may be hidden in search and on mobile.",
        "<b>Add a specific detail.</b> A number, a timeframe or a named tool beats a vague adjective, as long as it is true for your video.",
        "<b>Write it to match the thumbnail.</b> The two are read together. They should add to each other, not repeat the same words.",
        "<b>Deliver what it promises.</b> A title that overpromises gets the click and loses the viewer early, and YouTube's spam policy does not allow titles that mislead viewers about what the video contains.",
      ],
      after: ["Not sure what phrase to lead with? Find one first with the <a href=\"../youtube-keyword-generator/\">keyword generator</a>, then come back here."],
    },
    {
      h: "How long should a YouTube title be?",
      p: ["A YouTube title can be up to 100 characters, according to YouTube Help, but far fewer are shown in most places. Exact cut-off points move with screen size and layout, so treat these bands as working guidance; they are the same bands the YouTube title analyzer scores:"],
      table: {
        head: ["Length", "What happens", "Title analyzer length score"],
        rows: [
          ["Under 25 characters", "Fully visible, but often too vague to show a clear promise", "45"],
          ["25 to 39 characters", "Fully visible; room for one more specific detail", "78"],
          ["40 to 60 characters", "Fully visible in search and on most phones", "100"],
          ["61 to 70 characters", "The end may be cut off on mobile", "62"],
          ["Over 70 characters", "Usually truncated in search and suggestions", "28"],
          ["Over 100 characters", "Over YouTube's limit, so it cannot be saved", "Not scored"],
        ],
      },
      after: ["The rule that matters more than length: put the words that sell the video in the first 60 characters, so a cut-off never hides them."],
    },
    {
      h: "What separates a strong YouTube title from a weak one?",
      p: ["A strong YouTube title usually differs from a weak one in three ways: it contains the words people search, it makes a specific promise, and the important words arrive early. Clever wording matters less:"],
      table: {
        head: ["Weak title", "Stronger title", "What changed"],
        rows: [
          ["My Morning Routine", "My 5am Morning Routine as a Teacher", "A specific, curious detail"],
          ["You WON'T BELIEVE This Camera Trick!!!", "This Camera Setting Fixes Blurry Photos", "A clear promise instead of shouting"],
          ["Vlog #47: Trying Some New Recipes This Week", "3 Easy Weeknight Dinners Under 20 Minutes", "Searchable words and a number up front"],
          ["Everything You Need to Know About Sourdough Bread Baking for Absolute Beginners", "Sourdough for Beginners: Your First Loaf", "Keyword first, under 60 characters"],
        ],
      },
      after: ["Your channel name and episode numbers mean nothing to someone who has never seen you. Save them for the description."],
    },
    {
      h: "Does the title affect how a video ranks?",
      p: [
        "Yes. YouTube Help lists how well \"the title, tags, description, and video content match your search query\" as part of relevance in YouTube search, and says a video's title, thumbnail and description are \"more important pieces of metadata\" for discovery than tags. The title is also the main thing people read before deciding whether to click, and engagement signals are another part of YouTube search ranking. A title that wins the click and keeps its promise is the strongest signal you control.",
        "YouTube now lets you test titles directly. As of December 2026, YouTube Studio's A/B test lets channels with advanced features test up to three titles, thumbnails or combinations on a long-form video, on a computer, and shows everyone the one with the highest watch time. Shorts cannot be tested.",
        "The rest of the text supports the title. Repeat the main phrase in the first two lines of the description with the <a href=\"../youtube-description-generator/\">description generator</a>. Add tags last with the <a href=\"../youtube-tag-generator/\">tag generator</a>, because YouTube says tags play only a minimal role, as we explain in <a href=\"../../blog/do-youtube-tags-still-matter/\">do YouTube tags still matter</a>.",
        "To see which titles are working in your niche right now, browse the <a href=\"../../research/outliers/\">outlier feed</a>: videos doing several times their channel's usual views. Study the pattern, not the wording.",
      ],
    },
  ],
  faq: [
    ["How many characters can a YouTube title have?", "Up to 100 characters, according to YouTube Help. Aim for about 60 or fewer, because longer titles are often cut off in search results and on phones."],
    ["Should my keyword be at the start of the title?", "Usually, yes. Words near the front are what a viewer reads first and are least likely to be cut off. If a natural sentence needs the keyword in the middle, keep it inside the first 60 characters."],
    ["Can I change a YouTube title after publishing?", "Yes, at any time in YouTube Studio. Many creators retitle a video that is getting impressions but few clicks. On a long-form video you can also run YouTube's A/B test with up to three titles instead of guessing; YouTube Help says a test should finish within two weeks."],
    ["Are clickbait titles bad for YouTube?", "Curiosity is fine. A title that misleads is not: YouTube's spam policy does not allow \"maliciously misleading titles\", such as a title offering a full sports match when the video shows only a clip, and viewers who feel tricked leave early. The AI writer is told never to promise what the video cannot back up."],
    ["Should I use capital letters or emoji in titles?", "Sparingly. One capitalised word for emphasis can work, but whole titles in capitals read as shouting and tend to lower trust. The AI writer avoids words in capitals and uses at most one emoji across the set; the built-in patterns use none."],
    ["Will the generator make up facts about my channel?", "It is not meant to. The AI writer is told never to invent facts, numbers, results or names and to use a [placeholder] instead. The built-in patterns contain fixed phrases such as \"for 30 Days\" or \"Under 10 Minutes\" and a count of 3, 5, 7 or 10, so change those to match your video before you publish."],
    ["What should I do after picking a title?", "Score it with the title analyzer, write the description around the same phrase, and make sure the thumbnail adds something the title does not say."],
  ],
};
