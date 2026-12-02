import {
  BadRequestException,
  Body,
  ConflictException,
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
import { randomBytes } from 'node:crypto';
import { AdminGuard } from '../../auth/admin-auth';
import { actorId, parseStatus, recordAudit, type AdminRequest } from '../../common/audit';
import { DatabaseModule, DatabaseService } from '../../database/database.module';

@Controller({ path: 'admin/tickets', version: '1' })
@UseGuards(AdminGuard)
class AdminTicketsController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  list() {
    return this.db.ticketMatch.findMany({
      where: { deletedAt: null },
      include: { fixture: { select: { id: true, opponent: true, stage: true, kickoffAt: true } } },
      orderBy: [{ createdAt: 'desc' }],
    });
  }

  @Post()
  async create(@Req() req: AdminRequest, @Body() body: Record<string, unknown>) {
    const fixtureId = typeof body.fixtureId === 'string' ? body.fixtureId.trim() : '';
    const standName = typeof body.standName === 'string' ? body.standName.trim() : '';
    const priceInr = Number(body.priceInr);
    const capacity = Number(body.capacity);
    if (!fixtureId || !standName || !Number.isInteger(priceInr) || priceInr < 0 || !Number.isInteger(capacity) || capacity < 1) {
      throw new BadRequestException('Valid fixtureId, standName, priceInr, and capacity are required');
    }
    const fixture = await this.db.fixture.findFirst({ where: { id: fixtureId, deletedAt: null } });
    if (!fixture) throw new NotFoundException('Fixture not found');
    const admin = actorId(req);
    const created = await this.db.ticketMatch.create({
      data: {
        fixtureId,
        standName,
        priceInr,
        capacity,
        status: parseStatus(body.status),
        createdById: admin,
        updatedById: admin,
      },
      include: { fixture: { select: { id: true, opponent: true, stage: true, kickoffAt: true } } },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'CREATE', entityType: 'TicketMatch', entityId: created.id });
    return created;
  }

  @Patch(':id')
  async update(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string, @Body() body: Record<string, unknown>) {
    const existing = await this.db.ticketMatch.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Ticket stand not found');
    const admin = actorId(req);
    const updated = await this.db.ticketMatch.update({
      where: { id },
      data: {
        standName: typeof body.standName === 'string' && body.standName.trim() ? body.standName.trim() : undefined,
        priceInr: body.priceInr !== undefined ? Number(body.priceInr) : undefined,
        capacity: body.capacity !== undefined ? Number(body.capacity) : undefined,
        status: body.status !== undefined ? parseStatus(body.status) : undefined,
        updatedById: admin,
      },
      include: { fixture: { select: { id: true, opponent: true, stage: true, kickoffAt: true } } },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'UPDATE', entityType: 'TicketMatch', entityId: id });
    return updated;
  }

  @Delete(':id')
  async remove(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string) {
    const existing = await this.db.ticketMatch.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Ticket stand not found');
    const admin = actorId(req);
    await this.db.ticketMatch.update({ where: { id }, data: { deletedAt: new Date(), deletedById: admin, updatedById: admin } });
    await recordAudit(this.db, { actorAdminId: admin, action: 'DELETE', entityType: 'TicketMatch', entityId: id });
    return { ok: true };
  }
}

@Controller({ path: 'public/tickets', version: '1' })
class PublicTicketsController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  async list() {
    const rows = await this.db.ticketMatch.findMany({
      where: { status: 'PUBLISHED', deletedAt: null, fixture: { status: 'PUBLISHED', deletedAt: null } },
      include: { fixture: { select: { id: true, slug: true, opponent: true, stage: true, venue: true, kickoffAt: true } } },
      orderBy: [{ priceInr: 'asc' }],
    });
    return rows.map((r) => ({ ...r, available: Math.max(0, r.capacity - r.reservedCount) }));
  }

  @Post(':id/reserve')
  async reserve(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() body: { holderName?: unknown; holderEmail?: unknown; quantity?: unknown },
  ) {
    const holderName = typeof body?.holderName === 'string' ? body.holderName.trim() : '';
    const holderEmail = typeof body?.holderEmail === 'string' ? body.holderEmail.trim().toLowerCase() : '';
    const quantity = Number(body?.quantity);
    if (!holderName || !holderEmail.includes('@') || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      throw new BadRequestException('Valid holderName, holderEmail, and quantity (1-10) are required');
    }
    const code = `CFC-${randomBytes(4).toString('hex').toUpperCase()}`;
    const expiresAt = new Date(Date.now() + 15 * 60000);
    return this.db.$transaction(async (tx) => {
      const updated = await tx.$executeRaw`
        UPDATE "TicketMatch"
        SET "reservedCount" = "reservedCount" + ${quantity}, "updatedAt" = NOW()
        WHERE "id" = ${id}::uuid AND "status" = 'PUBLISHED' AND "deletedAt" IS NULL
          AND "reservedCount" + ${quantity} <= "capacity"
      `;
      if (!updated) throw new ConflictException('Not enough tickets available');
      return tx.ticketReservation.create({
        data: { ticketMatchId: id, holderName, holderEmail, quantity, code, expiresAt, reservationStatus: 'HELD' },
      });
    });
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [AdminTicketsController, PublicTicketsController],
})
export class TicketsModule {}
