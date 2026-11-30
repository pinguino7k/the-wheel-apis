// Origen: MANUAL
// API Gateway de The Wheel: unico punto de entrada (puerto 3020).
// - Enruta /api/v1/* al microservicio que corresponde (proxy).
// - Rate limiting por IP y analitica de uso por usuario/endpoint.
// - Health check agregado de todos los microservicios.
// - Swagger con las 153 APIs y la PWA compilada.
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const pinoHttp = require('pino-http');
const swaggerUi = require('swagger-ui-express');
const { rateLimit } = require('express-rate-limit');
const { createProxyMiddleware } = require('http-proxy-middleware');
const config = require('../../shared/config/config');
const { SERVICES, urlOf } = require('../../shared/config/services');
const logger = require('../../shared/observability/logger');
const { Sentry, sentryEnabled } = require('../../shared/observability/instrument');
const { createMetrics } = require('../../shared/observability/metrics');
const { authenticate } = require('../../shared/middlewares/auth.middleware');
const { buildSpec } = require('../../shared/docs/openapi');
const { createUsage } = require('./usage');

const app = express();
const metrics = createMetrics('gateway');
const serviceOf = (p) => {
  const s = SERVICES.find((svc) => svc.routes.some((r) => p.startsWith(`${config.API_URL}${r}`)));
  return s && s.name;
};
const usage = createUsage({ metrics, serviceOf });

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(compression());
app.use(cors({ exposedHeaders: ['RateLimit', 'RateLimit-Policy', 'X-Cache'] }));
app.use(pinoHttp({
  logger,
  autoLogging: { ignore: (req) => !req.url.startsWith('/api/') },
  customLogLevel: (req, res, err) => (err || res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info'),
  serializers: { req: (req) => ({ method: req.method, url: req.url }), res: (res) => ({ statusCode: res.statusCode }) }
}));
app.use(metrics.middleware);
app.use(usage.middleware);

// ---------------- Rate limiting (todas las APIs) ----------------
app.use(config.API_URL, rateLimit({
  windowMs: 60 * 1000,
  limit: Number(process.env.RATE_LIMIT_PER_MIN || 300),
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Limite de peticiones excedido. Intente de nuevo en un minuto.' }
}));

// ---------------- Salud, metricas y analitica ----------------
const checkService = async (svc) => {
  const started = Date.now();
  try {
    const res = await fetch(`${urlOf(svc)}/health`, { signal: AbortSignal.timeout(2000) });
    const body = await res.json();
    return { service: svc.name, origin: svc.origin, status: body.status, latency_ms: Date.now() - started, checks: body.checks };
  } catch (error) {
    return { service: svc.name, origin: svc.origin, status: 'DOWN', latency_ms: Date.now() - started, error: error.message };
  }
};

app.get('/health', async (req, res) => {
  const services = await Promise.all(SERVICES.map(checkService));
  const up = services.filter((s) => s.status === 'UP').length;
  const status = up === services.length ? 'UP' : up === 0 ? 'DOWN' : 'DEGRADED';
  res.status(status === 'DOWN' ? 503 : 200).json({ status, service: 'gateway', timestamp: new Date().toISOString(), services });
});
app.get('/metrics', metrics.handler);
app.get('/usage', authenticate, (req, res) => res.json({ success: true, message: 'Analitica de uso', data: usage.report() }));
app.get('/services', (req, res) => res.json({ success: true, data: SERVICES.map((s) => ({ ...s, url: urlOf(s) })) }));

// ---------------- Documentacion ----------------
const spec = buildSpec({ serverUrl: config.API_URL });
app.get('/api-docs.json', (req, res) => res.json(spec));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(spec, { customSiteTitle: 'The Wheel APIs' }));

// ---------------- Proxy hacia los microservicios ----------------
SERVICES.forEach((svc) => {
  app.use(createProxyMiddleware({
    target: urlOf(svc),
    changeOrigin: true,
    pathFilter: svc.routes.map((r) => `${config.API_URL}${r}`),
    proxyTimeout: 15000,
    on: {
      proxyReq: (proxyReq, req) => proxyReq.setHeader('X-Request-Id', req.id || ''),
      error: (err, req, res) => {
        logger.error(`Proxy ${svc.name}: ${err.message}`);
        if (!res.headersSent) {
          res.writeHead(502, { 'Content-Type': 'application/json' });
        }
        res.end(JSON.stringify({ success: false, message: `El microservicio ${svc.name} no responde` }));
      }
    }
  }));
});

// ---------------- API GraphQL (Apollo Server, puerto 4000) ----------------
// La PWA compilada usa /graphql para el CRUD de configuracion con GraphQL.
app.use(createProxyMiddleware({
  target: process.env.GRAPHQL_URL || 'http://localhost:4000',
  changeOrigin: true,
  pathFilter: '/graphql',
  on: {
    error: (err, req, res) => {
      if (!res.headersSent) res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ errors: [{ message: 'La API GraphQL (puerto 4000) no responde' }] }));
    }
  }
}));

// ---------------- PWA (pwa/dist) ----------------
const pwaDir = path.join(__dirname, '..', '..', 'pwa', 'dist');
if (fs.existsSync(pwaDir)) {
  app.use(express.static(pwaDir));
  app.get(/^\/(?!api\/|api-docs|graphql).*/, (req, res) => res.sendFile(path.join(pwaDir, 'index.html')));
} else {
  app.get('/', (req, res) => res.json({ service: 'The Wheel - API Gateway', api: config.API_URL, docs: '/api-docs', health: '/health', usage: '/usage' }));
}

app.use((req, res) => res.status(404).json({ success: false, message: `Ruta no encontrada: ${req.method} ${req.originalUrl}` }));
if (sentryEnabled) Sentry.setupExpressErrorHandler(app);
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => res.status(err.status || 500).json({ success: false, message: err.message }));

module.exports = app;
