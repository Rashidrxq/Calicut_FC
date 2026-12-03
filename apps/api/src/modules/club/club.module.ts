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
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AdminGuard } from '../../auth/admin-auth';
import { actorId, parseStatus, recordAudit, slugify, type AdminRequest } from '../../common/audit';
import { DatabaseModule, DatabaseService } from '../../database/database.module';
import { resolveMediaPath } from '../../media/media.storage';

@Controller({ path: 'admin', version: '1' })
@UseGuards(AdminGuard)
class AdminClubController {
  constructor(private readonly db: DatabaseService) {}

  // Sponsors
  @Get('sponsors')
  async listSponsors() {
    const rows = await this.db.sponsor.findMany({ where: { deletedAt: null }, orderBy: [{ season: 'desc' }, { sortOrder: 'asc' }] });
    return rows.map((r) => ({ ...r, resolvedLogoUrl: resolveMediaPath(r.logoUrl) }));
  }

  @Post('sponsors')
  async createSponsor(@Req() req: AdminRequest, @Body() body: Record<string, unknown>) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const tier = typeof body.tier === 'string' ? body.tier.trim() : 'Partner';
    const season = Number(body.season ?? new Date().getFullYear());
    if (!name || !Number.isInteger(season)) throw new BadRequestException('Valid name and season are required');
    const admin = actorId(req);
    const created = await this.db.sponsor.create({
      data: {
        name,
        tier,
        logoUrl: typeof body.logoUrl === 'string' ? body.logoUrl.trim() || null : null,
        websiteUrl: typeof body.websiteUrl === 'string' ? body.websiteUrl.trim() || null : null,
        season,
        sortOrder: Number.isInteger(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
        status: parseStatus(body.status),
        createdById: admin,
        updatedById: admin,
      },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'CREATE', entityType: 'Sponsor', entityId: created.id });
    return { ...created, resolvedLogoUrl: resolveMediaPath(created.logoUrl) };
  }

  @Patch('sponsors/:id')
  async updateSponsor(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string, @Body() body: Record<string, unknown>) {
    const existing = await this.db.sponsor.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Sponsor not found');
    const admin = actorId(req);
    const updated = await this.db.sponsor.update({
      where: { id },
      data: {
        name: typeof body.name === 'string' && body.name.trim() ? body.name.trim() : undefined,
        tier: typeof body.tier === 'string' && body.tier.trim() ? body.tier.trim() : undefined,
        season: body.season !== undefined ? Number(body.season) : undefined,
        websiteUrl: body.websiteUrl !== undefined ? (typeof body.websiteUrl === 'string' ? body.websiteUrl.trim() || null : null) : undefined,
        logoUrl: body.logoUrl !== undefined ? (typeof body.logoUrl === 'string' ? body.logoUrl.trim() || null : null) : undefined,
        sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
        status: body.status !== undefined ? parseStatus(body.status) : undefined,
        updatedById: admin,
      },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'UPDATE', entityType: 'Sponsor', entityId: id });
    return { ...updated, resolvedLogoUrl: resolveMediaPath(updated.logoUrl) };
  }

  @Delete('sponsors/:id')
  async deleteSponsor(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string) {
    const existing = await this.db.sponsor.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Sponsor not found');
    const admin = actorId(req);
    await this.db.sponsor.update({ where: { id }, data: { deletedAt: new Date(), deletedById: admin, updatedById: admin } });
    await recordAudit(this.db, { actorAdminId: admin, action: 'DELETE', entityType: 'Sponsor', entityId: id });
    return { ok: true };
  }

  // Store
  @Get('store')
  async listStore() {
    const rows = await this.db.storeProduct.findMany({ where: { deletedAt: null }, orderBy: [{ updatedAt: 'desc' }] });
    return rows.map((r) => ({ ...r, resolvedImageUrl: resolveMediaPath(r.imageUrl) }));
  }

