import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server.js';
import { RESOURCES } from '../src/resources.js';

function testConfig() {
  return {
    host: '127.0.0.1',
    port: 0,
    dashboard: { username: 'admin', password: 'secret' },
    fog: { baseUrl: 'http://fog.test/fog' },
  };
}

function testFog(calls) {
  return {
    async systemInfo() {
      return { version: '1.5.10' };
    },
    async list(resource) {
      calls.push(['list', resource.path]);
      if (resource.path === 'host') return [{ hostID: 7, hostName: 'workstation' }];
      if (resource.path === 'image') return { data: [{ imageID: 3, name: 'Windows' }] };
      if (resource.path === 'task') return [];
      if (resource.path === 'multicastsession') return [];
      return [];
    },
    async createTask(resource, id, taskTypeID) {
      calls.push(['task', resource.path, id, taskTypeID]);
      return '';
    },
    async cancel(resource, id) {
      calls.push(['cancel', resource.path, id]);
      return '';
    },
  };
}

test('dashboard server protects routes and proxies FOG resources', async (t) => {
  const calls = [];
  const server = createApp({ config: testConfig(), fog: testFog(calls) });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const authorization = `Basic ${Buffer.from('admin:secret').toString('base64')}`;

  const unauthorized = await fetch(`${base}/api/health`);
  assert.equal(unauthorized.status, 401);
  assert.match(unauthorized.headers.get('www-authenticate'), /Basic/);

  const page = await fetch(`${base}/`, { headers: { Authorization: authorization } });
  assert.equal(page.status, 200);
  assert.match(await page.text(), /FOG Dashboard/);
  assert.match(page.headers.get('content-security-policy'), /frame-ancestors 'none'/);

  const overview = await fetch(`${base}/api/overview`, { headers: { Authorization: authorization } });
  assert.equal(overview.status, 200);
  const overviewBody = await overview.json();
  assert.equal(overviewBody.hosts.length, 1);
  assert.equal(overviewBody.images.length, 1);
  assert.equal(overviewBody.system.version, '1.5.10');

  const hosts = await fetch(`${base}/api/resources/hosts`, { headers: { Authorization: authorization } });
  assert.equal(hosts.status, 200);
  assert.equal((await hosts.json())[0].hostName, 'workstation');

  const invalidTask = await fetch(`${base}/api/resources/hosts/7/task`, {
    method: 'POST',
    headers: { Authorization: authorization, 'Content-Type': 'application/json' },
    body: JSON.stringify({ taskTypeID: 'not-a-number' }),
  });
  assert.equal(invalidTask.status, 400);

  const task = await fetch(`${base}/api/resources/hosts/7/task`, {
    method: 'POST',
    headers: { Authorization: authorization, 'Content-Type': 'application/json' },
    body: JSON.stringify({ taskTypeID: 1 }),
  });
  assert.equal(task.status, 200);
  assert.deepEqual(await task.json(), { ok: true, result: '' });
  assert.deepEqual(calls.at(-1), ['task', 'host', '7', 1]);

  const cancel = await fetch(`${base}/api/resources/tasks/9/cancel`, {
    method: 'DELETE',
    headers: { Authorization: authorization },
  });
  assert.equal(cancel.status, 200);
  assert.deepEqual(calls.at(-1), ['cancel', 'task', '9']);

  const unknown = await fetch(`${base}/api/resources/not-a-resource`, {
    headers: { Authorization: authorization },
  });
  assert.equal(unknown.status, 404);

  const readOnly = await fetch(`${base}/api/resources/tasks/9`, {
    method: 'DELETE',
    headers: { Authorization: authorization },
  });
  assert.equal(readOnly.status, 403);

  assert.equal(RESOURCES.hosts.path, 'host');
});
