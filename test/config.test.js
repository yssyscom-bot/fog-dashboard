import test from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig, validateConfig } from '../src/config.js';

test('loadConfig uses safe local defaults', () => {
  const config = loadConfig({});
  assert.equal(config.host, '127.0.0.1');
  assert.equal(config.port, 3000);
  assert.equal(config.fog.baseUrl, 'http://192.168.12.100/fog');
  assert.equal(config.dashboard.username, 'fog-admin');
});

test('validateConfig requires dashboard and FOG credentials', () => {
  const config = loadConfig({});
  assert.throws(() => validateConfig(config), /DASHBOARD_PASSWORD/);

  config.dashboard.password = 'strong-password';
  assert.throws(() => validateConfig(config), /FOG_BEARER_TOKEN/);

  config.fog.bearerToken = 'fog_token';
  assert.doesNotThrow(() => validateConfig(config));
});
