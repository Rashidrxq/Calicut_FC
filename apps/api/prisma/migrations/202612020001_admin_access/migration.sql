CREATE TABLE "Admin" (
  "id" UUID PRIMARY KEY, "email" TEXT NOT NULL UNIQUE,
  "inviteHash" TEXT UNIQUE, "inviteExpires" TIMESTAMP(3),
  "credentialId" TEXT UNIQUE, "publicKey" BYTEA, "counter" BIGINT NOT NULL DEFAULT 0,
  "disabled" BOOLEAN NOT NULL DEFAULT false
);
CREATE TABLE "AdminSession" (
  "digest" TEXT PRIMARY KEY, "adminId" UUID NOT NULL REFERENCES "Admin"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "expires" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "AdminSession_expires_idx" ON "AdminSession"("expires");
CREATE TABLE "AdminChallenge" (
  "digest" TEXT PRIMARY KEY, "challenge" TEXT NOT NULL, "purpose" TEXT NOT NULL, "adminId" UUID,
  "expires" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "AdminChallenge_expires_idx" ON "AdminChallenge"("expires");
