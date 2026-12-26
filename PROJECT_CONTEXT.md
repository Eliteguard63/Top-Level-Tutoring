# Top Level Tutoring

## Approved business direction

Arie Keuning is the founder and lead tutor. Top Level Tutoring is an educational company serving Greater Sacramento, including Folsom and El Dorado Hills. The company is preparing to expand and recruit additional tutors.
Arie’s major is Biochemistry and Molecular Biology. He approves either subject name alone or the full major name in page bios.

**Primary customer action — Request a Session.** A request is an inquiry. A booking requires follow-up confirmation.

- Every session costs **$50 per hour**, including the first. No introductory discounts or free tutoring.
- Give both formats equal prominence and the same price. In-person tutoring serves the local community. Online tutoring uses Zoom and interactive whiteboards.
- Collect and submit the customer's preference for In-person, Online or Either / No preference.
- Serve Elementary School (K–5), Middle School (6–8), High School (9–12) and College / University. Tailor subject suggestions and questions to each level. Use parent or guardian contact information for K–8.
- Use “we,” “us” and “our” for Top Level Tutoring in service descriptions, FAQs and session requests. Reserve first-person singular for Arie’s founder introduction.
- Identify Arie as Founder and Lead Tutor. Do not imply additional instructors are currently available.

## Phase 4C consistency

- Keep the approved UC Davis credentials in the first-person founder section and adapt the teaching example to the audience. Use the original photo with the shared city crop. Keep the homepage video.
- Group tutoring links by subject, grade level and location. Show contact options and privacy links. Keep Instagram and Facebook links specific to the business. Do not substitute personal profiles.
- Use mandatory wording for parent or guardian requests through grade 8. Confirm availability before booking. Preserve editable subject, school and format choices.

## Phase 4D booking flow

- Open the scheduler directly from subject, school and city pages. Keep the regional form on the Sacramento page. Carry forward relevant editable selections, keeping grade level out of URLs.
- Show the rate, follow-up expectations and Google reviews link near the scheduling form. Keep the short homepage form available from both optional questionnaire introductions and show progress in each flow.
- Offer on-demand Google reviews by each landing page request with a direct Google Maps fallback. Leave the resizable message field unchanged.
- Distinguish the five website forms. Send a Lead only for a confirmed tutoring request, excluding general questions. Preserve the fixed campaign labels and privacy rules described in PHASE_4_MARKETING.md. The website release does not launch advertising.

## Phase 4E reliability and accessibility

- Serve the original founder JPEG with the approved crop on every device. Keep both questionnaires and their animation code in the initial application bundle. Continue loading optional STEM labs on demand.
- Preserve step focus, visible field labels, mobile tap targets, contrast and automated regression checks. Continue browser, search and simulation checks. Leave legacy media in place pending review.

## Approved design direction

