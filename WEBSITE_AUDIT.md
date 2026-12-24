# Top Level Tutoring — Repository Audit

**Overall assessment:** The website has a solid foundation for a major redesign. The main concerns are inaccurate conversion tracking, duplicated application logic, excessive asset sizes, and maintainability.

I recommend preserving the existing functionality while restructuring the frontend.

**No files were modified. No secrets were exposed.**

## 1. Git status and rollback safety

| Check | Result |
|---|---|
| Current branch | `main` |
| Latest commit | `c72b317` |
| Commit message | Update scheduling button text number two |
| Working directory | 🟢 Clean |
| Uncommitted changes | None |
| Untracked files | None |
| Local `origin/main` reference | Matches current commit |
| Existing secondary branch | `google-reviews-preview` |
| Backup tags | None |

**You have a safe Git rollback point at `c72b317`.**

Before redesigning, I recommend creating a permanent backup tag and a separate redesign branch.

```bash
git tag pre-redesign-backup c72b317
git switch -c website-redesign
```

I have not executed these commands. Remote synchronization was assessed using local Git references without fetching.

## 2. Prioritized findings

### 🔴 High priority — Address before or during redesign

| Issue | Finding | Recommendation |
|---|---|---|
| Incorrect conversion tracking | Both scheduling and thank-you pages fire Meta Pixel `Lead` events. Visiting the scheduling page alone counts as a lead. | Record conversions only after successful submissions. |
| Duplicate page views | `index.html` and `App.js` both trigger initial PageView events. | Centralize analytics tracking. |
| Excessive video size | Homepage autoplay video is **46.4 MB**. | Compress video and implement conditional loading. |
| Broken form navigation | StudentFlow determines the previous step by guessing from subject keywords. ParentFlow skips back to level selection. | Track actual navigation history. |
| Form reliability | All four Formspree submission paths lack network rejection handling and duplicate-submission protection. | Add loading states, error handling and submission guards. |
| Google Reviews API | Every component mount requests fresh data. The endpoint uses `no-store` and has no application-level rate limiting. | Reduce unnecessary requests and review permitted caching and quota controls. |
| Environment protection | `.gitignore` does not exclude `.env` files. | Add environment-file exclusions before further API development. |

### 🟠 Medium priority — Significant technical debt

| Issue | Finding |
|---|---|
| Component architecture | `App.js` exceeds 1,400 lines and contains navigation, quiz logic, animation components, content and forms. |
| Duplicate components | `ParentFlow.jsx` and `StudentFlow.jsx` contain nearly identical implementations totaling approximately 60 KB. |
| Tailwind configuration | An excessively broad safelist generates thousands of unnecessary styles. |
| Inconsistent styling | React uses Tailwind 3, scheduling uses the browser CDN, and thank-you uses Tailwind 2.2.19. |
| SEO | Homepage description still says “Folsom Academic Solutions Website.” |
| Accessibility | Hidden quiz controls remain keyboard-focusable. Several inputs rely on placeholders instead of persistent labels. |
| Responsive layout | Fixed hero heights, forced no-wrap text and restrictive grid widths create potential clipping issues. |
| Testing | No repository test files or automated CI configuration were found. |
| API errors | Google API error details are forwarded to clients, and the frontend displays technical error messages. |

### 🟡 Lower priority — Cleanup

- Unused Typewriter functionality and imports.
- Unused Lucide icons.
- Obsolete CSS utilities and animation definitions.
- Unused media assets.
- Outdated project name in `package.json`.
- Redundant Tailwind content paths.
- Inconsistent formatting and leftover development comments.
- Nested React component definitions that cause unnecessary remounting.

## 3. Performance and asset audit

The repository contains approximately **84 MB of public assets**.

| Asset | Size | Status |
|---|---:|---|
| Final Background Video 2.mp4 | 46.36 MB | Active homepage video |
| left-hero.mp4 | 30.15 MB | No source references found |
| Timeline 1.mp4 | 3.02 MB | No source references found |
| Tutoring Intro Video Logo 1.png | 1.57 MB | No source references found |
| Tutoring Laptop Photo 7.png | 1.37 MB | Ultra-wide layout |
| ButtonLeft1.png | 825 KB | Ultra-wide layout |
| Pic1.jpg | 203 KB | No source references found |

Approximately **35 MB of potentially removable assets** exist. These increase repository and deployment size, although unused files do not automatically increase homepage download size.

### Tailwind performance test

I compiled Tailwind in memory with and without the existing safelist.

| CSS measurement | Current | Without safelist |
|---|---:|---:|
| Unminified CSS | 759 KB | 68 KB |
| Gzipped CSS | 81.8 KB | 11.9 KB |

**Potential CSS reduction of approximately 91% before minification.**

Tailwind also reported that one safelist pattern matches no classes.

These measurements are isolated compilation comparisons. Visual regression testing would be necessary before removing the safelist.

## 4. React architecture

### Current structure

