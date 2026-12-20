/* Passive Array SEO: service worker. Owns every network call.
   The panel and the Google overlay ask for data with messages, so requests come from the
   extension's own origin and results are cached in one place.

   Privacy: a domain is sent to passivearray.com only when the popup or panel is opened on it, or it appears
   in a Google results page the user is looking at. Search queries and page content are never sent.
   Tab changes alone read the cache and send nothing. */
importScripts("vendor/kit.js", "format.js", "client.js");

const BASE = "https://passivearray.com";
const client = PAX.makeClient({ fetch: (url, opt) => fetch(url, Object.assign({ credentials: "omit" }, opt)), base: BASE });

// The icon opens the popup (manifest action.default_popup); the popup's button opens the side panel.
// Chrome remembers this setting, so it is set to false explicitly for anyone who had an earlier version.
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }).catch(() => {});

/* Cache entries are { t: saved at, ttl, v }. How long an answer is kept is PAX.cacheTtl's call:
   good answers for hours, failures not at all. */
async function peek(key) {
  const hit = (await chrome.storage.session.get(key))[key];
  return hit && Date.now() - hit.t < hit.ttl ? hit.v : undefined;
}
async function keep(key, kind, v) {
  const ttl = PAX.cacheTtl(kind, v);
  if (!ttl) return;
  try { await chrome.storage.session.set({ [key]: { t: Date.now(), ttl, v } }); } catch (e) { /* session storage full: serve uncached */ }
}
async function cached(key, kind, make) {
  const hit = await peek(key);
  if (hit !== undefined) return hit;
  const v = await make();
  await keep(key, kind, v);
  return v;
}

const HANDLERS = {
  async "pax-site"(m) {
    const domain = PAX.lookupDomain(m.domain);
    if (!domain) return null;
    return cached("site:" + domain, "site", () => client.site(domain));
  },
  async "pax-speed"(m) {
    const u = PA.url(m.url);
    if (!u || !PAX.lookupDomain(u.href)) return null;
    return cached("speed:" + u.origin, "speed", () => client.speed(u.origin + "/"));
  },
  async "pax-domains"(m) {
    const list = (Array.isArray(m.list) ? m.list : []).slice(0, 40).map(PAX.lookupDomain).filter(Boolean);
    const out = {}, missing = [];
    for (const d of list) {
      const hit = await peek("dom:" + d);
      if (hit !== undefined) out[d] = hit; else missing.push(d);
    }
    if (missing.length) {
      const fresh = await client.domains(missing);
      for (const d of missing) { out[d] = fresh[d]; await keep("dom:" + d, "domain", fresh[d]); }
    }
    return out;
  },
};

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (sender.id !== chrome.runtime.id || !msg || !Object.prototype.hasOwnProperty.call(HANDLERS, msg.type)) return false;
  HANDLERS[msg.type](msg).then(reply, () => reply(null));
  return true;
});
