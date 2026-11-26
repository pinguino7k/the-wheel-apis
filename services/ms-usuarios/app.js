// Origen: MANUAL
// Microservicio ms-usuarios
// Inicio de sesion y seleccion de base de datos (MongoDB o Supabase); emite el JWT
// que validan los demas microservicios.
const { createServiceApp } = require('../../shared/server/createServiceApp');
const { buildSpec } = require('../../shared/docs/openapi');
const authRoutes = require('./routes/auth.routes');

module.exports = createServiceApp({
  name: 'ms-usuarios',
  origin: 'MANUAL',
  routes: [{ path: '/auth', router: authRoutes }],
  openapi: buildSpec({ tags: ['Auth'], title: 'ms-usuarios - Sesion', serverUrl: '/api/v1' })
});
