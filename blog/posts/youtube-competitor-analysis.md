---
title: YouTube competitor analysis: a 7-step method with free data
description: Analyze YouTube competitors with public numbers and your own YouTube Studio: who your viewers also watch, their outlier videos, packaging, comments and gaps.
date: 2026-11-19
updated: 2026-12-22
keyword: youtube competitor analysis
category: Growth
tools: youtube-channel-comparison, youtube-channel-keywords-finder, youtube-comment-analyzer
related: how-to-audit-a-youtube-channel, how-to-check-any-youtube-channel-stats, youtube-algorithm-explained
image: YouTube competitor analysis in seven steps, from finding the channels your viewers also watch to turning their outlier videos and comments into a content plan
---

A YouTube competitor analysis is a structured look at the channels competing for **your** viewers, to find out what they make, which of their videos work and which viewer questions they leave unanswered. As of December 2026 you can do it for free with two sources: **public data** that anyone can read for any channel through the YouTube Data API (rounded subscribers, views, uploads, titles, tags, comments) and **your own YouTube Studio**, which shows the **channels and videos your audience watches** outside your channel and, in the Research tab, videos with a high **Outlier Score**. No outside tool can see a competitor's watch time, click-through rate or revenue. Those numbers stay in the channel owner's YouTube Studio, and any site showing them is estimating.

This guide walks through a seven-step method: define your competitors, ask YouTube Studio who your viewers also watch, collect the public numbers, find outlier videos, read their packaging, read their comments, and turn the findings into a content plan. It ends with a template table you can copy. To put two or three channels side by side straight away, the Passive Array tool to [compare YouTube channels](../../creator-tools/youtube-channel-comparison/) shows subscribers, views, average views, engagement and uploads per month in one table.

![Seven steps of a YouTube competitor analysis, from defining competitors to a content plan](youtube-competitor-analysis-steps.webp "The method in this guide, using public data and your own YouTube Studio.")

## What YouTube competitor data is public?

A competitor's rounded subscriber count, total views, video count, per-video views, likes and comments, video tags and channel keywords are public. Watch time, click-through rate, traffic sources, audience demographics and revenue are not: they appear only in the channel owner's YouTube Studio. The public numbers come from the official YouTube Data API, which is what the Passive Array tools read.

| Data | Public? | Notes from YouTube's documentation |
|---|---|---|
| Subscribers | Rounded | "This value is rounded down to three significant figures" |
| Total channel views | Yes | Counts views "the moment a video begins to play" |
| Video count | Yes | "The number of public videos uploaded to the channel" |
| Per-video views, likes, comments | Yes | Dislikes were "made private as of December 13, 2021" |
| Video tags | Yes | Listed for each video in the API |
| Channel keywords | Yes | Set by the owner; up to 500 characters in total |
| Watch time, CTR, traffic sources, demographics, revenue | No | Only in the channel owner's YouTube Studio |

