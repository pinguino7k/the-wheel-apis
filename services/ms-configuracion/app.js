// Origen: MANUAL
// Microservicio ms-configuracion
// Reglas de la estrategia: coleccion wheel_config / tabla zt_wheel_config.
const { Router } = require('express');
const { createServiceApp } = require('../../shared/server/createServiceApp');
const { authenticate } = require('../../shared/middlewares/auth.middleware');
const { buildSpec } = require('../../shared/docs/openapi');
const { cache } = require('./middlewares/cache');
const wheelConfigRoutes = require('./routes/wheelConfig.routes');

const protectedRouter = Router();
protectedRouter.use(authenticate, cache, wheelConfigRoutes);

module.exports = createServiceApp({
  name: 'ms-configuracion',
  origin: 'MANUAL',
  routes: [{ path: '/wheel-config', router: protectedRouter }],
  openapi: buildSpec({ tags: ['WheelConfig'], title: 'ms-configuracion - Configuracion de la estrategia', serverUrl: '/api/v1' })
});
