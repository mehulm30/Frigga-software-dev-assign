/**
 * Where the API lives. Empty in development (Vite proxies /api to localhost:5000).
 * If the frontend is hosted separately, set it to the backend's base URL, e.g. https://api.example.com.
 * Trailing slashes and a trailing "/api" are removed so common typos still work.
 */
const BASE_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '').replace(/\/api$/, '');
const TOKEN_KEY = 'applytrack_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** Error thrown for any failed request. `fieldErrors` maps field name -> message. */
export class ApiError extends Error {
  constructor(status, message, details = []) {
    super(message);
    this.status = status;
    this.fieldErrors = Object.fromEntries(
      details.filter((d) => d.field).map((d) => [d.field, d.message]),
    );
  }
}

// Lets the auth context react when the server says the session is no longer valid.
export const UNAUTHORIZED_EVENT = 'applytrack:unauthorized';

function buildUrl(path, query) {
  const url = `${BASE_URL}/api${path}`;
  if (!query) return url;

  const params = new URLSearchParams(
    Object.entries(query).filter(([, value]) => value !== undefined && value !== ''),
  );
  return params.size ? `${url}?${params}` : url;
}

/**
 * Thin wrapper around fetch: adds JSON headers and the auth token,
 * and turns every non-2xx response or network failure into an ApiError.
 */
export async function http(path, { method = 'GET', body, query } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check that the API is running.');
  }

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);

  // Every response from our API is JSON. HTML or an empty body means the request
  // reached something else (e.g. the static host), so the API URL is misconfigured.
  if (!res.ok && !data?.error) {
    throw new ApiError(
      res.status,
      `Couldn't reach the ApplyTrack API (HTTP ${res.status}). ` +
        (BASE_URL
          ? `Check that the backend at ${BASE_URL} is running.`
          : 'Check that the backend is running (npm run dev).'),
    );
  }

  if (!res.ok) {
    if (res.status === 401 && token) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    throw new ApiError(
      res.status,
      data?.error?.message || `Request failed (${res.status})`,
      data?.error?.details,
    );
  }

  return data;
}
