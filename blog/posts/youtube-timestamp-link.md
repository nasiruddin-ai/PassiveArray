---
title: How to link to a specific time in a YouTube video
description: Add &t=90s to a YouTube link, or use Share and Start at, to open a video at a set moment. Plus embed start times, comment timestamps and chapters.
date: 2026-10-29
updated: 2026-12-22
keyword: youtube timestamp link
category: YouTube SEO
tools: youtube-timestamp-link-generator, youtube-description-generator
image: Link to a specific time in a YouTube video, with the Passive Array YouTube Timestamp Link Generator building links that start at 1:30
---

To link to a specific time in a YouTube video, pause the video at the moment you want, click **Share**, tick **Start at** and copy the link, or add `t=` and the number of seconds to the end of the video's link (`&t=90s` starts it at 1:30). A YouTube timestamp link opens the video at that moment instead of the start, so "the answer is somewhere in this 40-minute video" becomes a link straight to the answer.

## How do you link to a specific time in a YouTube video?

A YouTube link that starts at a set time can be made in three ways:

1. **The Share button.** YouTube adds the time where the video is paused. This is the easiest way and works on a computer, phone or tablet.
2. **Edit the link by hand.** Add the `t` parameter with the start time in seconds to a watch link or a youtu.be short link.
3. **A timestamp link generator.** The Passive Array [YouTube timestamp link generator](../../creator-tools/youtube-timestamp-link-generator/) takes any YouTube link and a time written as 90, 1:30, 1:02:15 or 1m30s, and returns the watch link, the short link and the embed code, all set to start there.

![YouTube Timestamp Link Generator results for a start time of 1:30, with a watch link, short link, embed code and comment timestamp](timestamp-link-generator-result.webp "Real output from the free timestamp link generator for a YouTube Creators video.")

## How do you share a YouTube video at a timestamp with the Share button?

The YouTube Share button can add a start time to the link it copies. On a computer, pause the video at the moment you want, click **Share**, tick **Start at** (the box fills in the paused time, and you can edit it), then copy the link.

On the YouTube app for phones and tablets, pause at the moment, tap **Share** and turn on the timestamp toggle in the top-right corner of the share pop-up before copying the link. YouTube made this toggle available to everyone on phones and tablets in April 2026, according to 9to5Google (April 17, 2026). Before that, the mobile toggle reached some users only, so an older app version may not show it: update the app or edit the link by hand.

## How do you add a timestamp to a YouTube link by hand?

A YouTube link starts at a set time when it ends with the `t` parameter and the start time in seconds. Where the parameter goes depends on the link type:

| Link type | Add | Example (starts at 1:30) |
|---|---|---|
| Watch link (already has `?v=`) | `&t=90s` | `https://www.youtube.com/watch?v=VIDEOID&t=90s` |
| Short link (youtu.be) | `?t=90` | `https://youtu.be/VIDEOID?t=90` |
| Minutes and seconds | `t=1m30s` | `https://www.youtube.com/watch?v=VIDEOID&t=1m30s` |

The `t` value takes plain seconds, seconds with an `s`, or a form like `1m30s`. A clock-style value such as `t=1:30` is not read as a time, so the video starts at the beginning. The timestamp link generator converts 1:30 or 1:02:15 to seconds for you.

## How do you make a YouTube embed start at a set time?

A YouTube embed starts at a set time when its link uses the `start` parameter, in seconds, instead of `t`:

> https://www.youtube.com/embed/VIDEOID?start=90

YouTube's IFrame Player documentation defines `start` as the number of seconds from the start of the video where playback begins, and `end` as the second where playback stops, so `?start=90&end=120` plays a 30-second section. On YouTube, choosing **Share**, then **Embed**, with **Start at** ticked adds `start=` to the embed code for you. The timestamp link generator's embed code also uses `start=`.

## How do you find the exact moment to link to in a YouTube video?

