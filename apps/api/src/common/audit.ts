import type { IncomingMessage } from 'node:http';
import type { DatabaseService } from '../database/database.module';

export type AdminRequest = IncomingMessage & { adminId?: string };

export function actorId(req: AdminRequest): string | null {
  return req.adminId ?? null;
}

export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item';
}

export function parseStatus(value: unknown, fallback: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' = 'DRAFT') {
  if (typeof value !== 'string') return fallback;
  const upper = value.trim().toUpperCase();
  if (upper === 'DRAFT' || upper === 'PUBLISHED' || upper === 'ARCHIVED') return upper;
  return fallback;
}

export async function recordAudit(
  db: DatabaseService,
  entry: {
    actorAdminId: string | null;
    action: string;
    entityType: string;
    entityId: string;
    metadata?: Record<string, unknown>;
  },
) {
  await db.auditLog.create({
    data: {
      actorAdminId: entry.actorAdminId,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId,
      metadata: entry.metadata ? (entry.metadata as object) : undefined,
    },
  });
}
