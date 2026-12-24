# Top Level Tutoring

## Approved business direction

Arie Keuning is the founder and lead tutor. Top Level Tutoring is an educational company serving Greater Sacramento, including Folsom and El Dorado Hills. The company is preparing to expand and recruit additional tutors.

**Primary customer action — Request a Session.** A request is an inquiry. A booking requires follow-up confirmation.

- Every session costs **$50 per hour**, including the first. No introductory discounts or free tutoring.
- Give both formats equal prominence and the same price. In-person tutoring serves the local community. Online tutoring uses Zoom and interactive whiteboards.
- Collect and submit the customer's preference for In-person, Online or Either / No preference.
- Serve Elementary School (K–5), Middle School (6–8), High School (9–12) and College / University. Tailor subject suggestions and questions to each level. Use parent or guardian contact information for K–8.
- Identify Arie as Founder and Lead Tutor. Do not imply additional instructors are currently available.

## Approved design direction

- The approved **Immersive STEM** reference is `design-reference/Top-Level-STEM.html`. Keep that local file out of Git and the production build. Preserve its stair-step mark, midnight navy (#061326), luminous teal (#57f3dc), Arial and monospace hierarchy, illuminated grid, light founder section and dark inquiry panel.
- The owner approved the Phase 2 design, including mobile, at `phase-2-approved`. Preserve the mobile and tablet layout. Size larger desktops by CSS viewport width, with a 1650px maximum content width and narrower forms. The hero rating links to the Google Reviews section and uses the same live data.
- Keep the hero headline “Math and science, made clear.” and the separate hero viewer with methane, water and staggered ethane. Preserve “Bring the problem that stumped you.” and all four subject tabs.
- The owner approved the Phase 3A implementation at `phase-3a-approved`. Preserve the 21-pair B-DNA and eight-molecule labs from `design-reference/STEM-Lab.html`, including the supplied geometry, lighting and inspectors.
- The owner approved `design-reference/Math-Physics-Lab.html` as the Phase 3B reference. Math explores slopes on four curves and identifies the secant as undefined at zero gap. Physics uses equal spatial scales, constant gravity and level ground without air resistance. Preserve the individual visual styles within the shared lab panels.
- Keep both prototypes local and excluded from builds. Load labs on demand. Preserve keyboard and touch access, natural scrolling, reduced-motion support and readable model assumptions.
- Use the original embedded JPEG extracted to `public/arie-keuning.jpg`. Preserve Arie's authentic appearance. Responsive cropping is appropriate. No facial reconstruction, skin smoothing or replacement photography.
- Design mobile-first, support reduced motion and prioritize accessibility, performance and conversion.
- Simplify onboarding and keep Request a Session easy to find. Preserve Google Reviews and keep the readiness quiz optional.

## Phase 4B search and inquiry direction

- Keep React and CRA. Serve useful HTML immediately with absolute production canonicals under `https://www.topleveltutoring.com`. The static homepage summary is replaced when React mounts. Keep it, the scheduler and the JSON-LD consistent with `src/business.js`. Keep the Pixel initialization outside the React root.
- Subject and service-area destinations use clean paths. `/folsom-tutoring` remains a reserved example. Use shared build-time HTML templates and a published-page inventory with distinct content, links, metadata and sitemap entries. Add exact path mappings only for real documents. Preserve existing `.html` destinations, hashes, API routes and true 404s. No browser automation in the production build.
- Keep K–8 adult confirmation on all four forms. When the scheduler cannot initialize validation, show direct adult contact instructions without a submittable form. Browser checks alone cannot enforce provider acceptance.

## Phase 4C.2 mathematics direction

- The owner approved the local `design-reference/Math-Tutoring.html` prototype. Preserve “Math finally makes sense.”, the sine wave with tangent, four grade-level exercises, shared calculus lab, original founder photo, FAQ and request path. Keep references out of production and Git. The integrated page awaits visual review.
- `/math-tutoring` is the first implemented clean path. `scripts/pages.js` renders `pages/math-tutoring.html` using shared `src/company.json` data, production metadata and the CRA asset manifest. Keep the shared React graph deferred, preserve the homepage lab and maintain exact mappings in `vercel.json` and `public/sitemap.xml`. Future landing pages need separate approval.
- Math requests prefill an editable subject. Carry only a level explicitly selected by the visitor via one-time session storage with a 60-second validity window. If absent or unavailable, ask for the level. Keep level information out of the URL and enforce K–8 safeguards on arrival and edits.

See [PROGRESS.md](PROGRESS.md) for implementation status.
