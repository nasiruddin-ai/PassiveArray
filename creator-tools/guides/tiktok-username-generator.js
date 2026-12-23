// Long-form guide for /creator-tools/tiktok-username-generator/. Matches COMPUTE["tiktok-username-generator"]:
// TikTok Support "Changing your username": 2 to 24 characters, letters, numbers, underscores and periods, no period at the end, once every 30 days.
// Styles and words match UN_PARTS in public/shared.js; usernameIdeas() returns at most 30 ideas.
// Worked example from usernameIdeas({ name: "Maya", topic: "travel", style: "creator" }).
// One p, list, table and after per section: the template renders them in that order, and a second p key would replace the first.
module.exports = {
  seoTitle: "TikTok Username Generator: 30 Ideas That Fit TikTok's Rules | Passive Array",
  seoDescription: "Free TikTok username generator. Get 30 username ideas from your name and topic, each 2 to 24 characters using only letters, numbers, underscores and periods.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the TikTok username generator give you?",
      p: ["The Passive Array TikTok username generator is a free tool that runs in your browser and turns your name or brand, and optionally your topic, into up to 30 TikTok username ideas. The result is a table with three columns:"],
      list: [
        "<b>Username:</b> the idea, shown with its @, made only of letters, numbers, underscores and periods.",
        "<b>Characters:</b> its length, between 2 and 24.",
        "<b>See if it is taken:</b> a link to tiktok.com/@thename, so you can check each idea in one tap.",
      ],
      after: ["A copy button puts the whole list on your clipboard. The ideas are built from naming patterns, not by AI, so the same name, topic and style always give the same list."],
    },
    {
      h: "How do you find a TikTok username with the generator?",
      p: ["Finding a TikTok username with the generator takes three steps:"],
      ordered: true,
      list: [
        "Type your name or brand, and what you post about if you want it in the name.",
        "Pick a style and press Generate usernames.",
        "Open the link next to an idea. If a TikTok profile loads, the name is taken; if not, it may be free to claim.",
      ],
      after: ["<b>Worked example:</b> \"Maya\" with the topic \"travel\" in the Creator style starts with maya, maya.travel, maya_travel, mayatravel, travel.maya, travel.withmaya, travel_bymaya and mayastravel, then adds creator words before and after the name, such as daily.maya, maya.creates, maya_makes and maya.notes."],
    },
    {
      h: "What are TikTok's username rules?",
      p: ["A TikTok username must be 2 to 24 characters long and can contain only letters, numbers, underscores and periods, with no period at the end. TikTok Support's page on changing your username sets out the rules:"],
      table: {
        head: ["Rule", "What TikTok Support says"],
        rows: [
          ["Length", "\"Your username must contain 2 to 24 characters.\""],
          ["Characters", "\"Usernames can only contain letters, numbers, underscores, and periods.\""],
          ["Periods", "\"periods can't be added to the end of a username.\""],
          ["How often", "\"Your username can be changed once every 30 days.\""],
          ["Profile link", "\"Changing your username will also change your profile link.\""],
        ],
      },
      after: ["Every idea the generator gives passes the length, character and period checks. The generator also never starts an idea with a period or underscore and never puts two of them in a row, so the ideas are easier to read out loud."],
    },
    {
      h: "What are the four username styles?",
      p: ["The TikTok username generator has four styles, and each adds a different set of words before or after your name:"],
      table: {
        head: ["Style", "What it does", "Words it adds (examples)"],
        rows: [
          ["Simple", "Your name first, with short neutral words", "its, hey, the, real, official, hq, here"],
          ["Creator", "Your name plus what you do", "daily, creates, makes, talks, tries, diaries"],
          ["Brand", "Sounds like a business", "get, try, shop, co, studio, labs, store"],
          ["Fun", "Easy to remember", "lil, oh, big, vibes, gang, squad, corner"],
        ],
      },
      after: ["Every style also tries your name alone and, when there is room, with a number such as maya26 (the current year) or maya99. A name of two or more words is also joined with a period or an underscore and shortened to initials (bean.club, b.club), and a topic is joined to the name (maya.travel, travel.maya). When a full name is longer than 14 characters, the generator also builds ideas from the first word, so that more of them fit in 24 characters."],
    },
    {
      h: "What is the difference between a TikTok username and a nickname?",
      p: ["A TikTok <b>username</b> is the @ tag that makes up your profile link; a TikTok <b>nickname</b> is the name shown to others across TikTok. Every account has both, and they are changed separately. If you only want to change how your name looks, change the nickname and keep the username, so your profile link stays the same."],
    },
    {
      h: "How do you change your TikTok username?",
      p: ["TikTok Support gives these steps to change your TikTok username in the app:"],
      ordered: true,
      list: [
        "Tap <b>Profile</b>.",
        "Tap <b>Edit profile</b>.",
        "Tap <b>Username</b>, enter the new username and tap <b>Save</b>.",
      ],
      after: ["You can change a TikTok username once every 30 days, and the change also changes your profile link, so old links to your profile stop pointing to you. If you give up a username, TikTok Support says you will not be able to add it to an account for a short period, so someone else could take it in the meantime. Verified accounts contact TikTok to change their username."],
    },
    {
      h: "How do you choose a good TikTok username?",
      p: ["A good TikTok username is short, easy to say and the same on your other accounts. This is Passive Array's advice, not a TikTok rule:"],
      list: [
        "<b>Short and easy to say.</b> People type it after hearing it in a video.",
        "<b>Few symbols.</b> One period or underscore is fine. Several are hard to remember.",
        "<b>The same everywhere.</b> The ideas also suit Instagram; check the same name there with the <a href=\"../instagram-username-generator/\">Instagram username generator</a>, and get YouTube handle ideas from the <a href=\"../youtube-channel-name-generator/\">YouTube channel name generator</a>.",
      ],
      after: ["Once you are set up, measure how your videos perform with the <a href=\"../tiktok-engagement-rate-calculator/\">TikTok engagement rate calculator</a>."],
    },
    {
      h: "What does the TikTok username generator not do?",
      p: ["The TikTok username generator builds ideas from your words only; it cannot see TikTok's accounts:"],
      list: [
        "<b>No availability check.</b> Passive Array cannot see which names are taken. Open each idea's link: if a profile loads, the name is taken.",
        "<b>No trademark check.</b> A free username can still belong to someone else's brand. Check before you build a business on it.",
        "<b>Plain Latin letters only.</b> Accents are removed (José becomes jose), and names written only in other scripts give no ideas, because the generator uses the letters a to z and the numbers 0 to 9.",
        "<b>No randomness.</b> The same name, topic and style always give the same ideas. Change the topic or the style to see others.",
        "<b>Very long names.</b> If no idea built from your name fits in 24 characters, the generator asks for a shorter name or a nickname.",
      ],
    },
  ],
  faq: [
    ["How long can a TikTok username be?", "A TikTok username can be 2 to 24 characters long, according to TikTok Support."],
    ["What characters are allowed in a TikTok username?", "Only letters, numbers, underscores and periods are allowed in a TikTok username. A period cannot be the last character."],
    ["How often can I change my TikTok username?", "You can change your TikTok username once every 30 days. Changing it also changes your profile link, so old links to your profile stop pointing to you."],
    ["What is the difference between a TikTok username and nickname?", "The TikTok username is your @ tag and profile link. The nickname is the display name others see across TikTok. They are changed separately."],
    ["Why can't I change my TikTok username?", "TikTok Support lists reasons such as the name being unavailable, taken or held by a suspended or deactivated account, the 30-day limit, or being blocked from updating your profile. Verified accounts contact TikTok to change it."],
    ["Does the TikTok username generator check if a username is available?", "No. Passive Array cannot see TikTok's accounts. Each idea links to its tiktok.com/@ address: if a profile loads, the name is taken."],
    ["Can I use the same username on Instagram?", "Yes, if it is free there. The ideas use only letters, numbers, underscores and periods, which Instagram usernames also use, so check the name on both apps before you change either."],
  ],
};
