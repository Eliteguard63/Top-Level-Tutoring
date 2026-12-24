# Project progress

## Repository baseline

Phase 1 is complete on `website-redesign` through `f9d856a`. Local `main` and backup tag `pre-redesign-backup` both point to `c72b317`. No push, deployment or merge was performed. The original [audit](WEBSITE_AUDIT.md) is preserved locally as an untracked file.

The site uses React 18, Create React App, Tailwind CSS and Framer Motion. Scheduling and confirmation are standalone HTML pages. The visual redesign has not started.

## Completed

- `0945bfb` unified pricing at $50 per hour, updated inquiry and confirmation copy, and added format preference to all four Formspree paths.
- `48ed992` added submission locks, error handling and retries with retained input. Removed duplicate initial Pixel PageViews and gated Leads on confirmed submissions. Fixed parent and student Back navigation and quiz completion progress.
- `f9d856a` excluded local environment settings while preserving example files. Google Reviews and the optional readiness quiz remain in place.

## Validation and open issues

- Phase 1 production build passed. All eight mocked tests passed. The customer-facing source scan found no obsolete tutoring offers. No live inquiries or analytics were sent during tests.
- Local preview returned HTTP 200 at `http://localhost:3000` after a process-only localhost fallback. Standard `npm start` failed with an empty `allowedHosts[0]`. No permanent fix was applied.
- Warnings remain for deprecated Node and webpack dev-server APIs, outdated Browserslist data and an unmatched Tailwind safelist pattern.
- Verify live Formspree delivery, Meta attribution, Google Reviews, responsive layouts and embedded video pricing before release. Large media and broad Tailwind safelisting remain performance concerns.

## Planned work

1. **Phase 2 — Visual redesign and onboarding.** Follow [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md). Both current onboarding flows offer only High School and College. Add Elementary and Middle School and simplify the request path.
2. **Performance and release validation.** Optimize assets and CSS, test accessibility and reduced motion across devices, and verify integrations. Obtain explicit approval before pushing or deploying.