- The approved **Immersive STEM** reference is `design-reference/Top-Level-STEM.html`. Keep that local file out of Git and the production build. Preserve its stair-step mark, midnight navy (#061326), luminous teal (#57f3dc), Arial and monospace hierarchy, illuminated grid, light founder section and dark inquiry panel.
- The owner approved the Phase 2 design, including mobile, at `phase-2-approved`. Preserve the mobile and tablet layout. Size larger desktops by CSS viewport width, with a 1650px maximum content width and narrower forms. The hero rating links to the Google Reviews section and uses the same live data.
- Keep the hero headline “Math and science, made clear.” and the separate hero viewer with methane, water and staggered ethane. Preserve “Bring the problem that stumped you.” and all four subject tabs.
- The owner approved the Phase 3A implementation at `phase-3a-approved`. Preserve the 21-pair B-DNA and eight-molecule labs from `design-reference/STEM-Lab.html`, including the supplied geometry, lighting and inspectors.
- The owner approved the Phase 3B implementation based on `design-reference/Math-Physics-Lab.html`. The combined four-lab experience is live at `phase-3-release`. Math explores slopes on four curves and identifies the secant as undefined at zero gap. Physics uses equal spatial scales, constant gravity and level ground without air resistance. Preserve the individual visual styles within the shared lab panels.
- Keep both prototypes local and excluded from builds. Load labs on demand. Preserve keyboard and touch access, natural scrolling, reduced-motion support and readable model assumptions.
- Use the original embedded JPEG extracted to `public/arie-keuning.jpg`. Preserve Arie's authentic appearance. Responsive cropping is appropriate. No facial reconstruction, skin smoothing or replacement photography.
- Design mobile-first, support reduced motion and prioritize accessibility, performance and conversion.
- Simplify onboarding and keep Request a Session easy to find. Preserve Google Reviews and keep the readiness quiz optional.

## Phase 4B search and inquiry direction

- Keep React and CRA. Serve useful HTML immediately with absolute production canonicals under `https://www.topleveltutoring.com`. The static homepage summary is replaced when React mounts. Keep it, the scheduler and the JSON-LD consistent with `src/business.js`. Keep the Pixel initialization outside the React root.
- Subject and service-area destinations use clean paths. The owner approved starting `/folsom-tutoring` with a Folsom Dam learning activity. Use shared build-time HTML templates and a published-page inventory with distinct content, links, metadata and sitemap entries. Add exact path mappings only for real documents. Preserve existing `.html` destinations, hashes, API routes and true 404s. No browser automation in the production build.
- Keep K–8 adult confirmation on all four forms. When the scheduler cannot initialize validation, show direct adult contact instructions without a submittable form. Browser checks alone cannot enforce provider acceptance.

## Phase 4C.2 mathematics direction

- The owner approved the local `design-reference/Math-Tutoring.html` prototype. Preserve “Math finally makes sense.”, the sine wave with tangent, four grade-level exercises, shared calculus lab, original founder photo, FAQ and request path. Keep references out of production and Git. The integrated page awaits visual review.
- `/math-tutoring` is the first implemented clean path. `scripts/pages.js` renders `pages/math-tutoring.html` using shared `src/company.json` data, production metadata and the CRA asset manifest. Keep the shared React graph deferred, preserve the homepage lab and maintain exact mappings in `vercel.json` and `public/sitemap.xml`. Future landing pages need separate approval.
- Math requests prefill an editable subject. Carry only a level explicitly selected by the visitor via one-time session storage with a 60-second validity window. If absent or unavailable, ask for the level. Keep level information out of the URL and enforce K–8 safeguards on arrival and edits.

## Phase 4C.3 geographic direction

- Use the approved local `design-reference/Sacramento-Tutoring-20.html` for `/sacramento-tutoring`. Its 20 places are examples. Accept inquiries equally throughout Greater Sacramento, including unlisted towns and omitted locations. Arie personally confirms availability and scheduling at mutually agreed in-person locations. Avoid geographic rejection, radius or travel-time rules, residential addresses, implied offices and door-to-door guarantees.
- Offer in-person and online tutoring via Zoom with interactive whiteboards equally at $50/hour from the first session. Keep the map optional, “Another community” editable and all inquiry selections changeable. Apply the shared K–8 guardian rules. Send a supplied town only with the inquiry. Keep personal details and free text out of analytics and URLs.
- Keep map and crawlable place names together in `pages/sacramento-communities.json`. Preserve [Census place](https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_gaz_place_06.txt) and [water](https://www.census.gov/cgi-bin/geo/shapefiles/index.php?layergroup=Water&year=2024) credits and the [Mapzen/AWS](https://registry.opendata.aws/terrain-tiles/) and [USGS/NOAA attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) in `scripts/sacramento.js`.
- Future location pages require separate approval and useful, distinct local content. Use the shared `scripts/pages.js` inventory, initial HTML, a service linked to the same organization, a unique canonical, internal links, sitemap entry, exact rewrite and alias redirects. The owner approved both Folsom and El Dorado Hills. Keep other unpublished destinations as genuine 404s.

## Phase 4C.4 chemistry direction

- Preserve the approved `design-reference/Chemistry-Tutoring.html` design for `/chemistry-tutoring`, including “See how chemistry fits together.”, the rotating planar benzene ring, toggleable schematic π density, four course exercises, water/CO₂ polarity and the shared eight-molecule laboratory. Keep the orbital illustration qualitative and retain the laboratory’s measurement caveats.
- Use the subject-page template, lazy React lab and editable Chemistry scheduling preset. Only an explicit High school course selection specifies a single academic level. Foundations, AP & college and Organic leave the level open. Use one-time session storage for the level, expire it after 60 seconds and preserve the K–8 guardian check on edits. Keep student information out of URLs.

## Phase 4C.5 biology direction

- Use only the approved `design-reference/Biology-Tutoring-v2.html` for `/biology-tutoring`. Preserve “See how life works.”, four course exercises, the founder introduction, the interactive fork, matching exercise and educational limitations. Keep the homepage's separate 21-pair laboratory intact.
- The right-handed V2 hero has 25 pairs at about 10.5 pairs per turn. Keep bases anchored to continuous backbones, with two dotted bonds for A–T and three for G–C. At maximum opening nine pairs remain joined to show the fork. Show antiparallel templates, continuous leading synthesis and discontinuous lagging synthesis, both 5′ to 3′.
- Preset editable Biology. Carry explicit Elementary, Middle school and High school choices through the shared one-time handoff. The default example and combined AP & college tab leave the grade open. Preserve K–8 guardian safeguards.

## Phase 4C.6 physics direction

- Preserve the approved `design-reference/Physics-Tutoring.html` design at `/physics-tutoring`, including “What keeps a satellite in orbit?”, illuminated Earth, timed trajectory, three presets, four course exercises, founder photo and shared projectile lab. Keep physics-specific animation code off the homepage.
- Use horizontal launch 6,371 km above a sphere of radius 6,371 km with GM = 398,600.44 km³/s². Fit the complete bound trajectory, stop impacts at the surface, and explain when an escape path continues out of view. Keep illustrative sizes and time acceleration distinct from the physical calculations. Retain the shared projectile model’s equal spatial scales and assumptions.
- Use editable Physics and carry only explicit Elementary, Middle school or High school choices. The initial example and combined AP & college choice leave level open. Preserve K–8 checks, both formats and the shared $50 hourly rate.

## School landing pages

- Use the three approved prototypes in `design-reference/School-Tutoring.zip` for `/elementary-tutoring`, `/middle-school-tutoring` and `/high-school-tutoring`. Preserve the cookie fractions, equation balance and vertex-form graph, three exercises per page, responsive layout and shared founder image.
- Link the existing homepage level list and matching subject exercises. Keep the editable school level out of URLs and retain K–8 guardian checks. Additional location pages require separate approval.
- Use `design-reference/College-Tutoring.html` for `/college-tutoring`. Preserve the first-order kinetics curve, moving tangent, two-minute half-life and three course exercises. Keep College / University editable and suggest a subject only after course selection.

See [PROGRESS.md](PROGRESS.md) for implementation status.