```text
src/
├── App.js
├── index.js
├── index.css
└── components/
    ├── GoogleReviews.jsx
    ├── ParentFlow.jsx
    ├── StudentFlow.jsx
    └── TypewriterList.jsx
```

### Recommended redesign structure

```text
src/
├── App.js
├── components/
│   ├── layout/
│   ├── sections/
│   ├── animations/
│   ├── forms/
│   └── ui/
├── features/
│   ├── google-reviews/
│   ├── readiness-quiz/
│   └── onboarding/
├── hooks/
├── services/
├── data/
└── styles/
```

The biggest architectural improvement would be consolidating both student and parent flows into one configurable onboarding component.

This would reduce duplication and prevent navigation and submission behavior from diverging.

## 5. Dependencies and code quality

| Dependency | Locked version | Assessment |
|---|---|---|
| React | 18.3.1 | Suitable for current functionality |
| React DOM | 18.3.1 | Matches React |
| Framer Motion | 12.23.12 | Retain |
| Lucide React | 0.539.0 | Retain |
| Tailwind CSS | 3.4.17 | Optimize configuration |
| React Scripts | 5.0.1 | Legacy build tooling |
| React Simple Typewriter | 5.0.1 | Appears unnecessary |
| PostCSS | 8.5.3 | Review during tooling migration |
| Autoprefixer | 10.4.21 | Review during tooling migration |

### Static analysis results

- **0 ESLint errors**
- **8 ESLint warnings**
- 22 lockfile package entries marked deprecated.
- Outdated Browserslist data warning.
- No automated tests found.

I recommend considering Vite during the redesign. Keep the tooling migration in a separate commit so any resulting issues are easier to isolate.

## 6. Google Reviews integration

**Existing implementation has several strengths.**

- API key is accessed server-side through an environment variable.
- Responsive carousel supports one, two and three cards.
- Reduced-motion preferences are respected.
- Automatic advancement includes pause handling.
- Google attribution and review links are implemented.
- Resize listeners and interval cleanup are present.

Areas for improvement include request deduplication, graceful fallback content, request timeouts, quota protection and sanitized error responses.

The integration should be preserved during the redesign.

## 7. Responsive design and animations

| Area | Assessment |
|---|---|
| Desktop layout | Established breakpoint structure |
| Mobile navigation | Present, needs keyboard and focus improvements |
| Tablet layout | Potential crowding around intermediate breakpoints |
| Ultra-wide displays | Dedicated 1600px breakpoint implemented |
| Hero section | Fixed heights create clipping risk |
| Animations | Multiple overlapping animation systems |
| Reduced motion | Partially implemented |
| Accessibility | Needs dedicated review |

Specific concerns include:

- Global horizontal overflow hiding can conceal layout problems.
- The video section reserves a minimum 720px center column starting at 1024px.
- Some mobile elements explicitly prevent text wrapping.
- Decorative particles and continuous animations increase rendering work.
- Quiz progress never displays 100% under the current calculation.
- Unprotected localStorage writes could cause failures when browser storage is unavailable.

## 8. SEO and deployment

### SEO improvements

- Replace outdated business metadata.
- Add a meaningful homepage H1.
- Add canonical URLs.
- Add Open Graph and social preview metadata.
- Add structured business data.
- Add `robots.txt` and `sitemap.xml`.
- Add favicon and branded browser icons.
- Prevent indexing of the thank-you page.
- Improve location-specific tutoring content.

### Deployment observations

- The repository appears designed for Vercel deployment.
- The Google Reviews endpoint lives in `api/google-reviews.js`.
- Local React development proxies requests to the production domain.
- No explicit `vercel.json` configuration was found.
- No automated deployment checks were found.
- Generated build files and `node_modules` are properly excluded from Git.

Production environment variables, live API behavior and Vercel dashboard settings were not independently verified.

## 9. Recommended redesign order

| Phase | Work |
|---|---|
| **1 — Preserve** | Create backup tag and redesign branch. |
| **2 — Stabilize** | Fix tracking, forms, navigation and API reliability. |
| **3 — Restructure** | Extract components and consolidate duplicated flows. |
| **4 — Optimize** | Compress media, simplify Tailwind and remove unused code. |
| **5 — Redesign** | Implement new visual identity, layout and animations. |
| **6 — Validate** | Test responsive layouts, accessibility, reviews, forms and analytics. |
| **7 — Deploy** | Preview deployment, regression testing and production release. |

---

## Final verdict

**🟢 Safe to begin a redesign from the current Git commit.**

The existing repository is worth retaining. Its core integrations, onboarding functionality and business content provide a useful foundation.

My recommendation is a **major frontend redesign with a controlled architectural refactor**, preserving the working business functionality throughout.

This was a read-only source audit with in-memory linting and CSS compilation. I did not run a production build, live API requests, form submissions, browser-based visual tests, Lighthouse or an online dependency vulnerability scan.

**Final Git status remains clean. No files were changed.**
