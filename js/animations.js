/* Kunash motion system – GSAP + ScrollTrigger, driven by data-attributes.
   Falls back to a fully visible static page if GSAP is missing or the visitor prefers reduced motion. */
(function () {
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FX = (window.KunashFX = { on: false });
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];

  /* ---- split headings into words (keeps gradient / dot spans) ---- */
  function splitWords(el) {
    if (el.dataset.split === "done") return el.querySelectorAll(".wi");
    (function wrap(node, grad) {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          if (!n.textContent.trim()) return;
          const f = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) return f.appendChild(document.createTextNode(" "));
            const w = document.createElement("span"), i = document.createElement("span");
            w.className = "w"; i.className = "wi" + (grad ? " h-grad" : ""); i.textContent = p; w.appendChild(i); f.appendChild(w);
          });
          n.replaceWith(f);
        } else if (n.nodeType === 1 && n.tagName !== "BR") {
          const g = grad || n.classList.contains("h-grad");
          if (n.classList.contains("h-grad")) n.classList.remove("h-grad");
          wrap(n, g);
        }
      });
    })(el, false);
    el.dataset.split = "done";
    return el.querySelectorAll(".wi");
  }
  FX.split = splitWords;

  /* ---- animate the live dashboard's charts / cards (returns a paused timeline) ---- */
  FX.dashboard = function (box) {
    const q = s => $$(s, box), tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
    tl.from(q(".ld-nav"), { x: -22, opacity: 0, stagger: .05, duration: .55 }, 0)
      .from(q(".ld-head"), { y: -16, opacity: 0, duration: .6 }, .1)
      .from(q(".ld-kpi"), { y: 36, opacity: 0, scale: .9, stagger: .14, duration: .8 }, .25)
      .from(q(".ld-row .ld-card, .ld-acts"), { y: 34, opacity: 0, stagger: .14, duration: .8 }, .55)
      .fromTo(q(".c-line"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut" }, .8)
      .from(q(".c-area"), { opacity: 0, duration: 1.4 }, 1.1)
      .from(q(".c-bar"), { scaleY: 0, transformOrigin: "50% 100%", stagger: .06, duration: .9, ease: "back.out(1.4)" }, .8)
      .fromTo(q(".c-seg"), { strokeDasharray: "0 251.33" }, { strokeDasharray: (i, el) => el.dataset.d, stagger: .18, duration: 1.1, ease: "power2.out" }, 1)
      .from(q(".ld-act"), { x: -26, opacity: 0, stagger: .14, duration: .65 }, 1.2)
      .from(q(".c-dot"), { scale: 0, transformOrigin: "center", duration: .6, ease: "back.out(3)" }, 2.2);
    return tl;
  };

  FX.story = function (root) {
    const steps = $$(".story-step", root), layers = $$(".story-layer", root), fill = root.querySelector(".story-rail i");
    const mm = gsap.matchMedia();
    mm.add("(min-width:1024px)", () => {
      gsap.set(layers, { autoAlpha: 0, scale: .9, rotateY: -16, y: 40 });
      let cur = -1;
      const show = i => {
        if (i === cur) return;
        layers.forEach((l, k) => k === i
          ? gsap.to(l, { autoAlpha: 1, scale: 1, rotateY: 0, y: 0, duration: .9, ease: "power3.out", overwrite: true })
          : gsap.to(l, { autoAlpha: 0, scale: .92, rotateY: k < i ? 14 : -14, y: k < i ? -36 : 36, duration: .55, ease: "power2.in", overwrite: true }));
        steps.forEach((s, k) => { s.classList.toggle("active", k === i); s.classList.toggle("done", k < i); });
        const st = steps[i]; if (st) gsap.fromTo($$("h3,p,li,.btn", st), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .06, ease: "power3.out", overwrite: "auto" });
        cur = i;
      };
      steps.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: "top 58%", end: "bottom 58%", onEnter: () => show(i), onEnterBack: () => show(i) }));
      if (fill) gsap.to(fill, { scaleY: 1, ease: "none", scrollTrigger: { trigger: root.querySelector(".story-steps"), start: "top 60%", end: "bottom 60%", scrub: .6 } });
      show(0);
      root.addEventListener("click", e => { const n = e.target.closest("[data-goto]"); if (n) steps[+n.dataset.goto].scrollIntoView({ block: "center" }); });
    });
    mm.add("(max-width:1023px)", () => {
      steps.forEach(s => gsap.from($$(".story-inline, h3, p, li", s), { y: 40, opacity: 0, stagger: .08, duration: .8, ease: "power3.out", clearProps: "all", scrollTrigger: { trigger: s, start: "top 82%", once: true } }));
    });
  };

  FX.stack = function (root) {
    const cards = $$(".stack-card", root);
    gsap.matchMedia().add("(min-width:768px)", () => {
      cards.forEach((c, i) => {
        c.style.setProperty("--i", i);
        gsap.from(c, { y: 80, opacity: 0, rotateX: 8, transformPerspective: 1000, duration: 1, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: { trigger: c, start: "top 88%", once: true } });
        const next = cards[i + 1]; if (!next) return;
        gsap.to(c, { scale: .93, opacity: .55, ease: "none", scrollTrigger: { trigger: next, start: "top 82%", end: "top 30%", scrub: true } });
      });
    });
  };

  FX.hscroll = function (root) {
    const track = root.querySelector(".hs-track"), view = root.querySelector(".hs-view"), bar = root.querySelector(".hs-bar i");
    gsap.matchMedia().add("(min-width:99999px)", () => {
      const dist = () => track.scrollWidth - view.clientWidth;
      const tw = gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: root, start: "top top", end: () => "+=" + dist() * 1.1, pin: true, scrub: .8, invalidateOnRefresh: true, anticipatePin: 1 } });
      if (bar) gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: () => "+=" + dist() * 1.1, scrub: .8 } });
      $$(".hs-card", root).forEach(c => {
        const img = c.querySelector(".frame");
        if (img) gsap.fromTo(img, { xPercent: 7, rotateY: -10, transformPerspective: 1100 }, { xPercent: -5, rotateY: 6, ease: "none", scrollTrigger: { trigger: c, containerAnimation: tw, start: "left 95%", end: "right 5%", scrub: true } });
        gsap.from(c, { scale: .92, opacity: .4, ease: "none", scrollTrigger: { trigger: c, containerAnimation: tw, start: "left 100%", end: "left 55%", scrub: true } });
      });
    });
  };

  /* sequential line + nodes (workflow stages animate one after another) */
  FX.sequence = function (box) {
    const nodes = $$("[data-node]", box), fill = box.querySelector(".seq-line i"), vert = box.dataset.seq === "y";
    gsap.matchMedia().add("(min-width:768px)", () => {
      if (fill) gsap.fromTo(fill, vert ? { scaleY: 0, scaleX: 1, transformOrigin: "top" } : { scaleX: 0 }, vert ? { scaleY: 1, ease: "none", scrollTrigger: { trigger: box, start: "top 70%", end: "bottom 60%", scrub: .5 } } : { scaleX: 1, ease: "none", scrollTrigger: { trigger: box, start: "top 72%", end: "bottom 55%", scrub: .5 } });
      ScrollTrigger.create({ trigger: box, start: "top 72%", end: "bottom 55%", onUpdate: s => nodes.forEach((n, i) => n.classList.toggle("on", s.progress >= i / nodes.length * .92 + .02)) });
      gsap.from(nodes, { y: 40, opacity: 0, scale: .9, stagger: .15, duration: .8, ease: "back.out(1.5)", clearProps: "transform,opacity", scrollTrigger: { trigger: box, start: "top 80%", once: true } });
    });
    gsap.matchMedia().add("(max-width:767px)", () => nodes.forEach(n => { n.classList.add("on"); gsap.from(n, { y: 30, opacity: 0, duration: .7, scrollTrigger: { trigger: n, start: "top 88%", once: true } }); }));
  };

  FX.init = function () {
    if (REDUCED || !window.gsap || !window.ScrollTrigger) { document.documentElement.classList.add("no-motion"); return; }
    gsap.registerPlugin(ScrollTrigger); gsap.config({ nullTargetWarn: false });
    FX.on = true; document.documentElement.classList.add("fx-ready");
    gsap.defaults({ ease: "power3.out" });

    /* background parallax (orbs & ring drift at different speeds as you scroll) */

    $$("[data-split]:not([data-hero])").forEach(el => gsap.from(splitWords(el), { yPercent: 118, rotate: 5, duration: 1, stagger: .055, ease: "power4.out", scrollTrigger: { trigger: el, start: "top 86%", once: true } }));
    $$("[data-rise]").forEach(box => {
      const k = box.dataset.rise || "up", kids = box.hasAttribute("data-self") ? [box] : [...box.children];
      const v = { opacity: 0, duration: 1, stagger: +(box.dataset.stagger || .12), ease: "power3.out", clearProps: "transform,opacity,visibility", scrollTrigger: { trigger: box, start: "top 86%", once: true } };
      if (k === "up") Object.assign(v, { y: 70, rotateX: 14, scale: .95, transformPerspective: 900 });
      if (k === "left") Object.assign(v, { x: -90, rotateY: 12, transformPerspective: 900 });
      if (k === "right") Object.assign(v, { x: 90, rotateY: -12, transformPerspective: 900 });
      if (k === "zoom") Object.assign(v, { scale: .8, y: 30 });
      gsap.from(kids, v);
    });
    $$("[data-notes]").forEach(box => {
      const notes = $$(".note", box);
      gsap.from(notes, { y: -150, rotation: i => (i % 2 ? 14 : -14), opacity: 0, scale: 1.18, duration: .9, stagger: .16, ease: "back.out(1.5)", clearProps: "transform,opacity", scrollTrigger: { trigger: box, start: "top 85%", once: true } });
    });
    $$("[data-ledger]").forEach(box => {
      const rows = $$(".led-row", box);
      rows.forEach((r, i) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: r, start: "top 90%", once: true } });
        tl.fromTo(r, { "--lp": 0 }, { "--lp": 1, duration: 1.1, ease: "power3.inOut" }, 0)
          .from(r.children, { x: -40, opacity: 0, duration: .8, stagger: .12, ease: "power3.out", clearProps: "transform,opacity" }, .1);
      });
    });
    $$("[data-clip]").forEach(el => gsap.fromTo(el, { clipPath: "inset(14% 10% 14% 10% round 28px)", scale: 1.12, opacity: 0 }, { clipPath: "inset(0% 0% 0% 0% round 28px)", scale: 1, opacity: 1, duration: 1.3, ease: "power3.out", clearProps: "clipPath,opacity,transform", scrollTrigger: { trigger: el, start: "top 88%", once: true } }));
    $$("[data-pxy]").forEach(el => gsap.fromTo(el, { yPercent: -(+el.dataset.pxy) * 100 }, { yPercent: +el.dataset.pxy * 100, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }));
    $$("[data-dashboard],[data-chartcard]").forEach(box => {
      if (box.hasAttribute("data-manual")) return;
      const tl = FX.dashboard(box); ScrollTrigger.create({ trigger: box, start: "top 80%", once: true, onEnter: () => tl.play() });
    });
    $$("[data-story]").forEach(FX.story); $$("[data-stack]").forEach(FX.stack); $$("[data-hscroll]").forEach(FX.hscroll); $$("[data-seq]").forEach(FX.sequence);
    $$("[data-count]").forEach(el => { const o = { v: 0 }; gsap.to(o, { v: +el.dataset.count, duration: 1.4, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v)), scrollTrigger: { trigger: el, start: "top 90%", once: true } }); });
    $$("[data-glow]").forEach(el => gsap.fromTo(el, { scaleX: .2, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 1.6, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 95%", once: true } }));
    gsap.ticker.lagSmoothing(500, 33);
    ScrollTrigger.config({ ignoreMobileResize: true });
    /* Layout can change after triggers are measured (fonts, images, tabs) – keep them in sync. */
    const refresh = () => ScrollTrigger.refresh();
    addEventListener("load", refresh); setTimeout(refresh, 1200);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    let rt, lastH = document.documentElement.scrollHeight;
    if ("ResizeObserver" in window) new ResizeObserver(() => { const h = document.documentElement.scrollHeight; if (Math.abs(h - lastH) > 4) { lastH = h; clearTimeout(rt); rt = setTimeout(refresh, 250); } }).observe(document.body);
    FX.refresh = refresh;
    FX.safety();
  };
  /* Safety net: anything that should have revealed but is still hidden after sitting in view is completed. */
  FX.safety = function () {
    if (!("IntersectionObserver" in window)) return;
    const top = t => { let p = t; while (p.parent && p.parent !== gsap.globalTimeline) p = p.parent; return p; };
    const fix = el => {
      const nodes = [el, ...el.querySelectorAll("*")];
      gsap.getTweensOf(nodes).forEach(t => { if (t.vars.scrollTrigger && t.vars.scrollTrigger.scrub) return; const p = top(t); if (p.progress() < 1 && !p.isActive()) p.progress(1); });
    };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setTimeout(() => { const r = e.target.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) fix(e.target); }, 1600); }), { threshold: 0.05 });
    $$("[data-notes],[data-split]:not([data-hero]),[data-rise],[data-clip],[data-dashboard],[data-chartcard],[data-glow],[data-count],[data-ledger]").forEach(el => io.observe(el));
  };
  document.addEventListener("kunash:ready", FX.init);
})();
