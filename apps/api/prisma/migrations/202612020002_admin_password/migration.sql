ALTER TABLE "Admin" ADD COLUMN "passwordHash" TEXT;
CREATE TABLE "AdminPasswordAttempt" ("key" TEXT NOT NULL, "windowStart" TIMESTAMP(3) NOT NULL, "count" INTEGER NOT NULL, CONSTRAINT "AdminPasswordAttempt_pkey" PRIMARY KEY ("key"));
CREATE INDEX "AdminPasswordAttempt_windowStart_idx" ON "AdminPasswordAttempt"("windowStart");
