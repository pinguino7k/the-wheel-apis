// Origen: IA (OpenSpec change crear-ms-noticias)
// Reglas de negocio de noticias y sentimiento sobre el servicio base comun
const modelDef = require('./news-sentiment.model');
const { createBaseService } = require('../../../../../shared/core/base.service');
const { createSubdocumentService } = require('../../../../../shared/core/subdocument.service');

// Regla: una noticia de reporte de resultados (earnings) bloquea la apertura de contratos
const applyEarningsRule = (doc) => {
  if (doc.event && doc.event.is_earnings === true) doc.blocks_trading = true;
  return doc;
};

const base = createBaseService({
  modelDef,
  label: 'noticia',
  filters: { symbol: 'upper', blocks_trading: 'boolean' },
  normalize: applyEarningsRule
});

// Responde si una accion tiene noticias activas que bloquean operar
const getBlocking = async (ctx, symbol) => {
  const news = await base.getAll(ctx, { symbol, blocks_trading: 'true' });
  return { symbol: String(symbol).toUpperCase(), blocked: news.length > 0, count: news.length, news };
};

module.exports = {
  ...base,
  getBlocking,
  applyEarningsRule,
  sentiment: createSubdocumentService(base, { label: 'sentimiento', type: 'object', required: true, path: [{ field: 'sentiment' }] }),
  event: createSubdocumentService(base, { label: 'evento', type: 'object', path: [{ field: 'event' }] })
};
