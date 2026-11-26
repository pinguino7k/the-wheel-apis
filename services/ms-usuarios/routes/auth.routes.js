// Origen: MANUAL
// Ruteo de inicio de sesion: /api/v1/auth
const { Router } = require('express');
const c = require('../controllers/auth.controller');
const { authenticate } = require('../../../shared/middlewares/auth.middleware');
const { loginLimiter } = require('../middlewares/loginLimiter');

const router = Router();

router.post('/login', loginLimiter, c.login);
router.get('/me', authenticate, c.me);

module.exports = router;
