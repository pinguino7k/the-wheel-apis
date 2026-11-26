// Origen: IA (OpenSpec change crear-ms-indices)
// Aplicacion del microservicio ms-indices: monta los modulos de dominio
const { createServiceApp } = require('../../../shared/server/createServiceApp');
const { buildSpec } = require('../../../shared/docs/openapi');
const marketIndices = require('./modules/market-indices');

module.exports = createServiceApp({
  name: 'ms-indices',
  origin: 'IA',
  routes: [marketIndices],
  openapi: buildSpec({ tags: ['MarketIndices'], title: 'ms-indices - Indices de mercado', serverUrl: '/api/v1' })
});
