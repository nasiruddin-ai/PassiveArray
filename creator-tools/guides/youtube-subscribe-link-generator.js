// Long-form guide for /creator-tools/youtube-subscribe-link-generator/. Matches
// COMPUTE["youtube-subscribe-link-generator"]: appends ?sub_confirmation=1 to an @handle, /channel/, /c/ or /user/ path. Runs in the browser.
module.exports = {
  seoTitle: "YouTube Subscribe Link Generator: Auto Subscribe Prompt | Passive Array",
  seoDescription: "Free YouTube subscribe link generator. Make a link that opens your channel with the subscribe prompt showing, plus HTML button, Markdown and text versions.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube subscribe link generator make?",
      p: ["The Passive Array YouTube Subscribe Link Generator is a free tool, with no sign-up, that turns a channel link or @handle into a YouTube subscribe link: the channel address with <code>?sub_confirmation=1</code> on the end, which opens the channel with YouTube's subscribe confirmation already on screen. The link is built in your browser and nothing is sent anywhere. You get five versions to copy:"],
      table: {
        head: ["Version", "What you copy", "Where it fits"],
        rows: [
          ["Subscribe link", "<code>https://www.youtube.com/@yourchannel?sub_confirmation=1</code>", "Bios, emails, chat messages"],
          ["HTML link", "A plain text link reading \"Subscribe on YouTube\" that opens in a new tab", "A website or blog post"],
          ["HTML button", "The same link styled as a red button, with the styling inline so it needs no extra CSS", "A website, landing page or email template"],
          ["Markdown", "<code>[Subscribe on YouTube](https://www.youtube.com/@yourchannel?sub_confirmation=1)</code>", "GitHub, Notion, Discord, forums"],
          ["Text for a description", "<code>Subscribe: https://www.youtube.com/@yourchannel?sub_confirmation=1</code>", "Video descriptions and pinned comments"],
        ],
      },
    },
    {
      h: "How do you make a YouTube subscribe link?",
      ordered: true,
      list: [
        "Paste your channel link or type your @handle.",
        "Press Make subscribe link.",
        "Copy the plain link, the HTML button or the Markdown version, and use Test it to check the subscribe confirmation appears.",
      ],
    },
    {
      h: "How does ?sub_confirmation=1 work?",
      p: [
        "The <code>?sub_confirmation=1</code> ending tells YouTube to show the subscribe confirmation as soon as the channel page opens, so a signed-in viewer subscribes with one tap instead of finding the Subscribe button. A channel at <code>youtube.com/@yourchannel</code> gets the subscribe link <code>youtube.com/@yourchannel?sub_confirmation=1</code>.",
        "What a viewer sees depends on who opens the link:",
      ],
      table: {
        head: ["Viewer", "What happens"],
        rows: [
          ["Signed in, not subscribed", "The channel opens with the subscribe confirmation on screen. One tap confirms."],
          ["Already subscribed", "The channel opens normally, without the prompt."],
          ["Not signed in", "The channel opens and YouTube asks the viewer to sign in before they can subscribe."],
        ],
      },
      after: ["YouTube does not document <code>sub_confirmation</code> in its Help Center, although creators have used it for years (freeCodeCamp described it in October 2020). Press Test it after you make a link, and test again if the prompt ever stops showing."],
    },
    {
      h: "Which channel addresses does the generator accept?",
      p: ["The generator accepts an @handle, a channel ID or any youtube.com channel link, and always gives back a <code>https://www.youtube.com</code> address with <code>?sub_confirmation=1</code> on the end:"],
      table: {
        head: ["You paste", "Subscribe link you get"],
        rows: [
          ["<code>@yourchannel</code>", "<code>https://www.youtube.com/@yourchannel?sub_confirmation=1</code>"],
          ["<code>UC</code> plus 22 characters (a channel ID)", "<code>https://www.youtube.com/channel/UC...?sub_confirmation=1</code>"],
          ["<code>youtube.com/@yourchannel/videos</code> or another channel tab", "The channel address only, without the tab"],
          ["<code>youtube.com/c/name</code> or <code>youtube.com/user/name</code>", "The same /c/ or /user/ address with the ending added"],
          ["An <code>m.youtube.com</code> mobile link", "The www.youtube.com version of the same address"],
          ["A video link, a youtu.be link or a non-YouTube link", "An error: the subscribe prompt belongs to a channel page, so a channel address is needed"],
        ],
      },
    },
    {
      h: "Should you use your @handle or your channel ID?",
      p: [
        "Use the /channel/UC... address for a subscribe link that has to last, such as one printed on packaging or placed on many websites, because a channel ID never changes. Use the @handle where people read the link, such as a bio, because viewers recognise it.",
        "An @handle can change. YouTube Help says a creator can change a handle twice within 14 days, and YouTube holds the previous handle for 14 days, during which the old and new handle URLs both work. After those 14 days, a subscribe link with the old @handle stops pointing at your channel, and someone else can claim the old handle.",
      ],
      list: [
        "<b>@handle</b>: short and readable. Breaks 14 days after a handle change.",
        "<b>/channel/UC...</b>: never changes. Find yours with the <a href=\"../youtube-channel-id-finder/\">YouTube channel ID finder</a>.",
        "<b>/c/ or /user/</b>: older custom addresses. YouTube Help says legacy custom URLs continue to work, so use one only if your channel already has it.",
      ],
    },
    {
      h: "Where should you put a YouTube subscribe link?",
      p: ["Put a YouTube subscribe link wherever people who already like your work click through to YouTube, and copy the version that fits the place:"],
      table: {
        head: ["Place", "Version to copy"],
        rows: [
          ["Video descriptions and pinned comments", "Text for a description"],
          ["Your website or blog", "HTML button or HTML link"],
          ["Email newsletter", "Subscribe link"],
          ["GitHub, Notion, Discord, forums", "Markdown"],
          ["Instagram or TikTok bio", "Subscribe link"],
        ],
      },
      after: ["Ask for the subscribe after you have delivered something useful. A subscribe link in front of viewers who already like the video converts better than one at the top of a description. For what makes viewers stay subscribed, see <a href=\"../../blog/how-to-grow-a-youtube-channel/\">how to grow a YouTube channel</a>."],
    },
    {
      h: "What does a subscribe link not do?",
      p: ["A YouTube subscribe link only puts the confirmation in front of the viewer. It does not:"],
      list: [
        "<b>Subscribe anyone automatically.</b> The viewer still has to confirm.",
        "<b>Work from a video link.</b> The ending has to go on a channel address.",
        "<b>Show the prompt in every app.</b> The prompt is shown on the channel page in a browser. A link that opens in the YouTube mobile app may show the channel without the prompt, which is still one tap from Subscribe.",
        "<b>Count clicks.</b> The link is a plain YouTube address with no tracking. Subscribers you gain show in YouTube Studio analytics, not in this tool.",
      ],
    },
  ],
  faq: [
    ["Does the subscribe link subscribe people automatically?", "No. The YouTube subscribe link opens the subscribe confirmation; the viewer still has to confirm. Nothing subscribes anyone without their choice."],
    ["Does it work on phones?", "Yes in a mobile browser, where the channel opens with the prompt for a signed-in viewer. If the link opens in the YouTube app instead, the app may show the channel without the prompt, which is still one tap from subscribing. Test the link on your own phone."],
    ["Will the link break if I change my handle?", "Not straight away. YouTube holds your previous handle for 14 days after a change, and the old and new handle URLs both work during that time. After that, a link with the old @handle stops working for your channel. Use the /channel/UC... version if you want a link that lasts."],
    ["Is this link allowed by YouTube?", "Yes. A subscribe link is a normal channel link with a parameter YouTube itself reads. YouTube's fake engagement policy says \"You're allowed to encourage viewers to subscribe\". What the policy forbids is content that solely exists to incentivize engagement, and sub4sub: offering to subscribe to another channel only if it subscribes back. Do not offer prizes or rewards in exchange for subscribing."],
    ["Can I add ?sub_confirmation=1 to a video link?", "No. The subscribe confirmation is shown on a channel page, so the generator only accepts channel addresses and returns an error for a video or youtu.be link. To point viewers to a video and your channel, share both links."],
    ["Does the generator store my channel?", "No. The Passive Array subscribe link generator builds the link in your browser. Nothing is sent to a server or saved."],
  ],
};
