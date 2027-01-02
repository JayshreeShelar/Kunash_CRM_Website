/* Home page: hero choreography + auto-playing product walkthrough (the 4-step workflow story is driven by js/animations.js). */
(function () {
  const U = () => window.KunashUtil;
  const tour = [
    { slug: "dashboard", name: "Dashboard", icon: "fa-gauge", desc: "A high-level view of your CRM activity." },
    { slug: "lead-registration", name: "All Leads", icon: "fa-user-plus", desc: "Register new leads in a structured form." },
    { slug: "contacted-leads", name: "Lead Follow-ups", icon: "fa-phone-volume", desc: "Keep track of the leads your team has contacted." },
    { slug: "deals", name: "Sales Pipeline", icon: "fa-handshake", desc: "Manage opportunities as deals." },
    { slug: "closed-won", name: "Won Deals", icon: "fa-trophy", desc: "See the deals you have successfully won." },
    { slug: "activities-log", name: "Activity History", icon: "fa-clock-rotate-left", desc: "A record of the activities on your leads and deals." },
    { slug: "create-invoice", name: "Invoices", icon: "fa-file-invoice", desc: "Create invoices from within the CRM." },
    { slug: "staff-management", name: "Users & Roles", icon: "fa-users-gear", desc: "Manage the team members who use the CRM." },
    { slug: "settings", name: "Settings", icon: "fa-gear", desc: "Configure the CRM to suit your business." }
  ];
  const swap = (box, slug, label) => {
    const img = box.querySelector("img"), bar = box.querySelector(".frame-bar span");
    if (!img) return;
    img.dataset.shot = slug; img.alt = label + " screen preview"; img.src = U().shotSrc(slug);
    if (bar) bar.textContent = "Lead Generation CRM · " + label;
    box.classList.remove("fade-swap"); void box.offsetWidth; box.classList.add("fade-swap");
  };
  const visible = (el, cb) => { const io = new IntersectionObserver(es => cb(es[0].isIntersecting), { threshold: .25 }); io.observe(el); };

  /* Hero: headline words rise, dashboard flies up in 3D, KPI chips pop, charts draw; then scroll-linked depth. */
  function hero() {
    const FX = window.KunashFX; if (!FX || !FX.on) return;
    const h1 = document.querySelector("[data-hero]"), dash = document.querySelector("#hero [data-dashboard]");
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from(FX.split(h1), { yPercent: 120, rotate: 6, duration: 1.1, stagger: .07, ease: "power4.out" }, .1)
      .fromTo(".hero-copy .kicker", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .8 }, 0)
      .fromTo(".hero-copy .hfx:not(.kicker)", { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: .9, stagger: .12 }, .55)
      .to(".device-wrap > .hfx", { opacity: 1, duration: 1.4, stagger: .1 }, .3)
      .fromTo(".dev-g", { opacity: 0, y: 190, rotateX: 38, scale: .8, transformPerspective: 1400, transformOrigin: "50% 100%" }, { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: 1.7, ease: "power3.out" }, .35)
      .fromTo(".float-chip", { opacity: 0, scale: .6, y: 24 }, { opacity: 1, scale: 1, y: 0, stagger: .2, duration: .9, ease: "back.out(1.7)" }, 1.3)
      .add(() => dash && FX.dashboard(dash).play(), .95);
  }

  function walkthrough() {
    const stage = document.getElementById("cf-stage"); if (!stage) return;
    const slides = [...stage.querySelectorAll(".cf-slide")], n = slides.length, dots = document.getElementById("cf-dots");
    const info = document.querySelector(".cf-info");
    dots.innerHTML = tour.map((t, i) => `<i data-i="${i}" title="${t.name}"></i>`).join("");
    let cur = 0, timer, inView = false, paused = false;
    const narrow = () => innerWidth < 700;
    const layout = () => {
      const w = stage.clientWidth, step = narrow() ? .62 : .5;
      slides.forEach((sl, i) => {
        let d = i - cur; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
        const a = Math.abs(d), vis = a <= 2;
        sl.style.transform = `translateX(calc(-50% + ${d * step * sl.offsetWidth}px)) translateZ(${-a * 160}px) rotateY(${-d * 32}deg) scale(${1 - a * .08})`;
        sl.style.opacity = vis ? (a === 0 ? 1 : a === 1 ? .8 : .45) : 0;
        sl.style.zIndex = 10 - a; sl.style.pointerEvents = vis ? "auto" : "none";
        sl.style.filter = a === 0 ? "none" : "saturate(.85)";
      });
    };
    const show = i => {
      cur = (i + n) % n; layout(); const t = tour[cur];
      dots.querySelectorAll("i").forEach((d, k) => d.classList.toggle("on", k === cur));
      info.style.opacity = 0;
      setTimeout(() => { document.getElementById("cf-title").textContent = t.name; document.getElementById("cf-desc").textContent = t.desc; document.getElementById("cf-icon").className = "fa-solid " + t.icon; info.style.opacity = 1; }, 160);
    };
    const auto = () => { clearInterval(timer); if (inView && !paused) timer = setInterval(() => show(cur + 1), 4200); };
    slides.forEach((sl, i) => sl.addEventListener("click", () => { show(i); auto(); }));
    dots.addEventListener("click", e => { const d = e.target.closest("i"); if (d) { show(+d.dataset.i); auto(); } });
    document.getElementById("cf-prev").addEventListener("click", () => { show(cur - 1); auto(); });
    document.getElementById("cf-next").addEventListener("click", () => { show(cur + 1); auto(); });
    let sx = null; stage.addEventListener("pointerdown", e => (sx = e.clientX));
    stage.addEventListener("pointerup", e => { if (sx !== null && Math.abs(e.clientX - sx) > 50) { show(cur + (e.clientX < sx ? 1 : -1)); auto(); } sx = null; });
    const wrap = document.getElementById("cf");
    wrap.addEventListener("mouseenter", () => { paused = true; clearInterval(timer); });
    wrap.addEventListener("mouseleave", () => { paused = false; auto(); });
    visible(wrap, v => { inView = v; v ? auto() : clearInterval(timer); });
    addEventListener("resize", layout);
    stage.style.height = ""; show(0);
    setTimeout(layout, 300);
  }
  /* Before / after: play the pop-in each time the comparison scrolls into view. */
  function versus() {
    const box = document.querySelector(".vs");
    if (!box || !document.documentElement.classList.contains("motion") || !("IntersectionObserver" in window)) return;
    box.classList.add("armed");
    new IntersectionObserver(es => es.forEach(e => {
      if (e.intersectionRatio >= .25) box.classList.add("in");
      else if (!e.isIntersecting) box.classList.remove("in");
    }), { threshold: [0, .25] }).observe(box);
  }

  /* Workflow steps: each one animates when it scrolls into view. */
  function steps() {
    const box = document.querySelector(".hx");
    if (!box || !document.documentElement.classList.contains("motion") || !("IntersectionObserver" in window)) return;
    box.classList.add("armed");
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.intersectionRatio >= .25) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: .25 });
    box.querySelectorAll("li").forEach(s => io.observe(s));
  }

  document.addEventListener("kunash:ready", () => { hero(); walkthrough(); versus(); steps(); });
})();
