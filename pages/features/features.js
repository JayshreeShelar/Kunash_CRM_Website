/* Features page: deep-links (e.g. #deals) land on the right story step; hero depth on scroll. */
/* "How the modules connect": play the animation when it scrolls into view. */
(() => {
  const box = document.querySelector(".mff");
  if (!box || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  box.classList.add("mf-anim");
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("go"); io.unobserve(e.target); } }), { threshold: .35 });
  [box.querySelector(".mff-box"), ...box.querySelectorAll(".mf")].forEach(el => io.observe(el));
})();
/* CTA banner: start the entrance when it scrolls into view. */
(() => {
  const cta = document.querySelector(".nl-cta");
  if (!cta || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  cta.classList.add("nl-anim");
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { cta.classList.add("go"); io.disconnect(); } }, { threshold: .35 });
  io.observe(cta);
})();
document.addEventListener("kunash:ready", () => {
  if (location.hash) setTimeout(() => { const t = document.querySelector(location.hash); t && t.scrollIntoView({ block: "center" }); }, 700);
  const FX = window.KunashFX; if (!FX || !FX.on) return;
  gsap.to(".device-wrap .device", { rotateY: -4, y: -30, ease: "none", scrollTrigger: { trigger: ".device-wrap", start: "top 70%", end: "bottom top", scrub: 1 } });
});
