// Long-form guide for /creator-tools/youtube-keyword-generator/. Merged into tools.js by build-tools.js.
// Matches KW_GROUPS and COMPUTE["youtube-keyword-generator"] in public/shared.js: 7 groups x 5 patterns = 35 phrases,
// plus 3 niche phrases when a niche is picked (20 niches, NICHES in tools.js); year phrases use YEAR_NOW (visitor's clock).
// Opportunity score parts match pages/research-pages.js. The full manual method lives in the blog post free-youtube-keyword-research.
module.exports = {
  seoTitle: "YouTube Keyword Generator: Free Long-Tail Ideas | Passive Array",
  seoDescription: "Free YouTube keyword generator, no sign-up. Turn one seed keyword into long-tail phrases grouped by search intent, then check which ones you can rank for.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube keyword generator do?",
      p: ["The Passive Array YouTube keyword generator is a free tool, with no sign-up, that combines one seed keyword, such as <b>home workout</b> or <b>squarespace seo</b>, with 35 common search patterns and returns 35 long-tail phrases in seven groups by what the searcher wants:"],
      table: {
        head: ["Group", "Example patterns", "What wins it"],
        rows: [
          ["How-to and tutorials", "how to {keyword}, {keyword} tutorial", "A walkthrough that finishes the job on screen"],
          ["Beginner", "{keyword} for beginners, {keyword} basics", "Assume nothing, define the terms"],
          ["Questions", "what is {keyword}, is {keyword} worth it", "Answer in the first 30 seconds, then justify it"],
          ["Best and comparison", "best {keyword}, {keyword} vs", "A real test, with a verdict you commit to"],
          ["Problems and mistakes", "{keyword} mistakes, {keyword} not working", "Name the mistake, show the fix"],
          ["Current and trending", "{keyword} plus the current year, {keyword} update", "Date it clearly and update it yearly"],
          ["Tools and money", "free {keyword} tool, {keyword} alternatives", "Show it working, name the price"],
        ],
      },
      after: [
        "Pick a niche from the menu (20 choices, from beauty to web design) and the generator adds three phrases narrowed to that audience, such as \"best {keyword} for {niche}\". Copy the whole list with one click.",
        "The YouTube keyword generator builds every phrase by a fixed pattern, right in your browser. There is no AI and no live data, so a phrase on the list is a candidate, not proof that anyone searches it.",
      ],
    },
    {
      h: "How do you find keywords for YouTube videos?",
      p: ["You find YouTube keywords by turning a broad seed into specific phrases, confirming that people type them, and checking whether a video like yours can rank:"],
      ordered: true,
      list: [
        "Type a short seed keyword of one to three words. Broad is fine here; the generator does the narrowing.",
        "Optionally pick your niche, then run it.",
        "Scan the groups and pick the phrases that match a video you could actually make well.",
        "Type each shortlisted phrase into YouTube's search box. If autocomplete offers it, or something very close, real people are searching it.",
        "Look at who ranks for it today. That tells you whether you can win it, which matters more than how popular it is.",
      ],
      after: ["Steps 4 and 5 turn a candidate into a keyword. The free Passive Array <a href=\"../../research/\">YouTube keyword research tool</a> does both from live YouTube data: autocomplete suggestions, the current top 10 and an opportunity score. The manual method is in <a href=\"../../blog/free-youtube-keyword-research/\">free YouTube keyword research</a>."],
    },
    {
      h: "Why does the YouTube keyword generator show no search volume?",
      p: [
        "The YouTube keyword generator shows no search volume because no tool outside YouTube can measure it. The YouTube Data API that outside tools are built on returns search results, view counts and channel data, but no search volume. A \"monthly searches\" figure in a YouTube keyword tool is modelled, usually from Google web search data or browsing panels, and then shown with more precision than it has earned.",
        "The free sources that do exist measure something else. <b>Google Trends</b>, with the search type set to YouTube Search, shows relative interest on a 0 to 100 scale; Google's Trends help says each data point is divided by total searches for that place and time, so the result compares popularity and is not a count of searches. <b>YouTube Studio Research</b> (Insights, then Research, on a computer) shows high-performing videos on a topic, with filters such as views, subscribers, upload date and Outlier Score, as of December 2026; YouTube Help does not mention search volume, and only a channel owner can open it.",
        "What you can measure is more useful anyway. Search the phrase and look at the first ten results:",
      ],
      list: [
        "<b>How big are the channels?</b> If every result comes from a channel with millions of subscribers, the topic is settled. If channels under 100,000 subscribers hold spots, the door is open.",
        "<b>Is any video outperforming its channel?</b> More views than the channel has subscribers means the topic pulls in new viewers through search and suggestions.",
        "<b>How old are the top results?</b> If the best answers are years old, there is room for a current one.",
        "<b>Do they actually answer the phrase?</b> Loosely related results mean nobody has made the right video yet.",
      ],
      after: [
        "The <a href=\"../../research/\">research page</a> turns those four questions into an opportunity score out of 100 from measured data: competing videos, the share of top-10 channels under 100,000 subscribers, average views of the top 10 and freshness.",
      ],
    },
    {
      h: "What is the difference between short-tail and long-tail YouTube keywords?",
      p: ["A short-tail YouTube keyword is one or two broad words, such as \"home workout\", and a long-tail keyword is a longer, specific phrase, such as \"home workout for beginners with no equipment\". Most new and small channels win on long-tail first, because the searcher's intent is clear and fewer big channels have answered it."],
      table: {
        head: ["", "Short-tail", "Long-tail"],
        rows: [
          ["Example", "home workout", "home workout for beginners with no equipment"],
          ["What the searcher wants", "Unclear: ideas, a routine, gear?", "Clear: a routine they can start today"],
          ["Who usually ranks", "Large, established channels", "A mix, often including small channels"],
          ["Best use", "Your channel's overall topic", "The title of a single video"],
        ],
      },
      after: ["The best target is a specific long-tail phrase inside a popular subject: the particular question people ask that nobody has answered properly this year."],
    },
    {
      h: "How does YouTube rank videos for a keyword?",
      p: [
        "YouTube ranks search results on three main elements, according to YouTube Help as of December 2026: relevance, engagement and quality. Relevance is \"how well the title, tags, description, and video content match your search query\". Engagement uses signals such as watch time for that query. Quality looks for channels that show expertise, authoritativeness and trustworthiness on the topic. YouTube may also personalise results using a viewer's search and watch history.",
        "A keyword therefore gets a video considered, but viewers decide whether it stays. A phrase that matches your title and description will not hold a position if people who search it leave early. Pick the phrase you can answer best, not the one that looks biggest.",
      ],
    },
    {
      h: "Where should you use your YouTube keyword once you pick it?",
      p: ["Use your YouTube keyword in the title first, then the description, the video itself and the tags, in that order of importance:"],
      ordered: true,
      list: [
        "<b>Put it near the front of your title</b>, in natural language. The <a href=\"../youtube-title-generator/\">title generator</a> writes ten options around it.",
        "<b>Repeat it in the first two lines of the description</b>, which are all a viewer sees before tapping more. The <a href=\"../youtube-description-generator/\">description generator</a> lays this out for you.",
        "<b>Say it in the first thirty seconds.</b> YouTube's search help counts the video content among relevance inputs, and hearing the phrase tells the viewer they found the right video.",
        "<b>Add it as your first tag</b>, with a few variations from the <a href=\"../youtube-tag-generator/\">tag generator</a>. YouTube says tags \"play a minimal role\" in discovery unless your subject is commonly misspelled, so tags come last, not first.",
      ],
      after: ["Still deciding what your channel should cover? Compare whole subjects on earning potential and competition with the <a href=\"../youtube-niche-finder/\">YouTube niche finder</a>."],
    },
    {
      h: "What does the YouTube keyword generator not do?",
      p: ["The YouTube keyword generator writes candidates only, so these limits apply:"],
      list: [
        "<b>No demand or competition data.</b> The generator does not check whether a phrase is searched or who ranks for it. Use autocomplete and the <a href=\"../../research/\">research page</a> for that.",
        "<b>Some phrases read awkwardly.</b> The same 35 patterns are applied to every seed, so a few results need editing, and \"{keyword} vs\" needs a second option added before it becomes a real search.",
        "<b>English patterns only.</b> The modifiers are English words, so a seed in another language gives mixed phrases.",
        "<b>The year changes.</b> The year phrases use the current year on your device, so lists made in January show the new year straight away.",
      ],
    },
  ],
  faq: [
    ["Does this tool show YouTube search volume?", "No, on purpose. No tool outside YouTube has YouTube's search volume, so any figure you see elsewhere is an estimate. Google Trends shows relative interest, not counts. The <a href=\"../../research/\">research page</a> shows what can be measured instead: how the videos ranking for a phrase are actually performing."],
    ["Are these keywords real YouTube searches?", "They are built from common search patterns combined with your seed keyword. Many will be searched, but not all. Confirm a phrase by typing it into YouTube's search box and seeing whether autocomplete offers it, or run it through the research page, which uses YouTube's own autocomplete."],
    ["How do I know if I can rank for a keyword?", "Search it on YouTube and look at the top ten. If channels smaller than yours are ranking, especially with more views than they have subscribers, the topic is open. If every result is from a channel with millions of subscribers, pick a narrower phrase."],
    ["How many keywords should I target in one video?", "One main phrase, plus two or three close variations that come up naturally. A video that tries to rank for ten unrelated phrases usually ranks for none of them."],
    ["What is the difference between a keyword and a tag?", "A keyword is the phrase you want the video to be found for, and it belongs in your title, description and script. Tags are a hidden field YouTube says plays a minimal role in discovery, so tags are where a keyword goes last, not first."],
    ["Is the YouTube keyword generator good for Shorts?", "Yes, for picking a clear topic. YouTube's search help applies the same relevance inputs to every video, but Shorts are also shown in the Shorts feed, where viewers swipe rather than search, so the first second of a Short matters more than its keyword."],
  ],
};
