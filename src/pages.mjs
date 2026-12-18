import { auditMode } from "./audit-state.mjs";
import { leadSubject } from "./leads.mjs";
import { PHOTOS } from "./photo-catalog.mjs";
import {
  abs,
  businessSchema,
  esc,
  reviewModule,
  SERVICE_OFFERS,
  renderDocument,
  serviceSchema,
} from "./layout.mjs";

const AUDIT_FAQS = [
  {
    q: "¿De verdad es gratis?",
    a: "Sí. La auditoría y el reporte son gratis para los 10 negocios del grupo. Arreglar lo que salga es opcional y se cotiza aparte.",
  },
  {
    q: "¿Necesito sitio web?",
    a: "No. Reviso lo que tengas: Google, Maps, redes y sitio si existe.",
  },
  {
    q: "¿Esto es para cualquier negocio?",
    a: "Es para negocios hispanos locales; el cupo es de 10 para poder hacerlo bien.",
  },
];

const AUDIT_FAQS_EN = [
  {
    q: "Is it really free?",
    a: "Yes. The audit and the report are free for the 10 businesses in this group. Fixing what we find is optional and quoted separately.",
  },
  {
    q: "Do I need a website?",
    a: "No. I review what you already have: Google, Maps, social accounts, and a site if one exists.",
  },
  {
    q: "Is this for any business?",
    a: "It is for local Hispanic businesses. The cap is 10 so I can do the review properly.",
  },
];

