// Origen: IA (OpenSpec change crear-ms-noticias)
// Rutas /api/v1/news-sentiment: validacion + handlers comunes (sin capa de controladores)
const { Router } = require('express');
const h = require('../../../../../shared/core/base.controller');
const { validate } = require('../../../../../shared/middlewares/validate');
const s = require('./news-sentiment.schema');
const service = require('./news-sentiment.service');

const K = 'newsId';
const router = Router();

// Consulta especial: bloqueo de operaciones por accion
router.get('/blocking/:symbol', h.wrap(async (req, res) => {
  const data = await service.getBlocking(req.auth, req.params.symbol);
  res.json({ success: true, dbServer: req.auth.dbServer, message: data.blocked ? 'La accion tiene noticias que bloquean operar' : 'Sin bloqueos', data });
}));

// Coleccion principal
router.get('/', validate({ query: s.listQuery }), h.list(service.getAll));
router.post('/', validate({ body: s.createNews }), h.create(service.addOne, 'Noticia creada'));
router.post('/batch', validate({ body: s.createManyNews }), h.createMany(service.addMany, 'Noticias creadas'));
router.put('/batch', validate({ body: s.updateManyNews }), h.updateMany(service.updateMany, 'Noticias actualizadas'));
router.delete('/batch', h.removeMany(service.deleteMany, 'Noticias eliminadas'));
router.get(`/:${K}`, h.getOne(service.getOne, K));
router.put(`/:${K}`, validate({ body: s.updateNews }), h.update(service.updateOne, K, 'Noticia actualizada'));
router.delete(`/:${K}`, h.remove(service.deleteOne, K, 'Noticia eliminada'));

// Subdocumento objeto: sentiment
router.get(`/:${K}/sentiment`, h.objGet(service.sentiment, K));
router.post(`/:${K}/sentiment`, validate({ body: s.sentiment }), h.objCreate(service.sentiment, K));
router.put(`/:${K}/sentiment`, validate({ body: s.sentimentUpdate }), h.objUpdate(service.sentiment, K));
router.delete(`/:${K}/sentiment`, h.objRemove(service.sentiment, K));

// Subdocumento objeto: event
router.get(`/:${K}/event`, h.objGet(service.event, K));
router.post(`/:${K}/event`, validate({ body: s.event }), h.objCreate(service.event, K));
router.put(`/:${K}/event`, validate({ body: s.event }), h.objUpdate(service.event, K));
router.delete(`/:${K}/event`, h.objRemove(service.event, K));

module.exports = router;
