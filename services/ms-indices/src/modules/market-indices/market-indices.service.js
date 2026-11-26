// Origen: IA (OpenSpec change crear-ms-indices)
// Reglas de negocio de indices de mercado sobre el servicio base comun
const modelDef = require('./market-indices.model');
const httpError = require('../../../../../shared/helpers/httpError');
const { createBaseService } = require('../../../../../shared/core/base.service');
const { createSubdocumentService } = require('../../../../../shared/core/subdocument.service');

// Regla de riesgo: el nivel depende del VIX y con riesgo alto no se abren contratos
const riskFromVix = (close) => (close >= 30 ? 'HIGH' : close >= 20 ? 'MEDIUM' : 'LOW');

const applyRiskRule = (doc) => {
  const vix = (doc.indices || []).find((i) => i.symbol === 'VIX');
  if (vix && typeof vix.close === 'number') doc.risk_level = riskFromVix(vix.close);
  if (doc.risk_level) doc.trading_allowed = doc.risk_level !== 'HIGH';
  return doc;
};

const base = createBaseService({
  modelDef,
  label: 'registro de indices',
  filters: { risk_level: 'upper' },
  normalize: applyRiskRule
});

// Foto activa mas reciente
const getLatest = async (ctx) => {
  const all = await base.getAll(ctx, {});
  if (all.length === 0) throw httpError(404, 'No hay registros de indices');
  return all.reduce((a, b) => (new Date(b.date) > new Date(a.date) ? b : a));
};

module.exports = {
  ...base,
  riskFromVix,
  applyRiskRule,
  getLatest,
  indices: createSubdocumentService(base, { label: 'indice', type: 'array', path: [{ field: 'indices', key: 'symbol' }] })
};
