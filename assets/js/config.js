/* ============================================================
   Lead Generation CRM – central configuration.
   Edit values here; every page, the footer, chatbot, social
   links and forms read from this single file.
   Leave a value empty ("") to hide that item / mark it "To be confirmed".
   ============================================================ */
window.KUNASH_CONFIG = {
  brand: { name: "Lead Generation CRM", company: "Kunash Media", tagline: "Manage Leads. Track Deals. Grow Your Business." },

  contact: {
    email: "shelarjayshree635@gmail.com",
    phone: "+918830532500",
    whatsapp: "918830532500",
    address: "",          // optional office address
    hours: ""             // optional, e.g. "Mon–Sat, 10:00–18:00 IST"
  },

  // Paste your real profile links here. Empty = the icon opens a search for "Kunash Media" on that site.
  social: {
    whatsapp: "",
    instagram: "",
    facebook: "",
    linkedin: "",
    phone: "",
    email: ""       // auto-built from contact.email if empty
  },

  // Optional: link to an interactive/video demo. Empty = built-in product walkthrough.
  demoVideoUrl: "",

  // Screenshots shown across the site. Each path is an image file.
  // Placeholders are generated SVG mockups. To use your real screenshots, drop PNG/JPG/WebP files
  // into assets/screenshots/ and change the path here, e.g. deals: "assets/screenshots/deals.png".
  // Demo video shown in the "View Demo" overlay. Replace the file with your own recording, or set
  // embedUrl to a YouTube/Vimeo embed link (e.g. "https://www.youtube.com/embed/VIDEO_ID").
  demo: { video: "assets/video/kunash-crm-demo.mp4", poster: "assets/video/demo-poster.jpg", embedUrl: "" },

  // Sign in / Sign up. Put your real CRM login page URL in loginUrl and the Sign in form will send people there.
  app: { loginUrl: "", signupUrl: "" },

  screenshots: {
    dashboard: "assets/screenshots/dashboard.svg",
    "lead-registration": "assets/screenshots/lead-registration.svg",
    "contacted-leads": "assets/screenshots/contacted-leads.svg",
    deals: "assets/screenshots/deals.svg",
    "closed-won": "assets/screenshots/closed-won.svg",
    "activities-log": "assets/screenshots/activities-log.svg",
    "create-invoice": "assets/screenshots/create-invoice.svg",
    "staff-management": "assets/screenshots/staff-management.svg",
    settings: "assets/screenshots/settings.svg",
    "invoice-format": "assets/screenshots/invoice-format.svg",
    "sales-analytics": "assets/screenshots/sales-analytics.svg"
  },

  // Editable plan content. Prices intentionally blank – fill in when decided.
  // NOTE: the prices below are DEMO values for presentation. Replace them with your real prices.
  plans: [
    { id: "starter",      name: "Starter",      price: "₹999", period: "month", blurb: "For small teams starting to organise their sales pipeline." },
    { id: "professional", name: "Professional", price: "₹2,499", period: "month", blurb: "For growing teams that need deeper follow-up and deal tracking.", featured: true },
    { id: "enterprise",   name: "Enterprise",   price: "Custom", period: "", blurb: "For larger organisations with custom requirements." }
  ],
  priceFallbackText: "Contact us for pricing",

  // DEMO prices (₹ per month) and features: replace with real ones. Plan = [name, price, number of features included].
  projects: [
    { id: "accounting", name: "Accounting", icon: "fa-calculator", color: "c-or", blurb: "Invoices, expenses and GST records.",
      features: ["GST invoicing", "Expense tracking", "Financial reports", "Multi-user access"],
      plans: [["Standard", "499", 2], ["Premium", "999", 3], ["Business", "1,999", 4]] },
    { id: "hrms", name: "HRMS", icon: "fa-users", color: "c-bl", blurb: "Staff, attendance and payroll.",
      features: ["Employee records", "Attendance and leave", "Payroll", "Performance reviews"],
      plans: [["Standard", "799", 2], ["Premium", "1,499", 3], ["Business", "2,999", 4]] },
    { id: "dm-crm", name: "DM-CRM", icon: "fa-bullhorn", color: "c-nv", blurb: "Marketing leads and campaigns.",
      features: ["Lead management", "Campaign tracking", "Client reports", "Team access"],
      plans: [["Standard", "999", 2], ["Premium", "1,999", 3], ["Business", "3,999", 4]] },
    { id: "lead-scraper", name: "Lead Scraper", icon: "fa-magnifying-glass", color: "c-am", blurb: "Find and export business leads.",
      features: ["Lead search", "CSV export", "Duplicate removal", "CRM sync"],
      plans: [["Standard", "699", 2], ["Premium", "1,299", 3], ["Business", "2,499", 4]] },
  ],

  businessTypes: ["Sales team", "Agency", "Consultancy firm", "Growing company", "Other"]
};
