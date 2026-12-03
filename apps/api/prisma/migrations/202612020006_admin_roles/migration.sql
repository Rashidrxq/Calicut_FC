CREATE TYPE "AdminRole" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'EDITOR');

ALTER TABLE "Admin" ADD COLUMN "role" "AdminRole" NOT NULL DEFAULT 'ADMIN';

-- Promote the earliest existing active administrator to SUPER_ADMIN
UPDATE "Admin"
SET "role" = 'SUPER_ADMIN'
WHERE "id" = (
  SELECT "id" FROM "Admin" WHERE "disabled" = false ORDER BY "email" ASC LIMIT 1
);
