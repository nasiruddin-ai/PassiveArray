// Long-form guide for /creator-tools/video-bitrate-calculator/. Matches COMPUTE["video-bitrate-calculator"]:
// YouTube Help 1722171 bitrate tables (SDR/HDR, standard/high frame rate); average bitrate = size x 8 / seconds.
module.exports = {
  seoTitle: "Video Bitrate Calculator with YouTube's Recommended Bitrates | Passive Array",
  seoDescription: "Free video bitrate calculator. See YouTube's recommended upload bitrate for 4K, 1440p, 1080p and 720p in SDR or HDR, and work out any file's real bitrate.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the video bitrate calculator show?",
      p: ["The Passive Array video bitrate calculator is a free tool, with no sign-up, that shows the upload bitrate YouTube recommends for any resolution from 360p to 8K, at a standard or high frame rate, in SDR or HDR. It also works out the real average bitrate of a video you have already exported, from the file's size and length, and says how far that is from YouTube's figure."],
      after: ["The result lists the recommended video bitrate, the file size each minute takes at that bitrate, YouTube's 384 kbps audio recommendation for stereo, and the full SDR and HDR table with your row in bold. You type the file's size and length; no video is uploaded."],
    },
    {
      h: "How do you use the bitrate calculator?",
      ordered: true,
      list: [
        "Pick the resolution, the frame rate (24, 25 or 30 fps, or 48, 50 or 60 fps) and SDR or HDR.",
        "Read YouTube's recommended video bitrate for that combination, and the file size each minute takes.",
        "To check a file you already exported, add its size in MB or GB and its length as minutes:seconds or hours:minutes:seconds. The calculator works out its average bitrate and says whether it is below, within or above YouTube's figure.",
      ],
    },
    {
      h: "What bitrate does YouTube recommend for each resolution?",
      p: ["YouTube recommends 8 Mbps for 1080p SDR uploads at 24, 25 or 30 fps and 35 to 45 Mbps for 4K, with higher figures for 48 to 60 fps and for HDR, according to YouTube Help's recommended upload encoding settings (checked December 2026). Standard frame rate means 24, 25 or 30 fps; high frame rate means 48, 50 or 60 fps."],
      table: {
        head: ["Resolution", "SDR, standard", "SDR, high", "HDR, standard", "HDR, high"],
        rows: [
          ["8K", "80 to 160 Mbps", "120 to 240 Mbps", "100 to 200 Mbps", "150 to 300 Mbps"],
          ["2160p (4K)", "35 to 45 Mbps", "53 to 68 Mbps", "44 to 56 Mbps", "66 to 85 Mbps"],
          ["1440p (2K)", "16 Mbps", "24 Mbps", "20 Mbps", "30 Mbps"],
          ["1080p", "8 Mbps", "12 Mbps", "10 Mbps", "15 Mbps"],
          ["720p", "5 Mbps", "7.5 Mbps", "6.5 Mbps", "9.5 Mbps"],
          ["480p", "2.5 Mbps", "4 Mbps", "Not supported", "Not supported"],
          ["360p", "1 Mbps", "1.5 Mbps", "Not supported", "Not supported"],
        ],
      },
      after: ["For audio, YouTube Help recommends 128 kbps for mono, 384 kbps for stereo and 512 kbps for 5.1. The full settings, including the MP4 container, the H.264 codec and colour space, are in our guide to <a href=\"../../blog/youtube-upload-settings/\">YouTube's recommended upload settings</a>."],
    },
    {
      h: "How is a video file's average bitrate worked out?",
      p: [
        "A video file's average bitrate is its size in bits divided by its length in seconds. A 1.2 GB file that runs 10 minutes is 1,200,000,000 x 8 / 600 = 16 Mbps.",
        "Worked example: a 10-minute 1080p export at 30 fps that is 450 MB has an average bitrate of 6 Mbps. YouTube recommends 8 Mbps for 1080p SDR at that frame rate, so the calculator reports the file as 25% below the recommendation.",
      ],
      after: ["The average includes the audio track and the container, so it reads a little higher than the video bitrate your editor shows: 384 kbps of stereo audio adds about 0.4 Mbps. Most exports use a variable bitrate, so some scenes run higher and some lower than the average."],
    },
    {
      h: "Is a higher bitrate always better for YouTube?",
      p: ["No. YouTube Help calls its figures recommendations for uploads, and for variable bitrate encoding says no bitrate limit is required. A bitrate far above the recommendation makes a bigger file that takes longer to upload; a bitrate far below it gives YouTube less detail to work with."],
      after: ["The recommended figure for your resolution, frame rate and dynamic range is a sensible target. Check the size it produces with the <a href=\"../video-file-size-calculator/\">video file size calculator</a>."],
    },
    {
      h: "How do you choose a bitrate for a YouTube upload?",
      list: [
        "<b>Upload in the frame rate you recorded.</b> YouTube Help says content should be encoded and uploaded in the same frame rate it was recorded.",
        "<b>Match the resolution and frame rate row.</b> 60 fps needs the high frame rate column, which is about 1.5 times the standard one (12 Mbps instead of 8 Mbps at 1080p).",
        "<b>Use 720p or higher for HDR.</b> YouTube Help lists HDR at 480p and 360p as not supported.",
        "<b>Check the file size.</b> Bitrate decides how big the file is. The <a href=\"../video-file-size-calculator/\">file size calculator</a> shows whether a long video fits YouTube's limit of 256 GB or 12 hours.",
      ],
    },
    {
      h: "What does the bitrate calculator not check?",
      list: [
        "<b>Live streaming.</b> The figures are YouTube's recommendations for uploaded videos. YouTube Live has its own encoder settings.",
        "<b>Other platforms.</b> The calculator uses YouTube Help's tables only. Other video platforms set their own upload guidance.",
        "<b>Codec.</b> The table follows YouTube's SDR recommendations, which name H.264. The calculator does not read your file, so it cannot tell which codec you used.",
        "<b>Video alone.</b> A file's average bitrate includes audio, so it reads slightly above the video-only figure it is compared with.",
      ],
    },
  ],
  faq: [
    ["What bitrate should I use for YouTube 1080p?", "YouTube Help recommends 8 Mbps for 1080p SDR at 24, 25 or 30 fps, and 12 Mbps at 48, 50 or 60 fps. For HDR it is 10 and 15 Mbps."],
    ["What bitrate does YouTube recommend for 4K?", "35 to 45 Mbps for 2160p SDR at standard frame rates and 53 to 68 Mbps at high frame rates. For HDR, 44 to 56 Mbps and 66 to 85 Mbps."],
    ["How do I find a video's bitrate?", "Divide the file size in bits by its length in seconds. Enter the size and length in the calculator and it does this for you, in Mbps."],
    ["Can I upload HDR at 480p?", "No. YouTube Help lists HDR uploads at 480p and 360p as not supported."],
    ["Is a higher bitrate always better for YouTube?", "No. YouTube Help gives these figures as recommendations for uploads, not limits. A higher bitrate makes a bigger file that takes longer to upload, so the recommended figure is a sensible target."],
    ["What audio bitrate does YouTube recommend?", "YouTube Help recommends 128 kbps for mono, 384 kbps for stereo and 512 kbps for 5.1 surround."],
    ["Does the calculator work for live streaming?", "No. It uses YouTube's recommended bitrates for uploaded videos. YouTube Live publishes separate encoder settings."],
  ],
};
