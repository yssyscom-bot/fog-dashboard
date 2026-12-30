import test from 'node:test';
import assert from 'node:assert/strict';
import { FogApiError, FogClient } from '../src/fog-client.js';
import { RESOURCES } from '../src/resources.js';

function config(overrides = {}) {
  return {
    baseUrl: 'http://fog.test/fog',
    apiToken: 'global-token',
    userToken: 'user-token',
    bearerToken: '',
    username: '',
    password: '',
    timeoutMs: 1000,
    ...overrides,
  };
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

test('FogClient uses the token pair and unversioned routes', async () => {
  let captured;
  const client = new FogClient(config(), async (url, options) => {
    captured = { url, options };
    return jsonResponse([{ hostID: 1 }]);
  });

  const result = await client.list(RESOURCES.hosts);
  assert.deepEqual(result, [{ hostID: 1 }]);
  assert.equal(captured.url, 'http://fog.test/fog/host');
  assert.equal(captured.options.headers['fog-api-token'], 'global-token');
  assert.equal(captured.options.headers['fog-user-token'], 'user-token');
});

test('FogClient prefers a Bearer token when configured', async () => {
  let captured;
  const client = new FogClient(config({ bearerToken: 'fog_secret' }), async (url, options) => {
    captured = { url, options };
    return jsonResponse({ version: '1.6.0' });
  });

  await client.systemInfo();
  assert.equal(captured.options.headers.Authorization, 'Bearer fog_secret');
  assert.equal(captured.options.headers['fog-api-token'], undefined);
});

test('FogClient supports global token with Basic user authentication', async () => {
  let captured;
  const client = new FogClient(
    config({ userToken: '', username: 'fog-user', password: 'fog-pass' }),
    async (url, options) => {
      captured = { url, options };
      return jsonResponse({});
    }
  );

  await client.systemInfo();
  assert.equal(captured.options.headers['fog-api-token'], 'global-token');
  assert.equal(
    captured.options.headers.Authorization,
    `Basic ${Buffer.from('fog-user:fog-pass').toString('base64')}`
  );
});

test('FogClient creates tasks with taskTypeID', async () => {
  let captured;
  const client = new FogClient(config(), async (url, options) => {
    captured = { url, options };
    return jsonResponse('');
  });

  await client.createTask(RESOURCES.hosts, 42, 1);
  assert.equal(captured.url, 'http://fog.test/fog/host/42/task');
  assert.equal(captured.options.method, 'POST');
  assert.deepEqual(JSON.parse(captured.options.body), { taskTypeID: '1' });
});

test('FogClient exposes FOG error details without leaking credentials', async () => {
  const client = new FogClient(config(), async () => jsonResponse({ error: 'denied' }, 403));
  await assert.rejects(
    client.list(RESOURCES.hosts),
    (error) => {
      assert.ok(error instanceof FogApiError);
      assert.match(error.message, /403/);
      assert.match(error.message, /denied/);
      assert.doesNotMatch(error.message, /global-token|user-token/);
      return true;
    }
  );
});
