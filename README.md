# ORIENTIVE Website

오리엔티브(ORIENTIVE)의 공식 숙박사업 서비스 홈페이지입니다.

## Published site
- Canonical: https://orientive.co.kr/
- GitHub repository: `jyhome1228-cyber/orientmode`
- Deployment: GitHub Pages from `main` branch, root directory; `CNAME` contains `orientive.co.kr`.

## Public pages
- Home / About / Business (six service-detail pages)
- Performance / Portfolio
- Solutions (BASIC, GROWTH, PREMIUM)
- Insights / Contact
- `cases/`, `service/`: legacy URL redirects, not standalone content.

## Front-end implementation
- Static HTML, CSS and JavaScript (no mandatory build step).
- Global navigation: `assets/js/navigation.js` and `assets/js/sitemap-dropdown-2026.js`.
- Consultation invitation: `assets/js/site-consult-float-2026.js`.
- Main concern selector: `assets/js/home-needs-2026.js` (user-controlled; no automatic rotation).
- Images include project-supplied CDN photographs and repository assets. Do not describe visualization/concept images as proven completed projects.

## Contact delivery — IMPORTANT
`assets/js/contact-api-config.js` currently has **no API URL or Turnstile site key**. The contact form therefore opens the visitor's email application or supports copying the inquiry text. **Opening the email composer does not mean submission.** Visitors must send the email themselves. Do not claim automatic submissions, database persistence, or admin notifications are live.

## Temporary maintenance notice
`assets/js/navigation.js` currently displays a once-per-tab-session maintenance announcement until dismissed. Review this behaviour before treating the site as fully launched.

## Evidence and claims
- Keep the Orient Group's historical operating record distinct from ORIENTIVE third-party client case performance.
- Respect historical date ranges and partial-month inclusion in revenue figures.
- Use verified source data for claims and avoid fabricated increases or customer performance.

## Quality assurance
See `docs/QA-2026-12-15.md` for the latest static review, issues and still-required real-device/browser verification.
