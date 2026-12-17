# Atelier Dhawi — Web

Static, self-contained HTML for the Atelier Dhawi (أتيليه ضاوي) luxury oud brand. No build step, no bundler.

## Pages
| File | What |
|------|------|
| `landing.html` | Brand landing page |
| `app.html` | Mobile app UI mockup (3 phone screens) |
| `security-kit.html` | Pre-launch security checklist (27 checks) |
| `hero3d.html` | 3D particle hero (Three.js) — Arabic wordmark «ضاوي» in gold dust |

## Preview
- Serve the folder: `python3 -m http.server -d dhawi-web 8000` (images are relative to `img/`; keep it beside the HTML).

## Conventions
- Arabic-primary: `dir="rtl" lang="ar"`; Arabic-Indic numerals in UI.
- One self-contained file per page. External resources: Google Fonts only (Aref Ruqaa, Amiri, Tajawal, Cormorant Garamond); everything else inline.
- Colors as CSS variables on `:root`; dark is the default theme; `body` has an explicit background.
- Keep the `Content-Security-Policy` + `referrer` meta already in each `<head>`.
- Every `<img>` needs Arabic `alt` + explicit width/height; respect `prefers-reduced-motion`; AA contrast.
- Do NOT invent phone numbers or addresses — CTAs link to `#` until a real `wa.me` number is given.

## References
| Need | File |
|------|------|
| Brand, products, prices, palette, fonts | `BRAND-BRIEF.md` |

## Commit Attribution
```
Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01WRcxsZ6qcRFKf9fPZW8NAD
```
