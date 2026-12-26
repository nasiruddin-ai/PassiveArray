// Long-form guide for /schema-markup-generator/.
// Describes only what the tool does (creator-tools/public/seo-tools.js, "Schema markup generator"): in-browser JSON-LD
// for 7 types, live output, required-field list, Copy button, Rich Results Test link.
module.exports = {
  seoTitle: "Schema Markup Generator: JSON-LD for 7 Types | Passive Array",
  seoDescription: "Free schema markup generator: JSON-LD for FAQ, local business, article, product, organization, person and breadcrumb pages. No code needed.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Schema Markup Generator create?",
      p: [
        "The Schema Markup Generator is a free Passive Array tool, with no sign-up, that writes JSON-LD structured data for 7 schema.org types from a form. The code appears inside a script tag and updates as you type, the Copy code button puts it on your clipboard, and a link opens Google's Rich Results Test. Required fields are marked, and any that are still empty are listed under the form.",
        "The Schema Markup Generator runs entirely in your browser. Nothing you type is sent to Passive Array.",
      ],
      table: {
        head: ["Type", "Required fields in the form", "Other fields", "Typical page"],
        rows: [
          ["FAQ page", "A question and an answer for each pair (at least 1 pair)", "As many pairs as you add", "A page that lists questions with their answers"],
          ["Local business", "Business name, image or logo URL, street address, city", "Business type (such as Dentist or Restaurant), website, phone, price range, region, postcode, country code, opening hours, latitude and longitude", "The home or contact page of a business with a location"],
          ["Article", "Headline, author name, date published, image URL", "Author page URL, date modified, publisher name and logo, article URL", "Blog posts and news articles"],
          ["Product", "Product name, image URL, price, currency", "Brand, description, SKU, availability, product page URL, average rating and number of reviews", "A page selling one product"],
          ["Organization", "Organization name, website URL", "Logo, email, phone, profile links (sameAs)", "The home or about page of a company or brand"],
          ["Person", "Full name", "Job title, website, photo, employer, profile links (sameAs)", "An author page or personal site"],
          ["Breadcrumb list", "A name and a URL for each step (at least 2 steps)", "As many steps as the path has", "Any page that sits inside a site hierarchy"],
        ],
      },
    },
    {
      h: "How do you add schema markup to a page?",
      p: ["To add schema markup to a page, generate the JSON-LD for that one page and paste it into the page's HTML:"],
      ordered: true,
      list: [
        "Pick the type that matches what the page is, fill in the required fields, and copy the full output, including the opening and closing script tags.",
        "Paste it into the HTML of the page it describes. Google's structured data introduction says JSON-LD can sit in a script tag in the head or the body of the page.",
        "On a site builder, use the page-level code injection or custom code setting: in Squarespace, the page's Advanced settings; in WordPress, a header code plugin or your SEO plugin's schema settings. Use site-wide injection only for markup that is true on every page, such as Organization.",
        "Publish, then paste the live URL into Google's Rich Results Test to confirm Google can read it.",
        "Check Search Console over the following weeks. Its enhancement reports list valid items and any errors Google finds.",
      ],
      after: ["Already have an SEO plugin? Check whether it outputs schema of its own, because two conflicting blocks for the same thing are a common source of errors. The <a href=\"/meta-tag-checker/\">meta tag checker</a> lists every JSON-LD type a page already contains."],
    },
    {
      h: "Example: Article markup built by the Schema Markup Generator",
      p: ["An Article filled in with a headline (How to Store Sourdough Bread), an author name (Sam Lee), a date published (2026-12-01), an image URL, a publisher name (Example Bakery) and the article's URL, with the date modified, author URL and publisher logo left empty, produces this JSON-LD:"],
      table: {
        head: ["What you typed", "Property in the output", "Value"],
        rows: [
          ["Headline", "headline", "How to Store Sourdough Bread"],
          ["Image URL", "image", "A list holding the one image URL"],
          ["Date published", "datePublished", "2026-12-01"],
          ["Date modified (left empty)", "dateModified", "2026-12-01, copied from the date published"],
          ["Author name", "author", "A Person with the name Sam Lee"],
          ["Publisher name", "publisher", "An Organization with the name Example Bakery"],
          ["Article URL", "mainEntityOfPage", "The article's address"],
        ],
      },
      after: [
        "Empty optional fields are left out of the code rather than written as blank values, so the author has no url and the publisher has no logo. The other types follow the same rules: a Product's rating is written only when both the average rating and the number of reviews are filled in, a Local business gets map coordinates only when both latitude and longitude are given, and opening hours separated by commas become a list.",
        "If a required field is empty, the line under the form reads \"Required for rich results:\" followed by the missing fields, and the code is still shown so you can see it build.",
      ],
    },
    {
      h: "Does schema markup help SEO?",
      p: [
        "Schema markup does not raise a page's rankings on its own. Valid markup makes a page eligible for rich results, such as product prices or breadcrumb trails in Google's results, and Google's structured data guidelines state that \"Google does not guarantee that your structured data will show up in search results.\"",
        "The same guidelines say a structured data manual action removes a page's eligibility for rich results but does not affect how the page ranks in Google web search. Google also changes which rich results it supports: as of December 2026, its documentation changelog records the removal of the FAQ, practice problem, course info, estimated salary, learning video, special announcement and vehicle listing results in 2025 and 2026.",
        "Where no rich result appears, clear structured data still states who runs the site, what it sells and how its pages connect, in a format any machine can read.",
      ],
    },
    {
      h: "What are Google's rules for structured data?",
      p: ["Google's structured data guidelines come down to five rules, and markup that breaks them can be ignored or lead to a manual action:"],
      list: [
        "<b>Mark up only what is on the page.</b> The guidelines say \"Don't mark up content that is not visible to readers of the page.\" Every question, price, address or rating in the JSON-LD must also be visible on that page.",
        "<b>No invented reviews.</b> The Product rating fields are optional for a reason, and the generator warns: \"Only add a rating if real reviews are shown on the page.\" Use the real average and count, or leave both empty.",
        "<b>No reviews you control about yourself.</b> Google's review snippet documentation says that when the entity being reviewed controls the reviews about itself, its pages with LocalBusiness or Organization markup are ineligible for review stars.",
        "<b>Keep it current.</b> When a price, opening hours or availability changes, update the markup at the same time as the page.",
        "<b>Describe the page, not the site.</b> A Product block belongs on that product's page, not on the home page.",
      ],
    },
    {
      h: "Is FAQ schema still worth adding in 2026?",
      p: [
        "FAQ schema no longer produces a rich result in Google. Google's documentation changelog added a deprecation notice on May 8, 2026 saying the FAQ rich result would no longer appear in Google Search starting May 7, 2026, and removed the FAQ rich result documentation on June 15, 2026. The Schema Markup Generator shows the same note when you pick FAQ page.",
        "FAQPage is still valid schema.org vocabulary. It does no harm on a page that genuinely lists questions and answers, and other search engines and tools can read it. Check its syntax with the Schema.org validator (validator.schema.org), because Google no longer reports on FAQ as a rich result.",
        "For most sites, the types that matter more are the ones that match the business: Local business for a shop or practice, Product for a store page, Article for posts, and Organization or Person to tie a site to its owner. Breadcrumb markup suits any site with sections.",
      ],
    },
    {
      h: "What can't the Schema Markup Generator do?",
      list: [
        "<b>7 types only.</b> Types such as Event, Recipe, JobPosting or VideoObject are not in the form.",
        "<b>One block per output.</b> The generator writes one item at a time, with no @id links between items and no @graph. Paste several blocks if a page needs several types.",
        "<b>No value checks.</b> Fields are plain text. The generator does not check that a price is a number, a date is in ISO 8601 format (2026-12-01) or a business type exists in schema.org.",
        "<b>No page check.</b> The generator cannot see your page, so it cannot confirm the markup matches the visible content. Test the live URL after publishing.",
        "<b>Nothing is saved.</b> Values stay while the page is open, even when you switch types, and are lost when you reload it.",
      ],
      after: ["Before publishing, the <a href=\"/serp-snippet-preview/\">SERP snippet preview</a> checks the page's title and meta description as well."],
    },
  ],
  faq: [
    ["What is schema markup?", "Schema markup is code that describes a page's content in the shared schema.org vocabulary, such as a business name, product price or article author, so search engines can read it reliably. The Schema Markup Generator writes it in JSON-LD, the format Google's structured data guidelines mark as recommended."],
    ["Do I need to know code to use the Schema Markup Generator?", "No. Fill in the form and copy the output. The only technical step is pasting it into your page, which most site builders allow through a code injection or custom code setting."],
    ["Will schema markup get me rich results?", "Schema markup makes a page eligible for rich results, not guaranteed to get them. Google's guidelines say it does not guarantee structured data will show up in search results. Valid markup that matches the visible content is the requirement, not a promise."],
    ["Why are my FAQ rich results not showing?", "Google stopped showing FAQ rich results for every site: its documentation changelog says the feature no longer appears in Google Search starting May 7, 2026. FAQPage markup can still be valid schema.org vocabulary, so check it with the Schema.org validator instead of looking for the dropdowns."],
    ["Can I add star ratings to my product schema?", "Only if the page shows real reviews from customers. Enter the true average rating and review count; the generator writes the rating only when both are filled in. Invented ratings break Google's guidelines and can lead to the markup being ignored or a manual action."],
    ["How do I test my schema markup?", "Use the Rich Results Test link next to the output, on the live URL once the page is published, so you check what Google actually sees. The Schema.org validator checks types that Google does not show as rich results, such as FAQPage."],
    ["Is the Schema Markup Generator free?", "Yes, with no sign-up and no limit. It runs in your browser, so the details you enter stay on your device."],
  ],
};
