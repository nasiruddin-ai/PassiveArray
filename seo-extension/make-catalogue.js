// Writes tools.json: the list of SEO suite tools the panel's Tools tab shows.
// Run by pack.js. The suite is the source of truth, so tools.json is generated and git-ignored.
const fs = require("fs");
const path = require("path");

function build() {
  const PA = require("../seo-suite/kit.js");
  fs.readdirSync(path.join(__dirname, "../seo-suite/tools")).filter((f) => f.endsWith(".js")).sort()
    .forEach((f) => require("../seo-suite/tools/" + f));
  const seen = new Set();
  return PA.tools.filter((t) => !seen.has(t.slug) && seen.add(t.slug)).map((t) => ({
    slug: t.slug,
    name: t.name,
    cat: t.cat,
    takesUrl: (t.fields || []).some((f) => f.type === "url" || f.id === "url"),
  }));
}
function write() {
  const list = build();
  fs.writeFileSync(path.join(__dirname, "tools.json"), JSON.stringify(list));
  return list.length;
}

module.exports = { build, write };
if (require.main === module) console.log("tools.json: " + write() + " tools");
