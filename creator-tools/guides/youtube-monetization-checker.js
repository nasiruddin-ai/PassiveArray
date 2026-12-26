// Long-form guide for /creator-tools/youtube-monetization-checker/. Merged into tools.js by build-tools.js
// (this file replaces the guide that used to sit inline in the tools.js entry).
// Matches COMPUTE["youtube-monetization-checker"] in public/shared.js and monetizationCheck() / watchEstimate() /
// probeAds() in lib/youtube.js: the last 10 uploads are read; "eligible" = 1,000+ visible subscribers AND 3+ of those
// uploads in the last 90 days; up to 5 recent uploads longer than 60 s are probed for "adPlacements" (any 5 recent
// uploads if fewer than 3 are longer than 60 s), after a canary video (9bZkp7q19f0) proves ads are visible from the
// server; verdict labels and confidence values below are copied from the code; the earnings estimate appears only for
// "Likely monetized" and uses $0.50 to $4 per 1,000 views. Thresholds in the code are the pre-February-2027 ones.
module.exports = {
  seoTitle: "YouTube Monetization Checker: Is It Monetized? | Passive Array",
  seoDescription: "Check if any YouTube channel is monetized. Free, no sign-up: paste a link or @handle for a verdict with a confidence score and every public signal behind it.",
  guideUpdated: "December 2026",
  guideSources: [
    { name: "YouTube Help: YouTube Partner Program overview and eligibility", url: "https://support.google.com/youtube/answer/72851" },
  ],
  guide: [
    {
      h: "What does the YouTube monetization checker show?",
      p: ["The Passive Array YouTube monetization checker is a free tool, with no sign-up, that estimates whether a YouTube channel is in the YouTube Partner Program (YPP) from public data. Paste a channel and you get a verdict such as <b>Likely monetized</b> or <b>Not eligible yet</b>, a confidence score, and every signal behind it:"],
      list: [
        "<b>1,000 subscribers</b>, the threshold for ads and revenue sharing, and <b>500 subscribers</b>, the threshold for fan funding such as channel memberships.",
        "<b>3 public uploads in the last 90 days</b>, counted among the channel's 10 most recent uploads.",
        "<b>Watch hours or Shorts views</b>: an estimate of yearly public watch hours, because the real figure is private.",
        "<b>Ad placements on recent videos</b>: whether the public watch page of each sampled upload carries an ad block.",
        "<b>Made for kids</b> flags on recent uploads, which limit the ads a video can carry.",
        "<b>The sampled uploads</b>, with their publish date, length and whether ads were found, plus the channel's Shorts share, uploads per month and creation date.",
      ],
      after: ["When the verdict is Likely monetized, the checker also estimates the channel's monthly ad earnings at $0.50 to $4 per 1,000 views. The <a href=\"../youtube-money-calculator/\">YouTube money calculator</a> lets you change that range."],
    },
    {
      h: "How does the YouTube monetization checker work?",
      p: [
        "YouTube does not publish whether a channel is in the Partner Program, so the YouTube monetization checker combines the public signals that point to it. It reads the channel and its 10 most recent uploads from the official YouTube Data API v3, then does three things:",
      ],
      ordered: true,
      list: [
        "<b>Checks the public thresholds.</b> The checker counts the channel as eligible when it shows at least 1,000 subscribers and at least 3 of its recent uploads are from the last 90 days.",
        "<b>Looks for ads.</b> The checker opens the public watch pages of up to 5 recent uploads longer than 60 seconds and looks for the ad placement block that monetized videos carry. It first opens a video known to carry ads. If YouTube serves the checker's server an ad-free page for that video, the ad signal is reported as unavailable, not as a no.",
        "<b>Estimates watch hours.</b> The checker multiplies the channel's yearly long-form views by 30% to 50% of its typical video length. Yearly views come from Passive Array's daily records of the channel's total views when there are 14 days or more of them, and otherwise from views on recent uploads plus an allowance for older videos.",
      ],
      after: ["The verdict weighs the signals together. Ads on most sampled uploads plus the thresholds met give the highest confidence, 86% to 95%. Ads alone never prove membership, as the next sections explain."],
    },
    {
      h: "How do you check if a YouTube channel is monetized?",
      ordered: true,
      list: [
        "Copy the channel link or its @handle. A channel name works too, but it is matched by YouTube search, so the @handle is more reliable.",
        "Paste it into the box above and press <b>Check</b>. No login and no access to the channel are needed.",
        "Read the verdict, then the signal list: <b>Yes</b> means a requirement is met, <b>Partly</b> means it is unclear, <b>No</b> means it is missing and <b>Unknown</b> means it cannot be read from public data.",
      ],
      after: ["Checking by hand gives a rougher answer. A <b>Join</b> button for channel memberships, <b>Super Thanks</b> on videos and a merch shelf are features of the Partner Program, so each one shows the channel is in it at some level. Ads before a video prove nothing on their own. The <a href=\"../../blog/how-to-tell-if-a-youtube-channel-is-monetized/\">guide to telling if a YouTube channel is monetized</a> covers every manual sign."],
    },
    {
      h: "What does each verdict from the monetization checker mean?",
      p: ["The YouTube monetization checker gives one of nine verdicts. The confidence shows how strongly the signals agree:"],
      table: {
        head: ["Verdict", "When it appears", "Confidence"],
        rows: [
          ["<b>Likely monetized</b>", "Ads on at least 60% of 2 or more sampled uploads, and the channel is eligible", "86% to 95%"],
          ["<b>Partly monetized or changing</b>", "Ads on some sampled uploads but fewer than 60%", "50%"],
          ["<b>Likely not monetized</b>", "No ads on any of 2 or more sampled uploads", "75% to 90%"],
          ["<b>Ads shown, partner status unclear</b>", "Ads on most sampled uploads, but the subscriber count is hidden", "55%"],
          ["<b>Ads detected on a small sample</b> or <b>No ads on a small sample</b>", "Only 1 video could be checked", "45%"],
          ["<b>Meets every threshold, likely monetized</b>", "Ad check unavailable; subscribers and uploads pass, and even the low watch-hour estimate reaches 4,000 hours", "55% or 65%"],
          ["<b>Probably not monetized</b>", "Ad check unavailable; subscribers and uploads pass, but even the high watch-hour estimate is below 4,000 hours", "60% or 70%"],
          ["<b>Eligible, ads unconfirmed</b>", "Ad check unavailable; subscribers and uploads pass, and the watch-hour estimate is unclear or missing", "40%"],
          ["<b>Not eligible yet</b>", "Under 1,000 subscribers or fewer than 3 uploads in the last 90 days", "60% to 85%"],
        ],
      },
      after: ["The highest confidence the checker ever gives is 95%. Only the channel owner can see the real status, in YouTube Studio."],
    },
    {
      h: "What are the YouTube monetization requirements, and what changes in February 2027?",
      p: ["The YouTube Partner Program has two levels. The lower level unlocks fan funding; the higher level adds ad revenue. From 1 February 2027, new applicants for the higher level need twice the watch hours or Shorts views, according to <a href=\"https://blog.youtube/news-and-events/youtube-partner-program-updates-2027-new-opportunities-earn/\" target=\"_blank\" rel=\"noopener\">YouTube's announcement of 10 August 2026</a>:"],
      table: {
        head: ["Requirement", "Fan funding level", "Ad revenue level, until 31 January 2027", "Ad revenue level, new applicants from 1 February 2027"],
        rows: [
          ["Subscribers", "500", "1,000", "1,000"],
          ["Public uploads", "3 in the last 90 days", "No minimum", "No minimum"],
          ["Long-form route", "3,000 watch hours in 12 months", "4,000 watch hours in 12 months", "8,000 watch hours in 365 days"],
          ["Or Shorts route", "3 million Shorts views in 90 days", "10 million Shorts views in 90 days", "20 million Shorts views in 90 days"],
          ["What it unlocks", "Memberships, Super Chat, Super Thanks, Super Stickers, Shopping", "All of those plus ad revenue and YouTube Premium revenue", "The same"],
        ],
      },
      after: [
        "YouTube Help calls these \"qualified\" watch hours and Shorts views: watch time on public long-form videos, and views of public Shorts. Watch time in the Shorts feed does not count toward watch hours. Channels already in the Partner Program keep their status, but from 1 February 2027 a channel earns from Shorts only in periods when it has 10 million qualified Shorts views over the last 90 days. The <a href=\"https://support.google.com/youtube/answer/72851\" target=\"_blank\" rel=\"noopener\">YPP eligibility page</a> also asks existing members to accept the updated terms in YouTube Studio by 31 January 2027.",
        "As of December 2026, the checker tests the thresholds that apply until 31 January 2027: 1,000 subscribers, 4,000 watch hours or 10 million Shorts views. Every channel also has to follow YouTube's monetization policies, live in a country where the program is available, have no active Community Guidelines strikes, turn on 2-Step Verification and link an AdSense account. <a href=\"../../blog/youtube-monetization-requirements/\">YouTube monetization requirements</a> covers each rule.",
      ],
    },
    {
      h: "Why do ads on a video not prove a channel is monetized?",
      p: [
        "Ads on a YouTube video do not prove the channel is monetized, because YouTube can show ads on videos from channels outside the Partner Program and keep the money. The <a href=\"https://www.youtube.com/t/terms\" target=\"_blank\" rel=\"noopener\">YouTube Terms of Service</a> (effective 5 January 2022) say: \"You grant to YouTube the right to monetize your Content on the Service\", and that this \"may include displaying ads on or within Content\". An ad tells you YouTube is earning from the video, not that the creator is paid.",
        "That is why the checker never reads ads alone. Ads on most recent uploads plus the public thresholds met give a high confidence. Ads on a channel with 200 subscribers give the verdict Not eligible yet, with a note that the ads are YouTube's own.",
      ],
    },
    {
      h: "How do you check your own channel's monetization status?",
      p: [
        "Your own channel's monetization status is in YouTube Studio, under <b>Earn</b> in the left menu. It shows whether the channel is in the Partner Program, and before you join, your progress toward the subscriber, watch-hour and Shorts-view thresholds. No outside tool sees those private figures. The <a href=\"../youtube-watch-hours-calculator/\">watch hours calculator</a> estimates them for any channel from public views.",
        "For a single video, YouTube Studio shows a monetization icon in the <b>Monetization</b> column of the <b>Content</b> page. The <a href=\"https://support.google.com/youtube/answer/9208564\" target=\"_blank\" rel=\"noopener\">monetization icon guide</a> (checked December 2026) lists the main ones:",
      ],
      table: {
        head: ["Icon", "What it means"],
        rows: [
          ["On (green)", "The video meets the advertiser-friendly content guidelines and can run most ads"],
          ["Limited (yellow)", "The video does not meet all the guidelines, so some advertisers opt out and it may earn less"],
          ["Ineligible (red)", "A copyright claim means the video cannot be monetized"],
          ["Off (gray)", "You chose not to turn on monetization for the video"],
          ["Exceptions", "The audience is set to made for kids, so only non-personalised ads can run"],
        ],
      },
      after: ["To check a video's title, description and tags for words that can lead to limited ads, use the <a href=\"../youtube-demonetization-checker/\">YouTube demonetization checker</a>."],
    },
    {
      h: "Can the checker tell if a Shorts channel is monetized?",
      p: [
        "The YouTube monetization checker gives a weaker reading for Shorts channels. The ad check prefers uploads longer than 60 seconds and samples Shorts only when fewer than 3 of the last 10 uploads are longer. The watch-hour estimate needs long-form videos, so for a Shorts-only channel that signal shows Unknown. When three times the views on Shorts from the last 90 days would reach 10 million, the checker notes that the Shorts route may apply.",
        "The checker treats any video of 60 seconds or less as a Short. YouTube has classed square and vertical videos up to 3 minutes long as Shorts since 15 October 2024, so a Short of 61 seconds to 3 minutes is counted as a long-form upload here. The checker also cannot see whether a member channel reaches the 10 million qualified Shorts views every 90 days that Shorts earnings need from 1 February 2027. <a href=\"../../blog/can-youtube-shorts-be-monetized/\">Can YouTube Shorts be monetized?</a> explains the Shorts rules.",
      ],
    },
    {
      h: "What are the limits of the YouTube monetization checker?",
      p: ["The YouTube monetization checker reads public data, so its verdict is a confidence, never a certainty:"],
      list: [
        "<b>Watch hours and Shorts views over 90 days are private.</b> The watch-hour figure is an estimate, labelled as one.",
        "<b>The 3-upload rule is applied to every channel.</b> YouTube asks for 3 uploads in 90 days only at the fan funding level, but the checker requires them before it calls a channel eligible. A monetized channel that uploaded fewer than 3 videos in the last 90 days can show Not eligible yet.",
        "<b>The ad check can be unavailable.</b> YouTube sometimes serves ad-free pages to data-centre servers. The verdict then rests on the thresholds and the watch-hour estimate, at a lower confidence.",
        "<b>A creator can turn off ads on single videos</b>, and made-for-kids videos carry fewer ads, so a monetized channel can show few ads in a small sample.",
        "<b>Hidden subscriber counts</b> leave eligibility unknown. If the ad check is also unavailable, the verdict reads Not eligible yet at 60%, which here means eligibility could not be confirmed.",
        "<b>Results are cached for up to 6 hours</b>, so a channel that was approved today may still show its old state.",
      ],
    },
    {
      h: "How do you get a YouTube channel monetized faster?",
      ordered: true,
      list: [
        "<b>Check where you stand.</b> Run your own channel above, then look in YouTube Studio under <b>Earn</b> for the private watch hour and Shorts view counts.",
        "<b>Apply before 1 February 2027 if you are close.</b> New applicants from that date need 8,000 watch hours or 20 million Shorts views instead of 4,000 hours or 10 million views.",
        "<b>Publish on a steady schedule.</b> Three uploads in 90 days is the minimum for the fan funding level, and a weekly rhythm builds the watch time the ad revenue level needs.",
        "<b>Make original content.</b> Reused clips, compilations with nothing added and mass-produced videos are the usual reasons applications are turned down.",
        "<b>Find topics that already work.</b> Use the <a href=\"../../research/outliers/\">outlier feed</a> to see which videos in your niche beat their channel's usual views, and the <a href=\"../youtube-keyword-generator/\">keyword generator</a> to find searches you can rank for.",
        "<b>Wait for the review.</b> YouTube Help says a decision comes \"typically in about 1 month\". After a rejection you can appeal within 21 days or reapply after 30 days; after a second rejection the wait is 90 days.",
      ],
      after: ["Already monetized? Estimate what the channel earns with the <a href=\"../youtube-money-calculator/\">YouTube money calculator</a>."],
    },
  ],
  faq: [
    ["Can I check if a YouTube channel is monetized without logging in?", "Yes. The checker reads only public data, so it needs no login and no access to the channel. Paste a link or @handle and the result appears in a few seconds."],
    ["Is this YouTube monetization checker free?", "Yes, with no sign-up and no limit beyond a daily YouTube Data API quota shared by all visitors. If the quota runs out, it resets at midnight Pacific time."],
    ["How accurate is the YouTube monetization checker?", "The checker gives a confidence, not a certainty, and never more than 95%. YouTube does not publish a channel's Partner Program status. A high score means the channel meets the public thresholds and its recent videos carry ads; watch hours stay an estimate because only the owner can see them."],
    ["Does having ads on my videos mean I am monetized?", "No. YouTube's Terms of Service give YouTube the right to show ads on any content, including channels outside the Partner Program, and YouTube keeps that revenue. You are monetized only once YouTube approves your application and the Earn page in YouTube Studio shows it."],
    ["Does a Join button mean a channel is monetized?", "A Join button means the channel offers channel memberships, a Partner Program feature that opens at the fan funding level with 500 subscribers. So the channel is in the program, but the button alone does not show whether it earns ad revenue."],
    ["Why does the checker say Not eligible yet for a big channel?", "The checker requires 3 uploads in the last 90 days before it calls a channel eligible. YouTube sets that rule only for the fan funding level, so a large channel that uploads rarely can show Not eligible yet even if it is monetized. Check the uploads signal in the list."],
    ["Do Shorts count toward YouTube monetization?", "Yes. Instead of 4,000 watch hours, a channel can qualify for ad revenue with 1,000 subscribers and 10 million Shorts views in 90 days, or 3 million for the fan funding level. New applicants from 1 February 2027 need 20 million Shorts views for ad revenue."],
    ["How long does YouTube take to review a monetization application?", "YouTube Help says a decision comes typically in about 1 month, and warns that delays can happen. The status shows in YouTube Studio under Earn."],
    ["Can a monetized channel lose monetization?", "Yes. YouTube can remove it for breaking its monetization policies, such as reused content, and YouTube Help says it may turn off monetization on channels that have not uploaded a video or posted to the Posts tab for 6 months or more. From 1 February 2027, a member channel also stops earning from Shorts in any period below 10 million qualified Shorts views in 90 days."],
    ["Can I check a channel's monetization with the Chrome extension?", "Yes. The free <a href=\"../../youtube-extension/\">Passive Array extension</a> runs the same check on YouTube channel pages and reads ad placements from your own browser, which makes the ad signal more reliable."],
  ],
};
