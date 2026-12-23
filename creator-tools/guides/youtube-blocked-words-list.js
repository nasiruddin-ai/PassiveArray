// Guide and FAQ for /creator-tools/youtube-blocked-words-list/. Merged into tools.js by build-tools.js.
// Matches COMPUTE["youtube-blocked-words-list"] in public/shared.js: seven phrase sets (scams 39, crypto 29,
// links 26, adult 23, sub4sub 30, bot 14, swear words 19) switched on by level (light 94 phrases, about 1,630
// characters < recommended 161, about 2,680 < strict 180, about 2,820), plus the user's own words, minus anything
// in "Leave these out" (exact match, lowercased), de-duplicated, joined with ", ". Browser only.
// YouTube facts re-checked 23 December 2026 on support.google.com/youtube answers 16622701 (Studio path:
// Settings > Community moderation > Content controls > Blocked words, comma-separated, covers comments, live
// chat and Community posts; "Link text" holds comments and viewer posts with hashtags and URLs), 9483359
// (comments "containing or closely matching" are held, Held tab, up to 60 days; approved users are not filtered;
// Basic/Strict holds use AI and "may not always get it right") and 3399767 (sub4sub is fake engagement).
// YouTube publishes no length limit for the list. Scam-comment numbers: NDSS 2024 paper by Li, Rahmati, Nikiforakis.
module.exports = {
  seoTitle: "YouTube Blocked Words List: Free Copy-Paste Generator | Passive Array",
  seoDescription: "Free YouTube blocked words list for comments. Pick light, recommended or strict, add your own words, copy and paste into YouTube Studio. Stops scams and spam.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube blocked words list generator build?",
      p: ["The Passive Array YouTube blocked words list generator is a free tool, with no sign-up, that builds one comma-separated list of 94 to 180 spam phrases, ready to paste into the Blocked words box in YouTube Studio. The level you choose decides which of seven phrase sets go in:"],
      table: {
        head: ["Set", "Phrases", "Included in", "What it stops"],
        rows: [
          ["Scams and fake support", "39", "Light, Recommended, Strict", "\"Message me on WhatsApp\", Telegram contact requests, fake prize winners, account recovery and hacker scams"],
          ["Crypto and investment spam", "29", "Light, Recommended, Strict", "Fake investment managers, guaranteed-profit and airdrop comments"],
          ["Fake links and freebies", "26", "Light, Recommended, Strict", "Shortened links, free Robux, V-Bucks and gift card bait, \"check my profile\""],
          ["Adult and dating spam", "23", "Recommended, Strict", "OnlyFans and dating bots"],
          ["Sub4sub and self-promotion", "30", "Recommended, Strict", "\"Sub for sub\", \"check out my channel\", buy-subscribers offers"],
          ["Bot and copy-paste spam", "14", "Recommended, Strict", "\"Don't read my name\", \"look at my pfp\" and similar bot lines"],
          ["Swear words", "19", "Strict only", "Common English profanity"],
        ],
      },
      after: [
        "You can add your own words, such as a scammer's fake name or a site that keeps appearing, and remove any phrase from the list that you want to allow. The result shows how many phrases each set added, a copy button, a .txt download with the character count and the steps for YouTube Studio. The list is built in your browser and nothing is sent anywhere.",
        "There is deliberately no list of slurs. Passive Array does not publish them, and YouTube's own Basic and Strict hold settings are built to catch hateful and inappropriate comments that a word list would miss.",
      ],
    },
    {
      h: "Which level should you choose: Light, Recommended or Strict?",
      p: ["Recommended is the right level for most YouTube channels: 161 phrases that cover scams, crypto spam, fake links, adult bots, sub4sub requests and copy-paste bot comments, without touching ordinary swearing."],
      table: {
        head: ["Level", "Phrases", "Characters (about)", "Best for"],
        rows: [
          ["Light", "94", "1,630", "Channels that want only clear scam, crypto-spam and fake-link wording held, with the fewest real comments caught"],
          ["Recommended", "161", "2,680", "Most channels: adds adult spam, sub4sub and bot lines"],
          ["Strict", "180", "2,820", "Family and children's channels, or anyone who wants no profanity: adds 19 swear words"],
        ],
      },
      after: ["Strict holds real comments that contain a casual swear word, so it means more time in the Held tab on channels with an adult audience. If one phrase from any level keeps catching real viewers, type it into \"Leave these out\" exactly as it appears in the list and build the list again."],
    },
    {
      h: "Why does the list use phrases instead of single words?",
      p: ["The list uses phrases because YouTube holds any comment that contains or closely matches a term on your Blocked words list, so a single everyday word catches far more than you want. Block \"free\" and you hold \"thanks, this saved me a free afternoon\". Block \"link\" and you hold every viewer asking where the link to your tutorial is."],
      after: [
        "Spam comes in recognisable phrases. Scammers write \"message me on WhatsApp\", \"you have been selected\" or \"thanks to my portfolio manager\" because the script works for them. Matching those phrases catches the scam and leaves your real viewers alone.",
        "Even so, read your Held tab for the first few weeks. Every channel's audience is different, and the \"Leave these out\" box is there for any phrase that catches real comments on yours.",
      ],
    },
    {
      h: "How common are scam comments on YouTube?",
      p: ["Scam comments on YouTube run at industrial scale: a 2024 study presented at the NDSS Symposium (Xigao Li, Amir Rahmati and Nick Nikiforakis, Stony Brook University) collected 8.8 million comments from 20 YouTube channels over six months and identified 206,000 scam comments posted by 10,000 accounts."],
      after: ["The scams in that study lured viewers with free prizes and investment offers, the same patterns the Scams and Crypto sets in this list target. A blocked words list cannot stop the accounts, but it keeps their scripted comments out of public view until you check them."],
    },
    {
      h: "How do you add blocked words in YouTube Studio?",
      p: ["You add blocked words in YouTube Studio under Settings, Community moderation, Content controls, as of December 2026 (YouTube Help, \"Manage your channel's moderation settings\"):"],
      ordered: true,
      list: [
        "Build your list above and press <b>Copy</b>.",
        "On a computer, sign in to <b>YouTube Studio</b> and click <b>Settings</b>.",
        "Click <b>Community moderation</b>, then <b>Content controls</b>.",
        "Paste the list into <b>Blocked words</b>. Words and phrases are separated by commas, which is how the generator writes them.",
        "Click <b>Save</b>.",
        "Optional: turn on <b>Link text</b> to hold comments and viewer posts that contain hashtags and URLs.",
      ],
      after: [
        "In the YouTube Studio app, tap your profile picture, then <b>Settings</b>, and under Community tap <b>Content controls</b> to find the same Blocked words option.",
        "Comments that match go to the <b>Held</b> tab on your Comments page, where you can approve them. YouTube keeps held comments for up to 60 days. The same list also blocks matching messages in your live chat and viewer posts in your Community.",
      ],
    },
    {
      h: "How are blocked words different from YouTube's Basic and Strict comment holds?",
      p: ["Blocked words hold only the exact terms you list, while YouTube's Basic and Strict moderation settings use AI to guess which comments are spam, self-promotion or potentially inappropriate. YouTube Help says those AI settings \"may not always get it right\", and Strict holds more comments than Basic."],
      after: ["The two work best together: the AI setting catches new and hateful wording you did not think of, and your Blocked words list catches the scam scripts you already know. Both are skipped for viewers on your approved users list, whose comments YouTube publishes without filtering for blocked words, links or potentially inappropriate content."],
    },
    {
      h: "What can blocked words not do?",
      p: ["A YouTube blocked words list holds comments that match text on your channel, and that leaves four gaps:"],
      list: [
        "<b>Blocked words match text, not meaning.</b> A scammer who writes \"wh@tsapp\" or splits a word with spaces can slip through. Update the list when you see a new pattern.",
        "<b>Blocked words hold comments, they do not delete them.</b> That protects real viewers who trip a phrase by accident, but it means someone has to check the Held tab.",
        "<b>Blocked words only work on your channel.</b> The list does nothing about spam on other creators' videos, and nothing about spam already posted before you saved it.",
        "<b>YouTube publishes no length limit</b> for the Blocked words box that we could find. The generator shows the character count so you can see the size of what you paste.",
      ],
      after: [
        "To see what is actually in your comments, export them with the <a href=\"../youtube-comment-exporter/\">YouTube comment exporter</a> and look for repeated phrases to add to your list. If you run a giveaway, the <a href=\"../youtube-comment-picker/\">comment picker</a> keeps one entry per person, so spam accounts cannot flood the draw.",
      ],
    },
  ],
  faq: [
    ["Where do I put blocked words on YouTube?", "In YouTube Studio on a computer: Settings, then Community moderation, then Content controls, then Blocked words. Paste the comma-separated list and click Save."],
    ["Is there a YouTube blocked words list I can copy and paste?", "Yes. Choose Light, Recommended or Strict above, press Build my list, then Copy. You can also download it as a .txt file to keep a copy."],
    ["How many words are in the blocked words list?", "The Light list has 94 phrases, Recommended has 161 and Strict has 180, before you add your own words or leave any out."],
    ["Does YouTube delete comments with blocked words?", "No. YouTube holds them in the Held tab on your Comments page for up to 60 days, so you can approve any that were real."],
    ["Do blocked words work on live chat?", "Yes. According to YouTube Help, live chat messages containing or closely matching your blocked terms are blocked too, and the list also applies to viewer posts in your Community."],
    ["Should I block single words like \"free\" or \"link\"?", "Usually not. YouTube matches anything containing or closely matching the term, so single common words hold many real comments. Phrases like \"free robux\" or \"link in my bio\" catch the spam without the side effects."],
    ["How do I stop sub4sub comments?", "Use the Recommended or Strict list, which includes sub4sub, sub for sub, check out my channel and similar phrases. YouTube's fake engagement policy names offering to subscribe to another creator's channel only if they subscribe back (\"sub4sub\") as a violation, so there is no reason to approve these comments."],
    ["Why are some real comments being held?", "A blocked phrase appears in them. Open the Held tab, approve the comment, and add that phrase to \"Leave these out\" before you build your next list."],
    ["Do blocked words apply to approved users?", "No. YouTube publishes comments from people on your approved users list without filtering them for blocked words, links or potentially inappropriate content. Add trusted regulars to that list if their comments keep getting held."],
    ["Can I block links in YouTube comments?", "Yes. In the same Content controls page, turn on Link text to hold comments and viewer posts that contain hashtags and URLs. The generator's list also holds common shortened-link domains such as bit.ly and tinyurl even with that setting off."],
  ],
};
