// Pages Google knows about but has not crawled yet, from the Search Console export saved in
// data/gsc-not-indexed.json. The link templates use it to give those pages internal links from
// pages Google already crawls. To refresh it: export the report again and replace "paths".
const { paths } = require("../data/gsc-not-indexed.json");
const WAITING = new Set(paths);
const isWaiting = (p) => WAITING.has(p);
module.exports = { isWaiting, WAITING };
