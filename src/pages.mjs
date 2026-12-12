import { auditMode } from "./audit-state.mjs";
import { leadSubject } from "./leads.mjs";
import {
  abs,
  businessSchema,
  esc,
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
    q: "¿En cuánto tiempo?",
    a: "[DENNIS: tiempo real de entrega]",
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
    q: "How long does it take?",
    a: "[DENNIS: tiempo real de entrega]",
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

function priceLine(config) {
  if (config.showStartingPrice) {
    return `<p class="price-line">Proyectos desde $500, cotización según servicio.</p>`;
  }
  return `<p class="price-line">Quoted per project.</p>`;
}

function shot(src, alt, w, h, category, label) {
  return `<a class="portfolio-item" data-category="${category}" href="${src}">
    <img src="${src}" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async">
    <span class="shot-label">${esc(label)}</span>
  </a>`;
}

function steps(items) {
  return `<ol class="steps">${items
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
  return `<a class="btn btn-primary" href="/free-audit/" data-audit-cta data-placement="${placement}"><span>${esc(label)}</span></a>`;
}

function honeypot() {
  return `<div class="hp" aria-hidden="true">
    <label for="company_website">Company website</label>
    <input id="company_website" name="company_website" type="text" tabindex="-1" autocomplete="off">
  </div>`;
}

function doc(config, page) {
  return {
    ...page,
    html: renderDocument({ config, ...page }),
  };
}

function siteHero(image, alt, inner, home = false) {
  return `<section class="site-hero${home ? " home-hero" : " page-hero"}">
    <img class="hero-photo" src="${image}" alt="${esc(alt)}" width="1800" height="1350"${home ? ' fetchpriority="high"' : ""} decoding="async">
    <div class="hero-overlay"></div>
    <div class="hero-content">${inner}</div>
  </section>`;
}

function mountainLine() {
  return `<span class="mountain-line" aria-hidden="true"><svg viewBox="0 0 64 34" focusable="false"><path d="M3 31 L16 17 L22 21 L32 4 L43 17 L49 13 L61 31" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg></span>`;
}

function reachOutSteps() {
  return steps([
    "Fill out the info.",
    "Send it my way.",
    "I will reach out as soon as I can.",
  ]);
}

function reachOutStepsSpanish() {
  return steps([
    "Llena la información.",
    "Envíamela.",
    "Te contacto lo antes posible.",
  ]);
}

// Service cards shared by the homepage grid and the /services/ cards.
// The mountain line belongs to these cards only.
function offerItems() {
  return SERVICE_OFFERS.map(
    ({ href, label, blurb }) => `<a class="offer-item" href="${href}">${mountainLine()}<h3>${esc(label)}</h3><p>${esc(blurb)}</p></a>`
  ).join("\n        ");
}

// The two floating cards: "Who am I?" and "How can we help?".
function workPanel({ helpHref = "/services/", helpCta = "Find out" } = {}) {
  return `<section class="work-module" aria-label="About and services">
    <div class="work-panel">
      <a class="work-cell" href="/about/">
        <img src="/media/dennis-bio.jpg" alt="Dennis Espinoza with a camera" width="1400" height="935">
        <span class="work-copy"><h2>Who am I?</h2><span class="work-blurb">I'm Dennis Espinoza, a bilingual marketer based in Tacoma with 10+ years in marketing, media, and kitchens. You work directly with me, in English or Spanish.</span><span class="work-more">Read more</span></span>
      </a>
      <a class="work-cell" href="${helpHref}">
        <img src="/media/boda-detalle-anillo.jpg" alt="Wedding ring detail from Martin and Fatima" width="1066" height="1600">
        <span class="work-copy"><h2>How can we help?</h2><span class="work-blurb">Digital marketing in English and Spanish, video, photo, graphic design, AI and SEO strategy, and private chef dinners. Tell me what you need and I'll quote the project.</span><span class="work-more">${esc(helpCta)}</span></span>
      </a>
    </div>
  </section>`;
}

function contactNow(config, className) {
  const digits = String(config.phone || "").replace(/[^\d+]/g, "");
  const href = digits ? `tel:${digits}` : "/contact/";
  const ready = digits ? "ready" : "pending";
  return `<a class="${className} js-call" data-call="${ready}" href="${href}"><span>Contact me now</span></a>`;
}

function home(config) {
  const body = `${siteHero("/media/hero-museum.jpg", "Museum of Glass cone beside the water in Tacoma", `<h1 class="hero-title"><span>Is your digital marketing</span><span>up to date for the AI era?</span></h1>
      <p class="lead-sub">Hello! I'm Dennis Espinoza. I create videos, photos, advertising, and digital content for local businesses and family celebrations. I'm bilingual, and I help businesses understand advertising in Spanish and English, and show up when customers search on Google and ask&nbsp;AI.</p>
      <div class="hero-buttons">
        ${contactNow(config, "btn btn-primary")}
      </div>`, true)}
  ${workPanel()}
  <section class="offer-module" aria-labelledby="offer-title">
    <div class="offer-panel">
      <header class="offer-head">
        <h2 id="offer-title">What type of digital marketing services do we help with?</h2>
      </header>
      <div class="offer-grid">
        ${offerItems()}
      </div>
      <div class="offer-close">
        <div>
          <h2>Ready to Get Started?</h2>
          <p>Tell me about the project. Marketing, video, photo, design, or a private dinner.</p>
        </div>
        ${contactNow(config, "btn btn-primary")}
      </div>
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
    ["Telemundo", "Oklahoma", "https://www.telemundooklahoma.com/"],
    ["Pimienta Bistro & Bar", "Federal Way, WA", "https://www.pimientabistro.com/"],
    ["Greenbridge Cafe", "West Seattle, WA", "https://www.greenbridgecafe.com/"],
    ["Don Lucho's", "Seattle, WA", "https://www.donluchosinseattle.com/"],
    ["Sav-On Insurance", "Des Moines, WA", "https://www.sav-on.com/"],
    ["Mazatlan Mexican Restaurant", "Graham, WA", "https://themazatlanmex.com/graham"],
    ["Quinceañeras", "Washington", ""],
    ["YourPolicy from Texas", "Texas", "https://your-policy.com/"],
    ["Antonio's Vine Landscaping", "Spanaway, WA", "https://www.antoniosvinelandscaping.com/"],
  ];
  const body = `${siteHero("/media/hero-plaza.jpg", "", `<h1>AI & Seo Marketer</h1>
      <p class="page-hero-subtitle">Creative's Den · Washington</p>`)}
  <section class="offer-module">
    <div class="offer-panel bio-panel">
      <img class="bio-photo" src="/media/dennis-bio.jpg" alt="Dennis Espinoza photographing from a car mirror" width="1400" height="935">
      <div class="bio-copy">
        <h2>10+ years overall<br>6 years agency level</h2>
        <p>In marketing, media, and kitchens, video, photo, content, advertising, and restaurant experience in one studio: mine.</p>
        <p>I'm Dennis Espinoza, bilingual in English and Spanish. Home base is Tacoma, and I work with local businesses and families celebrating across Washington and USA.</p>
        <p>My expertise is broad, built for all kinds of services and platforms. I help businesses maintain a clean digital footprint when customers search online and ask AI, and I support that with content, photo, video, graphic design, website work, and advertising that makes people call. I graduated in 2019 with an Associate in Digital Design from Pierce College Fort Steilacoom.</p>
        <p>Tools I work in: Adobe Photoshop, Illustrator, InDesign, Premiere Pro, and the full Adobe suite. WordPress, Wix, Squarespace, Webflow. Google Business Profile, Google Ads, Analytics, Search Console. ChatGPT, Muse, Meta AI, Claude. Jobber, GoHighLevel, etc.</p>
        <p>Cameras: Sony A7 III, Panasonic Lumix S5II, S5, and S9.</p>
        <p>Independent marketer with 6+ years of marketing agency knowledge. You work directly with me. Projects are quoted based on the scope of work, with most starting at $500+.</p>
        <a class="btn btn-primary" href="/contact/"><span>Contact me now</span></a>
      </div>
    </div>
  </section>
  <section class="offer-module">
    <div class="offer-panel">
      <header class="offer-head">
        <h2>Work I've done</h2>
      </header>
      <ul class="client-board">${clients.map(([name, where, url]) => `<li>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>` : `<strong>${esc(name)}</strong>`}<span>${esc(where)}</span></li>`).join("")}</ul>
      <div class="offer-close">
        <p>The photos and the projects live in the portfolio.</p>
        <a class="btn btn-primary" href="/portfolio/"><span>View the portfolio</span></a>
      </div>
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
  const items = [
    shot("/media/bebida-barra-mazatlan.jpg", "Drink at the bar during the Mazatlan Mexican Restaurant shoot in Graham", 1600, 1066, "restaurantes", "Mazatlan"),
    shot("/media/fotografia-mazatlan.jpg", "Cocktail photographed at Mazatlan Mexican Restaurant in Graham", 1066, 1600, "restaurantes", "Mazatlan"),
    shot("/media/platillo-emplatado.jpg", "Plated dish photographed by Creative's Den", 1066, 1600, "restaurantes", "Plate"),
    shot("/media/foto-trabajo-dea03719.jpg", "Cocktails at the bar during a restaurant shoot", 1600, 1066, "restaurantes", "Bar"),
    shot("/media/brunch-pimienta-bistro.jpg", "Brunch graphic for Pimienta Bistro & Bar in Federal Way", 1600, 1600, "restaurantes negocios", "Pimienta"),
    shot("/media/contenido-greenbridge.jpg", "Graphic for Greenbridge Cafe in West Seattle", 1599, 1600, "restaurantes negocios", "Greenbridge"),
    shot("/media/historia-taste-wa.jpg", "Vertical Taste Washington story made for a restaurant", 900, 1600, "restaurantes negocios", "Taste Washington"),
    shot("/media/quinceanera-vestido-rosa.jpg", "Quinceañera in a pink dress during the ceremony in Washington", 1600, 899, "quinceaneras", "Quinceañera"),
    shot("/media/quinceanera-detalle.jpg", "Quinceañera photograph in Washington", 1600, 899, "quinceaneras", "Quinceañera"),
    shot("/media/quinceanera-momento.jpg", "Quinceañera moment photographed in Washington", 1600, 899, "quinceaneras", "Quinceañera"),
    shot("/media/evento-dsc01674.jpg", "Quinceañera in a red and black dress on a bridge by the water in Washington", 1600, 899, "quinceaneras", "Quinceañera"),
    shot("/media/espacio-creativo.jpg", "Quinceañera cake with the number 15", 899, 1600, "quinceaneras", "Quinceañera"),
    shot("/media/retrato-urrieta.jpg", "Framed quinceañera portrait on the gift table", 1600, 899, "quinceaneras", "Portrait"),
    shot("/media/boda-detalle-anillo.jpg", "Ring detail from the Martin and Fatima session", 1066, 1600, "bodas", "Martin & Fatima"),
    shot("/media/boda-pareja.jpg", "Photograph of Martin and Fatima", 1600, 1066, "bodas", "Martin & Fatima"),
    shot("/media/cobertura-evento.jpg", "Event coverage photograph", 1600, 906, "negocios", "Event"),
  ];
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
      <div class="portfolio-grid">${items.join("")}</div>
    </div>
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
  const body = `${siteHero("/media/hero-marina.jpg", "", `<h1><span>Tell me about</span><span>the project</span></h1>
      ${reachOutSteps()}`)}
  <section class="offer-module">
    <div class="offer-panel contact-panel">
      <div class="contact-copy">
        <h2>Washington and beyond</h2>
        <p>I'm based in Washington and take projects across the state and the Pacific Northwest. Travel is discussed and quoted up front, based on location and scope.</p>
        <p>Video, photo, content, quinceañera, wedding, or private chef dinner, you don't need a budget figured out to write me.</p>
      </div>
      <form class="contact-form" id="contactForm" data-form="contacto" action="https://formsubmit.co/${encodeURIComponent(config.NOTIFY_EMAIL)}" method="post">
        <input type="hidden" name="_subject" value="${esc(leadSubject("contacto"))}">
        <input type="hidden" name="_template" value="table">
        <input type="hidden" name="_captcha" value="false">
        <input type="hidden" name="_next" value="${esc(next)}">
        ${honeypot()}
        <div class="form-group">
          <label for="nombre">Name</label>
          <input id="nombre" name="nombre" type="text" required autocomplete="name">
        </div>
        <div class="form-group">
          <label for="contacto">Phone or email</label>
          <input id="contacto" name="contacto" type="text" required autocomplete="tel">
        </div>
        <div class="form-group">
          <label for="tipo">Project type</label>
          <select id="tipo" name="tipo" required>
            <option value="">Choose one</option>
            <option value="digital-marketing">Digital marketing</option>
            <option value="video">Video</option>
            <option value="foto">Photo</option>
            <option value="graphic-design">Graphic design</option>
            <option value="ai-seo">AI &amp; SEO strategy</option>
            <option value="contenido">Content</option>
            <option value="quinceanera">Quinceañera</option>
            <option value="boda">Wedding</option>
            <option value="private-chef">Private chef</option>
            <option value="auditoria">Free AI audit</option>
            <option value="otro">Other</option>
          </select>
        </div>
        <div class="form-group">
          <label for="mensaje">Message</label>
          <textarea id="mensaje" name="mensaje" rows="5" required></textarea>
        </div>
        <button class="btn btn-primary" type="submit"><span>Send</span></button>
        <p class="form-message" id="formMessage" role="alert"></p>
      </form>
    </div>
  </section>`;
  return doc(config, {
    file: "contact/index.html",
    path: "/contact/",
    lang: "en",
    title: "Contact | Creative's Den",
    description: "Tell me about the project. Dennis Espinoza works across Washington and the Pacific Northwest. Travel is quoted up front.",
    priority: "0.7",
    sitemap: true,
    jsonLd: [businessSchema(config)],
    body,
  });
}

function services(config) {
  const body = `${siteHero("/media/hero-museum.jpg", "", `<h1>Digital Marketing Services</h1>`)}
  ${workPanel({ helpHref: "#service-list", helpCta: "See the services" })}
  <section class="offer-module offer-module-cards" id="service-list" aria-labelledby="service-list-title">
    <header class="module-head">
      <h2 id="service-list-title">What type of digital marketing services do we help with?</h2>
    </header>
    <div class="offer-cards">
        ${offerItems()}
    </div>
  </section>
  <section class="offer-module">
    <div class="offer-panel">
      <div class="service-next">
        <h2>How it starts</h2>
        ${reachOutSteps()}
        ${priceLine(config)}
      </div>
      <div class="offer-close">
        <p>Tell me what you need. You don't have to have a budget figured out.</p>
        <a class="btn btn-primary" href="/contact/"><span>Contact me now</span></a>
      </div>
    </div>
  </section>`;
  return doc(config, {
    file: "services/index.html",
    path: "/services/",
    lang: "en",
    title: "Digital Marketing Services | Creative's Den",
    description: "Digital marketing in English and Spanish, video, photo, graphic design, AI and SEO strategy, and private chef dinners. Based in Washington, working across the Pacific Northwest.",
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
  const body = `${siteHero("/media/hero-museum.jpg", "", `<div class="container narrow">
      <p class="audit-lang"><a href="/free-audit/">English</a></p>
      <p class="trust-line">Auditoría gratis · Solo para negocios hispanos · Cupo limitado a 10 negocios</p>
      <h1>¿Tu negocio es visible en la era de la IA?</h1>
      <p class="lead-sub">Hoy tus clientes preguntan a la IA, Google y Maps antes de llamar. Si tu negocio no aparece, le están llamando a tu competencia. Reviso tu visibilidad gratis y te digo exactamente qué arreglar primero.</p>
      <a class="btn btn-primary" href="#formulario" data-audit-cta data-placement="audit-hero"><span>Quiero mi auditoría gratis</span></a>
    </div>`)}
  <section class="band" id="formulario" data-audit-root data-lang="es" data-cap="${config.AUDIT_SPOTS_CAP}" data-taken="${config.AUDIT_SPOTS_TAKEN}">
    <div class="container narrow">
      <p class="cap-live" data-cap-open ${wait ? "hidden" : ""}>Quedan lugares de los 10. Cuando se llenen, cierro el formulario.</p>
      <p class="cap-live" data-cap-full ${wait ? "" : "hidden"}>Los 10 lugares gratis ya se llenaron. Déjame tus datos y te aviso cuando abra el siguiente grupo.</p>
      <p class="cap-count">Lugares tomados: <span data-taken-label>${esc(config.AUDIT_SPOTS_TAKEN)}</span> de <span data-cap-label>${esc(config.AUDIT_SPOTS_CAP)}</span>.</p>
      <h2 id="form-heading" data-form-heading>${wait ? "Lista de espera" : "Reserva tu lugar"}</h2>
      <form class="contact-form" id="auditForm" data-form="auditoria" data-mode="${mode}" action="https://formsubmit.co/${encodeURIComponent(config.NOTIFY_EMAIL)}" method="post">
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
        <button class="btn btn-primary" type="submit" id="auditSubmit"><span data-submit-label>${wait ? "Unirme a la lista de espera" : "Reservar mi auditoría gratis"}</span></button>
        <p class="form-message" id="auditMessage" role="alert"></p>
      </form>
    </div>
  </section>
  <section class="band">
    <div class="container stack">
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
        <p><a href="/marketing-digital/">Marketing digital en español</a></p>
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
      <h1 id="thanks-heading">Got it</h1>
      <p id="thanks-copy">I got your message. I'll be in touch soon.</p>
      <p class="sign">— Dennis</p>
      <p><a id="thanks-back" href="/">Back home</a></p>
    </div>`)}`;
  return doc(config, {
    file: "gracias/index.html",
    path: "/gracias/",
    lang: "en",
    title: "Got it | Creative's Den",
    description: "I got your message. I'll be in touch soon.",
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

function lane(config, lanePage) {
  const es = lanePage.lang === "es";
  const images = photoRow(lanePage.images);
  const contactHref = lanePage.tipo ? `/contact/?tipo=${lanePage.tipo}` : "/contact/";
  const twin = lanePage.twin
    ? `<p class="audit-lang"><a href="${lanePage.twin.href}" lang="${lanePage.twin.lang}">${esc(lanePage.twin.label)}</a></p>`
    : "";
  const price = lanePage.path === "/private-chef/"
    ? `<p class="price-line">Quoted per dinner. Travel is priced before you book.</p>`
    : es
      ? `<p class="price-line">Se cotiza por proyecto.</p>`
      : priceLine(config);
  const body = `${siteHero(lanePage.hero, "", `${twin}<h1>${esc(lanePage.h1)}</h1>`)}
  <section class="offer-module"><div class="offer-panel lane-panel">
    <article><h2>${es ? "Para quién es" : "Who it's for"}</h2><p>${esc(lanePage.forWho)}</p></article>
    ${lanePage.extra || ""}
    ${images}
    <article><h2>${es ? "Qué incluye" : "What's included"}</h2><ul class="plain-list">${lanePage.included.map((item) => `<li>${esc(item)}</li>`).join("")}</ul></article>
    <article><h2>${es ? "Cómo empezamos" : "How it starts"}</h2>${es ? reachOutStepsSpanish() : reachOutSteps()}</article>
    <article><h2>${es ? "Preguntas" : "Questions"}</h2>${faqList(lanePage.faqs)}${price}</article>
    <div class="offer-close">
      <p>${es ? "Cuéntame del proyecto. No necesitas tener un presupuesto definido." : "Tell me about the project. You don't need a budget figured out."}</p>
      <a class="btn btn-primary" href="${contactHref}"><span>${es ? "Contáctame ahora" : "Contact me now"}</span></a>
    </div>
  </div></section>`;
  return doc(config, {
    file: lanePage.file,
    path: lanePage.path,
    lang: lanePage.lang,
    title: lanePage.title,
    description: lanePage.description,
    priority: "0.8",
    sitemap: true,
    jsonLd: [
      serviceSchema(config, { name: lanePage.serviceName, path: lanePage.path, lang: lanePage.lang }),
      faqSchema(lanePage.faqs),
    ],
    body,
  });
}

const LANES = [
  {
    file: "digital-marketing/index.html",
    path: "/digital-marketing/",
    lang: "en",
    tipo: "digital-marketing",
    twin: { href: "/marketing-digital/", lang: "es", label: "Español" },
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
      { q: "What does it cost?", a: "Quoted per project. I don't publish an hourly rate." },
    ],
    images: [
      { src: "/media/brunch-pimienta-bistro.jpg", alt: "Brunch graphic for Pimienta Bistro & Bar in Federal Way", w: 1600, h: 1600 },
      { src: "/media/contenido-greenbridge.jpg", alt: "Graphic for Greenbridge Cafe in West Seattle", w: 1599, h: 1600 },
    ],
  },
  {
    file: "marketing-digital/index.html",
    path: "/marketing-digital/",
    lang: "es",
    tipo: "digital-marketing",
    twin: { href: "/digital-marketing/", lang: "en", label: "English" },
    title: "Marketing digital en español en Washington | Creative's Den",
    description: "Marketing digital en español para negocios locales: contenido, publicidad, video, foto y presencia en Google, Maps e IA. Con base en Washington.",
    h1: "Marketing digital en español para tu negocio",
    serviceName: "Marketing digital en español",
    hero: "/media/hero-opera.jpg",
    extra: `<article><p><a href="/auditoria-ia/">Pide la auditoría gratis de visibilidad en IA</a></p></article>`,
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
      { q: "¿Cuánto cuesta?", a: "Se cotiza por proyecto. No publico una tarifa por hora." },
    ],
    images: [
      { src: "/media/brunch-pimienta-bistro.jpg", alt: "Gráfico de brunch para Pimienta Bistro & Bar en Federal Way", w: 1600, h: 1600 },
      { src: "/media/contenido-greenbridge.jpg", alt: "Gráfico para Greenbridge Cafe en West Seattle", w: 1599, h: 1600 },
    ],
  },
  {
    file: "video-para-negocios/index.html",
    path: "/video-para-negocios/",
    lang: "en",
    tipo: "video",
    title: "Video Services in Washington | Creative's Den",
    description: "Reels, business video, and event video across Washington and the Pacific Northwest. Creative's Den shoots, edits, and delivers the video.",
    h1: "Video services for businesses and events",
    serviceName: "Video services",
    hero: "/media/poster-reel.jpg",
    extra: `<video class="reel" controls playsinline preload="none" poster="/media/poster-reel.jpg" width="1600" height="900" data-title="Business reel — Creative's Den"><source data-src="https://aatcl21idoklvdk0.public.blob.vercel-storage.com/reels15.mp4" type="video/mp4"></video>`,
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
      { q: "What does video cost?", a: "Quoted per project, based on what needs to be filmed." },
    ],
    images: [
      { src: "/media/poster-reel.jpg", alt: "Still used as the cover of the Creative's Den reel", w: 1600, h: 900 },
      { src: "/media/platillo-emplatado.jpg", alt: "Plated dish photographed by Creative's Den", w: 1066, h: 1600 },
    ],
  },
  {
    file: "photo/index.html",
    path: "/photo/",
    lang: "en",
    tipo: "foto",
    title: "Photo Services in Washington | Creative's Den",
    description: "Photography for businesses, restaurants, and celebrations across Washington and the Pacific Northwest, with Dennis Espinoza.",
    h1: "Photo services for businesses and events",
    serviceName: "Photo services",
    hero: "/media/bebida-barra-mazatlan.jpg",
    extra: `<article><p>More on specific shoots: <a href="/contenido-restaurantes/">restaurants</a>, <a href="/quinceaneras/">quinceañeras</a>, and <a href="/bodas/">weddings</a>.</p></article>`,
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
      { q: "What does it cost?", a: "Quoted per project. I don't publish an hourly rate." },
    ],
    images: [
      { src: "/media/fotografia-mazatlan.jpg", alt: "Cocktail photographed at Mazatlan Mexican Restaurant in Graham", w: 1066, h: 1600 },
      { src: "/media/quinceanera-vestido-rosa.jpg", alt: "Quinceañera in a pink dress during the ceremony in Washington", w: 1600, h: 899 },
      { src: "/media/boda-pareja.jpg", alt: "Photograph of Martin and Fatima", w: 1600, h: 1066 },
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
    hero: "/media/contenido-greenbridge.jpg",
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
      { q: "What does it cost?", a: "Quoted per project. I don't publish an hourly rate." },
    ],
    images: [
      { src: "/media/brunch-pimienta-bistro.jpg", alt: "Brunch graphic for Pimienta Bistro & Bar in Federal Way", w: 1600, h: 1600 },
      { src: "/media/contenido-greenbridge.jpg", alt: "Graphic for Greenbridge Cafe in West Seattle", w: 1599, h: 1600 },
      { src: "/media/historia-taste-wa.jpg", alt: "Vertical Taste Washington story made for a restaurant", w: 900, h: 1600 },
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
    extra: `<article><p>Read first: <a href="/guias/como-aparecer-en-la-ia/">what AI looks at before it recommends a business</a> and <a href="/guias/como-salir-en-google-maps/">how to show up on Google Maps</a>.</p></article>`,
    forWho: "Local businesses that want to show up when customers search Google and Maps, and when they ask AI tools like ChatGPT, Claude, Gemini, and Perplexity.",
    included: [
      "A review of how the business appears on Google, Maps, and in AI answers",
      "Fixes to the Google Business Profile, the website, and the business details so they all say the same thing",
      "Search Console and Analytics setup",
      "A plain list of what to fix first",
    ],
    faqs: [
      { q: "Can you guarantee a ranking?", a: "No. Nobody can. I fix what search engines and AI can read and confirm about the business." },
      { q: "Is this the free audit?", a: "No. The free AI visibility audit is a separate offer, capped at 10 Hispanic businesses. This page is strategy work quoted per project." },
      { q: "Do I need a website?", a: "No. I start with what exists: Google, Maps, social accounts, and a site if there is one." },
      { q: "What does it cost?", a: "Quoted per project. I don't publish an hourly rate." },
    ],
    images: [],
  },
  {
    file: "contenido-restaurantes/index.html",
    path: "/contenido-restaurantes/",
    lang: "en",
    title: "Restaurant photo and video | Creative's Den",
    description: "Photo, video, and social posts for restaurants. Real work for Pimienta, Mazatlan, and Greenbridge.",
    h1: "Content that fills tables",
    serviceName: "Restaurant photo and video",
    hero: "/media/platillo-emplatado.jpg",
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
      { q: "Which restaurants have you worked with?", a: "Among others: Pimienta Bistro & Bar in Federal Way, Mazatlan Mexican Restaurant in Graham, Greenbridge Cafe in West Seattle, and Don Lucho's in Seattle. Those are names only. I don't invent results." },
      { q: "What was delivered?", a: "Pimienta has brunch graphics and social content. Mazatlan has photographs of the bar and the drinks. Greenbridge has graphics for the cafe." },
      { q: "Can you come to my city?", a: "Yes, inside Washington. Travel is quoted up front." },
      { q: "Can you also check Google and AI?", a: "Yes. That is the free AI visibility audit for Hispanic businesses, capped at 10. The audit page is in Spanish." },
    ],
    images: [
      { src: "/media/platillo-emplatado.jpg", alt: "Plated dish photographed by Creative's Den", w: 1066, h: 1600 },
      { src: "/media/bebida-barra-mazatlan.jpg", alt: "Drink at the bar during the Mazatlan Mexican Restaurant shoot in Graham", w: 1600, h: 1066 },
      { src: "/media/brunch-pimienta-bistro.jpg", alt: "Brunch graphic for Pimienta Bistro & Bar in Federal Way", w: 1600, h: 1600 },
    ],
  },
  {
    file: "quinceaneras/index.html",
    path: "/quinceaneras/",
    lang: "en",
    title: "Quinceañera photographer in Washington | Creative's Den",
    description: "Quinceañera photo and video in Washington. Ceremony, party, and portraits with Dennis Espinoza, based in Tacoma.",
    h1: "Your quinceañera, the way you pictured it",
    serviceName: "Quinceañera photo and video in Washington",
    hero: "/media/quinceanera-vestido-rosa.jpg",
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
      { q: "What does a quinceañera cost?", a: "Quoted per project, based on hours and city. I don't publish an hourly rate." },
      { q: "Are the photos on this page real?", a: "Yes. They are quinceañeras I have already photographed in Washington." },
    ],
    images: [
      { src: "/media/quinceanera-vestido-rosa.jpg", alt: "Quinceañera in a pink dress during the ceremony in Washington", w: 1600, h: 899 },
      { src: "/media/evento-dsc01674.jpg", alt: "Quinceañera in a red and black dress on a bridge by the water in Washington", w: 1600, h: 899 },
      { src: "/media/espacio-creativo.jpg", alt: "Quinceañera cake with the number 15", w: 899, h: 1600 },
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
    hero: "/media/platillo-emplatado.jpg",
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
      { q: "How much does a dinner cost?", a: "Quoted per dinner. I don't publish an hourly rate." },
      { q: "Is this the same as the free AI audit?", a: "No. Private chef dinners are booked through the contact form. The free AI audit is a separate offer for Hispanic business owners." },
    ],
    images: [
      { src: "/media/platillo-emplatado.jpg", alt: "Plated entrée from Dennis Espinoza's culinary work", w: 1066, h: 1600 },
      { src: "/media/foto-trabajo-dea03719.jpg", alt: "Cocktails photographed during a restaurant shoot", w: 1600, h: 1066 },
    ],
  },
  {
    file: "bodas/index.html",
    path: "/bodas/",
    lang: "en",
    title: "Wedding photographer in Washington | Creative's Den",
    description: "Wedding photo and video in Washington with Dennis Espinoza. Based in Tacoma, with travel quoted up front.",
    h1: "Weddings with a story, not just poses",
    serviceName: "Wedding photo and video in Washington",
    hero: "/media/boda-pareja.jpg",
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
      { q: "What does it cost?", a: "Quoted per project. There is no published hourly rate." },
      { q: "Do you also cover quinceañeras?", a: "Yes. That page is separate: quinceañera photo and video in Washington." },
    ],
    images: [
      { src: "/media/boda-detalle-anillo.jpg", alt: "Ring detail from the Martin and Fatima wedding", w: 1066, h: 1600 },
      { src: "/media/boda-pareja.jpg", alt: "Photograph of Martin and Fatima", w: 1600, h: 1066 },
    ],
  },
];

