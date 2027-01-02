/* Industries: orbit sync, card entrance, call-to-action reveal. */
(function () {
  const nodes = [...document.querySelectorAll(".hx-node")];
  const lines = [...document.querySelectorAll(".hx-line")];
  const cards = [...document.querySelectorAll(".ic")];
  const grid = document.querySelector(".ic-grid");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // choosing an industry in the orbit highlights its card
  const pick = i => {
    cards.forEach((c, k) => c.classList.toggle("on", k === i));
    nodes.forEach((n, k) => n.classList.toggle("active", k === i));
    lines.forEach((l, k) => l.classList.toggle("active", k === i));
  };
  nodes.forEach((a, i) => a.addEventListener("click", () => pick(i)));
  grid.addEventListener("pointerover", () => pick(-1));
  // "More industries" shows or hides the second set of cards
  const more = document.getElementById("ic-more"), btn = document.getElementById("ic-toggle");
  btn.addEventListener("click", () => {
    const open = more.hidden;
    more.hidden = !open;
    more.classList.toggle("ic-in", open);
    btn.setAttribute("aria-expanded", open);
    btn.querySelector("i").className = "fa-solid " + (open ? "fa-minus" : "fa-plus");
    btn.querySelector("span").textContent = open ? "Show fewer" : "More industries";
    if (open) more.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "nearest" });
  });
  if (calm) return;

  // gentle 3D tilt that follows the mouse
  const hx = document.querySelector(".hx");
  hx.addEventListener("mousemove", e => {
    const r = hx.getBoundingClientRect();
    hx.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 10 + "deg");
    hx.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * 10 + "deg");
  });
  hx.addEventListener("mouseleave", () => { hx.style.removeProperty("--rx"); hx.style.removeProperty("--ry"); });

  if (!("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("ix-anim");
  grid.classList.add("ic-wait");
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    if (e.target === grid) grid.classList.replace("ic-wait", "ic-in"); else e.target.classList.add("in");
    io.unobserve(e.target);
  }), { threshold: .15 });
  document.querySelectorAll(".ic-grid,.ix-cta").forEach(el => io.observe(el));
})();