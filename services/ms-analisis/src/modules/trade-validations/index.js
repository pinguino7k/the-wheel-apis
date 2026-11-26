// Origen: IA (OpenSpec change crear-ms-analisis)
// Modulo trade-validations: ruta base y router protegido con el token
const { Router } = require('express');
const { authenticate } = require('../../../../../shared/middlewares/auth.middleware');
const routes = require('./trade-validations.routes');

const router = Router();
router.use(authenticate, routes);

module.exports = { path: '/trade-validations', router, routes };
