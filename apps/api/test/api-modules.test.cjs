const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../dist/bootstrap.js');

test('public endpoints return 200 and admin endpoints enforce 401 without session', async () => {
  const app = await createApp();
  await app.listen(0, '127.0.0.1');
  try {
    const port = app.getHttpServer().address().port;
    const base = `http://127.0.0.1:${port}/api/v1`;

    for (const path of [
      '/public/players',
      '/public/honours',
      '/public/news',
      '/public/moments',
      '/public/fixtures',
      '/public/sponsors',
      '/public/store',
      '/public/polls',
      '/public/tickets',
      '/public/settings',
    ]) {
      const res = await fetch(`${base}${path}`);
      assert.equal(res.status, 200, `Expected 200 for GET ${path}`);
      const data = await res.json();
      assert.equal(Array.isArray(data), true, `Expected array for GET ${path}`);
    }

    for (const path of [
      '/admin/players',
      '/admin/honours',
      '/admin/news',
      '/admin/moments',
      '/admin/fixtures',
      '/admin/sponsors',
      '/admin/store',
      '/admin/polls',
      '/admin/tickets',
      '/admin/administrators',
      '/admin/settings',
      '/admin/audit-logs',
      '/admin/media',
    ]) {
      const res = await fetch(`${base}${path}`);
      assert.equal(res.status, 401, `Expected 401 for unauthenticated GET ${path}`);
    }
  } finally {
    await app.close();
  }
});
