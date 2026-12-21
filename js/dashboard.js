/* Live CRM dashboard + analytics card (HTML/SVG, so charts can animate).
   All figures are SAMPLE data for presentation – replace with real screenshots when ready. */
(function () {
  let uid = 0;
  const C = 251.33; // donut circumference (r = 40)
  const ROOT = document.documentElement.dataset.root || "./";
  const AREA = [20, 34, 30, 48, 44, 62, 58, 80, 74, 96];
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"];

  function linePath(vals, w, h, max) {
    const pts = vals.map((v, i) => [i * w / (vals.length - 1), h - v / max * h]);
    return { pts, d: "M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L") };
  }
  function areaSVG(id) {
    const W = 400, H = 150, L = linePath(AREA, W, H, 110), last = L.pts[L.pts.length - 3];
    const grid = [0, 1, 2, 3].map(i => `<line x1="0" x2="${W}" y1="${i * H / 3}" y2="${i * H / 3}" stroke="#eef0f4" stroke-dasharray="4 5"/>`).join("");
    const lab = MONTHS.map((m, i) => `<text x="${i * W / 9}" y="${H + 18}" font-size="10" fill="#6b7280" text-anchor="middle" font-weight="500">${m}</text>`).join("");
    return `<svg viewBox="0 -6 ${W} ${H + 30}" aria-hidden="true"><defs><linearGradient id="ga${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f97316" stop-opacity=".3"/><stop offset="1" stop-color="#f97316" stop-opacity="0"/></linearGradient></defs>${grid}
      <path class="c-area" d="${L.d} L${W} ${H} L0 ${H} Z" fill="url(#ga${id})"/>
      <path class="c-line" pathLength="1" stroke-dasharray="1" d="${L.d}" fill="none" stroke="#f97316" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle class="c-dot" cx="${last[0]}" cy="${last[1]}" r="6" fill="#fff" stroke="#f97316" stroke-width="3"/>${lab}</svg>`;
  }
  function donutSVG() {
    const parts = [[40, "#f97316"], [28, "#fdba74"], [20, "#6366f1"], [12, "#10b981"]];
    let start = 0;
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="none" stroke="#f1f2f6" stroke-width="13"/>` + parts.map(([v, c]) => {
      const len = v / 100 * C - 3, s = `<circle class="c-seg" cx="50" cy="50" r="40" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round" stroke-dasharray="${len.toFixed(1)} ${(C - len).toFixed(1)}" data-d="${len.toFixed(1)} ${(C - len).toFixed(1)}" stroke-dashoffset="${(-start / 100 * C).toFixed(1)}"/>`;
      start += v; return s;
    }).join("") + "</svg>";
  }
  function dashboard(el) {
    const id = ++uid;
    const nav = [["fa-table-cells-large", "Dashboard"], ["fa-user-plus", "Lead Registration"], ["fa-phone-volume", "Contacted Leads"], ["fa-handshake", "Deals"], ["fa-trophy", "Closed Won"], ["fa-clock-rotate-left", "Activities Log"], ["fa-file-invoice", "Create Invoice"], ["fa-users-gear", "Staff Management"], ["fa-gear", "Settings"]];
    const kp = [["Total Leads", "1,250", "+12%", "#fff7ed", "#f97316"], ["Deals", "248", "+18%", "#eef2ff", "#6366f1"], ["Closed Won", "142", "+20%", "#ecfdf5", "#10b981"]];
    const acts = [["AM", "#f97316", "Aarav Mehta", "New lead registered", "2 min ago"], ["IK", "#6366f1", "Isha Kapoor", "Follow-up call logged", "18 min ago"], ["RD", "#10b981", "Rohan Desai", "Deal moved to Closed Won", "1 hr ago"]];
    el.innerHTML = `<div class="ld" role="img" aria-label="Kunash CRM dashboard preview with sample data"><div class="ld-in">
      <aside class="ld-side"><div class="ld-brand"><img src="${ROOT}assets/logo/kunash-mark.png" alt=""><div><b>KUNASH</b><small>CRM</small></div></div>
        ${nav.map((n, i) => `<div class="ld-nav${i === 0 ? " on" : ""}${n[1] === "Settings" ? " gap" : ""}"><i class="fa-solid ${n[0]}"></i>${n[1]}</div>`).join("")}</aside>
      <section class="ld-main">
        <header class="ld-head"><h4>Dashboard</h4><div style="display:flex;align-items:center"><span class="ld-pill"><i class="fa-solid fa-magnifying-glass"></i>Search…</span><span class="ld-user"><i>KC</i>Admin</span></div></header>
        <div class="ld-kpis">${kp.map(k => `<div class="ld-card ld-kpi"><span class="ld-ico" style="background:${k[3]};color:${k[4]}"><i class="fa-solid fa-circle"></i></span><div><small>${k[0]}</small><strong>${k[1]}</strong><span class="ld-up">↑ ${k[2]}</span></div></div>`).join("")}</div>
        <div class="ld-row"><div class="ld-card ld-chart"><h5>Sales Overview <em>This Month</em></h5>${areaSVG(id)}</div>
          <div class="ld-card"><h5>Lead Pipeline</h5><div class="ld-donut">${donutSVG()}<div class="ld-legend"><span style="--c:#f97316">New</span><span style="--c:#fdba74">Contacted</span><span style="--c:#6366f1">Deals</span><span style="--c:#10b981">Closed</span></div></div></div></div>
        <div class="ld-card ld-acts">${acts.map(a => `<div class="ld-act"><i style="background:${a[1]}">${a[0]}</i><b>${a[2]}</b><span>${a[3]}</span><time>${a[4]}</time></div>`).join("")}</div>
      </section></div></div>`;
  }
  function chartCard(el) {
    const id = ++uid, W = 400, H = 160, bars = [30, 44, 38, 60, 52, 74, 66, 90, 80, 104], max = 120;
    const bw = 26, gap = (W - bars.length * bw) / (bars.length - 1);
    const bs = bars.map((v, i) => `<rect class="c-bar" x="${(i * (bw + gap)).toFixed(1)}" y="${H - v / max * H}" width="${bw}" height="${v / max * H}" rx="7" fill="${i === 9 ? "url(#gb" + id + ")" : "#fed7aa"}"/>`).join("");
    const L = linePath([22, 30, 28, 44, 40, 58, 54, 76, 70, 92], W - bw, H, max);
    const line = `<g transform="translate(${bw / 2} 0)"><path class="c-line" pathLength="1" stroke-dasharray="1" d="${L.d}" fill="none" stroke="#6366f1" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    const lab = MONTHS.map((m, i) => `<text x="${i * (bw + gap) + bw / 2}" y="${H + 18}" font-size="10" fill="#6b7280" text-anchor="middle">${m}</text>`).join("");
    el.innerHTML = `<div class="lc" role="img" aria-label="Sales analytics preview chart with sample data"><div class="lc-in">
      <h5>Sales Overview <em>Sample data</em></h5><p>Monthly closed won and lead trend</p>
      <div class="lc-grid"><svg viewBox="0 0 ${W} ${H + 26}" aria-hidden="true"><defs><linearGradient id="gb${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fb923c"/><stop offset="1" stop-color="#ea580c"/></linearGradient></defs>${bs}${line}${lab}</svg>
      <div class="lc-mini"><div class="ld-card" style="padding:.8em 1em"><small>Pipeline</small>${donutSVG().replace("<svg ", '<svg style="width:5.2em;height:5.2em;transform:rotate(-90deg);margin-top:.3em" ')}</div></div></div></div></div>`;
  }
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-dashboard]").forEach(dashboard);
    document.querySelectorAll("[data-chartcard]").forEach(chartCard);
  });
})();
