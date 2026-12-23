---
title: How to find any YouTube video's tags (free, no extension required)
description: YouTube hides video tags, but they sit in the page source. Find any video's tags with Ctrl+U, a free tag extractor or a bookmarklet, and how to use them.
date: 2026-09-16
updated: 2026-12-22
keyword: how to find youtube tags on a video
category: YouTube SEO
tools: youtube-tag-generator, youtube-keyword-generator, youtube-title-analyzer
image: See any YouTube video's hidden tags with Ctrl+U and a search for keywords, in a tags field limited to 500 characters
---

To find a YouTube video's tags, open the video on a computer, press `Ctrl+U` to view the page source, and search for `keywords`: the tags appear as a comma-separated list. YouTube does not show tags on the watch page, but it still sends them to your browser. On December 22, 2026, the source of the first YouTube video, "Me at the zoo", listed its three tags: me at the zoo, jawed karim, first youtube video. Below are four free ways to read any video's tags, what they are worth, and a [YouTube tag generator](../../creator-tools/youtube-tag-generator/) for writing your own.

## How do you see the tags on a YouTube video?

You can see any public YouTube video's tags in four free ways, from the page source to a one-click bookmark:

| Method | Works on | Needs | Best for |
|---|---|---|---|
| Page source (`Ctrl+U`) | A desktop browser | Nothing | A quick check of one video |
| [YouTube Tag Extractor](../../creator-tools/youtube-tag-extractor/) | Any browser, including phones | The video link | Phones, and copying the list |
| [Passive Array extension](../../youtube-extension/) | Chrome on a computer | A one-time install | Checking tags on every video you watch |
| Bookmarklet | A desktop browser | One saved bookmark | One-click checks without an extension |

All four read the same public data, so they show the same tags. None of them needs a YouTube account.

## How do you find YouTube tags in the page source?

The page source of a YouTube watch page holds the video's tags in a meta tag named `keywords`. Viewing it works in any desktop browser, costs nothing and needs no software:

1. Open the video page in a desktop browser.
2. Press `Ctrl+U` on Windows, or `Cmd+Option+U` in Chrome on a Mac. The raw page opens in a new tab.
3. Press `Ctrl+F` (or `Cmd+F`) and search for `keywords`.
4. The tags appear as a comma-separated list inside `<meta name="keywords" content="...">`.

The same list appears a second time further down, in the page data, as `"keywords":["tag one","tag two"]`. Search for `"keywords":[` to jump to it. If that search finds nothing, the video has no tags set. That is common and, as covered below, not necessarily a mistake. A generic list such as "video, sharing, camera phone, video phone, free, upload" is YouTube's site-wide default, not the video's tags.

![Four steps to read YouTube tags from the page source: open the video, press Ctrl+U, search for keywords, then read the comma-separated list](find-tags-in-page-source.webp "Method 1, in four steps.")

## Can you find a YouTube video's tags on a phone?

You can find a YouTube video's tags on a phone with a tag extractor, because phone browsers do not offer a page-source view. Copy the video's link from the Share button, paste it into the free [YouTube Tag Extractor](../../creator-tools/youtube-tag-extractor/), and the tool lists every tag with its character count, plus the video's title, channel and stats. The Tag Extractor reads the tags from the official YouTube Data API, so it works for any public video or Short, and a copy button puts the whole list on your clipboard.

## How does the Passive Array extension show YouTube tags?

The free [Passive Array Chrome extension](../../youtube-extension/) shows a video's tags as clickable chips in the sidebar of every watch page, with the tag count and how many of YouTube's 500 characters the creator used. Click a tag to search YouTube for it, or copy the whole list with the "Copy all" button.

The extension reads the same page data as the page-source method, so it needs no API key and no account. The same panel shows the video's views per day and engagement, and checks on the title and description.

## How do you make a bookmarklet that shows YouTube tags?

A bookmarklet is a bookmark that runs a short script on the page you are viewing. To make one that shows YouTube tags, create a bookmark whose address is this line:

`javascript:(function(){var m=document.querySelector('meta[name=keywords]');alert(m?m.content:'This video has no tags.')})()`

