/* Overlays: demo video player + Sign in / Sign up. Vanilla JS, no backend. */
(function () {
  "use strict";
  const CFG = window.KUNASH_CONFIG, U = () => window.KunashUtil, ROOT = () => U().ROOT;
  let lastFocus = null, openEl = null;

  const el = (html) => { const d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; };
  const close = () => {
    if (!openEl) return;
    const v = openEl.querySelector("video"); if (v) { v.pause(); }
    const f = openEl.querySelector("iframe"); if (f) f.src = "about:blank";
    openEl.classList.remove("open"); document.documentElement.classList.remove("modal-open");
    const m = openEl; openEl = null; setTimeout(() => { if (!m.classList.contains("open")) m.hidden = true; }, 250);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };
  const open = (m) => {
    lastFocus = document.activeElement; m.hidden = false; openEl = m;
    requestAnimationFrame(() => m.classList.add("open")); document.documentElement.classList.add("modal-open");
    const first = m.querySelector("input"); setTimeout(() => first && first.focus({ preventScroll: true }), 120);
  };
  const wire = (m) => {
    m.addEventListener("click", e => { if (e.target === m || e.target.closest(".k-close")) close(); });
    m.addEventListener("keydown", e => {
      if (e.key !== "Tab") return;
      const f = [...m.querySelectorAll("a[href],button:not([disabled]),input,select,textarea,video")].filter(x => x.offsetParent !== null);
      if (!f.length) return; const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
  };
  addEventListener("keydown", e => { if (e.key === "Escape") close(); });

  /* ---------- demo video ---------- */
  let demo;
  function buildDemo() {
    const d = CFG.demo || {}, R = ROOT();
    const media = d.embedUrl
      ? `<iframe title="Lead Generation CRM demo video" src="about:blank" data-src="${d.embedUrl}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`
      : `<video controls playsinline preload="metadata" poster="${R}${d.poster || ""}"><source src="${R}${d.video || ""}" type="video/mp4">Your browser cannot play this video.</video>`;
    demo = el(`<div class="kmodal" id="demo-modal" role="dialog" aria-modal="true" aria-labelledby="demo-title" hidden>
      <div class="k-panel k-video"><button class="k-close" aria-label="Close video"><i class="fa-solid fa-xmark"></i></button>
      <div class="flex items-center gap-2.5 mb-3"><span class="icon-grad !w-9 !h-9"><i class="fa-solid fa-play"></i></span><div><h2 id="demo-title" class="display font-semibold text-lg leading-tight">Lead Generation CRM walkthrough</h2><p class="text-xs text-gray-500">From the first lead to the closed deal</p></div></div>
      <div class="k-media">${media}</div>
      <div class="flex flex-wrap items-center justify-between gap-3 mt-3"><span></span>
      <a class="btn btn-primary btn-sm" href="${R}pages/contact/contact.html#book-demo"><i class="fa-solid fa-calendar-check"></i>Book a live demo</a></div></div></div>`);
    document.body.appendChild(demo); wire(demo);
  }
  function openDemo() {
    if (!demo) buildDemo();
    const f = demo.querySelector("iframe"); if (f) f.src = f.dataset.src;
    open(demo);
    const v = demo.querySelector("video"); if (v) { v.currentTime = 0; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
  }

  /* ---------- auth ---------- */
  let auth;
  const fld = (id, label, type, ph, ac, req = true) => `<div><label class="lbl" for="${id}">${label}</label><input class="field" id="${id}" name="${id}" type="${type}" placeholder="${ph}" autocomplete="${ac}" ${req ? "required" : ""}><p class="err" data-for="${id}"></p></div>`;
  function buildAuth() {
    const R = ROOT();
    auth = el(`<div class="kmodal" id="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title" hidden>
      <div class="k-panel k-auth"><button class="k-close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
      <img src="${R}assets/logo/kunash-media-logo-256.png" alt="Kunash Media" class="h-8 w-auto mb-3" width="90" height="32">
      <h2 id="auth-title" class="display font-semibold text-2xl">Welcome to Lead Generation CRM</h2>
      <div class="k-tabs mt-4" role="tablist"><button type="button" role="tab" class="on" data-t="in">Sign in</button><button type="button" role="tab" data-t="up">Sign up</button></div>
      <form id="form-in" class="k-form" novalidate>${fld("in-email", "Email", "email", "you@company.com", "email")}${fld("in-pass", "Password", "password", "Your password", "current-password")}
        <button class="btn btn-primary w-full" type="submit"><i class="fa-solid fa-right-to-bracket"></i>Sign in</button><p class="k-note" id="in-note" role="status"></p></form>
      <form id="form-up" class="k-form" hidden novalidate>${fld("up-name", "Full name", "text", "Your name", "name")}${fld("up-email", "Work email", "email", "you@company.com", "email")}${fld("up-phone", "Phone", "tel", "Mobile number", "tel")}${fld("up-company", "Company", "text", "Company name", "organization", false)}
        <button class="btn btn-primary w-full" type="submit"><i class="fa-solid fa-user-plus"></i>Request my account</button><p class="k-note" id="up-note" role="status"></p></form></div></div>`);
    document.body.appendChild(auth); wire(auth);
    const tabs = auth.querySelectorAll(".k-tabs button"), fin = auth.querySelector("#form-in"), fup = auth.querySelector("#form-up");
    const show = t => { tabs.forEach(b => b.classList.toggle("on", b.dataset.t === t)); fin.hidden = t !== "in"; fup.hidden = t !== "up"; auth.querySelector("#auth-title").textContent = t === "in" ? "Welcome back" : "Create your account"; };
    tabs.forEach(b => b.addEventListener("click", () => show(b.dataset.t)));
    auth._show = show;
    const check = form => {
      let ok = true;
      form.querySelectorAll("input").forEach(i => {
        const e = form.querySelector(`[data-for="${i.id}"]`); let m = "";
        const v = i.value.trim();
        if (i.required && !v) m = "Required"; else if (i.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) m = "Enter a valid email"; else if (i.type === "tel" && v && !/^[+\d][\d\s-]{6,}$/.test(v)) m = "Enter a valid phone number";
        i.classList.toggle("invalid", !!m); e.textContent = m; if (m) ok = false;
      });
      return ok;
    };
    fin.addEventListener("submit", e => {
      e.preventDefault(); if (!check(fin)) return;
      const note = auth.querySelector("#in-note"), url = CFG.app && CFG.app.loginUrl;
      if (url) { note.textContent = "Taking you to the CRM…"; location.href = url; }
      else note.innerHTML = `Online sign-in is not connected to this website yet. <a class="underline text-orange-600 font-semibold" href="${R}pages/contact/contact.html#book-demo">Contact us</a> for your CRM access.`;
    });
    fup.addEventListener("submit", e => {
      e.preventDefault(); if (!check(fup)) return;
      const g = id => fup.querySelector("#" + id).value.trim();
      const body = `Hello, I would like to create a Lead Generation CRM account.\nName: ${g("up-name")}\nEmail: ${g("up-email")}\nPhone: ${g("up-phone")}\nCompany: ${g("up-company") || "-"}`;
      const note = auth.querySelector("#up-note"), url = CFG.app && CFG.app.signupUrl;
      if (url) { location.href = url; return; }
      const mail = U().mailLink("Lead Generation CRM sign-up request", body), wa = U().waLink(body);
      if (mail || wa) { note.innerHTML = `Almost done — send your request: ${mail ? `<a class="underline text-orange-600 font-semibold" href="${mail}">by email</a>` : ""}${mail && wa ? " or " : ""}${wa ? `<a class="underline text-orange-600 font-semibold" target="_blank" rel="noopener" href="${wa}">on WhatsApp</a>` : ""}.`; }
      else note.innerHTML = `Online sign-up is not connected yet. Please <a class="underline text-orange-600 font-semibold" href="${R}pages/contact/contact.html#book-demo">send us an enquiry</a> and we will set you up.`;
    });
  }
  function openAuth(t) { if (!auth) buildAuth(); auth._show(t || "in"); open(auth); }

  document.addEventListener("click", e => {
    const d = e.target.closest("[data-open-demo]"); if (d) { e.preventDefault(); openDemo(); return; }
    const a = e.target.closest("[data-open-auth]"); if (a) { e.preventDefault(); document.getElementById("mobile-menu")?.classList.remove("open"); openAuth(a.dataset.openAuth); }
  });
  window.KunashModals = { openDemo, openAuth, close };
})();
