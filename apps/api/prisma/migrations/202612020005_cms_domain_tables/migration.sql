-- Enums for new domain modules
CREATE TYPE "MatchStatus" AS ENUM ('SCHEDULED', 'LIVE', 'COMPLETED', 'POSTPONED');
CREATE TYPE "MatchEventType" AS ENUM ('GOAL', 'ASSIST', 'YELLOW_CARD', 'RED_CARD', 'SUBSTITUTION');
CREATE TYPE "MomentKind" AS ENUM ('VIDEO', 'PHOTO', 'HIGHLIGHT');
CREATE TYPE "ReservationStatus" AS ENUM ('HELD', 'CONFIRMED', 'CANCELLED', 'EXPIRED');

-- Add remaining audit columns to existing domain tables
ALTER TABLE "Player"
  ADD COLUMN "createdById" UUID,
  ADD COLUMN "updatedById" UUID,
  ADD COLUMN "deletedAt" TIMESTAMP(3),
  ADD COLUMN "deletedById" UUID;
CREATE INDEX "Player_deletedAt_idx" ON "Player"("deletedAt");

ALTER TABLE "Honour"
  ADD COLUMN "createdById" UUID,
  ADD COLUMN "updatedById" UUID,
  ADD COLUMN "deletedAt" TIMESTAMP(3),
  ADD COLUMN "deletedById" UUID;
CREATE INDEX "Honour_deletedAt_idx" ON "Honour"("deletedAt");

ALTER TABLE "MediaAsset"
  ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN "createdById" UUID,
  ADD COLUMN "updatedById" UUID,
  ADD COLUMN "deletedAt" TIMESTAMP(3),
  ADD COLUMN "deletedById" UUID;
CREATE INDEX "MediaAsset_deletedAt_idx" ON "MediaAsset"("deletedAt");

