import { existsSync, readFileSync, readdirSync, statSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { auditMode } from "../src/audit-state.mjs";
import { flagAgencia, leadSubject } from "../src/leads.mjs";
import { buildAll } from "../src/pages.mjs";
import { start } from "./preview.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(path.join(root, "config", "site.config.json"), "utf8"));
const failures = [];

function check(name, ok) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`);
  if (!ok) failures.push(name);
}

const bannedDomain = "creatives" + "den.com";
const domainHits = [];
function scanTree(dir) {
  for (const entry of readdirSync(dir)) {
    if (entry === ".git" || entry === "preview-leads" || entry === "node_modules") continue;
    const full = path.join(dir, entry);
    const info = statSync(full);
    if (info.isDirectory()) {
      scanTree(full);
      continue;
    }
    if (info.size > 2_000_000) continue;
    const text = readFileSync(full);
    if (text.includes(Buffer.from(bannedDomain))) domainHits.push(path.relative(root, full));
  }
}
scanTree(root);
if (domainHits.length) console.log(domainHits.join("\n"));
check("no unrelated agency domain in source or built pages", domainHits.length === 0);

check("open cap stays open", auditMode(0, 10) === "open");
check("10 spots flips to waitlist", auditMode(10, 10) === "waitlist");
check("Sí flags the lead and does not reject the subject", flagAgencia("Sí") && leadSubject("auditoria", "Sí").includes("REVISAR") && leadSubject("auditoria", "Sí").includes("no rechazar"));

const built = buildAll(config);
const full = buildAll({ ...config, AUDIT_SPOTS_TAKEN: 10 });
const audit = built.find((page) => page.path === "/auditoria-ia/").html;
const auditFull = full.find((page) => page.path === "/auditoria-ia/").html;
check("audit page is Spanish", audit.includes('<html lang="es">'));
check("flyer headline", audit.includes("¿Tu negocio es visible en la era de la IA?"));
check("audit has one h1", (audit.match(/<h1\b/g) || []).length === 1);
check("no budget field on the audit form", !/budget/i.test(audit) && !audit.includes('name="presupuesto"'));
check("agency screen is present", audit.includes("¿Trabajas actualmente con otra agencia de marketing?") && audit.includes(">Sí<"));
check("waitlist copy and button at 10", auditFull.includes("Lista de espera") && auditFull.includes("Unirme a la lista de espera") && auditFull.includes("Los 10 lugares gratis ya se llenaron"));
check("open button while spots remain", audit.includes("Reservar mi auditoría gratis") && audit.includes("Quedan lugares de los 10"));

for (const page of built) {
  const h1 = (page.html.match(/<h1\b/g) || []).length;
  check(`${page.path} one h1`, h1 === 1);
  check(`${page.path} title`, page.html.includes("<title>") && !page.html.includes(bannedDomain));
  check(`${page.path} canonical on SITE_URL`, page.html.includes(`rel="canonical" href="${config.SITE_URL.replace(/\/$/, "")}`));
  check(`${page.path} og image absolute`, page.html.includes(`property="og:image" content="${config.SITE_URL.replace(/\/$/, "")}/media/og-creatives-den.jpg"`));
  check(`${page.path} GSC tag`, page.html.includes('content="PVKZiaNMJnqPj2V-u6ECNzOrZJuGFviODav5mTfxpuQ"'));
  check(`${page.path} no ratings or prices in schema`, !page.html.includes("aggregateRating") && !page.html.includes("priceRange") && !page.html.includes('"$500"') && !page.html.includes("Proyectos desde"));
}

check("private chef is English", built.find((p) => p.path === "/private-chef/").html.includes('<html lang="en">'));
check("no hreflang", built.every((p) => !p.html.includes("hreflang")));
check("english audit page is live", built.find((p) => p.path === "/free-audit/").html.includes('<html lang="en">') && built.find((p) => p.path === "/free-audit/").html.includes("Is your business visible in the AI era?"));
check("contact form has no budget control", !/name="budget"/i.test(built.find((p) => p.path === "/contact/").html));
check("services page dropped generic SEO copy", !/Local SEO|GBP support/i.test(built.find((p) => p.path === "/services/").html));
const homeHtml = built.find((p) => p.path === "/").html;
check("home h1 is the digital marketing line", homeHtml.includes("Is your digital marketing") && homeHtml.includes("up to date for the AI era?"));
check("home has no client proof strip", !homeHtml.includes("Negocios que han confiado"));
check("audit page stays Spanish", built.find((p) => p.path === "/auditoria-ia/").html.includes('<html lang="es">') && built.find((p) => p.path === "/auditoria-ia/").html.includes("¿Tu negocio es visible en la era de la IA?"));

