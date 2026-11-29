// Smoke test: revision rapida despues de levantar o desplegar los microservicios.
// Confirma que lo esencial funciona en menos de 10 segundos. Uso: npm run test:smoke
require('dotenv').config({ quiet: true });

const BASE = process.env.SMOKE_BASE_URL || `http://localhost:${process.env.PORT || 3020}`;
const API = `${BASE}/api/v1`;
const results = [];

const step = async (name, fn) => {
  const start = Date.now();
  try {
    const detail = await fn();
    results.push({ prueba: name, resultado: 'OK', ms: Date.now() - start, detalle: detail || '' });
  } catch (error) {
    results.push({ prueba: name, resultado: 'FALLA', ms: Date.now() - start, detalle: error.message });
  }
};

const expectStatus = async (res, status) => {
  if (res.status !== status) throw new Error(`esperaba ${status} y llego ${res.status}`);
  return res.json();
};

(async () => {
  let token;
  await step('Gateway y 6 microservicios arriba', async () => {
    const body = await expectStatus(await fetch(`${BASE}/health`), 200);
    const down = body.services.filter((s) => s.status !== 'UP').map((s) => s.service);
    if (down.length) throw new Error(`abajo: ${down.join(', ')}`);
    return `estado ${body.status}`;
  });
  await step('Login (ms-usuarios)', async () => {
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: process.env.SMOKE_EMAIL || 'mariajose@thewheel.mx', password: process.env.SMOKE_PASSWORD || 'TheWheel2026', dbServer: process.env.SMOKE_DB || 'MongoDB' })
    });
    token = (await expectStatus(res, 200)).data.token;
    return 'token recibido';
  });
  const get = async (path) => (await expectStatus(await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${token}` } }), 200));
  await step('Ciclos (ms-ciclos)', async () => `${(await get('/active-wheels?limit=1')).count} registro(s)`);
  await step('Analisis (ms-analisis)', async () => `${(await get('/market-analysis')).count} registro(s)`);
  await step('Indices (ms-indices)', async () => `${(await get('/market-indices')).count} registro(s)`);
  await step('Noticias (ms-noticias)', async () => `${(await get('/news-sentiment')).count} registro(s)`);
  await step('Configuracion (ms-configuracion)', async () => `${(await get('/wheel-config')).count} registro(s)`);
  await step('Swagger del gateway', async () => `${Object.keys((await expectStatus(await fetch(`${BASE}/api-docs.json`), 200)).paths).length} rutas`);

  console.table(results);
  const failed = results.filter((r) => r.resultado !== 'OK').length;
  console.log(failed ? `SMOKE TEST: ${failed} prueba(s) fallaron` : 'SMOKE TEST: todo OK');
  process.exit(failed ? 1 : 0);
})();
