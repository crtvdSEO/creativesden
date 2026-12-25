export function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function siteBase(siteUrl) {
  return String(siteUrl).replace(/\/$/, "");
}

export function abs(siteUrl, path) {
  const base = siteBase(siteUrl);
  if (!path || path === "/") return `${base}/`;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function contacts(config) {
  const phone = String(config.phone || "").trim();
  const email = String(config.email || "").trim();
  const instagram = String(config.instagram || "").trim();
  const facebook = String(config.facebook || "").trim();
  const whatsapp = String(config.whatsapp || "").trim();
  const showWhatsapp = Boolean(whatsapp) && whatsapp.toLowerCase() !== "no";
  const waDigits = whatsapp.replace(/[^\d]/g, "");
  return {
    phone,
    phoneReady: Boolean(phone),
    phoneLabel: phone || "[DENNIS: phone]",
    phoneHref: phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : "/contact/#contacto-directo",
    email,
    emailReady: Boolean(email),
    emailLabel: email || "[DENNIS: email]",
    emailHref: email ? `mailto:${email}` : "/contact/#contacto-directo",
    instagram,
    igReady: Boolean(instagram),
    igLabel: instagram || "[DENNIS: Instagram URL]",
    igHref: instagram || "/contact/#contacto-directo",
    facebook,
    fbReady: Boolean(facebook),
    fbLabel: facebook || "[DENNIS: Facebook URL]",
    fbHref: facebook || "/contact/#contacto-directo",
    showWhatsapp,
    waHref: showWhatsapp ? `https://wa.me/${waDigits}` : "",
    waLabel: "[DENNIS: WhatsApp number or \"no\"]",
  };
}

function chip(href, label, ready, extra = "") {
  const cls = ready ? "contact-chip" : "contact-chip dennis-todo";
  const rel = href.startsWith("http") ? ' rel="noopener noreferrer"' : "";
  return `<a class="${cls}" href="${esc(href)}"${rel} ${extra}>${esc(label)}</a>`;
}

export function contactChips(config) {
  const c = contacts(config);
  const parts = [
    chip(c.emailHref, c.emailLabel, c.emailReady),
    chip(c.igHref, c.igLabel, c.igReady),
    chip(c.fbHref, c.fbLabel, c.fbReady),
  ];
  if (c.showWhatsapp) {
    parts.push(
      `<a class="contact-chip js-whatsapp" href="${esc(c.waHref)}" data-event="whatsapp_click">Message me on WhatsApp</a>`
    );
  }
  return parts.join("");
}

// One list feeds the homepage grid, the /services/ cards, and the business schema.
export const SERVICE_OFFERS = [
  { href: "/marketing-digital-en-espanol/", label: "Digital Marketing in Spanish", blurb: "Marketing digital en español: contenido, publicidad y presencia para tu negocio.", hidden: true },
  { href: "/video-para-negocios/", label: "Videography Services", blurb: "Reels, business video, and event video, shot and edited for you." },
  { href: "/photo/", label: "Photography services", blurb: "Photography for businesses, food, and celebrations." },
  { href: "/ai-seo/", label: "AI & Seo Strategy", blurb: "Show up when customers search Google and Maps and when they ask AI.", hidden: true },
  { href: "/website-development/", label: "Website Services", blurb: "Websites for local businesses, built or updated in WordPress, Wix, Squarespace, or Webflow." },
  { href: "/graphic-design/", label: "Graphic Design", blurb: "Social graphics, flyers, and promotional pieces that look like your business." },
  { href: "/private-chef/", label: "Private Chef Services", blurb: "Did you know, before all the marketing, we were in the culinary world? Come check it out." },
];

function menuItem(path, href, label, className) {
  const active = href === path;
  return `<li><a href="${href}" class="${className}${active ? " active" : ""}"${active ? ' aria-current="page"' : ""}>${esc(label)}</a></li>`;
}

function createLink(path, className, label) {
  const onService = path === "/services/" || path === "/digital-marketing/" || path === "/ai-seo/" || SERVICE_OFFERS.some((item) => item.href === path && item.href !== "/marketing-digital-en-espanol/");
  return `<li><a href="/services/" class="${className}${onService ? " active" : ""}"${path === "/services/" ? ' aria-current="page"' : ""}>${esc(label)}</a></li>`;
}

function moreLink(path, className, label) {
  const onMore = path === "/more/" || path === "/portfolio/" || path === "/about/" || path === "/testimonials/" || path === "/marketing-digital-en-espanol/";
  return `<li><a href="/more/" class="${className}${onMore ? " active" : ""}"${path === "/more/" ? ' aria-current="page"' : ""}>${esc(label)}</a></li>`;
}

function siteMenu(path, { footer = false, lang = "en" } = {}) {
  const className = footer ? "footer-link" : "nav-link";
  const es = lang === "es";
  return [
    menuItem(path, "/", es ? "Inicio" : "Home", className),
    createLink(path, className, es ? "Crear" : "Create"),
    menuItem(path, "/contact/", es ? "Contacto" : "Contact", className),
    moreLink(path, className, es ? "Más" : "More"),
  ].join("");
}

function brandMark(lang) {
  const alt = lang === "es" ? "Creative's Den — inicio" : "Creative's Den — home";
  return `<a href="/" class="brand-link" aria-label="${alt}"><img class="brand-mark" src="/creatives-den-logo-insignia.png" alt="${alt}" width="80" height="67"></a>`;
}

function nav(path, lang) {
  return `<nav class="navbar" id="navbar">
    <div class="nav-container">
      <div class="logo">
        ${brandMark(lang)}
      </div>
      <button class="nav-toggle" id="navToggle" aria-label="Open menu" aria-expanded="false" aria-controls="navMenu">
        <span></span><span></span><span></span>
      </button>
      <ul class="nav-menu" id="navMenu">${siteMenu(path, { lang })}</ul>
    </div>
  </nav>`;
}

export function businessSchema(config) {
  const c = contacts(config);
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "Creative's Den",
    founder: { "@type": "Person", name: "Dennis Espinoza" },
    url: abs(config.SITE_URL, "/"),
    areaServed: ["Tacoma, WA", "Pierce County, WA", "Washington"],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Tacoma",
      addressRegion: "WA",
      addressCountry: "US",
    },
    knowsLanguage: ["es", "en"],
    makesOffer: [
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "AI visibility audit for Hispanic businesses" } },
      ...SERVICE_OFFERS.map(({ href, label }) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: label, url: abs(config.SITE_URL, href) },
      })),
    ],
  };
  if (c.emailReady) data.email = c.email;
  const sameAs = [];
  if (c.igReady) sameAs.push(c.instagram);
  if (c.fbReady) sameAs.push(c.facebook);
  if (sameAs.length) data.sameAs = sameAs;
  return data;
}

