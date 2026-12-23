// Long-form guide for /plagiarism-checker/.
// Every number here matches plagiarism-checker/index.html, plagiarism-checker/lib/plagiarism.js and the live
// function settings in api/pro.js ("plagiarism": 20 sentences per check unless MAX_QUERIES_PER_CHECK is set).
module.exports = {
  seoTitle: "Free Plagiarism Checker: Sentence by Sentence | Passive Array",
  seoDescription: "Check text for plagiarism free. Each sentence is searched as an exact phrase and marked plagiarized or unique, with its source. Or compare two texts directly.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the free Plagiarism Checker do?",
      p: ["The Plagiarism Checker is a free Passive Array tool, with no sign-up, that searches each sentence of your text on the web as an exact phrase and marks it Plagiarized or Unique, with a link to the page it matched. The tool has two modes, on the two tabs above:"],
      list: [
        "<b>Check against the web.</b> Paste up to 1,000 words, upload a .txt, .md, .docx or .pdf file, or paste a page address to pull its text. Each sentence is searched through Google's search API and marked Plagiarized or Unique, with a link to the best-matching page.",
        "<b>Compare two texts.</b> Paste two texts, and the tool marks every sentence of Text 1 that also appears in Text 2 and shows the closest sentence it matched. No web search is involved.",
      ],
      after: [
        "Both modes show a plagiarized percentage and a unique percentage, a sentence-by-sentence breakdown with a match score, and a <b>Download report</b> button that saves the result as a text file named plagiarism-report.txt.",
      ],
    },
    {
      h: "How do you check text for plagiarism with the Plagiarism Checker?",
      ordered: true,
      list: [
        "Open the <b>Check against the web</b> tab and paste your text, up to 1,000 words. The counter under the box shows the word count, and the Check Plagiarism button stays disabled above 1,000 words.",
        "Or click <b>Upload file</b> to load a .txt, .md, .docx or .pdf file, or paste a page address and click <b>Get text from URL</b>.",
        "Type your own domain in <b>Exclude a site</b> so your published copy does not match itself. When you pull text from a URL, the tool fills this box in for you.",
        "Click <b>Check Plagiarism</b>. Each sentence comes back marked Plagiarized, Unique, Too short or Not checked.",
        "Open the source link of each Plagiarized sentence, fix what needs fixing, and click <b>Download report</b> if you need a record.",
      ],
    },
    {
      h: "How does the web check decide that a sentence is plagiarized?",
      p: ["The web check flags a sentence as Plagiarized when a search result's snippet contains at least 60 percent of a 12-word phrase taken from that sentence. The check runs in five steps:"],
      ordered: true,
      list: [
        "Your text is split into sentences. Fragments of fewer than 4 words are joined to the sentence before them.",
        "Sentences with fewer than 5 words are marked Too short and not searched, because a phrase that short matches thousands of pages by chance.",
        "From each remaining sentence, a run of up to 12 words from its middle is searched as an exact phrase, in quotes, through Google's Custom Search JSON API. Each sentence searched uses one search.",
        "The top 5 results are compared with that phrase, using each result's title and snippet. Results from the site in Exclude a site are skipped. If a snippet contains the whole phrase, the match is 100 percent; if not, the match is the share of the phrase's three-word sequences that appear in the snippet.",
        "A sentence is marked Plagiarized when its best match reaches 60 percent, and the best-matching result becomes its source link. Below 60 percent, the sentence is marked Unique.",
      ],
      after: ["The match score is shown next to each label, for example \"Plagiarized · 85%\", so a 62 percent match and a 100 percent match are easy to tell apart."],
    },
    {
      h: "How is the plagiarism percentage calculated?",
      p: [
        "The plagiarized percentage is a share of words, not of sentences: the Plagiarism Checker divides the words in Plagiarized sentences by all the words in the sentences it checked, and rounds to a whole number. The unique percentage is 100 minus that figure.",
        "Example: a text has three checked sentences of 20, 10 and 10 words. Only the 20-word sentence is flagged. The result is 50 percent plagiarized (20 of 40 words), although only 1 of the 3 sentences matched.",
        "Sentences marked Too short or Not checked are left out of both numbers. Compare two texts uses the same word-based percentage.",
      ],
    },
    {
      h: "How does Compare two texts work?",
      p: [
        "Compare two texts checks every sentence of Text 1 against the whole of Text 2, with no web search, so it has no daily search allowance and no sentence limit. Both texts are broken into overlapping three-word sequences. For each sentence in Text 1, the Plagiarism Checker works out what share of its sequences also appear anywhere in Text 2.",
        "A sentence is flagged when 50 percent or more of its sequences are found in Text 2. Under each flagged sentence, the tool shows the sentence in Text 2 that overlaps it most, so the two can be read side by side.",
        "Compare two texts suits checking a student essay against a known source, a freelancer's draft against a competitor's article, or a rewrite against the original you gave a writer. Compare two texts finds shared wording only: a source text that was rewritten in new words will not be flagged.",
      ],
    },
    {
      h: "Which files and web pages can the Plagiarism Checker read?",
      p: ["The Plagiarism Checker reads .txt, .md, .docx and .pdf files in your browser, and downloads web pages on its server."],
      list: [
        "<b>Word and PDF files</b> are opened in your browser with two open-source libraries loaded from the cdnjs network: JSZip for .docx and PDF.js for .pdf. The extracted text is placed in the text box.",
        "<b>Scanned PDFs</b> are images of pages, so they contain no text to extract. Run them through OCR (optical character recognition) first.",
        "<b>Web pages:</b> Get text from URL downloads the page, removes scripts, styles, navigation, the header and the footer, and puts the readable text in the box. A page that takes longer than 15 seconds to respond, returns an error, or is a local address is refused with a message.",
        "<b>Long files and pages</b> are loaded in full, with a message asking you to trim the text to 1,000 words before checking.",
      ],
    },
    {
      h: "What can't a free plagiarism checker catch?",
      p: ["A free web-search plagiarism checker finds exact and near-exact copies of text that Google has indexed; the Plagiarism Checker misses everything else. Know these limits before acting on a result:"],
      list: [
        "<b>Paraphrasing.</b> A sentence rewritten in different words usually passes as Unique, because the check looks for shared wording.",
        "<b>AI-written text.</b> The Plagiarism Checker is not an AI detector. Text a language model wrote fresh usually shows as Unique, because it was not published before.",
        "<b>Sources outside the search index.</b> Paywalled articles, pages behind a login, most books and private documents do not appear in the search results. Neither do student-paper databases: Turnitin, by contrast, also compares work with its own repository of previously submitted papers and with subscription journals.",
        "<b>Matches the snippet hides.</b> A match is judged from the short title and snippet the search returns, not the full page. When the snippet shows a different part of the page, a real copy can be missed.",
        "<b>Long texts.</b> On passivearray.com, each web check searches the first 20 sentences, short sentences included. The remaining sentences are not listed; a note under the result says how many were left out. Split a long piece into parts of about 20 sentences.",
        "<b>The daily search allowance.</b> Web checks share one daily search allowance. When it runs out mid-check, the whole check stops with a message and no partial result; Compare two texts keeps working.",
      ],
      after: ["A match percentage is evidence to review, not a verdict. Turnitin's own guidance makes the same point: a high similarity score does not always mean a text was plagiarized, and a low score does not prove it was not."],
    },
    {
      h: "What should you do with flagged sentences?",
      p: ["Open each flagged sentence's source and decide whether the match is real before you change anything:"],
      list: [
        "<b>Open the source.</b> Read it to confirm the match is real and not a common phrase, a quotation or a product name that many pages share.",
        "<b>Quote and credit</b> anything you meant to borrow. A quoted, linked sentence is not plagiarism.",
        "<b>Rewrite</b> anything you did not mean to borrow, in your own words and your own structure, not by swapping a few synonyms.",
        "<b>Check again</b> after editing, and keep the downloaded report if you need a record.",
      ],
      after: ["Writing for YouTube? The <a href=\"/creator-tools/youtube-description-generator/\">YouTube description generator</a> and the <a href=\"/creator-tools/youtube-script-outline-generator/\">script outline generator</a> give you a fresh starting point. Counting words before a check? The <a href=\"/word-counter/\">word counter</a> shows the length of any text. For a site of your own, the <a href=\"/seo-roi-calculator/\">SEO ROI calculator</a> shows what original, ranking content could be worth."],
    },
  ],
  faq: [
    ["Is this plagiarism checker free?", "Yes. The Plagiarism Checker is free with no sign-up, and checks up to 1,000 words at a time. Web checks use a shared daily search allowance; Compare two texts has no such limit."],
    ["How accurate is the plagiarism percentage?", "The plagiarism percentage is an estimate. Exact copying is caught well when the source is in Google's index. Paraphrased text, paywalled sources and matches that the search snippet does not show can be missed, so read every flagged sentence yourself."],
    ["Is my text stored or shared?", "Your text is sent to the Plagiarism Checker's server to be checked, and phrases of up to 12 words from it are sent to Google as searches. The checking code does not save your text, and the downloadable report is built in your browser. Do not paste confidential text into any online checker, this one included."],
    ["Can it check a whole web page?", "Yes. Paste the address in the URL box and click Get text from URL. The Plagiarism Checker downloads the page, strips scripts, menus, headers and footers, and puts the readable text in the box. Trim the text to 1,000 words if it is longer, and keep the page's own domain in Exclude a site."],
    ["Does it detect AI-generated content?", "No. The Plagiarism Checker finds text that already exists on the web. Text an AI model wrote fresh is usually unique, so it passes. Use a dedicated AI detector if that is what you need, and treat its result with care too."],
    ["Why are some sentences marked Too short or Not checked?", "Too short means the sentence had fewer than 5 words, which would match many pages by chance. Not checked means the search for that sentence failed, for example because it timed out. Sentences after the first 20 are not listed at all; the note under the result gives their number."],
    ["Which files can I upload?", ".txt, .md, .docx and .pdf. The text is extracted in your browser. A PDF must contain real text; a scanned page is a picture and needs OCR first."],
    ["How is this different from Turnitin?", "The Plagiarism Checker searches only the public web, through Google's search API. Turnitin also compares work with its own repository of previously submitted student papers and with subscription journals, so it can find copies this free tool cannot see."],
  ],
};
