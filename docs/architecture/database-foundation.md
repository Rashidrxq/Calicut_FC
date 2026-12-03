# Phase 4.2 initial database slice

For current setup and verification, see the [backend delivery guide](backend-delivery.md). The notes below record earlier implementation milestones.

PostgreSQL 16, Prisma 6.19.0 (candidate pin subject to audit), Player and Honour draft models only. Not a complete CMS schema. No real user data or production import. CI uses disposable database, applies migration, seeds twice, checks unique constraint and rollback, then health HTTP tests. Lockfile must be refreshed from CI and npm ci restored before certification. Local compose is development only. Readiness checks database; liveness independent. Remaining: full field audit, remaining models, published snapshots, backup/restore, failure readiness test, full ESLint. No frontend changes.

CI 46226206864 passed migrations, seed, lint, API and database tests but failed audit (four high severity findings). Upgrade all Prisma packages to audit-recommended 7.10.1, generated CommonJS client and pg adapter; retain existing SQL migration. New CI required. Export DATABASE_URL before Prisma CLI; compile before seed.
