// Origen: IA (OpenSpec change crear-ms-analisis)
// Modulo market-analysis: ruta base y router protegido con el token
const { Router } = require('express');
const { authenticate } = require('../../../../../shared/middlewares/auth.middleware');
const routes = require('./market-analysis.routes');

const router = Router();
router.use(authenticate, routes);

module.exports = { path: '/market-analysis', router, routes };
