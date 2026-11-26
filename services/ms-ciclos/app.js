// Origen: MANUAL
// Microservicio ms-ciclos
// Ciclos de la estrategia The Wheel: coleccion active_wheels / tabla zt_active_wheels.
// Estructura por capas tecnicas: models / services / controllers / routes.
const { Router } = require('express');
const { createServiceApp } = require('../../shared/server/createServiceApp');
const { authenticate } = require('../../shared/middlewares/auth.middleware');
const { buildSpec } = require('../../shared/docs/openapi');
const activeWheelRoutes = require('./routes/activeWheel.routes');

const protectedRouter = Router();
protectedRouter.use(authenticate, activeWheelRoutes);

module.exports = createServiceApp({
  name: 'ms-ciclos',
  origin: 'MANUAL',
  routes: [{ path: '/active-wheels', router: protectedRouter }],
  openapi: buildSpec({ tags: ['ActiveWheels'], title: 'ms-ciclos - Ciclos de The Wheel', serverUrl: '/api/v1' })
});
