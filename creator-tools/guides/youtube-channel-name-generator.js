// Long-form guide for /creator-tools/youtube-channel-name-generator/. Merged into tools.js by build-tools.js.
// Matches COMPUTE["youtube-channel-name-generator"] in public/shared.js: built in the browser, no AI, up to 20 names,
// role words and prefixes from NAME_ROLES / NAME_PREFIX per style, names over 20 characters flagged "Gets cut off".
module.exports = {
  seoTitle: "YouTube Channel Name Generator: 20 Free Ideas | Passive Array",
  seoDescription: "Free YouTube channel name generator, no sign-up. Type your subject and pick a style to get up to 20 name ideas, with long names flagged before you commit.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube channel name generator show?",
      p: ["The Passive Array YouTube channel name generator is a free tool, with no sign-up, that turns the subject of your channel into up to 20 channel name ideas in the style you pick. For each name you see:"],
      list: [
        "<b>The name</b>, built from your subject plus a role word, a short prefix or a fixed pattern.",
        "<b>A character count.</b>",
        "<b>A mobile check.</b> A name over 20 characters is marked \"Gets cut off\"; 20 or fewer is marked \"Yes\".",
      ],
      after: [
        "A copy button puts the whole list on your clipboard. The names are built in your browser from naming patterns, not by AI, and nothing is sent to a server. The same subject and style always give the same list, apart from the one name that carries the current year.",
      ],
    },
    {
      h: "How do you use the YouTube channel name generator?",
      ordered: true,
      list: [
        "<b>Type what the channel is about</b>, in two or three words, for example \"home coffee\". The subject is the core of every name.",
        "<b>Add a word about you (optional)</b>, such as your first name. It adds four personal names such as \"Sam Does Home Coffee\".",
        "<b>Pick a style:</b> descriptive, personal, authority or playful (see the table below).",
        "<b>Read the list and copy your favourites.</b> Drop anything flagged \"Gets cut off\" unless you really love it.",
        "<b>Check the handle before you commit.</b> The generator cannot see YouTube's handle list, so open youtube.com/@thename for each finalist.",
      ],
    },
    {
      h: "Which channel name style should you pick?",
      p: ["Pick the style by why people will watch: descriptive when they search for the subject, personal when they watch for you, authority for teaching and reviews, playful when being remembered matters most. Each style adds a different set of words to your subject. With \"home coffee\" as the subject:"],
      table: {
        head: ["Style", "Words it adds", "Example"],
        rows: [
          ["Descriptive", "Hub, Lab, Works, Studio, Guide, School, Notes, Daily, Weekly, Report", "Home Coffee Lab"],
          ["Personal", "Talks, Tries, Tests, Builds, Makes, Explains, Reviews", "Home Coffee Tests"],
          ["Authority", "Institute, Authority, Academy, Journal, Collective, Standard, Society, Bureau", "Home Coffee Journal"],
          ["Playful", "Gang, Club, Corner, Nest, Pals, Crew, Shack, Den, Cave, Squad", "Home Coffee Club"],
        ],
      },
      after: [
        "Every style also adds short prefixes (such as \"The\", \"Simply\", \"Just\" or \"Hey\"), two one-word compounds (HomeCoffee and CoffeeHome) and, when there is room in the 20, four fixed patterns: the subject plus the current year, \"Mr\" plus the last word, \"Everyday Home Coffee\" and \"Home Coffee Made Simple\". If you add your name, four personal names take the place of the fixed patterns.",
        "<b>Descriptive</b> is the safest choice when people search for your subject. <b>Personal</b> suits channels where you are the reason people watch. <b>Authority</b> fits teaching and review channels. <b>Playful</b> is easiest to remember, but says less about the topic.",
      ],
    },
    {
      h: "Worked example: \"home coffee\" in the descriptive style",
      p: ["For the subject \"home coffee\" in the descriptive style, with no extra word, the generator returns exactly 20 names, and 2 of them are flagged as too long for a phone:"],
      table: {
        head: ["Name", "Characters", "Reads well on mobile"],
        rows: [
          ["Home Coffee Hub, Home Coffee Lab", "15", "Yes"],
          ["Home Coffee Works, Guide, Notes, Daily", "17", "Yes"],
          ["Home Coffee Studio, School, Weekly, Report", "18", "Yes"],
          ["The Home Coffee", "15", "Yes"],
          ["All About Home Coffee", "21", "Gets cut off"],
          ["Simply Home Coffee", "18", "Yes"],
          ["Plain Home Coffee", "17", "Yes"],
          ["CoffeeHome, HomeCoffee", "10", "Yes"],
          ["Home Coffee 2026", "16", "Yes"],
          ["Mr Coffee", "9", "Yes"],
          ["Everyday Home Coffee", "20", "Yes"],
          ["Home Coffee Made Simple", "23", "Gets cut off"],
        ],
      },
      after: [
        "The other styles give fewer names when there is less to combine: the personal style gives 15 for the same subject and the authority style 17, where three of the authority names (Institute, Authority, Collective) pass 20 characters. \"Mr Coffee\" shows why every name still needs a brand check: Mr. Coffee is already a well-known coffee maker brand.",
      ],
    },
    {
      h: "Why does the generator flag names over 20 characters?",
      p: [
        "The generator flags names over 20 characters because a long channel name is often shortened next to a video on a phone screen. The 20-character line is Passive Array's rule of thumb, not a YouTube limit: YouTube does not publish a cut-off point for channel names, and how much of a name shows depends on the screen and where the name appears. Treat a flagged name as a warning, not a ban, and test it by looking at a channel with a similar-length name on your phone.",
        "YouTube does publish a limit for handles: a handle must be 3 to 30 characters for most languages (<a href=\"https://support.google.com/youtube/answer/11585688\" target=\"_blank\" rel=\"noopener\">YouTube Help, handles overview</a>, as of December 2026). A short name is also easier to keep the same as your handle.",
      ],
    },
    {
      h: "How do you choose a good YouTube channel name?",
      p: ["A good YouTube channel name is short, easy to say and spell, leaves room for the channel to grow and does not belong to someone else. Run each finalist through these checks:"],
      ordered: true,
      list: [
        "<b>Keep it short.</b> Aim for 20 characters or fewer so it shows in full on phones. The tool flags anything longer.",
        "<b>Make it easy to say and spell.</b> If someone hears it once, can they type it into search? Avoid odd spellings and numbers that could be written two ways.",
        "<b>Leave room to grow.</b> A name tied to one product or one year can feel dated later. One generated name includes the current year, so think twice before picking it.",
        "<b>Check it is not someone else's brand.</b> Search the name on YouTube and on the web. A name close to an established channel or company confuses viewers, and YouTube's impersonation and trademark policies apply to channel names.",
        "<b>Say it out loud.</b> Read it as you would in an intro. If it feels awkward, it will feel awkward every video.",
      ],
      after: [
        "For naming patterns beyond the four styles (your own name, a made-up word, a persona, a local-language name) and ideas by niche, read <a href=\"../../blog/youtube-channel-name-ideas/\">YouTube channel name ideas, and how to pick one that lasts</a>.",
      ],
    },
    {
      h: "How do you check if a YouTube name or handle is taken?",
      p: [
        "The YouTube channel name generator cannot check availability, because it has no access to YouTube's handle list. Check each finalist yourself:",
      ],
      list: [
        "<b>Open youtube.com/@yourname</b> in your browser. If a channel loads, that handle is taken.",
        "<b>Type the handle in YouTube Studio</b>, under Customization > Profile > Handle, to see whether you can claim it.",
        "<b>Search the name</b> on YouTube and on the web to see whether anyone already uses it as a brand.",
      ],
      after: [
        "A YouTube channel has both a name and a handle, and they follow different rules. The handle is the unique @name in your channel URL; YouTube Help describes it as a unique identifier and says a handle must not already be in use. The channel name is the display name and does not have to be unique, so you can often keep the name you want with a small variation in the handle. As of December 2026, <a href=\"https://support.google.com/youtube/answer/2657964\" target=\"_blank\" rel=\"noopener\">YouTube Help</a> says you can change your channel name twice within a 14-day period and your handle twice within a 14-day period, YouTube holds your previous handle for 14 days, and changing your name removes a verification badge.",
      ],
    },
    {
      h: "What does the YouTube channel name generator not do?",
      p: ["The YouTube channel name generator builds names from patterns only, so these checks stay with you:"],
      list: [
        "<b>No availability or trademark check.</b> A name in the list can already be a channel, a handle or a registered brand.",
        "<b>No meaning check.</b> The tool combines words without knowing what they mean together, so some names will read oddly. Pick the good ones and ignore the rest.",
        "<b>English letters and numbers only.</b> The generator keeps only the letters A to Z and the numbers 0 to 9 from your subject. Accented letters are dropped (\"café\" becomes \"Caf\") and subjects written in other scripts lose the subject from most names. Type the subject without accents, or name the channel by hand.",
        "<b>No AI.</b> Rephrase the subject or change the style to get a different list.",
      ],
    },
    {
      h: "What should you do after you pick a channel name?",
      p: [
        "A channel name works best when the channel behind it is clear. If you are still deciding what to cover, use the <a href=\"../youtube-niche-finder/\">niche finder</a> before you settle on a name, so the two match.",
        "Once the name is set, plan your first uploads with the <a href=\"../youtube-video-ideas-generator/\">video ideas generator</a>, and find the phrases your audience searches with the <a href=\"../youtube-keyword-generator/\">keyword generator</a>. Your name gets you remembered; your videos get you found.",
      ],
    },
  ],
  faq: [
    ["Can this tool tell me if a channel name is available?", "No. The YouTube channel name generator cannot see YouTube's handle list. Open youtube.com/@thename or type the handle in YouTube Studio under Customization > Profile, and search the name to make sure nobody uses it as a brand."],
    ["How long should a YouTube channel name be?", "Short enough to show in full on a phone. The generator flags anything over 20 characters as likely to be cut off; that line is a rule of thumb, because YouTube does not publish a cut-off point for channel names."],
    ["How long can a YouTube handle be?", "A YouTube handle must be 3 to 30 characters for most languages, according to YouTube Help (as of December 2026). Handles can use letters and numbers plus underscores, hyphens and periods, but not at the start or end."],
    ["Should my channel name include keywords?", "It can help people see what you cover, which is why the descriptive style is built around your subject. But your titles and descriptions matter far more for search than your name does. A memorable name is worth more than one stuffed with keywords."],
    ["Should I use my real name for my YouTube channel?", "If you are the reason people watch, a personal name travels with you to any topic. If you might sell or hand over the channel one day, a topic name is easier to pass on."],
    ["Can I change my YouTube channel name later?", "Yes, in YouTube Studio under Customization > Profile. As of December 2026, YouTube allows two name changes within a 14-day period and two handle changes within a 14-day period, and changing the name removes a verification badge."],
    ["Why do I get the same names every time?", "The names are built from fixed patterns, not AI, so the same subject and style give the same list. Try a different style, add a word about you, or phrase the subject differently."],
    ["Is a channel name the same as a handle?", "No. The handle is your unique @address and becomes your channel URL. The name is what shows on your channel and videos, and it does not have to be unique."],
  ],
};
