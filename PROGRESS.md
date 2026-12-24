# Project progress

## Repository baseline

Phase 1B implementation is complete on `website-redesign` through `e3f8cd5`. Local `main` and backup tag `pre-redesign-backup` both point to `c72b317`. No push, deployment or merge was performed. The original [audit](WEBSITE_AUDIT.md) is preserved locally as an untracked file.

The site uses React 18, Create React App, Tailwind CSS and Framer Motion. Scheduling and confirmation are standalone HTML pages. The visual redesign has not started.

## Completed

- `0945bfb` unified pricing at $50 per hour, updated inquiry and confirmation copy, and added format preference to all four Formspree paths.
- `48ed992` added submission locks, error handling and retries with retained input. Removed duplicate initial Pixel PageViews and gated Leads on confirmed submissions. Fixed parent and student Back navigation and quiz completion progress.
- `f9d856a` excluded local environment settings while preserving example files. Google Reviews and the optional readiness quiz remain in place.
- `c9adf92` fixed the development proxy. The apex host returned a 307 to the www host, where the browser lacked cross-origin permission. Proxying directly to www keeps the request same-origin. Unavailable reviews link to Google's verified listing URL. Removed the hardcoded rating.
- `e3f8cd5` added shared React business data in `src/business.js`, founder-led About copy, and one four-level questionnaire for both roles. All four forms submit level and format and require guardian confirmation for K–8. The standalone scheduling HTML mirrors the choices and price, checked by tests.

## Validation and open issues

- Phase 1B production build passed. All 62 tests passed, including 48 mocked path/level/format combinations, guardian checks, Back navigation, retries, Pixel events, quiz progress and review fallbacks. No live inquiries or analytics were sent during tests.
- Local preview and `/api/google-reviews` returned HTTP 200 without redirects. The deployed Vercel endpoint returned live Places JSON. CRA proxies to it, so no local Places key is needed. The local GET handler passed separate mocked checks for missing configuration, upstream errors and JSON success.
- Resolved Windows startup. With the proxy enabled, CRA 5 passed an empty `allowedHosts[0]` when it could not select a private LAN address. `npm start` now runs `scripts/start.js`, which defaults to loopback and supplies `localhost` for a missing allowlist entry. Recheck this CRA-specific launcher when upgrading React Scripts.
- Verified a fresh `npm start` at `http://localhost:3000`. The homepage and reviews API returned HTTP 200 with the expected HTML and live JSON. Both rejected an untrusted Host header. The production build and all 62 tests passed again.
- Warnings remain for deprecated Node and webpack dev-server APIs, outdated Browserslist data and an unmatched Tailwind safelist pattern.
- Verify live Formspree delivery, Meta attribution, browser rendering, responsive layouts and embedded video pricing before release. Large media and broad Tailwind safelisting remain performance concerns.

## Planned work

1. **Phase 2 — Visual redesign.** Follow [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) when authorized. Preserve the four-level inquiry paths.
2. **Performance and release validation.** Optimize assets and CSS, test accessibility and reduced motion across devices, and verify integrations. Obtain explicit approval before pushing or deploying.