function faqSchema(faqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

function faqList(faqs) {
  return `<div class="faq-list">${faqs
    .map(
      ({ q, a }) => `<details class="faq-item">
        <summary><h3>${esc(q)}</h3></summary>
        <p>${esc(a)}</p>
      </details>`
    )
    .join("")}</div>`;
}

function publicPrice(lang, kind = "") {
  if (lang === "es") {
    return `<p class="price-line">El mínimo para salir es $500. La cotización final depende de las horas en el lugar, la edición, los entregables, la distancia y si es un evento familiar, un trabajo de una vez o un trabajo continuo. El precio también cambia según la industria.</p>
<p class="price-line">Los entregables son digitales. Las impresiones se piden aparte y pueden tener un costo. Si la cobertura pasa de las horas acordadas, también puede haber un costo. Lo platicamos primero.</p>`;
  }
  if (kind === "web") {
    return `<p class="price-line">Minimum $500 for us to come out. A website is quoted from the pages, the platform, and whether it is a new site or an update. I don't publish an hourly rate.</p>`;
  }
  const parts = [`<p class="price-line">Minimum $500 for us to come out. The final quote depends on hours on site, editing, deliverables, distance, and whether it is a family event, a one-time job, or ongoing work. Price also varies by industry.</p>`];
  if (kind === "photo" || kind === "hub") parts.push(`<p class="price-line">Photo only is hours on site plus edited digital deliverables.</p>`);
  if (kind === "video" || kind === "hub") parts.push(`<p class="price-line">Video only is premium: more editing and more skill. It can be on site, or editing only. Reels are quoted by count and length. A corporate video is 2 to 5 minutes.</p>`);
  if (kind === "both" || kind === "hub") parts.push(`<p class="price-line">Photo and video together covers weddings, quinceañeras, corporate work, and restaurants. Packages vary, and you pick the coverage.</p>`);
  if (kind === "quince" || kind === "hub") parts.push(`<p class="price-line">A quinceañera full day starts at $2,500. Real coverage, a real crew, and real gear are why it starts there. Set hours and set deliverables, including a final video up to about 1.5 hours. A final video of 2 hours or more is quoted separately. A portrait session for the party can be included when it is arranged ahead of time.</p>`);
  parts.push(`<p class="price-line">Deliverables are digital only. Prints are available on request, and fees may apply. Fees may also apply if coverage or services go over the agreed hours. We talk that through first.</p>`);
  return parts.join("\n");
}

function media(file, lang = "en") {
  const photo = PHOTOS.find((item) => item.file === file);
  if (!photo) throw new Error(`Missing photo ${file}`);
  return {
    src: `/media/${photo.file}`,
    alt: lang === "es" ? photo.altEs : photo.altEn,
    w: photo.w,
    h: photo.h,
  };
}

function shot(src, alt, w, h, category) {
  return `<figure class="portfolio-item" data-category="${category}">
    <img src="${src}" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async">
  </figure>`;
}

function steps(items, className = "steps") {
  return `<ol class="${className}">${items
    .map((item, i) => `<li><span>${i + 1}</span><p>${esc(item)}</p></li>`)
    .join("")}</ol>`;
}

function photoRow(images = []) {
  if (!images.length) return "";
  return `<div class="photo-row">${images
    .map(
      (img) => `<figure>
        <img src="${img.src}" alt="${esc(img.alt)}" width="${img.w}" height="${img.h}" loading="lazy" decoding="async">
      </figure>`
    )
    .join("")}</div>`;
}

function auditCta(placement, label = "Quiero mi auditoría gratis de visibilidad en IA") {
  return `<a class="btn btn-primary" href="/auditoria-ia/" data-audit-cta data-placement="${placement}"><span>${esc(label)}</span></a>`;
}

function honeypot(id = "cd_hp") {
  return `<div class="hp" aria-hidden="true">
    <label for="${id}">Leave this blank</label>
    <input id="${id}" name="cd_hp" type="text" tabindex="-1" autocomplete="off">
  </div>
  <input type="hidden" name="cd_opened" value="">`;
}

function consentField(lang = "en") {
  const copy = lang === "es"
    ? `Acepto que me contactes sobre esto. <a href="/privacy/">Privacidad</a>`
    : `I agree you can contact me about this. <a href="/privacy/">Privacy</a>`;
  return `<div class="form-group form-consent"><label><input name="consent" type="checkbox" value="yes" required> <span>${copy}</span></label></div>`;
}

function doc(config, page) {
  return {
    ...page,
    html: renderDocument({ config, ...page }),
  };
}

function siteHero(image, alt, inner, home = false, extra = "", after = "") {
  return `<section class="site-hero${home ? " home-hero" : " page-hero"}${extra ? ` ${extra}` : ""}">
    <img class="hero-photo" src="${image}" alt="${esc(alt)}" width="1800" height="1350"${home ? ' fetchpriority="high"' : ""} decoding="async">
    <div class="hero-overlay"></div>
    <div class="hero-content">${inner}</div>
    ${after}
  </section>`;
}

function mountainLine() {
  return `<span class="mountain-line" aria-hidden="true"><svg viewBox="0 0 64 34" focusable="false"><path d="M3 31 L16 17 L22 21 L32 4 L43 17 L49 13 L61 31" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg></span>`;
}

function reachOutSteps(className = "steps") {
  return steps([
    "Fill out the info.",
    "Send it my way.",
    "I will reach out as soon as I can.",
  ], className);
}

function reachOutStepsSpanish() {
  return steps([
    "Llena la información.",
    "Envíamela.",
    "Te contacto lo antes posible.",
  ]);
}

// Service cards shared by the homepage list and the /services/ cards.
function offerCard({ href, label, blurb, cta = false }) {
  const more = cta ? `<span class="offer-more">Learn more</span>` : "";
  return `<a class="offer-item" href="${href}"><h3>${esc(label)}</h3><p>${esc(blurb)}</p><span class="offer-go">${more}<span class="offer-arrow" aria-hidden="true"></span></span></a>`;
}

function offerItems() {
  const cards = [
    {
      href: "/digital-marketing/",
      label: "Digital Marketing",
      blurb: "Content, advertising, and a clean presence on Google, Maps, social, and AI.",
      cta: true,
    },
    ...SERVICE_OFFERS.map((item) => ({ ...item, cta: true })),
  ];
  return cards.map((item) => offerCard(item)).join("\n        ");
}

function homeOfferItems() {
  const cards = [
    { href: "/video-para-negocios/", label: "Video", blurb: "Reels, business video, and event video, shot and edited for you.", cta: true },
    { href: "/photo/", label: "Photo", blurb: "Photography for businesses, food, and celebrations.", cta: true },
    { href: "/digital-marketing/", label: "Social Media Content", blurb: "Content, advertising, and a clean presence for major platforms (IG/FB/TikTok/YouTube).", cta: true },
    { href: "/marketing-digital-en-espanol/", label: "Spanish Marketing", blurb: "¿Estás listo para la era AI?", cta: true },
    { href: "/services/", label: "View All", blurb: "See every service." },
  ];
  return cards.map((item) => offerCard(item)).join("\n        ");
}

// The two floating cards: "Who am I?" and "How can we help?".
function workPanel({ helpHref = "/services/", helpCta = "Start Creating Today" } = {}) {
  return `<section class="work-module" id="work" aria-label="About and services">
    <div class="work-panel">
      <a class="work-cell" href="/about/">
        <img src="/media/dennis-bio.jpg" alt="Dennis Espinoza with a camera" width="1400" height="935">
        <span class="work-copy"><h2>Who am I?</h2><span class="work-blurb">I am a bilingual marketer based in Tacoma, Wa., with 10+ years of experience in digital marketing, social media management and content creating. You work directly with me once we get started on your project!</span><span class="work-more"><span>Read more</span></span></span>
      </a>
      <a class="work-cell" href="${helpHref}">
        <img src="/media/how-we-help.jpg" alt="Dennis Espinoza holding a Nikon camera in low light" width="1600" height="1064">
        <span class="work-copy"><h2>How can we help?</h2><span class="work-blurb">I bring premium agency level knowledge to businesses, one-time projects, individuals, and families, without an agency level budget. Digital marketing in English and Spanish, videography, photography, website development, graphic design, and private chef dinners.</span><span class="work-more"><span>${esc(helpCta)}</span></span></span>
      </a>
    </div>
  </section>`;
}

function contactNow(className) {
  return `<a class="${className}" href="/contact/#contactForm"><span>Start Creating Today</span></a>`;
}

function studioHero(scrollHref) {
  const after = scrollHref ? `<a class="hero-scroll" href="${scrollHref}">Scroll down</a>` : "";
  return siteHero("/media/hero-museum.jpg", "Museum of Glass cone beside the water in Tacoma", `<h1 class="hero-title"><span class="hero-seo">Premium digital content. Budget friendly at Creative's Den.</span><span class="hero-visual" aria-hidden="true"><span class="hero-line hero-premium">Premium</span><span class="hero-line hero-slot" data-hero-rotate><span class="hero-phrase-box"><span class="hero-phrase hero-word-motion">Video</span><span class="hero-phrase hero-word-still">Content</span></span></span></span></h1>
      <p class="hero-sign" aria-hidden="true"><span class="hero-sign-name">Services</span><span class="hero-sign-name">At</span><span class="hero-sign-name">Creative's</span><span class="hero-sign-den">Den</span></p>
      <p class="lead-sub">I help small businesses, individuals, and one-time projects without an agency level budget. I also capture family celebrations and special moments you'll want to relive forever.</p>
      <div class="hero-buttons">
        ${contactNow("btn btn-primary")}
      </div>`, true, "", after);
}

const HOME_LISTED = new Set([
  "/video-para-negocios/",
  "/photo/",
  "/digital-marketing/",
  "/marketing-digital-en-espanol/",
]);

function restOfferItems() {
  return SERVICE_OFFERS
    .filter((item) => !HOME_LISTED.has(item.href))
    .map((item) => offerCard({ ...item, cta: true }))
    .join("\n        ");
}

function home(config) {
  const body = `${studioHero("#work")}
  ${workPanel()}
  <section class="offer-module" aria-labelledby="offer-title">
    <div class="offer-panel">
      <header class="offer-head">
        <h2 id="offer-title"><span>What type of digital marketing</span><span>services do we help with?</span></h2>
      </header>
      <div class="offer-list">
        ${homeOfferItems()}
      </div>
      ${trustModules()}
    </div>
  </section>`;
  return doc(config, {
    file: "index.html",
    path: "/",
    lang: "en",
    title: "Creative's Den | Digital Marketing, Video, and Photo",
    description: "Digital marketing, video, photo, and content for businesses and celebrations. Based in Washington, working across the Pacific Northwest.",
    priority: "1.0",
    sitemap: true,
    jsonLd: [businessSchema(config)],
    body,
  });
}

function about(config) {
  const clients = [
    { name: "Pimienta Bistro & Bar", tag: "Current", work: "Social media content, video, Stories and Reels. 11k views monthly, 500+ Google reviews", url: "https://www.pimientabistro.com/" },
    { name: "Antonio's Vine Landscaping", tag: "Current", work: "Website, social media management, steady growth", url: "https://www.antoniosvinelandscaping.com/" },
    { name: "Sav-On Insurance", tag: "2019–2024", work: "Social media, video, and photos posted on their Google listing. Later acquired by YourPolicy.", url: "https://maps.app.goo.gl/3GN7dUzvWJAxKbyw7" },
    { name: "YourPolicy", tag: "2023–2024", work: "Blog hero image design across 25+ pages", url: "https://your-policy.com/news/" },
    { name: "Greenbridge Cafe", tag: "2018–2025", work: "Social media content and video, through closure", url: "https://www.greenbridgecafe.com/" },
    { name: "Don Lucho's", tag: "2020", work: "Promotional video, 30,000+ YouTube and social media views", url: "https://youtu.be/10Dco0yK2gw" },
    { name: "PNW Mexican Restaurants, Graham", tag: "2021–2023", work: "Photo, video, and social content, names kept private", url: "" },
    { name: "Wrap Ninjas", tag: "2020–21", work: "Social media Reels, shot and edited", url: "https://www.thewrapninjas.com/" },
    { name: "Quinceañeras", tag: "Since 2021", work: "Photo and video coverage, 8 celebrations, hours of on-site shooting and editing, thousands of photos taken", url: "" },
  ];
  const body = `${siteHero("/media/hero-plaza.jpg", "", `<h1>AI & Seo Marketer</h1>
      <p class="page-hero-subtitle">Creative's Den · Washington</p>`)}
  <section class="offer-module">
    <div class="offer-panel bio-panel">
      <img class="bio-photo" src="/media/dennis-bio.jpg" alt="Dennis Espinoza photographing from a car mirror" width="1400" height="935">
      <div class="bio-copy">
        <h2>10+ years in marketing<br>6 years at agency level</h2>
        <p>I work and make great things happen from my den. Video, photo, content, social media, and restaurant experience in one studio: mine.</p>
        <p>I'm Dennis Espinoza, bilingual in English and Spanish. Home base is Tacoma, working with local businesses and families celebrating across Washington and the Pacific Northwest.</p>
        <p>I help small businesses, especially Hispanic-owned businesses, and individuals who need professional creative work without a full-scale agency budget. One-time projects are welcome, and I can help maintain and build on the work after the first project is done.</p>
        <p>My hub is broad, built for all kinds of services and platforms. I help businesses show up when customers search online and ask AI, supported by content, photo, video, graphic design, and digital work that makes people call.</p>
        <p>Associate in Digital Design, Pierce College Fort Steilacoom, 2019.</p>
        <p>Tools: Adobe Photoshop, Illustrator, InDesign, Premiere Pro, full Adobe suite. WordPress, Wix, Squarespace, Webflow. Google Business Profile, Google Ads, Analytics, Search Console. ChatGPT, Muse, Meta AI, Claude. Jobber, GoHighLevel.</p>
        <p>Cameras: Sony A7 III, Panasonic Lumix S5II, S5, S9.</p>
        <p>Not a big agency. You work directly with me.</p>
        <a class="btn btn-primary" href="/contact/"><span>Start Creating Today</span></a>
      </div>
    </div>
  </section>
  <section class="offer-module work-done">
    <div class="offer-panel">
      <header class="offer-head">
        <h2>Work I've done</h2>
      </header>
      <ul class="client-board">${clients.map(({ name, tag, work, url }) => `<li>${tag ? `<span class="client-tag">${esc(tag)}</span>` : ""}${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>` : `<strong>${esc(name)}</strong>`}<span class="client-work">${esc(work)}</span></li>`).join("")}<li class="client-portfolio"><p>The photos and the projects live in the portfolio.</p><a class="btn btn-primary" href="/portfolio/"><span>View the portfolio</span></a></li></ul>
    </div>
  </section>`;
  return doc(config, {
    file: "about/index.html",
    path: "/about/",
    lang: "en",
    title: "Dennis Espinoza | Creative's Den",
    description: "Dennis Espinoza is an independent marketer in English and Spanish, based in Tacoma, working across Washington and the USA.",
    priority: "0.8",
    sitemap: true,
    body,
  });
}

function portfolio(config) {
  const items = PHOTOS.map((photo) => shot(`/media/${photo.file}`, photo.altEn, photo.w, photo.h, photo.cat));
  const body = `${siteHero("/media/hero-rainier.jpg", "", `<h1>Portfolio</h1>`)}
  <section class="band portfolio-band">
    <div class="container">
      <div class="filters" role="toolbar" aria-label="Filter work">
        <button type="button" class="filter-btn active" data-filter="all">All</button>
        <button type="button" class="filter-btn" data-filter="restaurantes">Restaurants</button>
        <button type="button" class="filter-btn" data-filter="quinceaneras">Quinceañeras</button>
        <button type="button" class="filter-btn" data-filter="bodas">Weddings</button>
        <button type="button" class="filter-btn" data-filter="negocios">Business</button>
      </div>
    </div>
    <div class="portfolio-grid">${items.join("")}</div>
  </section>`;
  return doc(config, {
    file: "portfolio/index.html",
    path: "/portfolio/",
    lang: "en",
    title: "Work | Photo and Design — Creative's Den",
    description: "Restaurant photography, quinceañeras, weddings, and business content across Washington and beyond.",
    priority: "0.8",
    sitemap: true,
    body,
  });
}

function contact(config) {
  const next = abs(config.SITE_URL, "/gracias/?origen=contacto");
  const body = `${siteHero("/media/hero-museum.jpg", "Museum of Glass cone beside the water in Tacoma", `<h1 class="hero-title"><span class="hero-seo">Tell me about the project</span><span class="hero-visual" aria-hidden="true"><span class="hero-step-num" data-hero-step>1</span><span class="hero-line hero-slot" data-hero-rotate data-hero-words="Fill out the info.|Send it my way.|I will reach out as soon as I can."><span class="hero-phrase-box"><span class="hero-phrase hero-word-motion">Fill out the info.</span><span class="hero-phrase hero-word-still">Fill out the info.</span></span></span></span></h1>
      ${reachOutSteps("steps hero-steps")}`, true, "contact-hero")}
  <section class="offer-module">
    <div class="offer-panel contact-panel">
      <div class="contact-copy">
        <h2>Washington and beyond</h2>
        <p>Based in Washington, projects across the state and Pacific Northwest.</p>
        <p>Multiple Google Business Profiles, hundreds of reviews managed, thousands of social views monthly, tens of thousands of video views, broadcast footage, testing and implementing AI tools. We create bilingual content that converts.</p>
        <p>No matter the project or budget, let's get creative. Reach out directly to me today!</p>
        <div class="reach-ways">
          <section class="reach-card">
            <h3>Email me</h3>
            <a href="mailto:${esc(config.NOTIFY_EMAIL)}">${esc(config.NOTIFY_EMAIL)}</a>
          </section>
          <section class="reach-card reach-card-call">
            <h3>Request A call</h3>
            <form class="callback-form" id="callbackForm" action="https://formsubmit.co/${encodeURIComponent(config.NOTIFY_EMAIL)}" method="post">
              <input type="hidden" name="_subject" value="Call back request — Creative's Den">
              <input type="hidden" name="_template" value="table">
              <input type="hidden" name="_captcha" value="false">
              <input type="hidden" name="_next" value="${esc(abs(config.SITE_URL, "/gracias/?origen=callback"))}">
              <input type="hidden" name="request" value="Please call this number within the hour if you can.">
              ${honeypot("cd_hp_call")}
              <input id="callback-phone" name="phone" type="tel" required autocomplete="tel" inputmode="tel" placeholder="share your number with me" aria-label="share your number with me">
              ${consentField("en")}
              <button class="btn btn-primary" type="submit"><span>Request a call</span></button>
              <p class="form-message" id="callbackMessage" role="alert"></p>
            </form>
          </section>
        </div>
        <iframe class="contact-map" title="Creative's Den on Google Maps" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d689826.1438860056!2d-123.04181793180793!3d47.51653077317788!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x25b48c1cffbe9ed5%3A0x42ec4570d723f60a!2sCreative's%20Den%20-%20Video%20%26%20Photo%20Services!5e0!3m2!1sen!2sus!4v1797066500023!5m2!1sen!2sus" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
      </div>
      <form class="contact-form" id="contactForm" data-form="contacto" action="https://formsubmit.co/${encodeURIComponent(config.NOTIFY_EMAIL)}" method="post">
        <input type="hidden" name="_subject" value="${esc(leadSubject("contacto"))}">
        <input type="hidden" name="_template" value="table">
        <input type="hidden" name="_captcha" value="false">
        <input type="hidden" name="_next" value="${esc(next)}">
        ${honeypot()}
        <div class="form-group">
          <label for="name">First &amp; Last Name *</label>
          <input id="name" name="name" type="text" required autocomplete="name">
        </div>
        <div class="form-group">
          <label for="email">Email *</label>
          <input id="email" name="email" type="email" required autocomplete="email">
        </div>
        <div class="form-group">
          <label for="phone">Phone *</label>
          <input id="phone" name="phone" type="tel" required autocomplete="tel">
        </div>
        <div class="form-group">
          <label for="service">Service Interested In *</label>
          <select id="service" name="service" required>
            <option value="">Select a service...</option>
            <option value="digital-marketing">Digital Marketing</option>
            <option value="marketing-digital">Digital Marketing in Spanish</option>
            <option value="video">Videography Services</option>
            <option value="foto">Photography services</option>
            <option value="quinceanera">Quinceañera</option>
            <option value="wedding">Wedding</option>
            <option value="restaurant">Restaurant</option>
            <option value="ai-seo">AI &amp; Seo Strategy</option>
            <option value="website-development">Website Development</option>
            <option value="graphic-design">Graphic Design</option>
            <option value="private-chef">Private Chef Services</option>
            <option value="multiple">Multiple Services</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div class="form-group">
          <label for="business">Business Name or Industry (if applicable)</label>
          <input id="business" name="business" type="text" autocomplete="organization">
        </div>
        <div class="form-group">
          <label for="message">Project Details *</label>
          <textarea id="message" name="message" rows="6" required placeholder="Tell us about your project, timeline, and any specific requirements..."></textarea>
        </div>
        ${consentField("en")}
        <div class="form-group">
          <label for="budget">Budget Range *</label>
          <select id="budget" name="budget" required>
            <option value="">Select budget range...</option>
            <option value="500-1000">$500 – $1,000</option>
            <option value="1000-5000">$1,000 - $5,000</option>
            <option value="5000-10000">$5,000 - $10,000</option>
            <option value="10000-25000">$10,000 - $25,000</option>
            <option value="25000-plus">$25,000+</option>
            <option value="discuss">Prefer to discuss</option>
          </select>
        </div>
        <button class="btn btn-primary" type="submit"><span>Start Creating Today</span></button>
        <p class="form-message" id="formMessage" role="alert"></p>
      </form>
    </div>
  </section>`;
  return doc(config, {
    file: "contact/index.html",
    path: "/contact/",
    lang: "en",
    title: "Contact | Creative's Den",
    description: "Based in Washington, with projects across the state and the Pacific Northwest. Reach out directly.",
    priority: "0.7",
    sitemap: true,
    jsonLd: [businessSchema(config)],
    body,
  });
}

function pageLead(inner) {
  return `<header class="page-lead">${inner}</header>`;
}

function more(config) {
  const body = `${siteHero("/media/hero-museum.jpg", "", `<h1>More</h1>`)}
  <section class="offer-module offer-module-cards" aria-label="More services">
    <div class="service-board">
      ${restOfferItems()}
    </div>
  </section>`;
  return doc(config, {
    file: "more/index.html",
    path: "/more/",
    lang: "en",
    title: "More | Creative's Den",
    description: "AI and SEO strategy, website development, graphic design, and private chef dinners. Based in Washington, working across the Pacific Northwest.",
    priority: "0.6",
    sitemap: true,
    body,
  });
}

function testimonials(config) {
  const body = `${siteHero("/media/hero-museum.jpg", "", `<h1>Testimonials</h1>`)}
  ${reviewModule({ heading: false })}`;
  return doc(config, {
    file: "testimonials/index.html",
    path: "/testimonials/",
    lang: "en",
    title: "Testimonials | Creative's Den",
    description: "Google reviews for Creative's Den. Photography, video, and marketing work.",
    priority: "0.6",
    sitemap: true,
    body,
  });
}

function services(config) {
  const body = `${studioHero("#services")}
  <section class="offer-module offer-module-cards" id="services" aria-label="Services">
    <div class="service-board">
      ${offerItems()}
    </div>
  </section>`;
  return doc(config, {
    file: "services/index.html",
    path: "/services/",
    lang: "en",
    title: "Digital Marketing Services | Creative's Den",
    description: "Digital marketing in English and Spanish, videography, photography, AI and SEO strategy, website development, graphic design, and private chef dinners. Based in Washington, working across the Pacific Northwest.",
    priority: "0.7",
    sitemap: true,
    body,
  });
}

function auditoria(config) {
  const mode = auditMode(config.AUDIT_SPOTS_TAKEN, config.AUDIT_SPOTS_CAP);
  const wait = mode === "waitlist";
  const next = abs(config.SITE_URL, wait ? "/gracias/?origen=waitlist" : "/gracias/?origen=auditoria");
  const subject = leadSubject(wait ? "waitlist" : "auditoria", "No");
  const body = `${siteHero("/media/hero-museum.jpg", "Museum of Glass cone beside the water in Tacoma", `<p class="trust-line">Auditoría gratis · Solo para negocios hispanos · Cupo limitado a 10 negocios</p>
      <h1 class="hero-title"><span>¿Tu negocio es visible</span><span>en la era de la IA?</span></h1>
      <p class="lead-sub">Hoy tus clientes preguntan a ChatGPT, Claude, Gemini, Perplexity, Meta AI, Muse, Grok, Duck.ai, Google AI Overviews, Google, Maps y Ask Maps antes de llamar. Si tu negocio no aparece, le están llamando a tu competencia. Reviso gratis tu visibilidad en IA, SEO y huella digital, y te entrego una guía con lo que encontré y soluciones básicas para arreglar primero.</p>`, true)}
  <section class="offer-module" id="formulario" data-audit-root data-lang="es" data-heading-open="Pide tu auditoría ahora!" data-cap="${config.AUDIT_SPOTS_CAP}" data-taken="${config.AUDIT_SPOTS_TAKEN}">
    <div class="offer-panel">
      <header class="offer-head">
        <h2 id="form-heading" data-form-heading>${wait ? "Lista de espera" : "Pide tu auditoría ahora!"}</h2>
        <p class="cap-live" data-cap-full ${wait ? "" : "hidden"}>Los 10 lugares gratis ya se llenaron. Déjame tus datos y te aviso cuando abra el siguiente grupo.</p>
      </header>
      <form class="contact-form audit-form" id="auditForm" data-form="auditoria" data-mode="${mode}" action="https://formsubmit.co/${encodeURIComponent(config.NOTIFY_EMAIL)}" method="post">
        <input type="hidden" name="_subject" id="auditSubject" value="${esc(subject)}">
        <input type="hidden" name="_template" value="table">
        <input type="hidden" name="_captcha" value="false">
        <input type="hidden" name="_next" id="auditNext" value="${esc(next)}">
        <input type="hidden" name="agencia_flag" id="agenciaFlag" value="no">
        <input type="hidden" name="modo" id="auditModo" value="${wait ? "lista-de-espera" : "auditoria"}">
        ${honeypot()}
        <div class="form-group"><label for="nombre">Tu nombre</label><input id="nombre" name="nombre" type="text" required autocomplete="name"></div>
        <div class="form-group"><label for="negocio">Nombre de tu negocio</label><input id="negocio" name="negocio" type="text" required autocomplete="organization"></div>
        <div class="form-group"><label for="tipo">¿Qué tipo de negocio tienes?</label>
          <select id="tipo" name="tipo" required>
            <option value="">Elige uno</option>
            <option>Restaurante</option>
            <option>Servicios</option>
            <option>Tienda</option>
            <option>Belleza</option>
            <option>Otro</option>
          </select>
        </div>
        <div class="form-group"><label for="ciudad">Ciudad</label><input id="ciudad" name="ciudad" type="text" required autocomplete="address-level2"></div>
        <div class="form-group"><label for="telefono">Teléfono (WhatsApp si tienes)</label><input id="telefono" name="telefono" type="tel" required autocomplete="tel"></div>
        <div class="form-group"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email"></div>
        <div class="form-group"><label for="web">Sitio web o Instagram/Facebook (si tienes)</label><input id="web" name="web" type="text" inputmode="url"></div>
        <div class="form-group"><label for="meta">¿Qué quieres lograr?</label>
          <select id="meta" name="meta" required>
            <option value="">Elige uno</option>
            <option>Más llamadas</option>
            <option>Más clientes en el local</option>
            <option>Aparecer en Google y Maps</option>
            <option>Todo</option>
          </select>
        </div>
        <div class="form-group"><label for="agencia">¿Trabajas actualmente con otra agencia de marketing?</label>
          <select id="agencia" name="agencia" required>
            <option value="">Elige uno</option>
            <option>No</option>
            <option>Sí</option>
          </select>
          <p class="field-note">Si marcas sí, Dennis revisa el caso antes de aceptar el lugar. No es un rechazo automático.</p>
        </div>
        <div class="form-group"><label for="mensaje">Algo más que deba saber (opcional)</label><textarea id="mensaje" name="mensaje" rows="4"></textarea></div>
        ${consentField("es")}
        <button class="btn btn-primary" type="submit" id="auditSubmit"><span data-submit-label>${wait ? "Unirme a la lista de espera" : "Reservar mi auditoría gratis"}</span></button>
        <p class="form-message" id="auditMessage" role="alert"></p>
      </form>
    </div>
  </section>
  <section class="offer-module">
    <div class="offer-panel lane-panel">
      <article>
        <h2>Qué reviso</h2>
        <ul class="plain-list">
          <li>Cómo apareces en toda la IA: ChatGPT, Claude, Gemini y Perplexity</li>
          <li>Tu perfil de Google y Maps</li>
          <li>Tu sitio web y tus redes</li>
          <li>Qué está haciendo tu competencia que tú no</li>
        </ul>
      </article>
      <article>
        <h2>Cómo aparecer en la IA si tienes un negocio local</h2>
        <p>Tus clientes no usan un solo lugar. Preguntan en ChatGPT, Claude, Gemini y Perplexity, y también buscan en Google y Maps. La IA recomienda lo que puede confirmar: el nombre del negocio, la ciudad, lo que ofreces, y si Google y Maps muestran que existes. En la auditoría miro esas fuentes juntas.</p>
      </article>
      <article>
        <h2>Visibilidad en Google Maps para negocios latinos</h2>
        <p>Maps es donde mucha gente decide a quién llamar. Reviso si tu ficha se entiende, si el nombre y la ciudad coinciden con el resto, y si un cliente te encuentra cuando busca lo que vendes cerca de Tacoma.</p>
      </article>
      <article>
        <h2>Qué recibes</h2>
        <p>Un reporte claro de una página: cómo te ves hoy, tus 3 arreglos más importantes, y el siguiente paso. Sin compromiso. Si quieres que yo lo arregle, te cotizo según lo que salga en la auditoría — tú decides.</p>
      </article>
      <article>
        <h2>Para quién es</h2>
        <p>Dueños hispanos con negocio local en Tacoma y alrededores que quieren más llamadas, más clientes y aparecer donde la gente busca hoy.</p>
      </article>
      <article>
        <h2>Cómo funciona</h2>
        ${steps([
          "Llena el formulario (2 minutos).",
          "Reviso tu negocio.",
          "Te entrego tu reporte y lo platicamos.",
        ])}
      </article>
      <article>
        <h2>Preguntas</h2>
        ${faqList(AUDIT_FAQS)}
      </article>
      <article>
        <h2>Si ya pediste tu lugar</h2>
        <p>Estas páginas explican el trabajo, no reemplazan la auditoría.</p>
        <p><a href="/marketing-digital-en-espanol/">Marketing digital en español</a></p>
        <p><a href="/video-para-negocios/">Servicios de video</a></p>
        <p><a href="/ai-seo/">Estrategia de IA y SEO</a></p>
      </article>
    </div>
  </section>`;
  return doc(config, {
    file: "auditoria-ia/index.html",
    path: "/auditoria-ia/",
    lang: "es",
    title: "Auditoría gratis de visibilidad en IA para negocios hispanos en Tacoma | Creative's Den",
    description: "¿Tu negocio aparece cuando tus clientes preguntan a la IA o buscan en Google y Maps? Auditoría gratis para 10 negocios hispanos. Reserva tu lugar.",
    priority: "0.9",
    sitemap: false,
    robots: "noindex,follow",
    jsonLd: [faqSchema(AUDIT_FAQS)],
    body,
  });
}

// English free-audit page stays unpublished until Dennis says whether that audit is free or inquiry-only.
function freeAudit(config) {
  const mode = auditMode(config.AUDIT_SPOTS_TAKEN, config.AUDIT_SPOTS_CAP);
  const wait = mode === "waitlist";
  const next = abs(config.SITE_URL, wait ? "/gracias/?origen=audit-waitlist" : "/gracias/?origen=audit");
  const subject = leadSubject(wait ? "waitlist" : "auditoria", "No");
  const body = `${siteHero("/media/hero-museum.jpg", "", `<div class="container narrow">
      <p class="audit-lang"><a href="/auditoria-ia/">Español</a></p>
      <p class="trust-line">Free audit · Hispanic businesses only · Limited to 10 businesses</p>
      <h1>Is your business visible in the AI era?</h1>
      <p class="lead-sub">Today your customers ask AI, Google, and Maps before they call. If your business doesn't show up, they are calling a competitor. I review your visibility for free and tell you exactly what to fix first.</p>
      <a class="btn btn-primary" href="#formulario" data-audit-cta data-placement="audit-hero"><span>I want my free audit</span></a>
    </div>`)}
  <section class="band" id="formulario" data-audit-root data-lang="en" data-heading-open="Reserve your spot" data-heading-wait="Waitlist" data-submit-open="Reserve my free audit" data-submit-wait="Join the waitlist" data-origen-open="audit" data-origen-wait="audit-waitlist" data-mode-open="audit" data-mode-wait="waitlist" data-cap="${config.AUDIT_SPOTS_CAP}" data-taken="${config.AUDIT_SPOTS_TAKEN}">
    <div class="container narrow">
      <p class="cap-live" data-cap-open ${wait ? "hidden" : ""}>Spots are still open in the group of 10. When they fill, I close the form.</p>
      <p class="cap-live" data-cap-full ${wait ? "" : "hidden"}>The 10 free spots are full. Leave your details and I'll tell you when the next group opens.</p>
      <p class="cap-count">Spots taken: <span data-taken-label>${esc(config.AUDIT_SPOTS_TAKEN)}</span> of <span data-cap-label>${esc(config.AUDIT_SPOTS_CAP)}</span>.</p>
      <h2 id="form-heading" data-form-heading>${wait ? "Waitlist" : "Reserve your spot"}</h2>
      <form class="contact-form" id="auditForm" data-form="auditoria" data-mode="${mode}" action="https://formsubmit.co/${encodeURIComponent(config.NOTIFY_EMAIL)}" method="post">
        <input type="hidden" name="_subject" id="auditSubject" value="${esc(subject)}">
        <input type="hidden" name="_template" value="table">
        <input type="hidden" name="_captcha" value="false">
        <input type="hidden" name="_next" id="auditNext" value="${esc(next)}">
        <input type="hidden" name="agencia_flag" id="agenciaFlag" value="no">
        <input type="hidden" name="modo" id="auditModo" value="${wait ? "waitlist" : "audit"}">
        ${honeypot()}
        <div class="form-group"><label for="nombre">Your name</label><input id="nombre" name="nombre" type="text" required autocomplete="name"></div>
        <div class="form-group"><label for="negocio">Business name</label><input id="negocio" name="negocio" type="text" required autocomplete="organization"></div>
        <div class="form-group"><label for="tipo">What kind of business do you have?</label>
          <select id="tipo" name="tipo" required>
            <option value="">Choose one</option>
            <option>Restaurant</option>
            <option>Services</option>
            <option>Shop</option>
            <option>Beauty</option>
            <option>Other</option>
          </select>
        </div>
        <div class="form-group"><label for="ciudad">City</label><input id="ciudad" name="ciudad" type="text" required autocomplete="address-level2"></div>
        <div class="form-group"><label for="telefono">Phone (WhatsApp if you have it)</label><input id="telefono" name="telefono" type="tel" required autocomplete="tel"></div>
        <div class="form-group"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email"></div>
        <div class="form-group"><label for="web">Website or Instagram/Facebook (if you have one)</label><input id="web" name="web" type="text" inputmode="url"></div>
        <div class="form-group"><label for="meta">What do you want to achieve?</label>
          <select id="meta" name="meta" required>
            <option value="">Choose one</option>
            <option>More calls</option>
            <option>More customers in the door</option>
            <option>Show up on Google and Maps</option>
            <option>All of it</option>
          </select>
        </div>
        <div class="form-group"><label for="agencia">Are you working with another marketing agency right now?</label>
          <select id="agencia" name="agencia" required>
            <option value="">Choose one</option>
            <option value="No">No</option>
            <option value="Sí">Yes</option>
          </select>
          <p class="field-note">If you mark yes, Dennis reviews the case before accepting the spot. It is not an automatic rejection.</p>
        </div>
        <div class="form-group"><label for="mensaje">Anything else I should know (optional)</label><textarea id="mensaje" name="mensaje" rows="4"></textarea></div>
        ${consentField("en")}
        <button class="btn btn-primary" type="submit" id="auditSubmit"><span data-submit-label>${wait ? "Join the waitlist" : "Reserve my free audit"}</span></button>
        <p class="form-message" id="auditMessage" role="alert"></p>
      </form>
    </div>
  </section>
  <section class="band">
    <div class="container stack">
      <article>
        <h2>What I review</h2>
        <ul class="plain-list">
          <li>How you show up across AI: ChatGPT, Claude, Gemini, and Perplexity</li>
          <li>Your Google and Maps profile</li>
          <li>Your website and social accounts</li>
          <li>What a competitor is doing that you are not</li>
        </ul>
      </article>
      <article>
        <h2>How a local business shows up in AI</h2>
        <p>Your customers don't use one place. They ask ChatGPT, Claude, Gemini, and Perplexity, and they also search Google and Maps. AI recommends what it can confirm: the business name, the city, what you offer, and whether Google and Maps show that you exist. On the audit I look at those sources together.</p>
      </article>
      <article>
        <h2>Google Maps visibility for Hispanic businesses</h2>
        <p>Maps is where a lot of people decide who to call. I check whether your listing makes sense, whether the name and city match the rest, and whether a customer can find you when they search for what you sell near Tacoma.</p>
      </article>
      <article>
        <h2>What you receive</h2>
        <p>A clear one-page report: how you look today, your 3 most important fixes, and the next step. No obligation. If you want me to fix it, I quote the work from what the audit finds. You decide.</p>
      </article>
      <article>
        <h2>Who it's for</h2>
        <p>Hispanic owners of a local business in Tacoma and nearby who want more calls, more customers, and to show up where people look now.</p>
      </article>
      <article>
        <h2>How it works</h2>
        ${steps([
          "You fill out the form (2 minutes).",
          "I review the business.",
          "I send the report and we talk it through.",
        ])}
      </article>
      <article>
        <h2>Questions</h2>
        ${faqList(AUDIT_FAQS_EN)}
      </article>
      <article>
        <h2>If you already asked for a spot</h2>
        <p>These pages explain the work. They don't replace the audit.</p>
        <p><a href="/digital-marketing/">Digital marketing</a></p>
        <p><a href="/video-para-negocios/">Video services</a></p>
        <p><a href="/ai-seo/">AI &amp; SEO strategy</a></p>
      </article>
    </div>
  </section>`;
  return doc(config, {
    file: "free-audit/index.html",
    path: "/free-audit/",
    lang: "en",
    title: "Free AI visibility audit for Hispanic businesses in Tacoma | Creative's Den",
    description: "Does your business show up when customers ask AI or search Google and Maps? Free audit for 10 Hispanic businesses. Reserve your spot.",
    priority: "0.9",
    sitemap: true,
    jsonLd: [faqSchema(AUDIT_FAQS_EN)],
    body,
  });
}

function gracias(config) {
  const body = `${siteHero("/media/hero-museum.jpg", "", `<div class="container narrow">
      <h1 id="thanks-heading">Thank you</h1>
      <p id="thanks-copy">I got your message. I'll read it and be in touch soon.</p>
      <p class="sign">— Dennis</p>
      <p><a id="thanks-back" class="btn btn-primary" href="/"><span>Back home</span></a></p>
    </div>`, false, "thanks")}`;
  return doc(config, {
    file: "gracias/index.html",
    path: "/gracias/",
    lang: "en",
    title: "Thank you | Creative's Den",
    description: "I got your message. I'll read it and be in touch soon.",
    sitemap: false,
    robots: "noindex,follow",
    body,
  });
}

function notFound(config) {
  const body = `${siteHero("/media/hero-museum.jpg", "", `<div class="container narrow">
      <h1>That page isn't here</h1>
      <p>This link doesn't go to a Creative's Den page.</p>
      <p><a href="/">Back home</a></p>
    </div>`)}`;
  return doc(config, {
    file: "404.html",
    path: "/404.html",
    lang: "en",
    title: "Page not found | Creative's Den",
    description: "That address doesn't exist on Creative's Den.",
    sitemap: false,
    robots: "noindex,follow",
    body,
  });
}

function priceSummary(lang, kind, path) {
  if (path === "/private-chef/") {
    return "Minimum $500 for us to come out. A private dinner is quoted from the menu, the city, and the number of guests.";
  }
  if (lang === "es") {
    return "El mínimo para salir es $500. La cotización depende del trabajo. No publico una tarifa por hora.";
  }
  if (kind === "web") {
    return "Minimum $500 for us to come out. A website is quoted from the pages, the platform, and whether it is a new site or an update.";
  }
  if (kind === "quince") {
    return "A quinceañera full day starts at $2,500. Set hours and set deliverables. I don't publish an hourly rate.";
  }
  if (kind === "video") {
    return "Minimum $500 for us to come out. Video is quoted from the edit, the length, and the job. I don't publish an hourly rate.";
  }
  if (kind === "photo") {
    return "Minimum $500 for us to come out. Photo is hours on site plus edited digital deliverables. I don't publish an hourly rate.";
  }
  if (kind === "both") {
    return "Minimum $500 for us to come out. Photo and video together is quoted from the hours, the city, and the coverage. I don't publish an hourly rate.";
  }
  return "Minimum $500 for us to come out. The quote depends on the job. I don't publish an hourly rate.";
}

function fullPrice(lang, kind, path) {
  if (path === "/private-chef/") {
    return `<p class="price-line">Minimum $500 for us to come out. A private dinner is quoted from the menu, the city, and the number of guests. Travel is priced before you book.</p>`;
  }
  return publicPrice(lang, kind);
}

function priceBlock(lang, kind, path) {
  const full = fullPrice(lang, kind, path);
  if ((full.match(/<p\b/g) || []).length <= 1) return full;
  const notes = lang === "es" ? "Notas de precio" : "Pricing notes";
  return `<p>${esc(priceSummary(lang, kind, path))}</p><details class="price-more"><summary>${notes}</summary>${full}</details>`;
}

function laneCrumb(lanePage) {
  const es = lanePage.lang === "es";
  const parts = [`<a href="/">${es ? "Inicio" : "Home"}</a>`];
  if (SERVICE_OFFERS.some((item) => item.href === lanePage.path)) {
    parts.push(`<a href="/services/">${es ? "Servicios" : "Services"}</a>`);
  }
  parts.push(`<span aria-current="page">${esc(lanePage.serviceName)}</span>`);
  return `<nav class="crumb" aria-label="${es ? "Ruta" : "Breadcrumb"}">${parts.join('<span aria-hidden="true"> / </span>')}</nav>`;
}

const TRUST_POINTS = [
  "Serving the PNW",
  "10+ years in internet marketing",
  "Direct Access to me",
  "5.0 star rating in Google",
  "Local business marketing",
];

function trustPoints() {
  return `<ul class="trust-points">${TRUST_POINTS.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`;
}

const TRUST_MODULES = [
  ["PNW", "local marketer", "/about/"],
  ["10+ Years", "in internet marketing", "/portfolio/"],
  ["Connected", "direct access to me", "/contact/"],
  ["5.0", "star rating in Google", "https://maps.app.goo.gl/Vsvh32xA3cCmQTHs9"],
  ["Expert", "In The Local Market", "/about/"],
  ["Bilingual", "English & Spanish", "/about/"],
];

function trustModules() {
  const items = TRUST_MODULES.map(([title, body, href]) => {
    const external = href.startsWith("http");
    const extra = external ? ` target="_blank" rel="noopener noreferrer"` : "";
    return `<li><a href="${esc(href)}"${extra}><strong>${esc(title)}</strong><span>${esc(body)}</span></a></li>`;
  }).join("");
  return `<section class="trust-module" aria-label="Why work with me">
    <ul class="trust-modules">${items}</ul>
  </section>`;
}

function breadcrumbSchema(config, lanePage) {
  const es = lanePage.lang === "es";
  const crumbs = [{ name: es ? "Inicio" : "Home", path: "/" }];
  if (SERVICE_OFFERS.some((item) => item.href === lanePage.path)) {
    crumbs.push({ name: es ? "Servicios" : "Services", path: "/services/" });
  }
  crumbs.push({ name: lanePage.serviceName, path: lanePage.path });
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: abs(config.SITE_URL, crumb.path),
    })),
  };
}

