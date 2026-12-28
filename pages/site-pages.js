// Company pages: /about/, /contact/, /privacy/, /terms/. Built by build.js.

const site = require("../creator-tools/build-tools.js");
const ANALYTICS_ON = !!site.ANALYTICS;
const { esc, BRAND, SITE } = site;
const EFFECTIVE = "22 September 2026";

function head(crumb, title, lead) {
  return `<div class="page-head">
    <div class="crumbs"><a href="../">Home</a> / ${esc(crumb)}</div>
    <h1>${esc(title)}</h1>
    ${lead ? `<p class="lead">${esc(lead)}</p>` : ""}
  </div>`;
}

function aboutPage() {
  const live = site.tools.filter((t) => t.api === "youtube" || t.api === "twitch").length;
  const body = `
  ${head("About", "Numbers creators can trust, free", "Passive Array is an independent set of free tools for creators, brands and agencies. No accounts, no ads, no number hidden behind a sign-up.")}
  <div class="stats-row">
    <div><b>${site.tools.length}</b><span>creator tools</span></div>
    <div><b>${live}</b><span>with live API data</span></div>
    <div><b>${site.tools.filter((t) => t.platform === "YouTube").length}</b><span>YouTube tools</span></div>
    <div><b>1</b><span>Chrome extension</span></div>
  </div>
  <div class="two-col">
    <div class="card prose">
      <h2 style="margin-top:0">Why this exists</h2>
      <p>Most creator-stats sites show you a teaser and then ask for an email, a card or a login before the useful number appears. The number itself is often a guess dressed up as a fact: "earnings" with no formula, "fake followers" with no explanation.</p>
      <p>Passive Array does the opposite. The result loads first. Every estimate is a range, and the formula sits one tap below it. Live data comes from the official YouTube and Twitch APIs, not from scraped copies that go stale.</p>
      <h2>What "honest numbers" means here</h2>
      <ul>
        <li><strong>Ranges, not fake precision.</strong> Earnings and sponsorship prices always show a low and a high, with the assumption that drives each end.</li>
        <li><strong>The same scale everywhere.</strong> The engagement grade on a video page in the extension is the same scale as the calculator on this site, so numbers are comparable.</li>
        <li><strong>No invented facts.</strong> The AI generators only work from what you type. They never make up follower counts, awards or client names.</li>
        <li><strong>Clear about limits.</strong> Instagram, TikTok and X have no free public API, so those tools work from numbers you type in, and say so.</li>
      </ul>
      <h2>How it stays free</h2>
      <p>The site runs on free hosting tiers and free API allowances, and it is deliberately light. There are no ads. The only thing sold is Pro, which pays for watching channels over time and the Monday email; every tool on this site stays free.</p>
      <h2>Who it is for</h2>
      <p>Creators checking their own growth, brands vetting a creator before a deal, agencies building a shortlist, and anyone curious what a channel is really doing. If that is you, <a href="../contact/">tell us what is missing</a>.</p>
      <h2>Who builds it</h2>
      <p>Passive Array is built by <a href="../founder/">Nasir Uddin</a>, an SEO and AI automation specialist in Dhaka who wanted creator tools that show their working. <a href="../founder/">Read why he built it</a>.</p>
      <h2>Compared with paid tools</h2>
      <p>See the honest <a href="../compare/vidiq-alternative/">vidIQ alternative</a> and <a href="../compare/tubebuddy-alternative/">TubeBuddy alternative</a> comparisons, including where those products win, or read the <a href="../faq/">answers to common questions</a>.</p>
    </div>
    <div>
      <div class="card">
        <h3>Start here</h3>
        <p class="muted" style="margin:6px 0 14px;font-size:.9rem">The three most used tools.</p>
        <div style="display:grid;gap:8px">
          <a class="btn ghost" href="../creator-tools/youtube-subscriber-count-checker/">Check a YouTube channel</a>
          <a class="btn ghost" href="../creator-tools/instagram-engagement-rate-calculator/">Instagram engagement rate</a>
          <a class="btn ghost" href="../creator-tools/youtube-money-calculator/">YouTube money calculator</a>
        </div>
      </div>
      <div class="card" style="margin-top:16px">
        <h3>On YouTube itself</h3>
        <p class="muted" style="margin:6px 0 14px;font-size:.9rem">The Chrome extension puts engagement rate, hidden tags and a keyword score on every video, channel and search page, and suggests tags inside YouTube Studio.</p>
        <a class="btn" href="../youtube-extension/">See the extension</a>
      </div>
    </div>
  </div>`;
  return site.shell({ title: "About Passive Array: Free Creator & YouTube SEO Tools", ogTitle: "About Passive Array", description: "Passive Array is an independent set of free creator tools: live data from official APIs, ranges instead of fake precision, nothing behind a sign-up.", path: "/about/", active: "about", body });
}

function contactPage() {
  const body = `
  ${head("Contact", "Get in touch", "Questions, a tool idea, a wrong number, a partnership. Write here and you get a reply by email.")}
  <div class="two-col">
    <div class="card form-card">
      <form data-subscribe data-kind="contact" novalidate>
        <label for="c-name">Your name</label>
        <input id="c-name" type="text" name="name" autocomplete="name" placeholder="Type your name (optional)">
        <label for="c-email">Email</label>
        <input id="c-email" type="email" name="email" autocomplete="email" placeholder="you@example.com" required>
        <label for="c-topic">Topic</label>
        <select id="c-topic" name="platform">
          <option>Question about a tool</option>
          <option>A number looks wrong</option>
          <option>Tool idea</option>
          <option>Chrome extension</option>
          <option>Partnership or press</option>
          <option>Something else</option>
        </select>
        <label for="c-msg">Message</label>
        <textarea id="c-msg" name="message" required placeholder="Include the tool name and the channel or numbers you used, so we can reproduce it."></textarea>
        <input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
        <button type="submit" class="btn">Send message</button>
        <span class="fmsg" data-msg>We reply by email, usually within two working days.</span>
      </form>
    </div>
    <div class="card faq">
      <h2 style="font-size:1.08rem;margin-bottom:8px">Before you write</h2>
      <details><summary>A YouTube or Twitch tool says "not set up" or "quota used up"</summary><p>The live tools run on a free API allowance that resets at midnight Pacific time. If it is used up, try again after that. If it says not set up, the site key is missing and we already know.</p></details>
      <details><summary>The subscriber count is different from what YouTube shows</summary><p>YouTube's public API rounds subscriber counts to three significant figures, so 1,234,567 shows as 1.23M. Views and video counts are exact.</p></details>
      <details><summary>Can you add a tool for Instagram or TikTok that looks up an account?</summary><p>Not without breaking those platforms' terms. They have no free public API, so our Instagram, TikTok and X tools work from numbers you type in.</p></details>
      <details><summary>Is my data stored when I use a tool?</summary><p>No accounts, no tracking. The channel or numbers you enter are used to compute the result and are not kept. Details in the <a href="../privacy/">privacy policy</a>.</p></details>
      <details><summary>Can I embed or link to a tool?</summary><p>Link freely. Every tool has a stable address and most accept the channel in the URL, for example <code>?channel=@handle</code>.</p></details>
    </div>
  </div>`;
  return site.shell({ title: "Contact Passive Array: Support, Tool Ideas & Partnerships", ogTitle: "Contact Passive Array", description: "Ask a question, report a wrong number, inquire about our YouTube SEO service, or suggest a tool. Replies by email within two working days.", path: "/contact/", active: "", body });
}

function privacyPage() {
  const body = `
  ${head("Privacy policy", "Privacy policy", "What this site collects, what it does not, and where the data you type goes. Effective " + EFFECTIVE + ".")}
  <div class="card prose">
    <h2 style="margin-top:0">The short version</h2>
    <ul>
      ${ANALYTICS_ON
        ? `<li>No accounts are needed to use any tool. There are no advertising trackers. Analytics is switched off until you accept it, and you can change your mind at any time.</li>`
        : `<li>No accounts are needed to use any tool, and there are no advertising or analytics trackers on this site.</li>`}
      <li>What you type into a tool is used to compute the result and is not stored.</li>
      <li>If you sign up or subscribe, your email is forwarded to our mailing tool so we can send what you asked for.</li>
      <li>Nothing is sold or shared with anyone for marketing.</li>
    </ul>

    <h2>What happens when you use a tool</h2>
    <p><strong>Live YouTube and Twitch tools.</strong> The channel link or handle you enter is sent to our server, which asks the official YouTube Data API or Twitch API for that channel's public statistics and returns them to you. Results are cached on the server for up to six hours so repeated lookups are fast and the free API allowance lasts. The cache is keyed by channel, not by you.</p>
    <p><strong>Calculators.</strong> Instagram, TikTok and X calculators run entirely in your browser. The numbers you type never leave your device.</p>
    <p><strong>AI generators.</strong> Hashtag, bio, idea and growth-plan generators work from built-in templates in your browser. When AI writing is switched on server-side, the text you typed is sent to Anthropic's Claude API to write the result, under <a href="https://www.anthropic.com/legal/privacy" rel="noopener">Anthropic's privacy policy</a>. Anthropic does not train on API inputs. Nothing about you other than that text is included.</p>
    <p><strong>MCP for AI assistants.</strong> If you create an MCP API key on your account page, we store a fingerprint (a one-way hash) of the key, never the key itself, plus its name and when it was last used. For each call an assistant makes we keep, for 30 days, the tool name, the channel, video or keyword it asked about, the time, whether it worked and the credits used, so you can see your activity. Your assistant's conversation is never sent to us; only the tool request is. Revoking a key or deleting your data removes the key at once.</p>

    <h2>Sign-up, newsletter and contact forms</h2>
    <p>When you sign up, subscribe or send a message, we receive your email address, the platform or topic you picked, your message if any, and the page you sent it from. It is forwarded to the mailing and inbox tool we use to send the newsletter and reply to you. You can unsubscribe from any email with one click, or <a href="../contact/">ask us</a> to delete your address.</p>

    <h2>Signing in</h2>
    <p>An account is optional and holds nothing but your email address and whether you want the weekly report. Every tool works without one.</p>
    <p>Sign-in is passwordless, so there is no password to store or lose. You enter your email, we email you a link, and clicking it signs you in. The link is valid for 20 minutes; anyone who can read that email in that window can use it, so treat it like a key.</p>
    <p>If you are already logged into a Google account, some pages may show Google's one-tap prompt offering to sign you up with that account. Dismissing it does nothing, and Google applies its own cooldown before showing it again. We receive your email address only if you accept.</p>
    <p>Being signed in sets one cookie, <code>pa_session</code>, which holds your email address and an expiry date, signed so it cannot be altered. It is marked HttpOnly and Secure, so scripts on the page cannot read it and it only travels over HTTPS. It lasts 30 days, and signing out clears it immediately. It is not used for tracking or advertising.</p>
    <p>You can delete your email address and preference at any time from the <a href="../account/">account page</a>, which also signs you out.</p>

${ANALYTICS_ON ? `
    <h2>Analytics</h2>
    <p>We use Google Analytics to count which pages and tools get used. It tells us that a tool was opened and roughly where in the world from, not who opened it.</p>
    <p><strong>It is switched off when you arrive.</strong> Google's consent mode is set to deny every kind of storage before the page loads, so no analytics cookie is written and no advertising identifier is sent unless you accept in the banner. Declining, or ignoring it, leaves analytics off.</p>
    <p>If you accept, Google Analytics sets its own cookie so a repeat visit is not counted as a new person. You can withdraw that at any time with the <strong>Cookie choices</strong> link at the bottom of any page, which switches it straight back off. Google's own handling is described in the <a href="https://policies.google.com/privacy" rel="noopener">Google Privacy Policy</a>.</p>
${site.CLARITY_ID ? `    <p>We also use Microsoft Clarity, which records how pages are used (clicks, scrolling and mouse movement) so we can see where a tool confuses people. It follows the same choice: Clarity is not loaded at all until you accept, and withdrawing tells it to stop. Microsoft's handling is described in the <a href="https://privacy.microsoft.com/privacystatement" rel="noopener">Microsoft Privacy Statement</a>.</p>
` : ``}    <p>Analytics is never used for advertising. We do not run ads, we do not build profiles, and nothing from it is sold or shared.</p>
` : ``}
    <h2>Cookies and local storage</h2>
    <p>Apart from the sign-in cookie described above${ANALYTICS_ON ? `, and the Google Analytics${site.CLARITY_ID ? ` and Microsoft Clarity` : ``} cookies you can choose to allow` : ``}, the site sets no cookies. It uses your browser's local storage for three things only: light or dark theme, whether you have already signed up (so the button changes), and your email address when signed in (so the header can show the right link without asking the server on every page). All three stay in your browser.</p>

    <h2>Hosting and logs</h2>
    <p>The site and its server functions run on Vercel. Vercel keeps standard request logs (IP address, time, address requested) for a short period for security and debugging, under <a href="https://vercel.com/legal/privacy-policy" rel="noopener">Vercel's privacy policy</a>. We do not build profiles from these logs.</p>

    <h2>Payments and billing (Polar)</h2>
    <p>Paid Pro subscriptions are processed by <strong>Polar (polar.sh)</strong>, our Merchant of Record. When you subscribe, Polar collects your payment details, billing address, and tax information directly under <a href="https://polar.sh/legal/privacy" rel="noopener">Polar's Privacy Policy</a>. We never see or store your card number. We store only your Polar customer ID, subscription ID, plan status, and renewal date so we can keep your Pro features active and link you to Polar's Customer Portal.</p>

    <h2>Third-party services</h2>
    <p>This site uses <strong>YouTube API Services</strong>. By using the YouTube tools you also agree to the <a href="https://www.youtube.com/t/terms" rel="noopener">YouTube Terms of Service</a>, and Google's handling of data is described in the <a href="https://policies.google.com/privacy" rel="noopener">Google Privacy Policy</a>. The tools read public statistics only and never access your Google account. Twitch data comes from the <a href="https://www.twitch.tv/p/legal/privacy-notice/" rel="noopener">Twitch API</a> on the same basis. Fonts are loaded from Google Fonts.</p>

    <h2>The Chrome extension</h2>
    <p>Passive Array for YouTube has its own <a href="../youtube-extension/privacy/">privacy policy</a>, which describes what the extension reads on YouTube pages and what it sends to this site. The Passive Array SEO extension has a separate <a href="../seo-extension/privacy/">SEO extension privacy policy</a>.</p>

    <h2>Children</h2>
    <p>The site is not directed at children under 13 and collects no personal information from anyone beyond what you choose to type into a form.</p>

    <h2>Changes</h2>
    <p>If this policy changes, the new version is published at this address with a new effective date.</p>

    <h2>Contact</h2>
    <p>Questions about privacy: use the <a href="../contact/">contact form</a>.</p>
  </div>`;
  return site.shell({ title: "Privacy Policy & Data Protection", ogTitle: "Passive Array privacy policy", description: "No accounts required and no invasive trackers. What you type into a tool is used for the result and not stored. How Polar billing and sign-up emails work.", path: "/privacy/", active: "", narrow: true, body });
}

