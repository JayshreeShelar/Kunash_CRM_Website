/* Solutions page: tabbed business-type explorer. */
/* The common thread: draw the steps when they scroll into view. */
(() => {
  const flow = document.querySelector(".ct-flow");
  if (!flow || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  flow.classList.add("ct-anim");
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { flow.classList.add("go"); io.disconnect(); } }, { threshold: .2 });
  io.observe(flow);
})();
/* CTA banner entrance. */
(() => {
  const cta = document.querySelector(".sc-cta");
  if (!cta || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  cta.classList.add("sc-anim");
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { cta.classList.add("go"); io.disconnect(); } }, { threshold: .3 });
  io.observe(cta);
})();
document.addEventListener("kunash:ready", () => {
  const wrap = document.getElementById("seg-wrap"); if (!wrap) return;
  wrap.classList.add("js-tabs");
  const tabs = [...wrap.querySelectorAll(".seg-tab")], arts = [...wrap.querySelectorAll(".seg-art")];
  const show = i => {
    tabs.forEach((t, k) => { t.classList.toggle("on", k === i); t.setAttribute("aria-selected", String(k === i)); });
    arts.forEach((a, k) => a.classList.toggle("on", k === i));
    if (window.gsap && !document.documentElement.classList.contains("no-motion")) {
      gsap.fromTo(arts[i].children, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .1, ease: "power3.out", clearProps: "transform,opacity" });
    }
  };
  tabs.forEach((t, i) => t.addEventListener("click", () => show(i)));
  if (window.KunashFX && KunashFX.refresh) { KunashFX.refresh(); setTimeout(KunashFX.refresh, 400); }
  addEventListener("hashchange", () => { const m = location.hash.match(/^#seg(\d)$/); if (m && arts[+m[1]]) { show(+m[1]); document.getElementById("segments").scrollIntoView({ behavior: "smooth", block: "start" }); } });
  const h = location.hash.match(/^#seg(\d)$/); if (h && arts[+h[1]]) show(+h[1]);
});
