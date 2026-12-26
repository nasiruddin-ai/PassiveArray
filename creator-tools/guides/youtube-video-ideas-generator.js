// Long-form guide for /creator-tools/youtube-video-ideas-generator/. Merged into tools.js by build-tools.js.
// Matches the yt_ideas prompt in api/creator-ai.js (12 ideas, hook under 15 words, format respected; the shared
// system prompt says never invent facts) and ytIdeasLocal() in public/shared.js (12 of the 30 IDEA_PATTERNS, which are
// shared with the Instagram content ideas generator, seeded from niche + audience, so the same inputs give the same set;
// the format box only sets the label in built-in mode). The built-in set is used when the AI reply fails.
// Sources: YouTube Help 15424877 (3-minute Shorts), 17232321 (Research), 15575509 (Inspiration tab), 9314415 (Intro key moment).
module.exports = {
  seoTitle: "YouTube Video Ideas Generator: 12 Free Ideas | Passive Array",
  seoDescription: "Free YouTube video ideas generator, no sign-up. Type your niche and audience to get twelve specific video ideas, each with an opening hook and a format.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube Video Ideas Generator give you?",
      p: ["The Passive Array YouTube Video Ideas Generator is a free tool, with no sign-up, that turns your niche and audience into twelve YouTube video ideas. Type what your channel is about and who watches it, then pick a format: a mix, long-form only, or Shorts only. Each of the twelve ideas has:"],
      list: [
        "<b>A title you could publish</b>, not a vague category like \"tips\" or \"vlogs\".",
        "<b>A hook</b>: the first line you would say on camera, written to hold viewers through the opening seconds.",
        "<b>A format</b>, Shorts or Long-form, so you know what kind of video each idea wants.",
      ],
      after: [
        "Copy all twelve with one click. Each line comes out as the title followed by its hook, ready for a notes app or a content calendar.",
      ],
    },
    {
      h: "Where do the video ideas come from?",
      p: ["The YouTube Video Ideas Generator writes its twelve ideas with an AI writer, and falls back to a built-in set of content patterns when the AI writer is unavailable:"],
      table: {
        head: ["", "AI writer", "Built-in patterns"],
        rows: [
          ["How the ideas are made", "Written for your exact niche and audience", "12 patterns picked from a pool of 30, filled with your niche and audience"],
          ["Same inputs, same ideas?", "No, each run is written fresh", "Yes, the set is picked from your wording"],
          ["Format choice", "Respected: Shorts only gives twelve Shorts ideas", "Sets the label on each idea, not which ideas you get"],
          ["Hook", "Under 15 words, the first spoken line", "A fixed line that goes with each pattern"],
        ],
      },
      after: [
        "The AI writer is instructed to make every title specific enough to film tomorrow, to keep each hook under 15 words, to vary the angle across how-to, mistakes, comparison, story, test and contrarian, and to respect your format choice. Like every generator on Passive Array, it is instructed never to invent facts, numbers or testimonials.",
        "In built-in mode, change the wording to see a different set, for example \"home espresso\" instead of \"coffee at home\". The built-in pool is shared with the Passive Array <a href=\"../instagram-content-ideas-generator/\">Instagram content ideas generator</a>, so a few patterns, such as a poll or an \"ask me anything\", suit a YouTube community post or a live Q&amp;A better than an upload. Skip any idea that does not fit your channel.",
        "Some patterns assume you have something to show, such as a client story or a before and after. Only film those if you have the real story. An idea is a prompt, not a claim you have to make.",
      ],
    },
    {
      h: "How do you pick the right YouTube video idea?",
      p: ["Twelve ideas are a shortlist, not a schedule. Run each idea from the YouTube Video Ideas Generator past these five checks before you film it:"],
      ordered: true,
      list: [
        "<b>Can you deliver on the title?</b> If the video cannot back up the promise, viewers leave early, and that does more harm than a modest title.",
        "<b>Is anyone searching for it?</b> Put the core phrase into the <a href=\"../youtube-keyword-generator/\">YouTube keyword generator</a>, then search it on YouTube and look at who ranks. Channels your size getting good views is a good sign.",
        "<b>Has a similar video worked recently?</b> YouTube Studio's Research tab (on desktop: Insights, then Research, as of December 2026) shows high-performing videos in your niche, with filters for Shorts or videos, upload date, subscribers and an Outlier Score for videos doing well above their channel's average.",
        "<b>Does the hook work out loud?</b> Say it to camera. If it sounds like an advert, rewrite it in the words you would use with a friend.",
        "<b>Would your current viewers want it?</b> Ideas that pull a different audience can grow a channel, but too many confuse it.",
      ],
      after: ["For more ways to find ideas by hand, from search suggestions to comments, see <a href=\"../../blog/youtube-video-ideas-for-beginners/\">YouTube video ideas for beginners, and how to find your own</a>."],
    },
    {
      h: "Should a video idea be a YouTube Short or a long-form video?",
      p: ["A video idea with one point and a strong visual suits a YouTube Short; an idea with steps, a comparison or a story usually needs a long-form video. The generator labels every idea, and this table is a rough guide for checking the label:"],
      table: {
        head: ["The idea is...", "Better as", "Why"],
        rows: [
          ["One tip, one fix, one myth", "Shorts", "It lands quickly with no setup"],
          ["A step-by-step how-to", "Long-form", "Viewers need time to follow along"],
          ["A comparison or test", "Long-form", "The proof is what makes it believable"],
          ["A reaction, before and after, or quick reveal", "Shorts", "It works on the visual alone"],
          ["A story or a lesson learned", "Either", "Short as a teaser, long as the full account"],
        ],
      },
      after: ["A Short can be up to three minutes long: YouTube Help says square or vertical videos up to three minutes, uploaded on or after October 15, 2024, are classed as Shorts. Many channels make both formats: a Short that makes one point, and a long video that covers the whole topic. If your Shorts get views, they can point people to the long version."],
    },
    {
      h: "What should you do once you have picked a video idea?",
      p: ["Once you have picked a video idea, turn it into a title, an outline and a description before you publish:"],
      ordered: true,
      list: [
        "Turn the idea into a few title options with the <a href=\"../youtube-title-generator/\">YouTube title generator</a>. YouTube allows 100 characters, but keep the important part inside 60, where titles start to be cut off in search and on phones.",
        "Plan the video with the <a href=\"../youtube-script-outline-generator/\">YouTube script outline generator</a>. Use the hook from this tool as the starting point for the opening. YouTube Studio's Intro key moment later shows what percentage of viewers were still watching after the first 30 seconds (for videos at least 60 seconds long with at least 100 views).",
        "After filming, write the description with the <a href=\"../youtube-description-generator/\">YouTube description generator</a>.",
        "Still unsure what your channel should cover at all? Start a step earlier with the <a href=\"../youtube-niche-finder/\">YouTube niche finder</a>.",
      ],
      after: ["To see what is working in your niche right now, browse the Passive Array <a href=\"../../research/outliers/\">outlier feed</a>: videos doing several times their channel's usual views. Borrow the pattern, never the video."],
    },
    {
      h: "What does the YouTube Video Ideas Generator not do?",
      p: ["The YouTube Video Ideas Generator sees only the niche, audience and format you type, so it cannot judge demand or your channel's history:"],
      list: [
        "<b>No search volume or trend data.</b> An idea from the generator is untested until you check it with the keyword generator, YouTube search or the Research tab.",
        "<b>No view predictions.</b> No tool can promise an idea will get views.",
        "<b>No channel data.</b> The generator does not read your channel, your past videos or your audience's watch history. YouTube's own brainstorming tools work from your channel's data: the Inspiration tab, which YouTube Help says it has been gradually deprecating since August 2026, and Ask Studio, which YouTube recommends in its place.",
        "<b>No facts about you.</b> Ideas that suggest a story, a result or a before and after are prompts. Only film them if you have the real thing to show.",
      ],
    },
  ],
  faq: [
    ["Why do I get the same ideas every time?", "In built-in mode, the twelve ideas are picked from your niche and audience, so the same words give the same set. Change the wording of either box to get a different twelve. When the AI writer is on, each run is written fresh."],
    ["Can I use these as YouTube Shorts ideas?", "Yes. Set the format to Shorts only. With the AI writer on, all twelve are written as Shorts. In built-in mode, the format sets the label, so check that each idea really works as one quick point. A Short can be up to three minutes long, per YouTube Help."],
    ["Will the AI make up results or stories for me?", "No. The AI writer is instructed never to invent facts. Some ideas suggest a story or a before and after. Only make those if you have the real thing to show."],
    ["How do I know if a video idea will get views?", "No tool can promise that. Search the core phrase on YouTube, look at who ranks and how many views they get, and check the idea in the keyword generator or YouTube Studio's Research tab. Smaller channels ranking well is the best sign you have a chance."],
    ["What makes a good YouTube hook?", "A good YouTube hook opens on the problem or the result, never on a greeting, and tells the viewer in one sentence why to keep watching. Each idea here comes with one; say it out loud and adjust it to sound like you."],
    ["How many video ideas should I film?", "Pick two or three that pass the checks above. Making a few well beats making all twelve quickly."],
    ["Does YouTube have its own video ideas tool?", "Yes. YouTube Studio's Inspiration tab suggests ideas from your channel's data on desktop, in English only, but YouTube Help says it has been gradually deprecated since August 2026 and recommends Ask Studio for brainstorming. This generator needs no channel and no sign-in."],
    ["Does the YouTube Video Ideas Generator work for any niche?", "Yes. It works from whatever niche and audience you type. The more specific you are, the more specific the ideas."],
  ],
};
