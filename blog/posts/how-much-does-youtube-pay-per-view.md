---
title: How much does YouTube pay per view? RPM, CPM and a realistic range
description: The formula behind YouTube ad earnings, why RPM and CPM are different numbers, and the range our money calculator uses by default.
date: 2026-09-11
updated: 2026-12-20
keyword: how much does youtube pay per view
category: Earnings
tools: youtube-money-calculator, youtube-sponsorship-price-calculator
image: Example YouTube earnings for 400,000 monthly views: $200 at a $0.50 RPM and $1,600 at a $4.00 RPM
---

As of December 2026, YouTube pays most monetized channels **$0.50 to $4.00 per 1,000 long-form views**, which is $0.0005 to $0.004 per view. That is RPM, the creator's share after YouTube's cut, and where a channel lands depends on its niche, its audience's country and the share of its views that are Shorts.

"How much does YouTube pay per view" has no single answer, and [any site that gives you one number](../is-social-blade-accurate/) is guessing. What exists is a formula and a range. This article shows both, so you can read a [YouTube money calculator](../../creator-tools/youtube-money-calculator/) result and know what it is really saying.

## What is the difference between RPM and CPM?

- **CPM** (cost per thousand) is what an advertiser pays YouTube for a thousand ad impressions. This is the number advertisers talk about.
- **RPM** (revenue per thousand) is what the creator receives per thousand video views, after YouTube keeps its share of ad revenue and after the views with no ad at all are counted. This is the number that matters to you.

RPM is always lower than CPM, for two reasons: YouTube keeps 45% of net ad revenue on long-form videos, paying creators 55% ([YouTube Help: partner earnings overview](https://support.google.com/youtube/answer/72902)), and not every view shows an ad ([YouTube Help: ad revenue insights](https://support.google.com/youtube/answer/9314357)). A channel can have a $10 CPM and a $3 RPM at the same time.

![Four-step diagram from CPM to RPM: advertiser CPM, YouTube keeps 45% on long-form, views with no ad still count, creator RPM](cpm-vs-rpm.webp "From what advertisers pay to what the creator receives.")

## The formula the calculator uses

> Monthly ad earnings = (monthly views / 1,000) x RPM

The Passive Array YouTube money calculator takes the channel's views over the last 30 days from the YouTube Data API and applies an RPM range you can edit. The defaults are:

| Setting | Default | Typical for |
|---|---|---|
| Low RPM | $0.50 per 1,000 views | Music, kids, entertainment, audiences mostly outside the US, UK, Canada and Australia |
| High RPM | $4.00 per 1,000 views | Education, how-to, lifestyle with a mostly English-speaking audience |

Finance, business software, insurance and some tech niches can run well above the high default, sometimes past $10, because advertisers in those categories pay much more per impression. If that is your niche, raise the high RPM and the calculator updates. Measured data backs the range and the exceptions: AIR Media-Tech's study of 300 channels, May 2025 to May 2026, found a median RPM of about $2.30 overall and $10.22 for education ([AIR Media-Tech, 2026](https://air.io/en/air-data-findings/how-much-does-youtube-really-pay-in-2026-real-rpm-data-from-300-channels)). The table in [what YouTube pays for 1,000 views](../how-much-does-youtube-pay-for-1000-views/) shows the same range at four view counts.

![YouTube money calculator estimate for the YouTube Creators channel, showing a monthly earnings range at the default $0.50 to $4 RPM](money-calculator-estimate.webp "An example estimate from the free YouTube money calculator. It is a range from public views, not real income.")

## A worked example

A channel with 400,000 views in the last 30 days:

- Low: 400,000 / 1,000 x $0.50 = **$200 per month**
- High: 400,000 / 1,000 x $4.00 = **$1,600 per month**

That range is wide on purpose. Where a channel sits inside it depends on things the public API cannot see: the audience's country mix, the share of views that are Shorts (which pay far less per view), whether videos are 8 minutes or longer and carry mid-roll ads ([YouTube Help](https://support.google.com/youtube/answer/6175006)), and the advertiser demand in that niche in that month.

## Why do Shorts pay less per view?

Shorts views pay a small fraction of long-form views because the ad model is different (ads run between Shorts in the feed, that revenue is pooled, and creators keep 45% of their allocation, per [YouTube Help](https://support.google.com/youtube/answer/12504220)). Our breakdown of [how YouTube pays for Shorts](../how-much-does-youtube-pay-for-shorts/) explains the pool. A channel whose views are 80% Shorts will land near or below the low end of the range even in a strong niche. The money calculator shows the Shorts share of recent uploads so you can adjust your expectation.

## What ads are not

Ad revenue is usually the smallest income line for a channel that takes sponsorships seriously. A single integrated sponsor read is typically priced on the video's average views at a CPM brands pay for placements, which is a much higher rate than ad RPM. The [sponsorship price calculator](../../creator-tools/youtube-sponsorship-price-calculator/) on this site uses that method, and for most channels above 50K average views it produces a bigger number per video than a month of ads.

## Reading the result honestly

When you check a channel, first confirm it earns from ads at all with the [monetization checker](../../creator-tools/youtube-monetization-checker/), then treat the range as a bracket, not a payslip:

1. If the audience is mostly in the US, UK, Canada or Australia and the videos are long-form, expect the upper half.
2. If the [content is music](../how-much-does-youtube-pay-musicians/), kids or reaction, expect the lower third.
3. If half or more of recent uploads are Shorts, expect the bottom of the range.
4. Only the creator's own YouTube Studio shows the real number. Everything else, including this site, is an estimate from public views.
