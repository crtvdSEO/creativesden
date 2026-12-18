import { auditMode } from "/src/audit-state.mjs";
import { flagAgencia, leadSubject } from "/src/leads.mjs";

const CONVERSIONS = new Set(["audit_form_submit", "contact_form_submit", "call_click"]);

function track(name, params = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: name, ...params });
  if (CONVERSIONS.has(name)) {
    window.dataLayer.push({ event: "conversion", conversion_name: name, ...params });
  }
  if (typeof window.gtag === "function") window.gtag("event", name, params);
}

function isLocal() {
  return location.hostname === "localhost" || location.hostname === "127.0.0.1";
}

function sameHostPath(value) {
  const url = new URL(value, location.origin);
  return `${url.pathname}${url.search}`;
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function validPhone(value) {
  return (value.trim().match(/\d/g) || []).length >= 7;
}

function showFormError(el, text) {
  if (!el) return;
  el.textContent = text;
  el.classList.add("error");
}

function formPayload(form) {
  const data = {};
  for (const [key, value] of new FormData(form).entries()) {
    if (typeof value !== "string" || key === "cd_hp" || key === "company_website") continue;
    data[key] = value;
  }
  if (data.email) data._replyto = data.email;
  return data;
}

function rejectIfSpam(form) {
  const trap = form.querySelector("[name=cd_hp], [name=company_website]");
  const opened = Number(form.querySelector("[name=cd_opened]")?.value || 0);
  const tooFast = opened > 0 && Date.now() - opened < 1200;
  if (tooFast || (trap && trap.value.trim())) throw new Error("blocked");
}

function deliverForm(form) {
  rejectIfSpam(form);
  const email = form.querySelector("[name=email]");
  let reply = form.querySelector("[name=_replyto]");
  if (!reply) {
    reply = document.createElement("input");
    reply.type = "hidden";
    reply.name = "_replyto";
    form.appendChild(reply);
  }
  if (email) reply.value = email.value.trim();
  if (isLocal()) return sendForm(form);
  form.querySelectorAll("[name=cd_opened], [name=cd_hp], [name=company_website]").forEach((field) => {
    field.disabled = true;
  });
  form.submit();
  return new Promise(() => {});
}

async function sendForm(form) {
  rejectIfSpam(form);
  const endpoint = "/api/lead-preview";
  const button = form.querySelector("button[type=submit]");
  if (button) button.disabled = true;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(formPayload(form)),
  });
  const data = await response.json().catch(() => ({}));
  const accepted = response.ok && data.success !== "false" && data.success !== false && data.ok !== false;
  if (!accepted) throw new Error(data.message || "send failed");
  return data;
}

function paintAudit(taken, cap) {
  const root = document.querySelector("[data-audit-root]");
  if (!root) return;
  const mode = auditMode(taken, cap);
  const wait = mode === "waitlist";
  root.dataset.taken = String(taken);
  root.dataset.cap = String(cap);
  const capOpen = root.querySelector("[data-cap-open]");
  const capFull = root.querySelector("[data-cap-full]");
  const takenLabel = root.querySelector("[data-taken-label]");
  const capLabel = root.querySelector("[data-cap-label]");
  if (capOpen) capOpen.hidden = wait;
  if (capFull) capFull.hidden = !wait;
  if (takenLabel) takenLabel.textContent = String(taken);
  if (capLabel) capLabel.textContent = String(cap);
  root.querySelector("[data-form-heading]").textContent = wait
    ? (root.dataset.headingWait || "Lista de espera")
    : (root.dataset.headingOpen || "Reserva tu lugar");
  root.querySelector("[data-submit-label]").textContent = wait
    ? (root.dataset.submitWait || "Unirme a la lista de espera")
    : (root.dataset.submitOpen || "Reservar mi auditoría gratis");
  const form = document.getElementById("auditForm");
  form.dataset.mode = mode;
  document.getElementById("auditModo").value = wait
    ? (root.dataset.modeWait || "lista-de-espera")
    : (root.dataset.modeOpen || "auditoria");
  const agencia = document.getElementById("agencia").value;
  document.getElementById("agenciaFlag").value = flagAgencia(agencia) ? "si" : "no";
  document.getElementById("auditSubject").value = leadSubject(wait ? "waitlist" : "auditoria", agencia || "No");
  const next = new URL(document.getElementById("auditNext").value, location.origin);
  next.searchParams.set("origen", wait
    ? (root.dataset.origenWait || "waitlist")
    : (root.dataset.origenOpen || "auditoria"));
  document.getElementById("auditNext").value = next.toString();
}

