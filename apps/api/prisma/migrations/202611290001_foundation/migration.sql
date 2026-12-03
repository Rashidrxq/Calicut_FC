CREATE TYPE "PublicationStatus" AS ENUM ('DRAFT','PUBLISHED','ARCHIVED');
CREATE TABLE "Player" (
 "id" UUID NOT NULL, "slug" TEXT NOT NULL, "name" TEXT NOT NULL, "number" INTEGER NOT NULL CHECK ("number" >= 0), "position" TEXT NOT NULL, "country" TEXT NOT NULL, "photo" TEXT, "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Player_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Player_slug_key" ON "Player"("slug");
CREATE INDEX "Player_status_position_idx" ON "Player"("status","position");
CREATE TABLE "Honour" (
 "id" UUID NOT NULL, "season" INTEGER NOT NULL, "year" INTEGER NOT NULL, "honour" TEXT NOT NULL, "summary" TEXT, "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Honour_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Honour_season_honour_key" ON "Honour"("season","honour");
