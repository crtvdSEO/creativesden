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
check("open button while spots remain", audit.includes("Reservar mi auditoría gratis") && audit.includes("Pide tu auditoría ahora!") && !audit.includes("Lugares tomados") && !audit.includes("only open for the next 10 businesses"));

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
check("english free audit is not built", built.every((p) => p.path !== "/free-audit/") && built.every((p) => !p.html.includes("/free-audit/") && !p.html.includes(">Free Audit<")));
check("contact form keeps the budget range", /name="budget"/i.test(built.find((p) => p.path === "/contact/").html));
check("services page dropped generic SEO copy", !/Local SEO|GBP support/i.test(built.find((p) => p.path === "/services/").html));
const homeHtml = built.find((p) => p.path === "/").html;
check("home h1 is the digital marketing line", homeHtml.includes("Is your digital marketing") && homeHtml.includes("up to date for the AI era?"));
check("home has no client proof strip", !homeHtml.includes("Negocios que han confiado"));
check("audit page stays Spanish", built.find((p) => p.path === "/auditoria-ia/").html.includes('<html lang="es">') && built.find((p) => p.path === "/auditoria-ia/").html.includes("¿Tu negocio es visible en la era de la IA?"));

const servicesHtml = built.find((p) => p.path === "/services/").html;
const serviceOrder = ["/digital-marketing/", "/marketing-digital-en-espanol/", "/video-para-negocios/", "/photo/", "/ai-seo/", "/website-development/", "/graphic-design/", "/private-chef/"];
const navMenu = homeHtml.match(/<ul class="nav-menu"[\s\S]*?<\/nav>/)[0];
const navTopHtml = navMenu.replace(/<ul class="sub-menu[^"]*">[\s\S]*?<\/ul>/g, "");
const navTop = [...navTopHtml.matchAll(/<li(?: class="has-sub[^"]*")?>\s*<(?:a href="([^"]+)"|span)[^>]*>([^<]+)/g)].map((m) => m[1] || m[2].trim());
check("nav is home, services, contact, more", JSON.stringify(navTop) === JSON.stringify(["/", "/services/", "/contact/", "More"]));
const subMenus = [...navMenu.matchAll(/<ul class="sub-menu([^"]*)">([\s\S]*?)<\/ul>/g)].map((match) => ({
  className: match[1],
  hrefs: [...match[2].matchAll(/href="([^"]+)"/g)].map((href) => href[1]),
}));
check("services menu lists the services in order", JSON.stringify(subMenus.find((menu) => menu.className.includes("services-menu"))?.hrefs) === JSON.stringify(serviceOrder));
const moreLinks = subMenus.find((menu) => !menu.className.includes("services-menu"))?.hrefs;
check("more menu is portfolio, about, spanish", JSON.stringify(moreLinks) === JSON.stringify(["/portfolio/", "/about/", "/marketing-digital-en-espanol/"]));
const homeCards = [...homeHtml.matchAll(/<a class="offer-item" href="([^"]+)"/g)].map((m) => m[1]);
check("home offer cards are the services in order", JSON.stringify(homeCards) === JSON.stringify(serviceOrder));
const serviceBoard = servicesHtml.match(/<div class="service-board">[\s\S]*?<\/div>/)[0];
const serviceCells = [...serviceBoard.matchAll(/<a class="offer-item" href="([^"]+)"/g)].map((m) => m[1]);
check("services page lists the services two-up", JSON.stringify(serviceCells) === JSON.stringify(serviceOrder));
const mainImages = (html) => /<img\b/.test(html.match(/<main[\s\S]*<\/main>/)[0]);
check("services page hero is the only photo", (servicesHtml.match(/<main[\s\S]*<\/main>/)[0].match(/<img\b/g) || []).length === 1 && servicesHtml.includes('class="hero-photo"'));
for (const href of serviceOrder.filter((item) => item !== "/marketing-digital-en-espanol/")) {
  check(`${href} has no photos`, !mainImages(built.find((p) => p.path === href).html));
}
check("home has two separate work cells with blurbs", (homeHtml.match(/class="work-cell"/g) || []).length === 2 && (homeHtml.match(/class="work-blurb"/g) || []).length === 2);
check("services page has no who-am-i module", !servicesHtml.includes("Who am I?") && !servicesHtml.includes("How can we help?"));
check("website development page names the platforms", built.find((p) => p.path === "/website-development/").html.includes("WordPress, Wix, Squarespace, and Webflow"));
check("portfolio has no video", !/<video\b/.test(built.find((p) => p.path === "/portfolio/").html));
const esMarketing = built.find((p) => p.path === "/marketing-digital-en-espanol/").html;
const enMarketing = built.find((p) => p.path === "/digital-marketing/").html;
check("spanish marketing page is Spanish and links to its English twin", esMarketing.includes('<html lang="es">') && esMarketing.includes("Contáctame ahora") && esMarketing.includes("Llena la información.") && esMarketing.includes('href="/digital-marketing/" lang="en"'));
check("spanish marketing page uses the site hero", esMarketing.includes('class="site-hero page-hero"') && esMarketing.includes('class="hero-photo"'));
check("english marketing page links to its Spanish twin", enMarketing.includes('<html lang="en">') && enMarketing.includes('href="/marketing-digital-en-espanol/" lang="es"'));
check("old spanish marketing path is not built", built.every((p) => p.path !== "/marketing-en-espanol/" && p.path !== "/marketing-digital/") && !existsSync(path.join(root, "marketing-en-espanol")) && !existsSync(path.join(root, "marketing-digital")));

