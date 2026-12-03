import { BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

export type StorageDriver = 'LOCAL' | 'CLOUDINARY' | 'S3';
export type AssetKind = 'IMAGE' | 'VIDEO' | 'DOCUMENT';

export interface UploadInput {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  folder?: string;
}

export interface StoredUpload {
  driver: StorageDriver;
  key: string;
  folder: string;
  kind: AssetKind;
  externalUrl: string | null;
}

const ALLOWED_MIME: Record<string, { kind: AssetKind; ext: string }> = {
  'image/jpeg': { kind: 'IMAGE', ext: '.jpg' },
  'image/png': { kind: 'IMAGE', ext: '.png' },
  'image/webp': { kind: 'IMAGE', ext: '.webp' },
  'image/avif': { kind: 'IMAGE', ext: '.avif' },
  'image/gif': { kind: 'IMAGE', ext: '.gif' },
  'image/svg+xml': { kind: 'IMAGE', ext: '.svg' },
  'video/mp4': { kind: 'VIDEO', ext: '.mp4' },
  'video/webm': { kind: 'VIDEO', ext: '.webm' },
  'video/quicktime': { kind: 'VIDEO', ext: '.mov' },
  'application/pdf': { kind: 'DOCUMENT', ext: '.pdf' },
  'text/plain': { kind: 'DOCUMENT', ext: '.txt' },
  'text/csv': { kind: 'DOCUMENT', ext: '.csv' },
  'application/json': { kind: 'DOCUMENT', ext: '.json' },
};

export function activeMediaDriver(env: NodeJS.ProcessEnv = process.env): StorageDriver {
  const raw = (env.MEDIA_STORAGE ?? 'local').trim().toLowerCase();
  if (raw === 'local') return 'LOCAL';
  if (raw === 'cloudinary') return 'CLOUDINARY';
  if (raw === 's3') return 'S3';
  throw new ServiceUnavailableException('Invalid MEDIA_STORAGE driver');
}

export function resolveLocalUploadDir(env: NodeJS.ProcessEnv = process.env): string {
  return resolve(env.MEDIA_LOCAL_DIR || join(process.cwd(), 'uploads'));
}

export function sanitizeFolder(folder?: string): string {
  const clean = (folder ?? 'general').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
  return clean || 'general';
}

export function classifyMime(mimeType: string, originalName: string): { kind: AssetKind; ext: string } {
  const match = ALLOWED_MIME[mimeType.toLowerCase()];
  if (!match) throw new BadRequestException(`Unsupported media type: ${mimeType}`);
  const rawExt = extname(originalName).toLowerCase();
  return { kind: match.kind, ext: rawExt && /^\.[a-z0-9]{1,8}$/.test(rawExt) ? rawExt : match.ext };
}

function cloudinaryResourceType(kind: AssetKind): 'image' | 'video' | 'raw' {
  if (kind === 'IMAGE') return 'image';
  if (kind === 'VIDEO') return 'video';
  return 'raw';
}

/**
 * Resolves a stored media record (or prefixed path like `local:...`, `cloudinary:...`, `s3:...`)
 * into a public URL usable by both the CMS and public website.
 */
export function resolveMediaUrl(
  asset: { driver: StorageDriver; key: string; kind?: AssetKind; externalUrl?: string | null },
  env: NodeJS.ProcessEnv = process.env,
): string {
  if (asset.externalUrl) return asset.externalUrl;
  const key = asset.key.replace(/^\/+/, '');
  if (asset.driver === 'LOCAL') {
    const base = (env.PUBLIC_API_ORIGIN || '').replace(/\/+$/, '');
    return `${base}/uploads/${key}`;
  }
  if (asset.driver === 'CLOUDINARY') {
    const cloud = env.CLOUDINARY_CLOUD_NAME || '';
    const resource = cloudinaryResourceType(asset.kind ?? 'IMAGE');
    return `https://res.cloudinary.com/${cloud}/${resource}/upload/${key}`;
  }
  const publicBase = (env.S3_PUBLIC_BASE_URL || '').replace(/\/+$/, '');
  if (publicBase) return `${publicBase}/${key}`;
  const bucket = env.S3_BUCKET || '';
  const region = env.S3_REGION || 'us-east-1';
  return `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
}

export function resolveMediaPath(rawPath: string | null | undefined, env: NodeJS.ProcessEnv = process.env): string | null {
  if (!rawPath) return null;
  if (/^https?:\/\//i.test(rawPath) || rawPath.startsWith('/')) return rawPath;
  const idx = rawPath.indexOf(':');
  if (idx === -1) return resolveMediaUrl({ driver: activeMediaDriver(env), key: rawPath }, env);
  const prefix = rawPath.slice(0, idx).toUpperCase();
  const key = rawPath.slice(idx + 1);
  if (prefix === 'LOCAL' || prefix === 'CLOUDINARY' || prefix === 'S3') {
    return resolveMediaUrl({ driver: prefix, key }, env);
  }
  return rawPath;
}

function signCloudinary(params: Record<string, string>, apiSecret: string): string {
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  return createHash('sha1').update(`${sorted}${apiSecret}`).digest('hex');
}

function s3ClientFromEnv(env: NodeJS.ProcessEnv): { client: S3Client; bucket: string } {
  const bucket = env.S3_BUCKET;
  const region = env.S3_REGION || 'auto';
  const accessKeyId = env.S3_ACCESS_KEY_ID;
  const secretAccessKey = env.S3_SECRET_ACCESS_KEY;
  if (!bucket || !accessKeyId || !secretAccessKey) {
    throw new ServiceUnavailableException('S3 storage credentials are not configured');
  }
  const client = new S3Client({
    region,
    endpoint: env.S3_ENDPOINT || undefined,
    forcePathStyle: env.S3_FORCE_PATH_STYLE === 'true',
    credentials: { accessKeyId, secretAccessKey },
  });
  return { client, bucket };
}

export async function storeMediaFile(input: UploadInput, env: NodeJS.ProcessEnv = process.env): Promise<StoredUpload> {
  const driver = activeMediaDriver(env);
  const folder = sanitizeFolder(input.folder);
  const { kind, ext } = classifyMime(input.mimeType, input.originalName);
  const id = randomUUID();
  const key = `${folder}/${id}${ext}`;

  if (driver === 'LOCAL') {
    const baseDir = resolveLocalUploadDir(env);
    const target = join(baseDir, folder, `${id}${ext}`);
    await mkdir(join(baseDir, folder), { recursive: true });
    await writeFile(target, input.buffer);
    return { driver, key, folder, kind, externalUrl: null };
  }

  if (driver === 'CLOUDINARY') {
    const cloud = env.CLOUDINARY_CLOUD_NAME;
    const apiKey = env.CLOUDINARY_API_KEY;
    const apiSecret = env.CLOUDINARY_API_SECRET;
    if (!cloud || !apiKey || !apiSecret) {
      throw new ServiceUnavailableException('Cloudinary credentials are not configured');
    }
    const timestamp = String(Math.floor(Date.now() / 1000));
    const publicId = `${folder}/${id}`;
    const signature = signCloudinary({ public_id: publicId, timestamp }, apiSecret);
    const form = new FormData();
    form.append('file', new Blob([new Uint8Array(input.buffer)], { type: input.mimeType }), `${id}${ext}`);
    form.append('api_key', apiKey);
    form.append('timestamp', timestamp);
    form.append('public_id', publicId);
    form.append('signature', signature);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/auto/upload`, {
      method: 'POST',
      body: form,
    });
    if (!res.ok) {
      throw new ServiceUnavailableException('Cloudinary upload failed');
    }
    const payload = (await res.json()) as { public_id?: string; secure_url?: string };
    return {
      driver,
      key: payload.public_id || publicId,
      folder,
      kind,
      externalUrl: payload.secure_url || null,
    };
  }

  const { client, bucket } = s3ClientFromEnv(env);
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: input.buffer,
      ContentType: input.mimeType,
    }),
  );
  return {
    driver,
    key,
    folder,
    kind,
    externalUrl: resolveMediaUrl({ driver: 'S3', key, kind }, env),
  };
}

