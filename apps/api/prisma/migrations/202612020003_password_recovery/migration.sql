ALTER TABLE "Admin" ADD COLUMN "resetHash" TEXT, ADD COLUMN "resetExpires" TIMESTAMP(3), ADD COLUMN "authVersion" INTEGER NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX "Admin_resetHash_key" ON "Admin"("resetHash");
