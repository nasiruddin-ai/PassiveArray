// Long-form guide for /creator-tools/youtube-thumbnail-downloader/. Merged into tools.js by build-tools.js.
// Matches COMPUTE["youtube-thumbnail-downloader"] and videoIdFrom() in public/shared.js: five sizes from
// https://i.ytimg.com/vi/<id>/<name>.jpg (maxresdefault 1280x720, sddefault 640x480, hqdefault 480x360,
// mqdefault 320x180, default 120x90). No API call; the ID is read from the link in the browser.
// Checked 2026-12-23: a missing size answers 404 with a 120x90 grey placeholder (jNQXAC9IVRw has only hq/mq/default).
module.exports = {
  seoTitle: "YouTube Thumbnail Downloader: Every Size, Free | Passive Array",
  seoDescription: "Free YouTube thumbnail downloader, no sign-up. Paste a video link to preview and save its thumbnail in all five sizes YouTube stores, up to 1280 x 720.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube thumbnail downloader show?",
      p: ["The Passive Array YouTube thumbnail downloader is a free tool, with no sign-up, that shows every public thumbnail file YouTube stores for a video, from 1280 x 720 down to 120 x 90, each with a preview and a direct link to the full-size image. The result has three parts:"],
      list: [
        "<b>The video ID</b> read from your link, with a link to open the video on YouTube.",
        "<b>A table of the five sizes</b>: name, preview, dimensions and an <b>Open full size</b> link for each.",
        "<b>A note on availability</b> for each size, because the largest files do not exist for every video.",
      ],
      after: ["Nothing is uploaded and no API is used. The tool reads the video ID from your link in your browser and builds the public addresses where YouTube already stores the images, which is why it is instant and works on any public video."],
    },
    {
      h: "How do you download a YouTube thumbnail?",
      ordered: true,
      list: [
        "Copy the video link. Watch links, youtu.be short links, Shorts links, embed links and live links all work, and so does the 11-character video ID on its own.",
        "Paste it into the box above and press the button. No login is needed.",
        "Right-click the preview of the size you want and choose \"Save image as\", or click <b>Open full size</b> and save the image from the new tab.",
      ],
      after: ["Every file is a JPG. For the sharpest copy, save the largest size that shows a real image rather than a grey placeholder."],
    },
    {
      h: "What YouTube thumbnail sizes can you download?",
      p: ["YouTube stores five fixed sizes of every video's thumbnail as JPG files, and the downloader shows all five:"],
      table: {
        head: ["Size", "File name", "Dimensions", "Availability"],
        rows: [
          ["Maximum", "maxresdefault.jpg", "1280 x 720", "Only if the video has a thumbnail this large"],
          ["Standard", "sddefault.jpg", "640 x 480", "Most videos; missing on some very old ones"],
          ["High", "hqdefault.jpg", "480 x 360", "Always"],
          ["Medium", "mqdefault.jpg", "320 x 180", "Always"],
          ["Small", "default.jpg", "120 x 90", "Always"],
        ],
      },
      after: [
        "Each file lives at an address like <b>i.ytimg.com/vi/VIDEO_ID/hqdefault.jpg</b>. The Maximum and Medium sizes are 16:9 widescreen. Standard, High and Small use the older 4:3 shape, so a normal widescreen thumbnail shows black bars above and below in those sizes.",
      ],
    },
    {
      h: "Why is the HD thumbnail missing for some videos?",
      p: [
        "The 1280 x 720 Maximum file is missing when YouTube never had a thumbnail that large for the video, which is common for old videos and for videos whose thumbnail was uploaded smaller. A missing size shows \"Not available for this video\" or a small grey placeholder instead of the image.",
        "A check on December 23, 2026 shows the difference. \"Me at the zoo\", the first video uploaded to YouTube in 2005 (ID jNQXAC9IVRw), had only the High, Medium and Small files; the Maximum and Standard addresses returned a 404 error with a 120 x 90 grey placeholder. Rick Astley's official \"Never Gonna Give You Up\" video (ID dQw4w9WgXcQ) had all five, with the Maximum file at a full 1280 x 720.",
        "If the Maximum size is missing, Standard (640 x 480) is the sharpest file left, with black bars. For a quick look at how the thumbnail reads at the size viewers see in a feed, Medium (320 x 180) is the most realistic.",
      ],
    },
    {
      h: "Can you download a YouTube thumbnail in 4K?",
      p: [
        "No. The largest public thumbnail file YouTube serves for a video is 1280 x 720, even though <a href=\"https://support.google.com/youtube/answer/72431\" target=\"_blank\" rel=\"noopener\">YouTube Help</a> now recommends uploading custom thumbnails at 3840 x 2160 (checked December 2026). The downloader only fetches the five public files, so it cannot give you a creator's original 4K upload.",
        "For your own thumbnails, keep the original design file. The rules for uploading are in <a href=\"../../blog/youtube-thumbnail-size/\">YouTube thumbnail size</a>.",
      ],
    },
    {
      h: "Can you use someone else's YouTube thumbnail?",
      p: [
        "You can download someone else's YouTube thumbnail to study it, but not reuse it as your own, because thumbnails belong to the creators who made them. Studying is comparing designs, checking how text reads at small sizes, or keeping a swipe file of what works in your niche. Re-uploading a thumbnail as your own, or putting it in your own video, ad or product, can be copyright infringement, and YouTube can remove content that copies someone else's work.",
        "If you want to show another channel's thumbnail, for example in a review or a breakdown of your niche, ask the creator or check whether your use is allowed where you live. When in doubt, link to the video instead. This is general information, not legal advice.",
      ],
    },
    {
      h: "How do you use competitor thumbnails to improve your own?",
      p: ["Competitor thumbnails show what earns clicks in your niche. Download a few top performers and compare them side by side:"],
      list: [
        "<b>Shrink them.</b> Look at the Medium size. If you cannot read the text or tell what is happening, viewers on phones cannot either.",
        "<b>Count the elements.</b> Strong thumbnails usually have one subject, one idea and very few words.",
        "<b>Read them with the title.</b> The two should add to each other, not repeat the same words. Score your own title with the <a href=\"../youtube-title-analyzer/\">title analyzer</a>.",
        "<b>Check the channel behind it.</b> A great thumbnail on a huge channel proves less than a decent one on a small channel that broke out. Look the channel up with the <a href=\"../youtube-subscriber-count-checker/\">subscriber count checker</a> or the <a href=\"../youtube-channel-quality-checker/\">channel quality checker</a>.",
        "<b>Test yours the same way.</b> Run your own design through the <a href=\"../youtube-thumbnail-tester/\">thumbnail tester</a> to see it at feed size in light and dark mode next to the ones you downloaded.",
      ],
      after: ["To find videos doing far better than their channel's usual, browse the <a href=\"../../research/outliers/\">outlier feed</a>. Study the pattern, then design your own."],
    },
  ],
  faq: [
    ["How do I get the HD version of a YouTube thumbnail?", "Use the Maximum size (1280 x 720). If it shows as not available or as a grey placeholder, YouTube has no file that large for the video, and Standard (640 x 480) is the biggest version that exists."],
    ["Does it work with YouTube Shorts?", "Yes. Paste the Shorts link and the downloader reads the video ID from it like any other link. The five files keep their fixed landscape and 4:3 shapes, so a vertical Short's cover can appear with bars or cropped."],
    ["Why do some thumbnails have black bars?", "The Standard, High and Small sizes use the older 4:3 shape. A widescreen thumbnail is fitted inside that shape, which leaves bars above and below. The Maximum and Medium sizes are widescreen."],
    ["Can I use a downloaded thumbnail on my own video?", "No. Thumbnails belong to their creators. Use them for reference and study, not as your own artwork. Make your own thumbnail and use others only for ideas."],
    ["Do I need the YouTube API or an account?", "No. YouTube stores every thumbnail at a public address based on the video ID. The downloader works those addresses out and shows you the images directly."],
    ["Can I download thumbnails from private or deleted videos?", "Usually not. The downloader can only show images that YouTube still serves publicly. If a preview does not load, that size is not available for that video."],
    ["What size should my own YouTube thumbnail be?", "YouTube Help recommends 3840 x 2160 pixels at 16:9, at least 640 pixels wide, as a JPG or PNG of up to 50 MB (checked December 2026). 1280 x 720 is still accepted and is large enough for YouTube to store the Maximum file. <a href=\"../../blog/youtube-thumbnail-size/\">YouTube thumbnail size</a> has the full rules."],
  ],
};
