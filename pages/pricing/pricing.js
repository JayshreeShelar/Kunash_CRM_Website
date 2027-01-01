/* Pricing page. Prices come from js/config.js (plans[].price); edit the lists below once plans are final. */
const PLAN_POINTS = {
  starter: ["All Leads", "Lead Follow-ups", "Basic Sales Pipeline", "Activity History", "Basic Dashboard"],
  professional: ["All Starter features", "Advanced Sales Pipeline", "Invoices", "Users & Roles", "Complete Activity History", "Priority Support"],
  enterprise: ["All Professional features", "Business-specific Configuration", "Custom Implementation", "Team Onboarding", "Dedicated Assistance"]
};
document.addEventListener("kunash:ready", () => {
  const CFG = window.KUNASH_CONFIG, U = window.KunashUtil, R = "../../";
  document.getElementById("plan-cards").innerHTML = CFG.plans.map(p => {
    const f = !!p.featured, ent = p.id === "enterprise";
    const price = p.price ? `<span class="display font-semibold text-4xl h-grad">${p.price}</span>` : `<span class="display font-semibold text-2xl h-grad">${CFG.priceFallbackText}</span>`;
    const per = p.price && !/\d/.test(p.price) ? "quote tailored to your business" : p.price ? (p.period ? "per " + p.period.replace(/^per\s+|^\/\s*/i, "") : "billing period on request") : "price and billing period shared on request";
    return `<article class="plan ${f ? "plan-featured md:-translate-y-3" : "glass-strong card spot"}">
      ${f ? '<span class="plan-badge"><i class="fa-solid fa-star mr-1"></i>Most Popular</span>' : ""}
      <div class="flex items-center gap-3"><span class="icon-grad !w-11 !h-11"><i class="fa-solid ${p.id === "starter" ? "fa-seedling" : p.id === "professional" ? "fa-rocket" : "fa-building"}"></i></span><h3 class="display font-semibold text-2xl">${p.name}</h3></div>
      <p class="text-sm mt-3 text-gray-600">${p.blurb}</p>
      <div class="mt-4 pb-4 border-b border-orange-200/60"><div>${price}</div><p class="text-xs text-gray-500 mt-1">${per}</p></div>
      <ul class="text-sm space-y-2.5 mt-4 mb-6 flex-1 text-gray-700">${(PLAN_POINTS[p.id] || []).map((x, i) => `<li class="flex gap-2.5"><i class="fa-solid fa-circle-check text-orange-500 mt-0.5"></i><span class="${i === 0 && p.id !== "starter" ? "font-semibold" : ""}">${x}</span></li>`).join("")}</ul>
      <a class="btn ${f ? "btn-primary" : "btn-outline"}" href="${R}pages/contact/contact.html?plan=${p.id}#book-demo"><i class="fa-solid ${ent ? "fa-headset" : "fa-arrow-right"}"></i>${ent ? "Contact Sales" : "Get Started"}</a>
    </article>`;
  }).join("");

  const wa = U.waLink("Hello, I would like help choosing a Kunash CRM plan.");
  const a = document.getElementById("price-wa"); if (a && wa) { a.href = wa; a.target = "_blank"; a.rel = "noopener noreferrer"; }

  /* Motion: plan cards rise in a fan (edges first, highlighted plan last), rows of the table sweep in. */
  const FX = window.KunashFX; if (!FX || !FX.on) return;
  gsap.from("#plan-cards .plan", { y: 190, opacity: 0, rotateX: 26, scale: .9, transformPerspective: 1100, duration: 1.3, stagger: { each: .18, from: "edges" }, ease: "power4.out", clearProps: "transform,opacity", scrollTrigger: { trigger: "#plan-cards", start: "top 88%", once: true } });
  gsap.to(".plan-badge", { y: -4, duration: 1.6, repeat: -1, yoyo: true, ease: "sine.inOut" });
  ScrollTrigger.refresh();
});

/* Pricing FAQ: chat-style Q&A */
document.addEventListener("kunash:ready", () => {
  const box = document.getElementById("fchat"); if (!box) return;
  const qs = [...box.querySelectorAll(".fc-q")], me = document.getElementById("fc-me"), bub = document.getElementById("fc-bub");
  let t;
  const ask = i => {
    qs.forEach((q, k) => q.classList.toggle("on", k === i));
    me.textContent = qs[i].innerText.trim();
    const html = box.querySelector(`#fc-data .fc-ans[data-i="${i}"]`).innerHTML;
    clearTimeout(t); bub.classList.remove("pop");
    bub.innerHTML = '<span class="typing"><span></span><span></span><span></span></span>';
    t = setTimeout(() => { bub.innerHTML = html; void bub.offsetWidth; bub.classList.add("pop"); }, 650);
  };
  qs.forEach((q, i) => q.addEventListener("click", () => ask(i)));
  ask(0);
});

/* Product switcher: data is in js/config.js -> projects */
document.addEventListener("kunash:ready", () => {
  const list = window.KUNASH_CONFIG.projects, cards = document.getElementById("pj-cards"), out = document.getElementById("pj-prices");
  cards.innerHTML = list.map((p, i) => `<button type="button" class="pj ${p.color}" data-i="${i}" aria-pressed="false">
    <i class="fa-solid ${p.icon}"></i><span><b>${p.name}</b><small>${p.blurb}</small></span></button>`).join("");

  const show = i => {
    const p = list[i];
    cards.querySelectorAll(".pj").forEach((b, k) => b.setAttribute("aria-pressed", k === i));
    out.innerHTML = `<div class="ps-panel ${p.color}"><div class="ps-head"><h3 class="display">${p.name} Pricing</h3><p>${p.blurb}</p></div>
    <div class="pc-grid">${p.plans.map(([name, price, count], i) => `
      <article class="pc ${p.color}${i === 1 ? " pc-best" : ""}" style="--i:${i}">
        <div class="pc-top"><span class="pc-name">${name}</span>${i === 1 ? '<span class="pc-tag">Recommended</span>' : ""}<div class="pc-price">₹${price}<small> /month</small></div></div>
        <ul>${p.features.map((f, k) => `<li class="${k < count ? "" : "no"}"><i class="fa-solid ${k < count ? "fa-check" : "fa-xmark"}"></i><span>${f}</span>${k < count ? "" : '<span class="sr-only"> (not included)</span>'}</li>`).join("")}</ul>
        <a class="pc-btn" href="../../pages/contact/contact.html?plan=${encodeURIComponent(p.name + " " + name)}#book-demo">Select</a>
      </article>`).join("")}</div></div>`;
  };
  cards.addEventListener("click", e => { const btn = e.target.closest(".pj"); if (btn) show(+btn.dataset.i); });
  show(0);
});

/* Each block fades up the first time it scrolls into view. */
document.addEventListener("kunash:ready", () => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: .12 });
  document.querySelectorAll("#projects h2, #projects .ps, .cta-a, .cta-a > div, #pfaq > div, .cx, .cx-text > *").forEach((el, i) => {
    el.style.transitionDelay = (i % 3) * .12 + "s";
    el.classList.add("rv"); io.observe(el);
  });
});
