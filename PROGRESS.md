# Project progress

## Repository baseline

Phase 2A went live on December 23, 2026 (Pacific time). GitHub and local `main` and `website-redesign` point to `b995b4f` after a fast-forward merge. All four tags are local and on GitHub. `phase-2a-release` marks `b995b4f`, `phase-2-approved` marks `8de8c12`, `pre-visual-redesign` marks `c1f1f66`, and `pre-redesign-backup` marks the prior production commit `c72b317` with outdated pricing. The original [audit](WEBSITE_AUDIT.md) remains untracked.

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

- The release build and 69 tests passed. Vercel reported successful Preview and Production deployments. The live homepage and bundle matched the build. Verified the animated models, $50 hourly pricing, session navigation, live Google Reviews and API, and layouts at 360, 390, 430 and 1440 CSS pixels with tracking and submissions blocked.

- Phase 2A production build and all 69 tests passed. Chrome comparisons showed unchanged content widths at 360, 390, 400, 430, 768, 1024 and 1280 CSS pixels. At 1440, 1600, 1920, 2048, 2560 and 3840, the previous 1160px frame now measures 1220, 1340, 1500, 1532, 1650 and 1650px respectively. No horizontal overflow observed.
- Checked 390×844 and 360×800, landscape, 1–3× emulated pixel densities, all three models, mouse, keyboard, touch, scrolling, pause, reduced motion and offscreen rendering. The rating jumped to live reviews with one request and no extra PageView.
- Chrome mobile emulation showed no console error. Before the change React Strict Mode canceled the first of two development review requests. This cancellation was eliminated. The owner's original error indicator remains unattributed without its console message. Pixel and Formspree were mocked.
- Phase 2 production build and 65 tests passed, including 48 mocked path/level/format combinations, guardian checks, Back navigation, retries, Pixel events, quiz progress, review fallbacks and molecular geometry.
- Compared the local reference and app in headless Chrome at all 12 requested widths (320–3840px). No horizontal page overflow or console errors observed. Checked mobile navigation, keyboard, mouse, emulated touch and scrolling, reduced motion, offscreen pause, simulated tab visibility, live reviews and all four forms. Formspree and Pixel were mocked. No real inquiries or analytics were sent in testing.
- Local preview and `/api/google-reviews` returned HTTP 200 without redirects. The deployed Vercel endpoint returned live Places JSON. CRA proxies to it, so no local Places key is needed. The local GET handler passed separate mocked checks for missing configuration, upstream errors and JSON success.
- Resolved Windows startup. With the proxy enabled, CRA 5 passed an empty `allowedHosts[0]` when it could not select a private LAN address. `npm start` now runs `scripts/start.js`, which defaults to loopback and supplies `localhost` for a missing allowlist entry. Recheck this CRA-specific launcher when upgrading React Scripts.
- Verified a fresh `npm start` at `http://localhost:3000`. The homepage and reviews API returned HTTP 200 with the expected HTML and live JSON. Both rejected an untrusted Host header. The production build and all 62 tests passed again.
- Build warnings remain for Node's deprecated fs.F_OK and outdated Browserslist data. Legacy public media is still copied during builds even though the homepage no longer autoplays video.

## Phase 3 — Interactive STEM

The owner approved Phase 3A. Local tag `phase-3a-approved` preserves `eea28fc` on `phase-3-interactive-stem`. Production remains at `b995b4f`.