export async function removeMediaFile(
  asset: { driver: StorageDriver; key: string; kind: AssetKind },
  env: NodeJS.ProcessEnv = process.env,
): Promise<void> {
  if (asset.driver === 'LOCAL') {
    const target = resolve(resolveLocalUploadDir(env), asset.key);
    await unlink(target).catch(() => undefined);
    return;
  }

  if (asset.driver === 'CLOUDINARY') {
    const cloud = env.CLOUDINARY_CLOUD_NAME;
    const apiKey = env.CLOUDINARY_API_KEY;
    const apiSecret = env.CLOUDINARY_API_SECRET;
    if (!cloud || !apiKey || !apiSecret) return;
    const timestamp = String(Math.floor(Date.now() / 1000));
    const signature = signCloudinary({ public_id: asset.key, timestamp }, apiSecret);
    const form = new FormData();
    form.append('public_id', asset.key);
    form.append('api_key', apiKey);
    form.append('timestamp', timestamp);
    form.append('signature', signature);
    const resource = cloudinaryResourceType(asset.kind);
    await fetch(`https://api.cloudinary.com/v1_1/${cloud}/${resource}/destroy`, {
      method: 'POST',
      body: form,
    }).catch(() => undefined);
    return;
  }

  const { client, bucket } = s3ClientFromEnv(env);
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: asset.key })).catch(() => undefined);
}
