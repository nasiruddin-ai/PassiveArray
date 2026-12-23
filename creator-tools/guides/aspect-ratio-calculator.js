// Long-form guide for /creator-tools/aspect-ratio-calculator/. Matches COMPUTE["aspect-ratio-calculator"]:
// gcd-reduced ratio, "about" label when within 1% of COMMON_RATIOS (16:9, 9:16, 1:1, 4:5, 4:3, 3:2, 21:9, 2:3),
// resize keeping the ratio with the worked-out side rounded to an even number, YouTube's 16:9 table for 16:9 shapes,
// otherwise heights for nine common widths. Platform fit from YouTube Help 6375112 and Instagram Help (Reels 1.91:1 to 9:16).
// Other sources: YouTube Help 15424877 (3-minute Shorts), Instagram Help 1631821640426723 (feed photos 1.91:1 to 4:5).
module.exports = {
  seoTitle: "Aspect Ratio Calculator: 16:9, 9:16 and Resize Without Stretching | Passive Array",
  seoDescription: "Free aspect ratio calculator. Find the ratio of any width and height, resize without stretching, and see YouTube's 16:9 resolutions and Shorts and Reels sizes.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Aspect Ratio Calculator show?",
      p: ["The Passive Array Aspect Ratio Calculator is a free tool that runs in your browser and turns any width and height in pixels into an aspect ratio, a resize and a platform check. For one width and height it shows:"],
      list: [
        "<b>The aspect ratio</b>, reduced to whole numbers (1920 x 1080 is 16:9), with the nearest common ratio beside it when the size is not exact.",
        "<b>The ratio as a decimal</b>, width divided by height (16:9 is 1.7778:1).",
        "<b>The orientation</b>: landscape, vertical or square.",
        "<b>A new size</b>, if you type a new width or a new height, so the picture keeps its shape.",
        "<b>Where it fits on YouTube and Instagram Reels</b>, plus Stories when the shape is 9:16.",
        "<b>A size table</b>: YouTube's eight 16:9 resolutions for a 16:9 shape, or matching heights for nine common widths for any other shape.",
      ],
      after: ["Nothing you type is sent anywhere."],
    },
    {
      h: "How do you use the aspect ratio calculator?",
      p: ["The aspect ratio calculator needs only a width and a height in pixels; a new width or new height is optional:"],
      ordered: true,
      list: [
        "Enter the width and height, for example 1920 and 1080.",
        "Read the ratio. 1920 x 1080 is 16:9; 1080 x 1920 is 9:16.",
        "To resize, type a new width or a new height. The calculator gives the other side so the picture keeps its shape.",
      ],
      after: ["<b>Worked example:</b> a 1920 x 1080 video with a new width of 1280 gives 1280 x 720. The same video with a new height of 720 gives the same answer from the other direction."],
    },
    {
      h: "How is an aspect ratio calculated?",
      p: [
        "An aspect ratio is the width and height divided by their greatest common divisor, the largest number that divides both exactly. For 1920 x 1080 the greatest common divisor is 120: 1920 / 120 = 16 and 1080 / 120 = 9, so the ratio is 16:9.",
        "Some common sizes are not exact. 854 x 480 reduces to 427:240, so the calculator shows \"427:240 (about 16:9)\". It adds the nearest common ratio (16:9, 9:16, 1:1, 4:5, 4:3, 3:2, 21:9 or 2:3) only when the shape is within 1% of it.",
      ],
    },
    {
      h: "How do you resize an image or video without stretching?",
      p: [
        "To resize without stretching, keep the ratio: new height = new width x height / width, and new width = new height x width / height. For 1920 x 1080 at a new width of 1280, the new height is 1280 x 1080 / 1920 = 720.",
        "The calculator rounds the side it works out to whole pixels and then to an even number, because most video encoders need even widths and heights. A 1000 x 750 image resized to 854 pixels wide works out at 640.5 pixels high, which becomes 642.",
        "When the new frame has a different shape from the old one, resizing alone cannot fill it: you either crop the picture or add bars. For YouTube, YouTube Help advises against adding padding or black bars to the video yourself.",
      ],
    },
    {
      h: "What are the common aspect ratios?",
      p: ["Most images and videos use one of eight ratios, and each has a typical size and use:"],
      table: {
        head: ["Ratio", "As a decimal", "Shape", "Example size", "Typical use"],
        rows: [
          ["16:9", "1.78:1", "Landscape", "1920 x 1080", "YouTube videos; the standard on a computer, per YouTube Help"],
          ["9:16", "0.56:1", "Vertical", "1080 x 1920", "Shorts, Reels and Stories, full screen on a phone"],
          ["1:1", "1:1", "Square", "1080 x 1080", "Square feed posts"],
          ["4:5", "0.8:1", "Vertical", "1080 x 1350", "Portrait Instagram feed posts, the tallest photo Instagram keeps uncropped"],
          ["1.91:1", "1.91:1", "Landscape", "1080 x 566", "Landscape Instagram feed posts, the widest photo Instagram keeps uncropped"],
          ["4:3", "1.33:1", "Landscape", "1440 x 1080", "Older TV and some cameras"],
          ["3:2", "1.5:1", "Landscape", "3000 x 2000", "Many camera photos"],
          ["21:9", "2.33:1", "Wide", "2560 x 1080 (exactly 64:27)", "Ultrawide screens and cinematic footage"],
        ],
      },
      after: ["The 21:9 row shows a common catch: screens sold as 21:9 at 2560 x 1080 are exactly 64:27 (2.37:1), which is more than 1% from 21:9, so the calculator shows 64:27 without an \"about\" label."],
    },
    {
      h: "What resolutions does YouTube use for 16:9 video?",
      p: ["YouTube Help lists eight resolutions for the default 16:9 aspect ratio, from 240p to 8K (as checked in December 2026):"],
      table: {
        head: ["Name", "Width x height"],
        rows: [["4320p (8K)", "7680 x 4320"], ["2160p (4K)", "3840 x 2160"], ["1440p (2K)", "2560 x 1440"], ["1080p (HD)", "1920 x 1080"], ["720p (HD)", "1280 x 720"], ["480p (SD)", "854 x 480"], ["360p (SD)", "640 x 360"], ["240p (SD)", "426 x 240"]],
      },
      after: ["When you enter any 16:9 size, the calculator shows this table under the result. To see how a resolution affects file size, use the <a href=\"../video-bitrate-calculator/\">video bitrate calculator</a> and the <a href=\"../video-file-size-calculator/\">video file size calculator</a>."],
    },
    {
      h: "What aspect ratio should you use for YouTube Shorts, Reels and Instagram posts?",
      p: ["Use 9:16, for example 1080 x 1920, for YouTube Shorts, Instagram Reels and Stories, because it fills a phone screen. The official rules for each format, as of December 2026:"],
      list: [
        "<b>YouTube Shorts:</b> YouTube Help says square or vertical videos up to three minutes long, uploaded on or after October 15, 2024, are classed as Shorts. The YouTube player adapts itself to vertical and square videos, so do not add padding or black bars.",
        "<b>YouTube videos:</b> YouTube Help says the standard aspect ratio on a computer is 16:9, and the player changes size to match other ratios.",
        "<b>Instagram Reels:</b> Instagram Help says you can upload a reel with an aspect ratio between 1.91:1 and 9:16, with at least 720 pixels of resolution and 30 frames per second. See the <a href=\"../../blog/instagram-story-size/\">Instagram Story and Reel size guide</a>.",
        "<b>Instagram Stories:</b> Meta's ads guide gives 9:16, the full-screen vertical shape. The calculator adds a Stories line when your size is 9:16.",
        "<b>Instagram feed photos:</b> Instagram Help says photos between 1.91:1 and 4:5 keep their shape; other shapes are cropped. At 1080 pixels wide that is a height between 566 and 1,350 pixels.",
        "<b>YouTube thumbnails:</b> a thumbnail is a 16:9 image too; YouTube Help recommends 3840 x 2160. See the <a href=\"../../blog/youtube-thumbnail-size/\">YouTube thumbnail size guide</a>, or preview one with the <a href=\"../youtube-thumbnail-tester/\">thumbnail tester</a>.",
      ],
    },
    {
      h: "What does the aspect ratio calculator not do?",
      p: ["The aspect ratio calculator works out sizes only; it does not change any file:"],
      list: [
        "<b>No cropping or resizing.</b> It tells you the size to export at; your editor or camera app does the resizing.",
        "<b>No file checks.</b> It does not check frame rate, file size or the minimum resolution a platform needs.",
        "<b>Platform checks for YouTube and Instagram only.</b> For other platforms, compare the ratio with that platform's own help pages.",
        "<b>Exact ratios, not marketing names.</b> A size sold under a rounded name, such as 21:9, may show its exact ratio instead.",
      ],
    },
  ],
  faq: [
    ["What aspect ratio is 1920 x 1080?", "16:9. Both sides divide by 120: 1920 / 120 = 16 and 1080 / 120 = 9."],
    ["How do I calculate the height for a 16:9 width?", "Multiply the width by 9 and divide by 16. For 1280 pixels wide that is 720 pixels high."],
    ["What is the aspect ratio for YouTube Shorts?", "YouTube Shorts are vertical or square. 9:16, for example 1080 x 1920, fills a phone screen. YouTube's player adapts to vertical video, so you do not need to add bars."],
    ["What aspect ratio is 1080 x 1350?", "4:5. Both sides divide by 270: 1080 / 270 = 4 and 1350 / 270 = 5. It is the tallest shape Instagram Help says a feed photo can have without being cropped."],
    ["Why is 854 x 480 not exactly 16:9?", "Because 480 x 16 / 9 is 853.33, which is not a whole number. 854 is the nearest even width, and it is the size YouTube Help lists for 480p. The calculator shows it as 427:240, about 16:9."],
    ["Why round video sizes to even numbers?", "Most video encoders need even widths and heights, so the calculator rounds the side it works out to an even number of pixels."],
    ["Does the aspect ratio calculator resize my file?", "No. It works out the new width or height that keeps the shape. Export the file at that size in your editor."],
  ],
};