function termsPage() {
  const body = `
  ${head("Terms of use", "Terms of use", "Plain-language terms for using Passive Array and Passive Array Pro. Effective " + EFFECTIVE + ".")}
  <div class="card prose">
    <h2 style="margin-top:0">1. What you are agreeing to</h2>
    <p>By using ${esc(BRAND)} (${esc(SITE)}), Passive Array Pro, or the Passive Array for YouTube browser extension, you agree to these terms. If you do not agree, do not use them.</p>

    <h2>2. Free tools, Pro subscriptions, and estimates</h2>
    <p>All standalone creator and SEO tools on this site are free to use. Optional <strong>Passive Array Pro</strong> subscriptions ($9/month or $79/year USD) add expanded channel watchlists (up to 100 channels), weekly mover reports, CSV exports, and higher daily MCP API credits, as listed on our <a href="../pricing/">pricing page</a>.</p>
    <p>Earnings, sponsorship prices, engagement grades, fake-follower estimates and keyword scores are calculated from public numbers and typical industry rates using the formulas shown on each page. They are a starting point for your own judgment, not a guarantee, a valuation or professional advice. Do not make financial, contractual or hiring decisions on these numbers alone.</p>

    <h2>3. Billing, Merchant of Record, Cancellation &amp; Refunds</h2>
    <p>Our order process is conducted by our online reseller <strong>Polar (polar.sh)</strong>. Polar is the Merchant of Record for all Passive Array Pro orders, handles customer billing inquiries, invoices, sales tax/VAT, and returns. Subscriptions renew automatically unless canceled before the renewal date.</p>
    <p>You can cancel your subscription at any time in two clicks from your <a href="../account/">account page</a> (<strong>Manage billing</strong>). Cancellation takes effect at the end of your current paid billing period. Refunds are governed by our <a href="../refund-policy/">Refund &amp; Cancellation Policy</a> (14-day refund window on Pro subscriptions).</p>

    <h2>4. Data sources</h2>
    <p>Live figures come from the official YouTube Data API and Twitch API and can lag the platforms' own pages. Subscriber counts from YouTube are rounded by YouTube. Instagram, TikTok and X tools use numbers you enter, and the results are only as accurate as those inputs.</p>

    <h2>5. Acceptable use</h2>
    <ul>
      <li>Do not use the tools to harass, defame or make claims about a person or channel that the numbers do not support.</li>
      <li>Do not scrape, mirror or automate requests against the site or its API in a way that degrades it for others. Reasonable personal or business use, including linking to results, is welcome.</li>
      <li>Do not try to circumvent rate limits or access the underlying API keys.</li>
    </ul>

    <h2>6. YouTube API Services</h2>
    <p>The YouTube tools and the browser extension use YouTube API Services. Your use of them is also subject to the <a href="https://www.youtube.com/t/terms" rel="noopener">YouTube Terms of Service</a> and the <a href="https://policies.google.com/privacy" rel="noopener">Google Privacy Policy</a>.</p>

    <h2>7. AI-generated text</h2>
    <p>Hashtags, bios, ideas, titles, descriptions and tags produced by the generators are suggestions. Check them before you publish. You own what you publish and are responsible for it.</p>

    <h2>8. No warranty, limited liability</h2>
    <p>The site and extension are provided as they are, without warranties of any kind. To the extent the law allows, ${esc(BRAND)} is not liable for any loss arising from use of, or reliance on, the tools or their output.</p>

    <h2>9. Changes and availability</h2>
    <p>Tools may change, be removed or be unavailable at times, for example when a free API allowance is used up for the day. These terms may be updated; the current version is always at this address.</p>

    <h2>10. Contact</h2>
    <p>Questions about these terms or billing: use the <a href="../contact/">contact form</a>.</p>
  </div>`;
  return site.shell({ title: "Terms of Use & Billing Terms", ogTitle: "Passive Array terms of use", description: "Plain-language terms for using Passive Array's free creator tools, Passive Array Pro subscriptions via Polar, cancellation, refunds, and YouTube API compliance.", path: "/terms/", active: "", narrow: true, body });
}

function refundPolicyPage() {
  const body = `
  ${head("Refund policy", "Refund & Cancellation Policy", "Clear, fair refund and cancellation terms for Passive Array Pro subscriptions. Effective " + EFFECTIVE + ".")}
  <div class="card prose">
    <h2 style="margin-top:0">14-day refund window</h2>
    <p>If you subscribe to <strong>Passive Array Pro</strong> ($9/month or $79/year) or buy the one-payment <strong>Lifetime</strong> plan, and are not satisfied for any reason, you may request a full refund within <strong>14 calendar days</strong> of your purchase date. A refunded Lifetime purchase returns the account to the Free plan.</p>
    <p>All payments, invoices, and refunds are processed by our Merchant of Record, <strong>Polar (polar.sh)</strong>, in line with <a href="https://polar.sh/legal/terms" rel="noopener">Polar's Terms of Service</a>.</p>

    <h2>How to cancel your subscription</h2>
    <ul>
      <li>Sign in to your <a href="../account/">Passive Array account page</a> and click <strong>Manage billing</strong> to open the Polar Customer Portal.</li>
      <li>Select <strong>Cancel subscription</strong>. Your Pro access continues through the end of your current paid billing period, and you will not be charged again.</li>
      <li>Canceling stops future renewals automatically; you do not need to email support to cancel.</li>
    </ul>

    <h2>How to request a refund</h2>
    <p>To request a refund within 14 days of payment, message us via our <a href="../contact/">contact page</a> with your account email and order receipt ID from Polar.</p>
    <p>Approved refunds are returned to your original payment method by Polar, typically appearing within 5 to 10 business days depending on your bank or card issuer.</p>
  </div>`;
  return site.shell({ title: "Refund & Cancellation Policy", ogTitle: "Passive Array Refund & Cancellation Policy", description: "14-day refund window and 2-click cancellation policy for Passive Array Pro subscriptions processed by Polar.", path: "/refund-policy/", active: "", narrow: true, body });
}

// One component, two entry points: /login/ and /signup/. The JS in site.js
// asks /api/auth?action=health and hides whichever methods are not set up, so
// the page never shows a button that cannot work.
function authPage(mode) {
  const signup = mode === "signup";
  const body = `
  ${head(signup ? "Create account" : "Sign in", signup ? "Create your free account" : "Sign in", signup
    ? "Free, and optional. Every tool on this site works without an account."
    : "Use Google, a password, or a link emailed to you.")}
  <div class="two-col">
    <div class="card form-card" data-auth data-auth-mode="${signup ? "signup" : "signin"}">

      <div class="authmsg" data-auth-off hidden>
        <h3>Accounts are not switched on yet</h3>
        <p class="muted">Every calculator, checker and generator works without one. Try the <a href="../creator-tools/">tools</a>.</p>
      </div>

      <div data-auth-body hidden>
        <div data-google-wrap hidden>
          <div class="gbtn" data-google-button></div>
          <div class="orline"><span>or</span></div>
        </div>

        <form data-auth-form novalidate>
          <label for="a-email">Email</label>
          <input id="a-email" type="email" name="email" autocomplete="email" placeholder="you@example.com" required>

          <div data-password-wrap hidden>
            <label for="a-password">Password</label>
            <div class="pwfield">
              <input id="a-password" type="password" name="password" placeholder="At least 10 characters">
              <button type="button" class="pwshow" data-pw-show aria-label="Show password">Show</button>
            </div>
            <span class="fmsg" data-pw-hint hidden>At least 10 characters. Longer beats complicated.</span>
          </div>

          <input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
          <button type="submit" class="btn wide" data-auth-submit>${signup ? "Create my account" : "Sign in"}</button>
          <span class="fmsg" data-msg></span>
        </form>

        <div class="authalt">
          <button type="button" class="link" data-want-link hidden>Email me a sign-in link instead</button>
          <button type="button" class="link" data-want-password hidden>Use a password instead</button>
        </div>

        <p class="authswap">
          <span data-swap-signin${signup ? "" : " hidden"}>Already have an account? <a href="../login/">Sign in</a></span>
          <span data-swap-signup${signup ? " hidden" : ""}>New here? <a href="../signup/">Create an account</a></span>
        </p>
      </div>

      <div class="login-done" data-login-sent hidden>
        <h3>Check your inbox for your sign-in link</h3>
        <p class="muted">We sent a link to that address. Click it to sign in and open your dashboard. It stays valid for 20 minutes.</p>
        <button type="button" class="btn ghost" data-login-again>Use a different address</button>
      </div>

      <div class="login-done" data-login-working hidden>
        <h3>Signing you in…</h3>
        <p class="muted">One moment.</p>
      </div>
    </div>

    <div class="card">
      <h3 style="margin-bottom:10px">How your dashboard works</h3>
      <p class="muted" style="font-size:.95rem;line-height:1.6">Sign in with Google or your email first. On the next screen, link your YouTube channel once to unlock your personalized dashboard, monetization tracker, daily ideas and weekly growth report.</p>
      <h3 style="margin:20px 0 10px">Three ways in</h3>
      <ul class="plain">
        <li><b>Google.</b> One click — signs you in right away and takes you to your dashboard.</li>
        <li><b>Password.</b> Create an account with your email and password and sign in immediately.</li>
        <li><b>Email link.</b> No password needed — click the link sent to your inbox.</li>
      </ul>
      <p style="margin-top:16px"><a href="../creator-tools/">Or use the ${site.tools.length} public tools without an account →</a></p>
    </div>
  </div>`;
  return site.shell({
    title: signup ? "Create account" : "Sign in",
    ogTitle: signup ? "Create a free Passive Array account" : "Sign in to Passive Array",
    description: signup
      ? "Create a free account with Google, a password or an email link. Every tool on the site works without one."
      : "Sign in with Google, a password, or a link emailed to you.",
    path: signup ? "/signup/" : "/login/",
    active: "",
    head: '<meta name="robots" content="noindex, nofollow">',
    body,
  });
}

const loginPage = () => authPage("signin");
const signupPage = () => authPage("signup");

// The MCP tab: connect AI assistants to Passive Array data (lib/api-mcp.js). Filled by site.js.
function mcpPanel() {
  return `<div data-acc-panel="mcp" data-mcp hidden>
    <div class="mcp-head">
      <h2>YouTube data in your AI assistant</h2>
      <p class="muted">Connect Claude, ChatGPT, Cursor, VS Code and other assistants to Passive Array. Ask about any channel's stats and growth, comments, keywords that rank and videos that are breaking out, and get measured numbers back with their source.</p>
    </div>

    <div class="card mcp-card">
      <h3>Setup guide</h3>
      <p class="muted mcp-sub">Pick your assistant and follow its steps. Generate a key below first; it fills into every snippet here.</p>
      <div class="mcp-clients" role="tablist" aria-label="AI assistant" data-mcp-clients></div>
      <div class="mcp-guide" data-mcp-guide></div>
    </div>

    <div class="card mcp-card">
      <div class="mcp-row">
        <div>
          <h3>API keys</h3>
          <p class="muted mcp-sub">Keys connect assistants to your account at <code class="mcp-code">https://passivearray.com/mcp</code>. Each key is shown once; we only keep a fingerprint of it.</p>
        </div>
        <form class="mcp-new" data-mcp-form novalidate>
          <input type="text" name="name" maxlength="40" placeholder="Key name, e.g. Claude" aria-label="Key name" autocomplete="off">
          <button type="submit" class="btn">Generate new key</button>
        </form>
      </div>
      <span class="fmsg" data-mcp-msg></span>
      <div class="mcp-reveal" data-mcp-reveal hidden>
        <b>Your new key. Copy it now; it will not be shown again.</b>
        <div class="mcp-keyline"><code data-mcp-newkey></code><button type="button" class="btn ghost" data-mcp-copykey>Copy</button></div>
      </div>
      <div data-mcp-keys></div>
    </div>

    <div class="card mcp-card">
      <h3>Usage</h3>
      <div class="mcp-usage" data-mcp-usage><p class="muted">Loading…</p></div>
    </div>

    <div class="card mcp-card">
      <h3>Recent activity</h3>
      <div class="tablewrap"><table class="mcp-table">
        <thead><tr><th>Tool</th><th>Asked about</th><th>Time</th><th>Status</th><th class="num">Credits</th></tr></thead>
        <tbody data-mcp-activity><tr><td colspan="5" class="muted">No activity yet.</td></tr></tbody>
      </table></div>
    </div>

    <div class="card mcp-card">
      <h3>What your assistant can do</h3>
      <p class="muted mcp-sub">Every tool reads the official YouTube or Twitch API, or data Passive Array has measured itself. Nothing is modelled, and there is no made-up search volume.</p>
      <div class="mcp-tools" data-mcp-tools></div>
    </div>
  </div>`;
}