  @Post('store')
  async createProduct(@Req() req: AdminRequest, @Body() body: Record<string, unknown>) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const priceInr = Number(body.priceInr);
    const category = typeof body.category === 'string' && body.category.trim() ? body.category.trim() : 'Merchandise';
    if (!name || !Number.isInteger(priceInr) || priceInr < 0) throw new BadRequestException('Valid name and priceInr are required');
    const admin = actorId(req);
    const created = await this.db.storeProduct.create({
      data: {
        slug: typeof body.slug === 'string' && body.slug.trim() ? slugify(body.slug) : slugify(name),
        name,
        description: typeof body.description === 'string' ? body.description.trim() || null : null,
        priceInr,
        imageUrl: typeof body.imageUrl === 'string' ? body.imageUrl.trim() || null : null,
        category,
        variants: body.variants !== undefined ? (body.variants as object) : undefined,
        inStock: body.inStock !== undefined ? Boolean(body.inStock) : true,
        status: parseStatus(body.status),
        createdById: admin,
        updatedById: admin,
      },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'CREATE', entityType: 'StoreProduct', entityId: created.id });
    return { ...created, resolvedImageUrl: resolveMediaPath(created.imageUrl) };
  }

  @Patch('store/:id')
  async updateProduct(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string, @Body() body: Record<string, unknown>) {
    const existing = await this.db.storeProduct.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Product not found');
    const admin = actorId(req);
    const updated = await this.db.storeProduct.update({
      where: { id },
      data: {
        name: typeof body.name === 'string' && body.name.trim() ? body.name.trim() : undefined,
        description: body.description !== undefined ? (typeof body.description === 'string' ? body.description.trim() || null : null) : undefined,
        priceInr: body.priceInr !== undefined ? Number(body.priceInr) : undefined,
        imageUrl: body.imageUrl !== undefined ? (typeof body.imageUrl === 'string' ? body.imageUrl.trim() || null : null) : undefined,
        category: typeof body.category === 'string' && body.category.trim() ? body.category.trim() : undefined,
        inStock: body.inStock !== undefined ? Boolean(body.inStock) : undefined,
        status: body.status !== undefined ? parseStatus(body.status) : undefined,
        updatedById: admin,
      },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'UPDATE', entityType: 'StoreProduct', entityId: id });
    return { ...updated, resolvedImageUrl: resolveMediaPath(updated.imageUrl) };
  }

  @Delete('store/:id')
  async deleteProduct(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string) {
    const existing = await this.db.storeProduct.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Product not found');
    const admin = actorId(req);
    await this.db.storeProduct.update({ where: { id }, data: { deletedAt: new Date(), deletedById: admin, updatedById: admin } });
    await recordAudit(this.db, { actorAdminId: admin, action: 'DELETE', entityType: 'StoreProduct', entityId: id });
    return { ok: true };
  }

  // Polls
  @Get('polls')
  listPolls() {
    return this.db.poll.findMany({
      where: { deletedAt: null },
      include: { options: { where: { deletedAt: null }, orderBy: { sortOrder: 'asc' }, include: { _count: { select: { votes: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Post('polls')
  async createPoll(@Req() req: AdminRequest, @Body() body: Record<string, unknown>) {
    const question = typeof body.question === 'string' ? body.question.trim() : '';
    const options = Array.isArray(body.options) ? body.options : [];
    if (!question || options.length < 2) throw new BadRequestException('Question and at least 2 options are required');
    const admin = actorId(req);
    const created = await this.db.poll.create({
      data: {
        question,
        description: typeof body.description === 'string' ? body.description.trim() || null : null,
        opensAt: body.opensAt ? new Date(String(body.opensAt)) : null,
        closesAt: body.closesAt ? new Date(String(body.closesAt)) : null,
        status: parseStatus(body.status),
        createdById: admin,
        updatedById: admin,
        options: {
          create: options.map((opt, idx) => {
            const o = typeof opt === 'string' ? { label: opt } : (opt as Record<string, unknown>);
            return {
              label: String(o.label || '').trim() || `Option ${idx + 1}`,
              playerId: typeof o.playerId === 'string' && o.playerId.trim() ? o.playerId.trim() : null,
              sortOrder: idx,
              createdById: admin,
              updatedById: admin,
            };
          }),
        },
      },
      include: { options: true },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'CREATE', entityType: 'Poll', entityId: created.id });
    return created;
  }

  @Patch('polls/:id')
  async updatePoll(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string, @Body() body: Record<string, unknown>) {
    const existing = await this.db.poll.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Poll not found');
    const admin = actorId(req);
    const updated = await this.db.poll.update({
      where: { id },
      data: {
        question: typeof body.question === 'string' && body.question.trim() ? body.question.trim() : undefined,
        description: body.description !== undefined ? (typeof body.description === 'string' ? body.description.trim() || null : null) : undefined,
        status: body.status !== undefined ? parseStatus(body.status) : undefined,
        updatedById: admin,
      },
      include: { options: true },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'UPDATE', entityType: 'Poll', entityId: id });
    return updated;
  }

  @Delete('polls/:id')
  async deletePoll(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string) {
    const existing = await this.db.poll.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Poll not found');
    const admin = actorId(req);
    await this.db.poll.update({ where: { id }, data: { deletedAt: new Date(), deletedById: admin, updatedById: admin } });
    await recordAudit(this.db, { actorAdminId: admin, action: 'DELETE', entityType: 'Poll', entityId: id });
    return { ok: true };
  }

  // Site settings (Club info, Homepage, SEO, Supporters)
  @Get('settings')
  listSettings() {
    return this.db.siteSetting.findMany({ where: { deletedAt: null }, orderBy: { key: 'asc' } });
  }

  @Put('settings/:key')
  async upsertSetting(@Req() req: AdminRequest, @Param('key') key: string, @Body() body: { value?: unknown; description?: string }) {
    const cleanKey = slugify(key);
    if (body?.value === undefined) throw new BadRequestException('Setting value is required');
    const admin = actorId(req);
    const saved = await this.db.siteSetting.upsert({
      where: { key: cleanKey },
      create: { key: cleanKey, value: body.value as object, description: body.description ?? null, createdById: admin, updatedById: admin },
      update: { value: body.value as object, description: body.description ?? undefined, deletedAt: null, deletedById: null, updatedById: admin },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'UPSERT', entityType: 'SiteSetting', entityId: saved.id, metadata: { key: cleanKey } });
    return saved;
  }

  // Audit logs
  @Get('audit-logs')
  listAuditLogs() {
    return this.db.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { actorAdmin: { select: { id: true, email: true } } },
    });
  }
}

@Controller({ path: 'public', version: '1' })
class PublicClubController {
  constructor(private readonly db: DatabaseService) {}

  @Get('sponsors')
  async listSponsors() {
    const rows = await this.db.sponsor.findMany({
      where: { status: 'PUBLISHED', deletedAt: null },
      orderBy: [{ season: 'desc' }, { sortOrder: 'asc' }],
    });
    return rows.map((r) => ({ ...r, resolvedLogoUrl: resolveMediaPath(r.logoUrl) }));
  }

  @Get('store')
  async listStore() {
    const rows = await this.db.storeProduct.findMany({
      where: { status: 'PUBLISHED', deletedAt: null },
      orderBy: [{ createdAt: 'desc' }],
    });
    return rows.map((r) => ({ ...r, resolvedImageUrl: resolveMediaPath(r.imageUrl) }));
  }

  @Get('polls')
  listPolls() {
    return this.db.poll.findMany({
      where: { status: 'PUBLISHED', deletedAt: null },
      include: { options: { where: { deletedAt: null }, orderBy: { sortOrder: 'asc' }, include: { _count: { select: { votes: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Post('polls/:id/vote')
  async vote(@Param('id', new ParseUUIDPipe()) id: string, @Body() body: { optionId?: string; voterKey?: string }) {
    const optionId = typeof body?.optionId === 'string' ? body.optionId.trim() : '';
    const voterKey = typeof body?.voterKey === 'string' ? body.voterKey.trim() : '';
    if (!optionId || !voterKey) throw new BadRequestException('optionId and voterKey are required');
    const now = new Date();
    const poll = await this.db.poll.findFirst({ where: { id, status: 'PUBLISHED', deletedAt: null } });
    if (!poll) throw new NotFoundException('Poll not found');
    if ((poll.opensAt && poll.opensAt > now) || (poll.closesAt && poll.closesAt < now)) {
      throw new BadRequestException('Poll is not currently open');
    }
    const option = await this.db.pollOption.findFirst({ where: { id: optionId, pollId: id, deletedAt: null } });
    if (!option) throw new BadRequestException('Invalid poll option');
    try {
      await this.db.pollVote.create({ data: { pollId: id, optionId, voterKey } });
    } catch {
      throw new ConflictException('Already voted in this poll');
    }
    return { ok: true };
  }

  @Get('settings')
  listSettings() {
    return this.db.siteSetting.findMany({ where: { deletedAt: null }, select: { key: true, value: true, updatedAt: true } });
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [AdminClubController, PublicClubController],
})
export class ClubModule {}
