import { mkdirSync, readFileSync, rmSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { abs } from "../src/layout.mjs";
import { buildAll } from "../src/pages.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(join(root, "config", "site.config.json"), "utf8"));

const unrelatedAgencyDomain = "creatives" + "den.com";
if (!config.SITE_URL || String(config.SITE_URL).includes(unrelatedAgencyDomain)) {
  throw new Error("Set SITE_URL to the domain Dennis controls. Do not use the unrelated agency domain.");
}

const pages = buildAll(config);
for (const page of pages) {
  const dest = join(root, page.file);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, page.html);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .filter((page) => page.sitemap)
  .map((page) => `  <url><loc>${abs(config.SITE_URL, page.path)}</loc><lastmod>${config.LASTMOD}</lastmod></url>`)
  .join("\n")}
</urlset>
`;
writeFileSync(join(root, "sitemap.xml"), sitemap);
writeFileSync(join(root, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${abs(config.SITE_URL, "/sitemap.xml")}\n`);
writeFileSync(join(root, "audit-status.json"), `${JSON.stringify({
  cap: config.AUDIT_SPOTS_CAP,
  taken: config.AUDIT_SPOTS_TAKEN,
}, null, 2)}\n`);

for (const old of ["about.html", "contact.html", "services.html", "portfolio.html"]) {
  rmSync(join(root, old), { force: true });
}
// /marketing-en-espanol/ now redirects to /marketing-digital/. Drop the stale built page.
rmSync(join(root, "marketing-en-espanol"), { recursive: true, force: true });

console.log(`Built ${pages.length} pages from ${config.SITE_URL}`);
