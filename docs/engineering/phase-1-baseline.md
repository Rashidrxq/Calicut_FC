# Phase 1.1 — Production baseline

Baseline: `103f8cfe2aeeb14fead5724a77fa1b5355d06ec3` (production deployment `dpl_7LKZ5jAKPp1fYkxdTqjUTYAeEadj`, READY, verified 2026-11-28). No application source, CSS, content, SEO or dependencies changed. Work on `engineering/phase-1-stability` only; do not merge until critical checks pass and evidence has been reviewed.

## Capture

```sh
npm ci
npm run build
npx playwright install chromium
node scripts/capture-phase1-baseline.mjs
```

The branch-only GitHub Actions workflow performs the same checks and uploads `phase-1-production-baseline` with report.json and full-page PNGs. The manifest records 50 paths × 3 viewports = 150 screenshots. Chromium, en-GB, IST, fixed time, device scale 1, reduced motion for stable captures; a separate motion-enabled test verifies hero canvas/glow activation. All journeys use fresh browser contexts and fictional local-only information. No real forms, transactions or emails are submitted.

The script checks HTTP status, prerender route, SEO metadata/canonical/robots, viewport overflow, first-party broken images, browser errors, and selected interactive workflows. Account pages are expected to have noindex. Preserve artifact with the baseline commit before changing code; do not regenerate the original baseline from a changed deployment. Verify production alias still points to the pinned commit before and after capture. Artifact retention is 90 days; download and retain the original ZIP for later comparisons. A screenshot run alone is not a pixel-diff result. Phase 1.2 must compare candidate screenshots under identical runner/browser/viewport/time settings and review any differences. No automatic merge or deploy is configured.

## Status at creation

Production deployment identity verified; screenshot and browser results pending execution. A successful Vercel build alone is not a pass. Report pre-existing defects separately, and do not bypass failed checks.

## Baseline evidence review — 28 November 2026

Original run [46143037026](https://github.com/Rashidrxq/Calicut_FC/actions/runs/46143037026), [artifact 15262196996](https://github.com/Rashidrxq/Calicut_FC/actions/runs/46143037026/artifacts/15262196996). Original archive SHA-256: `4aae7b870bf98517b022331a11880dde073c7bccf3ad4cd893187142548b6774`. ZIP CRC and checksum verified; 150/150 PNG captures, 144/150 page checks passed, 4/10 journeys passed. Representative screenshots reviewed; no candidate pixel comparison yet. No recorded overflow, broken first-party images or metadata failures. All six failed route/viewport checks report React hydration error #418 on / and /tickets. This predates Phase 1 changes. Three test issues identified: ambiguous mobile menu selector, disabled fieldset matcher, duplicated article title in closed details. Corrected the assertions without weakening browser-error detection. Original artifact remains the baseline. Root cause of hydration error pending Phase 1.2 investigation; do not merge. Retain the original ZIP before GitHub artifact expiration.
