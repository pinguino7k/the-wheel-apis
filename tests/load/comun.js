// Funciones comunes de las pruebas de carga y estres (k6)
import http from 'k6/http';
import { check } from 'k6';

export const BASE = __ENV.BASE_URL || 'http://localhost:3020';
export const API = `${BASE}/api/v1`;

export function login() {
  const res = http.post(`${API}/auth/login`, JSON.stringify({
    email: __ENV.EMAIL || 'mariajose@thewheel.mx',
    password: __ENV.PASSWORD || 'TheWheel2026',
    dbServer: __ENV.DB || 'MongoDB'
  }), { headers: { 'Content-Type': 'application/json' } });
  check(res, { 'login 200': (r) => r.status === 200 });
  return res.json('data.token');
}

// Lo que hace la PWA al abrir el tablero de The Wheel
export function tablero(token, limitadas) {
  const params = { headers: { Authorization: `Bearer ${token}` } };
  const responses = http.batch([
    ['GET', `${API}/active-wheels?fields=wheel_id,symbol,phase,status,metrics&limit=20`, null, params],
    ['GET', `${API}/market-indices/latest`, null, params],
    ['GET', `${API}/news-sentiment?blocks_trading=true`, null, params],
    ['GET', `${API}/wheel-config`, null, params],
    ['GET', `${API}/trade-validations?result=REJECTED`, null, params]
  ]);
  responses.forEach((r) => {
    if (r.status === 429 && limitadas) limitadas.add(1);
    check(r, { 'respuesta 2xx/404': (x) => (x.status >= 200 && x.status < 300) || x.status === 404 });
  });
}