function accountPage() {
  const body = `
  ${head("Account", "Your account", "Your watchlist, your plan, your email preferences and your data.")}
  <div data-account hidden>
    <nav class="acc-tabs" role="tablist" aria-label="Account sections">
      <button type="button" role="tab" class="on" aria-selected="true" data-acc-tab="main">Account</button>
      <button type="button" role="tab" aria-selected="false" data-acc-tab="mcp">MCP <span class="newpill">New</span></button>
    </nav>
    <div data-acc-panel="main">
    <div class="card wl" data-watch style="margin-bottom:24px">
      <div class="wl-head">
        <div>
          <h3 style="margin-bottom:4px">Watchlist</h3>
          <p class="muted" style="font-size:.92rem">Channels you follow, snapshotted daily from the YouTube Data API. <span data-watch-limit></span></p>
        </div>
        <form class="wl-add" data-watch-form novalidate>
          <input type="text" name="channel" placeholder="@handle, channel link or name" autocomplete="off" aria-label="Channel to watch">
          <button type="submit" class="btn">Watch</button>
        </form>
      </div>
      <span class="fmsg" data-watch-msg></span>
      <div class="tablewrap" data-watch-table hidden><table class="wltable">
        <thead><tr><th>Channel</th><th class="num">Subscribers</th><th class="num">7 days</th><th class="num">30 days</th><th class="num">Views, 7 days</th><th class="num">Uploads, 7 days</th><th></th></tr></thead>
        <tbody data-watch-rows></tbody>
      </table></div>
      <div class="wl-empty" data-watch-empty hidden>
        <p>Nothing watched yet. Add a channel above, or press <b>Watch this channel</b> on any YouTube tool result. Growth columns fill in after the first daily snapshot.</p>
      </div>
      <div class="wl-foot" data-watch-foot hidden>
        <button type="button" class="btn ghost" data-watch-export>Export CSV</button>
        <span class="muted" style="font-size:.85rem" data-watch-note></span>
      </div>
    </div>

    <div class="two-col">
      <div class="card">
        <h3 style="margin-bottom:14px">Signed in</h3>
        <div class="pa-rows">
          <div class="arow"><span>Email</span><b data-account-email>–</b></div>
          <div class="arow"><span>Member since</span><b data-account-since>–</b></div>
          <div class="arow"><span>Sign-in methods</span><b data-account-methods>–</b></div>
          <div class="arow"><span>Plan</span><b data-account-plan>–</b></div>
        </div>
        <div style="display:flex;gap:8px;margin-top:18px;flex-wrap:wrap">
          <button type="button" class="btn ghost" data-logout>Sign out</button>
          <a class="btn ghost" href="../app/">Open dashboard</a>
        </div>

        <h3 style="margin:24px 0 6px">My YouTube channel</h3>
        <p class="muted" style="font-size:.92rem;margin-bottom:12px">Your primary YouTube channel for your dashboard, monetization progress and weekly growth report. To track competitors, add them to your watchlist above.</p>
        <div class="pa-rows" style="margin-bottom:10px">
          <div class="arow"><span>Linked channel</span><b data-mychannel-current>Not set</b></div>
        </div>
        <form data-mychannel-form novalidate hidden style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">
          <input type="text" name="channel" placeholder="@yourhandle or channel link" autocomplete="off" aria-label="Your YouTube channel" style="flex:1;min-width:190px;margin:0">
          <button type="submit" class="btn ghost">Save my channel</button>
        </form>
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">
          <a href="../app/#channel" class="muted" style="font-size:.88rem">View channel insights →</a>
          <button type="button" class="link" data-mychannel-change hidden style="font-size:.88rem">Change channel</button>
        </div>
        <span class="fmsg" data-mychannel-msg></span>

        <div data-setpw-wrap hidden>
          <h3 style="margin:24px 0 6px" data-setpw-title>Add a password</h3>
          <p class="muted" style="font-size:.92rem;margin-bottom:12px">Optional. It gives you a second way in if you lose access to your email.</p>
          <form data-setpw-form novalidate>
            <label for="sp-password">New password</label>
            <div class="pwfield">
              <input id="sp-password" type="password" name="password" placeholder="At least 10 characters" autocomplete="new-password">
              <button type="button" class="pwshow" data-pw-show aria-label="Show password">Show</button>
            </div>
            <button type="submit" class="btn ghost" style="margin-top:12px">Save password</button>
            <span class="fmsg" data-setpw-msg></span>
          </form>
        </div>
      </div>
      <div class="card">
        <div data-plan-free>
          <h3 style="margin-bottom:6px">Passive Array Pro</h3>
          <p class="muted" style="font-size:.92rem;margin-bottom:14px">Watch up to 100 channels, get the Monday email with every mover on your list, export anything to CSV and get 1,000 MCP credits a day for your AI assistants. Every tool stays free either way.</p>
          <div class="plan-prices">
            <button type="button" class="btn" data-upgrade="monthly">$9 a month</button>
            <button type="button" class="btn ghost" data-upgrade="yearly">$79 a year</button>
            <button type="button" class="btn ghost" data-upgrade="lifetime">Lifetime, one payment</button>
          </div>
          <span class="fmsg" data-plan-msg></span>
        </div>
        <div data-plan-pro hidden>
          <h3 style="margin-bottom:6px">You are on Pro</h3>
          <p class="muted" style="font-size:.92rem;margin-bottom:14px">Thank you. It pays the hosting and keeps the ads off. Change card, switch plan or cancel any time.</p>
          <button type="button" class="btn ghost" data-portal>Manage billing</button>
          <span class="fmsg" data-plan-msg-pro></span>
        </div>

        <h3 style="margin:24px 0 6px">Weekly email</h3>
        <p class="muted" style="font-size:.92rem;margin-bottom:14px">Your own channel's weekly growth report (free), plus your watchlist movers every Monday (Pro).</p>
        <label class="pref"><input type="checkbox" data-pref-weekly><span>Send me the weekly email</span></label>
        <span class="fmsg" data-pref-msg></span>
        <h3 style="margin:24px 0 6px">Your data</h3>
        <p class="muted" style="font-size:.92rem;margin-bottom:14px">We hold your email address, your saved channel, your watchlist and the preference above. Nothing you type into a tool is stored. See the <a href="../privacy/">privacy policy</a>.</p>
        <button type="button" class="btn ghost danger" data-delete>Delete my data</button>
        <span class="fmsg" data-delete-msg></span>
      </div>
    </div>
    </div>
    ${mcpPanel()}
  </div>
  <div class="card" data-account-out hidden>
    <div data-account-out-default>
      <h3 style="margin-bottom:8px">You are not signed in</h3>
      <p class="muted" style="margin-bottom:16px">Sign in by email to keep a watchlist and manage your preferences. The tools do not need it.</p>
      <a class="btn" href="../login/">Go to sign in</a>
    </div>
    <div data-account-out-mcp hidden>
      <h3 style="margin-bottom:8px">Connect Passive Array to your AI assistant</h3>
      <p class="muted" style="margin-bottom:12px">Use live YouTube and Twitch data in Claude, ChatGPT, Cursor, VS Code and other MCP clients. You need a free account to get an API key, so we can give you your own daily credits.</p>
      <ul class="muted" style="margin:0 0 16px 18px;line-height:1.7">
        <li>Free: 50 credits a day, no card</li>
        <li>11 tools: channel stats, growth history, monetization check, keyword research, outlier videos and more</li>
        <li>Takes about a minute: sign up, create a key, paste it into your assistant</li>
      </ul>
      <a class="btn" href="../signup/" data-next="/account/#mcp">Create a free account</a>
      <a class="btn ghost" style="margin-left:8px" href="../login/" data-next="/account/#mcp">I have an account</a>
    </div>
  </div>
  <div class="card" data-account-loading>
    <p class="muted">Checking your session…</p>
  </div>`;
  return site.shell({ title: "Account", ogTitle: "Your Passive Array account", description: "Your watchlist, plan, email preferences and data.", path: "/account/", active: "", head: '<meta name="robots" content="noindex, nofollow">', body });
}

/* ------------------------------------------------------------ comparisons
   These pages exist because "vidiq alternative" and "tubebuddy alternative"
   are real searches, and because someone deciding between us deserves a
   straight answer including the parts where the other product wins. A
   comparison that only lists the competitor's faults is not persuasive and
   does not deserve to rank. */

const CHECKED = "November 2026";

