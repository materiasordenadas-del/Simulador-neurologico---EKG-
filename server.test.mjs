import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp, VIEWER_ENTRY_URL } from './server.js';

async function withServer(run) {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await run(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('GET / redirects directly to the ECG viewer', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/`, { redirect: 'manual' });
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), VIEWER_ENTRY_URL);
  });
});

test('ECG viewer HTML and catalog JSON are served with 200 OK', async () => {
  await withServer(async (baseUrl) => {
    const htmlRes = await fetch(`${baseUrl}${VIEWER_ENTRY_URL}`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.match(html, /Banco inicial de ECG reales/);

    const catalogRes = await fetch(
      `${baseUrl}/output/ECG_BANCO_INICIAL_REAL/catalog/rhythms_catalog.json`,
    );
    assert.equal(catalogRes.status, 200);
    const catalog = await catalogRes.json();
    assert.ok(Array.isArray(catalog) && catalog.length > 0);
  });
});

test('Repository root config and server source files are not publicly served', async () => {
  await withServer(async (baseUrl) => {
    const serverRes = await fetch(`${baseUrl}/server.js`);
    assert.equal(serverRes.status, 404);

    const pkgRes = await fetch(`${baseUrl}/package.json`);
    assert.equal(pkgRes.status, 404);
  });
});
