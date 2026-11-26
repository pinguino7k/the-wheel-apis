// Origen: IA (OpenSpec change crear-ms-noticias)
// Punto de entrada de ms-noticias
process.env.SERVICE_NAME = 'ms-noticias';
require('../../shared/observability/instrument');
const { byName } = require('../../shared/config/services');
const { startService } = require('../../shared/server/startService');
const app = require('./src/app');

startService({ app, name: 'ms-noticias', port: byName('ms-noticias').port });
