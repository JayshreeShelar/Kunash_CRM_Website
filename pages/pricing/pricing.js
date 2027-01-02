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

  const wa = U.waLink("Hello, I would like help choosing a Lead Generation CRM plan.");
  const a = document.getElementById("price-wa"); if (a && wa) { a.href = wa; a.target = "_blank"; a.rel = "noopener noreferrer"; }
});

/* Lead Generation CRM features shown in a combo, one list per tier: Starter, Professional, Enterprise. */
const CRM_COMBO_POINTS = [
  ["All Leads", "Lead Follow-ups", "Basic Sales Pipeline"],
  ["All Leads", "Lead Follow-ups", "Advanced Sales Pipeline", "Invoices", "Users & Roles"],
  ["Advanced Sales Pipeline", "Invoices", "Business-specific Configuration", "Custom Implementation", "Team Onboarding"]
];

/* Product switcher: data is in js/config.js -> projects. A product alone is shown first; "+" adds a second one. */
document.addEventListener("kunash:ready", () => {
  const list = window.KUNASH_CONFIG.projects, cards = document.getElementById("pj-cards"), out = document.getElementById("pj-prices");
  cards.innerHTML = list.map((p, i) => `<button type="button" class="pj ${p.color}" data-i="${i}" aria-pressed="false">
    <i class="fa-solid ${p.icon}"></i><span><b>${p.name}</b><small>${p.blurb}</small></span></button>`).join("");

  /* Combo price: about 16% off the two single prices, rounded to end in 99. */
  const num = price => Number(price.replace(/,/g, "")), inr = n => "\u20b9" + n.toLocaleString("en-IN");
  const comboPrice = total => Math.round(total * .84 / 100) * 100 - 1;
  let base = 0, extra = -1; /* extra = -1 shows the single product */

  /* Each product as one tier list: price is null when it is custom. Lead Generation CRM can only be added with "+". */
  const tiers = list[0].plans.map(([name]) => name);
  const items = list.map(p => ({ name: p.name, icon: p.icon, tiers: p.plans.map(([, price, n]) => ({ price: num(price), features: p.features.slice(0, n) })) }));
  const CRM = items.push({ name: "Lead Generation CRM", icon: "fa-handshake", tiers: window.KUNASH_CONFIG.plans.map((p, t) => {
    const price = num(p.price.replace("\u20b9", ""));
    return { price: Number.isFinite(price) ? price : null, features: CRM_COMBO_POINTS[t] };
  }) }) - 1;

  const show = (i, j) => {
    base = i; extra = j;
    const picked = (j < 0 ? [items[i]] : [items[i], items[j]]);
    const title = picked.map(p => p.name).join(" + ");
    cards.querySelectorAll(".pj").forEach((b, k) => b.setAttribute("aria-pressed", k === i));
    const chips = items.map((p, k) => k === i ? "" : `<button type="button" class="kc-chip" data-k="${k}" aria-pressed="${k === j}">+ ${p.name}</button>`).join("");
    out.innerHTML = `<div class="kc-mix" role="group" aria-label="Add a second product"><b>Make your combo: ${list[i].name}</b>${chips}</div>
    <div class="kc-grid">${tiers.map((name, t) => {
      const custom = picked.some(p => p.tiers[t].price === null);
      const total = custom ? 0 : picked.reduce((sum, p) => sum + p.tiers[t].price, 0);
      const price = j < 0 ? total : comboPrice(total);
      return `
      <article class="kc${t === 1 ? " best" : ""}">
        ${t === 1 ? '<span class="kc-tag"><i class="fa-solid fa-star"></i> Recommended</span>' : ""}
        <div class="kc-head"><div class="kc-icons">${picked.map(p => `<i class="fa-solid ${p.icon}"></i>`).join("<span>+</span>")}</div><b>${title}</b><small>${name} ${j < 0 ? "Plan" : "Combo"}</small></div>
        <div class="kc-body"><div class="kc-price">${custom ? "Custom" : `${inr(price)}<small>/month</small>`}</div>
        <p class="kc-save">${custom ? "Built around your business" : j < 0 ? "" : `<s>${inr(total)}</s><b>Save ${inr(total - price)}</b>`}</p>
        <div class="kc-list">${picked.map(p => `<h4><i class="fa-solid ${p.icon}"></i>${p.name}</h4>
          <ul>${p.tiers[t].features.map(f => `<li><i class="fa-solid fa-circle-check"></i><span>${f}</span></li>`).join("")}</ul>`).join("")}</div>
        <a class="kbtn" href="../../pages/contact/contact.html?plan=${encodeURIComponent(title + " " + name)}#book-demo">${custom ? "Contact Sales" : "Choose " + name}</a></div>
      </article>`;
    }).join("")}</div>`;
  };
  out.addEventListener("click", e => {
    const chip = e.target.closest(".kc-chip"); if (!chip) return;
    const k = +chip.dataset.k;
    show(base, k === extra ? -1 : k); /* pressing the chosen one again removes it */
    out.querySelector(`.kc-chip[data-k="${k}"]`).focus();
  });
  cards.addEventListener("click", e => { const btn = e.target.closest(".pj"); if (btn) { show(+btn.dataset.i, -1); } }); /* a product click shows only that product */
  show(0, -1);
});

/* Cards animate in each time their grid first appears; combo cards replay when the product changes. */
document.addEventListener("kunash:ready", () => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  let seen = false; /* combo grid is rebuilt on every click */
  const io = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    if (e.target.closest("#projects")) seen = true;
    e.target.classList.replace("cards-wait", "cards-in"); io.unobserve(e.target);
  }), { threshold: .15 });
  const watch = el => { el.classList.add("cards-wait"); io.observe(el); };
  document.querySelectorAll("#plan-cards, #suite .kh-grid").forEach(watch);
  const out = document.getElementById("pj-prices");
  const combo = () => { const g = out.querySelector(".kc-grid"); if (seen) g.classList.add("cards-in"); else watch(g); };
  combo();
  new MutationObserver(combo).observe(out, { childList: true });
});

/* Each block fades up the first time it scrolls into view. */
document.addEventListener("kunash:ready", () => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: .12 });
  document.querySelectorAll("#projects h2, #projects .ps, .cta-a, .cta-a > div, .cx, .cx-text > *").forEach((el, i) => {
    el.style.transitionDelay = (i % 3) * .12 + "s";
    el.classList.add("rv"); io.observe(el);
  });
});