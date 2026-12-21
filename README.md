# Kunash CRM website (premium redesign)

HTML + Tailwind CSS + vanilla JS. No external requests: fonts, Font Awesome and compiled Tailwind are bundled.

## Run
Components load with fetch, so use a local server (file:// will not work):
    python3 -m http.server 8000     (then open http://localhost:8000)
or `npx serve .` / VS Code Live Server.

## Edit in one place: js/config.js
- contact: email, phone, WhatsApp, address (empty = "add in config", nothing invented)
- social: Instagram / Facebook / LinkedIn / YouTube URLs (empty icons link to the Contact page)
- plans: price + period per plan (empty = "Contact us for pricing")
- screenshots: image path for every CRM screen

## Replace placeholder screens with real screenshots
Current images are generated 16:10 mockups with sample data (assets/screenshots/*.svg).
Save your real screenshots (16:10 PNG/WebP) in assets/screenshots/ and change the path in
js/config.js -> screenshots. Every page picks them up automatically.

## Tailwind
Only needed if you add new Tailwind classes:  npm install && npm run build:css  (outputs css/tailwind.css)

## Logo
assets/logo/kunash-media-logo.png (transparent, from your supplied file); original kept as *-original.png.

## Motion system (light theme)

- GSAP 3 + ScrollTrigger are self-hosted in `js/vendor/` (no CDN needed).
- `js/animations.js` is declarative. Add data-attributes to markup: `data-split`, `data-rise`, `data-clip`, `data-pxy`, `data-count`, `data-glow`, `data-story` (sticky storytelling), `data-stack` (stacking cards), `data-hscroll` (pinned horizontal scroller), `data-seq` (sequential workflow).
- `js/dashboard.js` + `css/dashboard.css` render the live sample-data dashboard and chart cards (sample figures only).
- The theme is strictly light (white, ivory, orange gradients). Reduced-motion users get a static, fully visible page.
- Serve over HTTP (e.g. `python3 -m http.server`) because header/footer components are fetched at runtime.
- Contact details, social URLs and plan prices are intentionally blank in `js/config.js`; fill them in there.
- Screens are generated mockups; replace via the `screenshots` map in `js/config.js`.

## Demo video, Sign in / Sign up
- "View Demo" buttons (`data-open-demo`) open an overlay player. The video is `assets/video/kunash-crm-demo.mp4` (generated from the sample screens). Replace it with your own recording, or set `demo.embedUrl` (YouTube/Vimeo embed) in `js/config.js`.
- Header Sign in / Sign up open an overlay (`js/modals.js`). Set `app.loginUrl` (and optionally `app.signupUrl`) in `js/config.js` so Sign in goes to your real CRM login; there is no backend in this website. Sign up sends a request by email / WhatsApp using the contact details in the config.
- Features and Solutions have dropdown menus (defined in `js/main.js`, `MENUS`).
- Heading font: Bricolage Grotesque (self-hosted in `assets/fonts/`).