So spying on YouTube competitors really means reading public data well. [How to check any YouTube channel's stats](../how-to-check-any-youtube-channel-stats/) explains each public number in detail, and [is Social Blade accurate](../is-social-blade-accurate/) explains why outside earnings figures are estimates built from view counts.

## Step 1: Who counts as a YouTube competitor?

A YouTube competitor is a channel that serves the same viewer with the same kind of video, not every channel on the same topic. These four rules are Passive Array's suggestions, not YouTube's:

- **Same audience.** Cooking for students and cooking for chefs share a topic, not viewers.
- **Similar size, plus one or two channels above you.** Peers show what works at your stage; larger channels show where the niche can go.
- **Same format.** Compare long-form with long-form and Shorts with Shorts.
- **Still active.** A channel that stopped uploading a year ago tells you about the past.

Aim for three to five direct competitors. To find more, the [lookalike channel finder](../../creator-tools/youtube-lookalike-finder/) reads one channel's topic categories and channel keywords from the YouTube API, searches for channels matching those terms and sorts them by how close their subscriber count is to the first channel. The lookalike finder runs on YouTube search, so at busy times it can hit the free daily YouTube API quota, which resets at midnight Pacific time.

## Step 2: Which channels do your viewers also watch, according to YouTube Studio?

The **Channels that your audience watches** report in the YouTube Studio Audience tab lists the other channels your viewers consistently watched in the past 28 days. YouTube Studio holds the best competitor data you will find, because it describes your actual viewers. On desktop, the analytics area is now called **Insights** ("We've updated the "Analytics" page to the "Insights" page on desktop"), and some YouTube Help pages still say Analytics.

![Four places in YouTube Studio that show what your audience watches elsewhere](studio-competitor-reports.webp "Where YouTube Studio shows your audience's viewing on other channels, from YouTube Help.")

**In the Audience tab**, YouTube Help describes three reports:

- **Channels that your audience watches**: "what other channels your viewers consistently watched outside your channel over the past 28 days." YouTube suggests using it to find "what channels your viewers are interested in and for collaboration opportunities."
- **What your audience watches**: "what other videos, Shorts, live streams, and podcasts your viewers watched outside your channel over the past seven days." YouTube suggests it for "topics for new videos and titles" and "thumbnail ideas".
- **Formats your viewers watch on YouTube**: "what other types of formats people are watching in the last 28 days", which YouTube suggests using "to adapt your content to that format."

The Channels that your audience watches report is a competitor list chosen by your viewers. Add any channel on it that your Step 1 list missed.

**In the Trends tab**, the **Breakout videos** card "highlights well-performing content from other creators who are similar to your channel." YouTube notes that "some of the insights are limited to certain countries, languages, and devices."

**In the Research tab**, YouTube Help says Research "shows high-performing videos to help you explore content ideas, titles, and thumbnails". To open it, sign in to YouTube Studio on a computer, select **Insights** in the left menu, select **Research** in the top menu and enter a topic. The Trends Help page says that starting July 2026 YouTube is "gradually rolling out an updated YouTube Studio experience", so your menus may not match these steps yet. Two Research filters matter most for competitor analysis:

- **Watched by my viewers**: "Filter for what your audience watched on other channels in the last month."
- **Outlier Score**: "Find videos that get significantly higher traffic than the channel's average from previous videos." YouTube's example: "A 5x score on a long-form video means it got five times more views than previously uploaded long form videos."

The other Research filters are type (videos or Shorts), views, upload date, subscribers, duration and channel age; the subscribers filter lets you study channels your size. YouTube Help also says Ask Studio "has access to the same YouTube-wide search capabilities that power Research."

## Step 3: Which public numbers should you record for each competitor?

Record each competitor's subscribers, total views, average views on recent uploads, views per subscriber, engagement and upload frequency on the same day, so the numbers are comparable. The Passive Array channel comparison tool reads these from the YouTube Data API for two or three channels at once:

- **Subscribers** (rounded by YouTube) and **total views**.
- **Average views** over the channel's last 10 uploads, and **views per subscriber** (average views divided by subscribers).
- **Engagement by views**: average likes plus comments on those 10 uploads, divided by their average views.
- **Uploads per month**, measured from the dates of those 10 uploads.
- **Share of Shorts** in recent uploads. Count this yourself from the channel's Videos and Shorts tabs.

One day's numbers show size, not direction. Add each competitor to the [growth tracker](../../creator-tools/youtube-channel-growth-tracker/), which reads public subscribers, total views and video count once a day (around 05:45 UTC) and charts 7 and 30-day change. Comparing a channel in the comparison tool also starts tracking it, and its 30-day growth rows fill in once a month of daily points exists. History starts the day a channel is first tracked and is never backfilled, so start tracking early.

The YouTube Data API documentation says channel views count "the moment a video begins to play", so a jump in a competitor's total views around that change in counting is not necessarily growth. [How to audit a YouTube channel](../how-to-audit-a-youtube-channel/) covers when the change happened and the full outside audit.

## Step 4: How do you find a competitor's outlier videos?

An outlier video is a video that got far more views than its channel usually does. An outlier shows a topic or format that the channel's own audience responded to above its normal level, which makes it the most useful single signal in a competitor analysis.

Three ways to find outlier videos:

1. **The YouTube Studio Research tab's Outlier Score**, if you have it, which measures a video against the channel's previous videos.
2. **By hand.** Sort a competitor's videos by popular, then compare each one with the channel's typical recent views. Passive Array's rule of thumb, not YouTube's: anything at three or more times the typical number is worth a closer look. Compare videos of similar age, because older videos have had longer to collect views.
3. **The Passive Array outlier feed.** The [outliers page](../../research/outliers/) lists videos from the last 90 days with at least 3 times the median views of the channel's other recent uploads (measured on each channel's last 10 uploads, with a minimum of 1,000 views), refreshed daily. The outliers page shows long-form videos by default, has a Shorts view, and covers the channels in Passive Array's research index rather than all of YouTube.

