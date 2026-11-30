// Origen: MANUAL
// Microservicio ms-usuarios
// Inicio de sesion y seleccion de base de datos (MongoDB o Supabase); emite el JWT.
// CRUD de usuarios (formulario de usuarios de la PWA).
// que validan los demas microservicios.
const { createServiceApp } = require('../../shared/server/createServiceApp');
const { buildSpec } = require('../../shared/docs/openapi');
const authRoutes = require('./routes/auth.routes');
const usersRoutes = require('./routes/users.routes');

module.exports = createServiceApp({
  name: 'ms-usuarios',
  origin: 'MANUAL',
  routes: [{ path: '/auth', router: authRoutes }, { path: '/users', router: usersRoutes }],
  openapi: buildSpec({ tags: ['Auth', 'Users'], title: 'ms-usuarios - Sesion y usuarios', serverUrl: '/api/v1' })
});
