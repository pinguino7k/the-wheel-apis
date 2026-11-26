// Origen: IA (OpenSpec change crear-ms-analisis)
// Rutas /api/v1/trade-validations: validacion + handlers comunes (sin capa de controladores)
const { Router } = require('express');
const h = require('../../../../../shared/core/base.controller');
const { validate } = require('../../../../../shared/middlewares/validate');
const s = require('./trade-validations.schema');
const service = require('./trade-validations.service');

const K = 'validationId';
const router = Router();

router.get('/', validate({ query: s.listQuery }), h.list(service.getAll));
router.post('/', validate({ body: s.createValidation }), h.create(service.addOne, 'Validacion creada'));
router.post('/batch', validate({ body: s.createManyValidations }), h.createMany(service.addMany, 'Validaciones creadas'));
router.put('/batch', validate({ body: s.updateManyValidations }), h.updateMany(service.updateMany, 'Validaciones actualizadas'));
router.delete('/batch', h.removeMany(service.deleteMany, 'Validaciones eliminadas'));
router.get(`/:${K}`, h.getOne(service.getOne, K));
router.put(`/:${K}`, validate({ body: s.updateValidation }), h.update(service.updateOne, K, 'Validacion actualizada'));
router.delete(`/:${K}`, h.remove(service.deleteOne, K, 'Validacion eliminada'));

// Subdocumento objeto: checks
router.get(`/:${K}/checks`, h.objGet(service.checks, K));
router.post(`/:${K}/checks`, validate({ body: s.checks }), h.objCreate(service.checks, K));
router.put(`/:${K}/checks`, validate({ body: s.checksUpdate }), h.objUpdate(service.checks, K));
router.delete(`/:${K}/checks`, h.objRemove(service.checks, K));

module.exports = router;