For each outlier, write down the topic, the title, the thumbnail idea, the length and the upload date. Then ask why the video beat the channel's average. Our suggestion: look at the topic and the promise in the title before the editing.

## Step 5: What can a competitor's titles, thumbnails, tags and descriptions tell you?

A competitor's titles and thumbnails tell you the most, because YouTube Help says "Your video's title, thumbnail, and description are more important pieces of metadata for your video's discovery," and that tags "play a minimal role" unless your topic is "commonly misspelled." So spend most of your time on titles and thumbnails.

- **Titles.** List the titles of each competitor's last 20 uploads and their outliers. Look for the promise each title makes: a result, a mistake to avoid, a comparison, a number.
- **Thumbnails.** Put the outlier thumbnails next to each other. Note what is readable at a small size and what is repeated across the niche, since a thumbnail that looks like everyone else's is easy to skip.
- **Descriptions.** Check the first lines, chapters and links. The [video SEO checker](../../creator-tools/youtube-video-seo-checker/) reads any video's public title, description, tags, hashtags, chapters and captions and scores them against what YouTube documents.
- **Tags.** The [tag extractor](../../creator-tools/youtube-tag-extractor/) shows any public video's tags. Treat tags as a hint about the phrases a creator was targeting, not a ranking secret. [Do YouTube tags still matter](../do-youtube-tags-still-matter/) explains why.
- **Channel keywords.** The [channel keywords finder](../../creator-tools/youtube-channel-keywords-finder/) shows the keywords a competitor typed into its channel settings, plus the topics YouTube assigned. Many channels leave their channel keywords empty.

Read, do not copy: a copied title and thumbnail gives viewers no reason to pick your video over the original. [The YouTube algorithm explained](../youtube-algorithm-explained/) covers how recommendations work.

## Step 6: How do comments reveal what competitors miss?

Comments under competitor videos are where viewers say what a video did not give them, so an unanswered question there is a ready-made video idea. On each competitor's outliers and recent uploads, look for:

- Questions the creator did not answer, and requests for a video on something.
- Confusion about a step, a sign that a clearer video could win.
- Complaints about length, pace or missing detail.

The [YouTube comment analyzer](../../creator-tools/youtube-comment-analyzer/) does the reading at scale on any public video. It reads up to 2,000 comments per run from the YouTube Data API, with up to 5 replies each, and lists the questions nobody answered, the creator's reply rate, buying and collab comments, top words and a heat map of when viewers comment. A question counts as answered only when the channel itself replied in the replies the analyzer can read. Its question and buying matches are simple word rules, not AI, so read the comments themselves before acting on them.

In our view, a question that appears under several competitors' videos and has no good answer anywhere is the strongest idea a YouTube competitor analysis can give you.

## Step 7: How do you turn a competitor analysis into a content plan?

Sort every finding into one of four kinds of gap, then make the video each gap calls for. These labels are Passive Array's, not YouTube's.

| Gap | What it looks like | What to make |
|---|---|---|
| Proven topic | An outlier on a competitor's channel, a topic you have not covered | Your own take, with a stronger angle or more depth |
| Unanswered question | The same question in comments across channels | A video that answers it directly in the title |
| Format gap | Competitors only make long videos, or only Shorts, on a topic | The format they are missing |
| Search gap | A content gap in the Trends tab | The video searchers cannot find |

On the search gap row, YouTube Help says "A content gap happens when viewers can't find enough quality search results on YouTube for a specific search." A content gap can happen when viewers find no results, no exact match, or only content that is "old or low quality."

Pick three to five ideas, write a title for each, and check that each title answers a viewer need rather than echoing a competitor. Then make the videos and compare their results with your own channel's usual numbers, not with the competitor's.

## What goes in a YouTube competitor analysis template?

A YouTube competitor analysis template has one row per channel and one column for each number or finding from the seven steps. Copy this into a spreadsheet. Every column is something you can read from public data or your own YouTube Studio; there are no benchmarks to fill in.

| Column | Where it comes from |
|---|---|
| Channel and link | Step 1 or "Channels that your audience watches" |
| Subscribers (rounded) | Public channel page or the comparison tool |
| Average views, last 10 uploads | Comparison tool |
| Views per subscriber | Average views ÷ subscribers |
| Engagement by views | Comparison tool |
| Uploads per month | Comparison tool |
| Share of Shorts in recent uploads | Count from the Shorts and Videos tabs |
| Top 3 outliers (title, views, date) | Research tab, by hand or the outliers page |
| Recurring title pattern | Step 5 |
| Channel keywords | Channel keywords finder |
| Unanswered questions | Step 6 |
| Gap for you | Step 7 |
| Date checked | The day you collected the numbers |

