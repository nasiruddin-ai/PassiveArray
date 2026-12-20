// Privacy policy for the Passive Array SEO browser extension (seo-extension/), built into
//   dist/seo-extension/privacy/index.html
// The Chrome Web Store listing (seo-extension/store-listing/STORE-LISTING.md) links here.
// If the extension starts sending anything new, this page changes first.

const site = require("../creator-tools/build-tools.js");
const { esc } = site;

const NAME = "Passive Array SEO";
const PATH = "/seo-extension/privacy/";
const EFFECTIVE = "December 20, 2026";

function privacyPage() {
  const root = "../../";
  const body = `
  <div class="page-head">
    <div class="crumbs"><a href="${root}">Home</a> / <a href="${root}seo-tools/">SEO tools</a> / Extension privacy policy</div>
    <h1>Privacy policy</h1>
    <p class="lead">For the ${esc(NAME)} browser extension. Effective ${EFFECTIVE}. The website has its own <a href="${root}privacy/">privacy policy</a>.</p>
  </div>

  <div class="card prose">
    <h2 style="margin-top:0">The short version</h2>
    <ul>
      <li>The extension audits the page you are on inside your browser. The page's content never leaves your computer.</li>
      <li>The only thing it sends to our server is the domain of the site you check, so we can look up the site's age and speed.</li>
      <li>There are no accounts, no analytics or tracking and no ads, and nothing is sold or shared.</li>
    </ul>

    <h2>What the extension reads</h2>
    <p>When you click the Passive Array icon or open the side panel, the extension reads the page in the open tab once: its HTML, the sizes of its images, and the X-Robots-Tag header of that same address. It uses them to show the audit: page checks, meta tags, headings, links, images, structured data and social tags. All of this happens on your computer and none of it is sent anywhere.</p>
    <p>If you click <b>Allow on all sites</b> in the panel, Chrome lets the extension read each tab you switch to while the panel is open, so the audit follows you. You can take that back at any time in <code>chrome://extensions</code>.</p>

    <h2>What is sent, and where</h2>
    <table>
      <tr><th>Sent to</th><th>What</th><th>Why</th></tr>
      <tr><td>This site's server (hosted on Vercel)</td><td>The domain of the site you check, for example <code>example.com</code></td><td>To look up when the domain was registered, from public domain registry data</td></tr>
      <tr><td>This site's server (hosted on Vercel)</td><td>The site's origin, for example <code>https://example.com/</code></td><td>To look up the site's real-user speed from Google's Chrome UX Report</td></tr>
    </table>
    <p>Full page addresses, page content and your Google search queries are never sent. On Google results pages the extension adds a keyword bar above the results and sends nothing.</p>

    <h2>What is stored</h2>
    <ul>
      <li><b>On your device:</b> domain-age and speed answers in the browser's session storage for up to 6 hours, cleared when you close the browser; your light, dark or automatic theme; and whether you hid the bar on Google. The extension sets no cookies. Uninstalling it deletes all of this.</li>
      <li><b>On our server:</b> answers may be cached by our hosting network for up to an hour, keyed by the domain asked about, not by you. Vercel, our hosting provider, keeps standard request logs (IP address, time, address requested) for a short period for security and debugging, under <a href="https://vercel.com/legal/privacy-policy" rel="noopener">Vercel's privacy policy</a>. We do not build profiles from these logs.</li>
    </ul>

    <h2>Browser permissions, in plain words</h2>
    <table>
      <tr><th>Permission</th><th>Used for</th></tr>
      <tr><td>activeTab</td><td>Reading the open page once when you click the icon. Pages you have not clicked the icon on are not read</td></tr>
      <tr><td>scripting</td><td>Running the audit's reader in the open tab, and drawing outlines when you click Fix or Show on page. All of this code ships inside the extension</td></tr>
      <tr><td>sidePanel</td><td>Showing the full audit in Chrome's side panel</td></tr>
      <tr><td>storage</td><td>Caching answers and remembering your settings on your device</td></tr>
      <tr><td>favicon</td><td>Showing the site's own icon from Chrome's favicon cache, without a network request</td></tr>
      <tr><td>https://passivearray.com</td><td>Looking up a domain's age and speed through our server</td></tr>
      <tr><td>https://www.google.com</td><td>Showing the keyword bar on Google results pages</td></tr>
      <tr><td>https://*/* and http://*/* (optional, all sites)</td><td>Asked for only when you click Allow on all sites, so the panel can follow you between tabs. Not requested at install</td></tr>
    </table>

    <h2>Links you click</h2>
    <p>Buttons such as Fix, the tool list and the quick links open pages on passivearray.com or on other sites, such as Google's Rich Results Test, PageSpeed Insights and the Wayback Machine. Those pages are covered by their own privacy policies.</p>

    <h2>Children</h2>
    <p>The extension is not directed at children under 13 and collects no personal information from anyone.</p>

    <h2>Changes</h2>
    <p>If this policy changes, the new version is published at this address with a new effective date. Any change that would send more data than described here will also be noted in the extension's update notes on the Chrome Web Store.</p>

    <h2>Contact</h2>
    <p>Questions or deletion requests: use the <a href="${root}contact/">contact form</a>.</p>
  </div>`;
  return site.shell({
    title: "Privacy policy, " + NAME + " extension",
    ogTitle: "Privacy policy, " + NAME + " extension",
    description: "What the Passive Array SEO browser extension reads, sends and stores. The audit runs in your browser; only the domain you check is sent.",
    path: PATH,
    active: "extension",
    narrow: true,
    body,
  });
}

module.exports = { privacyPage, PATH, NAME };
