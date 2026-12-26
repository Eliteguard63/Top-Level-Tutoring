# Project progress

## Phase 4E — Revised local release candidate

- Owner chose the original JPEG and initial questionnaire bundle. Restored both to the 73aabd9 implementation. Retained accessibility fixes and regression coverage. Existing media is untouched. No push or deployment.
- Production build and 352 tests passed. All 12 founder sections used the original JPEG in Chromium and Firefox. The homepage portrait screenshot at 390 px and DPR 2 matched the production baseline capture byte for byte. Both questionnaires reached the required guardian confirmation with subsequent scripts blocked in Chromium. No scripts were requested during questionnaire entry or navigation. Optional labs still load on demand.
- Chromium checked 18 views at seven widths from 320 to 1440 px without page overflow. The automated mobile axe scan reported no violations in those states. All 13 local sitemap destinations returned 200 with expected canonicals and unique titles and descriptions. Both questionnaire links to the short request form use a React route.
- Firefox ESR 153.8 checked 16 documents at 320, 390 and 1440 px and both questionnaire flows at 320 px. Both browsers loaded all four homepage labs and passed step focus, Back and K–8 confirmation checks. No live requests were submitted.
- Remaining checks include physical devices, Safari, screen readers, zoom and captions. Verify live search indexing and field performance separately.

## Phase 4E — Superseded local experiment

- Compared with production 73aabd9. Deferred both questionnaires and Framer Motion. Main JS fell from 101.98 to 59.71 kB gzip. Added a short-form fallback for failed downloads. Kept the original photo and CSS crop. All 12 founder sections chose 116,844 bytes instead of 2,149,372 at 390 px and DPR 2. WebP derivatives use ImageMagick 7 with auto-orientation, resize to widths 640, 1152, 1728 and 2240, metadata stripped and quality 84.
- Added step focus, persistent labels, one availability heading at H1, stronger outlines, taller questionnaire links and underlined inline contacts. Build and 352 tests passed. Chromium checked 18 views at seven widths from 320 to 1440 with no page overflow. At 390 px axe-core 4.10.3 flagged three links before and none after in the tested views. All 13 sitemap URLs returned 200 locally with distinct titles and descriptions and correct canonicals.
- Checked keyboard transitions, Back, guardian confirmation, questionnaire download failure, the short form, menu Escape and four labs. Active hero and DNA canvases each drew 30 times in a one-second sample. No draws in the offscreen sample or the settled reduced-motion hero. Simulated reviews or fallback only, external services blocked.
- Five cold loads per version per profile in Chromium 156 on loopback with 80 ms latency, 1.6 Mbps download and no CPU throttling. Median mobile/desktop headline LCP changed from 340/352 to 340/380 ms. No consistent headline speed gain. Median hero canvas insertion changed from 987/974 to 745/761 ms. No layout shift recorded in these runs. Field performance remains unknown.
- Local review only. Check physical devices, other browsers, screen readers, zoom and captions. After approval and deployment, check production responses, Search Console and field Core Web Vitals. Retain legacy media pending review. Advertising remains on hold.

## Phase 4D — Advertising readiness reviewed

- Reviewed the December audit and follow-up against the current offer. Use the $50 rate from the first hour. Keep the first parent campaign in Meta Instant Forms, with an untagged optional website visit. No ads launched or spend authorized.
- All 349 tests passed. The local production build passed a Chromium check of ten tagged draft links across five destinations. Checked layouts at 320, 375, 390, 768 and 1440 px, the guardian gate, the four allowed labels in simulated requests, and one explicit Lead per confirmation. Checked booking links, founder sections, reviews links, price and privacy links on all eleven landing pages.
- The Folsom and El Dorado Hills ads share local_trust. Use distinct ad names and IDs in Meta. Website form labels alone cannot distinguish those two ads. No live paid attribution was tested.
- Before spending, test the native form through Leads Center, verify access and follow-up, examine the old custom conversion, check permissions and consent, and approve creative and budget. Website measurement evidence follows below.

## Phase 4D — Reviews and attribution in production

