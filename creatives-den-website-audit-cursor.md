# Creative's Den — implementation checklist

Site URL in use: `https://creativesden.vercel.app` (until Dennis picks a domain he controls).
Nothing was published, emailed, or submitted to Search Console.

## P0

- [x] P0-1 One `SITE_URL` in `config/site.config.json`. Canonicals, Open Graph, sitemap, robots, and schema read from it.
- [x] P0-2 robots allow-all, sitemap uses clean URLs and the real lastmod, `/gracias/` excluded. Every page has one title, description, canonical, and absolute OG/Twitter tags. Audit page is `lang="es"`. No hreflang.
- [x] P0-3 Clean URLs. Old `.html` and `/index.html` 301 to the clean pages. Unknown URLs return the styled 404.
- [x] P0-4 Homepage rebuilt with the Tacoma H1, proof names, both CTAs, and the Spanish audit teaser.
- [x] P0-5 Phone, email, and socials are in the header and footer as visible placeholders. Click-to-call is wired and turns on when a real number is saved. WhatsApp stays hidden.
- [x] P0-6 Contact form is name, phone or email, project type, and message. Budget is gone. Local preview saves the lead; production posts to the existing FormSubmit inbox.
- [x] P0-7 `/auditoria-ia/` is Spanish only, flyer headline, cap of 10, waitlist at 10, qualifying form, agency flag does not auto-reject.
- [x] P0-8 Portfolio has a real reel (no autoplay), category filters, descriptive alt text, and compressed images.
- [x] P0-9 Services page no longer sells generic English local SEO. AI visibility links to the audit. Private chef links to `/private-chef/`.
- [x] P0-10 Events fire to `dataLayer` (and GA4 once an ID exists). The Search Console meta tag is in the shared head. Sitemap submission is not done.

## P1

- [x] `/marketing-en-espanol/`
- [x] `/video-para-negocios/`
- [x] `/contenido-restaurantes/`
- [x] `/quinceaneras/`
- [x] `/private-chef/` (English)
- [x] No public prices, testimonials, or invented results.

## P2

- [x] `/bodas/`
- [x] Spanish guides: `/guias/como-aparecer-en-la-ia/` and `/guias/como-salir-en-google-maps/`
- [x] Image compression, font `display=swap`, form labels, focus states, alt text.
- [ ] Lead-magnet checklist. Waiting on Dennis to approve the content. The audit form is not gated.
- [ ] Review-request flow on Google Business Profile. Waiting on whether a profile exists. No ratings were published.
- [ ] WebP versions. This machine has no WebP encoder, so the new images are compressed JPEG.

## Still needs Dennis

- [ ] Custom domain, or keep `creativesden.vercel.app`
- [ ] Public phone, email, Instagram, Facebook
- [ ] WhatsApp: yes/no and the number
- [ ] Real audit delivery time
- [ ] Confirm the form inbox (`dealex91seo@gmail.com`, already on the old form)
- [ ] Google Business Profile: yes/no and the link
- [ ] Photo of Dennis
- [ ] 2–3 real quotes, or leave them out
- [ ] GA4 measurement ID
- [ ] Approve “Proyectos desde $500” before it is shown
- [ ] Approve the finished site, then verify Search Console and submit the sitemap

## Not built

English AI-audit page, generic SEO/agency pages, English chiropractor/lawyer/landscaping pages, doorway city pages, fake reviews, published hourly rate.
