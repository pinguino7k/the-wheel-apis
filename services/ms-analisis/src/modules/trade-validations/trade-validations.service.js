// Origen: IA (OpenSpec change crear-ms-analisis)
// Reglas de las validaciones previas a operar (los 4 filtros de The Wheel)
const modelDef = require('./trade-validations.model');
const { createBaseService } = require('../../../../../shared/core/base.service');
const { createSubdocumentService } = require('../../../../../shared/core/subdocument.service');

const CHECKS = ['technical', 'financial', 'indices', 'news'];

// Regla: la operacion se aprueba solo si pasan los 4 filtros
const applyResultRule = (doc) => {
  const checks = doc.checks || {};
  if (CHECKS.every((c) => checks[c] && typeof checks[c].passed === 'boolean')) {
    const failed = CHECKS.filter((c) => !checks[c].passed);
    doc.result = failed.length === 0 ? 'APPROVED' : 'REJECTED';
    if (!doc.reason || doc.reason.startsWith('Filtros')) {
      doc.reason = failed.length === 0 ? 'Filtros aprobados' : `Filtros no aprobados: ${failed.join(', ')}`;
    }
  }
  return doc;
};

const base = createBaseService({
  modelDef,
  label: 'validacion',
  filters: { symbol: 'upper', result: 'upper', wheel_id: 'text' },
  normalize: applyResultRule
});

module.exports = {
  ...base,
  CHECKS,
  applyResultRule,
  checks: createSubdocumentService(base, { label: 'filtros revisados', type: 'object', required: true, path: [{ field: 'checks' }] })
};