function cmpTable(rows, them) {
  return `<div class="tablewrap"><table class="cmp">
    <thead><tr><th>What you want to do</th><th class="us">Passive Array</th><th>${esc(them)}</th></tr></thead>
    <tbody>${rows.map((r) => `<tr><td>${esc(r[0])}</td><td class="us">${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}</tbody>
  </table></div>`;
}

function comparePage(opts) {
  const n = site.tools.length;
  const body = `
  <div class="page-head">
    <div class="crumbs"><a href="../../">Home</a> / <a href="../">Compare</a> / ${esc(opts.them)}</div>
    <h1>${esc(opts.h1)}</h1>
    <p class="lead">${esc(opts.lead)}</p>
    <div class="meta"><b>CHECKED</b><span>${CHECKED}, from ${esc(opts.them)}'s own public pages</span></div>
  </div>

  <div class="card compare-strip">${cmpTable(opts.rows, opts.them)}
    <p class="note">${esc(opts.tableNote)}</p>
  </div>

  <div class="two-col" style="margin-top:28px">
    <div class="card prose">
      <h2 style="margin-top:0">The short answer</h2>
      ${opts.shortAnswer}

      <h2>Where ${esc(opts.them)} genuinely wins</h2>
      <p>These are not concessions for the sake of looking fair. They are things we cannot do, and if you need them, ${esc(opts.them)} is the better buy.</p>
      <ul>${opts.theyWin.map((x) => `<li>${x}</li>`).join("")}</ul>

      <h2>Where we win</h2>
      <ul>${opts.weWin.map((x) => `<li>${x}</li>`).join("")}</ul>

      <h2>Who should use which</h2>
      ${opts.whoShould}
    </div>
    <div>
      <div class="card">
        <h3 style="margin-bottom:10px">Try the overlap first</h3>
        <p class="muted" style="font-size:.92rem;margin-bottom:14px">These do the same job as the ${esc(opts.them)} features people use most, and they need no account.</p>
        <div style="display:grid;gap:8px">
          ${opts.tryTools.map((s) => {
            const t = site.tools.find((x) => x.slug === s);
            return t ? `<a class="btn ghost" href="../../creator-tools/${t.slug}/">${esc(t.name.replace(/^YouTube /, ""))}</a>` : "";
          }).join("")}
        </div>
      </div>
      <div class="card" style="margin-top:16px">
        <h3 style="margin-bottom:10px">On YouTube itself</h3>
        <p class="muted" style="font-size:.92rem;margin-bottom:14px">Both of them are best known for their browser extension. Ours is free and shows engagement rate, hidden tags and a keyword score on every video and search page, and suggests tags in Studio.</p>
        <a class="btn" href="../../youtube-extension/">See the extension</a>
      </div>
    </div>
  </div>

  ${opts.faq && opts.faq.length ? `<section class="card faq" style="margin-top:28px"><h2 style="margin-bottom:10px">Frequently asked questions</h2>${opts.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>` : ""}

  <div class="cta-band">
    <div><h3>Nothing to sign up for. Pick a tool and get an answer.</h3><p>${n} tools, no account, no card, no trial that expires.</p></div>
    <a class="btn mint" href="../../creator-tools/">Browse all ${n} tools</a>
  </div>`;

  const pageLd = site.webPageLd(opts.h1, SITE + opts.path, opts.description);
  return site.shell({
    title: opts.title,
    ogTitle: opts.h1,
    description: opts.description,
    path: opts.path,
    active: "compare",
    body,
    jsonld: opts.faq && opts.faq.length ? [pageLd, site.faqLd(opts.faq)] : pageLd,
  });
}

function vidiqPage() {
  const n = site.tools.length;
  return comparePage({
    them: "vidIQ",
    path: "/compare/vidiq-alternative/",
    title: "Free vidIQ Alternative",
    h1: "A free vidIQ alternative, with no account and no credit limit",
    lead: "vidIQ is a good product. This page is about the one thing it will not do, which is let you use it properly without signing up and, past a point, without paying.",
    description: `Passive Array is a free vidIQ alternative: ${n} tools for keywords, titles, tags and earnings, with no account, no AI credit limit and no trial.`,
    tableNote: `Checked ${CHECKED} against vidIQ's own pricing and tools pages. vidIQ's paid tiers do considerably more than this table shows; the comparison is deliberately limited to what you can do without paying, because that is what people searching for an alternative are asking about.`,
    rows: [
      ["Use it without creating an account", "Yes, nothing is gated", "No, sign-up required first"],
      ["Generate titles, descriptions and tags", "Unlimited", "Limited by a monthly AI credit allowance"],
      ["Keyword research", "Unlimited", "Limited on the free plan"],
      ["Score a title before publishing", "Yes, with every check shown", "Yes, on the paid tiers"],
      ["Channel statistics from the official API", "Yes", "Yes"],
      ["Browser extension", "Free", "Free, with paid features inside it"],
      ["Instagram, TikTok and Twitch tools", "Included", "YouTube and Instagram"],
      ["See the formula behind a number", "On every page", "No"],
      ["Cost to lift the limits", "There are no limits to lift", "From $16.58 a month, billed yearly"],
    ],
    shortAnswer: `<p>If you want keyword ideas, a title scored properly, tags inside the character limit, a description laid out for the two lines that matter, and an honest earnings range, everything here does that for nothing and asks for no email address.</p>
      <p>If you want vidIQ's coaching, its publishing and scheduling, or its daily personalised ideas tuned to your own channel's analytics, you need vidIQ. Those depend on a connection to your YouTube account that we deliberately do not ask for.</p>`,
    theyWin: [
      "<strong>Access to your own private analytics.</strong> Connect your channel and vidIQ can see watch time, click-through rate and traffic sources. We never ask for that access, so we can only ever work from public data.",
      "<strong>Daily personalised ideas and coaching.</strong> Their suggestions are tuned to your channel's own history. Ours are tuned to your topic.",
      "<strong>Publishing and scheduling.</strong> They can upload and manage videos for you. We are a set of calculators and generators, not a publishing tool.",
      "<strong>Tracking over time.</strong> They store your numbers and chart the trend. We store nothing, which is a privacy feature and a tracking limitation at the same time.",
      "<strong>Thumbnail generation.</strong> They will make you an image. We will not, because doing it well needs paid image generation.",
    ],
    weWin: [
      "<strong>No account, ever.</strong> No email, no Google sign-in, no card. Open a tool and use it.",
      "<strong>No credit limit.</strong> Generate a hundred titles today and a hundred tomorrow. There is no allowance to run down.",
      "<strong>The formula is on the page.</strong> Every estimate shows how it was calculated and what assumption drives each end of the range.",
      "<strong>No invented search volume.</strong> Nobody outside Google has YouTube's volume data. We show what the top results are actually doing instead of a modelled number presented as fact.",
      "<strong>More platforms.</strong> Instagram, TikTok, Twitch and X tools are included rather than being a different product.",
    ],
    whoShould: `<p><strong>Use Passive Array if</strong> you are deciding what to make, writing the title and description, checking a channel before a deal, or sanity-checking an earnings claim. Also if you simply do not want another subscription or another account.</p>
      <p><strong>Use vidIQ if</strong> you want software that watches your own channel continuously, tells you what to do next based on your own retention data, and publishes for you. That is a different job and worth paying for if you need it.</p>
      <p><strong>Plenty of people use both</strong>, which is entirely sensible. Ours costs nothing to keep in a browser tab.</p>`,
    tryTools: ["youtube-keyword-generator", "youtube-title-generator", "youtube-title-analyzer", "youtube-tag-generator", "youtube-money-calculator"],
    faq: [
      ["Is Passive Array really a free vidIQ alternative?", "For the research, title, tag, description and earnings jobs, yes, with no account and no credit allowance. It does not replace vidIQ's access to your own private channel analytics or its publishing features, because those require connecting your YouTube account."],
      ["Does Passive Array have a browser extension like vidIQ?", "Yes, and it is free. It shows engagement rate, hidden tags, views per day and a keyword score on YouTube's video, channel and search pages, and suggests tags inside YouTube Studio."],
      ["Do I need to sign up to use Passive Array?", "No. Every tool works without an account. An account is optional and only stores your email address and whether you want the weekly report."],
      ["Why does Passive Array not show search volume like vidIQ does?", "Because no tool outside Google has YouTube's search volume data. Any figure you see is modelled, usually from web search data. We show measured signals from the actual top results instead."],
    ],
  });
}

function tubebuddyPage() {
  const n = site.tools.length;
  return comparePage({
    them: "TubeBuddy",
    path: "/compare/tubebuddy-alternative/",
    title: "Free TubeBuddy Alternative",
    h1: "A free TubeBuddy alternative that does not need a Google sign-in",
    lead: "TubeBuddy is built around connecting to your YouTube account, which is exactly what makes it powerful and exactly what some people would rather not do. This is what you can get without that.",
    description: `Passive Array is a free TubeBuddy alternative: ${n} tools for keywords, tags, titles and earnings, with no Google sign-in and no paid tier.`,
    tableNote: `Checked ${CHECKED} against TubeBuddy's own features and pricing pages. TubeBuddy's paid plans include bulk channel management features that have no equivalent here by design, because they require write access to your YouTube account.`,
    rows: [
      ["Use it without signing in with Google", "Yes", "No, Google sign-in required"],
      ["Keyword research", "Unlimited", "Limited on the free plan"],
      ["Tag generation inside the 500-character limit", "Unlimited", "Limited on the free plan"],
      ["Title scoring before you publish", "Yes, every check shown", "Yes, on paid tiers"],
      ["Thumbnail A/B testing", "No", "Yes, a genuine strength"],
      ["Bulk edits across your videos", "No", "Yes, on paid tiers"],
      ["Instagram, TikTok and Twitch tools", "Included", "YouTube only"],
      ["See the formula behind a number", "On every page", "No"],
      ["Cost to lift the limits", "There are no limits to lift", "Paid monthly or annual plans"],
    ],
    shortAnswer: `<p>TubeBuddy's best features change things inside your YouTube account: testing two thumbnails against each other, editing end screens across a back catalogue, bulk-updating descriptions. All of that needs permission to write to your channel.</p>
      <p>We never ask for that permission, so we cannot do any of it. What we can do is everything that happens before you hit publish, and everything you would want to know about a channel that is not yours.</p>`,
    theyWin: [
      "<strong>Thumbnail A/B testing.</strong> Genuinely the best reason to pay for TubeBuddy. Running two thumbnails against each other on live traffic is the only reliable way to know which works, and it requires account access we do not have.",
      "<strong>Bulk editing.</strong> Updating end screens, cards or descriptions across hundreds of videos at once. If you have a large back catalogue this alone justifies the subscription.",
      "<strong>Your own channel's private analytics.</strong> Retention curves, click-through rate and traffic sources are invisible from outside. TubeBuddy can read them; nobody without your permission can.",
      "<strong>Published, tracked history.</strong> They keep your numbers over time and show the trend. We hold nothing, so every look is a fresh snapshot.",
    ],
    weWin: [
      "<strong>No Google sign-in.</strong> Nothing here touches your YouTube account, so there is no permission to grant and nothing to revoke later.",
      "<strong>Nothing is limited.</strong> No credit allowance, no locked buttons, no upgrade prompt in the middle of a task.",
      "<strong>Research any channel, not just your own.</strong> Comparison, quality scoring and engagement benchmarks work on anyone's public channel.",
      "<strong>The formula is shown.</strong> Every number says how it was produced, so you can argue with it rather than trust it blindly.",
      "<strong>Four platforms, not one.</strong> Instagram, TikTok, Twitch and X tools are included.",
    ],
    whoShould: `<p><strong>Use Passive Array if</strong> you are researching a topic, writing titles and tags, checking someone else's channel, or pricing a sponsorship. Also if you would rather not grant write access to your channel to any third party.</p>
      <p><strong>Use TubeBuddy if</strong> you want to test thumbnails properly or manage a large back catalogue. Nothing free replaces those, including us.</p>
      <p><strong>Using both is reasonable.</strong> Plan and write here, publish and test there.</p>`,
    tryTools: ["youtube-keyword-generator", "youtube-tag-generator", "youtube-title-analyzer", "youtube-channel-quality-checker", "youtube-thumbnail-downloader"],
    faq: [
      ["Is there a free TubeBuddy alternative?", "For keyword research, tags, titles, descriptions, channel checks and earnings estimates, Passive Array does those without an account or a paid tier. It does not replace thumbnail A/B testing or bulk editing, which require write access to your YouTube account."],
      ["Does Passive Array need access to my YouTube account?", "No. It reads only public data through the official YouTube API, so there is no permission to grant and nothing to revoke."],
      ["Can Passive Array A/B test thumbnails?", "No. Testing thumbnails against live traffic requires permission to change your video, which we do not ask for. TubeBuddy is the right tool for that."],
      ["Is Passive Array's extension like TubeBuddy's?", "It covers the research side: engagement rate, hidden tags, views per day and keyword scoring on video, channel and search pages, plus tag suggestions in Studio. It never changes anything on your channel by itself."],
    ],
  });
}

function compareHubPage() {
  const n = site.tools.length;
  const card = (href, name, text) => `<a class="card" href="${href}"><span class="tagline"><span class="plat" style="color:var(--deep)">COMPARISON</span></span><h3>${esc(name)}</h3><p>${esc(text)}</p></a>`;
  const body = `
  ${head("Compare", "How Passive Array compares", "Straight comparisons with the tools people weigh us against, including the parts where they are better. Checked " + CHECKED + ".")}
  <div class="grid c2">
    ${card("vidiq-alternative/", "Passive Array vs vidIQ", "What you get without the monthly AI credit allowance, and the three things vidIQ does that we cannot.")}
    ${card("tubebuddy-alternative/", "Passive Array vs TubeBuddy", "What you get without a Google sign-in, and why thumbnail A/B testing is still worth paying for.")}
  </div>

  <div class="card compare-strip" style="margin-top:24px">
    <h2 style="padding:14px 14px 0;font-size:1.25rem">The one-line version</h2>
    <div class="tablewrap"><table class="cmp">
      <thead><tr><th></th><th class="us">Passive Array</th><th>vidIQ</th><th>TubeBuddy</th></tr></thead>
      <tbody>
        <tr><td>Account needed</td><td class="us">No</td><td>Yes</td><td>Yes, Google</td></tr>
        <tr><td>Free tier limits</td><td class="us">None</td><td>Monthly AI credits</td><td>Feature limits</td></tr>
        <tr><td>Reads your private analytics</td><td class="us">No, by design</td><td>Yes, if connected</td><td>Yes, if connected</td></tr>
        <tr><td>Edits your channel</td><td class="us">No, by design</td><td>Yes</td><td>Yes</td></tr>
        <tr><td>Platforms covered</td><td class="us">YouTube, Instagram, TikTok, Twitch, X</td><td>YouTube, Instagram</td><td>YouTube</td></tr>
        <tr><td>Shows the formula</td><td class="us">Always</td><td>No</td><td>No</td></tr>
        <tr><td>Price</td><td class="us">Free</td><td>Free tier, paid from $16.58/mo billed yearly</td><td>Free tier, paid plans</td></tr>
      </tbody>
    </table></div>
    <p class="note">Both are capable products and neither is a scam. The honest summary is that they are subscriptions with a sample attached, and we are a free toolset with a narrower job. If you need software that watches and edits your own channel, pay them. If you need answers before you publish, you do not need to pay anyone.</p>
  </div>

  <div class="cta-band">
    <div><h3>Decide by using it, not by reading about it</h3><p>${n} tools, no account, no card.</p></div>
    <a class="btn mint" href="../creator-tools/">Browse all ${n} tools</a>
  </div>`;
  return site.shell({
    title: "Compare Passive Array vs vidIQ & TubeBuddy (Free Alternatives)",
    ogTitle: "Passive Array compared with vidIQ and TubeBuddy",
    description: "Honest comparisons of Passive Array with vidIQ and TubeBuddy, including what they do better. No account needed for any Passive Array tool.",
    path: "/compare/",
    active: "compare",
    body,
  });
}

/* ---------------------------------------------------------------- pricing */
function pricingPage() {
  const pro = require("../lib/pro.js");
  const n = site.tools.length;
  const live = site.tools.filter((t) => t.api === "youtube" || t.api === "twitch").length;
  const mo = pro.PRICE_MONTHLY;
  const yr = pro.PRICE_YEARLY;
  const yrPerMo = (yr / 12).toFixed(2);
  const yrSave = mo * 12 - yr;
  const yrPct = Math.round((yrSave / (mo * 12)) * 100);
  const life = pro.PRICE_LIFETIME, lifeLaunch = pro.PRICE_LIFETIME_LAUNCH, lifeSeats = pro.LIFETIME_LAUNCH_SEATS;
  const TICK = '<svg class="pt-yes" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Included"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const DASH = '<span class="pt-no" role="img" aria-label="Not included">–</span>';

  const pricingFaq = [
    ["What does Lifetime mean?", `One payment gives your account Pro for the lifetime of the product, with no renewals. It includes what Pro includes today: ${pro.PRO_WATCH} watched channels, the Monday email, CSV exports and 1,000 MCP credits a day. It does not include separate paid plans we may add later.`],
    ["How long is the $" + lifeLaunch + " launch price available?", `The first ${lifeSeats} Lifetime buyers pay $${lifeLaunch}. After that the price is $${life}. The pricing page shows how many launch places are left.`],
    ["Can I move from a monthly or yearly plan to Lifetime?", `Yes. Buy Lifetime from this page, then cancel your subscription from your <a href="../account/">account page</a> so it does not renew. Your Pro access continues without a break.`],
    ["Why is the yearly price shown per month?", `With yearly billing, Pro is $${yr} per year, which works out to $${yrPerMo} a month — saving $${yrSave} (${yrPct}%) compared with paying $${mo} every month. You pay $${yr} once a year, and the exact total is always shown above the button.`],
    ["Can I get a refund if Pro is not for me?", `Yes. Every paid plan comes with a full 14-day refund window: monthly, yearly and Lifetime. Cancel anytime in two clicks from your <a href="../account/">account page</a>, or read the full <a href="../refund-policy/">Refund &amp; Cancellation Policy</a>.`],
    ["How do payments, invoices and VAT work?", `Payments are processed by <strong>Polar (polar.sh)</strong>, our Merchant of Record. Polar accepts global cards, Apple Pay and Google Pay, handles sales tax and VAT automatically, and gives you downloadable invoices inside the Customer Portal. Passive Array never sees your card number.`],
    ["How do MCP credits work on Free vs. Pro?", `Every free account gets 50 MCP credits a day (about 1,500 a month) to pull live YouTube and Twitch data inside Claude, ChatGPT, Cursor or VS Code. Pro raises that to 1,000 credits a day (about 30,000 a month). Credits reset daily at 00:00 UTC and failed calls cost nothing. See every tool and credit cost on the <a href="../mcp">MCP docs page</a>.`],
    ["What happens to my watchlist if I cancel Pro?", `Your Pro features stay active until the end of your current paid billing period. After that, all ${n} tools and research feeds stay free; your account returns to Free limits (${pro.FREE_WATCH} watched channels and 50 daily MCP credits), and you will not be charged again.`],
    ["Will any free tool move behind Pro later?", `No. Every tool that is free today stays free without ads or an account. Pro only pays for recurring server work that scales with usage: daily channel snapshots, the Monday mover email, CSV exports and higher daily MCP allowances.`],
  ];

  const pageLd = site.webPageLd(
    "Passive Array Pricing",
    SITE + "/pricing/",
    `${n} free tools for creators and brands, with an optional Pro plan for channel watching, CSV exports and MCP credits.`
  );

  const body = `
  <div class="hub-hero price-hero">
    <div class="crumbs"><a href="../">Home</a> / Pricing</div>
    <h1>Free tools. Pro when you track channels every day.</h1>
    <p class="intro">All ${n} tools stay free with no account. Pro watches up to ${pro.PRO_WATCH} channels for you, emails you who moved, and exports the data.</p>
    <div class="bill-toggle" role="group" aria-label="Billing period" data-bill-toggle data-monthly="${mo}" data-yearly="${yr}">
      <button type="button" data-bill-opt="monthly" aria-pressed="false">Monthly</button>
      <button type="button" class="on" data-bill-opt="yearly" aria-pressed="true">Yearly <span class="bill-save">Save ${yrPct}%</span></button>
    </div>
    <span class="bill-hint">14-day full refund on every paid plan · Cancel a subscription in two clicks</span>
  </div>

  <div class="plans plans3">
    <div class="card plan">
      <div class="plan-top"><span class="k">FREE</span><span class="pill">No account needed</span></div>
      <div class="price">$0</div>
      <p class="muted plan-sub">Every tool, with no limits and no sign-up.</p>
      <ul class="plain">
        <li><b>All ${n} tools</b>, ${live} with live YouTube and Twitch data</li>
        <li><b>Chrome extension</b> and the research feeds</li>
        <li><b>Watch ${pro.FREE_WATCH} channels</b> with a free account</li>
        <li><b>50 <a href="../mcp">MCP credits</a> a day</b> for AI assistants</li>
      </ul>
      <a class="btn ghost wide" href="../creator-tools/" style="margin-top:auto">Use the free tools</a>
    </div>

    <div class="card plan pro">
      <div class="plan-top"><span class="k">PRO</span><span class="pill good" data-pro-badge>Save $${yrSave}/year</span></div>
      <div class="price" data-pro-price>$${yrPerMo}<small>/month</small></div>
      <p class="muted plan-sub" data-pro-sub>Billed $${yr} per year (save $${yrSave} vs. $${mo}/mo). Renews automatically. Cancel in two clicks.</p>
      <ul class="plain">
        <li><b>Watch ${pro.PRO_WATCH} channels</b> with daily snapshots and 7 and 30-day change</li>
        <li><b>The Monday email:</b> every channel on your list, sorted by who moved most</li>
        <li><b>CSV export</b> of your watchlist and the outlier and Shorts feeds</li>
        <li><b>1,000 <a href="../mcp">MCP credits</a> a day</b>, 20 times the free allowance</li>
      </ul>
      <a class="btn wide" href="../account/" style="margin-top:auto" data-pro-cta data-plan="yearly">Go Pro — $${yr}/year</a>
      <span class="fmsg" data-pro-msg></span>
      <p class="note plan-trust" data-pro-note><a href="../refund-policy/">14-day full refund</a> · Payments, VAT and invoices by Polar. We never see your card number.</p>
    </div>

    <div class="card plan life" data-life data-life-launch="${lifeLaunch}" data-life-regular="${life}">
      <div class="plan-top"><span class="k">LIFETIME</span><span class="pill" data-life-badge>Launch price</span></div>
      <div class="price"><span data-life-price>$${lifeLaunch}</span><small>once</small> <s class="price-was" data-life-was>$${life}</s></div>
      <p class="plan-sub" data-life-sub>One payment, no renewals. $${lifeLaunch} for the first ${lifeSeats} buyers, then $${life}.</p>
      <ul class="plain">
        <li><b>Everything in Pro</b>, for the lifetime of the product</li>
        <li><b>Never billed again.</b> Costs less than two years of yearly Pro</li>
        <li><b>${pro.PRO_WATCH} watched channels</b>, Monday email, CSV exports</li>
        <li><b>1,000 MCP credits a day</b> for AI assistants</li>
      </ul>
      <a class="btn mint wide" href="../account/" style="margin-top:auto" data-life-cta>Get Lifetime — $${lifeLaunch}</a>
      <span class="fmsg" data-life-msg></span>
      <p class="note plan-trust"><span data-life-left>Limited to the first ${lifeSeats} buyers at this price.</span> <a href="../refund-policy/">14-day full refund</a>.</p>
    </div>
  </div>

  <div class="card price-table" style="margin-top:28px">
    <h2>Compare the plans</h2>
    <div class="tablewrap"><table class="pt">
      <thead><tr><th scope="col"><span class="sr">Feature</span></th><th scope="col">Free</th><th scope="col">Pro</th><th scope="col" class="pt-life">Lifetime</th></tr></thead>
      <tbody>
        <tr class="pt-group"><th scope="rowgroup" colspan="4">Tools</th></tr>
        <tr><th scope="row">All ${n} creator tools<small>No limits, no account</small></th><td>${TICK}</td><td>${TICK}</td><td class="pt-life">${TICK}</td></tr>
        <tr><th scope="row">Live YouTube and Twitch data<small>${live} tools read the official APIs</small></th><td>${TICK}</td><td>${TICK}</td><td class="pt-life">${TICK}</td></tr>
        <tr><th scope="row">Chrome extension</th><td>${TICK}</td><td>${TICK}</td><td class="pt-life">${TICK}</td></tr>
        <tr><th scope="row">Research feeds<small>Keywords, outlier videos and Shorts</small></th><td>${TICK}</td><td>${TICK}</td><td class="pt-life">${TICK}</td></tr>
        <tr class="pt-group"><th scope="rowgroup" colspan="4">Channel tracking</th></tr>
        <tr><th scope="row">Channels on your watchlist</th><td>${pro.FREE_WATCH}</td><td>${pro.PRO_WATCH}</td><td class="pt-life">${pro.PRO_WATCH}</td></tr>
        <tr><th scope="row">Daily snapshots, 7 and 30-day change<small>On your account page</small></th><td>${DASH}</td><td>${TICK}</td><td class="pt-life">${TICK}</td></tr>
        <tr><th scope="row">Monday email of who moved</th><td>${DASH}</td><td>${TICK}</td><td class="pt-life">${TICK}</td></tr>
        <tr class="pt-group"><th scope="rowgroup" colspan="4">Data</th></tr>
        <tr><th scope="row">CSV export of your watchlist</th><td>${DASH}</td><td>${TICK}</td><td class="pt-life">${TICK}</td></tr>
        <tr><th scope="row">CSV export of the outlier and Shorts feeds</th><td>${DASH}</td><td>${TICK}</td><td class="pt-life">${TICK}</td></tr>
        <tr><th scope="row">MCP credits a day for AI assistants<small>Claude, ChatGPT, Cursor</small></th><td>50</td><td>1,000</td><td class="pt-life">1,000</td></tr>
        <tr class="pt-group"><th scope="rowgroup" colspan="4">Billing</th></tr>
        <tr><th scope="row">Price</th><td>$0</td><td>$${mo} a month or $${yr} a year</td><td class="pt-life">$${lifeLaunch} once, then $${life}</td></tr>
        <tr><th scope="row">Renews</th><td>${DASH}</td><td>Automatically, until you cancel</td><td class="pt-life">Never</td></tr>
        <tr><th scope="row">14-day full refund</th><td>${DASH}</td><td>${TICK}</td><td class="pt-life">${TICK}</td></tr>
      </tbody>
    </table></div>
  </div>

  <div class="price-adds">
    <h2>What Pro does that the free tools cannot</h2>
    <div class="grid c3">
      <div class="card"><h3>It watches for you</h3><p>A free lookup shows a channel today. Pro records up to ${pro.PRO_WATCH} channels every day, so you see who is growing, who stalled and by how much over 7 and 30 days.</p></div>
      <div class="card"><h3>It tells you on Monday</h3><p>One email a week lists every channel you watch, sorted by who moved most. You find out about a competitor's breakout without checking each channel by hand.</p></div>
      <div class="card"><h3>It gives you the data</h3><p>Export your watchlist and the outlier and Shorts feeds to CSV, and pull live numbers into Claude, ChatGPT or Cursor with 1,000 MCP credits a day.</p></div>
    </div>
    <p class="note">Every tool that is free today stays free. Pro pays for the daily tracking, the email and the exports, which cost money to run as the lists grow. No ads, and nothing you type is sold.</p>
  </div>

  <div class="card dfy-band" style="margin-top:24px">
    <div class="dfy-main">
      <span class="k">DONE-FOR-YOU SERVICE · FOUNDER-LED</span>
      <h2>Want hands-on YouTube SEO instead of DIY tools?</h2>
      <p class="muted">Founder Nasir Uddin audits your channel, researches winning keywords and outlier topics, and optimizes your titles, descriptions, tags, thumbnails and playlists — worldwide, using YouTube Studio's limited Editor role (never your Google password).</p>
      <ul class="dfy-points">
        <li>48-hour channel audit</li>
        <li>Monthly video SEO</li>
        <li>Channel setup &amp; relaunch</li>
        <li>Fixed quote after a free quick look</li>
      </ul>
    </div>
    <div class="dfy-actions">
      <a class="btn" href="../youtube-seo-service/">View YouTube SEO packages</a>
      <a class="btn ghost" href="../founder/">Meet Nasir Uddin</a>
    </div>
  </div>

  <div class="card compare-strip" style="margin-top:28px">
    <h2 style="padding:14px 14px 0;font-size:1.25rem">Compared with the paid options</h2>
    <div class="tablewrap"><table class="cmp">
      <thead><tr><th></th><th class="us">Passive Array</th><th><a href="../compare/vidiq-alternative/">vidIQ</a></th><th><a href="../compare/tubebuddy-alternative/">TubeBuddy</a></th></tr></thead>
      <tbody>
        <tr><td>Entry price</td><td class="us">Free ($0)</td><td>Free tier (150 AI credits/mo), then $16.58/mo yearly ($19 monthly)</td><td>Free tier, then paid plans</td></tr>
        <tr><td>Free tier limits</td><td class="us">None on all ${n} web tools</td><td>Monthly AI credit allowance (no rollover)</td><td>Feature limits</td></tr>
        <tr><td>Paid plans</td><td class="us">$${mo}/mo or $${yr}/yr ($${yrPerMo}/mo), for tracking, exports &amp; MCP</td><td>Boost $16.58/mo ($199/yr) · MAX $39/mo ($468/yr)</td><td>Paid monthly or yearly plans</td></tr>
        <tr><td>MCP for Claude / ChatGPT</td><td class="us">50 credits/day Free · 1,000/day Pro</td><td>Shared from monthly AI credits (150/mo on Free)</td><td>Not offered</td></tr>
        <tr><td>Watchlist &amp; CSV export</td><td class="us">${pro.FREE_WATCH} channels Free · ${pro.PRO_WATCH} + Monday email + CSV on Pro</td><td>Paid tiers (per-channel limits)</td><td>Paid tiers</td></tr>
        <tr><td>Account required to start</td><td class="us">No</td><td>Yes</td><td>Yes (Google)</td></tr>
        <tr><td>Refund &amp; cancellation</td><td class="us"><a href="../refund-policy/">14-day full refund</a>, 2-click cancel</td><td>Renews automatically; cancel anytime</td><td>Varies by plan</td></tr>
      </tbody>
    </table></div>
    <p class="note">Checked ${CHECKED} from both companies' public pricing pages. Prices change; <a href="../contact/">tell us</a> if this is stale. Full detail on the <a href="../compare/">comparison pages</a>.</p>
  </div>

  <div class="card faq" style="margin-top:28px">
    <h2 style="margin:0 0 12px;font-size:1.3rem">Pricing &amp; billing questions</h2>
    ${pricingFaq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join("")}
  </div>`;
  return site.shell({
    title: `Pricing: Free Tools, Pro $${mo}/mo, Lifetime $${lifeLaunch}`,
    ogTitle: "Passive Array pricing: free tools, Pro and a one-payment Lifetime plan",
    description: `All ${n} Passive Array tools are free with no account. Pro ($${mo}/mo or $${yr}/yr) adds a ${pro.PRO_WATCH}-channel watchlist, a Monday email and CSV exports. Lifetime is $${lifeLaunch} once for the first ${lifeSeats} buyers.`,
    path: "/pricing/",
    active: "pricing",
    body,
    jsonld: [pageLd, site.faqLd(pricingFaq)],
  });
}

/* -------------------------------------------------------------------- FAQ */
const FAQ_SECTIONS = [
  ["About the tools", [
    ["Is Passive Array really free?", "Yes, and there is no trial to expire. Every tool works without an account, without a card and without a credit limit. The site runs on free hosting and free API allowances, which is why it can stay that way."],
    ["Do I need an account?", "No. Every tool works without one. A free account adds a watchlist of up to 3 channels and the weekly email preference, and holds nothing else."],
    ["Will the tools I use today start costing money?", "No. Pro, at $9 a month, only covers the things that cost real money to run: watching up to 100 channels with daily snapshots, the Monday email and CSV export. Every tool and research feed stays free."],
    ["Is there a catch, like ads or selling my data?", "There are no ads and nothing you type is sold or shared. Most tools never send your input anywhere at all; the ones that do say so on the page." + (ANALYTICS_ON ? " We do count which tools get used, with Google Analytics, and only after you accept it in the banner. You can turn it back off from the Cookie choices link in the footer." : "")],
  ]],
  ["Where the numbers come from", [
    ["How accurate are the earnings figures?", "They are ranges, not payslips. Revenue per thousand views swings with niche, audience country and Shorts share, so any single figure would be misleading. We show the range and the assumption behind each end, and you can change the assumptions."],
    ["Why does the subscriber count not match YouTube exactly?", "YouTube rounds public subscriber counts to three significant figures in its API, so 1,234,567 reaches every third-party tool as 1.23M. Views and video counts are exact."],
    ["Why do you not show search volume for keywords?", "Because nobody outside Google has YouTube's search volume. Every tool showing one is modelling it, then presenting the guess with a precision it has not earned. We show what the top results are actually doing, which is measured."],
    ["Why are the Instagram and TikTok tools based on numbers I type in?", "Neither platform offers a free public API for follower and engagement data, and scraping them breaks their terms. Rather than build on something that would break or get us blocked, those tools ask you for the numbers and are honest about it."],
    ["What does the quality score actually measure?", "Engagement rate against the benchmark for that channel size, views per subscriber, upload consistency and channel age, combined into a score out of 100. The page lists each part and its weight."],
  ]],
  ["Using the tools", [
    ["A tool says the quota is used up. What now?", "The live YouTube and Twitch tools run on a free daily allowance that resets at midnight Pacific time. Everything that does not need live data keeps working."],
    ["Can I link to a result?", "Yes. Most tools accept the input in the address, for example adding ?channel=@handle, and every result page has a copy-link button."],
    ["Is there a browser extension?", "Yes, and it is free. It puts engagement rate, hidden tags, views per day and a keyword score on YouTube's video, channel and search pages, and suggests tags inside YouTube Studio."],
    ["Do the AI generators make things up?", "They are instructed not to, and they only work from what you type. If an input is empty they write a [placeholder] in square brackets rather than inventing a fact, a number or a testimonial."],
  ]],
  ["Compared with other tools", [
    ["How is this different from vidIQ?", "vidIQ is a subscription with a free sample attached: a monthly AI credit allowance and a sign-up before you see anything. Here nothing is gated. vidIQ does things we cannot, such as reading your own private analytics and publishing for you. The full comparison is on its own page."],
    ["How is this different from TubeBuddy?", "TubeBuddy connects to your YouTube account and can change things inside it, including running thumbnail A/B tests, which is genuinely worth paying for. We never ask for that access, so we cover everything that happens before you publish."],
    ["Should I use Passive Array instead of paying for one of them?", "For research, titles, tags, descriptions, channel checks and pricing, yes. If you need thumbnail testing, bulk editing or coaching tuned to your own retention data, pay for the tool that does it. Plenty of people use both."],
  ]],
];

function faqPage() {
  const all = FAQ_SECTIONS.flatMap(([, qs]) => qs);
  const body = `
  ${head("FAQ", "Questions and straight answers", "Including the awkward ones about where the numbers come from and what we cannot do.")}
  ${FAQ_SECTIONS.map(([title, qs]) => `
    <h2 style="margin:32px 0 12px;font-size:1.3rem">${esc(title)}</h2>
    <div class="card faq">${qs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
  `).join("")}
  <div class="cta-band">
    <div><h3>Not answered here?</h3><p>Ask directly. Replies come by email, usually within two working days.</p></div>
    <a class="btn mint" href="../contact/">Ask a question</a>
  </div>`;
  return site.shell({
    title: "Frequently Asked Questions: Free YouTube & Creator Tools",
    ogTitle: "Passive Array FAQ",
    description: "Is it really free, where do the numbers come from, why is there no search volume, and how it compares with vidIQ and TubeBuddy.",
    path: "/faq/",
    active: "",
    narrow: true,
    body,
    jsonld: {
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: all.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  });
}

/* ---------------------------------------------------------------- founder
   The founder page. Facts about the person come from the LinkedIn profile
   (October 2026); every automation listed under "running on this site" is a
   real system on passivearray.com that a visitor can check. */
const FOUNDER = {
  name: "Nasir Uddin",
  role: "SEO and AI Automation Specialist, Founder of Passive Array",
  short: "SEO and AI automation specialist",
  photo: "/founder-nasir.jpg",
  linkedin: "https://www.linkedin.com/in/seoconsultantnasir/",
  github: "https://github.com/nasiruddin-ai",
  location: "Dhaka, Bangladesh",
  since: 2022, // first SEO role, ShopyLabs, March 2022
  experience: [
    { title: "Digital Marketing Specialist", place: "Squareko", dates: "Jan 2026 to present", where: "Dhaka, Bangladesh", text: "SEO, paid campaigns and marketing automation for a Squarespace web design agency." },
    { title: "Search Engine Optimization Specialist", place: "Olynex, UI/UX design agency", dates: "Feb 2025 to Jan 2026", where: "Bogra, Rajshahi, Bangladesh", text: "SEO and e-commerce SEO for agency clients." },
    { title: "Search Engine Optimization Manager", place: "ShopyLabs", dates: "Mar 2022 to Feb 2025", where: "Dhaka, Bangladesh", text: "E-commerce and affiliate SEO, including the AffiHero affiliate site and a new store launch." },
  ],
  education: [{ title: "Honours, Economics", place: "National University, Bangladesh", dates: "2019 to 2024" }],
  certifications: [
    { title: "E-commerce and off-page SEO", place: "Olynex", dates: "May 2025" },
    { title: "Graphic and UI Design", place: "Skills for Employment Investment Program (SEIP)", dates: "Apr 2023" },
  ],
  skills: {
    "Search engine optimisation": ["Technical SEO", "E-commerce SEO", "Local SEO", "Programmatic SEO", "Off-page SEO and link building", "Answer engine optimisation (AEO)", "Internal linking and site architecture"],
    "AI and automation": ["n8n workflows", "AI agents for support and bookings", "Claude and LLM APIs", "Scheduled data pipelines", "Automated reporting and email digests", "Chrome extensions", "IndexNow and search pinging"],
    "Growth and ads": ["Google Ads", "Facebook Ads Manager", "Performance marketing for local businesses", "Content marketing", "Email marketing", "Copywriting"],
    "Data and tools": ["Google Search Console", "Google Analytics 4", "Ahrefs", "YouTube Data API", "Node.js", "Vercel", "Redis (Upstash)"],
  },
};

function founderPage() {
  const f = FOUNDER;
  const n = site.tools.length;
  const live = site.tools.filter((t) => t.api === "youtube" || t.api === "twitch").length;
  const years = new Date().getFullYear() - f.since;
  const ic = (d) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    seo: ic('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6M11 8v6"/>'),
    bolt: ic('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
    chart: ic('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    clock: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    mail: ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
    pages: ic('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
    ping: ic('<path d="M4 12a8 8 0 0 1 16 0M8 12a4 4 0 0 1 8 0"/><circle cx="12" cy="12" r="1"/>'),
    bot: ic('<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9 17h6"/>'),
    ext: ic('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 8.5h8.2M8.9 13.7 4.8 6.6M15.1 13.8l-4.2 7.1"/>'),
  };
  const automations = [
    [I.clock, "Daily YouTube data pipeline", "A scheduled job scans a growing index of channels every morning, measures each new upload against the channel's own median and publishes the breakouts.", "../research/outliers/", "See the outlier feed"],
    [I.chart, "Channel tracking with snapshots", "Watched channels are snapshotted daily, so the dashboard shows real 7-day and 30-day change instead of estimates.", "../app/", "Open the dashboard"],
    [I.mail, "Automated weekly digests", "Every Monday the watchlist movers are compiled and emailed to members, without anyone pressing a button.", "../pricing/", "How Pro works"],
    [I.pages, "Programmatic SEO at scale", `${n} tool pages, each with a long-form guide, FAQ markup and topic-cluster linking, generated from one data source and checked against the code.`, "../creator-tools/", "Browse the tools"],
    [I.ping, "Instant indexing", "Changed pages are detected from content fingerprints and pushed to search engines through IndexNow, with sitemap dates that only move when content does.", "../blog/", "Read the guides"],
    [I.ext, "AI inside the tools people already use", "A Chrome extension that reads YouTube pages and suggests tags inside YouTube Studio, ranked by what top videos actually use.", "../youtube-extension/", "See the extension"],
  ];
  const pillars = [
    [I.seo, "SEO", "Technical, e-commerce and local SEO, programmatic page systems, internal linking and answer-engine optimisation, measured in Search Console rather than guessed."],
    [I.bolt, "AI automation", "n8n workflows, AI agents that answer customers and take bookings, LLM-powered writers with guardrails, and scheduled pipelines that collect and report data on their own."],
    [I.chart, "Performance marketing", "Google and Meta campaigns for local businesses, tied to the same measurement so ads and organic search are judged by one set of numbers."],
  ];
  const process = [
    ["01", "Audit", "Find where time and traffic leak: thin pages, manual reporting, slow replies to customers, repeated copy-paste work."],
    ["02", "Automate", "Build the smallest system that removes the repetition: a workflow, an agent, a page template or a scheduled job."],
    ["03", "Measure", "Track the result with real numbers, keep what works, switch off what does not."],
  ];
  const timeline = [
    ...f.experience.map((e) => ({ when: e.dates, title: e.title, place: e.place + " · " + e.where, text: e.text })),
    { when: "2026", title: "Founded Passive Array", place: "passivearray.com", text: `${n} free creator tools, research feeds, a Chrome extension and a tracking dashboard, all built and automated in-house.`, top: true },
    ...f.certifications.map((c) => ({ when: c.dates, title: c.title, place: c.place, text: "Certification" })),
    ...f.education.map((e) => ({ when: e.dates, title: e.title, place: e.place, text: "" })),
  ];
  const tl = [timeline.find((x) => x.top)].concat(timeline.filter((x) => !x.top));

  const body = `
  <style>
    .fp{--r:22px}
    .fp-hero{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,.75fr);gap:48px;align-items:center;padding:28px 0 8px}
    .fp-k{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;background:var(--soft);color:var(--deep);font-size:.76rem;font-weight:700;letter-spacing:.07em}
    :root[data-theme="dark"] .fp-k{color:var(--mint)}
    .fp-hero h1{font-size:clamp(2.3rem,5vw,3.8rem);letter-spacing:-.035em;line-height:1.04;margin:18px 0 12px}
    .fp-hero h1 span{background:linear-gradient(135deg,var(--teal),var(--indigo));-webkit-background-clip:text;background-clip:text;color:transparent}
    .fp-lead{font-size:1.15rem;color:var(--muted);max-width:58ch;line-height:1.6}
    .fp-ctas{display:flex;gap:12px;flex-wrap:wrap;margin-top:24px}
    .fp-ctas .btn{height:48px;padding:0 22px}
    .fp-photo{position:relative}
    .fp-photo img{width:100%;height:auto;aspect-ratio:1/1;object-fit:cover;border-radius:28px;display:block;box-shadow:0 30px 70px -30px rgba(15,22,38,.65)}
    .fp-badge{position:absolute;left:-18px;bottom:22px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 16px;box-shadow:0 18px 40px -20px rgba(15,22,38,.5);font-size:.85rem}
    .fp-badge b{display:block;font-size:1.05rem}
    .fp-facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:34px 0 8px}
    .fp-facts div{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px}
    .fp-facts b{display:block;font-size:1.7rem;letter-spacing:-.02em;color:var(--deep)}
    :root[data-theme="dark"] .fp-facts b{color:var(--mint)}
    .fp-facts span{font-size:.86rem;color:var(--muted)}
    .fp-sec{padding:56px 0 0}
    .fp-sec>h2{font-size:clamp(1.6rem,3vw,2.2rem);letter-spacing:-.03em}
    .fp-sec>.sub{color:var(--muted);margin:8px 0 22px;max-width:62ch}
    .fp-grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
    .fp-card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:24px;display:flex;flex-direction:column;gap:10px}
    .fp-card h3{font-size:1.1rem}
    .fp-card p{color:var(--muted);font-size:.93rem;line-height:1.6}
    .fp-ic{width:44px;height:44px;border-radius:13px;display:flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(135deg,var(--teal),var(--indigo))}
    .fp-card a.more{margin-top:auto;font-weight:600;font-size:.88rem}
    .fp-story{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,.7fr);gap:24px;align-items:start}
    .fp-story .fp-card p{font-size:1rem;color:var(--text);opacity:.88}
    .fp-quote{background:linear-gradient(135deg,var(--ink),#2B3A6B);color:#fff;border-radius:var(--r);padding:28px}
    .fp-quote p{font-size:1.15rem;line-height:1.55}
    .fp-quote span{display:block;margin-top:14px;font-size:.85rem;opacity:.75}
    .fp-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
    .fp-steps .num{font-size:2.2rem;font-weight:700;letter-spacing:-.04em;color:var(--deep)}
    :root[data-theme="dark"] .fp-steps .num{color:var(--mint)}
    .fp-skills{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
    .fp-chips{display:flex;flex-wrap:wrap;gap:8px}
    .fp-chips span{padding:7px 12px;border-radius:999px;background:var(--soft);color:var(--deep);font-size:.86rem;font-weight:500}
    :root[data-theme="dark"] .fp-chips span{color:var(--mint)}
    .fp-tl{position:relative;padding-left:26px}
    .fp-tl::before{content:"";position:absolute;left:7px;top:6px;bottom:6px;width:2px;background:var(--line)}
    .fp-tl .it{position:relative;padding:0 0 24px}
    .fp-tl .it::before{content:"";position:absolute;left:-25px;top:6px;width:14px;height:14px;border-radius:50%;background:var(--card);border:3px solid var(--teal)}
    .fp-tl .it.top::before{background:var(--teal)}
    .fp-tl .when{font-size:.8rem;font-weight:600;color:var(--muted);letter-spacing:.02em}
    .fp-tl h3{font-size:1.05rem;margin:2px 0}
    .fp-tl .place{font-size:.9rem;color:var(--muted)}
    .fp-tl p{font-size:.92rem;color:var(--muted);margin-top:4px}
    .fp-cta{margin:56px 0 0;background:linear-gradient(135deg,var(--teal),var(--indigo));color:#fff;border-radius:26px;padding:40px;display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap}
    .fp-cta h2{font-size:clamp(1.5rem,3vw,2rem);letter-spacing:-.02em;color:#fff}
    .fp-cta p{opacity:.9;margin-top:6px;max-width:52ch}
    .fp .fp-cta a.btn{background:#fff;color:#1F2A44}
    .fp .fp-cta a.btn:hover{color:#1F2A44}
    .fp .fp-cta a.btn.ghost{background:transparent;color:#fff;border-color:rgba(255,255,255,.5)}
    .fp .fp-cta a.btn.ghost:hover{color:#fff}
    @media(max-width:960px){.fp-hero,.fp-story{grid-template-columns:1fr}.fp-photo{max-width:340px}.fp-grid3,.fp-steps{grid-template-columns:1fr 1fr}.fp-facts{grid-template-columns:1fr 1fr}.fp-skills{grid-template-columns:1fr}}
    @media(max-width:600px){.fp-grid3,.fp-steps{grid-template-columns:1fr}.fp-badge{left:12px}.fp-cta{padding:28px}}
  </style>
  <div class="fp">
  <div class="crumbs" style="padding-top:24px"><a href="../">Home</a> / <a href="../about/">About</a> / Founder</div>

  <section class="fp-hero">
    <div>
      <span class="fp-k">FOUNDER · ${esc(f.short.toUpperCase())}</span>
      <h1>${esc(f.name)}. <span>SEO that compounds, automation that runs itself.</span></h1>
      <p class="fp-lead">I help businesses grow organic traffic and replace repetitive marketing work with AI automations: n8n workflows, AI agents, programmatic SEO and scheduled data pipelines. Passive Array is the proof: ${n} free tools, built and run on the same systems I build for others.</p>
      <div class="fp-ctas">
        <a class="btn" href="../contact/">Work with me</a>
        <a class="btn ghost" href="${f.linkedin}" rel="noopener me" target="_blank">LinkedIn</a>
      </div>
    </div>
    <div class="fp-photo">
      <img src="${f.photo}" alt="${esc(f.name)}, ${esc(f.short)} and founder of Passive Array" width="560" height="560">
      <div class="fp-badge"><b>${esc(f.location)}</b>Working with teams worldwide</div>
    </div>
  </section>

  <div class="fp-facts">
    <div><b>${years}+ years</b><span>in SEO, since ${f.since}</span></div>
    <div><b>${n}</b><span>free tools built and shipped</span></div>
    <div><b>2</b><span>automated data jobs running daily</span></div>
    <div><b>${live}</b><span>tools on live API data</span></div>
  </div>

  <section class="fp-sec">
    <h2>What I do</h2>
    <p class="sub">Three disciplines that work best together: get found, automate the busywork, and measure everything with real numbers.</p>
    <div class="fp-grid3">${pillars.map(([i, h, p]) => `<div class="fp-card"><span class="fp-ic">${i}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("")}</div>
  </section>

  <section class="fp-sec">
    <h2>Automations running on this site</h2>
    <p class="sub">Not a portfolio of screenshots. Each of these is live on passivearray.com right now, and you can open it.</p>
    <div class="fp-grid3">${automations.map(([i, h, p, href, link]) => `<div class="fp-card"><span class="fp-ic">${i}</span><h3>${esc(h)}</h3><p>${p}</p><a class="more" href="${href}">${esc(link)}</a></div>`).join("")}</div>
  </section>

  <section class="fp-sec fp-story">
    <div class="fp-card">
      <h2 style="font-size:1.5rem">Why I built Passive Array</h2>
      <p>I have worked in SEO since ${f.since}, first on e-commerce and affiliate sites, then for design agencies. The same problem kept coming up: creator-stats tools showed a teaser, asked for an email or a card, and then gave a number that was often a guess dressed up as a fact.</p>
      <p>So I built the opposite. Passive Array loads the result first, shows the formula under every estimate, and never presents a model as a measurement. Live YouTube and Twitch numbers come from the official APIs; where a platform has no free API, the tool says so.</p>
      <p>It is also where I test every automation I build: the daily data jobs, the digests, the programmatic pages and the indexing pipeline all run here first.</p>
    </div>
    <div class="fp-quote">
      <p>"Automate the repetitive work, keep the judgment human, and never publish a number you cannot show the working for."</p>
      <span>${esc(f.name)}</span>
    </div>
  </section>

  <section class="fp-sec">
    <h2>How I work</h2>
    <p class="sub">A short loop, repeated until the system pays for itself.</p>
    <div class="fp-steps">${process.map(([n2, h, p]) => `<div class="fp-card"><span class="num">${n2}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("")}</div>
  </section>

  <section class="fp-sec">
    <h2>Skills</h2>
    <p class="sub">From my LinkedIn profile and the systems behind this site.</p>
    <div class="fp-skills">${Object.entries(f.skills).map(([g, list]) => `<div class="fp-card"><h3>${esc(g)}</h3><div class="fp-chips">${list.map((s) => `<span>${esc(s)}</span>`).join("")}</div></div>`).join("")}</div>
  </section>

  <section class="fp-sec">
    <h2>Experience and education</h2>
    <p class="sub">The short version. The full history is on <a href="${f.linkedin}" rel="noopener me" target="_blank">LinkedIn</a>.</p>
    <div class="fp-card"><div class="fp-tl">${tl.map((x) => `<div class="it${x.top ? " top" : ""}"><div class="when">${esc(x.when)}</div><h3>${esc(x.title)}</h3><div class="place">${esc(x.place)}</div>${x.text ? `<p>${esc(x.text)}</p>` : ""}</div>`).join("")}</div></div>
  </section>

  <section class="fp-sec">
    <h2>Principles</h2>
    <div class="fp-grid3">
      <div class="fp-card"><h3>Ranges, not fake precision</h3><p>Earnings and prices show a low and a high, with the assumption behind each. Nothing modelled is passed off as measured.</p></div>
      <div class="fp-card"><h3>Admit where others win</h3><p>The <a href="../compare/vidiq-alternative/">vidIQ comparison</a> and <a href="../compare/tubebuddy-alternative/">TubeBuddy comparison</a> say plainly what those tools do better.</p></div>
      <div class="fp-card"><h3>Free stays free</h3><p>No ads and no affiliate links. The <a href="../pricing/">pricing page</a> explains the optional Pro plan; see <a href="../about/">about Passive Array</a> and the <a href="../faq/">FAQ</a>.</p></div>
    </div>
  </section>

  <section class="fp-cta">
    <div>
      <h2>Need SEO or an automation built?</h2>
      <p>Tell me what eats your team's time or where traffic stalls. I will tell you honestly whether automation or SEO can fix it.</p>
    </div>
    <div class="fp-ctas" style="margin:0">
      <a class="btn" href="../contact/">Get in touch</a>
      <a class="btn ghost" href="../youtube-seo-service/">YouTube SEO service</a>
      <a class="btn ghost" href="${f.linkedin}" rel="noopener me" target="_blank">Connect on LinkedIn</a>
    </div>
  </section>
  </div>`;

  const allSkills = Object.values(f.skills).flat();
  const person = {
    "@type": "Person", name: f.name, jobTitle: f.role,
    description: `${f.short} based in ${f.location} and founder of Passive Array.`,
    image: SITE + f.photo, url: SITE + "/founder/", sameAs: [f.linkedin, f.github],
    worksFor: { "@type": "Organization", name: BRAND, url: SITE },
    address: { "@type": "PostalAddress", addressLocality: "Dhaka", addressCountry: "BD" },
    alumniOf: f.education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.place })),
    hasCredential: f.certifications.map((c) => ({ "@type": "EducationalOccupationalCredential", name: c.title, recognizedBy: { "@type": "Organization", name: c.place } })),
    knowsAbout: allSkills,
  };
  const profile = { "@context": "https://schema.org", "@type": "ProfilePage", url: SITE + "/founder/", mainEntity: person };
  return site.shell({
    title: f.name + ": SEO and AI Automation Specialist",
    ogTitle: f.name + ", SEO and AI automation specialist, founder of Passive Array",
    description: `${f.name} is an SEO and AI automation specialist in ${f.location}: n8n workflows, AI agents, programmatic SEO and data pipelines. Founder of Passive Array.`,
    path: "/founder/",
    active: "about",
    body,
    jsonld: profile,
  });
}

/* ---------------------------------------------------------------- YouTube SEO service
   The one paid service, sold by the founder. No prices on the page: every
   package asks for a quote on WhatsApp. Promises the work, never a result. */
const WHATSAPP = "8801770223898";
const waLink = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

function youtubeSeoServicePage() {
  const f = FOUNDER;
  const n = site.tools.length;
  const years = Math.max(4, new Date().getFullYear() - f.since);
  const ic = (d) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const chat = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z"/></svg>`;
  const mailIc = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`;
  const check = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>`;
  const cross = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`;
  const services = [
    [ic('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'), "Keyword & topic research", "Topics and search phrases pulled from YouTube autocomplete and live competitor velocity. No invented search volumes."],
    [ic('<path d="M4 6h16M4 12h10M4 18h7"/>'), "Titles, descriptions & tags", "Every upload built around one clear search intent: mobile-friendly CTR titles, timestamped chapters, and ranked 500-char tag sets."],
    [ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>'), "Thumbnail & hook audit", "Actionable feedback on your thumbnail composition and first 30 seconds — the two levers that drive CTR and retention."],
    [ic('<path d="M4 6h16M4 10h16M4 14h10M4 18h10"/><path d="m17 15 3 2-3 2z"/>'), "Playlists & channel architecture", "Playlists, homepage sections, channel trailer, and internal video linking structured to maximize session watch time."],
    [ic('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'), "Monthly analytics report", "Clear breakdown of impressions, CTR, watch time, and subscriber growth from YouTube Studio with next month's priorities."],
    [ic('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'), "Global & multilingual SEO", "Research and metadata tailored to your target market — US, UK, EU, Middle East, South Asia, or worldwide in English, Bengali, Spanish, Hindi, and more."],
  ];
  const audiences = [
    ["Creators & Educators", "Turn consistent uploads into compounding search and suggested views without guessing keywords."],
    ["Faceless & Niche Channels", "Spot breakout outlier topics early and package videos with high-CTR titles and clean metadata."],
    ["Brands & Businesses", "Build a high-intent YouTube funnel that ranks for buyer keywords and drives leads worldwide."],
  ];
  const packages = [
    { name: "Channel audit", kind: "One-off · 48h delivery", text: "A deep-dive audit of your channel with a prioritized roadmap you can execute immediately.", items: ["Review of your last 20 uploads", "Keyword gaps & 15+ winning topic ideas", "Title, thumbnail & description rewrites", "Monetization & policy readiness check", "Prioritized 30-day action plan"] },
    { name: "Monthly video SEO", kind: "Ongoing · Most chosen", text: "End-to-end optimization for every new upload so each video launches with full search & browse backing.", items: ["Custom keyword research per upload", "CTR titles, descriptions, tags & chapters", "Thumbnail & 30-sec hook notes pre-publish", "Playlist, card & end-screen linking", "Monthly YouTube Analytics report"], top: true },
    { name: "Channel setup or relaunch", kind: "One-off · Full foundation", text: "Built for new channels or pivots that need clean niche positioning and structure from day one.", items: ["Niche & competitor gap research", "Channel positioning, bio, banner & links", "Keyword-rich playlists & home sections", "Optimization of existing core videos", "30-day launch content roadmap"] },
  ];
  const nots = [
    "Buy views, subscribers, likes or comments",
    "Use bots, sub-for-sub or engagement groups",
    "Guarantee overnight viral views or monetization",
    "Ask for your Google account password",
    "Reupload or spin other creators' content",
  ];
  const steps = [
    ["01", "Share your channel", "Send your channel link via WhatsApp or email with your target audience and goals."],
    ["02", "Free initial check", "I audit your channel using Passive Array's live tools and share honest feedback — free, no obligation."],
    ["03", "Clear scope & quote", "You get a fixed price and deliverable timeline tailored to your upload schedule before anything starts."],
    ["04", "Optimize & report", "You grant limited Editor access in YouTube Studio, I optimize your uploads, and you get monthly performance reports."],
  ];
  const faq = [
    ["How much does it cost?", "Pricing depends on your upload frequency and package scope. Send your channel link on WhatsApp or via the contact form and you will receive a fixed quote before any work begins."],
    ["Do you work with international channels outside Bangladesh?", "Yes. Clients work with me from the US, UK, Europe, Middle East, and South Asia. Keyword research is localized to your target country and language."],
    ["What languages do you support?", "English and Bengali natively, plus localized YouTube keyword and metadata optimization for Spanish, Hindi, Arabic, and global English markets."],
    ["How long until I see results?", "Title and metadata updates on new uploads can lift impressions within days. Sustainable search and suggested traffic typically compounds over 60 to 90 days."],
    ["Do you need my Google password?", "Never. You invite me inside YouTube Studio under Settings → Permissions with a limited Editor role, which you can revoke in one click."],
    ["Do you guarantee views or monetization?", "No ethical SEO specialist guarantees algorithm outcomes. Anyone promising guaranteed views is usually using bots, which risks channel termination. I guarantee thorough research, clean optimization, and transparent reporting."],
    ["Do the free tools stay free?", `Yes. All ${n} tools on Passive Array remain 100% free with no sign-up. This service is for creators and brands who want hands-on execution.`],
  ];

  const expHtml = f.experience.map((e) => `
    <div class="ys-exp-item">
      <span class="ys-exp-dot" aria-hidden="true"></span>
      <div>
        <div class="ys-exp-top"><b>${esc(e.title)}</b><span>${esc(e.dates)}</span></div>
        <div class="ys-exp-place">${esc(e.place)} · ${esc(e.where)}</div>
        <p>${esc(e.text)}</p>
      </div>
    </div>`).join("");

  const body = `
  <style>
    .ys{--r:22px}
    .ys-hero{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);gap:44px;align-items:center;padding:28px 0 8px}
    .ys-k{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;background:var(--soft);color:var(--deep);font-size:.76rem;font-weight:700;letter-spacing:.07em}
    :root[data-theme="dark"] .ys-k{color:var(--mint)}
    .ys-hero h1{font-size:clamp(2.2rem,4.6vw,3.45rem);letter-spacing:-.035em;line-height:1.08;margin:18px 0 14px}
    .ys-hero h1 span{color:var(--deep)}
    :root[data-theme="dark"] .ys-hero h1 span{color:var(--mint)}
    .ys-lead{font-size:1.1rem;color:var(--muted);max-width:58ch;line-height:1.65}
    .ys-ctas{display:flex;gap:12px;flex-wrap:wrap;margin-top:24px}
    .ys-ctas .btn{height:48px;padding:0 22px;display:inline-flex;align-items:center;gap:8px}
    .ys-trust{display:flex;flex-wrap:wrap;gap:10px 22px;margin-top:22px;font-size:.86rem;color:var(--muted);font-weight:500}
    .ys-trust span{display:inline-flex;align-items:center;gap:6px}
    .ys-trust svg{color:var(--teal);flex:none}
    .ys-panel{background:var(--card);border:1px solid var(--line);border-radius:24px;padding:26px;box-shadow:var(--shadow)}
    :root[data-theme="dark"] .ys-panel{background:linear-gradient(160deg,#162038,#1B2847);border-color:rgba(143,211,199,.22)}
    .ys-panel-head{display:flex;align-items:center;gap:14px;padding-bottom:18px;border-bottom:1px solid var(--line);margin-bottom:18px}
    .ys-panel-head img{width:64px;height:64px;border-radius:50%;object-fit:cover;border:2px solid var(--teal);flex:none}
    .ys-panel-head b{display:block;font-size:1.05rem;color:var(--text)}
    .ys-panel-head span{display:block;font-size:.82rem;color:var(--muted)}
    .ys-panel h2{font-size:1.05rem;color:var(--text);margin-bottom:12px}
    .ys-panel ul{list-style:none;padding:0;margin:0;display:grid;gap:11px;font-size:.93rem}
    .ys-panel li{display:flex;gap:10px;align-items:flex-start;line-height:1.45;color:var(--muted)}
    .ys-panel li svg{flex:none;color:var(--teal);margin-top:3px}
    :root[data-theme="dark"] .ys-panel li svg{color:var(--mint)}
    .ys-sec{padding:56px 0 0}
    .ys-sec>h2{font-size:clamp(1.6rem,3vw,2.2rem);letter-spacing:-.03em}
    .ys-sec>.sub{color:var(--muted);margin:8px 0 22px;max-width:62ch}
    .ys-grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
    .ys-card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:24px;display:flex;flex-direction:column;gap:10px}
    .ys-card h3{font-size:1.1rem}
    .ys-card p{color:var(--muted);font-size:.93rem;line-height:1.6}
    .ys-ic{width:44px;height:44px;border-radius:13px;display:flex;align-items:center;justify-content:center;color:#fff;background:var(--teal)}
    .ys-founder{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:28px;align-items:start;background:var(--card);border:1px solid var(--line);border-radius:26px;padding:32px}
    .ys-fprofile{display:flex;flex-direction:column;gap:16px}
    .ys-fphoto{display:flex;align-items:center;gap:18px}
    .ys-fphoto img{width:112px;height:112px;border-radius:20px;object-fit:cover;border:2px solid var(--teal);box-shadow:0 12px 30px -12px rgba(42,157,143,.45);flex:none}
    .ys-fphoto h3{font-size:1.35rem;margin-bottom:2px}
    .ys-fphoto .frole{font-size:.92rem;color:var(--deep);font-weight:600}
    :root[data-theme="dark"] .ys-fphoto .frole{color:var(--mint)}
    .ys-fphoto .floc{font-size:.82rem;color:var(--muted);margin-top:4px}
    .ys-fstats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    .ys-fstats div{background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:12px 14px}
    .ys-fstats b{display:block;font-size:1.35rem;color:var(--deep);line-height:1.1}
    :root[data-theme="dark"] .ys-fstats b{color:var(--mint)}
    .ys-fstats span{font-size:.78rem;color:var(--muted)}
    .ys-flinks{display:flex;flex-wrap:wrap;gap:10px}
    .ys-flinks a{font-size:.86rem;font-weight:600;padding:7px 13px;border-radius:10px;border:1px solid var(--line);color:var(--text)}
    .ys-flinks a:hover{border-color:var(--teal);color:var(--deep)}
    :root[data-theme="dark"] .ys-flinks a:hover{color:var(--mint)}
    .ys-exp{display:grid;gap:18px;border-left:2px solid var(--line);padding-left:20px;margin-left:6px}
    .ys-exp-item{position:relative}
    .ys-exp-dot{position:absolute;left:-27px;top:6px;width:12px;height:12px;border-radius:50%;background:var(--teal);border:2px solid var(--card)}
    .ys-exp-top{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline}
    .ys-exp-top b{font-size:1rem;color:var(--text)}
    .ys-exp-top span{font-size:.78rem;font-weight:600;color:var(--deep);background:var(--soft);padding:2px 9px;border-radius:999px}
    :root[data-theme="dark"] .ys-exp-top span{color:var(--mint)}
    .ys-exp-place{font-size:.84rem;color:var(--muted);font-weight:500;margin:2px 0 4px}
    .ys-exp-item p{font-size:.88rem;color:var(--muted);line-height:1.55;margin:0}
    .ys-pk.top{border:2px solid var(--teal);box-shadow:0 24px 50px -30px rgba(42,157,143,.6)}
    .ys-pk .kind{font-size:.75rem;font-weight:700;letter-spacing:.08em;color:var(--deep);text-transform:uppercase}
    :root[data-theme="dark"] .ys-pk .kind{color:var(--mint)}
    .ys-pk ul{list-style:none;padding:0;margin:4px 0 8px;display:grid;gap:9px;font-size:.93rem}
    .ys-pk li{display:flex;gap:9px;align-items:flex-start}
    .ys-pk li svg{flex:none;color:var(--teal);margin-top:3px}
    .ys-pk .price{font-weight:600;margin-top:auto}
    .ys-pk .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:normal;text-align:center;height:auto;min-height:46px;padding:10px 16px}
    .ys-cta a.btn{white-space:normal;height:auto;min-height:48px;padding:10px 20px}
    .ys-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
    .ys-no{list-style:none;padding:0;margin:0;display:grid;gap:12px}
    .ys-no li{display:flex;gap:10px;align-items:flex-start}
    .ys-no li svg{flex:none;color:#C2410C;margin-top:3px}
    :root[data-theme="dark"] .ys-no li svg{color:#FB923C}
    .ys-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
    .ys-steps .num{font-size:2rem;font-weight:700;letter-spacing:-.04em;color:var(--deep)}
    :root[data-theme="dark"] .ys-steps .num{color:var(--mint)}
    .ys-cta{margin:56px 0 0;background:linear-gradient(135deg,var(--teal),var(--indigo));color:#fff;border-radius:26px;padding:40px;display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap}
    .ys-cta h2{font-size:clamp(1.5rem,3vw,2rem);letter-spacing:-.02em;color:#fff}
    .ys-cta p{opacity:.92;margin-top:6px;max-width:52ch}
    .ys-cta-btns{display:flex;flex-wrap:wrap;gap:12px}
    .ys .ys-cta a.btn{background:#fff;color:#1F2A44;display:inline-flex;align-items:center;gap:8px}
    .ys .ys-cta a.btn:hover{color:#1F2A44}
    .ys .ys-cta a.btn.sec{background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.35)}
    @media(max-width:960px){.ys-hero,.ys-founder{grid-template-columns:1fr}.ys-grid3{grid-template-columns:1fr 1fr}.ys-steps{grid-template-columns:1fr 1fr}.ys-two{grid-template-columns:1fr}}
    @media(max-width:600px){.ys-grid3,.ys-steps{grid-template-columns:1fr}.ys-cta,.ys-founder{padding:24px}}
  </style>
  <div class="ys">
  <div class="crumbs" style="padding-top:24px"><a href="../">Home</a> / YouTube SEO service</div>

  <section class="ys-hero">
    <div>
      <span class="ys-k">WORLDWIDE YOUTUBE SEO · DONE FOR YOU</span>
      <h1>YouTube SEO that brings real viewers — <span>by the founder who built the tools.</span></h1>
      <p class="ys-lead">I research winning topics, write high-CTR titles, descriptions and tags, audit your thumbnails, and structure your channel for global search and suggested reach. Clean, white-hat SEO only — trusted by creators and brands worldwide.</p>
      <div class="ys-ctas">
        <button type="button" class="btn" data-wa="${esc(waLink("Hi Nasir, I'd like a free first look at my YouTube channel: "))}">${chat}Get Free Channel Look (WhatsApp)</button>
        <a class="btn ghost" href="../contact/">${mailIc}Request Quote via Email</a>
      </div>
      <div class="ys-trust">
        <span>${check}Worldwide &amp; multilingual</span>
        <span>${check}No Google password needed</span>
        <span>${check}100% white-hat SEO</span>
      </div>
    </div>
    <div class="ys-panel">
      <div class="ys-panel-head">
        <img src="${f.photo}" alt="${esc(f.name)}, ${esc(f.role)}" width="64" height="64">
        <div>
          <b>${esc(f.name)}</b>
          <span>SEO Specialist since ${f.since} · Founder of Passive Array</span>
        </div>
      </div>
      <h2>Included in every optimization</h2>
      <ul>
        <li>${check}<span>Keyword research from live YouTube search &amp; outlier data</span></li>
        <li>${check}<span>CTR-focused titles, descriptions, chapters &amp; 500-char tags</span></li>
        <li>${check}<span>Thumbnail &amp; first-30-second hook review pre-publish</span></li>
        <li>${check}<span>Monthly YouTube Studio analytics &amp; growth report</span></li>
        <li>${check}<span>Localized for US, UK, EU, South Asia &amp; global markets</span></li>
      </ul>
    </div>
  </section>

  <section class="ys-sec">
    <h2>Who this is built for</h2>
    <p class="sub">Whether you are growing a personal channel or scaling a business funnel, every strategy is tailored to your niche and target country.</p>
    <div class="ys-grid3">${audiences.map(([h, p]) => `<div class="ys-card"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("")}</div>
  </section>

  <section class="ys-sec">
    <h2>What the service covers</h2>
    <p class="sub">Everything that decides whether your video gets discovered, clicked, and watched across search and suggested feeds.</p>
    <div class="ys-grid3">${services.map(([i, h, p]) => `<div class="ys-card"><span class="ys-ic">${i}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("")}</div>
  </section>

  <section class="ys-sec" id="strategist">
    <h2>Meet your strategist &amp; experience</h2>
    <p class="sub">Your channel is handled directly by me — never outsourced to junior freelancers or automated spam scripts.</p>
    <div class="ys-founder">
      <div class="ys-fprofile">
        <div class="ys-fphoto">
          <img src="${f.photo}" alt="${esc(f.name)}, ${esc(f.short)}" width="112" height="112">
          <div>
            <h3>${esc(f.name)}</h3>
            <div class="frole">${esc(f.role)}</div>
            <div class="floc">${esc(f.location)} · Serving clients worldwide</div>
          </div>
        </div>
        <div class="ys-fstats">
          <div><b>${years}+ yrs</b><span>Hands-on SEO experience</span></div>
          <div><b>${n} tools</b><span>Built at Passive Array</span></div>
          <div><b>3+ roles</b><span>Agency &amp; e-commerce SEO</span></div>
          <div><b>100%</b><span>White-hat YouTube policy</span></div>
        </div>
        <p class="muted" style="font-size:.92rem;line-height:1.6">I combine 4+ years of agency, e-commerce, and technical SEO experience with the exact live YouTube data pipelines and Chrome extension I engineered for Passive Array.</p>
        <div class="ys-flinks">
          <a href="../founder/">Full Bio &amp; Stack &rarr;</a>
          <a href="${f.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
          <a href="${f.github}" target="_blank" rel="noopener">GitHub</a>
        </div>
      </div>
      <div class="ys-exp">
        <div class="ys-exp-item">
          <span class="ys-exp-dot" aria-hidden="true"></span>
          <div>
            <div class="ys-exp-top"><b>Founder &amp; Creator Tool Builder — Passive Array</b><span>2026 to present</span></div>
            <div class="ys-exp-place">passivearray.com · Global</div>
            <p>Engineered ${n} free creator tools, a Chrome extension for YouTube Studio tag &amp; monetization intelligence, and daily outlier research pipelines.</p>
          </div>
        </div>
        ${expHtml}
      </div>
    </div>
  </section>

  <section class="ys-sec">
    <h2>Packages</h2>
    <p class="sub">Every channel has different upload volume and competition. You get a transparent fixed quote after a free quick audit.</p>
    <div class="ys-grid3">${packages.map((p) => `<div class="ys-card ys-pk${p.top ? " top" : ""}">
      <span class="kind">${esc(p.kind)}</span>
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.text)}</p>
      <ul>${p.items.map((x) => `<li>${check}<span>${esc(x)}</span></li>`).join("")}</ul>
      <span class="price">Custom fixed quote</span>
      <button type="button" class="btn${p.top ? "" : " ghost"}" data-wa="${esc(waLink(`Hi Nasir, I'm interested in the ${p.name} package for my channel: `))}">${chat}Get Quote on WhatsApp</button>
    </div>`).join("")}</div>
  </section>

  <section class="ys-sec ys-two">
    <div class="ys-card">
      <h2 style="font-size:1.4rem">What I will never do</h2>
      <p>Shortcuts that violate YouTube's Terms of Service can destroy monetization or terminate a channel. None of these are ever used.</p>
      <ul class="ys-no">${nots.map((x) => `<li>${cross}<span>${esc(x)}</span></li>`).join("")}</ul>
    </div>
    <div class="ys-card">
      <h2 style="font-size:1.4rem">Tools that power your channel</h2>
      <p>Every optimization uses the same live YouTube Data API research, outlier detection, and competitor tag intelligence that power Passive Array.</p>
      <p>You can inspect any keyword score, monetization signal, or competitor tag yourself at any time — zero black-box guesswork.</p>
      <p style="margin-top:auto"><a href="../research/outliers/">Explore daily outlier videos &rarr;</a> · <a href="../youtube-extension/">See the Chrome extension &rarr;</a></p>
    </div>
  </section>

  <section class="ys-sec">
    <h2>How it works</h2>
    <p class="sub">Four simple steps — you get an honest channel check before paying anything.</p>
    <div class="ys-steps">${steps.map(([k, h, p]) => `<div class="ys-card"><span class="num">${k}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("")}</div>
  </section>

  <section class="ys-sec">
    <h2>Frequently asked questions</h2>
    <div class="card faq" style="margin-top:18px">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
  </section>

  <section class="ys-cta">
    <div>
      <h2>Ready to grow your channel?</h2>
      <p>Send your YouTube channel link for a free, honest first look — available worldwide via WhatsApp or email.</p>
    </div>
    <div class="ys-cta-btns">
      <button type="button" class="btn" data-wa="${esc(waLink("Hi Nasir, here is my YouTube channel link for a free first look: "))}">${chat}WhatsApp +880 1770-223898</button>
      <a class="btn sec" href="../contact/">${mailIc}Send via Email</a>
    </div>
  </section>
  </div>`;

  const service = {
    "@context": "https://schema.org", "@type": "Service",
    name: "YouTube SEO Service", serviceType: "YouTube SEO & Channel Optimization",
    url: SITE + "/youtube-seo-service/",
    description: "Global done-for-you YouTube SEO: keyword research, CTR titles, descriptions, tags, thumbnail review, channel architecture and monthly reporting.",
    provider: { "@type": "Person", name: FOUNDER.name, image: SITE + FOUNDER.photo, url: SITE + "/founder/", worksFor: { "@type": "Organization", name: BRAND, url: SITE } },
    areaServed: "Worldwide", availableChannel: { "@type": "ServiceChannel", availableLanguage: ["en", "bn", "es", "hi", "ar"], serviceUrl: "https://passivearray.com/contact/" },
    hasOfferCatalog: { "@type": "OfferCatalog", name: "YouTube SEO packages", itemListElement: packages.map((p) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: p.name, description: p.text } })) },
  };
  return site.shell({
    title: "YouTube SEO Service: Global Channel & Video Optimization",
    ogTitle: "Global YouTube SEO Service by Nasir Uddin | Passive Array",
    description: "Done-for-you YouTube SEO for global creators & brands: keyword research, CTR titles, tags, thumbnail review and monthly analytics by Nasir Uddin.",
    path: "/youtube-seo-service/",
    active: "seo-service",
    body,
    jsonld: [service, site.faqLd(faq)],
  });
}

// Keys are site paths, so a key may contain slashes for a nested page.
const PAGES = {
  "youtube-seo-service": youtubeSeoServicePage,
  founder: founderPage,
  about: aboutPage,
  contact: contactPage,
  pricing: pricingPage,
  faq: faqPage,
  compare: compareHubPage,
  "compare/vidiq-alternative": vidiqPage,
  "compare/tubebuddy-alternative": tubebuddyPage,
  privacy: privacyPage,
  terms: termsPage,
  "refund-policy": refundPolicyPage,
  login: loginPage,
  signup: signupPage,
  account: accountPage,
};

// Pages that carry a noindex tag: they are functional, not content, so they
// stay out of the sitemap and out of robots.
const NOINDEX = ["login", "signup", "account"];

function buildInto(dist) {
  const fs = require("fs");
  const path = require("path");
  for (const [slug, make] of Object.entries(PAGES)) {
    const dir = path.join(dist, slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), make());
  }
  return {
    all: Object.keys(PAGES).map((s) => `/${s}/`),
    indexable: Object.keys(PAGES).filter((s) => !NOINDEX.includes(s)).map((s) => `/${s}/`),
    noindex: NOINDEX.map((s) => `/${s}/`),
  };
}

module.exports = { buildInto, PAGES, NOINDEX };
