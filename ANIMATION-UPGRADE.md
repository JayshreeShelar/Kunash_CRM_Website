# Kunash CRM: animation upgrade

## Animations added, page by page
**All pages:** 3D glass spheres, rotating rings, cubes, liquid-glass shapes and mesh gradients (a different mix per section);
glowing particles; cursor light and mouse/scroll parallax; 3D card tilt with light reflection, lift and orange glow;
magnetic buttons, arrow movement and focus rings; navbar entrance, hover underline, logo motion, mobile menu open/close;
moving orange gradient on highlighted headline words.

| Page | Added |
|---|---|
| Home | Mouse-tilt 3D dashboard, Three.js glass rings and spheres (desktop), growth widget, "New Lead Added" / "Deal Closed" alerts, KPI count-up, character reveal on "Track Deals.", 4-step glowing node path that fills on scroll, alerts on the product tour, timeline line that fills, before/after reveal |
| Features | 3D icon tiles with flip on hover, screenshot reveal masks and zoom, bars that count up, staggered feature reveals |
| Solutions | Connected floating business icons (wide screens), card tilt on the workflow steps |
| Pricing | 3D plan cards, glowing animated border on Professional, feature ticks popping in, denser particles. Prices unchanged |
| About | Rotating dotted 3D globe with moving arcs, word reveals, staggered "Why choose" icons |
| Contact | Gradient border on the form, field focus motion, floating contact icons, image reveal |
| About-Contact | The new animation layer only; its older styling is kept |

The existing GSAP reveals, counters, charts, marquee, product tour and page wipe are unchanged and still run.

## Files
New: `css/fx3d.css`, `js/fx3d.js`, `js/vendor/three.min.js` (r149, MIT, self-hosted), `js/vendor/three.LICENSE.txt`, this file.

Modified:
- `index.html` and the six `pages/*/index.html`: two lines each (load fx3d.css and fx3d.js)
- `css/glass.css`: one selector, so the hero dashboard can tilt again (it had been set to stay flat)

To switch the upgrade off, remove those two lines from each page.

Your current CSS had turned off decorative bubbles and hero tilt. This upgrade brings both effects back, as the brief asked.

## Test results (headless Chromium)
| Check | Result |
|---|---|
| 7 pages load, no script errors | Pass |
| 29 internal links: files exist | Pass (one missing anchor, see below) |
| Navbar, Get Started, demo video, demo popup, chatbot, solution tabs, mobile menu | Pass |
| Contact and About-Contact forms: empty fields flagged, filled form opens WhatsApp link | Pass |
| Prices identical | Pass |
| No sideways scroll at 390, 768, 1024, 1366, 1920 px | Pass |
| Reduced motion: no new effects, headings and cards visible, Three.js not loaded | Pass |
| Phone: Three.js not loaded | Pass |

## Limitations
- Not tested in Safari, Firefox or on a real phone or laptop. Frame rate and load speed were not measured.
- Three.js adds about 600 KB (uncompressed) to the Home page on desktop only, loaded after the page is ready.
- Forms were checked up to the WhatsApp link being opened; no message was sent. The email button was not exercised.
- Not added: pinned or horizontal-scroll sections (to avoid scroll hijacking), company statistics on About (the site has none), blur-based glass (your current CSS turns blur off).

## Found in the existing site, not changed
- Solutions page: the "Dashboard" chip links to `features/#dashboard`, which does not exist.
- `js/config.js` says the prices are DEMO values.
- About-Contact still shows "(Edit this paragraph with your company introduction.)".
