export function loadConfig(env = process.env) {
  const port = Number(env.PORT || 3000);
  const timeoutMs = Number(env.FOG_TIMEOUT_MS || 10000);

  return {
    host: env.HOST || '127.0.0.1',
    port,
    dashboard: {
      username: env.DASHBOARD_USERNAME || 'fog-admin',
      password: env.DASHBOARD_PASSWORD || '',
    },
    fog: {
      baseUrl: (env.FOG_BASE_URL || 'http://192.168.12.100/fog').replace(/\/+$/, ''),
      apiToken: env.FOG_API_TOKEN || '',
      userToken: env.FOG_USER_TOKEN || '',
      bearerToken: env.FOG_BEARER_TOKEN || '',
      username: env.FOG_USERNAME || '',
      password: env.FOG_PASSWORD || '',
      timeoutMs,
    },
  };
}

export function validateConfig(config) {
  const errors = [];
  const { dashboard, fog } = config;

  if (!Number.isInteger(config.port) || config.port < 0 || config.port > 65535) {
    errors.push('PORT must be a valid TCP port.');
  }
  if (!dashboard.password) {
    errors.push('DASHBOARD_PASSWORD is required.');
  }

  try {
    const url = new URL(fog.baseUrl);
    if (!['http:', 'https:'].includes(url.protocol)) {
      errors.push('FOG_BASE_URL must use http or https.');
    }
  } catch {
    errors.push('FOG_BASE_URL must be a valid URL.');
  }

  if (!Number.isFinite(fog.timeoutMs) || fog.timeoutMs < 1000) {
    errors.push('FOG_TIMEOUT_MS must be at least 1000.');
  }

  const hasBearer = Boolean(fog.bearerToken);
  const hasTokenPair = Boolean(fog.apiToken && fog.userToken);
  const hasBasic = Boolean(fog.apiToken && fog.username && fog.password);
  if (!hasBearer && !hasTokenPair && !hasBasic) {
    errors.push(
      'Configure FOG_BEARER_TOKEN, or FOG_API_TOKEN with FOG_USER_TOKEN, or FOG_API_TOKEN with FOG_USERNAME and FOG_PASSWORD.'
    );
  }

  if (errors.length) {
    throw new Error(errors.join('\n'));
  }
}
