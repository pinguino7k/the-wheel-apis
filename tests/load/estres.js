// Prueba de ESTRES (k6): sube hasta 200 usuarios virtuales para encontrar el limite.
// Con el rate limiting activo (RATE_LIMIT_PER_MIN=600) se observan respuestas 429.
import { sleep } from 'k6';
import { Counter } from 'k6/metrics';
import { login, tablero } from './comun.js';

const limitadas = new Counter('peticiones_limitadas_429');

export const options = {
  stages: [
    { duration: '30s', target: 50 },
    { duration: '30s', target: 100 },
    { duration: '30s', target: 200 },
    { duration: '30s', target: 200 },
    { duration: '20s', target: 0 }
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    peticiones_limitadas_429: ['count>=0']
  },
  summaryTrendStats: ['avg', 'min', 'med', 'p(90)', 'p(95)', 'max']
};

export function setup() {
  return { token: login() };
}

export default function (data) {
  tablero(data.token, limitadas);
  sleep(0.5);
}
