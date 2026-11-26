// Origen: IA (OpenSpec change crear-ms-indices)
// Punto de entrada de ms-indices
process.env.SERVICE_NAME = 'ms-indices';
require('../../shared/observability/instrument');
const { byName } = require('../../shared/config/services');
const { startService } = require('../../shared/server/startService');
const app = require('./src/app');

startService({ app, name: 'ms-indices', port: byName('ms-indices').port });
