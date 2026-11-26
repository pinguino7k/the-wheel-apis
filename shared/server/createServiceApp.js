// Origen: MANUAL
// Crea la aplicacion Express de un microservicio con todo lo comun:
// seguridad (helmet), compresion, CORS, logs, metricas, health check,
// documentacion Swagger del servicio y manejo de errores.
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const pinoHttp = require('pino-http');
const swaggerUi = require('swagger-ui-express');
const config = require('../config/config');
const logger = require('../observability/logger');
const { Sentry, sentryEnabled } = require('../observability/instrument');
const { createMetrics } = require('../observability/metrics');
const { healthHandler } = require('../observability/health');
const { notFound, errorHandler } = require('../middlewares/errorHandler');

/**
 * @param {object} options
 * @param {string} options.name      nombre del microservicio (ms-ciclos)
 * @param {string} options.origin    IA o MANUAL
 * @param {Array<{path:string, router:import('express').Router}>} options.routes
 * @param {object} [options.openapi] documento OpenAPI del servicio
 */
const createServiceApp = ({ name, origin, routes, openapi }) => {
  const app = express();
  const metrics = createMetrics(name);

  app.disable('x-powered-by');
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(compression());
  app.use(cors());
  app.use(pinoHttp({
    logger,
    autoLogging: { ignore: (req) => req.url === '/health' || req.url === '/metrics' },
    customLogLevel: (req, res, err) => (err || res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info'),
    serializers: { req: (req) => ({ method: req.method, url: req.url }), res: (res) => ({ statusCode: res.statusCode }) }
  }));
  app.use(metrics.middleware);
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false }));

  app.get('/', (req, res) => res.json({ service: name, origin, api: config.API_URL, routes: routes.map((r) => r.path), health: '/health', metrics: '/metrics' }));
  app.get('/health', healthHandler(name, origin));
  app.get('/metrics', metrics.handler);
  if (openapi) {
    app.get('/api-docs.json', (req, res) => res.json(openapi));
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));
  }

  routes.forEach(({ path, router }) => app.use(`${config.API_URL}${path}`, router));

  app.use(notFound);
  if (sentryEnabled) Sentry.setupExpressErrorHandler(app);
  app.use(errorHandler);

  app.locals.metrics = metrics;
  return app;
};

module.exports = { createServiceApp };
