// Origen: MANUAL
// Logging estructurado (JSON) con pino. Si existe LOKI_URL los registros se envian
// tambien a Grafana Loki (logging centralizado de todos los microservicios).
const pino = require('pino');

const service = process.env.SERVICE_NAME || 'the-wheel';
const level = process.env.LOG_LEVEL || (process.env.NODE_ENV === 'test' ? 'silent' : 'info');

const targets = [];
if (process.env.NODE_ENV !== 'test') {
  targets.push({ target: 'pino-pretty', level, options: { colorize: true, translateTime: 'SYS:HH:MM:ss', ignore: 'pid,hostname' } });
}
if (process.env.LOKI_URL && process.env.NODE_ENV !== 'test') {
  targets.push({
    target: 'pino-loki',
    level,
    options: { host: process.env.LOKI_URL, batching: true, interval: 2, labels: { app: 'the-wheel', service } }
  });
}

const logger = targets.length
  ? pino({ level, base: { service } }, pino.transport({ targets }))
  : pino({ level, base: { service } });

module.exports = logger;
