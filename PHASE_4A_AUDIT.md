# Phase 4A — Website growth, SEO and technical audit

**Top Level Tutoring · December 23, 2026 Pacific · [Production](https://www.topleveltutoring.com/) · `phase-3-release`**

## Executive summary

Keep the approved design and four interactive labs. The first priority is to make the existing site reliably understandable to visitors and crawlers. Today, the homepage sends an empty React root, missing paths return that same page with a success code, and an image inside the HTML head can disrupt metadata parsing. Building many landing pages on that foundation would make it hard to distinguish a working page from a missing one.

The most important customer safeguard is on the standalone scheduler. Without its script, an elementary request passes browser validation without guardian confirmation. Address that separately before directing more families to the form. The normal JavaScript paths passed automated checks.

| Priority | Finding and decision | Phase |
|---|---|---|
| **Critical safeguard** | Close the K–8 fallback gap and verify the receiving service enforces the rule. Provider enforcement remains unverified. | 4D, move this check ahead of landing-page rollout |
| **High** | Correct HTTP responses, head parsing, canonical URLs and crawlable service content before adding destinations. | 4B |
| **High** | Confirm privacy controls and what counts as an inquiry. Every successful form currently reports the same source, including general inquiries. | 4D, review before expanding tracking |
| **High** | Give mobile and assistive-technology users named review links, reliable focus and larger questionnaire targets. | 4E, apply to each new template |
| **Medium** | Pilot a small set of useful pages, streamline contact choices and deliver smaller versions of the founder photograph. | 4C–4E |
| **Optional** | Add a resource library, extended sharing icons and further code splitting when evidence warrants them. | After the pilot |

This is a website-only investigation. Recommendations are pending approval. No application, dependency, account, campaign, hosting or deployment changes were made.

## Technical baseline and evidence

- **Git** — `main` at `a84c60b36bb34add229b34090f1b69a34be6a88b`. Read-only remote checks against GitHub `Eliteguard63/Top-Level-Tutoring` confirmed the default branch, `main` and `phase-3-interactive-stem` at this release. Local and remote `website-redesign` remain at `b995b4f` and `google-reviews-preview` at `85e0c33`. History moves from Phase 2A through biology/chemistry (`447fe05`, `380661f`), notes (`eea28fc`), mathematics/physics (`de7eed7`, `ca2ff47`) and validation notes (`a84c60b`).
- **Checkpoints** — Local and remote tags agree on `phase-3-release` at `a84c60b`, previous production `phase-2a-release` at `b995b4f`, `phase-2-approved` at `8de8c12`, `pre-visual-redesign` at `c1f1f66` and `pre-redesign-backup` at `c72b317` (obsolete pricing). `phase-3a-approved` at `eea28fc` is local only. No refs changed.
- **Working tree at entry** — Local notes already modified `PROGRESS.md` and `PROJECT_CONTEXT.md`. `PHASE_4_MARKETING.md` and `WEBSITE_AUDIT.md` were untracked. No application differences. The older audit describes a superseded site. Marketing plans are outside this scope.
- **Production match** — [GitHub deployment status](https://api.github.com/repos/Eliteguard63/Top-Level-Tutoring/deployments/8811777409/statuses) records Vercel success at 04:38 UTC on December 24. Live static pages, inquiry script, CSS and lab chunks matched the build. Live `main.6acab246.js` and Windows `main.93cb2974.js` matched after normalizing escaped carriage returns in class strings and the source map filename. The homepage differed only by that bundle reference. High confidence in the application match, subject to the build differences described above. Private settings were outside the comparison.
- **Build** — React 18.3.1, CRA/react-scripts 5.0.1, Tailwind 3.4.17, Framer Motion, Vercel API. Node 24.19 and npm 11.17. `CI=true` with `npm test -- --watchAll=false --runInBand` passed **91 tests in 7 suites**. `npm run build` passed. Existing warnings concern deprecated `fs.F_OK` and Browserslist data reported 19 months old. Schedule maintenance separately.

## Verified strengths

- The first screen communicates one-on-one math and science, elementary through college, the local area, online availability, **$50 per hour from the first session** and **Request a Session**. Both formats have equal pricing, including Zoom with an interactive whiteboard. The approved hero, founder portrait and personal teaching explanation establish a recognizable business without suggesting an existing roster.
- `src/business.js` centralizes the brand, Arie Keuning as Founder and Lead Tutor, levels, examples, pricing, regions and formats. Keep the company as the service provider and founder as a distinct person. The standalone HTML repeats some facts, so include it in future consistency tests.
- Live `/api/google-reviews` returned 200 JSON, a 5.0 rating, 14 ratings and 5 review items at inspection. These values can change. `api/google-reviews.js`, `src/components/useGoogleReviews.js`, `Landing.jsx` and `GoogleReviews.jsx` share one fetch per home mount, validate reviews, time out after 10 seconds, hide the badge on failure and offer a Google listing link. Maintain attribution and the direct link.
- Subject demonstrations, optional readiness quiz and founder video are available without gating the primary request. The live homepage rendered without horizontal overflow at sampled widths of 320, 390, 768, 1280 and 1920 CSS pixels. No significant application exceptions surfaced in the blocked-tracking browser checks.

## Search visibility and routing

### What a first request receives

Read-only production GETs were compared with the rendered Chrome page. All HTML pages use English. The HTML paths below are on `https://www.topleveltutoring.com`.

| URL | Observed response | Consequence |
|---|---|---|
| [Homepage](https://www.topleveltutoring.com/) | 200, 1,243 bytes, title “Top Level Tutoring”, regional and online description, empty root, no headings or anchors in source | Rendering is required to discover the services, price, contact details and links. |
| [robots.txt](https://www.topleveltutoring.com/robots.txt) and [sitemap.xml](https://www.topleveltutoring.com/sitemap.xml) | Both 200 `text/html`, byte-identical to the homepage | Neither serves the requested file. No evidence of a sitewide crawl ban. |
| `/index.html`, `/missing-tlt-check-4a`, `/math-tutoring/`, `/schedule-session` | Same 200 homepage bytes | Duplicate URL and soft-404 risk. The extensionless scheduler does not open the form. |
| [Scheduler](https://www.topleveltutoring.com/schedule-session.html) | 200, complete HTML, title and H1 “Request a Tutoring Session” | Useful direct destination. Missing brand in title and unique description. |
| [Privacy](https://www.topleveltutoring.com/privacy-policy.html) | 200, complete HTML, branded title, H1 and topic headings | No description. Decide whether to include it in search. |
| [Confirmation](https://www.topleveltutoring.com/thank-you.html) | 200, complete HTML, “Thank You” title, H1 and intended `noindex` | Keep out of search and the sitemap. A direct visit can show success copy without a submission. |

**Head parsing risk.** In `public/index.html`, `public/schedule-session.html` and `public/thank-you.html`, the Meta `noscript` image precedes key metadata in the head. With scripting disabled, jsdom placed all three titles, the homepage description and confirmation robots directive in the body. The privacy title stayed in the head. [Google’s metadata guidance](https://developers.google.com/search/docs/crawling-indexing/valid-page-metadata) explains why invalid head elements can hide later tags. Move encoding and metadata first and any approved image fallback into the body. Verify the parsed head both ways and check confirmation exclusion in Search Console. Actual Google indexing remains unknown.

**Rendered page.** `src/index.js`, `src/App.js` and `src/components/Landing.jsx` produce header, nav, main, sections and footer, a skip link and one H1, “Math and science, made clear.” H2s include “Bring the problem that stumped you.”, founder, reviews and request. H3s introduce selected subject and activity details. Preserve that hierarchy and add visible subject/service context around it. All-level content exists in a disclosure. Subject buttons replace the active panel. Lab code loads near the viewport or on selection. Crawlers may render JavaScript but cannot be relied on to click every control. [Google JavaScript SEO guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)

**Links and URLs.** Home links mostly target fragments such as `#subjects`, `#arie`, `#google-reviews` and `#request`. `#student` and `#parent` replace the view under the same title. Only the scheduler and privacy links lead to separate internal HTML documents from home. `App.js` reads the hash and ignores the path. Preserve existing fragments for interaction and bookmarks. Add normal HTML links between service documents. No checked page specified a canonical, Open Graph, social card metadata or JSON-LD. The branded SVG favicon `/mark.svg` works. The founder image has a descriptive alt, adjacent logo text makes the empty mark alt appropriate, and “Tutoring session” on `Pic2.jpg` merits a check for actual purpose. Review profile link names need attention below.

**Domain.** HTTP www redirects 308 to HTTPS www. HTTP apex redirects 308 to HTTPS apex, then 307 to HTTPS www. Tested HTTPS apex retained the scheduler path and query. Use www consistently. Consider one permanent hop where supported after confirming domain intent. No repository `vercel.json` established the source of the fallback. Verify effective hosting rules before changing them.

### Phase 4B — SEO infrastructure

1. **Define the URL contract first.** Map valid static files and the API before any SPA fallback. Serve genuine 404s with useful links for missing paths, redirect known aliases such as `/index.html` to one destination and preserve query strings. Keep existing `.html` links working. Choose one slash convention for new pages and test direct refreshes. Publish plain-text [robots rules](https://developers.google.com/search/docs/crawling-indexing/robots/robots_txt) allowing public pages and assets, plus an absolute XML sitemap reference. Generate the sitemap from published, indexable, canonical 200 URLs. Exclude hashes, parameters, API, errors and confirmation. Allow crawling of the confirmation so its exclusion directive can be read.
2. **Make metadata testable in raw HTML.** Repair head order. Use absolute self-canonicals such as `https://www.topleveltutoring.com/` without tracking parameters, unique titles and descriptions, OG title/description/URL/type/image and corresponding social card fields. Supply an approved share image and alt text. Validate previews separately. Current previews depend on platform inference. Follow [Google’s canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).
   - Possible home title — “Math & Science Tutoring in Folsom and El Dorado Hills | Top Level Tutoring”
   - Possible description — “Get one-on-one math and science help from elementary school through college. Meet in Folsom or El Dorado Hills, or online via Zoom, for $50 per hour.”
3. **Retain CRA initially.** It ships a single client-rendered entry point. A metadata-only patch leaves the empty initial body. Generate real HTML documents at build time from one page inventory, shared business facts and a small template using the existing design. Include H1, service explanation, price, both formats, related links and an ordinary request link without requiring JS. Enrich only interactive sections on demand. For home, prototype prerendering the stable content with matching React hydration. Keep live Google data, canvas, browser storage and analytics out of the snapshot. Avoid duplicating markup, handlers or PageViews. Test direct hash entry, especially questionnaires, and JS-off reading. Revisit a framework only if maintenance of rendering, routing or publishing becomes a demonstrated constraint.
4. **Describe visible facts.** Use a consistent Organization identity with the verified site, brand and founder, relevant Service data with `areaServed`, and BreadcrumbList on nested pages with visible breadcrumbs. No confirmed public business address was found. Defer [Google LocalBusiness rich-result markup](https://developers.google.com/search/docs/appearance/structured-data/local-business) requiring one. Do not publish a private address or invent locations, hours or credentials. Do not copy Google ratings into self-serving [review markup](https://developers.google.com/search/docs/appearance/structured-data/review-snippet). Validate syntax, eligibility and visible content separately.

## Phase 4C — Local search and dedicated landing pages

The homepage gives strong geographic cues but only one broad search destination. Hero copy names Folsom and El Dorado Hills. The scheduler and shared area text say Greater Sacramento, including both. Confirm the precise in-person boundary before making wider promises. Keep regional context separate from guaranteed travel or office locations. The same linked phone and business-domain email appear in the footer and scheduling disclosure. Verify them against the Google Business Profile. Founder social profiles should not automatically become company identity links.

A public search sample surfaced dedicated pages for [Folsom math](https://tutoringclub.com/folsomca/math/), [El Dorado Hills tutoring](https://cardinaltutors.com/sacramento/el-dorado-hills-tutoring/) and [Sacramento science](https://clubztutoring.com/sacramento/subjects-we-tutor/science-tutoring/). These illustrate page specificity. No localized rankings, search volumes, map positions or traffic changes were measured. Google identifies [relevance, distance and prominence](https://support.google.com/business/answer/7091?hl=en) as local factors. Pages alone cannot establish proximity.

| Search intent | Current evidence and recommended destination |
|---|---|
| Folsom math tutoring | City in hero, math in explorer. Pilot a math page with a local example and link from a Folsom page when distinct local content exists. |
| El Dorado Hills tutoring | City named, few logistics. City page only with owner-confirmed meeting arrangements, realistic questions and format choices. |
| Sacramento science tutoring | Regional wording and four labs. Explain actual service boundaries on a regional overview and link science disciplines. Hold wider local claims. |
| Elementary school tutoring | K–5 basics listed. Show a fraction problem, a session outline and adult request path. |
| Middle school tutoring | Ratios, pre-algebra, life and earth science. Illustrate guided practice and homework routines for families. |
| High school tutoring | Algebra through AP math and science. Give exam-prep examples and both student and parent paths. |
| College tutoring | Calculus I/II, general chemistry, biology and general physics. Give course-specific problem examples and an independent student path. |
| Chemistry tutoring | AP and general chemistry I/II. Pair a bonding explanation with the molecule inspector and a worked problem. |
| Biology tutoring | Life science, AP and college biology. Use the DNA model with a base-pairing explanation and its limitations. |
| Physics tutoring | AP Physics 1/2 and C, general physics. Explain the projectile model, equal scale and omitted air resistance. |
| Calculus tutoring | AP AB/BC and Calculus I/II. Start with tangent versus secant on the math page. Split out a guide if demand and depth justify it. |
| Organic chemistry tutoring | No verified offering in `src/business.js`. Molecules alone do not establish course coverage. Hold the claim and page pending owner confirmation. |

**Proposed architecture.** Home links to subject, level and service-area groups. Examples include `/subjects/math/`, siblings for biology, chemistry and physics, `/levels/elementary/` through college, and `/areas/folsom/` and `/areas/el-dorado-hills/`. These are proposals. Start with math and one parent-focused level. Link each to related levels, worked examples, the appropriate lab and Request a Session. A future lab link should select the correct panel. Today `#subjects` alone only reaches the explorer. Keep the full subject list and optional quiz.

Each page should answer a different question with original examples, scope, an authentic founder explanation, price, format choice and next step. Add `/resources/` for reusable worked problems and a concise FAQ covering cost, guardian contact, availability, Zoom and what happens after submission. Use on-page questions where that is clearer. Consolidate pages whose only difference would be a city or keyword substitution. Avoid a [doorway-page matrix](https://developers.google.com/search/docs/essentials/spam-policies#doorway-abuse). Expand after checking indexation, relevant queries and successful inquiries. Keep room for future tutor profiles without publishing a fictional team.

## Phase 4D — Customer journeys and conversion

### What may prevent a request

These are usability hypotheses from walkthroughs. No abandonment rate or customer interviews were available.

| Visitor | Existing help | Likely friction and smallest useful change |
|---|---|---|
| Elementary parent | Clear price, founder, guardian prompt | Advanced visual examples dominate. Surface a K–5 example and who should enter contact details before the form. |
| Middle school parent | Age-specific practice and study options | Level details sit in a disclosure. Link directly to ratios, homework and study support. |
| High school parent | AP coverage, Google proof, parent questionnaire | Course list takes exploration. Show which topics fit and let the parent send a short inquiry first. |
| High school student | Interactive demonstrations and student questions | Long optional path and required phone. Keep the short route visible and explain phone use. |
| College student | College option, advanced labs, both formats | Course boundaries require searching. Surface actual course names and avoid promising specialist coverage. |
| First-time visitor | Founder photo and method, rating near price, primary CTA | Several routes compete near contact. Explain that a request starts a conversation and Arie confirms availability. |

At 390×844 the hero price and rating fit within the first screen. The request section began roughly 4,156 CSS pixels down a 5,378-pixel page in one sample. The header and hero shortcuts matter. Keep them, make the contact disclosure easy to spot, and retain footer phone/email links. Check the embedded overview for current pricing, captions and claims before promoting it. Video content was not reviewed.

### Four paths and safeguards

- **Home** — `Request.jsx` starts with level and format, then requires name, email and a message. Continue focuses the first revealed field. K–8 requires an adult checkbox. “General inquiry” has no age check. Clarify that general questions should omit student details. Changing between adult and student roles clears identity inputs.
- **Standalone** — `public/schedule-session.html` also requires a phone number. With `public/inquiry.js` active, K–8 relabels contact fields and requires confirmation. **With scripts off**, the native form action remains active and the checkbox stays hidden and optional. A jsdom validity check on the production file with synthetic required fields and K–5 selected returned true with the box unchecked. No request was sent. This proves a browser validation gap only. Verify Formspree enforcement. Require affirmative guardian confirmation for K–8 at the receiving boundary, and ensure a script failure offers a safe adult contact path. Test both K–8 levels with scripts blocked and keep older students able to inquire.
- **Parent and student** — `ParentFlow.jsx` and `StudentFlow.jsx` share `InquiryFlow.jsx` and `useFlowSteps.js`. Intro → level → goal → details → availability → contact. Internal Back follows actual steps. Browser Back can exit the questionnaire. Both require K–8 confirmation. Phone is required even when a call is declined. Keep the questionnaires optional, identify optional fields, consider asking for a phone only when needed, and show step count. Preserve level, guardian rules and all three format options including “Either / No preference”.
- **Shared delivery** — `public/inquiry.js` checks validity, locks controls, presents sending status, aborts after 30 seconds and requires HTTP success plus JSON `ok: true`. Errors unlock, preserve input and focus an alert. Success keeps the lock, attempts a Lead and replaces history with the confirmation after 350 ms. That page explains there is no confirmed booking. A timeout after provider acceptance can still lead to a duplicate retry. Verify provider deduplication and distinguish uncertain delivery from a definite rejection.

### Analytics, attribution and privacy

| Evidence | Finding |
|---|---|
| Code in `public/index.html`, scheduler, confirmation and `src/App.js` | Each tracked HTML page initializes the same Meta Pixel and requests one PageView. Privacy has no equivalent snippet. Hash transitions between home, student and parent request a PageView. Home section jumps and questionnaire steps do not. |
| Code in `public/inquiry.js` | The only explicit Lead follows confirmed success. Opening the scheduler or confirmation is not a Lead trigger. All four paths report `source: "Schedule Page"`, including general questions. A successful inquiry is neither a confirmed booking nor a paid customer. |
| Automated tests in `src/inquiry.test.js` | Mock coverage includes 48 path × level × format combinations, guardian behavior, backtracking, one initial view, offline, HTTP 500, negative JSON, retry and duplicate submission protection. |
| Isolated Chrome, local production build | With Meta stubbed and Formspree blocked and mocked, home → request → student → Back produced three total PageViews. Two rapid requests on the home form produced one mock call and one Lead. Confirmation and refresh each produced a PageView with zero Leads. The synthetic landing UTM was absent from the form payload. |
| Source inventory | No GA4, GTM, HTML Search Console verification, Vercel Analytics SDK or explicit UTM capture found. A fragment retains the current query. Plain scheduler, home and confirmation links can drop it. No explicit request-click, abandonment, phone, email, quiz, subject or lab analytics were found. DNS verification, automatic events and platform attribution remain unknown. |

**Privacy first.** The Pixel loader runs on page entry without a visible consent decision. `public/privacy-policy.html` covers general analytics and Meta lead handling but does not clearly explain the Pixel on page load, Formspree processing or optional storage. `ReadinessQuiz.jsx` saves answers and progress to local storage without an expiry. The YouTube privacy-enhanced iframe loads when opened. Review disclosures, choices, retention, shared-device use, minors and provider settings before increasing data collection. Have the owner obtain appropriate privacy review. The explicit Lead contains a constant source only. Actual automatic URL, cookie or field collection was not tested.

**Measurement proposal, subject to approval.** Define a single owner for each event. Count request clicks, starts, coarse failure categories and confirmed successes by a fixed route label. Distinguish general questions, web inquiries and any external lead sources in internal reporting. Use aggregate starts versus completions over a defined period as an abandonment proxy. Count telephone/email taps as intent only. If useful, count lab opens separately from inquiries. Do not send names, contact data, grades, individual subject choices, quiz results, student details, free text, arbitrary URLs, query strings or form contents to analytics. Review automatic collection before relying on an allowlist. Use only approved non-personal source codes for attribution. Keep subsequent qualification and payment records outside browser analytics.

## Phase 4E — Performance and accessibility

### Measured production-build performance

One Lighthouse CLI 13.9.1 run per simulated profile in headless Chrome 159 against a fresh, compressed production build on loopback. The audit used a temporary tool cache outside the project. The server relayed public reviews. Formspree and analytics were blocked. Local delivery excludes real CDN latency and Pixel cost. Results are a repeatable starting point for comparison, with no claim about field percentiles.

| Metric | Mobile 412×823 | Desktop 1350×940 |
|---|---:|---:|
| Performance / accessibility / SEO | 97 / 89 / 100 | 100 / 89 / 100 |
| First and largest contentful paint | 1.814 s each | 0.243 s each |
| Speed Index | 1.814 s | 0.290 s |
| Cumulative layout shift | 0 | 0 |
| Total blocking time | 129.5 ms | 0 ms |
| Main-thread work | 850 ms | 248 ms |
| Total transferred during run | 2,371,810 B | 2,381,539 B |

The hero H1 was LCP in both runs. The SEO score reflects a rendered homepage check and cannot establish indexing, sitemap validity or correct production routing. Five sampled subject interactions at 390 px reported 16 ms durations in Chrome’s event timing sample. Field INP remains unknown. Establish mobile and desktop [Core Web Vitals](https://web.dev/articles/vitals) using 75th-percentile field LCP, INP and CLS when enough data exists. Repeat cold runs on representative devices before setting budgets.

| Area | Evidence and proposed action |
|---|---|
| Images | `public/arie-keuning.jpg` is 4,032×3,024 and 2,149,372 bytes, roughly 91% of each run’s transfer. Both Lighthouse runs fetched it. In a separate live 390×844 check it waited for scroll. Display width sampled at 351 and 698 CSS px. Keep the original master and crop. Generate responsive WebP/AVIF sizes with JPEG fallback, dimensions, `srcset` and `sizes`. Keep lazy loading. Size the Google wordmark too. |
| Bundles | CRA reports 101.12 kB initial JS and 3.31 kB CSS gzip, plus separate `stem.css` and `inquiry.js`. Biology/chemistry adds 7.65/1.61 kB JS/CSS gzip and math/physics 6.60/2.27 kB. Desktop loaded math near the fold, mobile deferred it. Lighthouse estimated 56/53 KiB unused JS on initial mobile/desktop load. Exercise later paths before treating it as removable. Consider splitting questionnaires if profiling supports it. |
| CSS and fonts | Shared stylesheet is about 14 kB raw, with small compiled Tailwind and lazy lab styles. Lighthouse flagged render-blocking resources but no material unused CSS finding. System Arial and monospace avoid a custom font download. Keep essential styles available at first paint. |
| Media inventory | Build totals 87,684,474 bytes across 34 files. `Final Background Video 2.mp4`, `left-hero.mp4` and `Timeline 1.mp4` total 79,537,952 bytes. No active references or homepage downloads observed. Review `ButtonLeft1.png`, both legacy tutoring PNGs and `Pic1.jpg`/`Pic3.jpg` too. Check inbound links and archival needs before any removal. Retain `Pic2.jpg` for the questionnaire. Published bytes and page transfer are different measures. |
| Canvas | Instrumented drawing on the active hero and biology canvases showed about 45 clears each over separate 1.5 s samples, zero on the settled reduced-motion hero and zero offscreen in the sampled case. Keep visibility gating, DPR limits, pause controls and lazy loading. These counts do not measure GPU cost or battery drain. Profile longer sessions on a physical phone. |
| Third parties and cache | Reviews use a same-origin no-store API, Google images and listing links. The optional video delays YouTube work. Retain [Google Places attribution and storage rules](https://developers.google.com/maps/documentation/places/web-service/policies). Fingerprinted JS/CSS showed a one-year shared cache directive. HTML, portrait and unversioned shared files revalidate. Fingerprint new derivatives before extending cache lifetimes. Avoid caching live review content without permission. |

### WCAG 2.2 AA spot checks

**Strengths.** Skip navigation, native links and buttons, visible focus styling, menu state and Escape focus return, labelled controls, live announcements, progress values and focused failure alerts are in place. Review rotation supports pause and reduced motion. The hero offers pause and arrow rotation. Biology and chemistry offer keyboard inspectors. Math and physics provide labelled sliders, arrow controls and numeric values. `MoleculeViewer.jsx`, `lab/Viewer.jsx`, `lab/Laboratory.jsx`, `lab/Experiments.jsx` and `lab/usePlot.js` are the key regression surfaces.

| Priority | Observation | Remediation and verification |
|---|---|---|
| High | Lighthouse found five unnamed linked reviewer avatars with empty alt and separate author links. The hero link name reformats the visible rating, e.g. 5.0 becomes 5. | Group avatar and author in one named link, preserving attribution. Include the visible rating and count in the accessible name. Check speech input and screen readers. |
| High | Focus returned to the document body upon entering the student flow and advancing to the level question. Some questions use placeholders and ARIA names, and availability has two H1s. | Move focus to the new step heading, indicate step position, use one H1 and persistent visible labels. Retest Back, errors and mobile keyboard obstruction. |
| High | Lighthouse flagged both questionnaire links. At 390 px they measured about 174×23 and 164×23. One summary measured 351×21. | Increase comfortably tappable padding, preferably toward 44 px. Check the 24 CSS px minimum and its spacing/inline exceptions before assigning violations. |
| Medium | The inline scheduling link depends on color. Mint versus adjacent small text is about 1.40:1. The gold focus outline on the pale founder panel is about 1.59:1. | Underline inline links at rest. Use a contrasting ring on light surfaces. Verify focus at zoom and in forced colors. |
| Medium | Calculated opaque CSS pairs in `public/stem.css` give 11.57:1 CTA text, 11.19:1 body text and 6.05:1 pale-panel teal. Input border versus panel is about 2.85:1. | Retain the strong text pairs. Strengthen boundaries where needed to identify controls. Check hover, selected, disabled and error states on every background. |

This sample against [WCAG 2.2](https://www.w3.org/TR/WCAG22/) cannot establish full conformance. Test NVDA/Chrome, VoiceOver/Safari, 200–400% zoom, keyboard-only and touch on actual devices. Verify each graph’s meaning and model assumptions are available without sight, drag or color. Check that changing values are understandable without excessive announcements, reviews stay paused during reading and the video has accurate captions.

## External checks still needed

| Owner or account | Read-only evidence to obtain before implementation decisions |
|---|---|
| Search Console and DNS | Ownership method, indexed pages, rendered HTML, selected canonical, soft 404s, confirmation exclusion, sitemap history and query/page/device baseline. Inspect the homepage and scheduler first. |
| Google Business Profile | Verified listing, public name, website, phone, actual service areas, address visibility, appointment destination and review links. Confirm eligibility and avoid extra location listings without real operations. |
| Vercel and field data | Effective redirects, fallback behavior and cache headers. Check whether Analytics or Speed Insights is enabled and whether CrUX has representative field data. |
| Meta, GA4 and GTM | Check for existing properties, tags, automatic events, advanced matching, server-side events, consent settings, duplicate rules and any older URL-based conversion. Confirm a thank-you visit alone cannot count as a lead in account rules. |
| Formspree and owner | Verify guardian enforcement, anti-spam, retention, notification routing, retry behavior and existing delivery evidence without exporting customer data. Confirm phone necessity, service boundaries, course limits and video accuracy. |

## Recommended sequence and effort

Planning ranges assume one developer familiar with the codebase. They exclude waiting for account access, copy approval, legal review and search recrawling.

| Order | Estimated effort | Dependency, main risk and completion check |
|---|---|---|
| 1. 4B SEO infrastructure | Medium, 3–5 days. Add 2–4 days for home prerendering if needed. | Confirm host rules and canonical domain. Regression-test existing paths, unknown URLs, valid head metadata, raw links, sitemap, hydration and one initial PageView. |
| 2. 4D safeguard before wider rollout | Small to medium, 1–3 days depending on provider | Verify receiving-side capabilities and privacy decisions. Block unconfirmed K–8 requests in both script states. Retain all four working paths. |
| 3. 4C page pilot | Medium, 3–5 days for template and two pages, then roughly 1–2 days per approved page | Needs distinct copy and confirmed offerings. Verify unique HTML, internal links, mobile layouts and inquiry access. Assess queries and overlap before expanding. |
| 4. 4D remaining inquiry work | Medium, 2–4 days | Agree on phone policy, success definitions and consent. Retest 48 combinations, duplicate clicks, failures, retry, focus, direct visits and refresh with mocks. |
| 5. 4E performance and accessibility | Medium, 3–5 days | Apply accessibility fixes as templates change. Compare the same browser profiles, real devices and assistive technology. Preserve the approved photography, lab behavior and layout. |

**Decision for owner review** — Approve the URL and rendering approach, confirm the K–8 enforcement plan and select the first two genuinely useful pages. No Phase 4B work has started.
