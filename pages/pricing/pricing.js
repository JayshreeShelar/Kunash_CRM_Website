/* Pricing page. Prices come from js/config.js (plans[].price); edit the lists below once plans are final. */
const PLAN_POINTS = {
  starter: ["Lead Registration", "Contacted Leads", "Basic Deal Management", "Activities Log", "Basic Dashboard"],
  professional: ["All Starter features", "Advanced Deal Tracking", "Invoice Management", "Staff Management", "Complete Activity History", "Priority Support"],
  enterprise: ["All Professional features", "Business-specific Configuration", "Custom Implementation", "Team Onboarding", "Dedicated Assistance"]
};
const Y = true, N = false;
// Comparison rows: [feature, Starter, Professional, Enterprise]
const COMPARE = [
  ["Lead Registration", Y, Y, Y], ["Contacted Leads", Y, Y, Y],
  ["Deal Management", "Basic", "Advanced", "Advanced"],
  ["Activities Log", Y, "Complete history", "Complete history"],
  ["Dashboard", "Basic", Y, Y],
  ["Invoice Management", N, Y, Y], ["Staff Management", N, Y, Y], ["Priority Support", N, Y, Y],
  ["Business-specific Configuration", N, N, Y], ["Custom Implementation", N, N, Y], ["Team Onboarding", N, N, Y], ["Dedicated Assistance", N, N, Y]
];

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
      <a class="btn ${f ? "btn-primary" : "btn-outline"}" href="${R}pages/contact/?plan=${p.id}#book-demo"><i class="fa-solid ${ent ? "fa-headset" : "fa-arrow-right"}"></i>${ent ? "Contact Sales" : "Get Started"}</a>
    </article>`;
  }).join("");

  const fi = CFG.plans.findIndex(p => p.featured);
  const th = CFG.plans.map((p, i) => `<th class="${i === fi ? "hl" : ""}">${p.name}${i === fi ? ' <span class="chip ml-1">Most Popular</span>' : ""}</th>`).join("");
  const cell = v => v === true ? '<i class="fa-solid fa-check text-orange-500"></i>' : v === false ? '<i class="fa-solid fa-minus text-gray-300"></i>' : `<span class="text-gray-500">${v}</span>`;
  document.getElementById("cmp").innerHTML = `<thead><tr><th>Module</th>${th}</tr></thead><tbody>${COMPARE.map(r => `<tr><td class="font-semibold">${r[0]}</td>${r.slice(1).map((c, i) => `<td class="${i === fi ? "hl" : ""}">${cell(c)}</td>`).join("")}</tr>`).join("")}</tbody>`;

  const wa = U.waLink("Hello, I would like help choosing a Kunash CRM plan.");
  const a = document.getElementById("price-wa"); if (a && wa) { a.href = wa; a.target = "_blank"; a.rel = "noopener noreferrer"; }

  /* Motion: plan cards rise in a fan (edges first, highlighted plan last), rows of the table sweep in. */
  const FX = window.KunashFX; if (!FX || !FX.on) return;
  gsap.from("#plan-cards .plan", { y: 190, opacity: 0, rotateX: 26, scale: .9, transformPerspective: 1100, duration: 1.3, stagger: { each: .18, from: "edges" }, ease: "power4.out", clearProps: "transform,opacity", scrollTrigger: { trigger: "#plan-cards", start: "top 88%", once: true } });
  gsap.to(".plan-badge", { y: -4, duration: 1.6, repeat: -1, yoyo: true, ease: "sine.inOut" });
  gsap.from("#cmp tbody tr", { x: -40, opacity: 0, stagger: .07, duration: .8, clearProps: "transform,opacity", scrollTrigger: { trigger: "#cmp", start: "top 85%", once: true } });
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
