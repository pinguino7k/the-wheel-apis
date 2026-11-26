// Origen: MANUAL
// Punto de entrada del API Gateway
process.env.SERVICE_NAME = 'gateway';
require('../shared/observability/instrument');
const config = require('../shared/config/config');
const logger = require('../shared/observability/logger');
const app = require('./src/app');

app.listen(config.PORT, () => {
  logger.info(`API Gateway The Wheel en http://localhost:${config.PORT}${config.API_URL}`);
  logger.info(`Swagger en http://localhost:${config.PORT}/api-docs | Salud en /health | Uso en /usage`);
});
