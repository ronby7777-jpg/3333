import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createApp } from '../server.mjs';

export async function verifyApi(url) {
  const app = await createApp({ url });
  await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + app.server.address().port;
  const read = async response => JSON.parse(await (await response).text());
  const request = (path, { cookie, method = 'GET', body } = {}) => fetch(base + path, {
    method,
    headers: {
      ...(cookie && { cookie }),
      ...(body && { 'Content-Type': 'application/json' })
    },
    ...(body && { body: JSON.stringify(body) })
  });
  try {
    assert.deepEqual(await read(request('/health')), { status: 'ok' });
    assert.equal((await request('/')).status, 200);
    assert.equal((await request('/icon-192.png')).status, 200);
    const catalog = await (await request('/api/catalog')).json();
    assert.equal(catalog.accents.length, 6);
    assert.equal(catalog.lessons.length, 4);
    assert.ok(catalog.lessons.every(lesson => lesson.phrases[0].variants.length === 2));

    const attempt = { id: randomUUID(), phrase: 'thanks', accent: 'sixian', listening: 0, speaking: 1 };
    assert.equal((await request('/api/attempts', { method: 'POST', body: attempt })).status, 401);
    const settings = { accent: 'sixian', listening: 'new', speaking: 'some', minutes: 5 };
    const response = await request('/api/settings', { method: 'PUT', body: settings });
    assert.deepEqual(await read(response), settings);
    const cookie = response.headers.get('set-cookie').split(';')[0];
    const save = body => request('/api/attempts', { cookie, method: 'POST', body });
    const repeated = await Promise.all([save(attempt), save(attempt)]);
    for (const result of repeated) {
      const progress = await result.json();
      assert.equal(result.status, 200);
      assert.equal(progress.streak, 1);
      assert.equal(progress.due.length, 1);
      assert.equal(progress.due[0].track, 'listening');
      assert.equal(Number(progress.stats[0].listening), 1);
      assert.equal(Number(progress.stats[0].speaking), 1);
    }
    const corrected = await save({ ...attempt, id: randomUUID(), listening: 1, speaking: null });
    assert.deepEqual((await read(corrected)).due, []);
    const updatedSettings = { ...settings, accent: 'hailu' };
    assert.equal((await request('/api/settings', { cookie, method: 'PUT', body: updatedSettings })).status, 200);
    const today = await read(request('/api/today', { cookie }));
    assert.deepEqual(today.settings, updatedSettings);
    assert.equal(Number(today.stats[0].listening), 2);
    assert.equal(Number(today.stats[0].speaking), 1);
    assert.equal((await (await request('/api/today')).json()).settings, null);
    assert.equal((await save({ ...attempt, id: randomUUID(), accent: 'zhaoan' })).status, 400);
  } finally {
    await app.close();
  }
}

test('catalog, sessions, separate tracks, review scheduling, and duplicate retries', () =>
  verifyApi(globalThis.process?.env.TEST_DATABASE_URL)
);