async function loadAuditStatus() {
  const root = document.querySelector("[data-audit-root]");
  if (!root) return;
  let taken = Number(root.dataset.taken);
  let cap = Number(root.dataset.cap);
  try {
    const response = await fetch("/audit-status.json", { cache: "no-store" });
    if (response.ok) {
      const data = await response.json();
      taken = Number(data.taken);
      cap = Number(data.cap);
    }
  } catch {
    /* keep the count baked into the page */
  }
  paintAudit(taken, cap);
}

function setupNav() {
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("navMenu");
  const navbar = document.getElementById("navbar");
  const hoverQuery = window.matchMedia("(min-width: 769px) and (hover: hover) and (pointer: fine)");
  toggle?.addEventListener("click", () => {
    const open = menu.classList.toggle("active");
    toggle.classList.toggle("active", open);
    toggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
  });
  function setSub(item, open, pinned) {
    item.classList.toggle("is-open", open);
    if (open && pinned) item.dataset.pinned = "true";
    else delete item.dataset.pinned;
    const control = item.querySelector(".sub-toggle");
    if (!control) return;
    control.setAttribute("aria-expanded", String(open));
    control.textContent = open ? "–" : "+";
    if (!open || !item.closest(".nav-menu")) return;
    const panel = item.querySelector(".sub-menu");
    const width = panel?.getBoundingClientRect().width || 0;
    if (width) item.style.setProperty("--sub-bridge", `${Math.ceil(width)}px`);
  }
  function closeSubs(except) {
    document.querySelectorAll(".has-sub.is-open").forEach((item) => {
      if (item === except) return;
      setSub(item, false, false);
    });
  }
  function hoverOpen(event) {
    return hoverQuery.matches && event.pointerType !== "touch";
  }
  function toggleSub(item) {
    const open = !(item.classList.contains("is-open") && item.dataset.pinned === "true");
    if (open) closeSubs(item);
    setSub(item, open, open);
  }
  document.querySelectorAll(".sub-toggle").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggleSub(button.closest(".has-sub"));
    });
  });
  document.querySelectorAll(".nav-menu > .has-sub, .footer-menu > .has-sub").forEach((item) => {
    const label = item.querySelector(":scope > a, :scope > .more-label");
    label?.addEventListener("click", (event) => {
      if (hoverQuery.matches) return;
      if (label.tagName === "A" && item.classList.contains("is-open")) return;
      event.preventDefault();
      event.stopPropagation();
      toggleSub(item);
    }, true);
  });
  menu?.querySelectorAll(":scope > .has-sub").forEach((item) => {
    item.addEventListener("pointerenter", (event) => {
      if (!hoverOpen(event)) return;
      closeSubs(item);
      if (!item.classList.contains("is-open")) setSub(item, true, false);
    });
    item.addEventListener("pointerleave", (event) => {
      if (!hoverOpen(event)) return;
      if (item.dataset.pinned === "true") return;
      setSub(item, false, false);
    });
  });
  hoverQuery.addEventListener("change", () => {
    if (hoverQuery.matches) return;
    menu?.querySelectorAll(":scope > .has-sub").forEach((item) => {
      if (item.dataset.pinned === "true") return;
      setSub(item, false, false);
    });
  });
  document.addEventListener("click", (event) => {
    if (event.target.closest(".has-sub")) return;
    closeSubs();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeSubs();
  });
  menu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menu.classList.remove("active");
      toggle?.classList.remove("active");
      toggle?.setAttribute("aria-expanded", "false");
      document.body.classList.remove("menu-open");
      closeSubs();
    });
  });
  window.addEventListener("scroll", () => {
    navbar?.classList.toggle("scrolled", window.scrollY > 40);
  }, { passive: true });
}

function setupTracking() {
  document.addEventListener("click", (event) => {
    const cta = event.target.closest("[data-audit-cta]");
    if (cta) {
      track("audit_cta_click", {
        page: location.pathname,
        placement: cta.dataset.placement || "link",
      });
    }
    const call = event.target.closest(".js-call");
    if (call) track("call_click", { page: location.pathname, ready: call.dataset.call || "pending" });
    const wa = event.target.closest(".js-whatsapp");
    if (wa) track("whatsapp_click", { page: location.pathname });
  });
}

