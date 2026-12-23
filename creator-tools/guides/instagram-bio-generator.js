// Guide and FAQ for /creator-tools/instagram-bio-generator/. Merged into tools.js by build-tools.js.
// Matches action "bio" in api/creator-ai.js (5 bios, 150 characters including line breaks, at most two emoji, none for
// minimal; the shared system prompt forbids invented facts, numbers, client counts, awards or testimonials) and
// bioLocal()/fill()/bioOut()/BIO_TEMPLATES in public/shared.js (5 templates per tone, inputs inserted as typed,
// count = JavaScript string length, red over 150). Worked example: the "Try an example" values with the professional
// tone, computed with fill(). Outside fact: Instagram Help Center, bio up to 150 characters (seen in search results, December 2026).
module.exports = {
  seoTitle: "Instagram Bio Generator: 5 Bios Under 150 Chars | Passive Array",
  seoDescription: "Write an Instagram bio that says what you do, who it is for and what to tap next. Free, no sign-up: five options in your tone, each with a character count.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Instagram Bio Generator do?",
      p: [
        "Instagram Bio Generator is a free Passive Array tool, with no sign-up, that writes five Instagram bio options from your name, what you do, who it is for and the action you want visitors to take. Each option shows its length out of 150 characters, the bio limit in the Instagram Help Center as of December 2026, in green when it fits and in red when it does not.",
        "Every option follows the same order, because a visitor decides whether to follow in a few seconds:",
      ],
      ordered: true,
      list: [
        "<b>What you do</b>, in plain words a stranger understands.",
        "<b>Who it is for</b>, so the right people recognise themselves.",
        "<b>Proof or personality</b>, one short line that sets you apart.",
        "<b>The call to action</b> on the last line, pointing to your link.",
      ],
    },
    {
      h: "How do you write an Instagram bio with the generator?",
      p: ["To write an Instagram bio with the generator, fill in five fields and press the button:"],
      ordered: true,
      list: [
        "Type your name or brand.",
        "Say what you do in a few words, for example \"home coffee tips and gear reviews\".",
        "Say who it is for, for example \"people who brew coffee at home\".",
        "Write the one action you want visitors to take, such as \"Book a free call\". The default is \"Link below\".",
        "Pick a tone: friendly, professional, bold, playful or minimal.",
      ],
      after: [
        "Press <b>Try an example</b> to see the tool filled in with a sample coffee brand first. The note under the results says whether the bios came from the AI writer or from the built-in templates.",
      ],
    },
    {
      h: "Where do the Instagram bios come from?",
      p: [
        "When the site's AI writer is switched on, the five bios are written fresh from your inputs, each 150 characters or fewer including line breaks, with no more than two emoji and none in the minimal tone. The AI is told never to invent facts, numbers, client counts, awards or testimonials, and to write around any field you leave empty.",
        "When the AI writer is not available, the tool fills your words into five ready-made templates for the tone you picked. The templates always give the same five bios for the same inputs, and they insert your words exactly as you typed them.",
      ],
    },
    {
      h: "Example: five professional bios for a coffee account",
      p: ["With the example inputs (name Bean Club, what you do \"Home coffee tips and gear reviews\", audience \"people who brew coffee at home\", call to action \"Link below\") and the professional tone, the templates give these five bios:"],
      table: {
        head: ["Bio", "Characters"],
        rows: [
          ["Home coffee tips and gear reviews for people who brew coffee at home.<br>Strategy first, design second.<br>Link below", "111 / 150"],
          ["Bean Club | Home coffee tips and gear reviews<br>For people who brew coffee at home.<br>Link below", "92 / 150"],
          ["Helping people who brew coffee at home with Home coffee tips and gear reviews.<br>Clear process, plain answers.<br>Link below", "119 / 150"],
          ["Home coffee tips and gear reviews<br>Specialists serving people who brew coffee at home<br>Link below", "95 / 150"],
          ["Bean Club<br>Home coffee tips and gear reviews, built for people who brew coffee at home.<br>Link below", "97 / 150"],
        ],
      },
      after: [
        "All five fit the 150-character limit. The second and fifth bios are ready to use as they are. The first needs its middle line replaced, because \"Strategy first, design second\" does not describe a coffee account. The third keeps the capital H from the input in the middle of a sentence, so change it to \"home coffee tips\". The fourth calls the account \"specialists\", which is a claim to keep only if it is true.",
      ],
    },
    {
      h: "How do you check a generated Instagram bio before you use it?",
      p: ["Treat every generated Instagram bio as a draft and check three things before you paste it into the app:"],
      list: [
        "<b>Every claim is true.</b> Some templates add a line you did not type, such as \"Tips every week\", \"Specialists serving\", \"that actually converts\" or \"Big results for\". Keep a line like that only if it is true for you, and swap it for a real detail, such as your city or the type of client you serve, when you can.",
        "<b>The line fits your account.</b> Templates are shared across every niche, so a line written for a service business can read oddly on a hobby or creator account.",
        "<b>Capitals and joins read naturally.</b> Your words are inserted as typed, so a capital letter at the start of \"what you do\" also appears when the template puts it mid-sentence.",
      ],
      after: [
        "For more bio formats to borrow from, see the article with <a href=\"../../blog/instagram-bio-ideas/\">Instagram bio ideas</a>. Once the bio is live, the <a href=\"../instagram-content-ideas-generator/\">Instagram content ideas generator</a> helps fill the grid with posts for the same audience, and the <a href=\"../instagram-caption-analyzer/\">Instagram caption analyzer</a> checks each caption before it goes out.",
      ],
    },
    {
      h: "What are the limits of the Instagram Bio Generator?",
      list: [
        "<b>The character count is an estimate.</b> The tool counts characters the way JavaScript does, so most emoji add 2 to the count and each line break adds 1. Instagram's own counter may differ, so check the count in the app after you paste.",
        "<b>Templates do not know your business.</b> Without the AI writer, the five bios are fixed patterns with your words dropped in.",
        "<b>The AI writer can still be wrong.</b> It is told not to invent facts, but read every line before you publish it.",
        "<b>No links or profile fields.</b> The generator writes the bio text only, not your name field, category or link.",
      ],
    },
  ],
  faq: [
    ["How many characters can an Instagram bio have?", "An Instagram bio can have up to 150 characters, according to the Instagram Help Center as of December 2026. The generator shows a count under each option, and you should confirm it in the app, since emoji and line breaks are counted there too."],
    ["Will the Instagram Bio Generator make up facts about me?", "The AI writer is told to use only what you type and never to invent facts, client counts, awards or testimonials. The templates add fixed lines such as \"Tips every week\" or \"Specialists serving\", so read every bio and remove any line that is not true for you."],
    ["Why do I get the same bios every time?", "Without the AI writer, the templates give the same five bios for the same inputs. Try another tone, or reword what you do and who it is for, to get a different set."],
    ["Why is the character count higher than I expected?", "The tool counts most emoji as 2 characters and every line break as 1, the way JavaScript measures text. A bio with three emoji shows 3 more characters than you would count by eye, and each of its line breaks adds 1 more."],
    ["Is my information stored by the Instagram Bio Generator?", "Your inputs are sent to Passive Array's server only to write the bios, and to the AI model when the AI writer is switched on. Passive Array does not ask for an account."],
  ],
};