function lane(config, lanePage) {
  const es = lanePage.lang === "es";
  const contactHref = lanePage.tipo ? `/contact/?tipo=${lanePage.tipo}` : "/contact/";
  const twin = lanePage.twin
    ? `<p class="audit-lang"><a href="${lanePage.twin.href}" lang="${lanePage.twin.lang}">${esc(lanePage.twin.label)}</a></p>`
    : "";
  const heading = `${laneCrumb(lanePage)}<h1 class="hero-title">${esc(lanePage.h1)}</h1>
      <p class="lead-sub">${esc(lanePage.forWho)}</p>
      <div class="hero-buttons"><a class="btn btn-primary" href="${contactHref}"><span>${es ? "Contáctame ahora" : "Start Creating Today"}</span></a></div>`;
  const trust = `<section class="trust-bar" aria-label="Trust">${trustPoints()}${twin}</section>`;
  const cards = `<section class="offer-module offer-module-cards" aria-label="${es ? "Respuestas" : "Answers"}">
    <div class="lane-board">
      <article class="lane-card"><h2>${es ? "Qué incluye" : "What's included"}</h2><ul class="plain-list">${lanePage.included.map((item) => `<li>${esc(item)}</li>`).join("")}</ul></article>
      <article class="lane-card"><h2>${es ? "Cómo empezamos" : "How it starts"}</h2>${es ? reachOutStepsSpanish() : reachOutSteps()}</article>
      <article class="lane-card"><h2>${es ? "Qué cuesta" : "What it costs"}</h2>${priceBlock(es ? "es" : "en", lanePage.priceKind || "", lanePage.path)}</article>
      <article class="lane-card"><h2>${es ? "Preguntas" : "Questions"}</h2>${faqList(lanePage.faqs)}</article>
    </div>
  </section>`;
  const body = `${siteHero(lanePage.hero || "/media/hero-museum.jpg", "", heading, false, "service-hero")}
  ${trust}
  ${cards}`;
  return doc(config, {
    file: lanePage.file,
    path: lanePage.path,
    lang: lanePage.lang,
    title: lanePage.title,
    description: lanePage.description,
    priority: "0.8",
    sitemap: !lanePage.hidden,
    robots: lanePage.hidden ? "noindex,follow" : "index,follow",
    jsonLd: [
      serviceSchema(config, {
        name: lanePage.serviceName,
        path: lanePage.path,
        lang: lanePage.lang,
        description: lanePage.description,
      }),
      faqSchema(lanePage.faqs),
      breadcrumbSchema(config, lanePage),
    ],
    body,
  });
}

