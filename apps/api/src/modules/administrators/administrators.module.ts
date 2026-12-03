import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  ForbiddenException,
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
import { createHash, randomBytes } from 'node:crypto';
import { AdminGuard, SuperAdminGuard } from '../../auth/admin-auth';
import { normalizeEmail, validEmail } from '../../auth/password';
import { actorId, recordAudit, type AdminRequest } from '../../common/audit';
import { DatabaseModule, DatabaseService } from '../../database/database.module';

const digest = (value: string) => createHash('sha256').update(value).digest('hex');
const token = () => randomBytes(32).toString('base64url');

function parseAssignableRole(value: unknown): 'ADMIN' | 'EDITOR' {
  const upper = typeof value === 'string' ? value.trim().toUpperCase() : '';
  if (upper === 'EDITOR') return 'EDITOR';
  return 'ADMIN';
}

function serializeAdmin(row: {
  id: string;
  email: string;
  role: string;
  disabled: boolean;
  passwordHash: string | null;
  credentialId: string | null;
  inviteHash: string | null;
  inviteExpires: Date | null;
}) {
  return {
    id: row.id,
    email: row.email,
    role: row.role,
    disabled: row.disabled,
    hasPassword: Boolean(row.passwordHash),
    hasPasskey: Boolean(row.credentialId),
    invitePending: Boolean(row.inviteHash && row.inviteExpires && row.inviteExpires > new Date()),
  };
}

@Controller({ path: 'admin/administrators', version: '1' })
class AdministratorsController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  @UseGuards(AdminGuard)
  async list() {
    const rows = await this.db.admin.findMany({
      orderBy: [{ role: 'asc' }, { email: 'asc' }],
    });
    return rows.map(serializeAdmin);
  }

  @Post()
  @UseGuards(SuperAdminGuard)
  async invite(@Req() req: AdminRequest, @Body() body: { email?: unknown; role?: unknown }) {
    const email = normalizeEmail(body?.email);
    if (!validEmail(email)) throw new BadRequestException('Valid email is required');
    const role = parseAssignableRole(body?.role);
    const existing = await this.db.admin.findUnique({ where: { email } });
    if (existing && (existing.passwordHash || existing.credentialId)) {
      throw new ConflictException('Administrator already enrolled');
    }
    const inviteCode = token();
    const inviteHash = digest(inviteCode);
    const inviteExpires = new Date(Date.now() + 24 * 3600000);
    const saved = await this.db.admin.upsert({
      where: { email },
      create: { email, role, inviteHash, inviteExpires },
      update: { role, inviteHash, inviteExpires, disabled: false },
    });
    await recordAudit(this.db, {
      actorAdminId: actorId(req),
      action: 'INVITE',
      entityType: 'Admin',
      entityId: saved.id,
      metadata: { email, role },
    });
    return { admin: serializeAdmin(saved), inviteCode };
  }

  @Patch(':id')
  @UseGuards(SuperAdminGuard)
  async update(
    @Req() req: AdminRequest,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() body: { role?: unknown; disabled?: unknown },
  ) {
    const target = await this.db.admin.findUnique({ where: { id } });
    if (!target) throw new NotFoundException('Administrator not found');
    if (target.role === 'SUPER_ADMIN') {
      throw new ForbiddenException('Super admin cannot be modified or disabled');
    }
    if (actorId(req) === id && body.disabled === true) {
      throw new BadRequestException('Cannot disable your own active account');
    }
    const updated = await this.db.$transaction(async (tx) => {
      const next = await tx.admin.update({
        where: { id },
        data: {
          role: body.role !== undefined ? parseAssignableRole(body.role) : undefined,
          disabled: body.disabled !== undefined ? Boolean(body.disabled) : undefined,
          ...(body.disabled === true ? { authVersion: { increment: 1 } } : {}),
        },
      });
      if (body.disabled === true) {
        await tx.adminSession.deleteMany({ where: { adminId: id } });
      }
      return next;
    });
    await recordAudit(this.db, {
      actorAdminId: actorId(req),
      action: 'UPDATE',
      entityType: 'Admin',
      entityId: id,
      metadata: { role: updated.role, disabled: updated.disabled },
    });
    return serializeAdmin(updated);
  }

  @Post(':id/recover')
  @UseGuards(SuperAdminGuard)
  async recover(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string) {
    const target = await this.db.admin.findUnique({ where: { id } });
    if (!target) throw new NotFoundException('Administrator not found');
    if (target.disabled) throw new BadRequestException('Administrator is disabled');
    const resetCode = token();
    await this.db.admin.update({
      where: { id },
      data: { resetHash: digest(resetCode), resetExpires: new Date(Date.now() + 30 * 60000) },
    });
    await recordAudit(this.db, {
      actorAdminId: actorId(req),
      action: 'RECOVERY_ISSUED',
      entityType: 'Admin',
      entityId: id,
    });
    return { resetCode };
  }

  @Delete(':id')
  @UseGuards(SuperAdminGuard)
  async remove(@Req() req: AdminRequest, @Param('id', new ParseUUIDPipe()) id: string) {
    const target = await this.db.admin.findUnique({ where: { id } });
    if (!target) throw new NotFoundException('Administrator not found');
    if (target.role === 'SUPER_ADMIN') {
      throw new ForbiddenException('Super admin cannot be deleted');
    }
    if (actorId(req) === id) {
      throw new BadRequestException('Cannot delete your own active account');
    }
    await this.db.admin.delete({ where: { id } });
    await recordAudit(this.db, {
      actorAdminId: actorId(req),
      action: 'DELETE',
      entityType: 'Admin',
      entityId: id,
      metadata: { email: target.email },
    });
    return { ok: true };
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [AdministratorsController],
})
export class AdministratorsModule {}