- `447fe05` ported the 21-pair B-DNA schematic, eight molecular conformers, connectivity, shading and angle calculations. `380661f` added the lazy React panels, shared controls, keyboard and touch input, inspector text and animation cleanup. Inactive labs unmount. The canvas pauses offscreen and in hidden tabs. Reduced motion starts paused.
- All coordinates and bonds match the supplied data. The inspector uses the first two bonded neighbors. Added model caveats without changing geometry. Water rounds to 104.0° here versus [104.5° experimentally](https://cccbdb.nist.gov/listangleexp3x.asp?bi=7&descript=aHOH&mi=71). CO₂ is linear but its C–O distances are about 1.405 Å versus [1.162 Å experimentally](https://cccbdb.nist.gov/badbondlengths2x.asp?basis=20&method=4). Checked [B-DNA geometry](https://www.ncbi.nlm.nih.gov/books/NBK6545/) and [pairing](https://www.genome.gov/about-genomics/fact-sheets/Deoxyribonucleic-Acid-Fact-Sheet). The white link represents all hydrogen bonds in a pair.
- Production build and 81 tests passed. CRA reported initial JavaScript of 100.98 kB gzip vs 99.45 kB before. The shared 7.64 kB JS and 1.61 kB CSS load on first lab selection. No new dependencies. Existing build warnings remain.
- Chrome compared both labs with the prototype at 320, 360, 390, 400, 430, 768, 1024, 1280, 1440, 1920, 2560 and 3840 CSS pixels. No horizontal overflow or console errors. At equal 700×620 canvas size the three DNA states and all 16 molecule/mode images matched exactly. The integrated panels use the homepage frame and compact introductions. Verified direct selection, unzipping, rotation, playback, reset, zoom, keyboard, emulated touch scrolling and DPR changes (2× rendering cap). Analytics and forms were blocked or mocked.

### Phase 3B — Awaiting owner visual approval

- [Local subject explorer](http://localhost:3000/#subjects). `de7eed7` added slope and trajectory calculations. `ca2ff47` integrated the two labs and regression tests. Nothing pushed or deployed. Phase 3C has not started.
- The four curves show live derivatives and secants, with the latter undefined at h = 0. Earth, Moon, Mars and custom gravity use equal spatial scales. Playback requires an explicit action, pauses offscreen or in hidden tabs and stops on subject changes.
- Build and 91 tests passed. A separate sweep of all 58,973,904 math and 7,083,126 projectile slider combinations matched analytic checks within 1.3 × 10⁻¹². Initial JS grew from 100.98 to 101.12 kB gzip. The new 6.60 kB JS and 2.27 kB CSS load near the explorer or on selection. No dependencies added.
- Compared the prototype and integrated labs in Chrome at the same 12 widths as Phase 3A. No horizontal overflow or console errors in the final checks. Preserved the homepage frame, adjusted graph labels near points and kept the range label clear of steep-flight vectors. Verified all four labs, keyboard, touch scrolling, 1–3× DPR, scrub, quarter speed, reset, replay and lazy loading. Tracking and submissions were blocked or mocked.

## Phase 4B — Local implementation, awaiting review

- Created `phase-4-website-growth` from `phase-3-release` at `a84c60b`. GitHub main and the live Phase 3 bundle matched that baseline. No deployment, account changes, advertising or landing pages.
- `23dbca6` makes the scheduler form inert until guardian validation is installed. A script failure leaves parent/guardian instructions and phone/email contact. All four forms require K–8 confirmation in the browser. The scheduler rechecks restored levels before sending.
- `f87ddd4` adds initial homepage content, production canonicals, social cards, educational organization, founder and service JSON-LD, robots, sitemap and branded 404. The Pixel image fallback is in the body. Only home and scheduling enter the sitemap. Privacy, confirmation and error pages remain crawlable with noindex.
- `685d00d` selects Vercel’s static preset with explicit CRA build/output, existing API directory, static cache header and exact alias redirects. This avoids the [CRA preset’s homepage wildcard](https://github.com/vercel/vercel/blob/main/packages/frameworks/src/frameworks.ts) and uses [Vercel’s static 404 convention](https://vercel.com/docs/routing/custom-404-pages). For local checks run `npm run build` then `node scripts/preview.js` with Node 24 at http://127.0.0.1:4173/. Restart after rebuilding. The preview blocks submissions and analytics and relays public reviews. CRA’s development server still has SPA fallback.
- Build passed with the existing fs.F_OK and Browserslist warnings. All 124 tests in 9 suites passed with loopback enabled. Local HTTP checks resolved all 37 output files, preserved queries on redirects and returned 404 for missing routes including the proposed landing pages. Checked raw HTML, Chrome with and without scripts, blocked scheduler script, retry error, hashes, review data and all four labs at 320, 390, 768, 1440 and 1920 CSS pixels. No real submissions or tracking.
- Lighthouse 13.9.1, one local compressed run per profile. Mobile/desktop performance 100/100, accessibility 89/89, SEO 100/100. Mobile/desktop LCP 1.861/0.524 s, CLS 0.00049/0 and TBT 3.5/0 ms. Field results, review link names, inline link contrast and touch targets remain open.

### External verification before release

1. Check an authorized Vercel preview for actual preset selection, headers, API function, redirects, direct file links and branded HTTP 404s. The local server models these paths without running Vercel. Confirm social previews and schema validation, then use Search Console after an authorized release to inspect canonical selection, exclusions and sitemap processing.
2. **Receiving-side guardian checks remain unverified.** [Formspree fields](https://help.formspree.io/articles/using-the-cli/the-formspree-json-file/) support required values. [Form rules](https://help.formspree.io/articles/advanced-features/form-rules) alone do not establish conditional rejection before acceptance. Check whether the account can reject either K–8 level without affirmative confirmation, adult role and required contact fields while allowing older students. Verify missing, false and valid cases with synthetic data in an authorized isolated environment. If unavailable, plan a server-side validator with a restricted receiving endpoint so direct public posts cannot skip it. Preserve success-only Leads, retries and privacy controls. No endpoint or provider settings changed.

## Phase 4C.2 — Mathematics page, awaiting owner visual review

- Local tag `phase-4b-approved` preserves `559438d`. On `phase-4-website-growth`, `a1eedff` added build-time HTML, clean routing, SVG sine/tangent animation, four exercises, metadata and deferred React calculus. `979b44d` linked the homepage Math panel and footer and connected the editable Mathematics subject and optional level to the existing scheduler. The default example does not select an inquiry level.
- Local preview at http://127.0.0.1:4173/math-tutoring. Run `npm run build` then `node scripts/preview.js` to restart. The page and refresh returned 200, aliases redirected permanently, and missing destinations including `/folsom-tutoring` returned 404. Also checked the CRA development route. Verify these rules on a future authorized Vercel preview. No push, deployment, Folsom page or Phase 4D work.
- Production build and all 141 tests in 10 suites passed. Existing fs.F_OK and Browserslist warnings remain. All 40 output files resolved. Design references remained excluded. Confirmed initial HTML, production canonical, service JSON-LD, sitemap, one mocked PageView and no extra tracking on lab load. Real submissions and analytics were blocked. K–8 handoffs required adult confirmation. Provider enforcement remains unverified.
- Compared the approved prototype and build at 320, 360, 390, 400, 430, 768, 1024, 1280, 1440, 1920, 2560 and 3840 CSS pixels. Hero and elementary panel bounds matched. Shared graph section height varied by up to 6 px. No overflow or unexpected console errors. Checked all exercises, keyboard, simulated touch scrolling, reduced motion, offscreen pause, up to 3× DPR, FAQ and navigation. Physical devices and screen readers still need review.
- Lighthouse 13.9.1, one local compressed run per profile with external tracking blocked. Mobile/desktop math performance, accessibility and SEO all 100, LCP 0.752/0.202 s, CLS 0.00009/0.00213. Home 100 performance, 89 accessibility and 100 SEO on both, LCP 1.851/0.524 s, CLS 0.00049/0. TBT 0 ms throughout. Home initial JS 101.36 kB gzip (+240 B). The existing 2.15 MB portrait dominated transfer. These are lab measurements.

## Phase 4C.3 — Greater Sacramento, awaiting owner visual review

- Local checkpoint `phase-4c-math-approved` preserves `d604f6c` on `phase-4-website-growth`. Commits `190553d`, `5fb7cdd` and `f83d8a4` connected the shared scheduler, built the regional page and linked it with home and math. Preview at http://127.0.0.1:4173/sacramento-tutoring. No push, deployment or additional town pages.
- Matched the prototype's terrain PNG (184,830 bytes), 71 water polygons, place labels and marker positions. All 20 points agreed with projected 2024 Gazetteer coordinates within 0.54 SVG units per axis. Fixed the prototype's malformed water source link. The PNG lacks a tile-by-tile source record.
- Compared the prototype and implementation in Chrome at 320, 360, 390, 400, 430, 768, 1024, 1280, 1440, 1920, 2560 and 3840 CSS pixels. All 20 markers worked by simulated touch at 390 and mouse at 1024 and 1440. Verified synchronized controls, keyboard focus, motion controls, horizontal map panning and vertical scrolling. No page overflow or unexpected console errors. Rechecked home, reviews, quiz, four labs and math.
- Production build passed with existing fs.F_OK and Browserslist warnings. All 180 tests in 11 suites passed, including 12 level/format combinations, optional community, K–8 safeguards, failure, retry and success-only Lead. Blocked real tracking and submissions. Checked all 44 output files, initial HTML, schema, sitemap, refresh, permanent redirects and 404s. Design references remain excluded.
- Lighthouse 13.9.1 on compressed local builds, one run per profile. Mobile/desktop Sacramento performance, accessibility and SEO all 100, LCP 0.903/0.242 s, TBT 10/0 ms and CLS 0/0.00476. Math scored 100 across categories and home scored 100/89/100 on both. Initial home JS grew 37 bytes gzip. The existing 2.15 MB portrait dominates regional transfer. Physical devices, assistive technology and the external checks above remain outstanding.

## Other planned work

1. Review physical devices, Safari/Firefox, screen readers and embedded video content. Confirm live Formspree delivery and Meta attribution only with authorization.
2. Review unused media before removal. Obtain fresh authorization for future pushes and deployments.
