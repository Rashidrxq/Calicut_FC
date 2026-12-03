import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Module,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AdminGuard } from '../../auth/admin-auth';
import { actorId, parseStatus, recordAudit, slugify, type AdminRequest } from '../../common/audit';
import { DatabaseModule, DatabaseService } from '../../database/database.module';
import { resolveMediaPath } from '../../media/media.storage';

function parseMatchStatus(value: unknown): 'SCHEDULED' | 'LIVE' | 'COMPLETED' | 'POSTPONED' {
  const upper = typeof value === 'string' ? value.trim().toUpperCase() : '';
  if (upper === 'LIVE' || upper === 'COMPLETED' || upper === 'POSTPONED') return upper;
  return 'SCHEDULED';
}

function parseEventType(value: unknown): 'GOAL' | 'ASSIST' | 'YELLOW_CARD' | 'RED_CARD' | 'SUBSTITUTION' {
  const upper = typeof value === 'string' ? value.trim().toUpperCase() : '';
  if (upper === 'ASSIST' || upper === 'YELLOW_CARD' || upper === 'RED_CARD' || upper === 'SUBSTITUTION') return upper;
  return 'GOAL';
}

function serializeFixture<T extends { opponentCrest: string | null }>(row: T) {
  return { ...row, opponentCrestUrl: resolveMediaPath(row.opponentCrest) };
}

