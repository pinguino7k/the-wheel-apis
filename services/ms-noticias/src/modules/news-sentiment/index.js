// Origen: IA (OpenSpec change crear-ms-noticias)
// Modulo news-sentiment: ruta base y router protegido con el token
const { Router } = require('express');
const { authenticate } = require('../../../../../shared/middlewares/auth.middleware');
const routes = require('./news-sentiment.routes');

const router = Router();
router.use(authenticate, routes);

module.exports = { path: '/news-sentiment', router, routes };
