// Origen: MANUAL
// Conexion a la base de datos SQL: Supabase (PostgreSQL) con supabase-js
const { createClient } = require('@supabase/supabase-js');
const config = require('./config');
const logger = require('../observability/logger');

let client = null;

const connectSupabase = async () => {
  if (!config.SUPABASE_URL || !config.SUPABASE_KEY) {
    logger.warn('Supabase no configurado (faltan SUPABASE_URL y SUPABASE_KEY)');
    return false;
  }
  const candidate = createClient(config.SUPABASE_URL, config.SUPABASE_KEY, {
    auth: { persistSession: false }
  });
  // Consulta de prueba para confirmar que la llave y las tablas son correctas
  const { error } = await candidate.from('zt_active_wheels').select('wheel_id').limit(1);
  if (error) {
    logger.error(`Error al conectar con Supabase: ${error.message}`);
    return false;
  }
  client = candidate;
  logger.info(`Supabase conectado: ${config.SUPABASE_URL}`);
  return true;
};

const getSupabase = () => client;

// Solo para las pruebas automaticas: permite usar un cliente simulado
const setSupabaseClient = (fake) => { client = fake; };

module.exports = { connectSupabase, getSupabase, setSupabaseClient };
