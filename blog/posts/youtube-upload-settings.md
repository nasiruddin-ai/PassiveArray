---
title: YouTube recommended upload settings: codecs, bitrate, limits
description: YouTube recommends MP4, H.264, AAC-LC or Opus at 48 kHz, your recorded frame rate, 8 Mbps for 1080p and 35–45 Mbps for 4K SDR. Full tables and limits.
date: 2026-11-19
updated: 2026-12-22
keyword: youtube recommended upload settings
category: YouTube SEO
tools: youtube-title-analyzer, youtube-description-generator, youtube-tag-generator
related: how-long-can-youtube-shorts-be, youtube-description-templates, youtube-thumbnail-size
image: YouTube recommended upload settings: MP4, H.264, AAC-LC or Opus at 48 kHz, 8 Mbps for 1080p and 35 to 45 Mbps for 4K SDR, files up to 256 GB or 12 hours
---

YouTube's recommended upload settings, as published in YouTube Help (checked December 2026), are an **MP4** container, **H.264** video (progressive, High Profile, closed GOP, variable bitrate, 4:2:0), **AAC-LC, Opus or Eclipsa Audio** at **48 kHz**, and the **same frame rate you recorded in**. For SDR uploads YouTube Help suggests **8 Mbps for 1080p** and **35–45 Mbps for 4K** at 24, 25 or 30 fps, with higher figures for 48 to 60 fps and for HDR. The largest upload is **256 GB or 12 hours, whichever is less**, and videos **over 15 minutes need a verified account**.

This guide gives YouTube Help's full encoding recommendations with the SDR and HDR bitrate tables, resolutions and colour space, the size and length limits, processing, and upload defaults in YouTube Studio. Once the file is ready, the title matters more: the free Passive Array [title analyzer](../../creator-tools/youtube-title-analyzer/) scores a YouTube title out of 100 on length, keyword position and click appeal, with every check shown separately.

## What are YouTube's recommended upload settings?

YouTube's recommended upload settings fit in one table. Every value below comes from YouTube Help's encoding, resolution and upload-length pages:

| Setting | YouTube Help's recommendation |
|---|---|
| Container | MP4, no edit lists, moov atom at the front (Fast Start) |
| Audio codec | AAC-LC, Opus or Eclipsa Audio |
| Audio channels | Stereo, Stereo + 5.1, or Stereo + Eclipsa Audio |
| Sample rate | 48 kHz |
| Video codec | H.264 |
| Frame rate | The same frame rate it was recorded in |
| Colour space (SDR) | BT.709 |
| Aspect ratio | 16:9 is standard on a computer; other ratios are adapted to |
| Maximum upload | 256 GB or 12 hours, whichever is less |

## Do YouTube's recommended upload settings apply to every channel?

YouTube's recommended encoding settings work for any channel, but none of them is required for an ordinary upload. The encoding page in YouTube Help opens with "These features are only available to partners who use YouTube Studio Content Manager." The next sentence reads as general advice: "Below are recommended upload encoding settings for your videos on YouTube." Our reading: the settings suit anyone, and a file that misses some of them still uploads if it is in a supported format.

## What container should a YouTube upload use?

A YouTube upload should use an MP4 container. YouTube Help recommends MP4 with "No Edit Lists (or the video might not get processed correctly)" and the "moov atom at the front of the file (Fast Start)". In many video editors the second setting is a checkbox called Fast Start or web optimised.

## What audio settings does YouTube recommend?

YouTube recommends AAC-LC, Opus or Eclipsa Audio at a 48 kHz sample rate, in stereo, stereo + 5.1, or stereo + Eclipsa Audio. The recommended audio bitrates:

| Audio | Bitrate |
|---|---|
| Mono | 128 kbps |
| Stereo | 384 kbps |
| 5.1 | 512 kbps |
| Eclipsa Audio | 128 kbps per channel |

