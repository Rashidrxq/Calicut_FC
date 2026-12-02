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

function serializeArticle<T extends { coverImage: string | null }>(row: T) {
  return { ...row, coverImageUrl: resolveMediaPath(row.coverImage) };
}

function serializeMoment<T extends { mediaUrl: string | null; thumbnailUrl: string | null }>(row: T) {
  return {
    ...row,
    resolvedMediaUrl: resolveMediaPath(row.mediaUrl),
    resolvedThumbnailUrl: resolveMediaPath(row.thumbnailUrl),
  };
}

function parseMomentKind(value: unknown): 'VIDEO' | 'PHOTO' | 'HIGHLIGHT' {
  const upper = typeof value === 'string' ? value.trim().toUpperCase() : '';
  if (upper === 'PHOTO' || upper === 'HIGHLIGHT') return upper;
  return 'VIDEO';
}

@Controller({ path: 'admin', version: '1' })
@UseGuards(AdminGuard)
class AdminEditorialController {
  constructor(private readonly db: DatabaseService) {}

  @Get('news')
  async listNews() {
    const rows = await this.db.newsArticle.findMany({
      where: { deletedAt: null },
      orderBy: [{ publishedAt: 'desc' }, { updatedAt: 'desc' }],
    });
    return rows.map(serializeArticle);
  }

  @Post('news')
  async createNews(@Req() req: AdminRequest, @Body() body: Record<string, unknown>) {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const summary = typeof body.summary === 'string' ? body.summary.trim() : '';
    const content = typeof body.body === 'string' ? body.body.trim() : '';
    const category = typeof body.category === 'string' && body.category.trim() ? body.category.trim() : 'Club News';
    if (!title || !summary) throw new BadRequestException('Title and summary are required');
    const admin = actorId(req);
    const status = parseStatus(body.status);
    const created = await this.db.newsArticle.create({
      data: {
        slug: typeof body.slug === 'string' && body.slug.trim() ? slugify(body.slug) : slugify(title),
        title,
        summary,
        body: content || summary,
        category,
        coverImage: typeof body.coverImage === 'string' ? body.coverImage.trim() || null : null,
        publishedAt: body.publishedAt ? new Date(String(body.publishedAt)) : status === 'PUBLISHED' ? new Date() : null,
        status,
        createdById: admin,
        updatedById: admin,
      },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'CREATE', entityType: 'NewsArticle', entityId: created.id, metadata: { title } });
    return serializeArticle(created);
  }

  @Patch('news/:id')
  async updateNews(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string, @Body() body: Record<string, unknown>) {
    const existing = await this.db.newsArticle.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Article not found');
    const admin = actorId(req);
    const nextStatus = body.status !== undefined ? parseStatus(body.status) : existing.status;
    const updated = await this.db.newsArticle.update({
      where: { id },
      data: {
        slug: typeof body.slug === 'string' && body.slug.trim() ? slugify(body.slug) : undefined,
        title: typeof body.title === 'string' && body.title.trim() ? body.title.trim() : undefined,
        summary: typeof body.summary === 'string' && body.summary.trim() ? body.summary.trim() : undefined,
        body: typeof body.body === 'string' ? body.body.trim() : undefined,
        category: typeof body.category === 'string' && body.category.trim() ? body.category.trim() : undefined,
        coverImage: body.coverImage !== undefined ? (typeof body.coverImage === 'string' ? body.coverImage.trim() || null : null) : undefined,
        publishedAt: body.publishedAt !== undefined ? (body.publishedAt ? new Date(String(body.publishedAt)) : null) : nextStatus === 'PUBLISHED' && !existing.publishedAt ? new Date() : undefined,
        status: body.status !== undefined ? nextStatus : undefined,
        updatedById: admin,
      },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'UPDATE', entityType: 'NewsArticle', entityId: id });
    return serializeArticle(updated);
  }