const robots = readFileSync(path.join(root, "robots.txt"), "utf8");
const sitemap = readFileSync(path.join(root, "sitemap.xml"), "utf8");
check("robots points at SITE_URL", robots.includes(`Sitemap: ${config.SITE_URL.replace(/\/$/, "")}/sitemap.xml`) && !robots.includes(bannedDomain));
check("sitemap uses SITE_URL only", sitemap.includes(config.SITE_URL.replace(/\/$/, "")) && !sitemap.includes(bannedDomain));
check("gracias is absent from the sitemap", !sitemap.includes("/gracias/"));
check("english free audit is not in the sitemap", !sitemap.includes("/free-audit/"));
check("public price is a minimum, not a most-start line", built.every((p) => !/most start/i.test(p.html) && !p.html.includes("Proyectos desde") && !p.html.includes("$85") && !p.html.includes("$500+")));
check("about states the minimum to come out", built.find((p) => p.path === "/about/").html.includes("$500 minimum to come out"));
check("quince page states the full-day start", built.find((p) => p.path === "/quinceaneras/").html.includes("$2,500"));
check("contact page has no public price wall", !built.find((p) => p.path === "/contact/").html.includes("Photo only is hours on site") && !built.find((p) => p.path === "/contact/").html.includes("A quinceañera full day starts at"));
check("portfolio has no periko report block or photo titles", !built.find((p) => p.path === "/portfolio/").html.includes("Periko the Artist") && !built.find((p) => p.path === "/portfolio/").html.includes("shot-label"));
const aboutHtml = built.find((p) => p.path === "/about/").html;
check("about credits telemundo footage only", aboutHtml.includes("Camera footage for broadcast report on Periko the Artist") && !aboutHtml.includes("Every shot in this Telemundo") && !aboutHtml.includes("reportaje") && !aboutHtml.includes("Watch the report") && !aboutHtml.includes("proof-card"));
check("telemundo oklahoma links to the facebook video", /<a href="https:\/\/www\.facebook\.com\/share\/v\/1eFDcHuHoh\/"[^>]*>Telemundo Oklahoma<\/a>/.test(aboutHtml) && !aboutHtml.includes("telemundooklahoma.com"));
check("about experience heading", aboutHtml.includes("10+ years in marketing") && aboutHtml.includes("6 years at agency level") && !aboutHtml.includes("15+ years") && !aboutHtml.includes("10+ years overall"));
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
for (const from of ["/marketing-en-espanol/", "/marketing-en-espanol", "/marketing-digital/", "/marketing-digital"]) {
  const response = await status(from);
  check(`${from} 301 to /marketing-digital-en-espanol/`, response.status === 301 && response.location === "/marketing-digital-en-espanol/");
}
for (const lanePath of ["/contenido-restaurantes/", "/quinceaneras/", "/bodas/"]) {
  const response = await status(lanePath);
  check(`${lanePath} still returns 200`, response.status === 200);
}
const missing = await status("/no-existe-esta-ruta");
check("unknown URL is a styled 404", missing.status === 404 && missing.text.includes('href="/"') && !missing.text.includes("Free Audit"));
for (const from of ["/free-audit/", "/free-audit"]) {
  const response = await status(from);
  check(`${from} 301 to /auditoria-ia/`, response.status === 301 && response.location === "/auditoria-ia/");
}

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
