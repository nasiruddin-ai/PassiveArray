// Long-form guide for /jpg-to-pdf/.
// Every behaviour and number here matches jpg-to-pdf/index.html (the PDF is built in the browser).
module.exports = {
  seoTitle: "JPG to PDF Converter: Free, No Upload | Passive Array",
  seoDescription: "Free JPG to PDF converter that works in your browser, so photos are never uploaded. Merge images into one PDF, reorder, rotate, pick A4, Letter or fit.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the JPG to PDF Converter do?",
      p: ["The JPG to PDF Converter is a free Passive Array tool, with no sign-up and no watermark, that turns images into a PDF inside your web browser. It accepts JPG, PNG, WebP, GIF and BMP files and gives you:"],
      list: [
        "<b>One PDF or one PDF per image.</b> Merge all images into a single file, or download a separate PDF for each.",
        "<b>Page order you control.</b> Drag thumbnails or use the arrow buttons; each image becomes one page.",
        "<b>Quarter-turn rotation</b> for any image, and a remove button for the ones you do not want.",
        "<b>Page size:</b> Fit image, A4 or US Letter, with Auto, Portrait or Landscape orientation.",
        "<b>Margin:</b> None, Small (about 1 cm) or Big (about 2 cm).",
      ],
      after: ["The download is a standard PDF (version 1.4) with one image per page, so it opens in any PDF reader, browser or phone."],
    },
    {
      h: "How do you convert JPG to PDF?",
      p: ["To convert JPG to PDF with the JPG to PDF Converter, add the images, set the order and page options, then convert:"],
      ordered: true,
      list: [
        "Click <b>Select JPG images</b>, or drag images anywhere onto the page. JPG, PNG, WebP, GIF and BMP all work.",
        "Put the pages in order. Drag one thumbnail onto another, or use the arrows. The number in the corner of each thumbnail is its page number.",
        "Rotate any image a quarter turn with the rotate button, and remove any you do not want.",
        "Pick a page orientation, a page size and a margin under <b>Image to PDF options</b>.",
        "Leave <b>Merge all images in one PDF</b> ticked for a single file, or untick it to get one PDF per image.",
        "Click <b>Convert to PDF</b>. The file downloads straight away, and the status line shows its size.",
      ],
      after: ["A merged file takes the image's name when there is only one image, and is called images-to-pdf.pdf when there are several. If you chose one PDF per image and only one file appears, your browser is blocking multiple downloads; allow them for this page."],
    },
    {
      h: "Does the JPG to PDF Converter upload my images?",
      p: [
        "No. The JPG to PDF Converter reads your images and writes the PDF with code that runs in your browser, then saves the file to your downloads folder. The images are not sent to Passive Array or to any other server, so there is no server copy to delete afterwards.",
        "That makes the converter a sensible choice for a scanned ID, a signed form, a receipt or anything else you would rather not hand to a stranger's server. Many free online converters upload files to their servers and delete them later. You can test the Passive Array converter yourself: once the page has loaded, switch off your internet connection, and a conversion still works.",
      ],
    },
    {
      h: "Which page size, orientation and margin should you choose?",
      p: ["Choose A4 or US Letter with a small margin for printing, and Fit image with no margin for reading on a screen. The options do this:"],
      table: {
        head: ["Option", "Choice", "What it does"],
        rows: [
          ["Page size", "Fit image", "Each page is the size of its image at 96 pixels per inch, so nothing is cropped or scaled. A 4032 x 3024 pixel phone photo makes a page 42 x 31.5 inches."],
          ["Page size", "A4", "Every page is 210 x 297 mm, and each image is scaled to fit and centred on it."],
          ["Page size", "US Letter", "Every page is 8.5 x 11 inches, and each image is scaled to fit and centred on it."],
          ["Orientation", "Auto, Portrait, Landscape", "Auto turns an A4 or Letter page sideways when its image is wider than it is tall. Fit image pages always follow the image's shape."],
          ["Margin", "None, Small, Big", "White space around the image: none, 28 points (about 1 cm) or 56 points (about 2 cm). With Fit image, the margin is added around the image, so the page grows."],
        ],
      },
      after: [
        "<b>For printing,</b> A4 or US Letter with a small margin works best. Most printers cannot print to the very edge of the paper, and a fixed paper size prints predictably.",
        "<b>For a screen,</b> Fit image is cleaner, because there are no white bands. A large Fit image page does not lower quality; PDF readers zoom to fit the window.",
      ],
    },
    {
      h: "Does converting JPG to PDF reduce quality?",
      p: [
        "Converting a standard JPG to PDF with the JPG to PDF Converter does not reduce quality. The PDF format can store JPEG data unchanged (the DCTDecode filter in the PDF standard), so the converter copies colour (RGB) and greyscale JPG files into the PDF byte for byte, with no recompression.",
        "Three kinds of image are redrawn and saved as JPEG at a 92% quality setting instead, which can lose a little detail:",
      ],
      list: [
        "<b>PNG, WebP, GIF and BMP files,</b> because the converter stores every page as JPEG data. Transparent areas become white, and an animated GIF keeps one frame.",
        "<b>JPGs with a rotation flag,</b> which phones often add instead of turning the pixels. Redrawing them makes sure the page faces the right way.",
        "<b>JPGs in CMYK colour,</b> the format some print software saves.",
      ],
      after: ["Because original JPGs go in unchanged, a PDF made from JPGs ends up close to the combined size of the images."],
    },
    {
      h: "Can the JPG to PDF Converter open HEIC, TIFF or PNG files?",
      p: ["The JPG to PDF Converter opens any image format your browser can decode, so PNG, WebP, GIF and BMP work everywhere, while HEIC and TIFF depend on the browser:"],
      table: {
        head: ["Format", "What happens"],
        rows: [
          ["JPG (colour or greyscale, no rotation flag)", "Copied into the PDF unchanged."],
          ["JPG with a rotation flag, or in CMYK", "Redrawn the right way up and saved as JPEG at 92% quality."],
          ["PNG, WebP, GIF, BMP", "Redrawn and saved as JPEG at 92% quality; transparency turns white."],
          ["HEIC (iPhone photos)", "Chrome, Edge and Firefox cannot decode HEIC, so the converter cannot read the file and skips it, usually with a \"Could not read\" message. Safari 17 and later can decode HEIC, so in Safari a HEIC photo should be redrawn as JPEG like a PNG."],
          ["TIFF", "Most browsers cannot decode TIFF, so the file is skipped in the same way."],
        ],
      },
      after: ["To get JPG photos from an iPhone instead of HEIC, Apple's support page on HEIF media says to open Settings, Camera, Formats and choose <b>Most Compatible</b>. Photos already taken in HEIC can be exported as JPG from a photo app before you add them."],
    },
    {
      h: "How do you make the PDF smaller?",
      p: [
        "To make the PDF smaller, shrink the images before you convert them. The JPG to PDF Converter copies original JPGs in unchanged and does not compress, so the PDF is about as large as the images you add.",
        "A dozen full-resolution phone photos can make a file too large to email: Gmail, for example, accepts attachments up to 25 MB in total per message. Most phones and photo apps can export a smaller copy of a photo, and a document photo rarely needs more pixels than a printed page shows. Convert the smaller copies, and check the file size the converter shows when it finishes.",
      ],
    },
    {
      h: "What can the JPG to PDF Converter not do?",
      p: ["The JPG to PDF Converter places images on pages and nothing more, so these jobs need another tool:"],
      list: [
        "<b>Searchable text.</b> The converter does not run text recognition (OCR), so words in a scanned page cannot be searched, selected or copied in the PDF.",
        "<b>Compression.</b> The converter has no quality or file size setting; shrink the images first.",
        "<b>Several images on one page.</b> Each image always gets its own page.",
        "<b>Passwords and editing.</b> The converter cannot lock, sign or edit an existing PDF.",
        "<b>Very large batches on older devices.</b> Your device does all the work, so a large batch can be slow or run out of memory. Convert it in two or three parts.",
      ],
    },
  ],
  faq: [
    ["Is the JPG to PDF Converter free?", "Yes. There is no sign-up, no watermark and no limit on the number of conversions. Because the work happens on your own device, there is nothing to meter."],
    ["Can I combine several JPGs into one PDF?", "Yes. Add all the images, put them in order, keep Merge all images in one PDF ticked and click Convert to PDF. Each image becomes one page."],
    ["Does the JPG to PDF Converter work on a phone?", "Yes. Tap Select JPG images to pick photos from your gallery. Very large batches may be slow on older phones, because the phone does all the work."],
    ["Is there a limit on the number of images?", "There is no fixed limit. The practical limit is your device's memory. If a very large batch fails, convert it in two or three parts."],
    ["Why can't I add my HEIC or TIFF photos?", "Chrome, Edge and Firefox cannot decode HEIC, and most browsers cannot decode TIFF, so the converter cannot read those files. Convert them to JPG with your phone or a photo app first, or set an iPhone's camera to Most Compatible so new photos are saved as JPG."],
    ["Will my PDF pages be the right way up?", "Yes. Phone photos that carry a rotation flag are redrawn the right way up. If one still faces the wrong way, use the rotate button on its thumbnail before converting."],
    ["Can I convert PNG to PDF with this tool?", "Yes. PNG, WebP, GIF and BMP are all accepted. They are saved as JPEG at 92% quality inside the PDF, and any transparent areas turn white."],
    ["Can I search or copy the text in the PDF?", "No. The PDF holds your images as pictures, and the converter does not run text recognition (OCR), so text in a photographed document cannot be searched or copied."],
  ],
};
