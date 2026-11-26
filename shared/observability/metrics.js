// Origen: MANUAL
// Metricas para Prometheus: uso de CPU/memoria del proceso, numero de peticiones
// y latencia por ruta y codigo de respuesta. Se exponen en GET /metrics.
const client = require('prom-client');

const createMetrics = (service) => {
  const register = new client.Registry();
  register.setDefaultLabels({ service });
  client.collectDefaultMetrics({ register });

  const httpDuration = new client.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duracion de las peticiones HTTP en segundos',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
    registers: [register]
  });

  const httpTotal = new client.Counter({
    name: 'http_requests_total',
    help: 'Total de peticiones HTTP',
    labelNames: ['method', 'route', 'status_code'],
    registers: [register]
  });

  // Ruta "plantilla" (/news-sentiment/:newsId) para no crear una serie por cada id
  const routeOf = (req) => {
    if (req.route && req.route.path) return `${req.baseUrl || ''}${req.route.path === '/' ? '' : req.route.path}` || '/';
    return 'no_encontrada';
  };

  const middleware = (req, res, next) => {
    if (req.path === '/metrics') return next();
    const end = httpDuration.startTimer();
    res.on('finish', () => {
      const labels = { method: req.method, route: routeOf(req), status_code: res.statusCode };
      end(labels);
      httpTotal.inc(labels);
    });
    return next();
  };

  const handler = async (req, res) => {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  };

  return { register, middleware, handler, client };
};

module.exports = { createMetrics };