const LANES = [
  {
    file: "digital-marketing/index.html",
    path: "/digital-marketing/",
    lang: "en",
    hidden: true,
    tipo: "digital-marketing",
    title: "Digital Marketing Services in Washington | Creative's Den",
    description: "Digital marketing for local businesses: content, advertising, and a clean presence on Google, Maps, social, and AI. Based in Washington, working across the Pacific Northwest.",
    h1: "Digital marketing for local businesses",
    serviceName: "Digital marketing",
    hero: "/media/hero-dome.jpg",
    forWho: "Local businesses in Washington and the Pacific Northwest that need content, advertising, and a clean presence where customers look: Google, Maps, social, and AI. You work directly with Dennis, in English or Spanish.",
    included: [
      "Content and social posts for the business",
      "Advertising, including Google Ads",
      "Google Business Profile, website, and analytics work",
      "Photo, video, and graphic design when the project needs them",
    ],
    faqs: [
      { q: "Do I work with an agency team?", a: "No. Creative's Den is one independent marketer. You work directly with Dennis." },
      { q: "Do you also work in Spanish?", a: "Yes. Dennis is bilingual, and this service has its own page in Spanish: Marketing digital en español." },
      { q: "Do you only work in Tacoma?", a: "Tacoma is home base. I take work across Washington and the Pacific Northwest, and travel is quoted up front." },
      { q: "What does it cost?", a: "Minimum $500 for us to come out. After that, the quote depends on hours on site, editing, deliverables, distance, and the kind of job. I don't publish an hourly rate." },
    ],
    images: [
      "pimienta-brunch-domingo-grafica.webp",
      "greenbridge-cafe-chef-redes-sociales.webp",
    ],
  },
  {
    file: "marketing-digital-en-espanol/index.html",
    path: "/marketing-digital-en-espanol/",
    lang: "es",
    tipo: "marketing-digital",
    photoHero: true,
    title: "Marketing digital en español en Washington | Creative's Den",
    description: "Marketing digital en español para negocios locales: contenido, publicidad, video, foto y presencia en Google, Maps e IA. Con base en Washington.",
    h1: "Marketing digital en español para tu negocio",
    serviceName: "Marketing digital en español",
    hero: "/media/hero-opera.jpg",
    extra: `<p><a href="/auditoria-ia/">Pide la auditoría gratis de visibilidad en IA</a></p>`,
    forWho: "Dueños de negocios locales en Washington y el Noroeste del Pacífico que quieren su marketing en español: el contenido, la publicidad y cómo aparecen cuando un cliente busca en Google, en Maps o le pregunta a la IA. Trabajas directo con Dennis, en español o en inglés.",
    included: [
      "Contenido y publicaciones para redes, en español",
      "Publicidad, incluyendo Google Ads",
      "Perfil de Negocio de Google, sitio web y analítica",
      "Foto, video y diseño gráfico cuando el proyecto lo necesita",
    ],
    faqs: [
      { q: "¿Todo el trabajo es en español?", a: "Sí, cuando ese es el idioma de tu negocio. Si una pieza también necesita inglés, lo platicamos." },
      { q: "¿Incluye la auditoría de IA?", a: "La auditoría es aparte y es gratis para 10 negocios hispanos. La puedes pedir desde esta página." },
      { q: "¿Solo trabajas en Tacoma?", a: "Tacoma es mi base. Tomo proyectos en todo Washington y el viaje se cotiza por adelantado." },
      { q: "¿Cuánto cuesta?", a: "El mínimo para salir es $500. Después, la cotización depende de las horas, la edición, los entregables y la distancia. No publico una tarifa por hora." },
    ],
    images: [
      "pimienta-brunch-domingo-grafica.webp",
      "greenbridge-cafe-chef-redes-sociales.webp",
    ],
  },
  {
    file: "video-para-negocios/index.html",
    path: "/video-para-negocios/",
    lang: "en",
    tipo: "video",
    priceKind: "video",
    title: "Video Services in Washington | Creative's Den",
    description: "Reels, business video, and event video across Washington and the Pacific Northwest. Creative's Den shoots, edits, and delivers the video.",
    h1: "Video services for businesses and events",
    serviceName: "Video services",
    hero: "/media/poster-reel.jpg",
    forWho: "Businesses and families in Washington and the Pacific Northwest that need reels, short video, or event coverage, so people see the work before they call.",
    included: [
      "Filming at the business or the celebration",
      "Editing reels and short pieces",
      "A file ready to post, without a hidden agency plan",
    ],
    faqs: [
      { q: "What language is the video in?", a: "English, Spanish, or both. We decide that before filming." },
      { q: "Do you also shoot photos?", a: "Yes. Photo can be part of the same project when the business needs it." },
      { q: "Where do you film?", a: "Tacoma is home base. Elsewhere in Washington and the Pacific Northwest, travel is quoted first." },
      { q: "What does video cost?", a: "Video is premium: more editing and more skill. Reels are quoted by count and length. A corporate video is 2 to 5 minutes. The minimum to come out is $500, and I don't publish an hourly rate." },
    ],
    images: [
      { src: "/media/poster-reel.jpg", alt: "Still used as the cover of the Creative's Den reel", w: 1600, h: 900 },
      "plato-carne-restaurante-washington.webp",
    ],
  },
  {
    file: "photo/index.html",
    path: "/photo/",
    lang: "en",
    tipo: "foto",
    priceKind: "photo",
    title: "Photo Services in Washington | Creative's Den",
    description: "Photography for businesses, restaurants, and celebrations across Washington and the Pacific Northwest, with Dennis Espinoza.",
    h1: "Photo services for businesses and events",
    serviceName: "Photo services",
    hero: "/media/cocteles-tequila-bar-pnw-graham.webp",
    extra: `<p>More on specific shoots: <a href="/contenido-restaurantes/">restaurants</a>, <a href="/quinceaneras/">quinceañeras</a>, and <a href="/bodas/">weddings</a>.</p>`,
    forWho: "Businesses and families in Washington and the Pacific Northwest that need photographs of the food, the product, the space, the team, or the celebration.",
    included: [
      "Photography at the business, on location, or at the event",
      "Edited photos ready for the website, Google, and social",
      "Video in the same project when we plan it up front",
    ],
    faqs: [
      { q: "What do you photograph?", a: "Restaurants and food, businesses, quinceañeras, weddings, and events. The portfolio shows the work." },
      { q: "Are the photos on this page real?", a: "Yes. They are from shoots I have already done." },
      { q: "What do you shoot with?", a: "Sony A7 III and Panasonic Lumix S5II, S5, and S9." },
      { q: "Where do you work?", a: "Tacoma is home base. Elsewhere in Washington and the Pacific Northwest, travel is quoted up front." },
      { q: "What does it cost?", a: "Minimum $500 for us to come out. After that, the quote depends on hours on site, editing, deliverables, distance, and the kind of job. I don't publish an hourly rate." },
    ],
    images: [
      "margarita-tequila-1800-pnw-graham.webp",
      "quinceanera-vestido-rosa-grupo-washington.webp",
      "propuesta-matrimonio-corazon-luces.webp",
    ],
  },
  {
    file: "graphic-design/index.html",
    path: "/graphic-design/",
    lang: "en",
    tipo: "graphic-design",
    title: "Graphic Design Services | Creative's Den",
    description: "Graphic design for local businesses: social graphics, flyers, and promotional pieces. Based in Washington, working across the Pacific Northwest.",
    h1: "Graphic design for your business",
    serviceName: "Graphic design",
    hero: "/media/greenbridge-cafe-chef-redes-sociales.webp",
    forWho: "Businesses in Washington and the Pacific Northwest that need graphics that look like the business: social posts, stories, flyers, and promotional pieces. Dennis holds an Associate in Digital Design from Pierce College Fort Steilacoom.",
    included: [
      "Social graphics and story formats",
      "Flyers and promotional pieces",
      "Files delivered in the formats you need to post or print",
    ],
    faqs: [
      { q: "What tools do you design in?", a: "Adobe Photoshop, Illustrator, and InDesign." },
      { q: "Are the graphics on this page real work?", a: "Yes. They were made for Pimienta Bistro & Bar and Greenbridge Cafe, plus a Taste Washington story for a restaurant." },
      { q: "Can design be part of a bigger project?", a: "Yes. It can sit alongside photo, video, or digital marketing work." },
      { q: "What does it cost?", a: "Minimum $500 for us to come out. After that, the quote depends on hours on site, editing, deliverables, distance, and the kind of job. I don't publish an hourly rate." },
    ],
    images: [
      "pimienta-brunch-domingo-grafica.webp",
      "greenbridge-cafe-chef-redes-sociales.webp",
      "pimienta-vieiras-taste-washington-story.webp",
    ],
  },
  {
    file: "ai-seo/index.html",
    path: "/ai-seo/",
    lang: "en",
    tipo: "ai-seo",
    title: "AI & SEO Strategy for Local Businesses | Creative's Den",
    description: "AI and SEO strategy so a local business shows up on Google, Maps, and in AI answers. Based in Washington, working across the Pacific Northwest.",
    h1: "AI & SEO strategy for local businesses",
    serviceName: "AI & SEO strategy",
    hero: "/media/hero-landscape.jpg",
    extra: `<p>Read first: <a href="/guias/como-aparecer-en-la-ia/">what AI looks at before it recommends a business</a> and <a href="/guias/como-salir-en-google-maps/">how to show up on Google Maps</a>.</p>`,
    forWho: "Local businesses that want to show up when customers search Google and Maps, and when they ask AI tools like ChatGPT, Claude, Gemini, and Perplexity.",
    included: [
      "A review of how the business appears on Google, Maps, and in AI answers",
      "Fixes to the Google Business Profile, the website, and the business details so they all say the same thing",
      "Search Console and Analytics setup",
      "A plain list of what to fix first",
    ],
    faqs: [
      { q: "Can you guarantee a ranking?", a: "No. Nobody can. I fix what search engines and AI can read and confirm about the business." },
      { q: "Is this the free audit?", a: "No. The free AI visibility audit is a separate offer for Hispanic business owners, capped at 10, and that page is in Spanish. This page is strategy work, with a $500 minimum to come out." },
      { q: "Do I need a website?", a: "No. I start with what exists: Google, Maps, social accounts, and a site if there is one." },
      { q: "What does it cost?", a: "Minimum $500 for us to come out. After that, the quote depends on hours on site, editing, deliverables, distance, and the kind of job. I don't publish an hourly rate." },
    ],
    images: [],
  },
  {
    file: "website-development/index.html",
    path: "/website-development/",
    lang: "en",
    tipo: "website-development",
    priceKind: "web",
    title: "Website Development in Washington | Creative's Den",
    description: "Website development for local businesses in Washington. New sites and updates in WordPress, Wix, Squarespace, and Webflow.",
    h1: "Website development for local businesses",
    serviceName: "Website development",
    hero: "/media/hero-marina.jpg",
    forWho: "Local businesses in Washington and the Pacific Northwest that need a new website, or an update to the one they already have. You work directly with Dennis.",
    included: [
      "A new site, or updates to the site you already have",
      "Pages set up in WordPress, Wix, Squarespace, or Webflow",
      "Photos and business details that match what you show on Google and Maps",
    ],
    faqs: [
      { q: "Which platforms do you build on?", a: "WordPress, Wix, Squarespace, and Webflow. We pick the one that fits the business before the work starts." },
      { q: "Do you also handle the marketing?", a: "Yes, when the project needs it. This page is the website itself. Content, ads, and search strategy can be part of a larger job." },
      { q: "Do you have to come to the business?", a: "A website can be built remotely. Tacoma is home base. If a visit is part of the job, travel is quoted up front." },
      { q: "What does a website cost?", a: "Minimum $500 for us to come out. A website is quoted from the pages, the platform, and whether it is a new site or an update. I don't publish an hourly rate." },
    ],
    images: [
      "pimienta-brunch-domingo-grafica.webp",
      "greenbridge-cafe-logo.webp",
    ],
  },
  {
    file: "contenido-restaurantes/index.html",
    path: "/contenido-restaurantes/",
    lang: "en",
    tipo: "restaurant",
    title: "Restaurant photo and video | Creative's Den",
    description: "Photo, video, and social posts for restaurants. Real work for Pimienta, Greenbridge, and other Pacific Northwest restaurants.",
    h1: "Content that fills tables",
    serviceName: "Restaurant photo and video",
    priceKind: "both",
    hero: "/media/plato-carne-restaurante-washington.webp",
    forWho: "Restaurants and cafes in Tacoma and Washington, especially Hispanic-owned, that need photos of the food, video of the room, and posts for social.",
    included: [
      "Photography of the food, the bar, and the room",
      "A short video of service or a dish",
      "Social posts with the restaurant's name",
    ],
    steps: [
      "We look at the menu and what you want people to recognize.",
      "I photograph and, when it fits, film in the restaurant.",
      "I deliver the photos and video for you to publish.",
    ],
    faqs: [
      { q: "Which restaurants have you worked with?", a: "Pimienta Bistro & Bar in Federal Way, Greenbridge Cafe in West Seattle, Don Lucho's in Seattle, and other Pacific Northwest Mexican restaurants in Graham. Those Graham names stay private." },
      { q: "What was delivered?", a: "Pimienta has social content, video, Stories, and Reels. Greenbridge has social content and video. Don Lucho's has a promotional video. The Graham restaurants have photo, video, and social content." },
      { q: "Can you come to my city?", a: "Yes, inside Washington. Travel is quoted up front." },
      { q: "Can you also check Google and AI?", a: "Yes. That is the free AI visibility audit for Hispanic businesses, capped at 10. The audit page is in Spanish." },
    ],
    images: [
      "plato-carne-restaurante-washington.webp",
      "cocteles-tequila-bar-pnw-graham.webp",
      "pimienta-brunch-domingo-grafica.webp",
    ],
  },
  {
    file: "quinceaneras/index.html",
    path: "/quinceaneras/",
    lang: "en",
    tipo: "quinceanera",
    priceKind: "quince",
    title: "Quinceañera photographer in Washington | Creative's Den",
    description: "Quinceañera photo and video in Washington. Ceremony, party, and portraits with Dennis Espinoza, based in Tacoma.",
    h1: "Your quinceañera, the way you pictured it",
    serviceName: "Quinceañera photo and video in Washington",
    hero: "/media/quinceanera-vestido-rosa-grupo-washington.webp",
    forWho: "Families in Washington who want photo and video of the quinceañera: the ceremony, the party, the cake, and the portraits. Tacoma is home base. I travel the state.",
    included: [
      "Coverage of the ceremony and the party",
      "Portraits of the quinceañera and the family",
      "Video of the day when we agree to it up front",
    ],
    steps: [
      "We talk about the date, the city, and the moments that cannot be missed.",
      "I cover the day.",
      "I deliver the photos and video we agreed on.",
    ],
    faqs: [
      { q: "Do you cover all of Washington?", a: "Yes. Seattle, Tacoma, Bellevue, Kent, Federal Way, Puyallup, Pierce County, and King County are in range when the date is open. Travel is quoted up front." },
      { q: "Is there video too?", a: "Yes, when we plan it from the start. It is not a surprise add-on the day of." },
      { q: "What does a quinceañera cost?", a: "A full day starts at $2,500, with set hours and set deliverables, including a final video up to about 1.5 hours. A final video of 2 hours or more is quoted separately. I don't publish an hourly rate." },
      { q: "Are the photos on this page real?", a: "Yes. They are quinceañeras I have already photographed in Washington." },
    ],
    images: [
      "quinceanera-vestido-rosa-grupo-washington.webp",
      "quinceanera-vestido-rojo-negro-muelle.webp",
      "pastel-quinceanera-numero-15.webp",
    ],
  },
  {
    file: "private-chef/index.html",
    path: "/private-chef/",
    lang: "en",
    tipo: "private-chef",
    title: "Private Chef Services in Washington | Creative's Den",
    description: "Private chef dinners in Washington with Dennis Espinoza. Based in Tacoma. Travel is quoted before the date is booked.",
    h1: "Private chef services in Washington",
    serviceName: "Private chef services in Washington",
    hero: "/media/plato-carne-restaurante-washington.webp",
    forWho: "Hosts in Washington who want Dennis to cook for a private dinner or a small gathering. Tacoma is home. Seattle, Bellevue, and the rest of the state are welcome when the date works. This is not a restaurant takeover and it is not a marketing-agency offer.",
    included: [
      "A menu planned with you for that dinner",
      "Cooking at the gathering",
      "A clear quote, including travel, before you book",
    ],
    steps: [
      "You tell me the date, the city, and how many people are eating.",
      "We plan the menu and I send the quote.",
      "I cook the dinner.",
    ],
    faqs: [
      { q: "Where do you cook?", a: "Washington. Tacoma is the base. Travel outside Tacoma is quoted up front." },
      { q: "Can you handle dietary limits?", a: "Tell me about them when you write. If I can cook the dinner safely, it goes in the menu. If I can't, I'll say so." },
      { q: "How much does a dinner cost?", a: "Minimum $500 for us to come out. The dinner itself is quoted from the menu, the city, and the number of guests. I don't publish an hourly rate." },
      { q: "Is this the same as the free AI audit?", a: "No. Private chef dinners are booked through the contact form. The free AI audit is a separate offer for Hispanic business owners." },
    ],
    images: [
      "plato-carne-restaurante-washington.webp",
      "cocteles-botella-tequila-bar.webp",
    ],
  },
  {
    file: "bodas/index.html",
    path: "/bodas/",
    lang: "en",
    tipo: "wedding",
    priceKind: "both",
    title: "Wedding photographer in Washington | Creative's Den",
    description: "Wedding photo and video in Washington with Dennis Espinoza. Based in Tacoma, with travel quoted up front.",
    h1: "Weddings with a story, not just poses",
    serviceName: "Wedding photo and video in Washington",
    hero: "/media/propuesta-matrimonio-corazon-luces.webp",
    forWho: "Couples in Washington who want the wedding told in photo and video: the details, the family, and the day, not only a line of poses. Tacoma is home base.",
    included: [
      "Coverage of the ceremony and the party",
      "Details, portraits, and the family",
      "Video when we agree to it from the start",
    ],
    steps: [
      "We talk about the date, the city, and how the wedding works.",
      "I cover the day.",
      "I deliver the photos and the video.",
    ],
    faqs: [
      { q: "Do you travel outside Tacoma?", a: "Yes, across Washington. Seattle, Bellevue, Kent, Federal Way, Puyallup, and Pierce and King counties are in range. Travel is quoted before the date is held." },
      { q: "Are the Martin and Fatima photos from a real wedding?", a: "They are real photos of that couple. I don't publish a guest count or an invented result." },
      { q: "What does it cost?", a: "Photo and video together is quoted from the hours, the city, and the coverage you pick. Minimum $500 for us to come out. I don't publish an hourly rate." },
      { q: "Do you also cover quinceañeras?", a: "Yes. That page is separate: quinceañera photo and video in Washington." },
    ],
    images: [
      "anillo-compromiso-mano-primer-plano.webp",
      "propuesta-matrimonio-corazon-luces.webp",
    ],
  },
];

