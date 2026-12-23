// Long-form guide for /creator-tools/video-file-size-calculator/. Matches COMPUTE["video-file-size-calculator"]:
// size = (video + audio bitrate) x seconds / 8; limits from YouTube Help 71673 (256 GB or 12 hours, 15 minutes unverified).
module.exports = {
  seoTitle: "Video File Size Calculator: Size from Bitrate and Length | Passive Array",
  seoDescription: "Free video file size calculator. Get the size of any video in MB and GB from its bitrate and length, and check it against YouTube's 256 GB and 12-hour limit.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the video file size calculator show?",
      p: ["The Passive Array video file size calculator is a free tool, with no sign-up, that estimates how big a video file will be from its video bitrate, audio bitrate and length. It shows the size in MB or GB, the size as Windows shows it, the size per minute and per hour, the total bitrate, and whether the file fits YouTube's upload limit of 256 GB or 12 hours."],
      after: ["A second table shows the same length at YouTube's recommended SDR bitrates for 4K, 1440p, 1080p and 720p, so you can see what moving up or down a resolution costs in storage and upload time. A video longer than 15 minutes also gets a reminder that YouTube needs a verified account for it."],
    },
    {
      h: "How do you calculate a video's file size?",
      p: ["A video's file size in bytes is its total bitrate (video plus audio) in bits per second, times its length in seconds, divided by 8. Ten minutes at 8 Mbps video and 384 kbps stereo audio is 8,384,000 bits a second x 600 / 8 = about 629 MB."],
      ordered: true,
      list: [
        "Enter the video bitrate in Mbps, from your editor's export settings.",
        "Choose the audio bitrate: YouTube's recommendations of 128 kbps mono, 384 kbps stereo or 512 kbps 5.1, or 192 kbps, 320 kbps or no audio.",
        "Type the length as minutes:seconds (10:00) or hours:minutes:seconds (1:02:15).",
        "Read the size, the size per minute and per hour, and whether the file fits YouTube's upload limits.",
      ],
    },
    {
      h: "How big is a video at YouTube's recommended bitrates?",
      p: ["A 10-minute 1080p video at YouTube's recommended 8 Mbps with 384 kbps stereo audio is about 629 MB, and an hour of it is about 3.77 GB. The table uses YouTube Help's recommended SDR bitrates at 24, 25 or 30 fps (checked December 2026) plus 384 kbps stereo audio:"],
      table: {
        head: ["Resolution", "YouTube's recommended bitrate", "10 minutes", "1 hour"],
        rows: [
          ["2160p (4K)", "35 to 45 Mbps", "2.65 to 3.4 GB", "15.92 to 20.42 GB"],
          ["1440p (2K)", "16 Mbps", "1.23 GB", "7.37 GB"],
          ["1080p", "8 Mbps", "629 MB", "3.77 GB"],
          ["720p", "5 Mbps", "404 MB", "2.42 GB"],
        ],
      },
      after: ["The calculator's own table works out 4K at the top of YouTube's range, 45 Mbps. At 48 to 60 fps YouTube recommends about 1.5 times these bitrates, so the files are about 1.5 times as big; the <a href=\"../video-bitrate-calculator/\">video bitrate calculator</a> has every row. For the shape of the frame, use the <a href=\"../aspect-ratio-calculator/\">aspect ratio calculator</a>."],
    },
    {
      h: "Why does the file look smaller in Windows?",
      p: [
        "Windows File Explorer looks smaller because it counts a gigabyte as 1,073,741,824 bytes and a megabyte as 1,048,576 bytes, while the calculator, storage makers and YouTube count 1 GB as 1,000,000,000 bytes and 1 MB as 1,000,000. The same file shows about 7% smaller in GB and about 5% smaller in MB: the 629 MB example appears as 599.7 MB. The calculator shows both figures.",
        "Real files also vary a little from the estimate, because most exports use a variable bitrate and the container adds a small amount.",
      ],
    },
    {
      h: "What are YouTube's upload limits?",
      p: ["YouTube's largest upload is 256 GB or 12 hours, whichever is less, according to YouTube Help (checked December 2026). Videos longer than 15 minutes need a verified account:"],
      table: {
        head: ["Limit", "From YouTube Help"],
        rows: [
          ["Largest file", "\"The maximum file size you can upload is 256 GB or 12 hours, whichever is less.\""],
          ["Default length", "\"By default, you can upload videos that are up to 15 minutes long.\""],
          ["Longer videos", "\"Verified accounts can upload videos longer than 15 minutes.\" Verification uses a code sent by text message or an automated voice call."],
        ],
      },
      after: ["The calculator flags a video longer than 12 hours or larger than 256 GB as not fitting, and adds the verified-account reminder for anything over 15 minutes."],
    },
    {
      h: "How do you make a video file smaller for YouTube?",
      p: ["To make a video file smaller, lower its bitrate, its resolution or its frame rate. For a file over 256 GB, YouTube Help suggests compressing it in video editing software and using the H.264 codec to reduce the file size while keeping the quality for YouTube."],
      after: ["Bringing the bitrate down to YouTube's recommendation, shown in the <a href=\"../video-bitrate-calculator/\">bitrate calculator</a>, is the simplest way to do that: an hour of 1080p at 8 Mbps is about 3.77 GB, against about 20 GB at 45 Mbps."],
    },
    {
      h: "What does the file size calculator not account for?",
      list: [
        "<b>Variable bitrate.</b> Most encoders change the bitrate with the footage, so a real file lands a little above or below the estimate.",
        "<b>The container.</b> MP4 and other containers add a small amount of data on top of the video and audio.",
        "<b>Other platforms' limits.</b> The fit check uses YouTube's 256 GB and 12-hour limit only.",
      ],
    },
  ],
  faq: [
    ["How big is a 10-minute 1080p video?", "At YouTube's recommended 8 Mbps for 1080p and 384 kbps stereo audio, about 629 MB. Your file will differ with the bitrate your editor uses."],
    ["How big is a 1-hour 4K video?", "At YouTube's recommended 35 to 45 Mbps for 4K at standard frame rates, plus 384 kbps stereo audio, about 15.9 to 20.4 GB. At 60 fps YouTube recommends 53 to 68 Mbps, about 24 to 30.8 GB an hour."],
    ["How much space does one minute of 1080p video take?", "About 62.9 MB at YouTube's recommended 8 Mbps with 384 kbps stereo audio."],
    ["What is the largest video I can upload to YouTube?", "YouTube Help: 256 GB or 12 hours, whichever is less. Videos longer than 15 minutes need a verified account."],
    ["Why is my exported file a different size from the calculator?", "Most encoders use a variable bitrate that changes with the footage, the container adds a little, and Windows shows sizes in binary units, about 5% to 7% smaller."],
    ["How do I make a video file smaller?", "Lower the bitrate, the resolution or the frame rate. YouTube Help suggests the H.264 codec to compress a file while keeping quality for YouTube."],
  ],
};
