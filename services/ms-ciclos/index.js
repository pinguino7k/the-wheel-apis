// Origen: MANUAL
// Punto de entrada de ms-ciclos
process.env.SERVICE_NAME = 'ms-ciclos';
require('../../shared/observability/instrument');
const { byName } = require('../../shared/config/services');
const { startService } = require('../../shared/server/startService');
const logger = require('../../shared/observability/logger');
const { isMongoReady } = require('../../shared/config/mongo.config');
const { Model: ActiveWheel } = require('./models/activeWheel.model');
const app = require('./app');

startService({ app, name: 'ms-ciclos', port: byName('ms-ciclos').port }).then(async () => {
  // Optimizacion manual: crea los indices declarados en el modelo si no existen
  if (isMongoReady()) {
    try {
      await ActiveWheel.createIndexes();
      logger.info('Indices de active_wheels verificados');
    } catch (error) {
      logger.warn(`No se pudieron crear los indices: ${error.message}`);
    }
  }
});