- Vercel confirmed production deployment of 6143f04 after the booking flow release at b8a7a4d. The resizable message field is unchanged.
- Added on-demand Google reviews near the request on all 11 landing pages. Reviewers retain attribution, with a direct Google Maps link when the service is unavailable.
- Distinguish five website forms, keep general questions out of explicit Meta Leads and disable Pixel autoConfig consistently. Added restricted website campaign labels to Formspree and updated privacy disclosures. See PHASE_4_MARKETING.md.
- Build and 340 tests passed. Chromium checked keyboard expansion, the fallback link, one reviews request per page and layout at widths 320–1440. Mocked a tagged visit, failed request, retry, confirmation reload and general question with storage blocked. Automated checks used simulated form and analytics responses.
- Checked the unmodified scheduler and confirmation scripts from 6143f04 in Chromium with external traffic blocked. The Pixel queue had no Lead on simulated failure, one Schedule Page Lead on confirmed retry despite a double submit, and only PageView events on confirmation and refresh. This verifies the local queue only.
- Verified live Formspree delivery in Gmail for Homepage / General inquiry and Schedule Page / Tutoring request. The scheduling notification arrived one second after the matching Meta event.
- The owner’s live Test Events check with ad blockers off on dataset ending 2392 showed an initial PageView, one processed browser Lead and a confirmation PageView. Refreshing the thank-you page produced only a PageView. The owner reviewed Traffic Permissions and reported that the domain confirmation warning cleared, leaving no active Meta diagnostics. Ad attribution, consent settings, provider-side guardian enforcement and live review content remain separate checks.

## Phase 4D — Booking flow approved for production

- Vercel reported success for the previous business social links release at 1a65481. Checked the homepage footer URLs against the owner’s Facebook Page ID and Instagram handle. Direct access to the live site remains blocked here.
- The four subject pages and both city pages open the scheduler directly. Selected grade and subject remain editable. Kept Sacramento’s inline form. Simplified the scheduling introduction, added a Google reviews link, and clarified contact requirements and the optional questionnaires.
- Build and 314 tests passed. Chromium checked all 11 landing-page entry points, the scheduler, and both questionnaire shortcuts. Checked form layouts from 320 to 1440 CSS pixels. Simulated a required guardian confirmation, failed submission and successful retry with one Lead event. No live forms or analytics were sent.
- The owner approved this booking update for deployment. Live delivery, ad attribution and provider-side conversion reporting still need verification.

## Phase 4C — Sitewide consistency

- Updated the company voice across the service pages, inquiries, questionnaires, search descriptions and confirmations. Standardized founder education, portrait crop, local coverage, K–8 language, footer navigation and direct contact options. Retained the original image, video, price, scheduler and grade selections.
- Vercel confirmed the consistency release at d243500. The homepage footer and organization schema now use the business Facebook Page and Instagram handle supplied by the owner. The founder LinkedIn remains separate. Scheduling and check-ins are described without unconfirmed guarantees.
- Production build and all 302 tests passed. Chromium reviewed 18 views from 320 to 1440 CSS pixels at seven widths, including all 110 landing-page links, the ten scheduler handoffs and the regional form. Checked menus, keyboard FAQs, video target, and direct contact with scripts on and off. Form delivery, third-party services and physical devices were outside this check. The Cloud network policy blocks direct verification of the live domain.

## Phase 4C — Production through Physics

