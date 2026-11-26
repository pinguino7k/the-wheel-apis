// Origen: IA (OpenSpec change crear-ms-analisis)
// Rutas /api/v1/market-analysis: validacion + handlers comunes (sin capa de controladores)
const { Router } = require('express');
const h = require('../../../../../shared/core/base.controller');
const { validate } = require('../../../../../shared/middlewares/validate');
const s = require('./market-analysis.schema');
const service = require('./market-analysis.service');

const K = 'analysisId';
const router = Router();

router.get('/', validate({ query: s.listQuery }), h.list(service.getAll));
router.post('/', validate({ body: s.createAnalysis }), h.create(service.addOne, 'Analisis creado'));
router.post('/batch', validate({ body: s.createManyAnalysis }), h.createMany(service.addMany, 'Analisis creados'));
router.put('/batch', validate({ body: s.updateManyAnalysis }), h.updateMany(service.updateMany, 'Analisis actualizados'));
router.delete('/batch', h.removeMany(service.deleteMany, 'Analisis eliminados'));
router.get(`/:${K}`, h.getOne(service.getOne, K));
router.put(`/:${K}`, validate({ body: s.updateAnalysis }), h.update(service.updateOne, K, 'Analisis actualizado'));
router.delete(`/:${K}`, h.remove(service.deleteOne, K, 'Analisis eliminado'));

// Subdocumentos objeto: instrument, technical y financial
const objectRoutes = [
  ['instrument', service.instrument, s.instrument, s.instrument],
  ['technical', service.technical, s.technical, s.technicalUpdate],
  ['financial', service.financial, s.financial, s.financialUpdate]
];
objectRoutes.forEach(([name, sub, createSchema, updateSchema]) => {
  router.get(`/:${K}/${name}`, h.objGet(sub, K));
  router.post(`/:${K}/${name}`, validate({ body: createSchema }), h.objCreate(sub, K));
  router.put(`/:${K}/${name}`, validate({ body: updateSchema }), h.objUpdate(sub, K));
  router.delete(`/:${K}/${name}`, h.objRemove(sub, K));
});

module.exports = router;
