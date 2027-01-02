(() => {
  const ctrl = document.querySelector("#walkthrough .cf-ctrl"), text = document.querySelector("#walkthrough .sec-title + p");
  if (ctrl && text) { const row = document.createElement("div"); row.className = "g-tourhead"; text.before(row); row.append(text, ctrl); }

  document.querySelectorAll("section .sec-title").forEach(h => {
    if (h.textContent.includes("any business")) h.closest("section").classList.add("g-flow");
    if (h.textContent.includes("Booking a demo")) h.closest("section").classList.add("g-book");
  });
  document.querySelectorAll("main img, section img").forEach(i => {
    if (!i.closest(".frame, a, button, .ct-art, .ab-shot, .ab-art") && !i.src.includes("/logo/")) i.classList.add("g-img");
  });

  let pop, last;
  const close = () => { if (pop) { pop.remove(); pop = null; last.focus(); } };
  window.addEventListener("click", e => {
    const a = e.target.closest("a.soc, #connect-map a.nd");
    if (!a || /^(https?:|mailto:|tel:)/.test(a.getAttribute("href"))) return; // real links open normally
    e.preventDefault(); e.stopImmediatePropagation();
    close(); last = a;
    const name = a.getAttribute("aria-label"), icon = a.querySelector("i");
    const set = /^(https?:|mailto:|tel:)/.test(a.getAttribute("href"));
    pop = document.createElement("div"); pop.className = "g-pop";
    pop.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${name}"><button type="button" aria-label="Close">&times;</button><i class="big ${icon.className}" style="${icon.getAttribute("style")}"></i><h3>${name}</h3><p>${set ? "Connect with Lead Generation CRM on " + name + "." : "Get in touch with us from the Contact page."}</p><a class="btn btn-primary" href="${a.href}" ${set ? 'target="_blank" rel="noopener noreferrer"' : ""}>${set ? "Open " + name : "Contact us"}</a></div>`;
    document.body.append(pop);
    pop.querySelector("button").focus();
    pop.addEventListener("click", ev => { if (ev.target === pop || ev.target.closest("button")) close(); });
  }, true);
  addEventListener("keydown", e => { if (e.key === "Escape") close(); });
})();

/* header "Book a Demo" opens the Contact page form in an overlay */
(() => {
  let pop, last, card;
  const close = () => { if (pop) { pop.remove(); pop = null; document.documentElement.classList.remove("modal-open"); last.focus(); } };
  const load = () => card ||= fetch(window.KunashUtil.ROOT + "pages/contact/contact.html")
    .then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(t => new DOMParser().parseFromString(t, "text/html").getElementById("book-demo"));
  window.addEventListener("click", async e => {
    const a = e.target.closest('#siteHeader a[href*="book-demo"]');
    if (!a) return;
    e.preventDefault(); e.stopImmediatePropagation(); close(); last = a;
    let src;
    try { src = await load(); } catch { location.href = a.href; return; }
    close();
    const box = src.cloneNode(true);
    ["id", "data-rise", "data-self"].forEach(n => box.removeAttribute(n));
    box.classList.add("demo-pop", "relative");
    box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Book a demo");
    box.setAttribute("data-lenis-prevent", "");
    // own ids, so the popup never clashes with the form already on the Contact page
    box.querySelectorAll("[id]:not(form)").forEach(n => (n.id = "pop-" + n.id));
    box.querySelectorAll("label[for]").forEach(n => (n.htmlFor = "pop-" + n.htmlFor));
    box.insertAdjacentHTML("afterbegin", '<button type="button" data-x aria-label="Close" class="absolute right-5 top-4 text-2xl">&times;</button>');
    pop = document.createElement("div"); pop.className = "g-pop"; pop.append(box);
    document.body.append(pop); document.documentElement.classList.add("modal-open");
    window.KunashDemoForm(box.querySelector("form"), "pop-");
    box.querySelector("input").focus();
    pop.addEventListener("click", ev => { if (ev.target === pop || ev.target.closest("[data-x]")) close(); });
  }, true);
  addEventListener("keydown", e => { if (e.key === "Escape") close(); });
})();

/* Contact page: "Book a demo" links land with the form at the top of the screen */
(() => {
  const form = document.getElementById("book-demo");
  if (!form || location.hash !== "#book-demo") return;
  const go = () => {
    const y = form.getBoundingClientRect().top + scrollY - 110;
    if (Math.abs(y - scrollY) < 8) return;
    const l = window.lenis || window.__lenis;
    l && l.scrollTo ? l.scrollTo(y, { immediate: true }) : window.scrollTo(0, y);
  };
  [400, 1000, 1800, 2800].forEach(t => setTimeout(go, t));
})();
