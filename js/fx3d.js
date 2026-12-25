/* Kunash CRM – 3D & interaction layer.
   Runs after js/animations.js (both listen for "kunash:ready"). Adds decoration and motion only:
   no existing content, link or form handler is changed. Does nothing for reduced-motion visitors. */
(function () {
  "use strict";
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const ROOT = document.documentElement.dataset.root || "./";
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html) n.innerHTML = html; return n; };
  const small = () => innerWidth < 768;

  /* Run cb(true/false) as the element enters / leaves the viewport. */
  const watch = (node, cb, opts) => new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting)), opts).observe(node);

  /* Animation loop that only runs while its element is on screen and the tab is visible. */
  function loop(node, frame, fps = 60) {
    let raf = 0, seen = false, last = 0;
    const tick = t => { raf = requestAnimationFrame(tick); if (t - last < 1000 / fps - 2) return; last = t; frame(t / 1000); };
    const sync = () => { const run = seen && !document.hidden; if (run && !raf) raf = requestAnimationFrame(tick); if (!run && raf) { cancelAnimationFrame(raf); raf = 0; } };
    watch(node, v => { seen = v; sync(); });
    document.addEventListener("visibilitychange", sync);
  }

  /* ---------- 1. Section backdrops (a different composition per section) ----------
     [type, x%, y%, size px, depth px] */
  const SCENES = {
    hero:   [["mesh", 60, 0, 460, 10], ["sphere", 4, 74, 54, 26], ["cube", 22, 3, 28, -18], ["blob", 93, 66, 110, 16]],
    rings:  [["mesh", 70, 10, 420, 8], ["ring3", 5, 8, 120, 22], ["ring3", 87, 62, 160, -16], ["sphere", 92, 12, 36, 30]],
    liquid: [["mesh", -6, 40, 460, 8], ["blob", 3, 14, 130, 18], ["blob", 88, 68, 170, -14], ["sphere", 90, 16, 48, 28]],
    geo:    [["mesh", 62, 40, 420, 10], ["cube", 7, 22, 46, 24], ["cube", 90, 74, 34, -22], ["ring3", 86, 10, 90, 14]],
    pearls: [["mesh", 4, 0, 400, 6], ["sphere", 6, 68, 76, 20], ["sphere", 12, 16, 28, -30], ["sphere", 91, 30, 58, 24], ["sphere", 85, 80, 30, -20]]
  };
  const ORDER = ["rings", "liquid", "geo", "pearls"];

  function backdrops() {
    const sections = $$("main > section").filter(s => s.offsetHeight > 220);
    sections.forEach((sec, i) => {
      const hero = i === 0, key = hero ? "hero" : ORDER[(i - 1) % ORDER.length];
      const layer = el("div", "fx-layer"), par = el("div", "fx-par");
      layer.setAttribute("aria-hidden", "true");
      SCENES[key].forEach(([type, x, y, s, d], k) => {
        const o = el("span", "fx-o fx-" + type, "<i>" + (type === "cube" ? "<b></b>".repeat(6) : type === "ring3" ? "<b></b>" : "") + "</i>");
        o.style.cssText = `--x:${x}%;--y:${y}%;--s:${s}px;--d:${d};--t:${8 + k * 2}s;--dl:${-k * 2.3}s;--t2:${16 + k * 5}s`;
        par.appendChild(o);
      });
      layer.appendChild(par);
      if (getComputedStyle(sec).position === "static") sec.style.position = "relative";
      sec.prepend(layer);
      if (getComputedStyle(sec).overflowX !== "visible") layer.classList.add("fx-boxed");
      // only animate what is on screen
      watch(layer, v => (layer.style.visibility = v ? "" : "hidden"), { rootMargin: "100px" });
      if (window.gsap && !small()) gsap.fromTo(par, { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } });
    });
  }

  /* ---------- 2. Glowing particles ---------- */
  function particles() {
    const c = el("canvas"); c.id = "fx-particles"; c.setAttribute("aria-hidden", "true");
    const stage = $(".bg-stage"); stage ? stage.after(c) : document.body.prepend(c);
    const g = c.getContext("2d"), dot = el("canvas"), d = dot.getContext("2d");
    dot.width = dot.height = 32;
    const rg = d.createRadialGradient(16, 16, 0, 16, 16, 16);
    rg.addColorStop(0, "rgba(234,88,12,.9)"); rg.addColorStop(.25, "rgba(251,146,60,.55)"); rg.addColorStop(1, "rgba(251,146,60,0)");
    d.fillStyle = rg; d.fillRect(0, 0, 32, 32);
    let W, H, ps = [];
    const size = () => {
      W = c.width = innerWidth; H = c.height = innerHeight;
      const n = small() ? 14 : location.pathname.includes("/pricing") ? 48 : 36;
      ps = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 3 + Math.random() * 7, v: .08 + Math.random() * .3, p: Math.random() * 6.3 }));
    };
    size(); addEventListener("resize", size);
    loop(c, t => {
      g.clearRect(0, 0, W, H);
      ps.forEach(p => {
        p.y -= p.v; if (p.y < -20) { p.y = H + 20; p.x = Math.random() * W; }
        g.globalAlpha = .3 + .3 * Math.sin(t + p.p);
        g.drawImage(dot, p.x + Math.sin(t * .4 + p.p) * 14, p.y, p.r * 2, p.r * 2);
      });
    }, 30);
  }

  /* ---------- 3. Pointer: parallax, cursor light, hero tilt, magnetic buttons, card tilt ---------- */
  const CARDS = ".note,.card:not(#book-demo):not(.glass.card:has(form)),#plan-cards .plan,.sup-card,.ab-c,.cmp2>div,.mvs-body,.faq-help,.flow-card,.ab-cta,.lc-in,.hub-it";

  function pointer() {
    if (!FINE) return;
    const root = document.documentElement;
    const light = el("div"); light.id = "fx-light"; light.setAttribute("aria-hidden", "true"); document.body.appendChild(light);
    const heroDev = $("#hero .dev-s");
    let x = 0, y = 0, queued = false, magnet = null, card = null, base = "";

    const releaseMagnet = () => { if (magnet) { magnet.style.translate = ""; magnet = null; } };
    const releaseCard = () => { if (card) { card.classList.remove("fx-hot"); card.style.removeProperty("transform"); card = null; } };

    const update = () => {
      queued = false;
      const nx = x / innerWidth - .5, ny = y / innerHeight - .5;
      root.style.setProperty("--fx-mx", nx.toFixed(3)); root.style.setProperty("--fx-my", ny.toFixed(3));
      light.style.transform = `translate(${x}px,${y}px)`; light.style.opacity = 1;
      if (heroDev) { heroDev.style.setProperty("--hy", (-7 + nx * 16).toFixed(2) + "deg"); heroDev.style.setProperty("--hx", (3 - ny * 11).toFixed(2) + "deg"); }
      if (magnet) {
        const r = magnet.getBoundingClientRect();
        magnet.style.translate = `${((x - r.left - r.width / 2) * .18).toFixed(1)}px ${((y - r.top - r.height / 2) * .28 - 2).toFixed(1)}px`;
      }
      if (card) {
        const r = card.getBoundingClientRect(), px = Math.min(1, Math.max(0, (x - r.left) / r.width)), py = Math.min(1, Math.max(0, (y - r.top) / r.height));
        const k = r.width > 520 ? 3 : 8;
        card.style.setProperty("--mx", px * 100 + "%"); card.style.setProperty("--my", py * 100 + "%");
        card.style.setProperty("transform", `perspective(900px) ${base} translateY(-6px) rotateX(${((.5 - py) * k).toFixed(2)}deg) rotateY(${((px - .5) * k).toFixed(2)}deg)`, "important");
      }
    };
    const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };

    addEventListener("pointermove", e => { x = e.clientX; y = e.clientY; schedule(); }, { passive: true });
    document.addEventListener("pointerover", e => {
      const b = e.target.closest(".btn:not(form .btn):not(.kmodal .btn)");
      if (b !== magnet) { releaseMagnet(); magnet = b; }
      const c = e.target.closest(CARDS);
      if (c !== card) {
        releaseCard();
        if (c && !c.querySelector("form,input") && getComputedStyle(c).opacity === "1") {
          card = c;
          const t = getComputedStyle(c).transform;
          base = c.classList.contains("note") || t === "none" ? "" : t;
          if (!c.classList.contains("fx-card")) { c.classList.add("fx-card"); const gl = el("span", "fx-glare"); gl.setAttribute("aria-hidden", "true"); c.appendChild(gl); }
          c.classList.add("fx-hot");
        }
      }
    });
    document.addEventListener("pointerleave", () => { releaseMagnet(); releaseCard(); light.style.opacity = 0; });
    addEventListener("blur", () => { releaseMagnet(); releaseCard(); });
  }

  /* ---------- 4. Hero showcase: widgets, notifications, count-ups ---------- */
  function hero() {
    const wrap = $("#hero .device-wrap"); if (!wrap) return;
    const host = $(".dev-g", wrap);
    const growth = el("div", "fx-widget fx-growth", '<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.9"/><circle cx="18" cy="18" r="15.9"/></svg><span><b>+<span class="fx-num">20</span>% Closed Won</b><small>Sample data</small></span>');
    const toast = el("div", "fx-widget fx-toast", '<span class="fx-dot"></span><span><b>New Lead Added</b><small>Lead Registration</small></span>');
    host.append(growth, toast);
    requestAnimationFrame(() => growth.classList.add("on"));
    countUp($(".fx-num", growth), 1.8, 1.6);
    const msgs = [["New Lead Added", "Lead Registration"], ["Deal Closed", "Closed Won"]];
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      toast.classList.add("swap");
      setTimeout(() => { const m = msgs[++i % msgs.length]; $("b", toast).textContent = m[0]; $("small", toast).textContent = m[1]; toast.classList.remove("swap"); }, 350);
    }, 3600);
    $$("[data-dashboard] .ld-kpi strong", wrap).forEach(n => countUp(n, 2, 1.1));
  }

  function countUp(node, dur, delay) {
    const end = parseFloat(node.textContent.replace(/[^\d.]/g, ""));
    if (!window.gsap || !end) return;
    const fmt = node.textContent.includes(",") ? v => Math.round(v).toLocaleString("en-US") : v => Math.round(v);
    const suffix = node.textContent.trim().endsWith("%") ? "%" : "";
    const final = node.textContent, o = { v: 0 };
    node.textContent = "0" + suffix;
    gsap.to(o, { v: end, duration: dur, delay, ease: "power2.out", onUpdate: () => (node.textContent = fmt(o.v) + suffix), onComplete: () => (node.textContent = final) });
  }

  /* Three.js glass rings and spheres behind the hero dashboard. Lazy-loaded, desktop only. */
  function heroScene() {
    const wrap = $("#hero .device-wrap");
    if (!wrap || !FINE || innerWidth < 1024 || (navigator.connection && navigator.connection.saveData)) return;
    const probe = el("canvas"); if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return;
    const start = () => {
      const s = el("script"); s.src = ROOT + "js/vendor/three.min.js";
      s.onload = () => { try { buildScene(wrap); } catch (e) { console.warn("3D hero skipped:", e.message); } };
      document.head.appendChild(s);
    };
    window.requestIdleCallback ? requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 1200);
  }

  function buildScene(wrap) {
    const T = window.THREE, box = el("div", "fx-three"); box.setAttribute("aria-hidden", "true"); wrap.prepend(box);
    const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); renderer.outputEncoding = T.sRGBEncoding;
    box.appendChild(renderer.domElement);
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, .1, 50); cam.position.z = 12;
    scene.add(new T.HemisphereLight(0xffffff, 0xffb37a, .9));
    const key = new T.DirectionalLight(0xffffff, 1.1); key.position.set(-4, 5, 6); scene.add(key);
    const warm = new T.PointLight(0xff7a1a, 1.4, 30); warm.position.set(5, -3, 3); scene.add(warm);

    const glass = (color, opacity) => new T.MeshPhysicalMaterial({ color, transparent: true, opacity, roughness: .06, metalness: .15, clearcoat: 1, clearcoatRoughness: .05, depthWrite: false });
    const group = new T.Group(); scene.add(group);
    const ring = (r, tube, color, op, rx, ry) => { const m = new T.Mesh(new T.TorusGeometry(r, tube, 24, 120), glass(color, op)); m.rotation.set(rx, ry, 0); group.add(m); return m; };
    const rings = [ring(3.9, .07, 0xfb923c, .75, 1.2, .25), ring(3.2, .16, 0xffc89a, .4, -.9, .7)];
    const sphereGeo = new T.SphereGeometry(1, 40, 40);
    const balls = [[-3.7, 2.4, .5, 0xfb923c, .85], [3.9, 2.1, .34, 0xffedd5, .8], [3.6, -2.5, .72, 0xf97316, .72], [-3.3, -2.7, .28, 0xfdba74, .9]].map(([x, y, s, c, o], i) => {
      const m = new T.Mesh(sphereGeo, glass(c, o)); m.position.set(x, y, i % 2 ? -1 : .5); m.scale.setScalar(s); m.userData = { y, i }; group.add(m); return m;
    });

    const resize = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); renderer.domElement.style.cssText = "width:100%;height:100%"; cam.aspect = w / h; cam.updateProjectionMatrix(); };
    resize(); new ResizeObserver(resize).observe(box);
    let mx = 0, my = 0;
    const move = e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; };
    addEventListener("pointermove", move, { passive: true });
    loop(box, t => {
      if (innerWidth < 1024) return;
      rings[0].rotation.z = t * .14; rings[1].rotation.z = -t * .1; rings[1].rotation.y = .7 + Math.sin(t * .3) * .25;
      balls.forEach(b => (b.position.y = b.userData.y + Math.sin(t * .8 + b.userData.i * 1.7) * .22));
      group.rotation.y += (mx * .5 - group.rotation.y) * .05; group.rotation.x += (my * .3 - group.rotation.x) * .05;
      renderer.render(scene, cam);
    }, 45);
    box.classList.add("on");
    addEventListener("pagehide", e => { if (e.persisted) return; renderer.dispose(); scene.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose(); }); });
  }

  /* ---------- 5. CRM workflow: glowing nodes and connecting path ---------- */
  function workflow() {
    const notes = $("#workflow-section .notes"); if (!notes) return;
    const cards = $$(".note", notes);
    const icons = cards.map(c => $(".note-ic i", c).className);
    const X = [12.5, 37.5, 62.5, 87.5], Y = [62, 34, 62, 34];
    const d = X.map((x, i) => (i ? `C${(X[i - 1] + x) / 2} ${Y[i - 1]} ${(X[i - 1] + x) / 2} ${Y[i]} ` : "M") + `${x} ${Y[i]}`).join(" ");
    const flow = el("div", "fx-flow",
      `<svg viewBox="0 0 100 96" preserveAspectRatio="none"><path class="base" d="${d}"/><path class="lit" d="${d}"/></svg>` +
      X.map((x, i) => `<span class="fx-node" style="--x:${x}%;--y:${Y[i]}px"><i class="${icons[i]}"></i></span>`).join("") +
      [25, 50, 75].map(x => `<i class="fa-solid fa-chevron-right fx-arrow" style="--x:${x}%"></i>`).join(""));
    flow.setAttribute("aria-hidden", "true");
    notes.before(flow);
    const lit = $(".lit", flow), nodes = $$(".fx-node", flow), arrows = $$(".fx-arrow", flow);
    /* clip-path (not dasharray) so the line stays correct with non-scaling strokes */
    const set = p => {
      lit.style.clipPath = `inset(-50% ${(100 - (12.5 + p * 75)).toFixed(1)}% -50% 0)`;
      nodes.forEach((n, i) => { const on = p >= i / 3 - .02 && p > 0; n.classList.toggle("on", on); cards[i].classList.toggle("fx-lit", on); });
      arrows.forEach((a, i) => a.classList.toggle("on", p >= (i + .5) / 3));
    };
    set(0);
    ScrollTrigger.create({ trigger: flow, start: "top 82%", end: "top 30%", onUpdate: s => set(s.progress), onRefresh: s => set(s.progress) });
  }

  /* ---------- 6. Product tour: floating notifications ---------- */
  function tourNotes() {
    const stage = $("#cf"); if (!stage || innerWidth < 1024) return;
    stage.style.position = "relative";
    [["", "fa-user-plus", "New Lead Added", "Lead Registration"], ["r", "fa-trophy", "Deal Closed", "Closed Won"]].forEach(([c, ic, t, s]) => {
      const n = el("div", "fx-widget fx-note " + c, `<span class="icon-grad !w-9 !h-9 !rounded-xl"><i class="fa-solid ${ic}"></i></span><span><b>${t}</b><small>${s}</small></span>`);
      n.setAttribute("aria-hidden", "true"); $("#cf-stage").parentElement.appendChild(n);
    });
  }

  /* ---------- 7. Scroll storytelling & reveals ---------- */
  function reveals() {
    const G = window.gsap, FX = window.KunashFX;
    const once = (trigger, start = "top 88%") => ({ trigger, start, once: true });
    const rise = (sel, vars, groupSel) => {
      const groups = new Map();
      $$(sel).forEach(n => { const p = n.closest(groupSel) || n.parentElement; groups.set(p, [...(groups.get(p) || []), n]); });
      groups.forEach((kids, p) => G.from(kids, Object.assign({ opacity: 0, duration: .85, stagger: .1, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: once(p) }, vars)));
    };
    // headings that had no reveal yet
    $$("main .sec-title:not([data-split]), main .ab-h, .ab-hero h1").forEach(h => {
      if (h.closest("form,.seg-art,#contact")) return;
      G.from(FX.split(h), { yPercent: 115, duration: .9, stagger: .05, ease: "power4.out", scrollTrigger: once(h, "top 90%") });
    });
    rise(".ab-hero p, .ab-hero .ab-sub", { y: 26 }, ".ab-hero>div");
    rise(".wc-i", { y: 50, rotateX: 30, transformPerspective: 800 }, ".wc");
    rise(".mi-i", { y: 40 }, ".mi");
    rise(".ab-c", { y: 50 }, ".ab-g");
    rise(".lad-i", { y: 30 }, ".lad");
    rise(".cmp2>div", { y: 60, rotateY: 12, transformPerspective: 900 }, ".cmp2");
    $$(".lad-bar").forEach(b => ScrollTrigger.create(Object.assign(once(b), { onEnter: () => countUp(b, 1.2, 0) })));

    // "What makes it different" – the line fills and each step lights up
    $$(".zz").forEach(z => {
      $$(".zz-i", z).forEach((it, i) => {
        G.from(it, { x: innerWidth < 1024 ? 0 : i % 2 ? 60 : -60, y: innerWidth < 1024 ? 36 : 0, opacity: 0, duration: .9, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: once(it, "top 90%") });
        ScrollTrigger.create({ trigger: it, start: "top 65%", onEnter: () => it.classList.add("fx-lit"), onLeaveBack: () => it.classList.remove("fx-lit") });
      });
      G.fromTo(z, { "--zz": 0 }, { "--zz": 1, ease: "none", scrollTrigger: { trigger: z, start: "top 65%", end: "bottom 65%", scrub: .4 } });
    });

    // image masks
    $$(".zig-row .frame, .ct-art").forEach(n => G.fromTo(n, { clipPath: "inset(0% 100% 0% 0% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 1.3, ease: "power3.inOut", clearProps: "clipPath", scrollTrigger: once(n, "top 85%") }));

    $$("#plan-cards .plan").forEach(p => ScrollTrigger.create(Object.assign(once(p), { onEnter: () => p.classList.add("fx-in") })));
    ScrollTrigger.refresh();
  }

  /* Character reveal on the highlighted hero words ("Track Deals."). */
  function heroChars() {
    const words = $$("#hero [data-hero] .wi.h-grad"); if (!words.length) return;
    const chars = [];
    words.forEach(w => {
      const text = w.textContent; w.textContent = ""; w.classList.add("fx-split"); w.setAttribute("aria-label", text);
      [...text].forEach(ch => { const s = el("span", "fx-ch"); s.textContent = ch; s.setAttribute("aria-hidden", "true"); w.appendChild(s); chars.push(s); });
    });
    gsap.from(chars, { opacity: 0, rotateX: -90, y: 14, transformPerspective: 500, duration: .7, stagger: .045, delay: .35, ease: "back.out(2)", clearProps: "transform,opacity" });
  }

  /* ---------- 8. Page-specific objects ---------- */
  function solutionsNet() {
    if (!location.pathname.includes("/solutions")) return;
    const sec = $("main > section"); if (!sec) return;
    const sets = { l: [["fa-chart-line", 30, 18], ["fa-bullhorn", 72, 50], ["fa-users", 34, 82]], r: [["fa-briefcase", 30, 22], ["fa-seedling", 70, 54], ["fa-handshake", 30, 80]] };
    Object.entries(sets).forEach(([side, pts]) => {
      const n = el("div", "fx-net " + side,
        `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${pts.map(p => p[1] + " " + p[2]).join(" L")}"/></svg>` +
        pts.map(([ic, x, y], i) => `<span style="left:${x}%;top:${y}%;animation-delay:${-i * 1.8}s"><i class="fa-solid ${ic}"></i></span>`).join(""));
      n.setAttribute("aria-hidden", "true");
      $(".fx-layer", sec) ? $(".fx-layer", sec).appendChild(n) : sec.appendChild(n);
    });
  }

  /* Dotted rotating globe (2D canvas, so it is light enough for phones). */
  function globe() {
    const host = $(".ab-art"); if (!host) return;
    const c = el("canvas", "fx-globe"); c.setAttribute("aria-hidden", "true"); host.prepend(c);
    const g = c.getContext("2d"), N = small() ? 420 : 900, tilt = .38;
    const pts = Array.from({ length: N }, (_, i) => { const y = 1 - (i + .5) * 2 / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
    const arcs = [[20, 190], [260, 610], [480, 80], [700, 350]].map(([a, b]) => [pts[a % N], pts[b % N]]);
    let S = 0;
    const size = () => { S = c.clientWidth; const k = Math.min(devicePixelRatio, 2); c.width = c.height = S * k; g.setTransform(k, 0, 0, k, 0, 0); };
    size(); new ResizeObserver(size).observe(c);
    loop(c, t => {
      const R = S * .39, a = t * .18, ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt);
      const proj = ([x, y, z]) => { const X = x * ca + z * sa, Z = z * ca - x * sa; return [S / 2 + X * R, S / 2 - (y * ct - Z * st) * R, y * st + Z * ct]; };
      g.clearRect(0, 0, S, S);
      pts.forEach(p => { const [x, y, z] = proj(p); g.fillStyle = `rgba(234,88,12,${(.2 + Math.max(0, z) * .65).toFixed(2)})`; g.beginPath(); g.arc(x, y, .9 + Math.max(0, z) * 1.1, 0, 6.283); g.fill(); });
      arcs.forEach(([p, q], i) => {
        g.beginPath(); let head;
        const u = (t * .22 + i * .27) % 1;
        for (let k = 0; k <= 24; k++) {
          const f = k / 24, m = p.map((v, j) => v * (1 - f) + q[j] * f), len = Math.hypot(...m) || 1, lift = 1 + Math.sin(f * Math.PI) * .22;
          const pt = proj(m.map(v => v / len * lift));
          k ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]);
          if (k === Math.round(u * 24)) head = pt;
        }
        g.strokeStyle = "rgba(249,115,22,.35)"; g.lineWidth = 1.3; g.stroke();
        g.fillStyle = "#ea580c"; g.shadowColor = "#fb923c"; g.shadowBlur = 12; g.beginPath(); g.arc(head[0], head[1], 3, 0, 6.283); g.fill(); g.shadowBlur = 0;
      });
    }, 30);
  }

  document.addEventListener("kunash:ready", () => {
    if (REDUCED) return;
    document.documentElement.classList.add("fx3");
    const safe = fn => { try { fn(); } catch (e) { console.warn("fx3d:", fn.name, e.message); } };
    const gs = window.gsap && window.ScrollTrigger;
    safe(backdrops); safe(particles); safe(pointer); safe(globe); safe(solutionsNet); safe(tourNotes);
    if (gs) {
      safe(hero); safe(heroChars); safe(workflow);
      // wait one tick so page scripts (plan cards, FAQ rebuild) have rendered
      setTimeout(() => safe(reveals), 0);
    }
    safe(heroScene);
  });
})();
