// Origen: MANUAL
// Monitoreo sintetico: un bot que cada 60 s hace lo mismo que un usuario real en la PWA
// (login -> tablero -> consulta de riesgo de mercado) y publica el resultado en
// http://localhost:3030/metrics para Prometheus. Si un flujo falla se dispara la alerta
// MonitoreoSinteticoFalla antes de que lo note el usuario. Uso: npm run monitor:sintetico
require('dotenv').config({ quiet: true });
const http = require('http');
const client = require('prom-client');

const BASE = process.env.SYNTHETIC_BASE_URL || `http://localhost:${process.env.PORT || 3020}`;
const INTERVAL = Number(process.env.SYNTHETIC_INTERVAL_MS || 60000);
const PORT = Number(process.env.SYNTHETIC_PORT || 3030);

const register = new client.Registry();
register.setDefaultLabels({ service: 'monitor-sintetico' });
const success = new client.Gauge({ name: 'synthetic_check_success', help: '1 si el flujo sintetico paso, 0 si fallo', labelNames: ['check'], registers: [register] });
const duration = new client.Gauge({ name: 'synthetic_check_duration_seconds', help: 'Duracion del flujo sintetico', labelNames: ['check'], registers: [register] });
const runs = new client.Counter({ name: 'synthetic_checks_total', help: 'Ejecuciones del monitor sintetico', labelNames: ['check', 'result'], registers: [register] });

const call = async (path, options = {}) => {
  const res = await fetch(`${BASE}${path}`, { ...options, signal: AbortSignal.timeout(5000) });
  if (res.status >= 400) throw new Error(`${path} respondio ${res.status}`);
  return res.json();
};

const checks = {
  login: async (ctx) => {
    const body = await call('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: process.env.SMOKE_EMAIL || 'mariajose@thewheel.mx', password: process.env.SMOKE_PASSWORD || 'TheWheel2026', dbServer: process.env.SMOKE_DB || 'MongoDB' })
    });
    ctx.token = body.data.token;
  },
  tablero: async (ctx) => {
    const headers = { Authorization: `Bearer ${ctx.token}` };
    await Promise.all([
      call('/api/v1/active-wheels?limit=10&fields=wheel_id,phase', { headers }),
      call('/api/v1/wheel-config', { headers }),
      call('/api/v1/trade-validations', { headers })
    ]);
  },
  riesgo_mercado: async (ctx) => {
    const headers = { Authorization: `Bearer ${ctx.token}` };
    await call('/api/v1/news-sentiment/blocking/KO', { headers });
    const res = await fetch(`${BASE}/api/v1/market-indices/latest`, { headers, signal: AbortSignal.timeout(5000) });
    if (res.status !== 200 && res.status !== 404) throw new Error(`indices respondio ${res.status}`);
  }
};

const runAll = async () => {
  const ctx = {};
  const line = [];
  for (const [name, fn] of Object.entries(checks)) {
    const end = duration.startTimer({ check: name });
    try {
      await fn(ctx);
      success.set({ check: name }, 1);
      runs.inc({ check: name, result: 'ok' });
      line.push(`${name}=OK`);
    } catch (error) {
      success.set({ check: name }, 0);
      runs.inc({ check: name, result: 'falla' });
      line.push(`${name}=FALLA(${error.message})`);
    }
    end();
  }
  console.log(`[${new Date().toLocaleTimeString()}] ${line.join('  ')}`);
};

http.createServer(async (req, res) => {
  res.setHeader('Content-Type', register.contentType);
  res.end(await register.metrics());
}).listen(PORT, () => console.log(`Monitor sintetico cada ${INTERVAL / 1000}s contra ${BASE} | metricas en http://localhost:${PORT}/metrics`));

runAll();
setInterval(runAll, INTERVAL);
