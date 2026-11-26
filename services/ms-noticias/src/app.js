// Origen: IA (OpenSpec change crear-ms-noticias)
// Aplicacion del microservicio ms-noticias: monta los modulos de dominio
const { createServiceApp } = require('../../../shared/server/createServiceApp');
const { buildSpec } = require('../../../shared/docs/openapi');
const newsSentiment = require('./modules/news-sentiment');

module.exports = createServiceApp({
  name: 'ms-noticias',
  origin: 'IA',
  routes: [newsSentiment],
  openapi: buildSpec({ tags: ['NewsSentiment'], title: 'ms-noticias - Noticias y sentimiento', serverUrl: '/api/v1' })
});
