// Guide and FAQ for /creator-tools/instagram-content-ideas-generator/. Merged into tools.js by build-tools.js.
// Matches action "ideas" in api/creator-ai.js (12 ideas, hook under 12 words, format respected; the shared system prompt
// forbids invented facts and numbers) and ideasLocal()/pick()/seedOf()/IDEA_PATTERNS in public/shared.js: 30 patterns
// (10 carousel, 10 reel, 6 post, 4 story); 12 picked by a seed from niche + audience + format; list numbers cycle 3, 5, 7.
// A single format has fewer than 12 patterns, so the pool becomes all 30 and every idea is labelled with the chosen format.
// Worked example = the "Try an example" values (web design, small business owners, mixed) run through ideasLocal().
module.exports = {
  seoTitle: "Instagram Content Ideas Generator: 12 Post Ideas | Passive Array",
  seoDescription: "Get 12 Instagram post ideas for your niche and audience, each with a hook line and a format: reel, carousel, story or post. Free, no sign-up needed.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Instagram Content Ideas Generator do?",
      p: [
        "Instagram Content Ideas Generator is a free Passive Array tool, with no sign-up, that turns your niche and audience into 12 Instagram post ideas. Each idea has a title, a hook line to open the caption or the reel, and a format: reel, carousel, post or story.",
        "The hook is the line that stops the scroll. Use it as the first line of the caption, or as the text on screen in the first second of a reel.",
      ],
    },
    {
      h: "How do you get Instagram content ideas for your niche?",
      p: ["To get Instagram content ideas for your niche, fill in three fields and press the button:"],
      ordered: true,
      list: [
        "Type your niche, for example \"web design\" or \"home baking\".",
        "Describe your audience, for example \"small business owners\".",
        "Choose a format: mixed, reels, carousels, stories or single posts.",
        "Press the button. You get 12 ideas, each with a title, a hook and a format.",
      ],
      after: ["Press <b>Try an example</b> to see the tool run with \"web design\" and \"small business owners\" first."],
    },
    {
      h: "Where do the Instagram content ideas come from?",
      p: [
        "When the site's AI writer is switched on, it writes 12 ideas for your niche and audience, with hooks under 12 words. It follows the format you chose and, for mixed, spreads the ideas across reels, carousels, posts and stories. The AI is told never to invent facts or numbers and to use only what you typed.",
        "When the AI writer is not available, the tool picks 12 of its 30 built-in content patterns (10 carousel, 10 reel, 6 post and 4 story patterns), such as mistakes, myths, before and after, checklists, behind the scenes and polls, and fills them with your niche and audience. Numbered ideas use 3, 5 or 7, depending on their place in the list. The same inputs always give the same 12 ideas, so change the format or reword the niche to see others. The note under the results says which version you got.",
      ],
    },
    {
      h: "Example: 12 ideas for a web design account",
      p: ["With the example inputs (niche \"web design\", audience \"small business owners\", format mixed), the built-in patterns give these 12 ideas:"],
      table: {
        head: ["#", "Title", "Hook", "Format"],
        rows: [
          ["1", "Before and after: a web design makeover", "Same small business owners, very different result.", "Reel"],
          ["2", "Poll: which web design option would you pick?", "Results tomorrow.", "Story"],
          ["3", "The one web design change I would make first", "Small change, easy to try today.", "Post"],
          ["4", "Answering a hater about web design", "Someone said this does not work. Here is why they are wrong.", "Reel"],
          ["5", "Reply to a comment: 'web design is a waste of money'", "Let me show you the maths.", "Reel"],
          ["6", "7 web design myths, busted", "You have probably believed at least one.", "Carousel"],
          ["7", "A day behind the scenes of web design", "Nobody shows you this part.", "Reel"],
          ["8", "What I would do differently if I started web design today", "Skip the slow start.", "Reel"],
          ["9", "Things I wish small business owners knew about web design", "Learn these before you start.", "Reel"],
          ["10", "The web design checklist every small business owners needs", "Save this before you start.", "Carousel"],
          ["11", "5 signs your web design needs attention", "If you nodded at two, read on.", "Carousel"],
          ["12", "What web design looked like 10 years ago vs now", "The change is wild.", "Reel"],
        ],
      },
      after: [
        "The mixed set has 7 reels, 3 carousels, 1 post and 1 story. Two ideas need a light edit before use: idea 10 puts a plural audience into a singular slot (\"every small business owner needs\" reads better), and idea 5 promises \"the maths\", so it only works if you have real numbers to show.",
      ],
    },
    {
      h: "How do you turn content ideas into Instagram posts?",
      p: ["Turn each content idea into a post by checking it, matching it to a format and planning a week at a time:"],
      list: [
        "<b>Make every claim true.</b> Some pattern hooks imply results or promises, such as \"Number 2 saves me hours\", \"Takes five minutes, works every time\" or \"First 10 get a reply\". Use them only if they are true for you, or rewrite the hook.",
        "<b>Match the idea to the format.</b> Step-by-step and list ideas suit carousels. Quick wins and before and after suit reels. Polls and question boxes belong in stories.",
        "<b>Plan the week, not the day.</b> Pick three ideas, batch them, and post them on the days you can keep up. The <a href=\"../instagram-growth-advisor/\">Instagram growth advisor</a> suggests how often to post for your goal, and the guide to the <a href=\"../../blog/best-time-to-post-on-instagram/\">best time to post on Instagram</a> covers when.",
        "<b>Check the caption.</b> Run each caption through the <a href=\"../instagram-caption-analyzer/\">Instagram caption analyzer</a> to make sure the hook fits in the first 125 characters, and add up to five tags from the <a href=\"../instagram-hashtag-generator/\">Instagram hashtag generator</a>. Five is the most Instagram allows on a post or reel since its December 2025 hashtag limit.",
      ],
    },
    {
      h: "What are the limits of the Instagram Content Ideas Generator?",
      list: [
        "<b>No trend data.</b> The tool does not read Instagram data or trends. The ideas come from fixed content patterns or from the AI writer, not from what is popular this week.",
        "<b>A single format borrows from the others.</b> Without the AI writer, no single format has 12 patterns of its own, so the tool picks from all 30 and labels every idea with the format you chose. A story idea such as a poll can come back labelled as a reel, and needs adapting.",
        "<b>Fixed wording.</b> Your niche and audience are inserted as typed, so grammar can slip, for example a plural audience in a singular slot or a lowercase niche at the start of a title.",
        "<b>Ideas, not posts.</b> The generator gives a title, a hook and a format. The caption, visuals and script are still yours to write.",
      ],
    },
  ],
  faq: [
    ["What should I post on Instagram when I have no ideas?", "Start with the questions your audience asks you most. Then try a mistakes list, a myth busted, or a before and after from your own work. The Instagram Content Ideas Generator gives 12 starting points in one go."],
    ["Are the content ideas based on what is trending on Instagram?", "No. The Instagram Content Ideas Generator does not read Instagram data or trends. It turns content patterns, or the AI writer's suggestions, into ideas for your niche."],
    ["Why do I get the same Instagram content ideas every time?", "Without the AI writer, the 12 picks are fixed for the same niche, audience and format. Change any of the three for a new set."],
    ["Can I ask for Instagram reel ideas only?", "Yes. Choose Reels as the format. Without the AI writer, the tool picks from all 30 patterns and labels each idea as a reel, so ideas written for carousels, posts or stories need adapting before you film them."],
    ["Does the generator write the caption too?", "No. Each idea has a title, a hook line and a format. Use the hook as the caption's first line, then write the rest and check it with the Instagram caption analyzer."],
  ],
};
