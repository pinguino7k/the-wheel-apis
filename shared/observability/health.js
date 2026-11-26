// Origen: MANUAL
// Health check del microservicio: indica si esta arriba y el estado de sus bases de datos.
// 200 = UP (al menos una base disponible), 503 = DOWN.
const { isMongoReady } = require('../config/mongo.config');
const { getSupabase } = require('../config/supabase.config');

const startedAt = Date.now();

const healthHandler = (service, origin) => (req, res) => {
  const checks = {
    mongodb: isMongoReady() ? 'UP' : 'DOWN',
    supabase: getSupabase() ? 'UP' : 'DOWN'
  };
  const up = Object.values(checks).includes('UP');
  res.status(up ? 200 : 503).json({
    status: up ? 'UP' : 'DOWN',
    service,
    origin,
    version: '3.0.0',
    uptime_s: Math.round((Date.now() - startedAt) / 1000),
    timestamp: new Date().toISOString(),
    checks
  });
};

module.exports = { healthHandler };
