// Long-form guide for /serp-snippet-preview/.
// Describes only what the tool does (creator-tools/public/seo-tools.js, "SERP snippet preview"): in-browser preview,
// Arial pixel measurement, 600 px title (20 px), 920 px desktop and 680 px mobile description (14 px), 690 px mobile title (18 px).
module.exports = {
  seoTitle: "SERP Snippet Preview: Title and Meta Length | Passive Array",
  seoDescription: "Free SERP snippet preview: see your title and meta description as Google shows them on desktop and mobile, with pixel widths and cut warnings.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the SERP Snippet Preview show?",
      p: ["The SERP Snippet Preview is a free Passive Array tool, with no sign-up, that draws your title and meta description as a Google search result on desktop and mobile, measured in pixels the way Google cuts them. The preview updates as you type and shows:"],
      list: [
        "<b>A desktop and a mobile result,</b> side by side.",
        "<b>The URL as a breadcrumb:</b> the domain, then each part of the path separated by ›.",
        "<b>The title and description cut with ...</b> at the point where they run out of room on that screen.",
        "<b>Your focus keyword in bold</b> in the description, the way Google often highlights searched words. Words of 3 letters or more are bolded.",
        "<b>Character counts and pixel widths,</b> each with a bar that shows how much of the space is used.",
        "<b>A list of checks</b> below the preview, each marked pass, warning, fail or information.",
      ],
      after: ["Everything runs in your browser and nothing you type is sent anywhere. The one exception is the <b>Fetch from URL</b> button, which reads the page's live title and description through the <a href=\"/meta-tag-checker/\">meta tag checker</a> and drops them into the boxes so you can edit what is already published."],
    },
    {
      h: "How do you preview a Google search snippet?",
      p: ["To preview a Google snippet, give the SERP Snippet Preview the page's address, title and description, then read the meters and checks:"],
      ordered: true,
      list: [
        "Type the page URL. It sets the site name and breadcrumb line. Press <b>Fetch from URL</b> to load the live title and description, or skip it for a page that is not published yet.",
        "Type or edit the title and the meta description.",
        "Add a focus keyword if you have one. The checks say whether it appears in the title (and whether within the first 20 characters) and in the description.",
        "Read the two meters. A red bar means the text is wider than the limit; an amber bar means it is shorter than the minimum (30 characters for a title, 70 for a description).",
        "Edit until the title fits and the mobile description still makes its point before the ...",
      ],
      after: ["The Meta Tag Checker's <b>Preview in Google</b> button opens this page with the URL, title and description already filled in. The values travel in that link, so it opens the same starting preview for anyone; edits you make afterwards are not added to the link."],
    },
    {
      h: "What length limits does the SERP Snippet Preview use?",
      p: ["The SERP Snippet Preview measures each line with the Arial font at a fixed size and compares the width with these limits, as of December 2026:"],
      table: {
        head: ["Element", "Screen", "Font size", "Width limit", "What happens past it"],
        rows: [
          ["Title", "Desktop", "20 px Arial", "600 px", "Fail: the title is cut"],
          ["Title", "Mobile", "18 px Arial", "690 px", "The title is cut in the mobile preview"],
          ["Meta description", "Desktop", "14 px Arial", "920 px", "Warning: the description is cut"],
          ["Meta description", "Mobile", "14 px Arial", "680 px", "Information: fits on desktop, cut on mobile"],
        ],
      },
      after: [
        "Two character checks sit beside the pixel checks: a title under 30 characters and a description under 70 characters each give a warning, because short tags waste the space. The checks also warn when the title and description are word-for-word the same.",
        "Google publishes no pixel limits. Its title link documentation says \"there's no limit on how long a title element can be\" but the title link \"is truncated in Google Search results as needed, typically to fit the device width\", and its snippet documentation says the same for descriptions. Treat the preview's widths as a close guide that Google can change, not a rule. A title that is a little too long is not penalised; it loses its last words to the ...",
      ],
    },
    {
      h: "Why does Google cut titles by pixel width, not character count?",
      p: [
        "Google cuts a title when it runs out of room on the screen, and room is measured in pixels, so two titles with the same number of characters can be cut at different points. Letters differ in width: a capital W takes several times the space of a lowercase i.",
        "Two titles measured in the SERP Snippet Preview show the gap. \"illuminating little tips for quiet kitchen gardens in july\" has 58 characters and is about 460 px wide at 20 px Arial, so it fits in 600 px with room to spare. \"WHY MOST WEBSITE MIGRATIONS LOSE TRAFFIC AND HOW TO STOP IT\" has 59 characters and is about 705 px wide, so the preview cuts it to \"WHY MOST WEBSITE MIGRATIONS LOSE TRAFFIC AND ...\". A character counter would pass both.",
      ],
      after: ["The SERP Snippet Preview still shows the character count as a quick check. When the count and the pixel bar disagree, trust the pixels."],
    },
    {
      h: "Example: the SERP Snippet Preview on its own page",
      p: ["This page's own title and description were run through the SERP Snippet Preview on 22 December 2026, and both failed its width checks:"],
      table: {
        head: ["Line", "Before", "Width", "Result", "After"],
        rows: [
          ["Title", "SERP Snippet Preview: Check Title and Meta Length | Passive Array (65 characters)", "About 611 px", "Cut to \"SERP Snippet Preview: Check Title and Meta Length | Passive ...\"", "SERP Snippet Preview: Title and Meta Length | Passive Array (59 characters, about 549 px, fits)"],
          ["Description", "160 characters, ending \"pixel widths, cut-off warnings and keyword bolding.\"", "About 1,016 px", "Cut on desktop after \"cut-off warnings\"", "142 characters, about 906 px, fits on desktop"],
        ],
      },
      after: ["The new title drops one word (\"Check\") and keeps the brand. The new description leads with what the page is, so even the mobile cut at 680 px keeps \"see your title and meta description as Google shows them\" before the ..."],
    },
    {
      h: "Why does Google show a different title or description than mine?",
      p: [
        "Google writes its own title or description when it judges another text describes the page better, so the tags you write are a strong suggestion, not a guarantee. The SERP Snippet Preview shows the snippet as written and cannot predict a rewrite.",
        "Descriptions are rewritten most. Google's snippet documentation says snippets \"are primarily created from the page content itself\" and that Google only sometimes uses the meta description, when it describes the page more accurately. The same page can show different descriptions for different searches.",
        "Titles are rewritten less often. Google's title link documentation lists the sources it can use, from the title tag and H1 to og:title, anchor text and WebSite structured data, and the common problems that lead to a rewrite: half-empty, obsolete or inaccurate titles, near-identical boilerplate across many pages, no clear main heading, a title in a different language or script from the page, and a repeated site name.",
      ],
    },
    {
      h: "How do you write a title and meta description people click?",
      ordered: true,
      list: [
        "<b>Lead with what the page is.</b> Put the main topic near the start of the title, where it cannot be cut.",
        "<b>Give every page its own title and description.</b> Google's snippet documentation says identical or similar descriptions on every page are not helpful in results.",
        "<b>Write the description as a promise the page keeps.</b> Say what the reader gets, and nothing the page does not have.",
        "<b>Use the focus keyword once, naturally.</b> Repeating it reads badly, and Google's title link documentation warns that keyword stuffing can make results look spammy.",
        "<b>Keep the brand short.</b> A site name at the end of the title is fine, but it uses pixels the topic might need.",
        "<b>Check mobile last.</b> Read the mobile description as it is cut. If the sentence stops before the point, move the point forward.",
      ],
    },
    {
      h: "What can't the SERP Snippet Preview show?",
      list: [
        "<b>Rewrites.</b> The preview shows your tags as written. Google may still pick other text, as described above.",
        "<b>The real site name and favicon.</b> The preview shows the first part of the domain with a capital letter and its first letter as the icon. Google's site names documentation says it takes the site name mainly from WebSite structured data on the home page, plus og:site_name, the title and headings.",
        "<b>Other result features.</b> Dates, star ratings, sitelinks, images and AI Overviews are not drawn.",
        "<b>Devices without Arial.</b> Widths are measured with Arial in your browser. On a device without Arial, the browser measures a substitute font and the widths shift.",
      ],
      after: ["Once the page is live, run it through the <a href=\"/meta-tag-checker/\">meta tag checker</a> to confirm the tags were saved as written, and add structured data with the <a href=\"/schema-markup-generator/\">schema markup generator</a> if the page qualifies for rich results."],
    },
  ],
  faq: [
    ["What is a SERP snippet?", "A SERP snippet is the block Google shows for a page in its search results: the site name and URL breadcrumb, a blue title link and a short description underneath. The SERP Snippet Preview draws that block for desktop and mobile."],
    ["How many characters can a Google title have?", "Google sets no character limit: its title link documentation says there is no limit on title length, and titles are cut to fit the device width. The SERP Snippet Preview uses 600 px at 20 px Arial on desktop, which fits about 50 to 60 characters of normal text and fewer in capitals."],
    ["How long should a meta description be?", "A meta description should say what the page offers before the point where it is cut. Google's snippet documentation says there is no length limit. The SERP Snippet Preview uses 920 px on desktop and 680 px on mobile at 14 px Arial, and warns when a description is under 70 characters."],
    ["Why is my title cut off in Google even though it is under 60 characters?", "Google cuts titles by pixel width, not characters. Wide letters such as W and M and words in capitals use more space: a 59-character title in capitals measures about 705 px, past the 600 px desktop limit. Paste the title into the SERP Snippet Preview to see the cut point."],
    ["Will Google use the title and description I write?", "Often, but not always. As of December 2026, Google's documentation says snippets are mainly created from the page content and only sometimes from the meta description, and titles are rewritten when they are inaccurate, boilerplate or half-empty. Accurate, page-specific tags are the most likely to be shown."],
    ["Does a better snippet improve my rankings?", "No tool can promise that. A clear title and description can earn more clicks on your result, but where the page ranks depends on many other things Google weighs."],
    ["Is the SERP Snippet Preview free and private?", "Yes, it is free with no sign-up. It runs in your browser and sends nothing anywhere unless you press Fetch from URL, which reads the page's live title and description through the Passive Array server."],
  ],
};
