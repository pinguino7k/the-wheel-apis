// Origen: MANUAL
// Punto de entrada de ms-usuarios
process.env.SERVICE_NAME = 'ms-usuarios';
require('../../shared/observability/instrument');
const { byName } = require('../../shared/config/services');
const { startService } = require('../../shared/server/startService');
const app = require('./app');

startService({ app, name: 'ms-usuarios', port: byName('ms-usuarios').port });
