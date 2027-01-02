/* Shared site behaviour: components, config binding, navigation, animations, 3D effects. */
(function () {
  const CFG = window.KUNASH_CONFIG;
  const ROOT = document.documentElement.dataset.root || "./";
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const get = (o, p) => p.split(".").reduce((a, k) => (a ? a[k] : ""), o);

  const load = async (name) => {
    try {
      const r = await fetch(ROOT + "components/" + name + ".html");
      if (!r.ok) throw new Error(r.status);
      return (await r.text()).replaceAll("{{root}}", ROOT);
    } catch (e) {
      console.warn("Component failed:", name, "- run the site via a local server (not file://).");
      return "";
    }
  };

  function bindConfig(scope) {
    scope.querySelectorAll("[data-cfg]").forEach(el => (el.textContent = get(CFG, el.dataset.cfg)));
    const c = CFG.contact;
    scope.querySelectorAll("[data-contact-line]").forEach(el => {
      const k = el.dataset.contactLine, v = c[k];
      const icon = { email: "fa-solid fa-envelope", phone: "fa-solid fa-phone", whatsapp: "fa-brands fa-whatsapp" }[k];
      if (!v) { el.innerHTML = `<i class="${icon} mr-2 text-orange-500"></i><span class="opacity-70">${k[0].toUpperCase() + k.slice(1)}: add in js/config.js</span>`; return; }
      const href = k === "email" ? "mailto:" + v : k === "phone" ? "tel:" + v : "https://wa.me/" + v;
      el.innerHTML = `<i class="${icon} mr-2 text-orange-500"></i><a class="hover:text-orange-600" href="${href}">${v}</a>`;
    });
    scope.querySelectorAll("#yr").forEach(e => (e.textContent = new Date().getFullYear()));
  }

  /* Screenshots come from config so real images can replace placeholders in one place. */
  function shotSrc(slug) { return ROOT + (CFG.screenshots[slug] || "assets/screenshots/" + slug + ".svg"); }
  function applyShots(scope) {
    scope.querySelectorAll("img[data-shot]").forEach(img => {
      const s = shotSrc(img.dataset.shot);
      if (!img.getAttribute("src") || !img.getAttribute("src").endsWith(s.replace(ROOT, ""))) img.src = s;
      if (!img.hasAttribute("loading") && !img.closest("[data-eager]")) img.loading = "lazy";
      img.decoding = "async";
      if (!img.dataset.bound) { img.dataset.bound = 1; img.addEventListener("error", () => {
        const d = document.createElement("div"); d.className = "placeholder-shot";
        d.innerHTML = `<div><i class="fa-regular fa-image text-3xl mb-2"></i><br>${img.alt || "Screenshot"}<br><span class="font-medium opacity-70">${img.dataset.shot}</span></div>`;
        img.replaceWith(d); }); }
    });
  }

  function socialRail(el) {
    const s = CFG.social, c = CFG.contact, here = ROOT + "pages/contact/contact.html";
    const items = [
      ["WhatsApp", "fa-brands fa-whatsapp", "color:#2f5fd0", (/^https?:/.test(s.whatsapp || "") ? s.whatsapp : (c.whatsapp || s.whatsapp) ? "https://wa.me/" + String(c.whatsapp || s.whatsapp).replace(/\D/g, "") : "")],
      ["Instagram", "fa-brands fa-instagram", "background:linear-gradient(45deg,#f09433,#ea580c,#2f4ac0);-webkit-background-clip:text;background-clip:text;color:transparent", s.instagram || "https://www.google.com/search?q=Kunash%20Media+Instagram"],
      ["Facebook", "fa-brands fa-facebook-f", "color:#1877F2", s.facebook || "https://www.facebook.com/search/pages?q=Kunash%20Media"],
      ["LinkedIn", "fa-brands fa-linkedin-in", "color:#0A66C2", s.linkedin || "https://www.linkedin.com/search/results/companies/?keywords=Kunash%20Media"],
      ["Call", "fa-solid fa-phone", "color:#1e4fb8", s.phone || (c.phone ? "tel:" + c.phone : "")],
      ["Email", "fa-solid fa-envelope", "color:#ea580c", s.email || (c.email ? "mailto:" + c.email : "")]
    ];
    el.innerHTML = items.map(([n, ic, st, url], i) => {
      const ext = url && url.startsWith("http");
      return `<a class="soc" style="--i:${i}" href="${url || here + "#contact"}" ${ext ? 'target="_blank" rel="noopener noreferrer"' : ""} aria-label="${n}"><i class="${ic}" style="${st}"></i><span class="tip">${n}</span></a>`;
    }).join("") + '<button class="soc-toggle" aria-label="Show social links" aria-expanded="false"><i class="fa-solid fa-share-nodes"></i></button>';
    const t = el.querySelector(".soc-toggle");
    t.addEventListener("click", () => { const o = el.classList.toggle("open"); t.setAttribute("aria-expanded", String(o)); t.innerHTML = `<i class="fa-solid ${o ? "fa-xmark" : "fa-share-nodes"}"></i>`; });
  }

  function connectMap() {
    const el = document.getElementById("connect-map"); if (!el) return;
    const s = CFG.social, c = CFG.contact, here = ROOT + "pages/contact/contact.html#contact";
    const items = [
      ["Facebook", "fa-brands fa-facebook-f", "color:#1877F2", s.facebook || "https://www.facebook.com/search/pages?q=Kunash%20Media", 46, 8],
      ["Instagram", "fa-brands fa-instagram", "background:linear-gradient(45deg,#f09433,#ea580c,#2f4ac0);-webkit-background-clip:text;background-clip:text;color:transparent", s.instagram || "https://www.google.com/search?q=Kunash%20Media+Instagram", 20, 18],
      ["WhatsApp", "fa-brands fa-whatsapp", "color:#2f5fd0", (/^https?:/.test(s.whatsapp || "") ? s.whatsapp : (c.whatsapp || s.whatsapp) ? "https://wa.me/" + String(c.whatsapp || s.whatsapp).replace(/\D/g, "") : ""), 8, 42],
      ["LinkedIn", "fa-brands fa-linkedin-in", "color:#0A66C2", s.linkedin || "https://www.linkedin.com/search/results/companies/?keywords=Kunash%20Media", 42, 36],
      ["Call", "fa-solid fa-phone", "color:#1e4fb8", s.phone || (c.phone ? "tel:" + c.phone : ""), 20, 66],
      ["Email", "fa-solid fa-envelope", "color:#ea580c", s.email || (c.email ? "mailto:" + c.email : ""), 48, 72]
    ];
    const cx = 74, cy = 40;
    const paths = items.map(([, , , , x, y]) => `<path class="ln" d="M${x} ${y} Q${(x + cx) / 2} ${y + (cy - y) * 0.15 + (y < cy ? -8 : 8)} ${cx} ${cy}"/>`).join("");
    const nodes = items.map(([n, ic, st, url, x, y], i) => {
      const ext = url && url.startsWith("http");
      return `<a class="nd" style="left:${x}%;top:${y / 0.8}%;--i:${i}" href="${url || here}" ${ext ? 'target="_blank" rel="noopener noreferrer"' : ""} aria-label="${n}"><i class="${ic}" style="${st}"></i><span class="tip">${n}</span></a>`;
    }).join("");
    el.innerHTML = `<div class="browser" aria-hidden="true"><i style="top:12%;width:80%"></i><i style="top:24%;width:55%"></i><i style="top:36%;width:70%"></i><i style="top:48%;width:45%"></i></div><svg viewBox="0 0 100 80" preserveAspectRatio="none" aria-hidden="true">${paths}</svg>${nodes}<div class="hub"><img src="${ROOT}assets/logo/kunash-mark.png" alt="Kunash"></div>`;
    el.addEventListener("click", e => {
      const a = e.target.closest(".nd"); if (!a) return;
      a.classList.remove("bounce"); void a.offsetWidth; a.classList.add("bounce");
      a.addEventListener("animationend", () => a.classList.remove("bounce"), { once: true });
      if (!a.target) { e.preventDefault(); setTimeout(() => (location.href = a.href), 650); }
    });
    if ("IntersectionObserver" in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { el.classList.add("on"); io.disconnect(); } }), { threshold: .3 }); io.observe(el); } else el.classList.add("on");
  }

  const MENUS = {
    features: { cols: true, items: [["dashboard", "fa-table-cells-large", "Dashboard", "Quick monitoring"], ["business-summary", "fa-chart-pie", "Business Summary", "Key sales figures"], ["lead-registration", "fa-user-plus", "All Leads", "Register every lead"], ["contacted-leads", "fa-phone-volume", "Lead Follow-ups", "Follow-ups on track"], ["deals", "fa-handshake", "Sales Pipeline", "Track each opportunity"], ["closed-won", "fa-trophy", "Won Deals", "Deals you have won"], ["activities-log", "fa-clock-rotate-left", "Activity History", "Every activity recorded"], ["create-invoice", "fa-file-invoice", "Invoices", "Invoice from the CRM"], ["staff-management", "fa-users-gear", "Users & Roles", "Manage your team"], ["team-workload", "fa-people-arrows", "Team Workload", "Assign and transfer leads"], ["detailed-reports", "fa-chart-column", "Detailed Reports", "Statistics and downloads"], ["settings", "fa-gear", "Settings", "Configure the CRM"]], base: "pages/features/features.html#" },
    solutions: { cols: false, items: [["seg0", "fa-chart-line", "Sales teams", "One view of leads and deals"], ["seg1", "fa-bullhorn", "Agencies", "Organise client enquiries"], ["seg2", "fa-briefcase", "Consultancy firms", "From prospect to invoice"], ["seg3", "fa-seedling", "Growing companies", "Replace scattered lists"]], base: "pages/solutions/solutions.html#" }
  };
  function dropdowns() {
    const wrap = document.getElementById("nav-links"); if (!wrap) return;
    const sub = k => MENUS[k].items.map(([h, ic, t]) => `<a href="${ROOT}${MENUS[k].base}${h}">${t}</a>`).join("");
    document.querySelectorAll("[data-sub]").forEach(n => {
      const k = n.dataset.sub, link = n.previousElementSibling, name = k[0].toUpperCase() + k.slice(1);
      n.id = "m-sub-" + k;
      n.innerHTML = `<a class="m-all" href="${link.getAttribute("href")}">All ${name}</a>` + sub(k);
      link.setAttribute("role", "button"); link.setAttribute("aria-expanded", "false"); link.setAttribute("aria-controls", n.id);
      link.insertAdjacentHTML("beforeend", '<i class="fa-solid fa-chevron-down m-chev" aria-hidden="true"></i>');
      const toggle = e => {
        e.preventDefault();
        const open = !n.classList.contains("show");
        document.querySelectorAll("#mobile-menu .m-sub").forEach(x => { x.classList.remove("show"); x.previousElementSibling.setAttribute("aria-expanded", "false"); });
        n.classList.toggle("show", open); link.setAttribute("aria-expanded", open);
      };
      link.addEventListener("click", toggle);
      link.addEventListener("keydown", e => { if (e.key === " ") toggle(e); });
    });
    Object.entries(MENUS).forEach(([k, m]) => {
      const link = wrap.querySelector(`[data-nav="${k}"]`); if (!link) return;
      const p = document.createElement("div"); p.className = "dd" + (m.cols ? " cols" : ""); p.setAttribute("role", "menu");
      p.innerHTML = m.items.map(([h, ic, t, d]) => `<a role="menuitem" href="${ROOT}${m.base}${h}"><span class="icon-soft"><i class="fa-solid ${ic}"></i></span><span><b>${t}</b><small>${d}</small></span></a>`).join("");
      document.body.appendChild(p);
      let t;
      const show = () => { clearTimeout(t); document.querySelectorAll(".dd.open").forEach(x => x !== p && x.classList.remove("open")); const r = link.getBoundingClientRect(); p.style.top = r.bottom + 10 + "px"; const w = p.offsetWidth || 260; const vw = document.documentElement.clientWidth, x = m.cols ? (vw - w) / 2 : r.left + r.width / 2 - w / 2; p.style.left = Math.max(12, Math.min(vw - w - 12, x)) + "px"; p.classList.add("open"); link.classList.add("dd-open"); };
      const hide = () => { t = setTimeout(() => { p.classList.remove("open"); link.classList.remove("dd-open"); }, 160); };
      link.addEventListener("mouseenter", show); link.addEventListener("mouseleave", hide); link.addEventListener("focus", show);
      p.addEventListener("mouseenter", () => clearTimeout(t)); p.addEventListener("mouseleave", hide);
      p.addEventListener("focusout", e => { if (!p.contains(e.relatedTarget) && e.relatedTarget !== link) hide(); });
      addEventListener("keydown", e => { if (e.key === "Escape") { p.classList.remove("open"); link.classList.remove("dd-open"); } });
      addEventListener("scroll", () => { p.classList.remove("open"); link.classList.remove("dd-open"); }, { passive: true });
    });
  }

  function header() {
    const key = location.pathname.includes("/about") ? "about" : location.pathname.includes("/industries") ? "industries" : location.pathname.includes("/features") ? "features" : location.pathname.includes("/solutions") ? "solutions" : location.pathname.includes("/pricing") ? "pricing" : location.pathname.includes("/contact") ? "contact" : "home";
    document.querySelectorAll(`[data-nav="${key}"]`).forEach(a => a.classList.add("active"));
    const wrap = document.getElementById("nav-links"), ind = wrap && wrap.querySelector(".nav-ind");
    const place = () => {
      const a = wrap && wrap.querySelector(".nav-link.active"); if (!a || !ind || !a.offsetWidth) return;
      ind.style.width = a.offsetWidth + "px"; ind.style.transform = `translateX(${a.offsetLeft}px)`; ind.style.opacity = 1;
    };
    if (wrap) {
      place(); addEventListener("resize", place); document.fonts && document.fonts.ready.then(place);
      wrap.querySelectorAll(".nav-link").forEach(l => {
        l.addEventListener("mouseenter", () => { if (!FINE) return; wrap.classList.add("hov"); ind.style.width = l.offsetWidth + "px"; ind.style.transform = `translateX(${l.offsetLeft}px)`; });
        l.addEventListener("mouseleave", () => { wrap.classList.remove("hov"); place(); });
      });
    }
    const btn = document.getElementById("menu-btn"), m = document.getElementById("mobile-menu");
    if (m) m.addEventListener("click", e => { if (e.target.closest(".m-sub a")) { m.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); btn.innerHTML = '<i class="fa-solid fa-bars"></i>'; } });
    if (btn) btn.addEventListener("click", () => { const o = m.classList.toggle("open"); btn.setAttribute("aria-expanded", String(o)); btn.innerHTML = `<i class="fa-solid ${o ? "fa-xmark" : "fa-bars"}"></i>`; });
    const h = document.getElementById("siteHeader"), root = document.documentElement;
    let tick = false;
    const onScroll = () => {
      if (tick) return; tick = true;
      requestAnimationFrame(() => {
        const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
        h && h.classList.toggle("scrolled", y > 24);
        root.style.setProperty("--sp", max > 0 ? (y / max).toFixed(4) : 0);
        root.style.setProperty("--py", y + "px");
        document.querySelectorAll("[data-parallax]").forEach(e => (e.style.translate = `0 ${(y * +e.dataset.parallax).toFixed(1)}px`));
        tick = false;
      });
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  /* 3D tilt + spotlight following the pointer (desktop only) */
  function tilt() {
    if (!FINE || REDUCED) return;
    document.addEventListener("pointermove", e => {
      const t = e.target.closest && e.target.closest("[data-tilt],.spot"); if (!t) return;
      const r = t.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      t.style.setProperty("--mx", px * 100 + "%"); t.style.setProperty("--my", py * 100 + "%");
      if (t.hasAttribute("data-tilt")) { const k = +(t.dataset.tilt || 6); t.style.setProperty("--ry", ((px - .5) * k).toFixed(2) + "deg"); t.style.setProperty("--rx", ((.5 - py) * k).toFixed(2) + "deg"); }
    }, { passive: true });
    document.addEventListener("pointerout", e => { const t = e.target.closest && e.target.closest("[data-tilt]"); if (t && !t.contains(e.relatedTarget)) { t.style.setProperty("--rx", "0deg"); t.style.setProperty("--ry", "0deg"); } });
    // hero device follows the pointer gently
    const dev = document.querySelector("[data-device]");
    if (dev) addEventListener("pointermove", e => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; dev.style.setProperty("--dx", (x * 18).toFixed(1) + "px"); dev.style.setProperty("--dy", (y * 12).toFixed(1) + "px"); dev.style.translate = `var(--dx,0) var(--dy,0)`; }, { passive: true });
  }

  function ripples() {
    document.addEventListener("click", e => {
      const b = e.target.closest(".btn"); if (!b) return;
      const r = b.getBoundingClientRect(), s = document.createElement("span"), d = Math.max(r.width, r.height);
      s.className = "ripple"; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      b.appendChild(s); setTimeout(() => s.remove(), 600);
    });
  }

  function transitions() {
    const wipe = document.querySelector(".wipe");
    document.addEventListener("click", e => {
      const a = e.target.closest("a"); if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey || e.defaultPrevented) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || !/^https?:$/.test(u.protocol) || (u.pathname === location.pathname && u.hash)) return;
      e.preventDefault();
      try { sessionStorage.setItem("kwipe", "1"); } catch (_) {}
      if (REDUCED || !wipe) return (location.href = a.href);
      wipe.classList.add("go"); setTimeout(() => (location.href = a.href), 520);
    });
    addEventListener("pageshow", e => { if (e.persisted && wipe) wipe.classList.remove("go"); });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    applyShots(document);
    const [h, f, s, c] = await Promise.all(["header", "footer", "social-links", "chatbot"].map(load));
    const put = (id, html) => { const n = document.getElementById(id); if (n) n.innerHTML = html; };
    put("site-header", h); put("site-footer", f); put("site-social", s); put("site-chatbot", c);
    bindConfig(document); applyShots(document);
    connectMap();
    header(); dropdowns(); tilt(); ripples(); transitions();
    document.dispatchEvent(new Event("kunash:ready"));
    if (c) { const sc = document.createElement("script"); sc.src = ROOT + "assets/js/chatbot.js"; document.body.appendChild(sc); }
    if (location.hash) setTimeout(() => { const t = document.querySelector(location.hash); t && t.scrollIntoView(); }, 350);
  });

  window.KunashUtil = {
    ROOT, shotSrc, applyShots,
    plansPriceText: p => (p.price ? p.price + (p.period ? " / " + p.period : "") : CFG.priceFallbackText),
    waLink: (msg) => CFG.contact.whatsapp ? `https://wa.me/${CFG.contact.whatsapp}?text=${encodeURIComponent(msg)}` : "",
    mailLink: (subj, body) => CFG.contact.email ? `mailto:${CFG.contact.email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}` : "",
    telLink: () => CFG.contact.phone ? "tel:" + CFG.contact.phone : ""
  };
})();
