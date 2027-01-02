/* Contact: contact list, quick links, validated demo form (mailto / WhatsApp). */
document.addEventListener("kunash:ready", () => {
  const CFG = window.KUNASH_CONFIG, U = window.KunashUtil, c = CFG.contact;
  const $ = id => document.getElementById(id);

  // contact info
  const line = (icon, label, val, href) => `<li class="flex gap-3 items-start"><span class="icon-grad !w-9 !h-9 !rounded-xl shrink-0"><i class="${icon}"></i></span><div><p class="font-semibold">${label}</p>${val ? `<a class="text-gray-600 hover:text-orange-600" href="${href}">${val}</a>` : '<p class="text-gray-400">To be added in js/config.js</p>'}</div></li>`;
  $("contact-list").innerHTML =
    line("fa-solid fa-envelope", "Email", c.email, "mailto:" + c.email) +
    line("fa-solid fa-phone", "Phone", c.phone, "tel:" + c.phone) +
    line("fa-brands fa-whatsapp", "WhatsApp", c.whatsapp, "https://wa.me/" + c.whatsapp) +
    (c.address ? `<li class="flex gap-3"><span class="icon-grad !w-9 !h-9 !rounded-xl shrink-0"><i class="fa-solid fa-location-dot"></i></span><div><p class="font-semibold">Address</p><p class="text-gray-600">${c.address}</p></div></li>` : "") +
    (c.hours ? `<li class="flex gap-3"><span class="icon-grad !w-9 !h-9 !rounded-xl shrink-0"><i class="fa-solid fa-clock"></i></span><div><p class="font-semibold">Hours</p><p class="text-gray-600">${c.hours}</p></div></li>` : "");

  // quick links
  const setLink = (id, href, missing) => { const a = $(id); if (href) { a.href = href; if (href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener noreferrer"; } } else { a.href = "#"; a.addEventListener("click", e => { e.preventDefault(); alert(missing); }); } };
  setLink("qc-mail", U.mailLink("Lead Generation CRM enquiry", "Hello, I would like to know more about Lead Generation CRM."), "Email address not set yet. Add it in js/config.js.");
  setLink("qc-wa", U.waLink("Hello, I would like to know more about Lead Generation CRM."), "WhatsApp number not set yet. Add it in js/config.js.");
  setLink("qc-call", U.telLink(), "Phone number not set yet. Add it in js/config.js.");

  window.KunashDemoForm(document.getElementById("demo-form"));
});