function guide(config, g) {
  const body = `${siteHero("/media/hero-museum.jpg", "", `<h1>${esc(g.h1)}</h1>`)}
  <section class="band">
    <div class="container narrow stack">
      <p class="guide-byline">Dennis Espinoza · Updated ${esc(config.LASTMOD)}</p>
      <h2>Steps</h2>
      ${steps(g.steps)}
      ${g.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}
      <p><a href="/auditoria-ia/" data-audit-cta data-placement="guide">Auditoría gratis de visibilidad en IA</a> is for Hispanic business owners. That page is in Spanish, and the cap is 10.</p>
    </div>
  </section>`;
  return doc(config, {
    file: g.file,
    path: g.path,
    lang: "en",
    title: g.title,
    description: g.description,
    priority: "0.6",
    sitemap: true,
    jsonLd: [{
      "@context": "https://schema.org",
      "@type": "Article",
      headline: g.h1,
      inLanguage: "en",
      dateModified: config.LASTMOD,
      author: { "@type": "Person", name: "Dennis Espinoza" },
      publisher: { "@type": "Organization", name: "Creative's Den", url: abs(config.SITE_URL, "/") },
      mainEntityOfPage: abs(config.SITE_URL, g.path),
    }],
    body,
  });
}

const GUIDES = [
  {
    file: "guias/como-aparecer-en-la-ia/index.html",
    path: "/guias/como-aparecer-en-la-ia/",
    title: "How a local business shows up in AI | Creative's Den",
    description: "What ChatGPT, Claude, Gemini, Perplexity, Google, and Maps look at before they recommend a local business. Then, the free audit.",
    h1: "What AI looks at before it recommends your business",
    steps: [
      "Make the business name, the city, and what you sell match on the listing, the site, and the social accounts.",
      "Check that Google and Maps show the real business.",
      "If you want those sources read together, that is the free audit. The page is in Spanish, and the cap is 10.",
    ],
    paragraphs: [
      "A customer no longer only opens Google. They ask ChatGPT, Claude, Gemini, or Perplexity, and they also look at Maps. If those answers don't name you, they are naming someone else.",
      "AI does not guess your business. It leans on what is published and can be cross-checked: the business name, the city, what you sell, the site if you have one, social accounts, and what Google and Maps show. If the name changes between the listing, the sign, and Instagram, it is easier to get lost.",
      "You don't need a perfect site to start. You need what already exists to say the same thing: who you are, where you are, and who you serve. Across Washington and the Pacific Northwest, that includes the city and the kind of business, in words your customer would use.",
      "This guide does not replace a look at your own case. On the free audit I review the business together: all of AI, Google, and Maps, and I leave three fixes on one page. The cap is 10 Hispanic businesses. That page is in Spanish.",
    ],
  },
  {
    file: "guias/como-salir-en-google-maps/index.html",
    path: "/guias/como-salir-en-google-maps/",
    title: "How a local business shows up on Google Maps | Creative's Den",
    description: "What to check on a Google Maps listing so a local business in Tacoma is easy to understand. No tricks, and no agency in the middle.",
    h1: "How to show up on Google Maps with a local business",
    steps: [
      "Make the name match the sign and the social accounts.",
      "Use the real category, hours, phone, photos, and city.",
      "Keep reviews from real customers.",
    ],
    paragraphs: [
      "Maps is the list a lot of people use to decide who to call. If the listing doesn't exist, is in someone else's name, or doesn't say what you sell, the customer moves on.",
      "The useful parts are concrete. The name has to match the sign and the social accounts. The category has to be yours, not a generic one. The hours, the phone, and the photos have to be the real business. The city — Tacoma or another city in Washington — has to be right.",
      "Reviews help when they come from real customers. I don't ask for fake reviews, and I don't publish ratings on this site until they exist and Dennis approves them.",
      "If you want someone to look at your listing next to what AI says about the business, that is the free AI visibility audit.",
    ],
  },
];

