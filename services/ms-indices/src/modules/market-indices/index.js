// Origen: IA (OpenSpec change crear-ms-indices)
// Modulo market-indices: ruta base y router protegido con el token
const { Router } = require('express');
const { authenticate } = require('../../../../../shared/middlewares/auth.middleware');
const routes = require('./market-indices.routes');

const router = Router();
router.use(authenticate, routes);

module.exports = { path: '/market-indices', router, routes };
