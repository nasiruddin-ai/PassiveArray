// Guide and FAQ for /creator-tools/youtube-comment-picker/. Merged into tools.js by build-tools.js.
// Facts checked against getComments in creator-tools/lib/youtube.js (no order input, so the API read uses
// "relevance" = Top comments; up to 2,000 top-level; up to 5 inline replies; reads cached 6 hours) and
// COMPUTE["youtube-comment-picker"] / randInt / draw in public/shared.js (crypto.getRandomValues with
// rejection sampling, keyword is a case-insensitive substring match, earliest matching comment per author,
// owner excluded by channel id, 1 to 20 winners, no entry drawn twice).
// Policy facts: YouTube Help 1620498 (contest policies) and the YouTube Data API subscriptions.list reference,
// both checked December 2026.
module.exports = {
  seoTitle: "YouTube Comment Picker: Free Random Giveaway Winner | Passive Array",
  seoDescription: "Pick a random winner from YouTube comments for your giveaway. One entry per person, keyword filter, several winners, owner excluded. Free, no sign-up.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube Comment Picker do?",
      p: [
        "The Passive Array YouTube Comment Picker is a free giveaway tool, with no sign-up, that reads up to 2,000 public comments on a YouTube video or Short, filters them by your rules and draws 1 to 20 winners at random. The result shows:",
      ],
      list: [
        "<b>Each winner</b> with their channel, their comment, the date it was posted and a link that opens the comment on YouTube.",
        "<b>Eligible entries</b> left after your rules, next to the number of comments read.",
        "<b>The rules you used</b>: one entry per person, the word an entry must contain, and whether the channel owner could win.",
        "<b>The time of the draw</b>, and a CSV of every eligible entry to keep as a record.",
      ],
    },
    {
      h: "How do you pick a random YouTube comment winner?",
      ordered: true,
      list: [
        "Close entries, then paste the link of the giveaway video or Short.",
        "Set how many winners you need, from 1 to 20.",
        "Optional: add a word or hashtag every entry must contain, if that was a rule of your giveaway. Capital letters do not matter.",
        "Keep <b>one entry per person</b> on unless your rules said every comment counts. Leave replies out unless replies were allowed as entries.",
        "Set <b>Comments to read</b> to 2,000 (the default) so the draw covers as many entries as possible.",
        "Press <b>Draw winner</b>. Use <b>Draw again</b> if a winner does not respond or breaks a rule.",
      ],
    },
    {
      h: "How does the YouTube Comment Picker keep the draw fair?",
      p: ["The YouTube Comment Picker gives every eligible entry the same chance and applies your rules the same way to everyone:"],
      list: [
        "<b>Equal odds.</b> Winners are drawn in your browser with crypto.getRandomValues, the cryptographic random generator built into modern browsers, with no bias toward any position in the list.",
        "<b>One entry per person.</b> When this is on, each commenter's earliest matching comment is kept and the rest are dropped, so commenting fifty times does not give fifty chances.",
        "<b>No self-wins.</b> Comments posted by the channel that owns the video are left out unless you allow them.",
        "<b>No double wins.</b> An entry drawn once is removed before the next winner is picked, so with one entry per person on, nobody can win twice in the same draw.",
        "<b>A record of the draw.</b> Download the eligible entries as a CSV and keep it with the date and time shown under the winners.",
      ],
    },
    {
      h: "Which YouTube comments cannot win?",
      p: ["Some comments never reach the draw, because the YouTube Data API does not return them or because of the limits of a single read:"],
      list: [
        "<b>Held and spam comments.</b> The API returns published comments only. Comments held for review or flagged as likely spam are visible only to the channel owner and its moderators, so those people cannot win. Approve held entries in YouTube Studio before you draw.",
        "<b>Comments beyond 2,000.</b> The picker reads up to 2,000 top-level comments in YouTube's Top comments order. On a bigger giveaway, lower-ranked comments are not read, so close entries before that many come in.",
        "<b>Replies after the fifth.</b> When you include replies, only the first 5 under each comment come through the API.",
        "<b>Very recent comments.</b> Passive Array keeps each read of a video for up to 6 hours. If the same video was loaded with the same limit earlier, comments posted since may be missing, so draw after entries have closed and check that the comments-read count looks right.",
      ],
    },
    {
      h: "Can you pick a random YouTube subscriber instead?",
      p: [
        "No tool can pick a random subscriber honestly. YouTube's Data API lists a channel's subscribers only to the channel owner, after the owner signs in, and only the subscribers \"who have made their subscriptions public\", up to 1,000 of them (as of December 2026). Sites that claim to pick a random subscriber are really picking from comments or from a partial list.",
        "The common fix is to make a comment the entry rule, for example \"comment your favourite video to enter\", and draw from the comments here. YouTube's contest policies forbid using a contest to manipulate metrics such as views, likes and subscribers, so a comment is also the simplest entry rule to defend.",
      ],
    },
    {
      h: "What do YouTube's contest policies require?",
      p: ["YouTube's contest policies make the creator solely responsible for a giveaway run on YouTube, as of December 2026. The main requirements are:"],
      list: [
        "<b>Official Rules</b> that link to YouTube's Community Guidelines, include the disclosures your local laws require and a privacy notice, and state clearly that YouTube is not a sponsor.",
        "<b>Free entry.</b> The contest must be free of charge to enter.",
        "<b>No metric manipulation.</b> A contest must not be used to inflate views, likes, dislikes or subscribers.",
        "<b>Prizes as promised.</b> The contest must be run and the prizes awarded as your Official Rules say.",
        "<b>No ad units.</b> YouTube does not allow contests to be run through ads.",
      ],
      after: ["Read the full <a href=\"https://support.google.com/youtube/answer/1620498\" target=\"_blank\" rel=\"noopener\">YouTube contest policies</a> before you launch, and check your local laws on prize draws."],
    },
    {
      h: "What should you do before and after the draw?",
      list: [
        "Write the rules in the description: how to enter, the closing date, who can take part and what the prize is.",
        "Close entries before drawing, so the comment list does not change while you pick.",
        "Open the winner's comment from the result to check it is still public before you announce.",
        "Keep the CSV of eligible entries, or record your screen during the draw, in case anyone asks how the winner was chosen.",
        "Contact the winner from your own channel, and say in the rules that you will never ask for payment to claim a prize, so viewers can spot look-alike accounts.",
      ],
      after: ["To keep a full copy of every comment on the giveaway video, not just the eligible entries, use the <a href=\"../youtube-comment-exporter/\">YouTube comment exporter</a>."],
    },
  ],
  faq: [
    ["How many comments can it read?", "Up to 2,000 top-level comments per draw, plus up to 5 replies under each one if you include replies. On a bigger giveaway, close entries before that many come in so everyone gets a fair chance."],
    ["Is the winner really random?", "Yes. Each eligible entry has equal odds, using the browser's cryptographic random generator rather than Math.random."],
    ["Why can't a certain commenter win?", "Comments held for review or flagged as spam by YouTube are not returned by its API, so they cannot be drawn. A commenter can also be filtered out by your keyword rule, by the one-entry-per-person rule, by being the channel owner, or, on a very busy video, by falling outside the 2,000 top comments the picker reads."],
    ["Can I pick several winners at once?", "Yes, up to 20 in one draw. No entry is drawn twice, and with one entry per person on, nobody can win twice."],
    ["Does the YouTube Comment Picker work for Shorts?", "Yes. Paste the Shorts link. Comments on Shorts are read the same way as comments on long videos."],
    ["Is the YouTube Comment Picker free?", "Yes. Drawing winners and downloading the CSV of eligible entries are free, with no account and no YouTube sign-in."],
  ],
};