function privacy(config) {
  const body = `${siteHero("/media/hero-museum.jpg", "Museum of Glass cone beside the water in Tacoma", `<h1>Privacy</h1>`)}
  <section class="band">
    <div class="container narrow stack">
      <p>When you use a form on this site, you send me your name, email, phone, and what you write about the project. I use that to reply to you. I don't sell the list.</p>
      <p>The callback form asks for your number so I can call you. That number is yours. My own number is not printed on this site.</p>
      <p>The mobile bar can call me. It does not show the digits.</p>
      <p>Photos and video on this site belong to Creative's Den.</p>
      <p><a class="btn btn-primary" href="/contact/#contactForm"><span>Start Creating Today</span></a></p>
    </div>
  </section>`;
  return doc(config, {
    file: "privacy/index.html",
    path: "/privacy/",
    lang: "en",
    title: "Privacy | Creative's Den",
    description: "What Creative's Den does with the name, email, phone, and project details you send through a form.",
    priority: "0.3",
    sitemap: true,
    body,
  });
}

export function buildAll(config) {
  return [
    home(config),
    about(config),
    portfolio(config),
    contact(config),
    services(config),
    more(config),
    testimonials(config),
    auditoria(config),
    privacy(config),
    gracias(config),
    notFound(config),
    ...LANES.map((item) => lane(config, item)),
    ...GUIDES.map((item) => guide(config, item)),
  ];
}