YouTube Help adds that "Audio playback bitrate is not related to video resolution", so a 720p upload gets the same audio recommendation as a 4K upload.

## What H.264 settings does YouTube recommend?

YouTube Help lists these H.264 settings for uploads:

- "Progressive scan (no interlacing)"
- "High Profile"
- "2 consecutive B frames"
- "Closed GOP. GOP of half the frame rate."
- "CABAC"
- "Variable bitrate. No bitrate limit is required, though we offer recommended bit rates below for reference"
- "Chroma subsampling: 4:2:0"

"GOP of half the frame rate" means a keyframe every half second: 15 frames at 30 fps, 30 frames at 60 fps (our arithmetic).

## Should I upload to YouTube in H.264 or H.265 (HEVC)?

For SDR video, upload in H.264: H.264 is the only video codec in YouTube Help's SDR encoding recommendations. An H.265 (HEVC) file still uploads, because HEVC is on YouTube's list of supported file formats. For HDR video, the codec advice changes: YouTube's HDR page recommends VP9 Profile 2, AV1 and HEVC/H.265, because those codecs carry 10-bit HDR metadata at reasonable bitrates.

## What frame rate should I upload to YouTube?

Upload to YouTube at the frame rate you recorded in. YouTube Help says: "Content should be encoded and uploaded in the same frame rate it was recorded." Common rates are 24, 25, 30, 48, 50 and 60 frames per second, and YouTube accepts other frame rates too.

Interlaced footage should be deinterlaced first. YouTube's own example: "1080i60 content should be deinterlaced to 1080p30."

## What bitrate does YouTube recommend for SDR uploads?

YouTube recommends 8 Mbps for 1080p SDR at 24, 25 or 30 fps and 12 Mbps at 48, 50 or 60 fps. These are reference figures, not limits, because YouTube Help says no bitrate limit is required. The Passive Array [video bitrate calculator](../../creator-tools/video-bitrate-calculator/) looks up the figure for any resolution and frame rate and works out a file's real bitrate from its size and length. YouTube Help also notes: "To view new 4K uploads in 4K, use a browser or device that supports VP9."

| Resolution | Standard frame rate (24, 25, 30) | High frame rate (48, 50, 60) |
|---|---|---|
| 8K | 80 - 160 Mbps | 120 to 240 Mbps |
| 2160p (4K) | 35–45 Mbps | 53–68 Mbps |
| 1440p (2K) | 16 Mbps | 24 Mbps |
| 1080p | 8 Mbps | 12 Mbps |
| 720p | 5 Mbps | 7.5 Mbps |
| 480p | 2.5 Mbps | 4 Mbps |
| 360p | 1 Mbps | 1.5 Mbps |

