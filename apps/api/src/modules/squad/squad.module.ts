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

function serializePlayer(row: {
  id: string;
  slug: string;
  name: string;
  number: number;
  position: string;
  country: string;
  photo: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return { ...row, photoUrl: resolveMediaPath(row.photo) };
}

@Controller({ path: 'admin', version: '1' })
@UseGuards(AdminGuard)
class AdminSquadController {
  constructor(private readonly db: DatabaseService) {}

  @Get('players')
  async listPlayers() {
    const rows = await this.db.player.findMany({
      where: { deletedAt: null },
      orderBy: [{ number: 'asc' }, { name: 'asc' }],
    });
    return rows.map(serializePlayer);
  }

  @Post('players')
  async createPlayer(@Req() req: AdminRequest, @Body() body: Record<string, unknown>) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const position = typeof body.position === 'string' ? body.position.trim() : '';
    const country = typeof body.country === 'string' ? body.country.trim() : 'India';
    const number = Number(body.number);
    if (!name || !position || !Number.isInteger(number) || number < 0) {
      throw new BadRequestException('Valid name, position, and squad number are required');
    }
    const admin = actorId(req);
    const slug = typeof body.slug === 'string' && body.slug.trim() ? slugify(body.slug) : slugify(`${name}-${number}`);
    const created = await this.db.player.create({
      data: {
        slug,
        name,
        number,
        position,
        country,
        photo: typeof body.photo === 'string' ? body.photo.trim() || null : null,
        status: parseStatus(body.status),
        createdById: admin,
        updatedById: admin,
      },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'CREATE', entityType: 'Player', entityId: created.id, metadata: { name } });
    return serializePlayer(created);
  }

  @Patch('players/:id')
  async updatePlayer(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string, @Body() body: Record<string, unknown>) {
    const existing = await this.db.player.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Player not found');
    const admin = actorId(req);
    const updated = await this.db.player.update({
      where: { id },
      data: {
        slug: typeof body.slug === 'string' && body.slug.trim() ? slugify(body.slug) : undefined,
        name: typeof body.name === 'string' && body.name.trim() ? body.name.trim() : undefined,
        number: body.number !== undefined ? Number(body.number) : undefined,
        position: typeof body.position === 'string' && body.position.trim() ? body.position.trim() : undefined,
        country: typeof body.country === 'string' && body.country.trim() ? body.country.trim() : undefined,
        photo: body.photo !== undefined ? (typeof body.photo === 'string' ? body.photo.trim() || null : null) : undefined,
        status: body.status !== undefined ? parseStatus(body.status) : undefined,
        updatedById: admin,
      },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'UPDATE', entityType: 'Player', entityId: id });
    return serializePlayer(updated);
  }

  @Delete('players/:id')
  async deletePlayer(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string) {
    const existing = await this.db.player.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Player not found');
    const admin = actorId(req);
    await this.db.player.update({
      where: { id },
      data: { deletedAt: new Date(), deletedById: admin, updatedById: admin },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'DELETE', entityType: 'Player', entityId: id });
    return { ok: true };
  }

  @Get('honours')
  listHonours() {
    return this.db.honour.findMany({ where: { deletedAt: null }, orderBy: [{ year: 'desc' }, { season: 'desc' }] });
  }

  @Post('honours')
  async createHonour(@Req() req: AdminRequest, @Body() body: Record<string, unknown>) {
    const honour = typeof body.honour === 'string' ? body.honour.trim() : '';
    const season = Number(body.season);
    const year = Number(body.year ?? body.season);
    if (!honour || !Number.isInteger(season) || !Number.isInteger(year)) {
      throw new BadRequestException('Valid honour, season, and year are required');
    }
    const admin = actorId(req);
    const created = await this.db.honour.create({
      data: {
        season,
        year,
        honour,
        summary: typeof body.summary === 'string' ? body.summary.trim() || null : null,
        status: parseStatus(body.status),
        createdById: admin,
        updatedById: admin,
      },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'CREATE', entityType: 'Honour', entityId: created.id });
    return created;
  }

  @Patch('honours/:id')
  async updateHonour(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string, @Body() body: Record<string, unknown>) {
    const existing = await this.db.honour.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Honour not found');
    const admin = actorId(req);
    const updated = await this.db.honour.update({
      where: { id },
      data: {
        season: body.season !== undefined ? Number(body.season) : undefined,
        year: body.year !== undefined ? Number(body.year) : undefined,
        honour: typeof body.honour === 'string' && body.honour.trim() ? body.honour.trim() : undefined,
        summary: body.summary !== undefined ? (typeof body.summary === 'string' ? body.summary.trim() || null : null) : undefined,
        status: body.status !== undefined ? parseStatus(body.status) : undefined,
        updatedById: admin,
      },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'UPDATE', entityType: 'Honour', entityId: id });
    return updated;
  }

  @Delete('honours/:id')
  async deleteHonour(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string) {
    const existing = await this.db.honour.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Honour not found');
    const admin = actorId(req);
    await this.db.honour.update({
      where: { id },
      data: { deletedAt: new Date(), deletedById: admin, updatedById: admin },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'DELETE', entityType: 'Honour', entityId: id });
    return { ok: true };
  }
}

@Controller({ path: 'public', version: '1' })
class PublicSquadController {
  constructor(private readonly db: DatabaseService) {}

  @Get('players')
  async listPlayers() {
    const rows = await this.db.player.findMany({
      where: { status: 'PUBLISHED', deletedAt: null },
      orderBy: [{ number: 'asc' }, { name: 'asc' }],
    });
    return rows.map(serializePlayer);
  }

  @Get('honours')
  listHonours() {
    return this.db.honour.findMany({
      where: { status: 'PUBLISHED', deletedAt: null },
      orderBy: [{ year: 'desc' }, { season: 'desc' }],
    });
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [AdminSquadController, PublicSquadController],
})
export class SquadModule {}
