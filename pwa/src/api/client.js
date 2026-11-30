// Cliente HTTP de la PWA: todas las peticiones pasan por el API Gateway.
const TOKEN_KEY = 'tw.session';

export const session = {
  get() {
    try { return JSON.parse(localStorage.getItem(TOKEN_KEY)); } catch { return null; }
  },
  set(value) { localStorage.setItem(TOKEN_KEY, JSON.stringify(value)); },
  clear() { localStorage.removeItem(TOKEN_KEY); }
};

export class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors || [];
  }
}

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

export async function request(method, path, body) {
  const s = session.get();
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (s && s.token) headers.Authorization = `Bearer ${s.token}`;
  let res;
  try {
    res = await fetch(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError(0, 'Sin conexion con el servidor');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/api/v1/auth/login') onUnauthorized();
  if (!res.ok) {
    const detail = (data.errors || []).map((e) => `${e.field}: ${e.message}`).join(' | ');
    throw new ApiError(res.status, detail ? `${data.message}. ${detail}` : data.message || `Error ${res.status}`, data.errors);
  }
  return data;
}

const API = '/api/v1';
const qs = (params = {}) => {
  const p = Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null);
  return p.length ? `?${new URLSearchParams(p)}` : '';
};

export const api = {
  login: (email, password, dbServer) => request('POST', `${API}/auth/login`, { email, password, dbServer }),
  me: () => request('GET', `${API}/auth/me`),

  users: (params) => request('GET', `${API}/users${qs(params)}`),
  user: (usuario) => request('GET', `${API}/users/${encodeURIComponent(usuario)}`),
  createUser: (body) => request('POST', `${API}/users`, body),
  updateUser: (usuario, body) => request('PUT', `${API}/users/${encodeURIComponent(usuario)}`, body),
  deleteUser: (usuario, type = 'logical') => request('DELETE', `${API}/users/${encodeURIComponent(usuario)}?type=${type}`),

  wheels: (params) => request('GET', `${API}/active-wheels${qs(params)}`),
  wheel: (id) => request('GET', `${API}/active-wheels/${id}`),
  createWheel: (body) => request('POST', `${API}/active-wheels`, body),
  updateWheel: (id, body) => request('PUT', `${API}/active-wheels/${id}`, body),
  deleteWheel: (id) => request('DELETE', `${API}/active-wheels/${id}`),
  addContract: (id, body) => request('POST', `${API}/active-wheels/${id}/contracts`, body),
  updateContract: (id, contractId, body) => request('PUT', `${API}/active-wheels/${id}/contracts/${contractId}`, body),

  analysis: (params) => request('GET', `${API}/market-analysis${qs(params)}`),
  validations: (params) => request('GET', `${API}/trade-validations${qs(params)}`),
  createValidation: (body) => request('POST', `${API}/trade-validations`, body),

  indices: () => request('GET', `${API}/market-indices`),
  latestIndices: () => request('GET', `${API}/market-indices/latest`),

  news: (params) => request('GET', `${API}/news-sentiment${qs(params)}`),
  blocking: (symbol) => request('GET', `${API}/news-sentiment/blocking/${encodeURIComponent(symbol)}`),
  createNews: (body) => request('POST', `${API}/news-sentiment`, body),

  configs: () => request('GET', `${API}/wheel-config`),
  config: (scope) => request('GET', `${API}/wheel-config/${scope}`),
  updateConfig: (scope, body) => request('PUT', `${API}/wheel-config/${scope}`, body),

  health: () => fetch('/health').then((r) => r.json()),
  usage: () => request('GET', '/usage')
};