-- NewsArticle
CREATE TABLE "NewsArticle" (
  "id" UUID NOT NULL,
  "slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "summary" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "coverImage" TEXT,
  "publishedAt" TIMESTAMP(3),
  "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdById" UUID,
  "updatedById" UUID,
  "deletedAt" TIMESTAMP(3),
  "deletedById" UUID,
  CONSTRAINT "NewsArticle_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "NewsArticle_slug_key" ON "NewsArticle"("slug");
CREATE INDEX "NewsArticle_status_publishedAt_idx" ON "NewsArticle"("status", "publishedAt");
CREATE INDEX "NewsArticle_deletedAt_idx" ON "NewsArticle"("deletedAt");

-- Fixture
CREATE TABLE "Fixture" (
  "id" UUID NOT NULL,
  "slug" TEXT NOT NULL,
  "opponent" TEXT NOT NULL,
  "opponentShort" TEXT,
  "opponentCrest" TEXT,
  "competition" TEXT NOT NULL,
  "stage" TEXT NOT NULL,
  "venue" TEXT NOT NULL,
  "isHome" BOOLEAN NOT NULL DEFAULT true,
  "kickoffAt" TIMESTAMP(3),
  "matchStatus" "MatchStatus" NOT NULL DEFAULT 'SCHEDULED',
  "clubScore" INTEGER,
  "opponentScore" INTEGER,
  "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdById" UUID,
  "updatedById" UUID,
  "deletedAt" TIMESTAMP(3),
  "deletedById" UUID,
  CONSTRAINT "Fixture_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Fixture_slug_key" ON "Fixture"("slug");
CREATE INDEX "Fixture_status_kickoffAt_idx" ON "Fixture"("status", "kickoffAt");
CREATE INDEX "Fixture_deletedAt_idx" ON "Fixture"("deletedAt");

-- MatchEvent
CREATE TABLE "MatchEvent" (
  "id" UUID NOT NULL,
  "fixtureId" UUID NOT NULL REFERENCES "Fixture"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "playerId" UUID REFERENCES "Player"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "minute" INTEGER NOT NULL,
  "type" "MatchEventType" NOT NULL,
  "playerName" TEXT NOT NULL,
  "detail" TEXT,
  "isClub" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdById" UUID,
  "updatedById" UUID,
  "deletedAt" TIMESTAMP(3),
  "deletedById" UUID,
  CONSTRAINT "MatchEvent_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "MatchEvent_fixtureId_minute_idx" ON "MatchEvent"("fixtureId", "minute");
CREATE INDEX "MatchEvent_deletedAt_idx" ON "MatchEvent"("deletedAt");

-- MatchLineup
CREATE TABLE "MatchLineup" (
  "id" UUID NOT NULL,
  "fixtureId" UUID NOT NULL REFERENCES "Fixture"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "playerId" UUID REFERENCES "Player"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "playerName" TEXT NOT NULL,
  "shirtNumber" INTEGER NOT NULL,
  "position" TEXT NOT NULL,
  "isStarter" BOOLEAN NOT NULL DEFAULT true,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdById" UUID,
  "updatedById" UUID,
  "deletedAt" TIMESTAMP(3),
  "deletedById" UUID,
  CONSTRAINT "MatchLineup_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "MatchLineup_fixtureId_isStarter_sortOrder_idx" ON "MatchLineup"("fixtureId", "isStarter", "sortOrder");
CREATE INDEX "MatchLineup_deletedAt_idx" ON "MatchLineup"("deletedAt");

-- Poll, PollOption, PollVote
CREATE TABLE "Poll" (
  "id" UUID NOT NULL,
  "question" TEXT NOT NULL,
  "description" TEXT,
  "opensAt" TIMESTAMP(3),
  "closesAt" TIMESTAMP(3),
  "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdById" UUID,
  "updatedById" UUID,
  "deletedAt" TIMESTAMP(3),
  "deletedById" UUID,
  CONSTRAINT "Poll_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Poll_status_opensAt_idx" ON "Poll"("status", "opensAt");
CREATE INDEX "Poll_deletedAt_idx" ON "Poll"("deletedAt");

CREATE TABLE "PollOption" (
  "id" UUID NOT NULL,
  "pollId" UUID NOT NULL REFERENCES "Poll"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "playerId" UUID REFERENCES "Player"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "label" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdById" UUID,
  "updatedById" UUID,
  "deletedAt" TIMESTAMP(3),
  "deletedById" UUID,
  CONSTRAINT "PollOption_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "PollOption_pollId_sortOrder_idx" ON "PollOption"("pollId", "sortOrder");
CREATE INDEX "PollOption_deletedAt_idx" ON "PollOption"("deletedAt");

CREATE TABLE "PollVote" (
  "id" UUID NOT NULL,
  "pollId" UUID NOT NULL REFERENCES "Poll"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "optionId" UUID NOT NULL REFERENCES "PollOption"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "voterKey" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PollVote_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PollVote_pollId_voterKey_key" ON "PollVote"("pollId", "voterKey");
CREATE INDEX "PollVote_optionId_idx" ON "PollVote"("optionId");

-- Moment
CREATE TABLE "Moment" (
  "id" UUID NOT NULL,
  "title" TEXT NOT NULL,
  "kind" "MomentKind" NOT NULL DEFAULT 'VIDEO',
  "mediaUrl" TEXT,
  "thumbnailUrl" TEXT,
  "externalUrl" TEXT,
  "publishedAt" TIMESTAMP(3),
  "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdById" UUID,
  "updatedById" UUID,
  "deletedAt" TIMESTAMP(3),
  "deletedById" UUID,
  CONSTRAINT "Moment_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Moment_status_publishedAt_idx" ON "Moment"("status", "publishedAt");
CREATE INDEX "Moment_deletedAt_idx" ON "Moment"("deletedAt");

-- Sponsor
CREATE TABLE "Sponsor" (
  "id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "tier" TEXT NOT NULL,
  "logoUrl" TEXT,
  "websiteUrl" TEXT,
  "season" INTEGER NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdById" UUID,
  "updatedById" UUID,
  "deletedAt" TIMESTAMP(3),
  "deletedById" UUID,
  CONSTRAINT "Sponsor_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Sponsor_status_season_sortOrder_idx" ON "Sponsor"("status", "season", "sortOrder");
CREATE INDEX "Sponsor_deletedAt_idx" ON "Sponsor"("deletedAt");

-- StoreProduct
CREATE TABLE "StoreProduct" (
  "id" UUID NOT NULL,
  "slug" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "priceInr" INTEGER NOT NULL,
  "imageUrl" TEXT,
  "category" TEXT NOT NULL,
  "variants" JSONB,
  "inStock" BOOLEAN NOT NULL DEFAULT true,
  "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdById" UUID,
  "updatedById" UUID,
  "deletedAt" TIMESTAMP(3),
  "deletedById" UUID,
  CONSTRAINT "StoreProduct_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "StoreProduct_slug_key" ON "StoreProduct"("slug");
CREATE INDEX "StoreProduct_status_category_idx" ON "StoreProduct"("status", "category");
CREATE INDEX "StoreProduct_deletedAt_idx" ON "StoreProduct"("deletedAt");

-- TicketMatch & TicketReservation
CREATE TABLE "TicketMatch" (
  "id" UUID NOT NULL,
  "fixtureId" UUID NOT NULL REFERENCES "Fixture"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "standName" TEXT NOT NULL,
  "priceInr" INTEGER NOT NULL,
  "capacity" INTEGER NOT NULL,
  "reservedCount" INTEGER NOT NULL DEFAULT 0,
  "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdById" UUID,
  "updatedById" UUID,
  "deletedAt" TIMESTAMP(3),
  "deletedById" UUID,
  CONSTRAINT "TicketMatch_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "TicketMatch_fixtureId_status_idx" ON "TicketMatch"("fixtureId", "status");
CREATE INDEX "TicketMatch_deletedAt_idx" ON "TicketMatch"("deletedAt");

CREATE TABLE "TicketReservation" (
  "id" UUID NOT NULL,
  "ticketMatchId" UUID NOT NULL REFERENCES "TicketMatch"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "holderName" TEXT NOT NULL,
  "holderEmail" TEXT NOT NULL,
  "quantity" INTEGER NOT NULL,
  "code" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "reservationStatus" "ReservationStatus" NOT NULL DEFAULT 'HELD',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdById" UUID,
  "updatedById" UUID,
  "deletedAt" TIMESTAMP(3),
  "deletedById" UUID,
  CONSTRAINT "TicketReservation_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "TicketReservation_code_key" ON "TicketReservation"("code");
CREATE INDEX "TicketReservation_ticketMatchId_reservationStatus_idx" ON "TicketReservation"("ticketMatchId", "reservationStatus");
CREATE INDEX "TicketReservation_expiresAt_idx" ON "TicketReservation"("expiresAt");
CREATE INDEX "TicketReservation_deletedAt_idx" ON "TicketReservation"("deletedAt");

-- SiteSetting (Club info, Homepage, SEO, Supporters)
CREATE TABLE "SiteSetting" (
  "id" UUID NOT NULL,
  "key" TEXT NOT NULL,
  "value" JSONB NOT NULL,
  "description" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdById" UUID,
  "updatedById" UUID,
  "deletedAt" TIMESTAMP(3),
  "deletedById" UUID,
  CONSTRAINT "SiteSetting_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "SiteSetting_key_key" ON "SiteSetting"("key");
CREATE INDEX "SiteSetting_deletedAt_idx" ON "SiteSetting"("deletedAt");

-- AuditLog
CREATE TABLE "AuditLog" (
  "id" UUID NOT NULL,
  "actorAdminId" UUID REFERENCES "Admin"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "action" TEXT NOT NULL,
  "entityType" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "AuditLog_entityType_entityId_idx" ON "AuditLog"("entityType", "entityId");
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");