[Production](https://www.topleveltutoring.com/) and GitHub `main` reached `b6ff1b8` on `phase-4c-release.1` ([Vercel status](https://api.github.com/repos/Eliteguard63/Top-Level-Tutoring/deployments/8814908234/statuses)). The growth branch contains the same application. The first rollout, `phase-4c-release` at `02f9ae8`, improved review link names, touch targets and scheduling link visibility. It exposed a Vercel fallback that served the homepage with HTTP 200 for missing URLs. The follow-up routes unmatched pages to the branded HTTP 404 handler. The previous production baseline is `phase-3-release` at `a84c60b`.

- Verified existing subject links, service areas and footer navigation for Math, Sacramento, Chemistry, Biology and Physics. All nine public documents, canonical URLs, sitemap, assets, redirects, Google Reviews and unpublished-location 404s checked on the live domain.
- Production build and 248 tests across 16 suites passed. ESLint had two existing warnings in TypewriterList and the inquiry test. Browserslist and fs.F_OK warnings remain. Local homepage Lighthouse scored 100 for performance, accessibility and SEO on both profiles.
- Chrome checks covered 375, 390, 768, 1024, 1440 and 1920 CSS pixels, labs, quiz, navigation and guarded inquiries. Formspree and analytics were mocked or blocked. Meta PageView and success-only Lead behavior passed. No GA4 or GTM installation was found.
- Next, inspect the live sitemap and indexing in Search Console. LinkedIn blocked automated verification. Real delivery, provider-side guardian enforcement and advertising attribution remain unverified. No further pages started.

## Earlier repository baseline

Phase 3 went live on [Top Level Tutoring](https://www.topleveltutoring.com/) on December 23, 2026 (Pacific time). At release, local and GitHub `main`, `phase-3-interactive-stem` and `phase-3-release` pointed to `a84c60b`. Vercel reported success for preview and [production](https://api.github.com/repos/Eliteguard63/Top-Level-Tutoring/deployments/8811777409/statuses) after a fast-forward release.

The previous production checkpoint is `phase-2a-release` at `b995b4f`, also preserved on `website-redesign`. Earlier checkpoints remain at `phase-2-approved` (`8de8c12`), `pre-visual-redesign` (`c1f1f66`) and `pre-redesign-backup` (`c72b317`, outdated pricing). The original [audit](WEBSITE_AUDIT.md) remains untracked.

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

The owner approved both Phase 3A and 3B. Local tag `phase-3a-approved` preserves `eea28fc`.

- `447fe05` ported the 21-pair B-DNA schematic, eight molecular conformers, connectivity, shading and angle calculations. `380661f` added the lazy React panels, shared controls, keyboard and touch input, inspector text and animation cleanup. Inactive labs unmount. The canvas pauses offscreen and in hidden tabs. Reduced motion starts paused.
- All coordinates and bonds match the supplied data. The inspector uses the first two bonded neighbors. Added model caveats without changing geometry. Water rounds to 104.0° here versus [104.5° experimentally](https://cccbdb.nist.gov/listangleexp3x.asp?bi=7&descript=aHOH&mi=71). CO₂ is linear but its C–O distances are about 1.405 Å versus [1.162 Å experimentally](https://cccbdb.nist.gov/badbondlengths2x.asp?basis=20&method=4). Checked [B-DNA geometry](https://www.ncbi.nlm.nih.gov/books/NBK6545/) and [pairing](https://www.genome.gov/about-genomics/fact-sheets/Deoxyribonucleic-Acid-Fact-Sheet). The white link represents all hydrogen bonds in a pair.
- Production build and 81 tests passed. CRA reported initial JavaScript of 100.98 kB gzip vs 99.45 kB before. The shared 7.64 kB JS and 1.61 kB CSS load on first lab selection. No new dependencies. Existing build warnings remain.
- Chrome compared both labs with the prototype at 320, 360, 390, 400, 430, 768, 1024, 1280, 1440, 1920, 2560 and 3840 CSS pixels. No horizontal overflow or console errors. At equal 700×620 canvas size the three DNA states and all 16 molecule/mode images matched exactly. The integrated panels use the homepage frame and compact introductions. Verified direct selection, unzipping, rotation, playback, reset, zoom, keyboard, emulated touch scrolling and DPR changes (2× rendering cap). Analytics and forms were blocked or mocked.

### Phase 3B — Released

- [Production subject explorer](https://www.topleveltutoring.com/#subjects). `de7eed7` added slope and trajectory calculations. `ca2ff47` integrated the two labs and regression tests.
- The four curves show live derivatives and secants, with the latter undefined at h = 0. Earth, Moon, Mars and custom gravity use equal spatial scales. Playback requires an explicit action, pauses offscreen or in hidden tabs and stops on subject changes.
- Build and 91 tests passed. A separate sweep of all 58,973,904 math and 7,083,126 projectile slider combinations matched analytic checks within 1.3 × 10⁻¹². Initial JS grew from 100.98 to 101.12 kB gzip. The new 6.60 kB JS and 2.27 kB CSS load near the explorer or on selection. No dependencies added.
- Compared the prototype and integrated labs in Chrome at the same 12 widths as Phase 3A. No horizontal overflow or console errors in the final checks. Preserved the homepage frame, adjusted graph labels near points and kept the range label clear of steep-flight vectors. Verified all four labs, keyboard, touch scrolling, 1–3× DPR, scrub, quarter speed, reset, replay and lazy loading. Tracking and submissions were blocked or mocked.

### Phase 3 release verification

- Production build and all 91 tests passed. Scans of the 20 changed files and 34 production assets found no recognized credentials, environment files or design references. The Google listing fallback worked under a simulated outage.
- Live checks at 1440 and 390 CSS pixels verified all four labs, hero animation, reduced motion, navigation, reviews, $50 pricing and the inquiry paths. Both questionnaires reached the guardian contact form. Analytics and real submissions were blocked. The live lab bundles matched the local build. The main bundle differed only in its filename reference and Windows carriage returns in CSS class strings.

### Phase 4A — Website audit completed locally

- [Phase 4A audit](PHASE_4A_AUDIT.md) reviewed the deployed Phase 3 release at `a84c60b`. Production build and 91 tests passed. Local Lighthouse performance scored 97 mobile and 100 desktop, with accessibility 89 on both. Analytics and real submissions were blocked.
- Production returned the homepage for robots.txt, sitemap.xml and missing paths. The audit also found metadata parsing risks, missing guardian confirmation when the standalone scheduler runs without JavaScript, a shared Lead source across forms and accessibility issues. Provider enforcement, account settings and field performance remain unverified.
- Recommendations for 4B–4E await owner review. No implementation, campaign changes or deployment occurred.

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

## Phase 4C.3 — Greater Sacramento, approved

- Local checkpoint `phase-4c-math-approved` preserves `d604f6c` on `phase-4-website-growth`. Commits `190553d`, `5fb7cdd` and `f83d8a4` connected the shared scheduler, built the regional page and linked it with home and math. Preview at http://127.0.0.1:4173/sacramento-tutoring. No push, deployment or additional town pages.
- Matched the prototype's terrain PNG (184,830 bytes), 71 water polygons, place labels and marker positions. All 20 points agreed with projected 2024 Gazetteer coordinates within 0.54 SVG units per axis. Fixed the prototype's malformed water source link. The PNG lacks a tile-by-tile source record.
- Compared the prototype and implementation in Chrome at 320, 360, 390, 400, 430, 768, 1024, 1280, 1440, 1920, 2560 and 3840 CSS pixels. All 20 markers worked by simulated touch at 390 and mouse at 1024 and 1440. Verified synchronized controls, keyboard focus, motion controls, horizontal map panning and vertical scrolling. No page overflow or unexpected console errors. Rechecked home, reviews, quiz, four labs and math.
- Production build passed with existing fs.F_OK and Browserslist warnings. All 180 tests in 11 suites passed, including 12 level/format combinations, optional community, K–8 safeguards, failure, retry and success-only Lead. Blocked real tracking and submissions. Checked all 44 output files, initial HTML, schema, sitemap, refresh, permanent redirects and 404s. Design references remain excluded.
- Lighthouse 13.9.1 on compressed local builds, one run per profile. Mobile/desktop Sacramento performance, accessibility and SEO all 100, LCP 0.903/0.242 s, TBT 10/0 ms and CLS 0/0.00476. Math scored 100 across categories and home scored 100/89/100 on both. Initial home JS grew 37 bytes gzip. The existing 2.15 MB portrait dominates regional transfer. Physical devices, assistive technology and the external checks above remain outstanding.

## Phase 4C.4 — Chemistry, awaiting owner visual review

- Local `phase-4c3-approved` preserves Sacramento at `dbd94cc`. On `phase-4-website-growth`, `4a87abe` added the chemistry document, benzene, four exercises, polarity lesson, shared lab loader, scheduling and SEO. `e54c3d5` added homepage and regional links and scheduling tests. Preview at http://127.0.0.1:4173/chemistry-tutoring. No push or deployment.
- Verified all eight formulas, atom coordinates, bond orders and the original photo against the prototype. Checked planar [benzene and π density](https://chem.libretexts.org/Bookshelves/General_Chemistry/Map%3A_General_Chemistry_%28Petrucci_et_al.%29/26%3A_Structure_of_Organic_Compounds/26.6%3A_Aromatic_Hydrocarbons) and [water and CO₂ dipoles](https://chem.libretexts.org/Courses/Athabasca_University/Chemistry_350%3A_Organic_Chemistry_I/02%3A_Polar_Covalent_Bonds_Acids_and_Bases/2.02%3A_Polar_Covalent_Bonds-_Dipole_Moments). Reused the shared conformers and their limits.
- Chrome comparisons at 320, 360, 390, 400, 430, 768, 1024, 1280, 1440, 1920, 2560 and 3840 CSS pixels matched the measured hero, exercise, diagram, lab and portrait bounds. Request section differed by 1 px at 1280. No horizontal overflow. Checked mouse, keyboard, emulated touch, vertical scrolling, up to 3× DPR, both display modes, reduced motion, offscreen and simulated hidden-tab pauses. Rechecked all homepage labs, math and Sacramento.
- Build passed with existing fs.F_OK and Browserslist warnings. All 196 tests in 12 suites passed. Checked initial HTML without scripts, metadata, redirects, refresh and sitemap. No design references in Git or build. Mocked a failed K–8 submission, retained inputs and confirmed one Lead after successful retry. Real submissions and analytics blocked.
- Lighthouse 13.9.1 on the compressed local build scored 100 performance, accessibility and SEO on both profiles. Mobile/desktop LCP 0.902/0.242 s, TBT 48.5/0 ms and CLS 0/0. Cached the repeated glow texture. Initial home JS grew 81 bytes gzip to 101.48 kB. No dependencies added. Physical devices, screen readers and external checks remain outstanding.

## Phase 4C.5 — Biology V2, approved

- Local `phase-4c4-complete` preserves Chemistry at `dfb3c68` on `phase-4-website-growth`. Commit `116456d` added the Biology page, models, shared science styles, SEO, scheduling and tests. `02f693e` connected the homepage and regional explorer. Preview at http://127.0.0.1:4173/biology-tutoring. No push or deployment.
- Checked [B-DNA geometry](https://www.ncbi.nlm.nih.gov/books/NBK6545/), [pairing](https://www.genome.gov/genetics-glossary/Base-Pair) and [replication](https://www.ncbi.nlm.nih.gov/books/NBK26850/). Corrected screen depth for right-handed winding and anchored growing lagging fragments at their 5′ ends. Verified bond counts, continuous rails, fixed-length bases, reopening and closing, bounds at 1,001 opening positions, all 101 fork positions and the independent complement 5′–TACGGCAT–3′.
- Chrome compared the V2 reference and build at 320, 360, 390, 400, 430, 768, 1024, 1280, 1440, 1920, 2560 and 3840 CSS pixels. Measured section bounds matched to the nearest pixel. Inspected closed, partly open and fully open states. Checked keyboard, mouse, emulated touch, vertical scrolling, 1–3× DPR, reduced motion, offscreen and simulated hidden-tab pauses. Rechecked home labs, Sacramento, Math and Chemistry. No page overflow.
- Build passed with existing fs.F_OK and Browserslist warnings. All 218 tests in 14 suites passed. Checked initial HTML with scripts off, canonical, service metadata, aliases, refresh, sitemap and design-reference exclusions. Mocked middle-school inquiry required guardian confirmation, retained inputs on failure and recorded one Lead on successful retry. Blocked real inquiries and analytics.
- Lighthouse 13.9.1, one compressed local run per profile. Performance, accessibility and SEO scored 100 on mobile and desktop. LCP 0.903/0.243 s, TBT and CLS zero on both. Home initial JS grew 26 bytes gzip to 101.5 kB. No new dependencies. Physical devices, assistive technology and external checks remain outstanding.

## Phase 4C.6 — Physics, awaiting owner visual review

- On `phase-4-website-growth`, local `phase-4c5-approved` preserves Biology at `1332db5`. Commits `55711e9`, `88a9c43` and `d6f91e7` added orbital mechanics, the page and shared projectile lab, navigation and guarded scheduling. Preview at http://127.0.0.1:4173/physics-tutoring. No push or deployment.
- Prototype corrections include [Kepler time propagation](https://orbital-mechanics.space/time-since-periapsis-and-keplers-equation/universal-variables/) in place of sampled time increments, exact first surface contact, velocity-based satellite heading through the last frame, complete ellipse framing and continuous loop timing. Escape shows just the visible segment and distinguishes parabolic from hyperbolic motion. Presets display extra precision so nearby 0.01 km/s slider settings remain distinguishable.
- Verified [orbital speeds](https://openstax.org/books/university-physics-volume-1/pages/13-key-equations), energy, angular momentum, acceleration, timing, period, apsides and clipping bounds. All 601 slider speeds from 3 to 9 km/s agreed with independent classifications (157 impacts, 334 ellipses, 110 hyperbolas). Tested circular and parabolic presets and grazing contact separately. Checked projectile vectors, range, peak, flight time, worlds, custom gravity, playback, quarter speed, reset and scrubbing.
- Prototype comparison at 320, 360, 390, 400, 430, 768, 1024, 1280, 1440, 1920, 2560 and 3840 CSS pixels matched measured section bounds to the nearest pixel. Visually inspected impact, circle, ellipse, escape, pause and replay. Checked touch, scrolling, keyboard, up to 3× DPR, reduced motion, offscreen and simulated hidden-tab pause. Rechecked homepage labs, reviews and previous pages. No page overflow or unexpected console errors.
- Build and 247 tests in 16 suites passed. Existing fs.F_OK and Browserslist warnings remain. Checked metadata, no-script HTML, refresh, redirects, sitemap and reference exclusions. Mocked a K–8 guardian inquiry, failed submission and retry with one successful Lead. Real submissions and analytics blocked.
- Lighthouse 13.9.1, one compressed local run per profile. Mobile/desktop Physics scored 100 across performance, accessibility and SEO, LCP 0.903/0.243 s, TBT 27/0 ms and CLS 0/0. Home scored 100/89/100 on both, LCP 1.819/0.504 s, TBT 0/0 and CLS 0.00049/0. Home initial JS fell 21 bytes gzip to 101.48 kB, CSS grew 19 bytes. No new dependencies. Existing homepage accessibility issues and physical device, screen-reader and external checks remain open.

## School landing pages — Local review

- Implemented Elementary, Middle School and High School on `phase-4-website-growth` from `phase-4c-release.1`. Local checkpoint `school-tutoring-review`. Preview at http://127.0.0.1:4173/ with the three paths in PROJECT_CONTEXT.md. Awaiting owner review. No push or deployment.
- Added the three SVG simulations, nine exercises, links from home and subjects, shared founder photo, clean routes, canonicals, service schema, sitemap entries and the existing Pixel. The scheduler consumes the school level once within 60 seconds. Elementary suggests math, Middle leaves subject open and High suggests a course only after selection.
- Build and 269 tests across 17 suites passed. Chrome compared prototype and implementation at 320, 360, 375, 390, 430, 768, 861, 1024, 1440 and 1920 CSS pixels. Checked interactions, question feedback, desktop and mobile navigation, all formats and K–8 safeguards. Local crawl covered 12 documents and 22 assets. Analytics and submissions were mocked or blocked. Existing lint and build warnings remain. Physical-device and provider-side checks remain unverified.

## Phase 4C College — Local review

- Added [College tutoring](http://127.0.0.1:4173/college-tutoring) on `phase-4-website-growth` with checkpoint `college-tutoring-review`. The shared page includes an SVG kinetics lab, calculus, organic chemistry and biology practice, the original founder photo, homepage and subject links, metadata, sitemap, Pixel and editable scheduling. No push or deployment.
- Production build and 276 tests in 17 suites passed. Chrome compared the prototype at ten widths from 320 to 1920 pixels and checked 33 tangent positions, presets, feedback, all five subject links, College selection and a switch to K–8. The local crawl covered 13 documents and 23 assets. Submissions and analytics were mocked or blocked. Existing lint and build warnings remain. Awaiting owner review.

## Other planned work

1. Review physical devices, Safari/Firefox, screen readers and embedded video content. Confirm live Formspree delivery and Meta attribution only with authorization.
2. Review unused media before removal. Obtain fresh authorization for future pushes and deployments.

## Folsom tutoring — Approved locally

- Added /folsom-tutoring with a schematic Folsom Dam pressure sensor, four grade exercises, founder introduction, FAQ and shared scheduler. Added homepage and reciprocal landing links, service metadata, aliases and sitemap entry.
- Production build and 280 tests passed. Checked Chromium at 320, 390, 768, 861, 1024 and 1440 px, keyboard sensor input, exercise answers and the scheduler link. No live submission or deployment.
- Owner approved the school coverage, founder section and company voice. Deployment awaits separate approval.

## El Dorado Hills tutoring — Local review

- Preserved approved Folsom at 7690360. Added /el-dorado-hills-tutoring with an illustrative foothill slope lab, four practice questions, local school examples, FAQ, metadata and sitemap. Both cities share the founder section, company voice and links to all other landing pages.
- Production build and 287 tests passed across 18 suites. Chromium checked both pages at nine widths from 320 to 1920 px, all 51 slope settings, correct and incorrect answers, scheduling links and no-script solutions. Checked switching between cities in the downloadable preview.
- Owner approved both cities. Vercel confirmed production at 8b58db1 and the eight closing request updates at 14bf1c8. No live inquiries sent.