@Controller({ path: 'admin/fixtures', version: '1' })
@UseGuards(AdminGuard)
class AdminFixturesController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  async list() {
    const rows = await this.db.fixture.findMany({
      where: { deletedAt: null },
      orderBy: [{ kickoffAt: 'desc' }, { updatedAt: 'desc' }],
    });
    return rows.map(serializeFixture);
  }

  @Post()
  async create(@Req() req: AdminRequest, @Body() body: Record<string, unknown>) {
    const opponent = typeof body.opponent === 'string' ? body.opponent.trim() : '';
    const competition = typeof body.competition === 'string' && body.competition.trim() ? body.competition.trim() : 'Super League Kerala';
    const stage = typeof body.stage === 'string' && body.stage.trim() ? body.stage.trim() : 'League Stage';
    const venue = typeof body.venue === 'string' && body.venue.trim() ? body.venue.trim() : 'EMS Corporation Stadium';
    if (!opponent) throw new BadRequestException('Opponent is required');
    const admin = actorId(req);
    const created = await this.db.fixture.create({
      data: {
        slug: typeof body.slug === 'string' && body.slug.trim() ? slugify(body.slug) : slugify(`${opponent}-${Date.now()}`),
        opponent,
        opponentShort: typeof body.opponentShort === 'string' ? body.opponentShort.trim() || null : null,
        opponentCrest: typeof body.opponentCrest === 'string' ? body.opponentCrest.trim() || null : null,
        competition,
        stage,
        venue,
        isHome: body.isHome !== undefined ? Boolean(body.isHome) : true,
        kickoffAt: body.kickoffAt ? new Date(String(body.kickoffAt)) : null,
        matchStatus: parseMatchStatus(body.matchStatus),
        clubScore: body.clubScore !== undefined && body.clubScore !== null ? Number(body.clubScore) : null,
        opponentScore: body.opponentScore !== undefined && body.opponentScore !== null ? Number(body.opponentScore) : null,
        status: parseStatus(body.status),
        createdById: admin,
        updatedById: admin,
      },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'CREATE', entityType: 'Fixture', entityId: created.id, metadata: { opponent } });
    return serializeFixture(created);
  }

  @Patch(':id')
  async update(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string, @Body() body: Record<string, unknown>) {
    const existing = await this.db.fixture.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Fixture not found');
    const admin = actorId(req);
    const updated = await this.db.fixture.update({
      where: { id },
      data: {
        opponent: typeof body.opponent === 'string' && body.opponent.trim() ? body.opponent.trim() : undefined,
        opponentShort: body.opponentShort !== undefined ? (typeof body.opponentShort === 'string' ? body.opponentShort.trim() || null : null) : undefined,
        opponentCrest: body.opponentCrest !== undefined ? (typeof body.opponentCrest === 'string' ? body.opponentCrest.trim() || null : null) : undefined,
        competition: typeof body.competition === 'string' && body.competition.trim() ? body.competition.trim() : undefined,
        stage: typeof body.stage === 'string' && body.stage.trim() ? body.stage.trim() : undefined,
        venue: typeof body.venue === 'string' && body.venue.trim() ? body.venue.trim() : undefined,
        isHome: body.isHome !== undefined ? Boolean(body.isHome) : undefined,
        kickoffAt: body.kickoffAt !== undefined ? (body.kickoffAt ? new Date(String(body.kickoffAt)) : null) : undefined,
        matchStatus: body.matchStatus !== undefined ? parseMatchStatus(body.matchStatus) : undefined,
        clubScore: body.clubScore !== undefined ? (body.clubScore === null ? null : Number(body.clubScore)) : undefined,
        opponentScore: body.opponentScore !== undefined ? (body.opponentScore === null ? null : Number(body.opponentScore)) : undefined,
        status: body.status !== undefined ? parseStatus(body.status) : undefined,
        updatedById: admin,
      },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'UPDATE', entityType: 'Fixture', entityId: id });
    return serializeFixture(updated);
  }

  @Delete(':id')
  async remove(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string) {
    const existing = await this.db.fixture.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Fixture not found');
    const admin = actorId(req);
    await this.db.fixture.update({ where: { id }, data: { deletedAt: new Date(), deletedById: admin, updatedById: admin } });
    await recordAudit(this.db, { actorAdminId: admin, action: 'DELETE', entityType: 'Fixture', entityId: id });
    return { ok: true };
  }

  @Post(':id/events')
  async addEvent(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string, @Body() body: Record<string, unknown>) {
    const fixture = await this.db.fixture.findFirst({ where: { id, deletedAt: null } });
    if (!fixture) throw new NotFoundException('Fixture not found');
    const minute = Number(body.minute);
    const playerName = typeof body.playerName === 'string' ? body.playerName.trim() : '';
    if (!Number.isInteger(minute) || minute < 0 || !playerName) {
      throw new BadRequestException('Valid minute and playerName are required');
    }
    const admin = actorId(req);
    const created = await this.db.matchEvent.create({
      data: {
        fixtureId: id,
        playerId: typeof body.playerId === 'string' && body.playerId.trim() ? body.playerId.trim() : null,
        minute,
        type: parseEventType(body.type),
        playerName,
        detail: typeof body.detail === 'string' ? body.detail.trim() || null : null,
        isClub: body.isClub !== undefined ? Boolean(body.isClub) : true,
        createdById: admin,
        updatedById: admin,
      },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'CREATE', entityType: 'MatchEvent', entityId: created.id, metadata: { fixtureId: id } });
    return created;
  }

  @Post(':id/lineups')
  async replaceLineup(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string, @Body() body: { items?: unknown[] }) {
    const fixture = await this.db.fixture.findFirst({ where: { id, deletedAt: null } });
    if (!fixture) throw new NotFoundException('Fixture not found');
    const items = Array.isArray(body?.items) ? body.items : [];
    const admin = actorId(req);
    await this.db.$transaction(async (tx) => {
      await tx.matchLineup.updateMany({
        where: { fixtureId: id, deletedAt: null },
        data: { deletedAt: new Date(), deletedById: admin, updatedById: admin },
      });
      for (let i = 0; i < items.length; i++) {
        const item = items[i] as Record<string, unknown>;
        const playerName = typeof item.playerName === 'string' ? item.playerName.trim() : '';
        const shirtNumber = Number(item.shirtNumber);
        const position = typeof item.position === 'string' ? item.position.trim() : '';
        if (!playerName || !Number.isInteger(shirtNumber) || !position) continue;
        await tx.matchLineup.create({
          data: {
            fixtureId: id,
            playerId: typeof item.playerId === 'string' && item.playerId.trim() ? item.playerId.trim() : null,
            playerName,
            shirtNumber,
            position,
            isStarter: item.isStarter !== undefined ? Boolean(item.isStarter) : true,
            sortOrder: Number.isInteger(Number(item.sortOrder)) ? Number(item.sortOrder) : i,
            createdById: admin,
            updatedById: admin,
          },
        });
      }
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'UPDATE', entityType: 'MatchLineup', entityId: id });
    return this.db.matchLineup.findMany({ where: { fixtureId: id, deletedAt: null }, orderBy: [{ isStarter: 'desc' }, { sortOrder: 'asc' }] });
  }
}

@Controller({ path: 'public/fixtures', version: '1' })
class PublicFixturesController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  async list() {
    const rows = await this.db.fixture.findMany({
      where: { status: 'PUBLISHED', deletedAt: null },
      orderBy: [{ kickoffAt: 'asc' }],
    });
    return rows.map(serializeFixture);
  }

  @Get(':slug')
  async detail(@Param('slug') slug: string) {
    const row = await this.db.fixture.findFirst({
      where: { slug, status: 'PUBLISHED', deletedAt: null },
      include: {
        events: { where: { deletedAt: null }, orderBy: { minute: 'asc' } },
        lineups: { where: { deletedAt: null }, orderBy: [{ isStarter: 'desc' }, { sortOrder: 'asc' }] },
      },
    });
    if (!row) throw new NotFoundException('Fixture not found');
    return serializeFixture(row);
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [AdminFixturesController, PublicFixturesController],
})
export class FixturesModule {}
