// Long-form guide for /creator-tools/youtube-demonetization-checker/. Matches COMPUTE["youtube-demonetization-checker"]:
// word lists grouped by the categories in YouTube's advertiser-friendly content guidelines (YouTube Help 6162278).
// ADF in shared.js has 13 categories and 123 entries; "Inappropriate content for kids and families" has no list.
module.exports = {
  seoTitle: "YouTube Demonetization Checker: Scan Titles for Risky Words | Passive Array",
  seoDescription: "Free YouTube demonetization checker. Scan a title, description and tags for words in the categories of YouTube's advertiser-friendly content guidelines.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube demonetization checker do?",
      p: ["The Passive Array YouTube demonetization checker is a free tool that reads the words in a video's title, description and tags and flags any that match its word lists for the categories in YouTube's advertiser-friendly content guidelines. For each flagged word it shows:"],
      table: {
        head: ["The result shows", "What it means"],
        rows: [
          ["The flagged word or phrase", "The exact match from the checker's lists"],
          ["Where it was found", "Title, description or tags"],
          ["The guideline category", "For example Violence or Inappropriate language"],
          ["Counts", "Flags in the title, in the description, in the tags, and how many categories were touched"],
        ],
      },
      after: ["The word lists were written by Passive Array; YouTube does not publish a word list. A flag is a prompt to look at the wording again, not a prediction of the monetization icon. The text you paste is checked in your browser and is not sent to Passive Array's server."],
    },
    {
      h: "How do you check a YouTube title before you publish?",
      ordered: true,
      list: [
        "Paste the title. Add the description and tags if you have them; both are optional.",
        "Read the flagged words, where each was found and the guideline category it falls under.",
        "Decide whether to reword. Keep a word if it is the honest subject of the video and the context is news, education or documentary.",
        "Answer YouTube's self-certification questions accurately when you upload, if your channel has them.",
      ],
      after: ["Check before you upload, not after. YouTube's Self-Certification help page says videos, thumbnails and titles edited in YouTube Studio to remove violative content are not eligible for re-review, so the cheapest time to change a word is before the video goes live."],
    },
    {
      h: "Which advertiser-friendly guideline categories does the checker cover?",
      p: ["The checker covers 13 of the 14 categories in YouTube's advertiser-friendly content guidelines (YouTube Help, as of December 2026), with 123 words and phrases in total. The lists deliberately leave out slurs."],
      table: {
        head: ["Guideline category", "Examples the checker flags"],
        rows: [
          ["Inappropriate language", "wtf, damn, hell, crap, and stronger profanity"],
          ["Violence", "kill, murder, shooting, gore, brutal"],
          ["Adult content", "sex, nude, porn, nsfw, onlyfans"],
          ["Shocking content", "gruesome, graphic, horrifying, crash footage"],
          ["Harmful acts and unreliable content", "suicide, self-harm, overdose, dangerous challenge, miracle cure"],
          ["Hateful &amp; derogatory content", "nazi, racist, white power, hate speech"],
          ["Recreational drugs and drug-related content", "cocaine, weed, marijuana, getting high"],
          ["Firearms-related content", "gun, rifle, pistol, ammo, ar-15"],
          ["Controversial issues", "abortion, child abuse, domestic abuse"],
          ["Sensitive events", "terrorism, mass shooting, war footage, genocide"],
          ["Enabling dishonest behavior", "hack, cheat, cracked, pirated, fake id"],
          ["Incendiary and demeaning", "destroyed, humiliated, idiot, exposed"],
          ["Tobacco-related content", "cigarette, vape, nicotine, cigar"],
          ["Inappropriate content for kids and families", "No word list: this category is about content made for or aimed at kids and families, which the words alone cannot show"],
        ],
      },
      after: ["YouTube Help says the advertiser-friendly policies apply to all portions of your content: the video, Short or live stream, thumbnail, title, description and tags. The checker reads the three text parts."],
    },
    {
      h: "Does profanity in a YouTube title cause limited ads?",
      p: ["Profanity in a YouTube title can cause limited or no ads, depending on how strong the word is. YouTube's advertiser-friendly content guidelines (as of December 2026) set three levels for profanity in titles and thumbnails:"],
      table: {
        head: ["Profanity in the title or thumbnail", "YouTube's guideline outcome"],
        rows: [
          ["Abbreviated or obscured profanity, or words like \"hell\" or \"damn\"", "Can earn ad revenue"],
          ["Moderate profanity, like \"shit\"", "Limited ad earnings"],
          ["Stronger profanity, like \"f*ck\"", "No ad earnings"],
        ],
      },
      after: ["The checker still flags \"hell\", \"damn\" and \"wtf\", because they are profanity and some advertisers avoid them. YouTube's own example lets \"hell\" and \"damn\" earn ad revenue, so a flag on those words is a reminder, not a problem. Moderate and stronger words in the title are where a rewrite matters most."],
    },
    {
      h: "How does the checker match words?",
      p: ["The checker matches whole words and phrases, ignoring capital letters, after removing punctuation other than hyphens and apostrophes. Only the forms on its lists count:"],
      list: [
        "\"cheat\" is flagged, \"cheats\" is not, because only the listed forms match.",
        "\"self harm\" and \"self-harm\" are both on the list, so both spellings are flagged.",
        "\"killing\" is flagged in \"Killing it: my best day\", because the checker cannot see that the meaning is harmless.",
        "A word inside a longer word is not flagged: \"hell\" does not match \"hello\".",
      ],
    },
    {
      h: "Worked example: \"I Survived the Most Dangerous Road (Insane Crash Footage)\"",
      p: [
        "The example title on the page flags one phrase: \"crash footage\", in the title, under Shocking content. \"Dangerous\" on its own is not on the list; only the phrase \"dangerous challenge\" is. The result reads \"1 flagged\", with 1 in the title across 1 guideline category.",
        "Whether to change it depends on the video. If the footage shows a real crash with injuries, YouTube's guidelines on shocking content apply to the video itself, and renaming the title will not change that. If the video is a road trip with one near miss, a title without \"crash footage\" describes it more accurately anyway.",
      ],
    },
    {
      h: "What can the demonetization checker not tell you?",
      p: ["The demonetization checker reads words only, so a clean result does not promise full ads and a flagged word does not mean limited ads."],
      table: {
        head: ["It does", "It does not"],
        rows: [
          ["Read the words in your title, description and tags", "Watch the video or look at the thumbnail"],
          ["Match them against word lists Passive Array wrote for each category", "Use a YouTube list; YouTube does not publish one"],
          ["Show which category each word falls under", "Judge context, which YouTube's guidelines weigh heavily"],
          ["Cover 13 of the 14 guideline categories", "Check whether the video is made for or aimed at kids and families"],
        ],
      },
      after: ["YouTube's guidelines say \"context is very important\": violence in a news, educational, artistic or documentary setting is treated differently from violence shown for shock value. The checker catches wording you may not have noticed; the decision is YouTube's."],
    },
    {
      h: "What should you do if a YouTube video gets limited ads?",
      p: ["If a YouTube video gets limited or no ad earnings, you can request one human review in YouTube Studio. YouTube Help (as of December 2026) describes it this way:"],
      ordered: true,
      list: [
        "Open YouTube Studio and choose <b>Content</b>.",
        "Find the video and hover over its status in the <b>Notices</b> column.",
        "Use the action button on the impact summary to start an appeal. The option appears only if the video is eligible.",
      ],
      after: [
        "YouTube Help says appeals can take up to 7 days, and after the one appeal the reviewer's decision is final. Accurate self-certification answers help over time: YouTube says it can usually judge your accuracy after you have rated 20 videos, and then relies on your input over its automated systems.",
        "Our guide to <a href=\"../../blog/youtube-demonetization/\">YouTube demonetization</a> explains the icons, the appeal and channel-level demonetization. To check whether a whole channel is monetized, use the <a href=\"../youtube-monetization-checker/\">monetization checker</a>.",
      ],
    },
  ],
  faq: [
    ["What words get you demonetized on YouTube?", "YouTube does not publish a list of words that get a video demonetized. Its advertiser-friendly content guidelines describe 14 categories, such as inappropriate language, violence and adult content, and judge context. The Passive Array checker flags 123 words and phrases it associates with 13 of those categories."],
    ["Does profanity in a title demonetize a video?", "It depends on the word. YouTube's guidelines say \"hell\" or \"damn\" in a title can still earn ad revenue, moderate profanity like \"shit\" in the title or thumbnail gets limited ad earnings, and stronger profanity like \"f*ck\" gets no ad earnings. Rewording the title is the simplest fix."],
    ["Do tags and descriptions affect monetization?", "Yes. YouTube Help says its advertiser-friendly policies apply to all portions of your content and names the title, description and tags alongside the video, Short or live stream, and the thumbnail."],
    ["If nothing is flagged, will my video get full ads?", "Not necessarily. The checker reads only the words. YouTube also judges the video and the thumbnail, and the decision is YouTube's."],
    ["Can I fix a title after YouTube limits ads?", "You can edit it, but YouTube's Self-Certification help page says videos, thumbnails and titles edited in YouTube Studio to remove violative content are not eligible for re-review. Check the wording before you upload, and use the one human review if you think the decision is wrong."],
    ["Is my text saved?", "No. The check runs in your browser, and the title, description and tags you paste are not sent to Passive Array's server."],
  ],
};
