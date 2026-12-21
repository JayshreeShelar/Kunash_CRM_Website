/* Features page: deep-links (e.g. #deals) land on the right story step; hero depth on scroll. */
document.addEventListener("kunash:ready", () => {
  if (location.hash) setTimeout(() => { const t = document.querySelector(location.hash); t && t.scrollIntoView({ block: "center" }); }, 700);
  const FX = window.KunashFX; if (!FX || !FX.on) return;
  gsap.to(".device-wrap .device", { rotateY: -4, y: -30, ease: "none", scrollTrigger: { trigger: ".device-wrap", start: "top 70%", end: "bottom top", scrub: 1 } });
});
