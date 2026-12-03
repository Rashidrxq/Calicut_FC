const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, existsSync, rmSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');

const {
  activeMediaDriver,
  classifyMime,
  resolveMediaUrl,
  resolveMediaPath,
  storeMediaFile,
  removeMediaFile,
} = require('../dist/media/media.storage.js');

test('activeMediaDriver selects local, cloudinary, or s3 and rejects invalid values', () => {
  assert.equal(activeMediaDriver({}), 'LOCAL');
  assert.equal(activeMediaDriver({ MEDIA_STORAGE: 'local' }), 'LOCAL');
  assert.equal(activeMediaDriver({ MEDIA_STORAGE: 'cloudinary' }), 'CLOUDINARY');
  assert.equal(activeMediaDriver({ MEDIA_STORAGE: 's3' }), 'S3');
  assert.throws(() => activeMediaDriver({ MEDIA_STORAGE: 'ftp' }));
});

test('classifyMime accepts images, videos, and documents and rejects unsupported types', () => {
  assert.deepEqual(classifyMime('image/webp', 'player.webp'), { kind: 'IMAGE', ext: '.webp' });
  assert.deepEqual(classifyMime('video/mp4', 'highlight.mp4'), { kind: 'VIDEO', ext: '.mp4' });
  assert.deepEqual(classifyMime('application/pdf', 'matchday.pdf'), { kind: 'DOCUMENT', ext: '.pdf' });
  assert.throws(() => classifyMime('application/x-msdownload', 'bad.exe'));
});

test('resolveMediaUrl and resolveMediaPath handle local, cloudinary, s3, and https URLs', () => {
  assert.equal(
    resolveMediaUrl({ driver: 'LOCAL', key: 'players/a.webp' }, { PUBLIC_API_ORIGIN: 'https://api.calicutfc.in' }),
    'https://api.calicutfc.in/uploads/players/a.webp',
  );
  assert.equal(
    resolveMediaUrl({ driver: 'CLOUDINARY', key: 'news/clip', kind: 'VIDEO' }, { CLOUDINARY_CLOUD_NAME: 'calicut' }),
    'https://res.cloudinary.com/calicut/video/upload/news/clip',
  );
  assert.equal(
    resolveMediaUrl({ driver: 'S3', key: 'docs/guide.pdf' }, { S3_PUBLIC_BASE_URL: 'https://cdn.calicutfc.in' }),
    'https://cdn.calicutfc.in/docs/guide.pdf',
  );
  assert.equal(
    resolveMediaPath('cloudinary:players/photo', { CLOUDINARY_CLOUD_NAME: 'calicut' }),
    'https://res.cloudinary.com/calicut/image/upload/players/photo',
  );
  assert.equal(resolveMediaPath('https://example.com/x.png', {}), 'https://example.com/x.png');
  assert.equal(resolveMediaPath(null, {}), null);
});

test('storeMediaFile and removeMediaFile persist and clean up files in LOCAL mode', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cfc-media-'));
  try {
    const env = { MEDIA_STORAGE: 'local', MEDIA_LOCAL_DIR: dir };
    const stored = await storeMediaFile(
      { buffer: Buffer.from('hello-pdf'), originalName: 'guide.pdf', mimeType: 'application/pdf', folder: 'documents' },
      env,
    );
    assert.equal(stored.driver, 'LOCAL');
    assert.equal(stored.kind, 'DOCUMENT');
    assert.equal(stored.folder, 'documents');
    assert.equal(existsSync(join(dir, stored.key)), true);

    await removeMediaFile(stored, env);
    assert.equal(existsSync(join(dir, stored.key)), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