const servicesHtml = built.find((p) => p.path === "/services/").html;
const sevenServices = ["/digital-marketing/", "/marketing-digital/", "/video-para-negocios/", "/photo/", "/private-chef/", "/graphic-design/", "/ai-seo/"];
const navMenu = homeHtml.match(/<ul class="nav-menu"[\s\S]*?<\/nav>/)[0];
const navSubLinks = [...navMenu.match(/<ul class="sub-menu">[\s\S]*?<\/ul>/)[0].matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
check("services menu lists exactly the seven services", JSON.stringify(navSubLinks) === JSON.stringify(sevenServices));
for (const [name, html] of [["home", homeHtml], ["services", servicesHtml]]) {
  const cards = [...html.matchAll(/<a class="offer-item" href="([^"]+)"/g)].map((m) => m[1]);
  check(`${name} offer cards are the seven services`, JSON.stringify(cards) === JSON.stringify(sevenServices));
  check(`${name} has two separate work cells with blurbs`, (html.match(/class="work-cell"/g) || []).length === 2 && (html.match(/class="work-blurb"/g) || []).length === 2);
}
check("services cards are not inside one offer panel", /<div class="offer-cards">\s*<a class="offer-item"/.test(servicesHtml));
check("portfolio has no video", !/<video\b/.test(built.find((p) => p.path === "/portfolio/").html));
const esMarketing = built.find((p) => p.path === "/marketing-digital/").html;
const enMarketing = built.find((p) => p.path === "/digital-marketing/").html;
check("spanish marketing page is Spanish and links to its English twin", esMarketing.includes('<html lang="es">') && esMarketing.includes("Contáctame ahora") && esMarketing.includes("Llena la información.") && esMarketing.includes('href="/digital-marketing/" lang="en"'));
check("english marketing page links to its Spanish twin", enMarketing.includes('<html lang="en">') && enMarketing.includes('href="/marketing-digital/" lang="es"'));
check("old spanish marketing path is not built", built.every((p) => p.path !== "/marketing-en-espanol/") && !existsSync(path.join(root, "marketing-en-espanol")));

const robots = readFileSync(path.join(root, "robots.txt"), "utf8");
const sitemap = readFileSync(path.join(root, "sitemap.xml"), "utf8");
check("robots points at SITE_URL", robots.includes(`Sitemap: ${config.SITE_URL.replace(/\/$/, "")}/sitemap.xml`) && !robots.includes(bannedDomain));
check("sitemap uses SITE_URL only", sitemap.includes(config.SITE_URL.replace(/\/$/, "")) && !sitemap.includes(bannedDomain));
check("gracias is absent from the sitemap", !sitemap.includes("/gracias/"));
check("english audit is in the sitemap", sitemap.includes("/free-audit/"));
check("spanish audit stays off the sitemap", !sitemap.includes("/auditoria-ia/"));

const server = await start(4179);
const origin = "http://127.0.0.1:4179";

async function status(pathname, method = "GET") {
  const response = await fetch(origin + pathname, { method, redirect: "manual" });
  return { status: response.status, location: response.headers.get("location"), text: await response.text() };
}

for (const loc of [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname)) {
  const response = await status(loc);
  check(`sitemap ${loc} returns 200`, response.status === 200);
}
const thanks = await status("/gracias/");
check("gracias page returns 200 and is not a sitemap URL", thanks.status === 200);
for (const [from, to] of [["/about.html", "/about/"], ["/services.html", "/services/"], ["/portfolio.html", "/portfolio/"], ["/contact.html", "/contact/"], ["/index.html", "/"]]) {
  const response = await status(from);
  check(`${from} 301 to ${to}`, response.status === 301 && response.location === to);
}
for (const from of ["/marketing-en-espanol/", "/marketing-en-espanol"]) {
  const response = await status(from);
  check(`${from} 301 to /marketing-digital/`, response.status === 301 && response.location === "/marketing-digital/");
}
for (const lanePath of ["/contenido-restaurantes/", "/quinceaneras/", "/bodas/"]) {
  const response = await status(lanePath);
  check(`${lanePath} still returns 200`, response.status === 200);
}
const missing = await status("/no-existe-esta-ruta");
check("unknown URL is a styled 404", missing.status === 404 && missing.text.includes("/free-audit/") && missing.text.includes('href="/"'));

const lead = new FormData();
lead.set("nombre", "Prueba local");
lead.set("contacto", "2065550100");
lead.set("tipo", "video");
lead.set("mensaje", "prueba de aceptación");
lead.set("_next", `${origin}/gracias/?origen=contacto`);
const posted = await fetch(`${origin}/api/lead-preview`, { method: "POST", body: lead });
check("contact payload reaches the local endpoint", posted.status === 200);

server.close();
if (failures.length) {
  console.log(`\n${failures.length} failed`);
  process.exit(1);
}
console.log("\nAll acceptance checks passed");