Our suggestion is to repeat the analysis every few months, because channels change direction and so does your own audience.

## What can't a YouTube competitor analysis tell you?

A YouTube competitor analysis cannot tell you why a video worked inside YouTube, what a channel earns or whether its views were paid, because the data that would answer those questions sits only in the owner's YouTube Studio.

- **Why a video worked inside YouTube.** You can see an outlier's views, but not its click-through rate, retention or traffic sources.
- **What a channel earns.** Any earnings figure for another channel is an estimate from views and an assumed rate.
- **Whether views were paid.** YouTube Help says "If your video is used as an ad on YouTube, you'll see "YouTube advertising" as a traffic source", and traffic sources are only in the owner's Studio. From outside, promoted views look like any others.

So use competitors for ideas, and judge your own results with your own YouTube Studio data.

## Sources

- YouTube Help: [Understand your YouTube audience](https://support.google.com/youtube/answer/9314416) (Channels that your audience watches, What your audience watches, Formats your viewers watch)
- YouTube Help: [Research content & find trends](https://support.google.com/youtube/answer/17232321) (Research tab, Watched by my viewers, Outlier Score, other filters, Ask Studio)
- YouTube Help: [Explore trends on YouTube](https://support.google.com/youtube/answer/11962757) (Breakout videos, content gaps, July 2026 rollout)
- YouTube Help: [Get started with YouTube Insights](https://support.google.com/youtube/answer/9002587) (Analytics renamed Insights on desktop)
- YouTube Help: [Understand your YouTube video reach](https://support.google.com/youtube/answer/9314355) (YouTube advertising as a traffic source)
- YouTube Help: [Add tags to your YouTube videos](https://support.google.com/youtube/answer/146402) (title, thumbnail and description matter more than tags)
- YouTube Data API: [Channels](https://developers.google.com/youtube/v3/docs/channels) (subscriber rounding, view counting, video count, channel keywords)
- YouTube Data API: [Videos](https://developers.google.com/youtube/v3/docs/videos) (tags, likes, comments, private dislikes)

## Frequently asked questions

### How do I analyze YouTube competitors?

Analyze YouTube competitors in seven steps: pick three to five channels that serve the same viewers in the same format, check YouTube Studio for the channels your audience also watches, record their public numbers, find the videos that beat their usual views, study those titles and thumbnails, read the comments for unanswered questions, and turn the gaps into video ideas.

### Can I see my competitors' YouTube analytics?

No. Watch time, click-through rate, traffic sources, demographics and revenue are visible only to the channel owner in YouTube Studio. You can see public numbers such as rounded subscribers, views, uploads, likes, comments and tags. Any site showing another channel's watch time or earnings is estimating.

### What is the best free YouTube competitor analysis tool?

The best free YouTube competitor analysis tool is your own YouTube Studio: the Audience tab shows the channels and videos your viewers watch elsewhere, and the Research tab, where available, filters videos by Outlier Score. For public numbers, use tools that read the YouTube Data API, such as the Passive Array channel comparison, growth tracker and comment analyzer.

### How do I find my competitors on YouTube?

Open the Channels that your audience watches report in the YouTube Studio Audience tab. It lists the channels your viewers consistently watched in the past 28 days. Then add channels of similar size and format from YouTube search or a lookalike channel finder.

### How can I spy on YouTube competitors?

You can only read what is public about a YouTube competitor: subscribers, views, upload dates, titles, thumbnails, descriptions, tags, channel keywords and comments. That is enough to find their best videos and unanswered questions. Nothing legitimate shows a competitor's private analytics.

### What is an outlier video on YouTube?

An outlier video is a video that got far more views than its channel usually does. The YouTube Studio Research tab measures it as an Outlier Score against the channel's previous videos, where a 5x score on a long-form video means five times the views of its earlier long-form uploads.

### How often should you do a YouTube competitor analysis?

Passive Array suggests repeating a YouTube competitor analysis every few months, with the growth tracker running in between, because competitor channels change direction and the channels your own audience watches change too. The Channels that your audience watches report covers only the past 28 days, so check it each time.
