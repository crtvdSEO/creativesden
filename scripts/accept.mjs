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
check("flyer headline", audit.includes("¿Tu negocio es visible") && audit.includes("en la era de la IA?"));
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
const homeH1 = homeHtml.match(/<h1[\s\S]*?<\/h1>/)[0];
check("home h1 is the seo sentence", homeH1.includes("Premium digital content. Budget friendly at Creative's Den."));
check("rotating hero words are visual only", homeH1.includes('class="hero-visual" aria-hidden="true"') && homeH1.includes(">Video<") && homeH1.includes(">Content<") && !homeH1.includes("Social Media") && !homeH1.includes("hero-dash") && !homeH1.includes("hero-mark"));
check("homepage skips the ai-era line", !homeHtml.includes("Is your business up to date") && !homeHtml.includes("al día en la era"));
const homeSign = homeHtml.slice(homeHtml.indexOf("</h1>"), homeHtml.indexOf('class="lead-sub"'));
check("studio signature is the small line under the hero", homeSign.includes('class="hero-sign"') && homeSign.includes(">At<") && homeSign.includes(">Creative's<") && homeSign.includes('class="hero-sign-den"') && homeSign.includes(">Den<") && homeSign.includes(">Services<") && !homeHtml.includes("hero-mark"));
check("home lead is the content line", homeHtml.includes("I help small businesses, individuals, and one-time projects without an agency level budget. I also capture family celebrations and special moments you'll want to relive forever.") && !homeHtml.includes("Video, photo, social media, and digital content services for marketing, branding, your website, and online presence in English and Spanish."));
check("home trust list is gone", !homeHtml.includes("hero-trust") && !homeHtml.includes("Hundreds of reviews managed") && !homeHtml.includes("Bilingual content that converts"));
check("home has no client proof strip", !homeHtml.includes("Negocios que han confiado"));
check("audit page stays Spanish", built.find((p) => p.path === "/auditoria-ia/").html.includes('<html lang="es">') && built.find((p) => p.path === "/auditoria-ia/").html.includes("¿Tu negocio es visible") && built.find((p) => p.path === "/auditoria-ia/").html.includes("en la era de la IA?"));

