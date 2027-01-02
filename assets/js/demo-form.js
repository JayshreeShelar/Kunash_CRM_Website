/* Demo / enquiry form logic, shared by the Contact page and the header popup. */
window.KunashDemoForm = (f, pre = "") => {
  const CFG = window.KUNASH_CONFIG, U = window.KunashUtil;
  const $ = id => f.querySelector("#" + pre + id);
  // form
  const sel = $("f-type");
  sel.innerHTML = '<option value="">Select…</option>' + CFG.businessTypes.map(t => `<option>${t}</option>`).join("");
  const plan = new URLSearchParams(location.search).get("plan");
  if (plan) $("f-msg").value = "I would like to enquire about the " + plan.charAt(0).toUpperCase() + plan.slice(1) + " plan.";
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  $("f-date").min = today;

  const rules = {
    "f-name": v => v.trim().length >= 2 || "Please enter your full name.",
    "f-company": v => v.trim().length >= 2 || "Please enter your company name.",
    "f-email": v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || "Enter a valid business email.",
    "f-phone": v => /^[+()\d\s-]{7,18}$/.test(v) && v.replace(/\D/g, "").length >= 7 || "Enter a valid phone number.",
    "f-type": v => !!v || "Please choose a business type.",
    "f-date": v => (!!v && v >= today) || "Choose today or a future date.",
    "f-time": v => !!v || "Please choose a preferred time."
  };
  const check = id => { const el = $(id), r = rules[id](el.value), err = el.parentElement.querySelector(".err"); el.classList.toggle("invalid", r !== true); err.textContent = r === true ? "" : r; return r === true; };
  Object.keys(rules).forEach(id => $(id).addEventListener("blur", () => check(id)));

  let via = "mail";
  f.querySelectorAll("button[type=submit]").forEach(b => b.addEventListener("click", () => (via = b.dataset.via)));
  f.addEventListener("submit", e => {
    e.preventDefault();
    const ok = Object.keys(rules).map(check).every(Boolean);
    if (!ok) { f.querySelector(".invalid")?.focus(); return; }
    const d = new Date($("f-date").value + "T" + $("f-time").value).toLocaleString();
    const body = `Demo / enquiry request\n\nName: ${$("f-name").value}\nCompany: ${$("f-company").value}\nEmail: ${$("f-email").value}\nPhone/WhatsApp: ${$("f-phone").value}\nBusiness type: ${sel.value}\nPreferred date & time: ${d}\nMessage: ${$("f-msg").value || "-"}`;
    const href = via === "wa" ? U.waLink(body) : U.mailLink("Lead Generation CRM demo request – " + $("f-company").value, body);
    const ok_ = $("form-ok");
    ok_.classList.remove("hidden");
    if (!href) {
      ok_.className = ok_.className.replace("bg-green-50 border-green-200 text-green-800", "bg-amber-50 border-amber-200 text-amber-800");
      ok_.textContent = `Your details are valid, but the ${via === "wa" ? "WhatsApp number" : "email address"} has not been set in js/config.js yet, so nothing was sent.`;
      return;
    }
    ok_.textContent = `Thank you, ${$("f-name").value.split(" ")[0]}! Your ${via === "wa" ? "WhatsApp" : "email"} app is opening with your details. Please press send to complete your request.`;
    window.open(href, via === "wa" ? "_blank" : "_self", "noopener");
  });
};