![Bar chart of YouTube's recommended SDR bitrates at 24 to 30 fps: 35 to 45 Mbps for 4K, 16 for 1440p, 8 for 1080p, 5 for 720p, 2.5 for 480p and 1 for 360p](youtube-sdr-bitrates.webp "Recommended video bitrates for SDR uploads at standard frame rates, from YouTube Help.")

## What bitrate does YouTube recommend for HDR uploads?

YouTube recommends 10 Mbps for 1080p HDR at 24, 25 or 30 fps and 44–56 Mbps for 4K HDR. HDR is not supported at 480p or 360p:

| Resolution | Standard frame rate (24, 25, 30) | High frame rate (48, 50, 60) |
|---|---|---|
| 8K | 100 - 200 Mbps | 150 to 300 Mbps |
| 2160p (4K) | 44–56 Mbps | 66–85 Mbps |
| 1440p (2K) | 20 Mbps | 30 Mbps |
| 1080p | 10 Mbps | 15 Mbps |
| 720p | 6.5 Mbps | 9.5 Mbps |
| 480p | Not supported | Not supported |
| 360p | Not supported | Not supported |

An HDR upload only makes sense if the video was graded in HDR (see the HDR requirements below).

## What are the best upload settings for YouTube 4K?

From YouTube's own figures, a 4K SDR upload is 3840 x 2160, MP4, H.264 High Profile at your recorded frame rate, **35–45 Mbps at 24 to 30 fps or 53–68 Mbps at 48 to 60 fps**, AAC-LC or Opus at 48 kHz and BT.709. For 4K HDR, use 44–56 Mbps or 66–85 Mbps and the HDR requirements below. The 4K version of a video appears last, often hours after the upload, because YouTube processes high resolutions after the low-quality version.

## What resolution and aspect ratio should I upload to YouTube?

Upload to YouTube at the highest resolution you recorded in, at a standard 16:9 size. For the default 16:9 aspect ratio, YouTube Help says to encode at these resolutions:

| Name | Resolution |
|---|---|
| 4320p (8K) | 7680 x 4320 |
| 2160p (4K) | 3840 x 2160 |
| 1440p (2K) | 2560 x 1440 |
| 1080p (HD) | 1920 x 1080 |
| 720p (HD) | 1280 x 720 |
| 480p (SD) | 854 x 480 |
| 360p (SD) | 640 x 360 |
| 240p (SD) | 426 x 240 |

YouTube Help also notes: "In 2022, we started removing support for playback at resolutions between 4K and 8K." A 5K export, for example, may not play back at 5K.

"The standard aspect ratio for YouTube on a computer is 16:9." Other shapes are fine, because "The YouTube video player automatically adapts to the size of each individual video", and on computer browsers YouTube may add extra padding around 9:16 vertical videos. What YouTube asks you not to do is add the bars yourself: "For best results, avoid adding padding or black bars directly to your video."

Vertical and square videos have one more rule. In the YouTube mobile apps, YouTube Help says: "If your video is 3 minutes or less and has a square or vertical aspect ratio, it will be uploaded as a Short." [How long can YouTube Shorts be](../how-long-can-youtube-shorts-be/) explains what that changes.

## What colour space should a YouTube upload use?

A YouTube SDR upload should use BT.709. YouTube Help says "YouTube recommends BT.709 as the standard color space for SDR uploads" for transfer characteristics, primaries and matrix (H.273 value 1). If a file does not specify its colour space, YouTube assumes BT.709. The same page adds:

- "YouTube converts full color range to limited color range."
- "YouTube does not recommend the RGB color matrix on uploads", and "sRGB TRC will convert to BT.709 TRC."

### What does YouTube require for HDR uploads?

YouTube's HDR page requires 720p, 1080p, 1440p or 2160p; a frame rate of 23.976, 24, 25, 29.97, 30, 48, 50, 59.94 or 60; 10 or 12 bit colour; Rec. 2020 primaries and the Rec. 2020 non-constant luminance matrix; and PQ or HLG (Rec. 2100). The page recommends UHD widths over DCI widths.

Tested containers for HDR are MOV/QuickTime, MP4 and MKV, and the recommended codecs are VP9 Profile 2, AV1 and HEVC/H.265. An HDR video must be tagged with the correct transfer function, colour primaries and matrix to be processed as HDR. YouTube warns against mastering in DCI P3 and tagging the result as Rec. 2020, which gives oversaturated colours and shifted hues. Viewers on non-HDR devices see an automatic SDR version.

## What file formats does YouTube accept?

YouTube accepts these file formats, according to YouTube Help's troubleshooter for the "invalid file format" error: .MOV, .MPEG-1, .MPEG-2, .MPEG4, .MP4, .MPG, .AVI, .WMV, .MPEGPS, .FLV, 3GPP, WebM, DNxHR, ProRes, CineForm and HEVC (H.265).

Audio-only files cannot become a video: "Audio files, like MP3, WAV, or PCM files, can't be uploaded to create a YouTube video." YouTube Help says audio files can only be uploaded as extra languages for a video. To publish an audio track, add an image to it in a video editor first.

## What is the maximum video size and length on YouTube?

The maximum YouTube upload is 256 GB or 12 hours, whichever is less. By default, a YouTube account can upload videos up to 15 minutes long; longer videos need a verified account.

| Limit | YouTube Help |
|---|---|
| Default length | "up to 15 minutes long" |
| Longer than 15 minutes | Verified accounts only |
| Maximum upload | "256 GB or 12 hours, whichever is less" |
| Videos per upload in Studio | Up to 15 at a time |
| Videos per day | A daily limit per channel, number not published |

YouTube Help confirms the daily cap ("There's a limit to how many videos a channel can upload each day across desktop, mobile, and YouTube API") but gives no number. For a file over 256 GB, YouTube Help suggests compressing it in a video editor, with H.264 to keep the quality.

### How do you upload videos longer than 15 minutes?

1. On a computer, go to youtube.com/verify.
2. Follow the steps to verify your Google Account, with a code by text message or an automated voice call.
3. If a long video was uploaded before you verified, upload it again in YouTube Studio with **Create**.

In the YouTube app on Android or iPhone, verification starts when you select a video longer than 15 minutes under **Create**, then **Upload a video**, and tap **Next**. To check your status, open the Feature eligibility page in YouTube Studio: verified accounts show "Enabled" in the box for features that require phone verification. If long uploads worked before and stopped, YouTube Help says to "check your account for copyright claims and strikes."

## Why is my YouTube video not in HD after uploading?

A YouTube video is not in HD right after upload because YouTube processes a low-quality version first and the high resolutions last:

- "When you upload a video, it will initially be processed in low quality." That lets the upload finish faster.
- "Your video can be published once SD processing is complete." Publishing does not wait for HD or 4K.
- "Higher-quality videos, such as 4K or 1080p, can take more time to process", and a video may be missing the higher qualities for several hours. YouTube Help notes that "4K videos are 4 times larger than 1080p videos."
- Processing time depends on format, length, frame rate, quality and traffic. YouTube's example: "A 4K video with a frame rate of 30fps that is 60 minutes long can take up to 4 hours to finish high-resolution processing." At 60 fps it takes longer.
- "For optimal processing time, verify your account."

To see whether HD or 4K is ready, open the watch page and select **Settings**, then **Quality**. If the higher options are missing, processing is still running. If a launch time matters, upload hours early and schedule the publish time (our advice, not a YouTube rule).

![Timeline of YouTube video processing: upload processed in low quality first, publishable once SD is done, HD and 4K can take hours, check under Settings then Quality](youtube-processing-timeline.webp "How YouTube processes an upload, from YouTube Help.")

## How do you set upload defaults in YouTube Studio?

YouTube Studio upload defaults fill in the same settings on every new upload: "privacy setting, category, title, tags, language, and more."

1. Sign in to YouTube Studio.
2. From the left menu, select **Settings**.
3. Select **Upload defaults**.
4. Choose your defaults in the **Basic info** and **Advanced settings** tabs.
5. Select **Save**.

The limit: "Default upload settings only affect videos uploaded through your browser on youtube.com/upload." Videos uploaded through the mobile app or a video editor do not use the defaults. YouTube Partner Program members can also set an ad format default and a monetization default here.

A default description is the most useful default. [YouTube description templates](../youtube-description-templates/) suggests what to put in it, and the Passive Array [description generator](../../creator-tools/youtube-description-generator/) drafts a full description with a hook, timestamps, links and hashtags. For default tags, note that YouTube's upload page says tags "play a minimal role in your video's discovery"; [do YouTube tags still matter](../do-youtube-tags-still-matter/) explains when they help, and the [tag generator](../../creator-tools/youtube-tag-generator/) builds a copy-ready list.

## YouTube export checklist

1. MP4 with Fast Start, H.264 High Profile, variable bitrate, at your recorded frame rate.
2. Bitrate near YouTube's table for your resolution; AAC-LC or Opus at 48 kHz.
3. BT.709 for SDR, HDR only if graded in HDR, and no added black bars.
4. Under 256 GB and 12 hours, with a verified account if over 15 minutes.
5. Uploaded early enough for HD and 4K processing to finish.

## Sources

All pages checked on December 22, 2026.

- YouTube Help: [YouTube recommended upload encoding settings](https://support.google.com/youtube/answer/1722171?hl=en) (container, codecs, frame rate, SDR and HDR bitrate tables, audio bitrates, colour space)
- YouTube Help: [Video resolution & aspect ratios](https://support.google.com/youtube/answer/6375112?hl=en) (resolutions, padding, 4K to 8K playback)
- YouTube Help: [Upload High Dynamic Range (HDR) videos](https://support.google.com/youtube/answer/7126552?hl=en) (HDR requirements, containers, codecs, metadata)
- YouTube Help: [Supported YouTube file formats](https://support.google.com/youtube/troubleshooter/2888402?hl=en) (accepted formats, audio files)
- YouTube Help: [Upload videos longer than 15 minutes](https://support.google.com/youtube/answer/71673?hl=en) (length limit, verification, 256 GB and 12 hour maximum)
- YouTube Help: [Low video quality after upload](https://support.google.com/youtube/answer/71674?hl=en) (processing order and time)
- YouTube Help: [Upload YouTube videos](https://support.google.com/youtube/answer/57407?hl=en) (15 videos at a time, daily limit, SD publishing, Shorts rule in the apps, tags), read in its computer and Android versions
- YouTube Help: [Set default upload settings](https://support.google.com/youtube/answer/2660027?hl=en) (upload defaults)

## Frequently asked questions

### What are YouTube's recommended upload settings?

YouTube recommends MP4, H.264 (progressive, High Profile, closed GOP, variable bitrate), AAC-LC, Opus or Eclipsa Audio at 48 kHz, your recorded frame rate, and BT.709 colour for SDR. Recommended bitrates run from 1 Mbps for 360p to 35–45 Mbps for 4K at standard frame rates.

### What is YouTube's recommended bitrate for 1080p?

YouTube recommends 8 Mbps for 1080p SDR at 24, 25 or 30 fps and 12 Mbps at 48, 50 or 60 fps. For 1080p HDR, the figures are 10 Mbps and 15 Mbps. YouTube Help says no bitrate limit is required, so these are reference figures, not caps.

### What are the best upload settings for YouTube 4K?

The best YouTube 4K upload is 3840 x 2160, MP4, H.264 High Profile at your recorded frame rate, 35–45 Mbps at 24 to 30 fps or 53–68 Mbps at 48 to 60 fps in SDR, with AAC-LC or Opus at 48 kHz. The 4K version appears hours after upload, because high resolutions are processed last.

### What audio bitrate should I use for YouTube?

YouTube recommends 384 kbps for stereo audio, 128 kbps for mono and 512 kbps for 5.1, at a 48 kHz sample rate. The audio recommendation is the same at every video resolution.

### What is the maximum video size you can upload to YouTube?

The maximum YouTube upload is 256 GB or 12 hours, whichever is less. Videos longer than 15 minutes need a verified account, which you set up at youtube.com/verify with a text message or voice call code.

### What frame rate should I upload to YouTube?

Upload at the frame rate you recorded in. YouTube Help lists 24, 25, 30, 48, 50 and 60 fps as common and accepts others. Deinterlace interlaced footage first, for example 1080i60 to 1080p30.

### What resolution should I upload to YouTube?

Upload at the highest resolution you recorded in, at a standard 16:9 size such as 1920 x 1080 or 3840 x 2160. Do not add black bars to vertical or square video; the YouTube player adapts to each video's shape.

### Why is my YouTube video not in HD after uploading?

YouTube processes a low-quality version of every upload first, then 1080p and 4K, which can take several hours; a 60-minute 4K video at 30 fps can take up to 4 hours. Check **Settings**, then **Quality**, on the watch page.