const servicesHtml = built.find((p) => p.path === "/services/").html;
const serviceOrder = ["/marketing-digital-en-espanol/", "/video-para-negocios/", "/photo/", "/ai-seo/", "/website-development/", "/graphic-design/", "/private-chef/"];
const navMenu = homeHtml.match(/<ul class="nav-menu"[\s\S]*?<\/nav>/)[0];
const navTop = [...navMenu.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)/g)].map((m) => m[1]);
const navLabels = [...navMenu.matchAll(/<a href="[^"]+"[^>]*>([^<]+)/g)].map((m) => m[1]);
check("nav is home, create, contact, more", JSON.stringify(navTop) === JSON.stringify(["/", "/services/", "/contact/", "/more/"]) && JSON.stringify(navLabels) === JSON.stringify(["Home", "Create", "Contact", "More"]));
check("nav has no dropdowns", !navMenu.includes("sub-menu") && !navMenu.includes("sub-toggle") && !navMenu.includes(">Services<"));
const moreHtml = built.find((p) => p.path === "/more/").html;
const moreBoard = moreHtml.match(/<div class="service-board">[\s\S]*?<\/div>/)[0];
const moreCells = [...moreBoard.matchAll(/<a class="offer-item" href="([^"]+)"[^>]*>[\s\S]*?<h3>([^<]+)/g)].map((m) => [m[1], m[2]]);
check("more page lists portfolio, about, and testimonials", JSON.stringify(moreCells) === JSON.stringify([["/portfolio/", "Portfolio"], ["/about/", "About"], ["/testimonials/", "Testimonials"]]) && !moreHtml.includes("/marketing-digital-en-espanol/"));
check("more page matches the services card layout", moreHtml.includes('class="service-board"') && moreHtml.includes('class="hero-photo"') && !moreHtml.includes("sub-menu"));
const homeCards = [...homeHtml.matchAll(/<a class="offer-item" href="([^"]+)"[^>]*>[\s\S]*?<h3>([^<]+)/g)].map((m) => [m[1], m[2]]);
check("home services are a short list", JSON.stringify(homeCards) === JSON.stringify([["/portfolio/", "Video"], ["/portfolio/", "Photo"], ["/portfolio/", "Social Media Content"], ["/portfolio/", "Portfolio"], ["/services/", "View All"]]) && !homeHtml.includes('class="offer-item" href="/marketing-digital-en-espanol/"') && !homeHtml.includes('class="offer-item" href="/video-para-negocios/"') && !homeHtml.includes('class="offer-item" href="/photo/"') && !homeHtml.includes('class="offer-item" href="/digital-marketing/"'));
const serviceBoard = servicesHtml.match(/<div class="service-board">[\s\S]*?<\/div>/)[0];
const serviceCells = [...serviceBoard.matchAll(/<article class="offer-item"><h3>([^<]+)<\/h3>/g)].map((m) => m[1]);
check("services page lists the services two-up", JSON.stringify(serviceCells) === JSON.stringify(["Videography Services", "Photography services", "Website Services", "Graphic Design", "Private Chef Services"]) && !serviceBoard.includes("<a ") && !serviceBoard.includes("href=") && !serviceBoard.includes("/digital-marketing/") && !serviceBoard.includes("/ai-seo/") && !serviceBoard.includes("/marketing-digital-en-espanol/") && serviceBoard.includes(">Website Services<"));
check("services page hero is the only photo", (servicesHtml.match(/<main[\s\S]*<\/main>/)[0].match(/<img\b/g) || []).length === 1 && servicesHtml.includes('class="hero-photo"'));
for (const href of serviceOrder.filter((item) => item !== "/marketing-digital-en-espanol/")) {
  const main = built.find((p) => p.path === href).html.match(/<main[\s\S]*<\/main>/)[0];
  check(`${href} hero is the only photo`, (main.match(/<img\b/g) || []).length === 1 && main.includes('class="hero-photo"'));
}
check("home has two separate work cells with blurbs", (homeHtml.match(/class="work-cell"/g) || []).length === 2 && (homeHtml.match(/class="work-blurb"/g) || []).length === 2);
check("services page has no who-am-i module", !servicesHtml.includes("Who am I?") && !servicesHtml.includes("How can we help?"));
check("website development page names the platforms", built.find((p) => p.path === "/website-development/").html.includes("WordPress, Wix, Squarespace, and Webflow"));
check("portfolio has no video", !/<video\b/.test(built.find((p) => p.path === "/portfolio/").html));
const esMarketing = built.find((p) => p.path === "/marketing-digital-en-espanol/").html;
const enMarketing = built.find((p) => p.path === "/digital-marketing/").html;
check("spanish marketing page is Spanish and has no English link", esMarketing.includes('<html lang="es">') && esMarketing.includes("Contáctame ahora") && esMarketing.includes("Llena la información.") && !esMarketing.includes(">English<") && !esMarketing.includes('href="/digital-marketing/"'));
check("spanish marketing page uses the site hero", esMarketing.includes("site-hero") && esMarketing.includes("service-hero") && esMarketing.includes('class="hero-photo"'));
check("english marketing page has no Spanish twin", enMarketing.includes('<html lang="en">') && !enMarketing.includes(">Español<") && !enMarketing.includes('lang="es"'));
check("digital marketing stays on the homepage and off the services page", homeHtml.includes("<h3>Social Media Content</h3>") && !homeHtml.includes('class="offer-item" href="/digital-marketing/"') && !servicesHtml.includes('class="offer-item" href="/digital-marketing/"') && !servicesHtml.includes('class="offer-item" href="/marketing-digital-en-espanol/"') && !navMenu.includes('href="/digital-marketing/"') && !navMenu.includes('href="/ai-seo/"') && !navMenu.includes('href="/marketing-digital-en-espanol/"'));
check("digital marketing landing page is hidden", enMarketing.includes('content="noindex,follow"'));
check("old spanish marketing path is not built", built.every((p) => p.path !== "/marketing-en-espanol/" && p.path !== "/marketing-digital/") && !existsSync(path.join(root, "marketing-en-espanol")) && !existsSync(path.join(root, "marketing-digital")));

const robots = readFileSync(path.join(root, "robots.txt"), "utf8");
const sitemap = readFileSync(path.join(root, "sitemap.xml"), "utf8");
check("robots points at SITE_URL", robots.includes(`Sitemap: ${config.SITE_URL.replace(/\/$/, "")}/sitemap.xml`) && !robots.includes(bannedDomain));
check("sitemap uses SITE_URL only", sitemap.includes(config.SITE_URL.replace(/\/$/, "")) && !sitemap.includes(bannedDomain));
check("gracias is absent from the sitemap", !sitemap.includes("/gracias/"));
check("english free audit is not in the sitemap", !sitemap.includes("/free-audit/"));
check("public price is a minimum, not a most-start line", built.every((p) => !/most start/i.test(p.html) && !p.html.includes("Proyectos desde") && !p.html.includes("$85") && !p.html.includes("$500+")));
check("about bio ends without a public price", built.find((p) => p.path === "/about/").html.includes("Not a big agency. You work directly with me.") && !built.find((p) => p.path === "/about/").html.includes("$500 minimum to come out"));
check("quince page states the full-day start", built.find((p) => p.path === "/quinceaneras/").html.includes("$2,500"));
check("contact page has no public price wall", !built.find((p) => p.path === "/contact/").html.includes("Photo only is hours on site") && !built.find((p) => p.path === "/contact/").html.includes("A quinceañera full day starts at"));
check("portfolio has no periko report block or photo titles", !built.find((p) => p.path === "/portfolio/").html.includes("Periko the Artist") && !built.find((p) => p.path === "/portfolio/").html.includes("shot-label"));
const aboutHtml = built.find((p) => p.path === "/about/").html;
check("about drops the news outlet and telemundo ad", !aboutHtml.includes("News outlet") && !aboutHtml.includes("Camera footage for a broadcast report") && !aboutHtml.includes("Telemundo Oklahoma") && !aboutHtml.includes("facebook.com/share/v/1eFDcHuHoh") && !aboutHtml.includes("telemundooklahoma.com"));
check("about experience heading", aboutHtml.includes("10+ years in marketing") && aboutHtml.includes("6 years at agency level") && !aboutHtml.includes("15+ years") && !aboutHtml.includes("10+ years overall"));
check("spanish audit stays off the sitemap", !sitemap.includes("/auditoria-ia/"));
check("audit placeholder is gone", !audit.includes("tiempo real") && !audit.includes("[DENNIS:"));
check("no Mazatlan or Puerto Vallarta on public pages", built.every((p) => !/mazatl[aá]n|puerto vallarta/i.test(p.html)));
check("phone number is not printed", built.every((p) => !p.html.includes("253-921-4571")));
const contactHtml = built.find((p) => p.path === "/contact/").html;
const contactServices = contactHtml.match(/<select id="service"[\s\S]*?<\/select>/)[0];
check("contact services match the homepage list", JSON.stringify([...contactServices.matchAll(/<option value="([^"]*)">([^<]*)/g)].map((m) => [m[1], m[2]])) === JSON.stringify([["", "Select a service..."], ["video", "Video"], ["foto", "Photo"], ["digital-marketing", "Social Media Content"], ["multiple", "Multiple Services"], ["other", "Other"]]));
check("homepage help card opens the portfolio", homeHtml.includes('class="work-cell" href="/portfolio/"') && homeHtml.includes("How can we help?"));
check("contact budget starts at the published minimum", contactHtml.includes("$500 – $1,000") && !contactHtml.includes("Under $1,000"));
check("contact and audit forms ask for consent", contactHtml.includes('name="consent"') && audit.includes('name="consent"'));
check("callback asks for the visitor phone only", contactHtml.includes('id="callback-phone"') && !contactHtml.includes("253-921-4571"));
const privacyHtml = built.find((p) => p.path === "/privacy/")?.html || "";
check("privacy page is published", privacyHtml.includes("<h1>Privacy</h1>") && privacyHtml.includes('rel="canonical"') && !privacyHtml.includes("hreflang"));
check("guides name the author and list steps", ["/guias/como-aparecer-en-la-ia/", "/guias/como-salir-en-google-maps/"].every((guidePath) => {
  const html = built.find((p) => p.path === guidePath).html;
  return html.includes("Dennis Espinoza") && html.includes('class="steps"') && html.includes('dateModified":"2026-12-17"') && !html.includes("hreflang");
}));
check("spanish pages localize the menu", audit.includes(">Inicio<") && audit.includes(">Crear<") && audit.includes(">Contacto<") && audit.includes(">Más<") && audit.includes(">Privacidad<"));
check("llms.txt names the site and skips the phone", existsSync(path.join(root, "llms.txt")) && readFileSync(path.join(root, "llms.txt"), "utf8").includes("Dennis Espinoza") && !readFileSync(path.join(root, "llms.txt"), "utf8").includes("253"));
check("digital marketing landing page stays off the sitemap", !sitemap.includes("/digital-marketing/"));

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
const hiddenMarketing = await status("/digital-marketing/");
check("digital marketing landing page still returns 200", hiddenMarketing.status === 200);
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
