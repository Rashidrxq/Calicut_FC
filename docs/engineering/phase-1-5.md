# Phase 1.5 — Comprehensive regression tests

Base production commit b397fb4c7d5d8e72f9567ced29b39b89d09eae3d, verified READY. Testing-only changes; no application, CSS, asset, route, SEO or dependency-lock changes. Existing Phase 1 baseline workflow still compares 150 Chromium screenshots to immutable artifact 15262196996. Cross-engine comparison is functional rather than pixel-for-pixel because browser rasterization differs.

## Coverage

- Chromium, Firefox and WebKit on Linux via Playwright. Each engine visits all 50 existing routes at desktop width in both kit themes and eight representative routes at mobile width in both themes. Each engine runs four invalid-form scenarios and six interaction scenarios (keyboard/mobile navigation, theme round trip, legacy redirect, news carousel, demo ticket wallet). Each checks sitemap, robots, and HTTP 404.
- Chromium runs axe-core 4.10.3 (test-only installation outside project) on every desktop route in both themes with WCAG A/AA tags. Serious/critical findings fail the gate; all detected violations and incomplete/manual-review items remain in JSON evidence. Automated accessibility tests do not certify WCAG compliance. No visual fixes made to satisfy axe.
- The separate production smoke workflow checks all 50 live routes, sitemap, robots, 404 and JS-disabled homepage/ticket prerender. It makes no form submissions to production. Before merge it checks the currently deployed Phase 1.4 site. After merge, dispatch the workflow on main once Vercel's production alias is confirmed to serve the exact merged SHA. A smoke pass alone does not establish deployment identity.
- All original unit tests, empty-data checks, browser journeys, and strict visual comparisons remain required. Any serious/critical accessibility finding, functional failure, SEO mismatch or visual regression blocks merge. Artifacts preserve failures. No baseline regeneration or ignored violations.

## Local run

Build and start `node scripts/serve-phase1-candidate.mjs`, install Playwright browsers. For Chromium provide AXE_SCRIPT as the absolute path to the pinned axe.min.js from a separate test-only installation. Run `TEST_BROWSER=chromium node scripts/phase15-regression.mjs` (or firefox/webkit). On Windows use PowerShell environment syntax. Production smoke uses TEST_ORIGIN=https://calicut-fc.vercel.app and PRODUCTION_SMOKE=1. Reports are under test-results/phase-1-5/.
