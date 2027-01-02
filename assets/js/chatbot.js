/* Predefined FAQ chatbot – no live AI, answers are static. Edit FAQ below. */
(function () {
  const ROOT = document.documentElement.dataset.root || "./";
  const CFG = window.KUNASH_CONFIG;
  const demoUrl = ROOT + "pages/contact/contact.html#book-demo", contactUrl = ROOT + "pages/contact/contact.html#contact", pricingUrl = ROOT + "pages/pricing/pricing.html", featuresUrl = ROOT + "pages/features/features.html";
  const L = (t, u) => `<a class="underline font-semibold text-orange-600" href="${u}">${t}</a>`;
  const CTA = (t, u) => `<br><a class="kb-cta" href="${u}">${t} <i class="fa-solid fa-arrow-right"></i></a>`;

  const FAQ = [
    { q: "What is the Dashboard used for?", k: ["dashboard"], a: "The Dashboard shows lead counts, follow-ups, a follow-up calendar and lead charts for quick monitoring." },
    { q: "What does Business Summary show?", k: ["business summary", "summary", "won value"], a: "It shows key sales figures such as new leads, deals created, won value and lost leads for a selected period." },
    { q: "What can I do in the All Leads module?", k: ["all leads", "add lead", "edit lead", "delete lead", "source", "priority"], a: "You can add, view, edit and delete leads, and record details such as source, status and priority." },
    { q: "Can I add many leads at once?", k: ["many leads", "bulk upload", "import", "excel", "at once"], a: "Yes. A bulk upload option is available." },
    { q: "What is the Lead Follow-ups module used for?", k: ["follow-up", "follow up", "followup", "contacted"], a: "It is used to manage contacted leads, set follow-up dates and mark follow-ups as done." },
    { q: "How will I know about pending follow-ups?", k: ["pending", "notification", "bell"], a: "The notification bell and the Dashboard show the pending follow-ups." },
    { q: "Can I contact leads from the CRM?", k: ["contact leads", "email", "whatsapp"], a: "Yes. You can send bulk emails and open WhatsApp messages for leads." },
    { q: "What is the Sales Pipeline used for?", k: ["pipeline", "convert", "deal stage"], a: "It is used to convert leads into deals, update deal stages and mark deals as won or lost." },
    { q: "What can I see in Won Deals?", k: ["won deals", "won"], a: "You can review the deals that have been closed as won and start an invoice from them." },
    { q: "What invoice options are available?", k: ["invoice", "gst", "pdf", "template", "billing"], a: "You can choose from five templates, add GST and payment details, and print the invoice or save it as a PDF." },
    { q: "What can I manage in Team Workload?", k: ["workload", "assign", "transfer"], a: "You can see the workload of each staff member, assign several leads at once and transfer open leads from one person to another." },
    { q: "What can I manage in Users & Roles?", k: ["users", "roles", "staff", "access", "who can see"], a: "You can create users and roles and control their access." },
    { q: "Which permissions can be given to a role?", k: ["permission", "approve"], a: "View, Create, Edit, Delete and Approve permissions can be set for each module." },
    { q: "What is available in the Detailed Reports module?", k: ["report", "statistics", "download"], a: "You can view lead and sales statistics and download reports." },
    { q: "What is Activity History used for?", k: ["activity", "history", "log"], a: "It keeps a record of actions taken on leads and deals." },
    { q: "What are the CRM modules?", k: ["module", "available", "features", "feature"], a: "The modules are Dashboard, Business Summary, All Leads, Lead Follow-ups, Sales Pipeline, Won Deals, Invoices, Team Workload, Users & Roles, Detailed Reports, Activity History." },
    { q: "What is Lead Generation CRM?", k: ["what is kunash", "lead generation crm", "about"], a: `Lead Generation CRM is a customer relationship management tool from ${CFG.brand.company} that helps teams capture leads, follow up, manage deals and keep a log of activities in one place.` },
    { q: "What is CRM used for?", k: ["crm used", "what is crm", "purpose", "why crm"], a: "A CRM keeps your leads, conversations and deals organised in one system so your team always knows who to contact next and where each opportunity stands." },
    { q: "What are the deal stages?", k: ["stage", "stages", "win chance", "percent"], a: "A deal moves through Qualification (10%), Site Visit (30%), Proposal (50%) and Negotiation (75%), then ends as Won Deals or Lost." },
    { q: "Can the same customer be entered twice?", k: ["duplicate", "twice", "same mobile", "same email"], a: "No. The CRM blocks a duplicate mobile number or email and shows the existing lead number." },
    { q: "Do I get follow-up reminders?", k: ["reminder", "follow-up", "followup", "email", "calendar"], a: "Yes. A follow-up calendar shows what is due, and an optional morning email lists each person’s follow-ups due today or overdue." },
    { q: "What happens to a lost lead?", k: ["lost", "reopen", "reason"], a: "A reason is always recorded. A lost lead or deal can be reopened later instead of starting again." },
    { q: "How is Lead Generation CRM different?", k: ["different","unique","special","why","better","compare"], a: "Every deal stage shows a win chance, duplicate customers are blocked, each lead keeps a full journey, and a daily email lists your follow-ups. Lost leads keep a reason and can be reopened, and staff see only their own leads while owners see everything." },
    { q: "What are the benefits?", k: ["benefit","benefits","advantage","gain","fayda","help"], a: "You miss fewer follow-ups, avoid duplicate calls, keep customer history even when staff change, and get Detailed Reports that show leads, deals and why deals are lost." },
    { q: "How are deals managed?", k: ["deal", "closed won", "won", "pipeline"], a: "Qualified opportunities are tracked in Sales Pipeline. When a deal is successful it is recorded under Won Deals." },
    { q: "What are the pricing plans?", k: ["price", "pricing", "plan", "cost", "starter", "enterprise", "professional"], a: `There are three plans: Starter, Professional and Enterprise. Pricing is shared on enquiry — ${L("see the plans", pricingUrl)} or ${L("contact sales", contactUrl)}.` },
    { q: "Can I book a product demo?", k: ["demo", "book", "trial"], a: `Absolutely — share your preferred date and time and we will set it up.` + CTA("Book a demo", demoUrl) },
    { q: "How can I contact sales?", k: ["contact", "sales", "phone", "email", "whatsapp", "call"], a: `You can reach the team by email, WhatsApp or callback request from the ${L("Contact section", contactUrl)}.` },
    { q: "Which businesses can use it?", k: ["business", "industry", "who can", "agency", "consult", "company"], a: "Sales teams, agencies, consultancy firms and growing companies that want a structured way to manage leads and deals." }
  ];
  const fallback = `I don't have an answer for that yet. Please ${L("contact our team", contactUrl)} or ${L("book a demo", demoUrl)}.`;

  const $ = id => document.getElementById(id);
  const log = $("kb-log"), panel = $("kb-panel"), chips = $("kb-chips");
  if (!log) return;
  let greeted = false;

  const add = (html, who) => { const d = document.createElement("div"); d.className = "kb-msg " + (who === "u" ? "kb-user" : "kb-bot"); d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };
  const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const match = t => { t = t.toLowerCase(); let best = null, score = 0; FAQ.forEach(f => { const s = f.k.filter(k => t.includes(k)).length + (t === f.q.toLowerCase() ? 5 : 0); if (s > score) { score = s; best = f; } }); return best; };

  function ask(text) {
    add(esc(text), "u");
    const t = add('<span class="typing"><span></span><span></span><span></span></span>');
    const f = match(text);
    setTimeout(() => { t.innerHTML = f ? f.a : fallback; log.scrollTop = log.scrollHeight; }, 700 + Math.random() * 400);
  }
  chips.innerHTML = FAQ.map(f => `<button type="button" class="kb-chip whitespace-nowrap">${f.q}</button>`).join("");
  chips.addEventListener("click", e => { const b = e.target.closest(".kb-chip"); if (b) ask(b.textContent); });

  function toggle(open) {
    panel.classList.toggle("open", open);
    if (open && !greeted) { greeted = true; add(`Hi! I'm the Lead Generation CRM FAQ assistant. Pick a question below or type your own. I give predefined answers — I'm not connected to a live AI.`); }
  }
  $("kb-launcher").addEventListener("click", () => toggle(!panel.classList.contains("open")));
  $("kb-close").addEventListener("click", () => toggle(false));
  $("kb-form").addEventListener("submit", e => { e.preventDefault(); const v = $("kb-input").value.trim(); if (!v) return; $("kb-input").value = ""; ask(v); });
  document.querySelectorAll("[data-open-chat]").forEach(b => b.addEventListener("click", () => toggle(true)));
})();