function guide(config, g) {
  const body = `${siteHero("/media/hero-museum.jpg", "", `<h1>${esc(g.h1)}</h1>`)}
  <section class="band">
    <div class="container narrow stack">
      ${g.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}
      <p><a href="/free-audit/" data-audit-cta data-placement="guide">Request the free AI visibility audit</a></p>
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
    paragraphs: [
      "A customer no longer only opens Google. They ask ChatGPT, Claude, Gemini, or Perplexity, and they also look at Maps. If those answers don't name you, they are naming someone else.",
      "AI does not guess your business. It leans on what is published and can be cross-checked: the business name, the city, what you sell, the site if you have one, social accounts, and what Google and Maps show. If the name changes between the listing, the sign, and Instagram, it is easier to get lost.",
      "You don't need a perfect site to start. You need what already exists to say the same thing: who you are, where you are, and who you serve. In Tacoma, that includes the city and the kind of business, in words your customer would use.",
      "This guide does not replace a look at your own case. On the free audit I review the business together: all of AI, Google, and Maps, and I leave three fixes on one page. The cap is 10 Hispanic businesses. That page is in Spanish.",
    ],
  },
  {
    file: "guias/como-salir-en-google-maps/index.html",
    path: "/guias/como-salir-en-google-maps/",
    title: "How a local business shows up on Google Maps | Creative's Den",
    description: "What to check on a Google Maps listing so a local business in Tacoma is easy to understand. No tricks, and no agency in the middle.",
    h1: "How to show up on Google Maps with a local business",
    paragraphs: [
      "Maps is the list a lot of people use to decide who to call. If the listing doesn't exist, is in someone else's name, or doesn't say what you sell, the customer moves on.",
      "The useful parts are concrete. The name has to match the sign and the social accounts. The category has to be yours, not a generic one. The hours, the phone, and the photos have to be the real business. The city — Tacoma or another city in Washington — has to be right.",
      "Reviews help when they come from real customers. I don't ask for fake reviews, and I don't publish ratings on this site until they exist and Dennis approves them.",
      "If you want someone to look at your listing next to what AI says about the business, that is the free AI visibility audit.",
    ],
  },
];

export function buildAll(config) {
  return [
    home(config),
    about(config),
    portfolio(config),
    contact(config),
    services(config),
    auditoria(config),
    freeAudit(config),
    gracias(config),
    notFound(config),
    ...LANES.map((item) => lane(config, item)),
    ...GUIDES.map((item) => guide(config, item)),
  ];
}
