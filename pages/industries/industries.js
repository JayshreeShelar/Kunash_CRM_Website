/* Industries: selector tabs, orbit sync, journey animation, scroll reveals. */
(function () {
  const tabs = [...document.querySelectorAll(".ix-tab")];
  const nodes = [...document.querySelectorAll(".hx-node")];
  const lines = [...document.querySelectorAll(".hx-line")];
  const board = document.querySelector(".ix-board");
  const now = document.querySelector(".ix-now");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cur = 0, step = 0, auto = !calm, hover = false, seen = false;

  const steps = () => [...document.querySelectorAll("#ix-p" + cur + " .ix-path li")];
  const paint = () => steps().forEach((li, k) => {
    li.classList.toggle("on", calm || k <= step);
    li.classList.toggle("now", !calm && k === Math.min(step, 3));
  });
  const show = i => {
    cur = i; step = 0;
    tabs.forEach((t, k) => {
      t.setAttribute("aria-selected", k === i);
      t.tabIndex = k === i ? 0 : -1;
      document.getElementById("ix-p" + k).hidden = k !== i;
      nodes[k].classList.toggle("active", k === i);
      lines[k].classList.toggle("active", k === i);
    });
    now.textContent = tabs[i].textContent;
    paint();
  };
  const pick = i => { auto = false; board.classList.remove("auto"); show(i); };

  tabs.forEach((t, i) => {
    t.addEventListener("click", () => pick(i));
    t.addEventListener("keydown", e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = (i + d + tabs.length) % tabs.length;
      pick(n); tabs[n].focus();
    });
  });
  nodes.forEach((a, i) => a.addEventListener("click", () => pick(i)));
  board.addEventListener("mouseenter", () => (hover = true));
  board.addEventListener("mouseleave", () => (hover = false));
  board.classList.toggle("auto", auto);
  show(0);
  if (calm) return;

  // gentle 3D tilt that follows the mouse
  const hx = document.querySelector(".hx");
  hx.addEventListener("mousemove", e => {
    const r = hx.getBoundingClientRect();
    hx.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 10 + "deg");
    hx.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * 10 + "deg");
  });
  hx.addEventListener("mouseleave", () => { hx.style.removeProperty("--rx"); hx.style.removeProperty("--ry"); });

  // one tick = one journey step; after the last step, rest, then move on
  setInterval(() => {
    step++;
    if (step > 5) {
      if (auto && !hover) return show((cur + 1) % tabs.length);
      step = 0;
    }
    paint();
  }, 800);

  if (!("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("ix-anim");
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    io.unobserve(e.target);
    if (e.target === board && !seen) { seen = true; show(cur); }
  }), { threshold: .2 });
  document.querySelectorAll(".ix-board,.ix-flow,.ix-cta").forEach(el => io.observe(el));
})();