/* FAQs overlay */
(function () {
  const box = document.getElementById("faq-overlay"), btn = document.getElementById("faq-launcher");
  if (!box) return;
  // topic buttons + scrolling list, built from the headings in components/chatbot.html
  const panel = box.querySelector(".faq-box"), tabs = document.createElement("div"), body = document.createElement("div"), groups = [];
  tabs.className = "faq-tabs"; body.className = "faq-body";
  panel.querySelectorAll(":scope > h3, :scope > details").forEach(n => {
    if (n.tagName === "H3") groups.push({ name: n.textContent, el: document.createElement("div") });
    else groups[groups.length - 1].el.append(n);
    if (n.tagName === "H3") n.remove();
  });
  const show = i => {
    groups.forEach((g, k) => { g.el.hidden = k !== i; tabs.children[k].setAttribute("aria-pressed", k === i); });
    body.scrollTop = 0;
  };
  groups.forEach((g, i) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = g.name; b.onclick = () => show(i);
    tabs.append(b); body.append(g.el);
  });
  panel.append(tabs, body); show(0);
  const set = on => { box.hidden = !on; document.documentElement.classList.toggle("modal-open", on); (on ? document.getElementById("faq-close") : btn).focus(); };
  btn.addEventListener("click", () => { document.getElementById("kb-panel").classList.remove("open"); set(true); });
  box.addEventListener("click", e => { if (e.target === box || e.target.closest("#faq-close, a, [data-open-demo]")) set(false); }, true);
  addEventListener("keydown", e => { if (e.key === "Escape" && !box.hidden) set(false); });
})();