The fastest way to find the exact moment to link to in a long YouTube video is the video's transcript. Open the video on a computer, expand the description and click **Show transcript**: every line has a timestamp, and searching the page with Ctrl+F (Cmd+F on a Mac) finds the line where a word is said. Clicking that line jumps the video there, so you can pause and share. The guide to [getting the transcript of a YouTube video](../how-to-get-youtube-transcript/) covers phones and videos with no transcript. A video with chapters gives a second shortcut: each chapter title in the progress bar marks where a section starts.

## How do timestamps in YouTube comments work?

A time typed into a YouTube comment, such as `4:32`, becomes a clickable link that jumps to that point in the same video. Viewers use comment timestamps to point at a moment, and creators use them in a pinned comment to give a quick index. A comment timestamp only links within the video it is posted on; to send someone to a moment from outside YouTube, share a timestamp link.

## How do timestamps in a YouTube description become chapters?

A list of timestamps in [a YouTube video description](../youtube-description-templates/) splits the video's progress bar into titled chapters when it follows YouTube's three rules, according to YouTube Help's "Video chapters" page:

1. The first timestamp is `0:00` (YouTube Help writes it as `00:00`).
2. There are at least three timestamps, in ascending order.
3. Each chapter is at least 10 seconds long.

Write one per line, time first:

- `0:00 Intro`
- `1:15 What you need`
- `4:40 Step one`

The Passive Array [YouTube chapters checker](../../creator-tools/youtube-chapters-checker/) tests a pasted description against these rules and points out any timestamp that would stop chapters from showing.

Each timestamp in the description is also a clickable link to that moment. Timestamps you add override YouTube's automatic chapters, which are on by default for new uploads and can be turned off in YouTube Studio. Channels with active strikes do not get chapters.

Chapters help viewers skip to what they came for, and Google Search can use them too: Google's video documentation says it can show "key moments" from "the YouTube description", with each timestamp on its own line and its label on the same line. The guide to [ranking YouTube videos on Google](../how-to-rank-youtube-videos-on-google/) covers this. The Passive Array [YouTube description generator](../../creator-tools/youtube-description-generator/) includes a timestamps block for you to set to your real chapters.

![YouTube's three chapter rules: the first timestamp is 0:00, at least three timestamps, and each chapter at least 10 seconds long](timestamps-to-chapters.webp "A timestamp list that follows these rules becomes chapters.")

## Why does a YouTube timestamp link not work?

A YouTube timestamp link usually fails for one of four reasons:

- **The time is written as a clock.** `t=1:30` is not read; write `t=90`, `t=90s` or `t=1m30s`.
- **The `t` is attached with the wrong symbol.** A watch link already has `?v=`, so the time is added with `&`. A youtu.be link has no `?` yet, so the time is added with `?`.
- **The video is a Short.** A Shorts link (`youtube.com/shorts/...`) loops and does not take a start time, which is why the timestamp link generator refuses Shorts links.
- **The time is past the end of the video.** The link cannot start at a moment the video does not have.

## Frequently asked questions

### How do I share a YouTube video at a specific time on my phone?

In the YouTube app, pause the video at the moment you want, tap Share, turn on the timestamp toggle in the top-right corner of the share pop-up, and copy the link. YouTube made the toggle available on all phones and tablets in April 2026. If your app does not show it, add `&t=` and the seconds to the link by hand.

### Can a YouTube link stop at a set time?

A YouTube embed can stop at a set time with the `end` parameter, such as `https://www.youtube.com/embed/VIDEOID?start=90&end=120`. YouTube's player documentation describes `end` for embeds only, so a normal watch link plays on to the end.

### What happened to YouTube Clips?

YouTube stopped letting viewers create new Clips in April 2026, according to 9to5Google; existing Clips stay viewable. A timestamp link from the Share button is now the built-in way to send someone to a moment in a video.

### Do YouTube timestamps work on Shorts?

YouTube Shorts links do not take a start time, because a Short loops from the beginning. The Passive Array timestamp link generator refuses Shorts links for that reason. Link to a regular video to start at a set moment.
