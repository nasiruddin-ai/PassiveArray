// Long-form guide for /creator-tools/youtube-thumbnail-tester/. Merged into tools.js by build-tools.js.
// Matches COMPUTE["youtube-thumbnail-tester"] and thumbReport() in public/shared.js: accepts JPG, PNG, GIF, WebP;
// dimensions good >= 1280x720, check >= 640 wide, fix < 640; 16:9 good within 0.02; file size good <= 2 MB else fix;
// format good JPG/PNG/GIF, check WebP; contrast = luminance standard deviation on a 168px-wide copy (good >= 55,
// check >= 38); clutter = share of pixels with a luminance jump > 40 to the right or below (good <= 22%, check <= 32%);
// bottom-right corner = bottom 20% x right 25%, "Detail found" above 25% edges. Previews at 360 and 168 px, light and dark.
// The 2 MB and GIF rules in the code are older than YouTube Help 72431 (3840 x 2160, JPG or PNG, up to 50 MB); the guide
// says what the code does and what YouTube says.
module.exports = {
  seoTitle: "YouTube Thumbnail Tester: Preview at Real Feed Sizes | Passive Array",
  seoDescription: "Free YouTube thumbnail tester. See your thumbnail in the phone feed and suggested videos, light and dark, and check size, 16:9 ratio, contrast and clutter.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube thumbnail tester show?",
      p: ["The Passive Array YouTube thumbnail tester is a free tool, with no sign-up, that shows your thumbnail the way viewers see it in the YouTube feed and runs seven checks on the image before you upload it. The result has three parts:"],
      list: [
        "<b>A score</b>: how many of the seven checks passed.",
        "<b>A table of checks</b>, each marked Good, Check or Fix, with what the result means.",
        "<b>Four feed previews</b>: the phone home feed at about 360 pixels wide and suggested videos on desktop at 168 pixels, each in light and dark mode, with your title cut to two lines, your channel name and a 12:34 badge where YouTube shows the video length.",
      ],
      after: ["The image never leaves your browser. Nothing is uploaded or stored, so you can test unreleased designs safely."],
    },
    {
      h: "How do you test a YouTube thumbnail?",
      ordered: true,
      list: [
        "Choose your thumbnail image. The tester opens JPG, PNG, GIF and WebP files; export the final thumbnail as a JPG or PNG at 16:9.",
        "Add the title you plan to use, and your channel name if you want the preview to look exact. Both are optional.",
        "Press <b>Test thumbnail</b>. The checks and previews appear below the button.",
        "Fix anything marked Fix, look again at anything marked Check, and judge the small previews with your own eyes.",
      ],
    },
    {
      h: "What does each thumbnail check measure?",
      p: ["Each check in the YouTube thumbnail tester compares the image with a fixed rule. Contrast, clutter and the corner check are measured on a copy shrunk to 168 pixels wide, the size of a suggested-video thumbnail on desktop:"],
      table: {
        head: ["Check", "Good", "Check or Fix", "What it means"],
        rows: [
          ["Dimensions", "1280 x 720 or larger", "Check: at least 640 wide but under 1280 x 720. Fix: under 640 wide", "YouTube's minimum is 640 pixels wide; smaller images are refused, and images under 1280 x 720 look soft on large screens."],
          ["Aspect ratio", "16:9, within 0.02 (about 1.76 to 1.80 : 1)", "Fix: any other ratio", "A thumbnail that is not 16:9 gets bars or is cropped."],
          ["File size", "2 MB or less", "Fix: over 2 MB", "The tester still uses the old 2 MB limit. YouTube now accepts up to 50 MB, so a file between 2 MB and 50 MB uploads even though it is marked Fix."],
          ["Format", "JPG, PNG or GIF", "Check: WebP", "YouTube Help lists JPG or PNG. GIF is marked Good by the tester but is no longer in YouTube's list, so export JPG or PNG."],
          ["Contrast at small size", "Brightness spread of 55 or more", "Check: 38 to 54. Fix: under 38", "The spread is the standard deviation of brightness on a 0 to 255 scale. Mostly mid-tone images disappear in a feed."],
          ["Clutter at small size", "Edges on 22% of pixels or fewer", "Check: up to 32%. Fix: above 32%", "An edge is a jump of more than 40 in brightness to the next pixel. Lots of small detail and text turns into noise when shrunk."],
          ["Bottom-right corner", "Clear", "Check: edges on more than 25% of the corner", "The corner is the bottom fifth and right quarter, where YouTube draws the video length."],
        ],
      },
      after: ["Contrast and clutter are rules of thumb measured on the pixels, not a prediction of click-through rate. A thumbnail can pass every check and still not suit the video. Use the checks to catch problems, then judge the previews yourself."],
    },
    {
      h: "What are YouTube's thumbnail requirements in 2026?",
      p: [
        "YouTube recommends a custom video thumbnail of 3840 x 2160 pixels at 16:9, at least 640 pixels wide, uploaded as a JPG or PNG of up to 50 MB, according to <a href=\"https://support.google.com/youtube/answer/72431\" target=\"_blank\" rel=\"noopener\">YouTube Help's \"Add custom thumbnails\" page</a> (checked December 2026). Custom thumbnails need a verified account. For Shorts, the same page recommends 2160 x 3840 pixels at 9:16, at least 640 pixels high.",
        "The tester's dimension and aspect-ratio checks fit these rules. Its file-size and format checks still use the older rules (2 MB; JPG, PNG or GIF), so treat those two results as stricter than YouTube on size and looser on GIF. 1280 x 720 is still accepted and looks the same as 4K on a phone. The full rules, and why the limit moved from 2 MB to 50 MB, are in <a href=\"../../blog/youtube-thumbnail-size/\">YouTube thumbnail size</a>.",
      ],
    },
    {
      h: "Why test a YouTube thumbnail at small sizes?",
      p: [
        "A YouTube thumbnail has to work at a fraction of the size it is designed at. You design it at 1280 pixels wide or more, but viewers see it at roughly 350 to 430 pixels wide in the phone home feed and about 168 pixels in the suggested videos beside a playing video on desktop. These widths are approximate and change with the screen and the YouTube layout.",
        "Text and detail that look clear on your screen often cannot be read at those sizes. The previews show both sizes in light and dark mode, so you can see whether the thumbnail still says what it needs to. For design patterns that survive the shrink, read <a href=\"../../blog/youtube-thumbnail-examples/\">YouTube thumbnail examples</a>.",
      ],
    },
    {
      h: "How do you choose between two thumbnail designs?",
      p: [
        "Run each design through the tester first and drop any that fail at small size. Then let YouTube decide between the rest: <a href=\"https://support.google.com/youtube/answer/13861714\" target=\"_blank\" rel=\"noopener\">A/B test titles & thumbnails</a> in YouTube Studio tests up to three thumbnails on one video and shows all viewers the one with the highest watch time, not the highest click-through rate (YouTube Help, checked December 2026).",
        "The YouTube test runs only on a computer in YouTube Studio and needs advanced features turned on. Shorts, scheduled live streams, premieres, made-for-kids videos, mature-audience videos and private videos cannot be tested.",
      ],
    },
  ],
  faq: [
    ["What is the best size for a YouTube thumbnail?", "YouTube Help recommends 3840 x 2160 pixels at 16:9, as a JPG or PNG of up to 50 MB, as of December 2026. 1280 x 720 is still accepted and is the size the tester marks Good on dimensions."],
    ["Why does the tester say my 4K thumbnail is too large?", "The tester's file-size check still uses YouTube's old 2 MB limit and marks anything bigger as Fix. YouTube now accepts thumbnails up to 50 MB, so a 4K file under 50 MB will upload. Ignore that one result if the file is under 50 MB."],
    ["Is my image uploaded?", "No. The checks and previews run in your browser. The image is never sent to our server."],
    ["Can it predict my click-through rate?", "No tool can. Click-through rate depends on the audience, the title, the topic and what sits around your video. The tester catches technical and readability problems, which are the ones you can fix before publishing."],
    ["Does it work for Shorts?", "Not well. Shorts can now have a custom 9:16 thumbnail (YouTube Help recommends 2160 x 3840), but the tester is built for 16:9 video thumbnails: a vertical image gets Fix on aspect ratio and its previews are cropped to 16:9."],
    ["How do I compare with competitors?", "Download their thumbnails with the <a href=\"../youtube-thumbnail-downloader/\">thumbnail downloader</a> and run them through this tester to see how they hold up at feed size. Use the Maximum or Medium size, which are 16:9; the other sizes are 4:3 and fail the aspect-ratio check."],
  ],
};
