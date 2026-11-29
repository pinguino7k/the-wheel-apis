// Copia los documentos de MongoDB Atlas (BD the_wheel) a las tablas de Supabase,
// para que las APIs tengan los mismos datos de prueba en las dos bases.
// Uso: npm run copiar:supabase   (necesita el archivo .env lleno)
const mongoose = require('mongoose');
const { connectMongo } = require('../shared/config/mongo.config');
const { connectSupabase, getSupabase } = require('../shared/config/supabase.config');
const { toRow } = require('../shared/data/repositories/supabase.repository');

const models = [
  require('../services/ms-ciclos/models/activeWheel.model'),
  require('../services/ms-analisis/src/modules/market-analysis/market-analysis.model'),
  require('../services/ms-indices/src/modules/market-indices/market-indices.model'),
  require('../services/ms-noticias/src/modules/news-sentiment/news-sentiment.model'),
  require('../services/ms-configuracion/models/wheelConfig.model'),
  require('../services/ms-analisis/src/modules/trade-validations/trade-validations.model')
];

const main = async () => {
  if (!(await connectMongo()) || !(await connectSupabase())) process.exit(1);
  const sb = getSupabase();
  for (const { Model, table } of models) {
    const docs = await Model.find({}).lean();
    const rows = docs.map((doc) => toRow(table, doc));
    const keyColumn = table.key === '_id' ? 'id' : table.key;
    const { error } = rows.length
      ? await sb.from(table.name).upsert(rows, { onConflict: keyColumn })
      : { error: null };
    console.log(`${Model.collection.name} -> ${table.name}: ${error ? 'ERROR ' + error.message : rows.length + ' registros'}`);
  }
  await mongoose.disconnect();
};

main();
