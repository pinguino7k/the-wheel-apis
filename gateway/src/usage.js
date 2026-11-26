// Origen: MANUAL
// Analitica de uso del API Gateway: quien consume que endpoint y con que frecuencia
// (para capacity planning). Se guarda en memoria y se publica en GET /usage y en /metrics.
const jwt = require('jsonwebtoken');

const ID_PATTERNS = [
  /^WHL-\d{4}$/i, /^CT-\d{4}$/i, /^[a-f0-9]{24}$/i, /^\d+$/, /^[a-z]+-(ord|asg|cc|csp)-\d+$/i
];

// /api/v1/active-wheels/WHL-0001/contracts/CT-0001 -> /api/v1/active-wheels/:id/contracts/:id
const templateOf = (path) => path.split('?')[0].split('/')
  .map((seg) => (ID_PATTERNS.some((re) => re.test(seg)) ? ':id' : seg)).join('/');

const userOf = (req) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return 'anonimo';
  const payload = jwt.decode(header.substring(7));
  return (payload && payload.usuario) || 'token_invalido';
};

const createUsage = ({ metrics, serviceOf }) => {
  const startedAt = new Date();
  const byEndpoint = new Map();
  const byUser = new Map();
  const byService = new Map();
  const perMinute = new Map(); // 'HH:MM' -> peticiones (ultimos 60 minutos)

  const counter = new metrics.client.Counter({
    name: 'gateway_usage_total',
    help: 'Peticiones por usuario, microservicio y endpoint',
    labelNames: ['user', 'microservicio', 'endpoint', 'status_code'],
    registers: [metrics.register]
  });

  const inc = (map, key, fields) => {
    const item = map.get(key) || { key, count: 0, errors: 0, total_ms: 0, ...fields };
    map.set(key, item);
    return item;
  };

  const middleware = (req, res, next) => {
    if (!req.path.startsWith('/api/')) return next();
    const start = process.hrtime.bigint();
    res.on('finish', () => {
      const ms = Number(process.hrtime.bigint() - start) / 1e6;
      const endpoint = `${req.method} ${templateOf(req.originalUrl)}`;
      const user = userOf(req);
      const service = serviceOf(req.path) || 'gateway';
      const isError = res.statusCode >= 400;
      [inc(byEndpoint, endpoint, { service }), inc(byUser, user), inc(byService, service)].forEach((item) => {
        item.count += 1;
        item.total_ms += ms;
        if (isError) item.errors += 1;
        item.last = new Date().toISOString();
      });
      const minute = new Date().toISOString().substring(11, 16);
      perMinute.set(minute, (perMinute.get(minute) || 0) + 1);
      if (perMinute.size > 60) perMinute.delete(perMinute.keys().next().value);
      counter.inc({ user, microservicio: service, endpoint, status_code: res.statusCode });
    });
    return next();
  };

  const summarize = (map) => [...map.values()]
    .map(({ total_ms, ...r }) => ({ ...r, avg_ms: Math.round(total_ms / r.count) }))
    .sort((a, b) => b.count - a.count);

  const report = () => ({
    since: startedAt.toISOString(),
    total: summarize(byService).reduce((s, r) => s + r.count, 0),
    by_service: summarize(byService),
    by_user: summarize(byUser),
    top_endpoints: summarize(byEndpoint).slice(0, 20),
    per_minute: [...perMinute.entries()].map(([minute, count]) => ({ minute, count }))
  });

  return { middleware, report, templateOf };
};

module.exports = { createUsage, templateOf };