export function serviceSchema(config, { name, path, lang, description }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    url: abs(config.SITE_URL, path),
    inLanguage: lang,
    provider: {
      "@type": "ProfessionalService",
      name: "Creative's Den",
      url: abs(config.SITE_URL, "/"),
      founder: {
        "@type": "Person",
        name: "Dennis Espinoza",
        url: abs(config.SITE_URL, "/about/"),
        jobTitle: "Marketer",
        knowsLanguage: ["en", "es"],
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Tacoma",
        addressRegion: "WA",
        addressCountry: "US",
      },
      areaServed: ["Tacoma, WA", "Pierce County, WA", "Washington"],
    },
    areaServed: ["Tacoma, WA", "Pierce County, WA", "Washington"],
  };
  if (description) data.description = description;
  return data;
}

function jsonLdScripts(blocks) {
  return blocks
    .filter(Boolean)
    .map((obj) => `<script type="application/ld+json">${JSON.stringify(obj).replaceAll("<", "\\u003c")}</script>`)
    .join("\n");
}

function gaSnippet(config) {
  const id = String(config.GA_MEASUREMENT_ID || "").trim();
  if (!id) return "";
  return `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(id)}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(id)});</script>`;
}

function stickyCta(config) {
  const c = contacts(config);
  const href = c.phoneReady ? c.phoneHref : "/contact/#contactForm";
  const callAttrs = c.phoneReady ? ' class="js-call" data-call="ready"' : "";
  return `<div class="sticky-cta" role="region" aria-label="Quick actions">
  <a href="${esc(href)}"${callAttrs}>Contact me now</a>
</div>`;
}

