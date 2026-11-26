// Origen: MANUAL
// Optimizacion manual (seguridad): limita los intentos de inicio de sesion
// a 5 por minuto por IP y correo para frenar ataques de fuerza bruta.
const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: Number(process.env.LOGIN_RATE_LIMIT || 5),
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${ipKeyGenerator(req.ip)}:${String((req.body && req.body.email) || '').toLowerCase()}`,
  message: { success: false, message: 'Demasiados intentos de inicio de sesion. Intente de nuevo en un minuto.' }
});

module.exports = { loginLimiter };
