// Origen: IA (OpenSpec change crear-ms-analisis)
// Punto de entrada de ms-analisis
process.env.SERVICE_NAME = 'ms-analisis';
require('../../shared/observability/instrument');
const { byName } = require('../../shared/config/services');
const { startService } = require('../../shared/server/startService');
const app = require('./src/app');

startService({ app, name: 'ms-analisis', port: byName('ms-analisis').port });