export function reviewModule({ heading = true } = {}) {
  const quotes = [
    "Amazing work! Super reliable photography and video services. Would definitely recommend.",
    "i needed help advertising my carpet cleaning services and Dennis did an amazing job. whole package! 10/10",
    "Very responsible and very reliable, awesome work!",
  ];
  const gbp = "https://maps.app.goo.gl/Vsvh32xA3cCmQTHs9";
  const cards = quotes.map((quote) => `<li><a class="review-card" href="${gbp}" target="_blank" rel="noopener noreferrer">
      <p class="review-name">Google review</p>
      <p class="review-stars" aria-label="5 out of 5 stars"><span aria-hidden="true">★★★★★</span></p>
      <p class="review-when">6 months ago</p>
      <blockquote>${esc(quote)}</blockquote>
    </a></li>`).join("");
  const head = heading
    ? `<header class="offer-head"><h2 id="testimonials-title">Testimonials</h2></header>`
    : "";
  const label = heading ? `aria-labelledby="testimonials-title"` : `aria-label="Testimonials"`;
  return `<section class="review-module review-fill" ${label}>
    <div class="offer-panel">
      ${head}
      <ul class="review-board">${cards}</ul>
    </div>
  </section>`;
}

function ctaSteps(items) {
  return `<ol class="steps">${items.map((item, i) => `<li><span>${i + 1}</span><p>${esc(item)}</p></li>`).join("")}</ol>`;
}

function footerCta(config, path, lang) {
  const core = new Set(["/", "/portfolio/", "/services/", "/more/", "/testimonials/", "/about/", "/contact/", "/digital-marketing/", ...SERVICE_OFFERS.map((item) => item.href)]);
  if (!core.has(path)) return "";
  const es = lang === "es";
  const title = es ? "¿Listo para empezar?" : "Ready to Get Started?";
  const steps = es
    ? ctaSteps(["Llena la información.", "Envíamela.", "Te contacto lo antes posible."])
    : ctaSteps(["Fill out the info.", "Send it my way.", "I will reach out as soon as I can."]);
  const label = es ? "Contáctame ahora" : "Start Creating Today";
  return `<div class="footer-cta">
    <div class="offer-panel">
      <div class="offer-close">
        <div>
          <h2>${esc(title)}</h2>
          ${steps}
        </div>
        <a class="btn btn-primary" href="/contact/#contactForm"><span>${esc(label)}</span></a>
      </div>
    </div>
  </div>`;
}

export function renderDocument({
  config,
  lang,
  title,
  description,
  path,
  body,
  jsonLd = [],
  robots = "index,follow",
  ogImage = "/media/og-creatives-den.jpg",
}) {
  const canonical = abs(config.SITE_URL, path);
  const image = abs(config.SITE_URL, ogImage);
  const locale = lang === "es" ? "es_US" : "en_US";
  const footerMenu = siteMenu(path, { footer: true, lang });
  const skip = lang === "es" ? "Saltar al contenido" : "Skip to content";
  const rights = lang === "es" ? "Todos los derechos reservados." : "All rights reserved.";
  const photoNote = lang === "es"
    ? "Las fotos y el video de este sitio son de Creative's Den. Pide permiso antes de usarlos."
    : "Photos and video on this site belong to Creative's Den. Ask before you use them.";
  const privacyLabel = lang === "es" ? "Privacidad" : "Privacy";

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
<meta name="robots" content="${robots}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${locale}">
<meta property="og:site_name" content="Creative's Den">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Creative's Den">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:url" content="${esc(canonical)}">
<meta name="twitter:image" content="${esc(image)}">
<meta name="google-site-verification" content="PVKZiaNMJnqPj2V-u6ECNzOrZJuGFviODav5mTfxpuQ">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Rubik+Mono+One&amp;family=Rowdies:wght@300;400;700&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
<link rel="stylesheet" href="/lead.css">
${gaSnippet(config)}
${jsonLdScripts(jsonLd)}
</head>
<body>
<a class="skip-link" href="#content">${skip}</a>
<header class="mast">
${nav(path, lang)}
</header>
<main id="content">
${body}
</main>
${footerCta(config, path, lang)}
<footer class="footer">
  <div class="container">
    <div class="footer-bar">
      ${brandMark(lang)}
      <ul class="footer-menu">${footerMenu}</ul>
    </div>
    <div class="footer-bottom">
      <p>&copy; 2026 Creative's Den. ${rights}</p>
      <p class="footer-copyright">${photoNote}</p>
      <p><a href="/privacy/">${privacyLabel}</a></p>
    </div>
  </div>
</footer>
${stickyCta(config)}
<script>window.CD_NOTIFY=${JSON.stringify(String(config.NOTIFY_EMAIL || ""))};</script>
<script type="module" src="/site.js"></script>
</body>
</html>`;
}
