// Origen: MANUAL
// Arranque comun de un microservicio: conecta MongoDB y Supabase y levanta el puerto.
const logger = require('../observability/logger');
const { connectMongo } = require('../config/mongo.config');
const { connectSupabase } = require('../config/supabase.config');

const startService = async ({ app, name, port }) => {
  const mongoOk = await connectMongo();
  const supabaseOk = await connectSupabase();
  if (!mongoOk && !supabaseOk) {
    logger.fatal('No hay ninguna base de datos disponible. Revisa el archivo .env');
    process.exit(1);
  }
  const server = app.listen(port, () => logger.info(`${name} escuchando en http://localhost:${port}`));
  const stop = () => server.close(() => process.exit(0));
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
  return server;
};

module.exports = { startService };
