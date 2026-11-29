// Variables de entorno para las pruebas automaticas (no usan el .env real)
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET_TEST || 'the-wheel-secreto-de-pruebas';
process.env.SENTRY_DSN = '';
process.env.LOKI_URL = '';
process.env.LOGIN_RATE_LIMIT = '100';
