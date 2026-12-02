import type { Module, RecordRow } from '../model';
import type { AsyncContentService } from './contracts';

type StatusLabel = RecordRow['status'];

const API_BASE = '/api/v1/admin';

export function toLabel(status: unknown): StatusLabel {
  const s = String(status ?? '').toUpperCase();
  if (s === 'PUBLISHED') return 'Published';
  if (s === 'ARCHIVED') return 'Archived';
  return 'Draft';
}

export function toEnum(status: StatusLabel): 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' {
  if (status === 'Published') return 'PUBLISHED';
  if (status === 'Archived') return 'ARCHIVED';
  return 'DRAFT';
}

export async function apiJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'same-origin',
    cache: 'no-store',
    ...init,
    headers: {
      ...(init?.body && !(init.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    throw new Error(`API ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export interface MediaAssetItem {
  id: string;
  driver: 'local' | 'cloudinary' | 's3';
  key: string;
  folder: string;
  originalName: string;
  mimeType: string;
  kind: 'image' | 'video' | 'document';
  sizeBytes: number;
  url: string;
  createdAt: string;
}

export const mediaApi = {
  config: () => apiJson<{ driver: 'local' | 'cloudinary' | 's3' }>('/media/config'),
  list: (kind?: string) => apiJson<MediaAssetItem[]>(kind ? `/media?kind=${encodeURIComponent(kind)}` : '/media'),
  upload: async (file: File, folder = 'general') => {
    const form = new FormData();
    form.append('file', file);
    return apiJson<MediaAssetItem>(`/media/upload?folder=${encodeURIComponent(folder)}`, {
      method: 'POST',
      body: form,
    });
  },
  remove: (id: string) => apiJson<{ ok: boolean }>(`/media/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

export interface SiteSettingItem {
  id: string;
  key: string;
  value: Record<string, unknown>;
  description?: string | null;
  updatedAt: string;
}

export const settingsApi = {
  list: () => apiJson<SiteSettingItem[]>('/settings'),
  upsert: (key: string, value: unknown, description?: string) =>
    apiJson<SiteSettingItem>(`/settings/${encodeURIComponent(key)}`, {
      method: 'PUT',
      body: JSON.stringify({ value, description }),
    }),
};

const MODULE_ENDPOINT: Partial<Record<Module, string>> = {
  'Squad & staff': '/players',
  'Honours': '/honours',
  'News & editorial': '/news',
  'Fixtures & results': '/fixtures',
  'Tickets': '/tickets',
  'Voting & polls': '/polls',
  'Moments & TV': '/moments',
  'Sponsors': '/sponsors',
  'Club store': '/store',
};

export const structuredApi = {
  endpointFor: (m: Module) => MODULE_ENDPOINT[m] ?? null,
  listRaw: (m: Module) => {
    const ep = MODULE_ENDPOINT[m];
    if (!ep) return Promise.resolve([]);
    return apiJson<Array<Record<string, unknown>>>(ep);
  },
  saveRaw: (m: Module, id: string | null, payload: Record<string, unknown>) => {
    const ep = MODULE_ENDPOINT[m];
    if (!ep) return Promise.reject(new Error('Unsupported module'));
    return apiJson<Record<string, unknown>>(id ? `${ep}/${encodeURIComponent(id)}` : ep, {
      method: id ? 'PATCH' : 'POST',
      body: JSON.stringify(payload),
    });
  },
};

export function createApiService(): AsyncContentService {
  const knownIds = new Map<Module, Set<string>>();
  const remember = (m: Module, rows: RecordRow[]) => {
    knownIds.set(m, new Set(rows.map((r) => r.id)));
    return rows;
  };

  return {
    async list(m: Module): Promise<RecordRow[]> {
      if (m === 'Squad & staff') {
        const rows = await apiJson<Array<{ id: string; name: string; position: string; number: number; status: string }>>('/players');
        return remember(m, rows.map((r) => ({ id: r.id, title: r.name, detail: `${r.position} · #${r.number}`, status: toLabel(r.status) })));
      }
      if (m === 'Honours') {
        const rows = await apiJson<Array<{ id: string; honour: string; season: number; year: number; summary?: string | null; status: string }>>('/honours');
        return remember(m, rows.map((r) => ({ id: r.id, title: r.honour, detail: `${r.season} (${r.year})${r.summary ? ' · ' + r.summary : ''}`, status: toLabel(r.status) })));
      }
      if (m === 'News & editorial') {
        const rows = await apiJson<Array<{ id: string; title: string; summary: string; status: string }>>('/news');
        return remember(m, rows.map((r) => ({ id: r.id, title: r.title, detail: r.summary, status: toLabel(r.status) })));
      }
      if (m === 'Fixtures & results') {
        const rows = await apiJson<Array<{ id: string; opponent: string; competition: string; stage: string; matchStatus: string; clubScore?: number | null; opponentScore?: number | null; status: string }>>('/fixtures');
        return remember(m, rows.map((r) => ({
          id: r.id,
          title: r.opponent,
          detail: r.matchStatus === 'COMPLETED' && r.clubScore != null && r.opponentScore != null
            ? `${r.clubScore}–${r.opponentScore} · ${r.competition}`
            : `${r.competition} · ${r.stage}`,
          status: toLabel(r.status),
        })));
      }
      if (m === 'Moments & TV') {
        const rows = await apiJson<Array<{ id: string; title: string; kind: string; externalUrl?: string | null; status: string }>>('/moments');
        return remember(m, rows.map((r) => ({ id: r.id, title: r.title, detail: `${r.kind}${r.externalUrl ? ' · ' + r.externalUrl : ''}`, status: toLabel(r.status) })));
      }
      if (m === 'Sponsors') {
        const rows = await apiJson<Array<{ id: string; name: string; tier: string; season: number; status: string }>>('/sponsors');
        return remember(m, rows.map((r) => ({ id: r.id, title: r.name, detail: `${r.tier} · ${r.season}`, status: toLabel(r.status) })));
      }
      if (m === 'Club store') {
        const rows = await apiJson<Array<{ id: string; name: string; category: string; priceInr: number; status: string }>>('/store');
        return remember(m, rows.map((r) => ({ id: r.id, title: r.name, detail: `${r.category} · ₹${r.priceInr}`, status: toLabel(r.status) })));
      }
      if (m === 'Tickets') {
        const rows = await apiJson<Array<{ id: string; standName: string; priceInr: number; capacity: number; reservedCount: number; status: string; fixture?: { opponent: string } }>>('/tickets');
        return remember(m, rows.map((r) => ({ id: r.id, title: `${r.standName} (${r.fixture?.opponent ?? 'Match'})`, detail: `₹${r.priceInr} · ${r.reservedCount}/${r.capacity} reserved`, status: toLabel(r.status) })));
      }
      if (m === 'Voting & polls') {
        const rows = await apiJson<Array<{ id: string; question: string; status: string; options?: Array<{ label: string }> }>>('/polls');
        return remember(m, rows.map((r) => ({ id: r.id, title: r.question, detail: `${r.options?.length ?? 0} options`, status: toLabel(r.status) })));
      }
      if (m === 'Audit logs') {
        const rows = await apiJson<Array<{ id: string; action: string; entityType: string; entityId: string; createdAt: string; actorAdmin?: { email: string } | null }>>('/audit-logs');
        return remember(m, rows.map((r) => ({
          id: r.id,
          title: `${r.action} ${r.entityType}`,
          detail: `${r.actorAdmin?.email ?? 'system'} · ${new Date(r.createdAt).toLocaleString()}`,
          status: 'Published',
        })));
      }
      if (m === 'Media library') {
        const rows = await mediaApi.list();
        return remember(m, rows.map((r) => ({ id: r.id, title: r.originalName, detail: `${r.kind.toUpperCase()} · ${r.driver} · ${r.url}`, status: 'Published' })));
      }
      return [];
    },

    async save(m: Module, row: RecordRow): Promise<void> {
      const exists = knownIds.get(m)?.has(row.id) ?? false;
      const status = toEnum(row.status);
      if (m === 'Squad & staff') {
        const [position = 'Midfielder', numRaw = '0'] = row.detail.split('·').map((s) => s.trim());
        const num = Number.parseInt(numRaw.replace('#', ''), 10);
        const payload = { name: row.title, position: position || 'Midfielder', number: Number.isFinite(num) && num >= 0 ? num : 0, status };
        await apiJson(exists ? `/players/${row.id}` : '/players', { method: exists ? 'PATCH' : 'POST', body: JSON.stringify(payload) });
        return;
      }
      if (m === 'Honours') {
        const yearMatch = row.detail.match(/\d{4}/);
        const year = yearMatch ? Number(yearMatch[0]) : new Date().getFullYear();
        const payload = { honour: row.title, season: year, year, summary: row.detail || null, status };
        await apiJson(exists ? `/honours/${row.id}` : '/honours', { method: exists ? 'PATCH' : 'POST', body: JSON.stringify(payload) });
        return;
      }
      if (m === 'News & editorial') {
        const payload = { title: row.title, summary: row.detail || row.title, body: row.detail || row.title, status };
        await apiJson(exists ? `/news/${row.id}` : '/news', { method: exists ? 'PATCH' : 'POST', body: JSON.stringify(payload) });
        return;
      }
      if (m === 'Fixtures & results') {
        const payload = { opponent: row.title, stage: row.detail || 'League Stage', status };
        await apiJson(exists ? `/fixtures/${row.id}` : '/fixtures', { method: exists ? 'PATCH' : 'POST', body: JSON.stringify(payload) });
        return;
      }
      if (m === 'Moments & TV') {
        const payload = { title: row.title, externalUrl: row.detail || null, status };
        await apiJson(exists ? `/moments/${row.id}` : '/moments', { method: exists ? 'PATCH' : 'POST', body: JSON.stringify(payload) });
        return;
      }
      if (m === 'Sponsors') {
        await apiJson('/sponsors', { method: 'POST', body: JSON.stringify({ name: row.title, tier: row.detail || 'Partner', season: new Date().getFullYear(), status }) });
        return;
      }
      if (m === 'Club store') {
        const priceMatch = row.detail.match(/\d+/);
        const payload = { name: row.title, category: 'Merchandise', priceInr: priceMatch ? Number(priceMatch[0]) : 999, description: row.detail, status };
        await apiJson(exists ? `/store/${row.id}` : '/store', { method: exists ? 'PATCH' : 'POST', body: JSON.stringify(payload) });
      }
    },

    async archive(m: Module, id: string): Promise<void> {
      const base = MODULE_ENDPOINT[m] ?? (m === 'Media library' ? '/media' : undefined);
      if (!base) return;
      await apiJson(`${base}/${encodeURIComponent(id)}`, { method: 'DELETE' });
    },
  };
}