function setupPortfolio() {
  const buttons = document.querySelectorAll(".filter-btn");
  const items = [...document.querySelectorAll(".portfolio-item")];
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      buttons.forEach((item) => item.classList.toggle("active", item === button));
      items.forEach((item) => {
        const categories = (item.dataset.category || "").split(/\s+/);
        const show = filter === "all" || categories.includes(filter);
        item.classList.toggle("is-hidden", !show);
      });
      track("portfolio_filter", { category: filter });
    });
  });
  if (!items.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const speeds = [0.06, 0.12, 0.04, 0.08];
  let frame = 0;
  const update = () => {
    frame = 0;
    const visible = items.filter((item) => !item.classList.contains("is-hidden"));
    const cols = [...new Set(visible.map((item) => Math.round(item.getBoundingClientRect().left / 8) * 8))].sort((a, b) => a - b);
    const mid = window.innerHeight / 2;
    visible.forEach((item) => {
      const rect = item.getBoundingClientRect();
      const col = cols.indexOf(Math.round(rect.left / 8) * 8);
      const speed = speeds[(col < 0 ? 0 : col) % speeds.length];
      const progress = (mid - (rect.top + rect.height / 2)) / window.innerHeight;
      const amount = Math.max(-1, Math.min(1, progress)) * speed;
      const img = item.querySelector("img");
      if (img) img.style.transform = `translate3d(0, ${(amount * rect.height).toFixed(1)}px, 0) scale(1.36)`;
    });
  };
  const request = () => {
    if (frame) return;
    frame = requestAnimationFrame(update);
  };
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  update();
}

function setupVideo() {
  const videos = document.querySelectorAll("video.reel");
  const load = (video) => {
    const source = video.querySelector("source[data-src]");
    if (source && !source.getAttribute("src")) {
      source.src = source.dataset.src;
      video.load();
    }
  };
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        load(entry.target);
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "240px" });
    videos.forEach((video) => observer.observe(video));
  } else {
    videos.forEach(load);
  }
  videos.forEach((video) => {
    video.addEventListener("play", () => {
      track("video_play", { title: video.dataset.title || "reel" });
    });
  });
}

function setupForms() {
  document.querySelectorAll("[name=cd_opened]").forEach((field) => {
    field.value = String(Date.now());
  });
  const tipo = new URLSearchParams(location.search).get("tipo");
  const contact = document.getElementById("contactForm");
  if (contact && tipo) {
    const select = contact.querySelector("select[name=service]");
    if (select && [...select.options].some((option) => option.value === tipo)) select.value = tipo;
  }
  contact?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = document.getElementById("formMessage");
    if (message) message.classList.remove("error");
    if (!validEmail(contact.email.value) || !validPhone(contact.phone.value)) {
      showFormError(message, "Enter a valid email and phone number.");
      return;
    }
    try {
      const sent = deliverForm(contact);
      track("contact_form_submit", { project_type: contact.service.value });
      if (isLocal()) {
        await sent;
        location.assign(sameHostPath(contact.querySelector("[name=_next]").value));
      }
    } catch {
      showFormError(message, "I couldn't send the message. Try again.");
      contact.querySelector("button[type=submit]").disabled = false;
    }
  });

  const callback = document.getElementById("callbackForm");
  const callbackButton = callback?.querySelector("button[type=submit]");
  const callbackDigits = () => (callback?.phone.value.match(/\d/g) || []).length;
  const syncCallbackButton = () => {
    if (!callbackButton) return;
    callbackButton.classList.toggle("is-ready", callbackDigits() >= 10);
  };
  callback?.phone.addEventListener("input", syncCallbackButton);
  syncCallbackButton();
  callback?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = document.getElementById("callbackMessage");
    if (message) message.classList.remove("error");
    if (callbackDigits() < 10) {
      showFormError(message, "Enter a 10-digit phone number.");
      return;
    }
    try {
      const sent = deliverForm(callback);
      track("callback_request", { page: location.pathname });
      if (isLocal()) {
        await sent;
        location.assign(sameHostPath(callback.querySelector("[name=_next]").value));
      }
    } catch {
      showFormError(message, "I couldn't send the number. Try again.");
      const button = callback.querySelector("button[type=submit]");
      if (button) button.disabled = false;
    }
  });

  const audit = document.getElementById("auditForm");
  audit?.addEventListener("focusin", () => {
    track("audit_form_start", { page: location.pathname });
  }, { once: true });
  document.getElementById("agencia")?.addEventListener("change", () => {
    const root = document.querySelector("[data-audit-root]");
    paintAudit(Number(root.dataset.taken), Number(root.dataset.cap));
  });
  audit?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = document.getElementById("auditMessage");
    const fields = paintAudit(
      Number(document.querySelector("[data-audit-root]").dataset.taken),
      Number(document.querySelector("[data-audit-root]").dataset.cap)
    );
    const agenciaFlag = document.getElementById("agenciaFlag").value;
    try {
      const sent = deliverForm(audit);
      const eventName = audit.dataset.mode === "waitlist" ? "waitlist_submit" : "audit_form_submit";
      track(eventName, {
        tipo: document.getElementById("tipo").value,
        ciudad: document.getElementById("ciudad").value,
        agencia_flag: agenciaFlag,
      });
      if (isLocal()) {
        await sent;
        location.assign(sameHostPath(document.getElementById("auditNext").value));
      }
    } catch {
      const auditLang = document.querySelector("[data-audit-root]")?.dataset.lang;
      showFormError(message, auditLang === "en"
        ? "I couldn't send the request. Try again."
        : "No pude enviar la solicitud. Intenta otra vez.");
      audit.querySelector("button[type=submit]").disabled = false;
    }
  });
}