Click it on any watch page and the tags appear in a dialog box. Two limits apply. Some browsers strip the `javascript:` prefix when you paste, so type those eleven characters by hand. YouTube also changes videos without reloading the page, so reload the watch page before you click the bookmark, to be sure the tags belong to the video on screen.

## How do you see the tags on your own YouTube video?

Your own video's tags are in YouTube Studio. YouTube Help gives the steps: sign in to YouTube Studio, select **Content** in the left menu, select the video, then click **Show more** to see and edit the tags. During an upload, the tags box sits under **More options** in the Details step.

## Do YouTube tags help a video rank?

YouTube tags play a minimal role in discovery, according to YouTube Help: "Your video's title, thumbnail, and description are more important pieces of metadata for your video's discovery." Tags help in one specific case: "Tags can be useful if the content of your video is commonly misspelled." YouTube Help also warns that "Adding excessive tags to your video description is against our policies on spam, deceptive practices, and scams."

Ranking is driven mostly by the title, the thumbnail, the description, what is said in the video, and how viewers behave after clicking. [Do YouTube tags still matter?](../do-youtube-tags-still-matter/) covers what tags do and do not do, and [YouTube hashtags vs tags](../youtube-hashtags-vs-tags/) explains the difference between the two.

## What should you do with a competitor's YouTube tags?

A competitor's YouTube tags are most useful as vocabulary, not as a list to copy. Their tags describe their video, and tags carry little ranking weight, so pasting the whole list into your own tags box does almost nothing.

What a competitor's tags show is the language of the audience. If several ranking videos on a topic use a phrase you had not thought of, that phrase is what viewers call the thing. Put it in your title (the [YouTube title analyzer](../../creator-tools/youtube-title-analyzer/) checks where the keyword sits) and in the first two lines of your description, where it does more work than in the tags box.

## What does a video's tag count tell you?

A video's tag count tells you how much tags matter for a keyword. When several of the top results for a keyword have no tags at all, tags are clearly not the deciding factor for that topic, and those videos are winning on title, thumbnail and retention. That tells you where to compete. [Free YouTube keyword research](../free-youtube-keyword-research/) turns that into a full method.

The Passive Array extension shows the tag count under every YouTube search result for this reason, alongside views per day.

## How many characters can YouTube tags use?

YouTube tags can use 500 characters in total per video, not per tag. The YouTube Data API reference says the tags field has "a maximum total length of 500 characters", and that "tags containing spaces count as wrapped in quotation marks, adding 2 characters". The separators between tags also count toward the limit. A tag with spaces such as home espresso machine therefore uses 23 characters, not 21.

## How should you write your own YouTube tags?

Writing YouTube tags should take about five minutes per video, no more:

1. Your main keyword, spelled exactly as people type it.
2. Two to four longer variations of it.
3. Brand or product names in the video, in every spelling people use.
4. One or two broad category terms.
5. Any other language your audience searches in.

Stop around 480 characters, so a later edit does not push you over the 500-character limit.

![YouTube Tag Generator results for home espresso machine, 15 tags using 338 of the 500 characters, including the misspelling expresso machine](tag-generator-espresso.webp "Real output from the free YouTube Tag Generator, with a common misspelling added.")

Then spend the time you saved on the title and the first thirty seconds of the video, which is where ranking is actually won.

## Frequently asked questions

### Can viewers see YouTube tags?

Viewers cannot see YouTube tags on the watch page, but the tags are not private. YouTube sends them in the page source of every public video, so anyone can read them with `Ctrl+U`, a tag extractor or a browser extension.

### Why does a YouTube video show no tags?

A YouTube video shows no tags when the creator did not add any. Tags are optional, and YouTube Help says they play a minimal role in discovery, so many successful videos have none.

### Is it allowed to copy another video's tags?

Tags are public, so reusing a word from another video's tags that also describes your own video is ordinary keyword research. Copying a competitor's whole list rarely helps, because tags carry little ranking weight, and tags that do not describe your video can mislead viewers. YouTube Help says adding excessive tags to a video description is against its spam, deceptive practices and scams policies.
