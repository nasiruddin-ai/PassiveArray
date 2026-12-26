// Long-form guide for /creator-tools/youtube-milestone-calculator/. Matches COMPUTE["youtube-milestone-calculator"]
// and SUB_MILESTONES in public/shared.js: the next 5 milestones above the current (rounded) count;
// days = ceil(still needed / subscribers per day); pace = typed figure, or (latest - first recorded count) / days
// between them when the record spans 3+ days ("history" action); over 36,500 days shows "More than 100 years".
// Partner Program and Creator Award facts match blog/posts/youtube-monetization-requirements.md and youtube-play-button-levels.md.
module.exports = {
  seoTitle: "YouTube Milestone Calculator: When Will a Channel Hit 1K, 100K, 1M? | Passive Array",
  seoDescription: "Free YouTube milestone calculator. See any channel's next subscriber milestones, how many subscribers away each is, and an estimated date at its measured pace.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube milestone calculator show?",
      p: ["The Passive Array YouTube milestone calculator is a free tool that reads any public YouTube channel's subscriber count and shows the channel's next five subscriber milestones, with four figures for each:"],
      table: {
        head: ["Column", "What it means"],
        rows: [
          ["Milestone", "The next subscriber milestone on the list, such as 1,000, 100,000 or 1,000,000"],
          ["Still needed", "Milestone minus the channel's current public subscriber count"],
          ["Days", "Still needed divided by subscribers gained per day, rounded up"],
          ["Estimated date", "Today plus that number of days"],
        ],
      },
      after: ["The calculator works on any channel, yours or someone else's, because it uses only the public subscriber count. A channel that hides its subscriber count gets no milestones, since there is no number to count from."],
    },
    {
      h: "How do you use the YouTube milestone calculator?",
      ordered: true,
      list: [
        "Paste the channel's link or @handle. A plain channel name has to be searched for and may pick the wrong channel.",
        "Leave the daily figure empty to use the channel's recorded growth, or type your own subscribers-per-day figure from YouTube Studio.",
        "Read the next five milestones, the subscribers still needed and the estimated date for each.",
      ],
    },
    {
      h: "How does the calculator estimate when a channel reaches a milestone?",
      p: [
        "The YouTube milestone calculator divides the subscribers a channel still needs by the subscribers it gains per day, and rounds up to whole days:",
        "<b>Days to go = subscribers still needed / subscribers gained per day</b>",
        "The subscribers-per-day figure comes from one of two places. If you type a figure, the calculator uses yours. If you leave it empty, it uses Passive Array's own daily record of the channel's public subscriber count: the change between the first and the latest recorded day, divided by the days between them. The calculator needs at least three days of record before it measures a pace. The first lookup puts a channel on the daily tracking list, and nothing before that day is backfilled or guessed.",
        "A milestone more than 36,500 days away shows as \"More than 100 years\". A channel that is flat or losing subscribers gets no date.",
      ],
    },
    {
      h: "Worked example: 8,200 subscribers gaining 30 a day",
      p: ["A channel with 8,200 subscribers that gains 30 subscribers a day needs 1,800 more for 10,000, which is 60 days. The calculator shows these next five milestones:"],
      table: {
        head: ["Milestone", "Still needed", "Days at 30 a day", "Roughly"],
        rows: [
          ["10,000", "1,800", "60", "2 months"],
          ["25,000", "16,800", "560", "1.5 years"],
          ["50,000", "41,800", "1,394", "3.8 years"],
          ["100,000", "91,800", "3,060", "8.4 years"],
          ["250,000", "241,800", "8,060", "22 years"],
        ],
      },
      after: ["The far milestones show why a steady pace is only a starting point: no channel gains exactly 30 subscribers a day for 22 years. The near milestone is the useful one."],
    },
    {
      h: "Which subscriber milestones does the calculator track?",
      p: ["The YouTube milestone calculator tracks 20 subscriber milestones and shows the next five above the channel's current count: 100, 500, 1,000, 5,000, 10,000, 25,000, 50,000, 100,000, 250,000, 500,000, 1 million, 2 million, 5 million, 10 million, 25 million, 50 million, 100 million, 200 million, 500 million and 1 billion."],
    },
    {
      h: "Which YouTube subscriber milestones unlock something?",
      p: ["Five YouTube subscriber milestones are tied to a YouTube program as of December 2026, according to YouTube Help: two Partner Program thresholds and the Creator Award levels."],
      table: {
        head: ["Subscribers", "What it is tied to"],
        rows: [
          ["500", "Subscriber threshold for the lower Partner Program level (fan funding and Shopping), with 3 public uploads in 90 days and 3,000 watch hours in 12 months or 3 million Shorts views in 90 days"],
          ["1,000", "Subscriber threshold for ads and revenue sharing, with 4,000 watch hours in 12 months or 10 million Shorts views in 90 days"],
          ["100,000", "Silver Creator Award level"],
          ["1,000,000", "Gold Creator Award level"],
          ["10,000,000", "Diamond Creator Award level"],
          ["100,000,000", "Red Diamond Creator Award level"],
        ],
      },
      after: [
        "Subscribers alone do not qualify a channel for the Partner Program or a Creator Award. From 1 February 2027, new Partner Program applicants still need 1,000 subscribers but 8,000 watch hours in 365 days or 20 million Shorts views in 90 days. The <a href=\"../../blog/youtube-monetization-requirements/\">monetization requirements guide</a> has every condition, and <a href=\"../../blog/youtube-play-button-levels/\">YouTube play button levels</a> covers the award review.",
      ],
    },
    {
      h: "How do you find a channel's daily subscriber growth?",
      list: [
        "<b>Any channel:</b> leave the daily figure empty. The calculator uses Passive Array's recorded growth once the channel has three days of record. The <a href=\"../youtube-channel-growth-tracker/\">growth tracker</a> shows the full recorded history.",
        "<b>Your own channel:</b> take the net subscriber change for the last 28 days (subscribers gained minus subscribers lost) and divide it by 28. YouTube Studio shows subscribers in Analytics, on the Audience tab. A channel with a net gain of 840 subscribers in 28 days gains 30 a day.",
        "<b>Testing a plan:</b> type the pace you are aiming for, such as 50 a day, to see how much sooner each milestone comes.",
      ],
    },
    {
      h: "Why will the estimated milestone date move?",
      p: ["The estimated date assumes today's pace continues unchanged, so it moves whenever the pace does:"],
      list: [
        "<b>Growth is not steady.</b> One video that takes off can bring a month of subscribers in a day, and a quiet month slows every date.",
        "<b>The recorded pace is an average of the whole record.</b> The calculator compares the first and latest recorded days, so a recent jump in growth is diluted on a channel with a long record. Type the recent daily figure if you know it.",
        "<b>A short record is noisy.</b> A pace measured over three days says less than one measured over thirty.",
        "<b>YouTube shortens public subscriber counts.</b> YouTube Help says the public count moves in steps: by 10 between 1,000 and 9,999, by 100 between 10,000 and 99,999, by 1,000 between 100,000 and 999,999, and by 10,000 between 1 million and 9,999,999. The calculator counts from that shortened number, so a channel can pass a milestone slightly before the public count shows it.",
      ],
    },
  ],
  faq: [
    ["How long does it take to get 1,000 subscribers on YouTube?", "It depends entirely on the channel's pace: divide the subscribers still needed by the subscribers gained per day. A channel with 400 subscribers gaining 5 a day needs 600 more, which is 120 days. The calculator does this with the channel's recorded growth or a figure you enter."],
    ["Where does the daily growth figure come from?", "From Passive Array's own daily record of the channel's public subscriber count, starting the day the channel was first looked up: the change between the first and latest recorded day, divided by the days between them. You can also type the figure from your YouTube Studio."],
    ["Why does it say there is not enough history?", "The channel has been on Passive Array's tracking list for under three days. It is tracked from now on, so the pace appears after a few days. Until then, enter a daily figure yourself."],
    ["Is the estimated date accurate?", "No. The estimated date is arithmetic, not a forecast. It assumes the current pace continues, which it rarely does for long, so treat it as a rough marker, most useful for the next milestone."],
    ["Can I check a channel I do not own?", "Yes. The calculator reads the public subscriber count, so it works on any channel that shows its subscriber count. A channel that hides its count gets no milestones."],
    ["Does reaching 1,000 subscribers mean a channel can be monetized?", "No. 1,000 subscribers is only one condition for ads and revenue sharing. A channel also needs 4,000 public watch hours in 12 months or 10 million public Shorts views in 90 days, and YouTube reviews every application. The <a href=\"../youtube-monetization-checker/\">monetization checker</a> estimates where a channel stands."],
  ],
};