function setupThanks() {
  const copy = document.getElementById("thanks-copy");
  if (!copy) return;
  const origen = new URLSearchParams(location.search).get("origen");
  document.documentElement.lang = "en";
  if (origen === "audit" || origen === "auditoria") {
    copy.textContent = "I got your request. I'll be in touch soon to confirm your spot.";
  } else if (origen === "audit-waitlist" || origen === "waitlist") {
    copy.textContent = "I got your request for the waitlist. I'll let you know when the next group opens.";
  } else if (origen === "callback") {
    copy.textContent = "I got your number. I'll call you within the hour if I can.";
  } else {
    copy.textContent = "I got your message. I'll read it and be in touch soon.";
  }
}

function setupHeroRotate() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduce.matches) return;
  const timers = [];
  document.querySelectorAll("[data-hero-rotate]").forEach((slot) => {
    const words = slot.dataset.heroWords
      ? slot.dataset.heroWords.split("|").filter(Boolean)
      : ["Video", "Photo", "Web", "Content"];
    const step = slot.parentElement?.querySelector("[data-hero-step]");
    const buildPhrase = (word) => {
      const phrase = document.createElement("span");
      phrase.className = "hero-phrase hero-word-motion";
      const chars = [...word];
      const mid = (chars.length - 1) / 2;
      let index = 0;
      word.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          phrase.appendChild(document.createTextNode(" "));
          index += [...part].length;
          return;
        }
        const token = document.createElement("span");
        token.className = "hero-token";
        [...part].forEach((ch) => {
          const letter = document.createElement("span");
          letter.className = "hero-letter";
          letter.textContent = ch;
          const peak = mid ? (1 - Math.abs(index - mid) / mid) * 18 : 0;
          letter.style.setProperty("--from-x", `${index % 2 === 0 ? -42 : 42}px`);
          letter.style.setProperty("--from-y", `${-peak}px`);
          letter.style.animationDelay = `${index * 35}ms`;
          token.appendChild(letter);
          index += 1;
        });
        phrase.appendChild(token);
      });
      return phrase;
    };
    const show = (word, index) => {
      const phrase = buildPhrase(word);
      const current = slot.querySelector(".hero-word-motion");
      if (current) current.replaceWith(phrase);
      else slot.appendChild(phrase);
      if (step) step.textContent = String(index + 1);
    };
    show(words[0], 0);
    let index = 0;
    timers.push(window.setInterval(() => {
      index = (index + 1) % words.length;
      show(words[index], index);
    }, 2600));
  });
  reduce.addEventListener("change", () => {
    if (reduce.matches) timers.forEach((timer) => window.clearInterval(timer));
  });
}

function setupOfferParallax() {
  const panel = document.querySelector("#offer-title")?.closest(".offer-panel");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = window.matchMedia("(max-width: 800px)");
  if (!panel || reduce.matches || narrow.matches) return;
  panel.style.willChange = "transform";
  let frame = 0;
  const update = () => {
    frame = 0;
    const rect = panel.getBoundingClientRect();
    const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
    const clamped = Math.max(0, Math.min(1, progress));
    const shift = (0.5 - clamped) * 160;
    panel.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
  };
  const request = () => {
    if (frame) return;
    frame = requestAnimationFrame(update);
  };
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  update();
}

setupNav();
setupHeroRotate();
setupTracking();
setupPortfolio();
setupOfferParallax();
setupVideo();
setupForms();
setupThanks();
loadAuditStatus();
