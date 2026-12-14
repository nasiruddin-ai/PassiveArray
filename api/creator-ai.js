// Vercel Function for the Creator Tools generators: POST /creator-tools/api/ai
//   body: { action: "hashtags" | "bio" | "ideas" | "advisor", inputs: {...} }
//
// Optional upgrade. Every generator works in the browser without it. When
// ANTHROPIC_API_KEY is set, the generators are written by Claude; otherwise
// this answers { ok: false, code: "no_key" } and the page uses its built-in
// templates. Mirrors netlify/functions/creator-ai.mjs.

const SCHEMAS = {
  hashtags: {
    task: "Write an Instagram hashtag set for the post topic and niche. Mix sizes: about 20% broad (millions of posts), 50% medium (100K to 1M posts), 30% niche (under 100K posts) where the account can rank. All lowercase, no spaces, real hashtags people use. Instagram allows only 5 hashtags per post, so make them specific to the topic, never generic filler.",
    shape: '{"tags":[{"tag":"#example","size":"broad|mid|niche"}]}',
  },
  bio: {
    task: "Write 5 Instagram bios, each 150 characters or fewer including line breaks. Structure: what they do, who it is for, a touch of personality or proof, then the call to action on the last line. Match the requested tone. Use at most two emoji per bio, none for the minimal tone.",
    shape: '{"bios":["bio text with \\n line breaks"]}',
  },
  ideas: {
    task: "Write 12 concrete Instagram content ideas for the niche and audience. Each has a specific title (not generic), a hook line under 12 words that would be the first caption line or on-screen text, and a format. Respect the requested format; for mixed, vary across reel, carousel, post and story.",
    shape: '{"ideas":[{"title":"...","hook":"...","format":"reel|carousel|post|story"}]}',
  },
  advisor: {
    task: "Act as an Instagram growth strategist. From the account numbers and goal, give the 3 to 5 changes most likely to move the goal metric, in priority order. Each has a short imperative title, a 2 to 3 sentence reason that references the account's actual numbers and the benchmarks for its size, and the metric to watch. Be specific and practical, no filler.",
    shape: '{"actions":[{"title":"...","why":"...","metric":"..."}]}',
  },
  /* YouTube generators, used by the Passive Array browser extension. */
  yt_titles: {
    task: "Write 10 YouTube video titles for the topic. Each under 60 characters so it is not cut off in search, with the main keyword near the start. Vary the angle: how-to, mistakes, listicle, comparison, question, story, contrarian, beginner. No clickbait that the video cannot deliver, no ALL CAPS words, at most one emoji in total. Never invent facts, numbers, results or names the topic does not give; keep claims general or use a [placeholder]. If related keywords are given, work a few of them in naturally.",
    shape: '{"titles":[{"title":"...","angle":"how-to|mistakes|list|comparison|question|story|contrarian|beginner"}]}',
  },
  yt_description: {
    task: "Write a YouTube video description for the topic. Structure: first 2 lines are a hook that repeats the main keyword (these show above the fold), then a short paragraph on what the viewer will learn from the notes, then a 'Timestamps' section with 4 to 6 placeholder chapter lines in the form 00:00 Chapter name, then a 'Links' section with placeholder lines like [Your website], then 3 to 5 hashtags on the last line. Plain text, no markdown. Use only what the notes say; write placeholders in square brackets for anything unknown.",
    shape: '{"description":"full text with \\n line breaks"}',
  },
  yt_tags: {
    task: "Write a YouTube tag list for the topic. 20 to 30 tags, total under 480 characters, mixing: the exact keyword, 2 to 4 word long-tail variations, common misspellings only if realistic, broad category tags, and the related keywords given. Lowercase unless a proper noun. No hashtags, no duplicates.",
    shape: '{"tags":["tag one","tag two"]}',
  },
  yt_ideas: {
    task: "Write 12 concrete YouTube video ideas for the niche and audience. Each has a specific publishable title (never a category or a theme), a hook of under 15 words that would be the first spoken line, and a format. Respect the requested format: 'short' means all Shorts, 'long' means all long-form, 'mixed' means vary them. Vary the angles across how-to, mistakes, comparison, story, test and contrarian. Be concrete enough that the creator could film it tomorrow.",
    shape: '{"ideas":[{"title":"...","hook":"...","format":"Shorts|Long-form"}]}',
  },
  yt_script: {
    task: "Write a YouTube script outline for the topic, timed across the requested length in minutes. Return sections in order, each with a timestamp like 0:00, a short section name, and a detail line saying what happens. Write the hook section out as the actual words to say, in quotes, because the first thirty seconds decide retention. Later sections describe what to cover rather than full script. Use 4 sections for a Short and 8 to 9 for long-form. Never open with a greeting or channel branding.",
    shape: '{"sections":[{"at":"0:00","name":"Hook","detail":"..."}]}',
  },
  /* SEO suite generators (seo-suite/tools/*.js, kind "AI"). Each tool also has built-in templates. */
  seo_titles: {
    task: "Write 8 HTML title tags for a web page. Each 30 to 60 characters, main keyword in the first half, written for the given page type. If a brand is given, end about half of them with a separator and the brand. If an extra benefit, number or place is given, use it in some. Vary the angle. No clickbait, no ALL CAPS, no claims the inputs do not support.",
    shape: '{"titles":["..."]}',
  },
  seo_descriptions: {
    task: "Write 6 meta descriptions for a web page. Each 120 to 158 characters, one or two sentences, containing the keyword once, stating what the page offers using only the summary given, and ending with the call to action. Vary the opening.",
    shape: '{"descriptions":["..."]}',
  },
  seo_seed_keywords: {
    task: "List seed keyword topics for SEO research in the given niche and audience. Return 6 to 8 topic groups, each with a short topic name and 6 to 8 realistic search phrases of 2 to 5 words that real people would type. Mix informational, commercial and comparison phrases. Do not include search volumes or any numbers.",
    shape: '{"groups":[{"topic":"...","keywords":["..."]}]}',
  },
  seo_blog_titles: {
    task: "Write 12 blog post titles for the keyword and audience. Each under 65 characters with the keyword or a close variant. Vary the angle: how-to, list, mistakes, comparison, question, beginner guide, checklist, case for or against. Specific, never clickbait.",
    shape: '{"titles":[{"title":"...","angle":"how-to|list|mistakes|comparison|question|beginner|checklist|opinion"}]}',
  },
  seo_outline: {
    task: "Write a blog post outline for the topic, target keyword and audience. Return a working title, then 5 to 8 H2 sections in a logical reading order, each with 2 to 4 H3 subheadings and a one sentence note on what the section must cover. Include a section that answers the main question directly near the top, and a FAQ section last.",
    shape: '{"title":"...","sections":[{"h2":"...","h3":["..."],"note":"..."}]}',
  },
  seo_faq: {
    task: "Write 8 frequently asked questions with answers for a page about the topic, for the given audience. Questions phrased the way people search. Answers 2 to 3 sentences, direct, starting with the answer itself. Where a fact depends on details you were not given, say what it depends on instead of inventing a figure.",
    shape: '{"faq":[{"q":"...","a":"..."}]}',
  },
  seo_brief: {
    task: "Write a content brief for a writer. From the topic, keyword, audience and goal, return: the search intent in one sentence, who the reader is, the angle that would make this page better than existing ones, a working title, 6 to 9 headings in order, 12 to 18 related terms and entities to cover, 5 to 8 reader questions to answer, 3 to 5 kinds of internal or external pages worth linking to (described, not URLs), and a suggested word count as a number.",
    shape: '{"intent":"...","audience":"...","angle":"...","title":"...","headings":["..."],"terms":["..."],"questions":["..."],"links":["..."],"wordCount":1500}',
  },
  seo_review_reply: {
    task: "Write 3 replies a business owner could post to the customer review given, in the requested tone, for the star rating given. Each 40 to 90 words. Thank the reviewer, refer to something specific they said, and for ratings of 3 or below apologise once, do not argue, and invite them to continue by contacting the business directly. Do not promise refunds or compensation, and do not include personal details.",
    shape: '{"replies":["..."]}',
  },
  seo_fanout: {
    task: "An AI search engine answers a question by running several related searches (query fan-out). For the query given, list 12 to 16 sub-queries it is likely to run, each tagged with a type: definition, comparison, how-to, cost, alternatives, problems, reviews, local, recent, specification. Phrase them as real searches.",
    shape: '{"queries":[{"q":"...","type":"..."}]}',
  },
};

