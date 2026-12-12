import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { abs } from "../src/layout.mjs";
import { buildAll } from "../src/pages.mjs";
import { PHOTOS } from "../src/photo-catalog.mjs";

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
const imageSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${abs(config.SITE_URL, "/portfolio/")}</loc>
${PHOTOS.map((photo) => `    <image:image><image:loc>${abs(config.SITE_URL, `/media/${photo.file}`)}</image:loc><image:title>${photo.altEn.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</image:title></image:image>`).join("\n")}
  </url>
</urlset>
`;
writeFileSync(join(root, "sitemap-images.xml"), imageSitemap);
writeFileSync(join(root, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${abs(config.SITE_URL, "/sitemap.xml")}\nSitemap: ${abs(config.SITE_URL, "/sitemap-images.xml")}\n`);
writeFileSync(join(root, "audit-status.json"), `${JSON.stringify({
  cap: config.AUDIT_SPOTS_CAP,
  taken: config.AUDIT_SPOTS_TAKEN,
}, null, 2)}\n`);

for (const old of ["about.html", "contact.html", "services.html", "portfolio.html"]) {
  rmSync(join(root, old), { force: true });
}
// Older Spanish slugs redirect to /marketing-digital-en-espanol/. Drop the stale folders.
rmSync(join(root, "marketing-en-espanol"), { recursive: true, force: true });
rmSync(join(root, "marketing-digital"), { recursive: true, force: true });
rmSync(join(root, "free-audit"), { recursive: true, force: true });

const publish = join(root, "public");
rmSync(publish, { recursive: true, force: true });
mkdirSync(publish, { recursive: true });
for (const page of pages) {
  const dest = join(publish, page.file);
  mkdirSync(dirname(dest), { recursive: true });
  cpSync(join(root, page.file), dest);
}
for (const file of [
  "styles.css",
  "lead.css",
  "site.js",
  "robots.txt",
  "sitemap.xml",
  "sitemap-images.xml",
  "audit-status.json",
  "creatives-den-logo-blanco.png",
  "creatives-den-logo-insignia.png",
]) {
  cpSync(join(root, file), join(publish, file));
}
cpSync(join(root, "media"), join(publish, "media"), { recursive: true });

console.log(`Built ${pages.length} pages from ${config.SITE_URL}`);
