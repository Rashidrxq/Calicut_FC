# Design Integrity and Quality Protection

The approved Calicut FC experience is a release requirement, not an optimization target. All engineering changes must preserve visual identity, layout, typography, image quality, animation, interaction, responsive behavior, accessibility, and SEO unless the owner explicitly approves a specific change.

## Required release gates

- Run the existing build, unit tests, architecture audit, hydration checks, empty-data checks, screenshot comparison, three-browser interaction and accessibility checks. Production smoke checks the deployed site, not the candidate.
- Keep the original and reviewed v1.5 baseline archives and their SHA-256 values; compare 150 route/viewport captures using the existing global 0.05%, channel 12 and local 15% thresholds. Never regenerate references or relax tolerances to hide a regression.
- Run the design integrity lock check. It pins existing local media, selected animation and hero sources, feature CSS, SEO static files and existing QA evidence/scripts. A changed protected file requires explicit owner approval and reviewed evidence before updating the lock. New content or responsive derivatives may be added without replacing originals. Do not treat the lock as proof of runtime visual equivalence.
- Preserve both kit themes, native keyboard behavior, focus, reduced motion, responsive geometry, canonical URLs, metadata, sitemap, robots and hydration. Never replace custom design with generic UI, remove motion for a score, or degrade images without approval.
- For any intentional change to motion, imagery, styling or interaction, provide before/after evidence at desktop/tablet/mobile, both themes as applicable, and normal-motion recordings or interaction checks. Static reduced-motion screenshots alone cannot certify motion. Check externally hosted imagery separately.
- Do not merge if a required gate is failed, skipped, missing, or pending. No automatic baseline or lock updates. Owner must approve intentional design changes, baseline updates and any exception. Keep PR draft until release approval.

## Enforcement and limitations

The regression workflow runs the lock check and existing visual gates; browser and regression workflows also run for PRs targeting main. The lock is a versioned Git blob digest manifest, not a security boundary: a contributor who can change CI or the manifest can bypass it. Repository rulesets/required checks and independent owner review are needed to enforce this against direct pushes or unauthorized edits. Existing GitHub artifact retention is finite; archive both approved baseline ZIPs permanently before expiry. No baseline is recreated from the candidate. Current tests do not exhaustively cover every animation frame, remote asset or device. Preserve original design in any unresolved case.
