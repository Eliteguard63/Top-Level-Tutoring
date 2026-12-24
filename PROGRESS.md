# Project progress

## Repository baseline

Phase 2A is implemented locally on `website-redesign`. Local `main` and `pre-redesign-backup` remain at `c72b317`. The `pre-visual-redesign` tag points to `c1f1f66`. The `phase-2-approved` tag preserves the owner-approved Phase 2 at `8de8c12`. No push, deployment or merge was performed. The original [audit](WEBSITE_AUDIT.md) remains untracked.

The site uses React 18, Create React App, Tailwind CSS and Framer Motion. Run `npm start` for the preview at http://localhost:3000. The React app and standalone scheduling, confirmation and privacy pages share `public/stem.css`.

## Completed

- `0945bfb` unified pricing at $50 per hour, updated inquiry and confirmation copy, and added format preference to all four Formspree paths.
- `48ed992` added submission locks, error handling and retries with retained input. Removed duplicate initial Pixel PageViews and gated Leads on confirmed submissions. Fixed parent and student Back navigation and quiz completion progress.
- `f9d856a` excluded local environment settings while preserving example files. Google Reviews and the optional readiness quiz remain in place.
- `c9adf92` fixed the development proxy. The apex host returned a 307 to the www host, where the browser lacked cross-origin permission. Proxying directly to www keeps the request same-origin. Unavailable reviews link to Google's verified listing URL. Removed the hardcoded rating.
- `e3f8cd5` added shared React business data in `src/business.js`, founder-led About copy, and one four-level questionnaire for both roles. All four forms submit level and format and require guardian confirmation for K–8. The standalone scheduling HTML mirrors the choices and price, checked by tests.
- `9a83f7a` ported the three Canvas models and extracted Arie's original JPEG. The local prototype is ignored and excluded from the build.
- `05997ee` implemented the Immersive STEM homepage, subject explorer, live reviews, questionnaires and optional quiz. Continue opens contact fields. Section jumps no longer record extra PageViews. The overview video loads on demand. Removed the broad Tailwind safelist.
- `32c0d89` applied the shared styles to standalone pages and removed their external CSS dependencies.
- Phase 2A expanded desktop sizing while keeping the inquiry form under 624px on desktop. The hero and carousel share a single reviews request. Invalid or missing rating data hides the hero indicator. The canvas now updates when pixel density changes without a CSS resize.

## Validation and open issues

- Phase 2A production build and all 69 tests passed. Chrome comparisons showed unchanged content widths at 360, 390, 400, 430, 768, 1024 and 1280 CSS pixels. At 1440, 1600, 1920, 2048, 2560 and 3840, the previous 1160px frame now measures 1220, 1340, 1500, 1532, 1650 and 1650px respectively. No horizontal overflow observed.
- Checked 390×844 and 360×800, landscape, 1–3× emulated pixel densities, all three models, mouse, keyboard, touch, scrolling, pause, reduced motion and offscreen rendering. The rating jumped to live reviews with one request and no extra PageView.
- Chrome mobile emulation showed no console error. Before the change React Strict Mode canceled the first of two development review requests. This cancellation was eliminated. The owner's original error indicator remains unattributed without its console message. Pixel and Formspree were mocked.
- Phase 2 production build and 65 tests passed, including 48 mocked path/level/format combinations, guardian checks, Back navigation, retries, Pixel events, quiz progress, review fallbacks and molecular geometry.
- Compared the local reference and app in headless Chrome at all 12 requested widths (320–3840px). No horizontal page overflow or console errors observed. Checked mobile navigation, keyboard, mouse, emulated touch and scrolling, reduced motion, offscreen pause, simulated tab visibility, live reviews and all four forms. Formspree and Pixel were mocked. No real inquiries or analytics were sent in testing.
- Local preview and `/api/google-reviews` returned HTTP 200 without redirects. The deployed Vercel endpoint returned live Places JSON. CRA proxies to it, so no local Places key is needed. The local GET handler passed separate mocked checks for missing configuration, upstream errors and JSON success.
- Resolved Windows startup. With the proxy enabled, CRA 5 passed an empty `allowedHosts[0]` when it could not select a private LAN address. `npm start` now runs `scripts/start.js`, which defaults to loopback and supplies `localhost` for a missing allowlist entry. Recheck this CRA-specific launcher when upgrading React Scripts.
- Verified a fresh `npm start` at `http://localhost:3000`. The homepage and reviews API returned HTTP 200 with the expected HTML and live JSON. Both rejected an untrusted Host header. The production build and all 62 tests passed again.
- Build warnings remain for Node's deprecated fs.F_OK and outdated Browserslist data. Legacy public media is still copied during builds even though the homepage no longer autoplays video.

## Planned work

1. Review physical devices, Safari/Firefox, screen readers and embedded video content. Confirm live Formspree delivery and Meta attribution only with authorization.
2. Review unused media before removal. Obtain explicit approval before pushing or deploying.
