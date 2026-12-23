// Long-form guide for /creator-tools/youtube-script-outline-generator/. Merged into tools.js by build-tools.js.
// Matches the yt_script prompt in api/creator-ai.js (4 sections for a Short, 8 to 9 for long-form, hook in quotes,
// no greeting; the shared system prompt says never invent facts or numbers) and ytScriptLocal() in public/shared.js:
// Shorts get 4 beats at 0:00, 0:03, 0:12, 0:40; long-form gets 9 beats (8 at the 5-minute option, which drops
// "Main point three"), spaced evenly across the target minutes. The built-in outline is used when the AI reply fails.
module.exports = {
  seoTitle: "YouTube Script Outline Generator: Free Template | Passive Array",
  seoDescription: "Free YouTube script outline generator, no sign-up. Get a timed outline with the hook written out, the beats in order and a close that points to the next video.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube Script Outline Generator give you?",
      p: ["The Passive Array YouTube Script Outline Generator is a free tool, with no sign-up, that turns a topic and a target length into a timed outline for one video. Type your topic, optionally who it is for, and pick a length: under a minute for Shorts, about 5 minutes, 8 to 10 minutes, or 15 minutes or more. You get a table with three columns:"],
      list: [
        "<b>At</b>: a rough timestamp for where each section starts.",
        "<b>Section</b>: a short name, such as Hook, Promise or Proof.",
        "<b>What happens</b>: what to say or show. The hook is written out as words to say; later sections describe what to cover.",
      ],
      after: [
        "The outline is a structure to film from, not a word-for-word script. Copy it with one click and fill in your own words, examples and footage. An AI writer drafts the outline from your topic; if the AI writer is unavailable, a built-in template fills the same structure with your topic.",
      ],
    },
    {
      h: "What script structure does the outline generator use?",
      p: ["For long videos, the YouTube Script Outline Generator uses a nine-part structure that opens on the problem and closes on one next video. The built-in template follows the table below exactly; the AI writer follows the same idea, with 8 or 9 sections for long-form, 4 for a Short, and never a greeting or channel branding at the start."],
      table: {
        head: ["Section", "What it does"],
        rows: [
          ["Hook", "Opens on the result or the problem, never on a greeting"],
          ["Promise", "Says exactly what the viewer will be able to do by the end"],
          ["Context", "The minimum background needed, and nothing they already know"],
          ["Main point one", "The first real step, shown on screen"],
          ["Main point two", "The next step. Retention often dips here, so put your strongest visual in it"],
          ["Main point three", "The third step, or the common mistake that undoes the first two"],
          ["Proof", "A result, a before and after, or a number that makes the advice believable"],
          ["Recap", "Three sentences at most, confirming the promise was kept"],
          ["Next click", "Points to one specific next video and says why it follows"],
        ],
      },
      after: ["At the 5-minute length, Main point three is dropped, leaving eight sections. If you add your audience, the Context section is written for them."],
    },
    {
      h: "How should you structure a YouTube Short?",
      p: [
        "A YouTube Short works best with four beats and one idea: a hook, the point, a demonstration and a payoff that loops back to the start. Pick \"Under a minute\" and the outline generator gives you those four beats instead of nine. In the built-in template they land at fixed times:",
      ],
      table: {
        head: ["At", "Beat", "What happens"],
        rows: [
          ["0:00", "Hook", "One line said over the action, not a title card"],
          ["0:03", "The point", "The single thing this Short teaches"],
          ["0:12", "Show it", "Demonstrate rather than describe, with no intro"],
          ["0:40", "Payoff and loop", "Land the result, then end on a line that makes the first frame worth watching again"],
        ],
      },
      after: [
        "Shorts can now run longer than a minute: YouTube Help says square or vertical videos up to three minutes long count as Shorts for videos uploaded after October 15, 2024. The outline is timed for under a minute; for a longer Short, keep the four beats and give the extra time to \"Show it\".",
        "One idea per Short. If you need more than one point, that is two Shorts or one long video.",
      ],
    },
    {
      h: "How are the section timings worked out?",
      p: [
        "For long videos, the built-in outline spreads the sections evenly across your target length. At 8 minutes, nine sections start roughly every 53 seconds: 0:00, 0:53, 1:47, 2:40 and so on. The 8 to 10 minute option times the outline across 8 minutes, and the 15 minutes or more option across 15. The AI writer sets its own timings within the length you pick.",
        "Even spacing is a starting point, not a rule. A hook usually needs far less time than its slot, and your main points far more. Use the timings to spot imbalance: if one section would run three times longer than the others, that section is probably its own video.",
      ],
    },
    {
      h: "Why does the outline generator offer an 8-minute option?",
      p: [
        "The 8 to 10 minute option exists because YouTube allows mid-roll ads only on longer videos: YouTube Help says \"On monetized videos that are 8 minutes or longer, you can turn on ads during the middle of the video\". A 7-minute video can carry ads only before or after it plays.",
        "Choose the 8-minute option only if your content really fills the time. Padding a video to reach a length tends to cost you viewers, and lost viewers cost more than the extra ad earns.",
      ],
    },
    {
      h: "How do you write a YouTube hook that holds viewers?",
      p: [
        "A YouTube hook holds viewers when it opens on the problem or the result the title promised, in the first seconds, with no greeting. The hook is the only part of the outline written out in full, because the opening decides whether people stay. YouTube Studio measures this directly: the \"Intro\" key moment in a video's audience retention report shows the percentage of viewers still watching after the first 30 seconds (for videos at least 60 seconds long with at least 100 views).",
        "A good hook:",
      ],
      list: [
        "<b>Starts on the problem or the result.</b> \"If your photos come out blurry, it is almost always one of these\" beats \"Hey guys, welcome back\".",
        "<b>Matches the title and thumbnail.</b> The viewer clicked for a promise. Confirm it straight away.",
        "<b>Sounds like you.</b> Rewrite the generated hook in your own words, then say it out loud before you film.",
      ],
      after: [
        "Need an idea first? The <a href=\"../youtube-video-ideas-generator/\">video ideas generator</a> gives each idea a ready-made hook. Once the outline is done, pick the title with the <a href=\"../youtube-title-generator/\">title generator</a>, and after you edit, turn your real section times into chapters with the <a href=\"../youtube-description-generator/\">description generator</a>. For the full process from outline to finished script, see <a href=\"../../blog/how-to-write-a-youtube-script/\">how to write a YouTube script</a>.",
      ],
    },
  ],
  faq: [
    ["Is this a full YouTube script?", "No. The YouTube Script Outline Generator writes an outline: the hook is written out, and the other sections say what to cover. You fill in the words, which keeps the video sounding like you rather than like a template."],
    ["How long should a YouTube script be?", "As long as the content needs. Pick the target length that fits your topic. If a section runs much longer than the others, consider making it a separate video rather than padding the rest."],
    ["Should I start my video with an intro?", "Not a greeting or a branded intro. Both the AI writer and the built-in outline open on the problem or result, because viewers decide in the first seconds whether to stay, and YouTube Studio's Intro key moment reports how many are still watching at 30 seconds."],
    ["Why is there an 8-minute option?", "Videos of 8 minutes or longer can carry mid-roll ads, according to YouTube Help. Choose the option only if the content really fills the time, because padding usually costs viewers."],
    ["Does it work for Shorts?", "Yes. Pick \"Under a minute\" and you get four beats: hook, the point, show it, and payoff with a loop back to the start. Shorts can run up to three minutes, so for a longer Short keep the four beats and stretch the demonstration."],
    ["Will the AI invent facts or results for my video?", "No. The AI writer is instructed never to invent facts, numbers or results. The Proof section asks you to show your own result or example. If you do not have one, drop that section rather than making one up."],
    ["Can I use the timestamps as YouTube chapters?", "Not as they are. The outline's timestamps are planning times. After you edit, use the real start time of each section. YouTube Help sets three rules for chapters in the description: the first timestamp starts at 00:00, there are at least three timestamps in ascending order, and each chapter is at least 10 seconds long."],
  ],
};
