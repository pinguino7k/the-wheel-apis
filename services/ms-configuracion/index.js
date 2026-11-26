// Origen: MANUAL
// Punto de entrada de ms-configuracion
process.env.SERVICE_NAME = 'ms-configuracion';
require('../../shared/observability/instrument');
const { byName } = require('../../shared/config/services');
const { startService } = require('../../shared/server/startService');
const app = require('./app');

startService({ app, name: 'ms-configuracion', port: byName('ms-configuracion').port });