function extractJson(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON in the model reply.");
  return JSON.parse(text.slice(start, end + 1));
}

function send(res, code, body) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  // Lets the Passive Array browser extension call this from youtube.com.
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.status(code).send(JSON.stringify(body));
}

module.exports = async (req, res) => {
  if (req.method === "OPTIONS") return send(res, 204, {});
  if (req.method !== "POST") return send(res, 405, { ok: false, error: "Use POST." });
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return send(res, 200, { ok: false, code: "no_key" });

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (_) { return send(res, 400, { ok: false, error: "Body must be JSON." }); }
  }
  body = body || {};
  if (/^seo_/.test(String(body.action || "")) && String(process.env.PREMIUM_LOCKED || "").toLowerCase().split(/[\s,]+/).includes("ai")) return send(res, 200, { ok: false, code: "premium" });
  const spec = SCHEMAS[body.action];
  if (!spec) return send(res, 400, { ok: false, error: "Unknown action." });

  const inputs = {};
  for (const [k, v] of Object.entries(body.inputs || {})) inputs[k] = String(v).slice(0, k === "notes" || k === "review" || k === "summary" ? 1500 : 300);

  try {
    const mod = require("@anthropic-ai/sdk");
    const Anthropic = mod.default || mod;
    const client = new Anthropic({ apiKey });
    const response = await client.beta.messages.create({
      model: "claude-opus-5",
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low" },
      system:
        (String(body.action).startsWith("seo_") ? "You write SEO copy for a free web tool." : "You write social media assets for a free web tool.") + " Reply with JSON only, no markdown fences, no commentary, exactly this shape: " +
        spec.shape +
        ". Content must be safe for a general audience and must not include anything hateful, sexual or misleading. " +
        "Never invent facts, numbers, client counts, awards or testimonials. Use only what the inputs say; if an input is empty, write around it instead of making something up.",
      messages: [{ role: "user", content: spec.task + "\n\nInputs:\n" + JSON.stringify(inputs, null, 2) }],
    });

    if (response.stop_reason === "refusal") return send(res, 200, { ok: false, code: "refused" });
    const text = response.content.filter((b) => b.type === "text").map((b) => b.text).join("");
    return send(res, 200, { ok: true, result: extractJson(text), model: response.model });
  } catch (err) {
    return send(res, 200, { ok: false, code: "ai_error", error: err && err.message ? err.message : String(err) });
  }
};
