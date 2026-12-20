/* Passive Array SEO: the Auto / Light / Dark switch, shared by the popup and the side panel.
   Loaded in the <head> so the saved theme is on the page before anything is drawn.
   Saved in the extension's localStorage: the popup and the panel share it, and each hears the
   other change it through the window "storage" event. Auto follows the system setting. */
(function (g) {
  "use strict";
  var node = typeof module === "object" && module.exports;
  var PAX = g.PAX = g.PAX || {};
  var MODES = ["auto", "light", "dark"];
  var KEY = "pax-theme";

  function valid(m) { return MODES.indexOf(m) >= 0 ? m : "auto"; }

  var theme = PAX.theme = {
    KEY: KEY,
    MODES: MODES,
    next: function (m) { return MODES[(MODES.indexOf(valid(m)) + 1) % MODES.length]; },
    load: function (store) { try { return valid(store && store.getItem(KEY)); } catch (e) { return "auto"; } },
    save: function (store, m) { try { store.setItem(KEY, valid(m)); } catch (e) { /* storage full or blocked: the switch still works for this page */ } },
    /* Light and Dark are set on <html>; Auto leaves it to prefers-color-scheme. */
    apply: function (root, m) {
      m = valid(m);
      if (m === "auto") root.removeAttribute("data-theme");
      else root.setAttribute("data-theme", m);
    },
  };

  if (node) module.exports = PAX;
  else if (g.document) theme.apply(g.document.documentElement, theme.load(g.localStorage));
})(typeof globalThis !== "undefined" ? globalThis : this);
