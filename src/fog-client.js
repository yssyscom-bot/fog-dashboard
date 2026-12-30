export class FogApiError extends Error {
  constructor(message, status = 502, options) {
    super(message, options);
    this.name = 'FogApiError';
    this.status = status;
  }
}

export class FogClient {
  constructor(config, fetchImpl = globalThis.fetch) {
    this.config = config;
    this.fetchImpl = fetchImpl;
  }

  applyAuth(headers) {
    const { bearerToken, apiToken, userToken, username, password } = this.config;

    if (bearerToken) {
      headers.Authorization = `Bearer ${bearerToken}`;
      return;
    }

    if (apiToken) headers['fog-api-token'] = apiToken;
    if (userToken) {
      headers['fog-user-token'] = userToken;
    } else if (username && password) {
      headers.Authorization = `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`;
    }
  }

  async request(path, { method = 'GET', body, auth = true } = {}) {
    const headers = { Accept: 'application/json' };
    if (auth) this.applyAuth(headers);

    let payload;
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
      payload = JSON.stringify(body);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.config.timeoutMs);
    let response;

    try {
      response = await this.fetchImpl(`${this.config.baseUrl}${path}`, {
        method,
        headers,
        body: payload,
        signal: controller.signal,
      });
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new FogApiError(`FOG request timed out after ${this.config.timeoutMs}ms.`, 504);
      }
      throw new FogApiError(`Could not reach FOG: ${error.message}`, 502, { cause: error });
    } finally {
      clearTimeout(timeout);
    }

    const text = await response.text();
    if (!response.ok) {
      let detail = '';
      try {
        const parsed = JSON.parse(text);
        detail = parsed.error || parsed.message || '';
      } catch {
        detail = text.trim();
      }
      throw new FogApiError(
        `FOG returned HTTP ${response.status}${detail ? `: ${detail}` : ''}`,
        response.status
      );
    }

    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }

  systemInfo() {
    return this.request('/system/info');
  }

  list(resource) {
    return this.request(`/${resource.listPath || resource.path}`);
  }

  get(resource, id) {
    return this.request(`/${resource.path}/${encodeURIComponent(id)}`);
  }

  create(resource, data) {
    return this.request(`/${resource.path}/create`, { method: 'POST', body: data });
  }

  update(resource, id, data) {
    return this.request(`/${resource.path}/${encodeURIComponent(id)}/edit`, {
      method: 'PUT',
      body: data,
    });
  }

  remove(resource, id) {
    return this.request(`/${resource.path}/${encodeURIComponent(id)}/delete`, {
      method: 'DELETE',
    });
  }

  createTask(resource, id, taskTypeID) {
    return this.request(`/${resource.path}/${encodeURIComponent(id)}/task`, {
      method: 'POST',
      body: { taskTypeID: String(taskTypeID) },
    });
  }

  cancel(resource, id) {
    return this.request(`/${resource.path}/${encodeURIComponent(id)}/cancel`, {
      method: 'DELETE',
    });
  }
}
