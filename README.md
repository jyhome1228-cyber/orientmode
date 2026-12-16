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

## Inquiry and visitor backend — Firebase preparation\n- Planned backend: Firebase Authentication, Cloud Firestore, App Check, Cloud Functions (Seoul).\n- Administrator: `admin/index.html` with authenticated inquiry management, daily/weekly/monthly visitor stats.\n- Configure `assets/js/firebase-config-2026.js`, deploy `firestore.rules` and `functions/`.\n- Until Firebase is configured and deployed, the public contact form keeps its manual email composer flow and analytics remains uncollected.\n- See `docs/firebase-admin-setup-2026.md` for deployment and privacy prelaunch steps.\n- Legacy `api/*.js`, `supabase/` and the previous Supabase admin setup are archived implementation references and are **not** the intended current deployment.\n\n## Temporary maintenance notice
The public maintenance overlay is disabled unless an explicit `maintenance-preview=1` query is used.

## Evidence and claims
- Keep the Orient Group's historical operating record distinct from ORIENTIVE third-party client case performance.
- Respect historical date ranges and partial-month inclusion in revenue figures.
- Use verified source data for claims and avoid fabricated increases or customer performance.

## Quality assurance
See `docs/QA-2026-12-15.md` for the latest static review, issues and still-required real-device/browser verification.
