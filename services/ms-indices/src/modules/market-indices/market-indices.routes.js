// Origen: IA (OpenSpec change crear-ms-indices)
// Rutas /api/v1/market-indices: validacion + handlers comunes (sin capa de controladores)
const { Router } = require('express');
const h = require('../../../../../shared/core/base.controller');
const { validate } = require('../../../../../shared/middlewares/validate');
const s = require('./market-indices.schema');
const service = require('./market-indices.service');

const K = 'indexId';
const router = Router();

router.get('/latest', h.wrap(async (req, res) => {
  const data = await service.getLatest(req.auth);
  res.json({ success: true, dbServer: req.auth.dbServer, message: 'Foto de indices mas reciente', data });
}));

// Coleccion principal
router.get('/', validate({ query: s.listQuery }), h.list(service.getAll));
router.post('/', validate({ body: s.createSnapshot }), h.create(service.addOne, 'Registro de indices creado'));
router.post('/batch', validate({ body: s.createManySnapshots }), h.createMany(service.addMany, 'Registros de indices creados'));
router.put('/batch', validate({ body: s.updateManySnapshots }), h.updateMany(service.updateMany, 'Registros de indices actualizados'));
router.delete('/batch', h.removeMany(service.deleteMany, 'Registros de indices eliminados'));
router.get(`/:${K}`, h.getOne(service.getOne, K));
router.put(`/:${K}`, validate({ body: s.updateSnapshot }), h.update(service.updateOne, K, 'Registro de indices actualizado'));
router.delete(`/:${K}`, h.remove(service.deleteOne, K, 'Registro de indices eliminado'));

// Subdocumento arreglo: indices (llave symbol)
router.get(`/:${K}/indices`, h.subList(service.indices, K));
router.post(`/:${K}/indices`, validate({ body: s.indexItem }), h.subAdd(service.indices, K, [], false));
router.post(`/:${K}/indices/batch`, validate({ body: s.indexItems }), h.subAdd(service.indices, K, [], true));
router.put(`/:${K}/indices/batch`, h.subUpdateMany(service.indices, K));
router.delete(`/:${K}/indices/batch`, h.subRemoveMany(service.indices, K));
router.get(`/:${K}/indices/:symbol`, h.subGet(service.indices, K, [], 'symbol'));
router.put(`/:${K}/indices/:symbol`, validate({ body: s.indexItemUpdate }), h.subUpdate(service.indices, K, [], 'symbol'));
router.delete(`/:${K}/indices/:symbol`, h.subRemove(service.indices, K, [], 'symbol'));

module.exports = router;
