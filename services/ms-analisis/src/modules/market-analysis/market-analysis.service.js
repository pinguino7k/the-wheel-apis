// Origen: IA (OpenSpec change crear-ms-analisis)
// Servicio del analisis tecnico y financiero sobre el servicio base comun
const modelDef = require('./market-analysis.model');
const { createBaseService } = require('../../../../../shared/core/base.service');
const { createSubdocumentService } = require('../../../../../shared/core/subdocument.service');

const base = createBaseService({ modelDef, label: 'analisis', filters: { symbol: 'upper' } });

module.exports = {
  ...base,
  instrument: createSubdocumentService(base, { label: 'instrumento', type: 'object', path: [{ field: 'instrument' }] }),
  technical: createSubdocumentService(base, { label: 'analisis tecnico', type: 'object', required: true, path: [{ field: 'technical' }] }),
  financial: createSubdocumentService(base, { label: 'analisis financiero', type: 'object', required: true, path: [{ field: 'financial' }] })
};
