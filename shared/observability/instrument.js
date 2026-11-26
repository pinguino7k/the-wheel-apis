// Origen: MANUAL
// Sentry: rastreo de errores (error tracking) y APM (trazas y latencia de cada peticion).
// Debe cargarse antes que Express para que Sentry pueda instrumentar las peticiones.
// Si no hay SENTRY_DSN en el .env el microservicio funciona igual, solo sin Sentry.
require('dotenv').config({ quiet: true });
const Sentry = require('@sentry/node');

const enabled = Boolean(process.env.SENTRY_DSN);

if (enabled) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV || 'development',
    serverName: process.env.SERVICE_NAME,
    release: 'the-wheel@3.0.0',
    tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE || 1.0),
    initialScope: { tags: { service: process.env.SERVICE_NAME } }
  });
}

module.exports = { Sentry, sentryEnabled: enabled };
