// Prueba de CARGA (k6): 25 usuarios virtuales abriendo el tablero durante 2 minutos.
// Ejecutar: npm run test:carga   (antes subir RATE_LIMIT_PER_MIN en el .env)
import { sleep } from 'k6';
import { login, tablero } from './comun.js';

export const options = {
  stages: [
    { duration: '20s', target: 25 },
    { duration: '1m30s', target: 25 },
    { duration: '10s', target: 0 }
  ],
  thresholds: {
    http_req_duration: ['p(95)<800'], // el 95% responde en menos de 800 ms
    http_req_failed: ['rate<0.01'],   // menos de 1% de errores
    checks: ['rate>0.99']
  },
  summaryTrendStats: ['avg', 'min', 'med', 'p(90)', 'p(95)', 'max']
};

export function setup() {
  return { token: login() };
}

export default function (data) {
  tablero(data.token);
  sleep(1);
}