  @Delete('news/:id')
  async deleteNews(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string) {
    const existing = await this.db.newsArticle.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Article not found');
    const admin = actorId(req);
    await this.db.newsArticle.update({ where: { id }, data: { deletedAt: new Date(), deletedById: admin, updatedById: admin } });
    await recordAudit(this.db, { actorAdminId: admin, action: 'DELETE', entityType: 'NewsArticle', entityId: id });
    return { ok: true };
  }

  @Get('moments')
  async listMoments() {
    const rows = await this.db.moment.findMany({ where: { deletedAt: null }, orderBy: [{ publishedAt: 'desc' }, { updatedAt: 'desc' }] });
    return rows.map(serializeMoment);
  }

  @Post('moments')
  async createMoment(@Req() req: AdminRequest, @Body() body: Record<string, unknown>) {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title) throw new BadRequestException('Title is required');
    const admin = actorId(req);
    const status = parseStatus(body.status);
    const created = await this.db.moment.create({
      data: {
        title,
        kind: parseMomentKind(body.kind),
        mediaUrl: typeof body.mediaUrl === 'string' ? body.mediaUrl.trim() || null : null,
        thumbnailUrl: typeof body.thumbnailUrl === 'string' ? body.thumbnailUrl.trim() || null : null,
        externalUrl: typeof body.externalUrl === 'string' ? body.externalUrl.trim() || null : null,
        publishedAt: body.publishedAt ? new Date(String(body.publishedAt)) : status === 'PUBLISHED' ? new Date() : null,
        status,
        createdById: admin,
        updatedById: admin,
      },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'CREATE', entityType: 'Moment', entityId: created.id });
    return serializeMoment(created);
  }

  @Patch('moments/:id')
  async updateMoment(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string, @Body() body: Record<string, unknown>) {
    const existing = await this.db.moment.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Moment not found');
    const admin = actorId(req);
    const updated = await this.db.moment.update({
      where: { id },
      data: {
        title: typeof body.title === 'string' && body.title.trim() ? body.title.trim() : undefined,
        kind: body.kind !== undefined ? parseMomentKind(body.kind) : undefined,
        mediaUrl: body.mediaUrl !== undefined ? (typeof body.mediaUrl === 'string' ? body.mediaUrl.trim() || null : null) : undefined,
        thumbnailUrl: body.thumbnailUrl !== undefined ? (typeof body.thumbnailUrl === 'string' ? body.thumbnailUrl.trim() || null : null) : undefined,
        externalUrl: body.externalUrl !== undefined ? (typeof body.externalUrl === 'string' ? body.externalUrl.trim() || null : null) : undefined,
        status: body.status !== undefined ? parseStatus(body.status) : undefined,
        updatedById: admin,
      },
    });
    await recordAudit(this.db, { actorAdminId: admin, action: 'UPDATE', entityType: 'Moment', entityId: id });
    return serializeMoment(updated);
  }

  @Delete('moments/:id')
  async deleteMoment(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string) {
    const existing = await this.db.moment.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Moment not found');
    const admin = actorId(req);
    await this.db.moment.update({ where: { id }, data: { deletedAt: new Date(), deletedById: admin, updatedById: admin } });
    await recordAudit(this.db, { actorAdminId: admin, action: 'DELETE', entityType: 'Moment', entityId: id });
    return { ok: true };
  }
}

@Controller({ path: 'public', version: '1' })
class PublicEditorialController {
  constructor(private readonly db: DatabaseService) {}

  @Get('news')
  async listNews() {
    const rows = await this.db.newsArticle.findMany({
      where: { status: 'PUBLISHED', deletedAt: null },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
    });
    return rows.map(serializeArticle);
  }

  @Get('news/:slug')
  async getArticle(@Param('slug') slug: string) {
    const row = await this.db.newsArticle.findFirst({
      where: { slug, status: 'PUBLISHED', deletedAt: null },
    });
    if (!row) throw new NotFoundException('Article not found');
    return serializeArticle(row);
  }

  @Get('moments')
  async listMoments() {
    const rows = await this.db.moment.findMany({
      where: { status: 'PUBLISHED', deletedAt: null },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
    });
    return rows.map(serializeMoment);
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [AdminEditorialController, PublicEditorialController],
})
export class EditorialModule {}
