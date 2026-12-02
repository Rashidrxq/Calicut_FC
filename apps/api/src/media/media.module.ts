import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  Module,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminGuard } from '../auth/admin-auth';
import { DatabaseModule, DatabaseService } from '../database/database.module';
import {
  activeMediaDriver,
  removeMediaFile,
  resolveMediaUrl,
  storeMediaFile,
} from './media.storage';

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB

@Controller({ path: 'admin/media', version: '1' })
@UseGuards(AdminGuard)
class MediaController {
  constructor(private readonly db: DatabaseService) {}

  @Get('config')
  config() {
    return { driver: activeMediaDriver().toLowerCase() };
  }

  @Get()
  async list(@Query('kind') kind?: string) {
    const normalized = kind?.toUpperCase();
    const where =
      normalized === 'IMAGE' || normalized === 'VIDEO' || normalized === 'DOCUMENT'
        ? { kind: normalized as 'IMAGE' | 'VIDEO' | 'DOCUMENT' }
        : undefined;
    const rows = await this.db.mediaAsset.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return rows.map((row) => ({
      id: row.id,
      driver: row.driver.toLowerCase(),
      key: row.key,
      folder: row.folder,
      originalName: row.originalName,
      mimeType: row.mimeType,
      kind: row.kind.toLowerCase(),
      sizeBytes: row.sizeBytes,
      url: resolveMediaUrl(row),
      createdAt: row.createdAt,
    }));
  }

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_UPLOAD_BYTES },
    }),
  )
  async upload(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Query('folder') folder?: string,
  ) {
    if (!file || !file.buffer?.length) {
      throw new BadRequestException('File is required');
    }
    const stored = await storeMediaFile({
      buffer: file.buffer,
      originalName: file.originalname || 'upload',
      mimeType: file.mimetype || 'application/octet-stream',
      folder,
    });
    const record = await this.db.mediaAsset.create({
      data: {
        driver: stored.driver,
        key: stored.key,
        folder: stored.folder,
        originalName: file.originalname || 'upload',
        mimeType: file.mimetype,
        kind: stored.kind,
        sizeBytes: file.size,
        externalUrl: stored.externalUrl,
      },
    });
    return {
      id: record.id,
      driver: record.driver.toLowerCase(),
      key: record.key,
      folder: record.folder,
      originalName: record.originalName,
      mimeType: record.mimeType,
      kind: record.kind.toLowerCase(),
      sizeBytes: record.sizeBytes,
      url: resolveMediaUrl(record),
      createdAt: record.createdAt,
    };
  }

  @Delete(':id')
  async remove(@Param('id', new ParseUUIDPipe()) id: string) {
    const asset = await this.db.mediaAsset.findUnique({ where: { id } });
    if (!asset) throw new NotFoundException('Media asset not found');
    await removeMediaFile(asset);
    await this.db.mediaAsset.delete({ where: { id } });
    return { ok: true };
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [MediaController],
})
export class MediaModule {}
