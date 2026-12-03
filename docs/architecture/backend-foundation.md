# Phase 4.1 — isolated self-hosted API

For current setup and verification, see the [backend delivery guide](backend-delivery.md). The notes below record earlier implementation milestones.

Branch starts from the frontend PR base, not its unverified candidate. No public website files changed.
Run: cd apps/api; npm install; npm test; npm start.
Configuration is supplied through process environment (or Node --env-file explicitly). Default binding is loopback.
Health: GET /api/v1/health/live and /api/v1/health/ready. Readiness currently checks application only; database checks belong to Phase 4.2.
Acceptance: compile, configuration rejection tests, HTTP health and sanitized 404 tests, independent CI and dependency audit. Lockfile must be generated and committed before reproducible release certification. No deployment or database provisioned.

Initial CI 46225171229: compilation and 2 tests passed; audit failed with 4 high and 2 moderate findings. Upgrade all NestJS packages together to audit-recommended 11.2.12; retain generated lockfile as CI evidence. Local npm registry DNS unavailable; CI is execution authority. Audit threshold unchanged.

CI 46225382160 passed: 2 tests, zero vulnerabilities, lockfile artifact 15295965756. Record resolved public dependency metadata for connector handoff; switch to npm ci after committing lockfile.

CI 46225458865 succeeded. Committed its exact resolved dependency metadata; CI now uses npm ci. Compiler-based static lint gate checks unused symbols and strict types; full ESLint style rules are deferred.
