/* Hero banners: 3D tilt that follows the pointer and sways gently on its own. */
(() => {
  const art = document.querySelector(".hb-art, .b3-stage, .dg-tilt");
  if (!art || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const banner = art.closest("section");
  let px = 0, py = 0, x = 0, y = 0, hover = false, seen = true, raf = 0;
  const frame = t => {
    const tx = hover ? px : Math.sin(t / 2600) * .55;
    const ty = hover ? py : Math.cos(t / 3400) * .45;
    x += (tx - x) * .05; y += (ty - y) * .05;
    art.style.setProperty("--ry", (x * 5).toFixed(2) + "deg");
    art.style.setProperty("--rx", (-y * 3.5).toFixed(2) + "deg");
    raf = seen ? requestAnimationFrame(frame) : 0;
  };
  banner.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    const r = banner.getBoundingClientRect();
    px = (e.clientX - r.left) / r.width * 2 - 1;
    py = (e.clientY - r.top) / r.height * 2 - 1;
    hover = true;
  });
  banner.addEventListener("pointerleave", () => { hover = false; });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(frame); }).observe(banner);
})();
