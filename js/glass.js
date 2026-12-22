(() => {
  const ctrl = document.querySelector("#walkthrough .cf-ctrl"), text = document.querySelector("#walkthrough .sec-title + p");
  if (ctrl && text) { const row = document.createElement("div"); row.className = "g-tourhead"; text.before(row); row.append(text, ctrl); }

  document.querySelectorAll("section .sec-title").forEach(h => {
    if (h.textContent.includes("any business")) h.closest("section").classList.add("g-flow");
    if (h.textContent.includes("Booking a demo")) h.closest("section").classList.add("g-book");
  });
  const chat = document.getElementById("fchat");
  if (chat) {
    const list = document.createElement("div"); list.className = "faq-list g-pfaq";
    chat.querySelectorAll(".fc-q").forEach((q, i) => {
      const ans = chat.querySelector(`.fc-ans[data-i="${i}"]`);
      list.insertAdjacentHTML("beforeend", `<details class="faq2"><summary><span class="faq-n">0${i + 1}</span><span class="faq-q">${q.textContent.trim()}</span><i class="fa-solid fa-chevron-down"></i></summary><p class="faq-a">${ans.innerHTML}</p></details>`);
    });
    chat.replaceWith(list);
  }
  // FAQ styles: home stays original, contact gets an open list, other pages get cards
  if (!document.getElementById("walkthrough")) {
    const style = document.querySelector(".g-book") ? "g-faqline" : "g-faqcard";
    document.querySelectorAll(".faq-list").forEach(l => l.classList.add(style));
  }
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
    pop.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${name}"><button type="button" aria-label="Close">&times;</button><i class="big ${icon.className}" style="${icon.getAttribute("style")}"></i><h3>${name}</h3><p>${set ? "Connect with Kunash CRM on " + name + "." : "Get in touch with us from the Contact page."}</p><a class="btn btn-primary" href="${a.href}" ${set ? 'target="_blank" rel="noopener noreferrer"' : ""}>${set ? "Open " + name : "Contact us"}</a></div>`;
    document.body.append(pop);
    pop.querySelector("button").focus();
    pop.addEventListener("click", ev => { if (ev.target === pop || ev.target.closest("button")) close(); });
  }, true);
  addEventListener("keydown", e => { if (e.key === "Escape") close(); });
})();

/* header "Book a Demo" opens a short form in an overlay */
(() => {
  let pop, last;
  const close = () => { if (pop) { pop.remove(); pop = null; last.focus(); } };
  window.addEventListener("click", e => {
    const a = e.target.closest('#siteHeader a[href*="book-demo"]');
    if (!a) return;
    e.preventDefault(); e.stopImmediatePropagation(); close(); last = a;
    pop = document.createElement("div"); pop.className = "g-pop";
    pop.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Book a demo"><button type="button" data-x aria-label="Close">&times;</button><h3>Book a Demo</h3><form><label>Name<input name="name" required></label><label>Phone / WhatsApp<input name="phone" type="tel" required></label><label>Preferred date<input name="date" type="date"></label><button class="btn btn-primary" value="wa">Send by WhatsApp</button><button class="btn btn-ghost" value="mail">Send by Email</button></form></div>`;
    document.body.append(pop);
    pop.querySelector("input").focus();
    pop.addEventListener("click", ev => { if (ev.target === pop || ev.target.closest("[data-x]")) close(); });
    pop.querySelector("form").addEventListener("submit", ev => {
      ev.preventDefault();
      const d = new FormData(ev.target), c = window.KUNASH_CONFIG?.contact || (typeof CONFIG !== "undefined" ? CONFIG.contact : {});
      const msg = encodeURIComponent(`Demo request\nName: ${d.get("name")}\nPhone: ${d.get("phone")}\nDate: ${d.get("date") || "-"}`);
      if (ev.submitter.value === "wa") open(`https://wa.me/${c.whatsapp || ""}?text=${msg}`, "_blank", "noopener");
      else location.href = `mailto:${c.email || ""}?subject=Demo%20request&body=${msg}`;
    });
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
