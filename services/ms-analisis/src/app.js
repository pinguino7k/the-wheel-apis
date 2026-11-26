// Origen: IA (OpenSpec change crear-ms-analisis)
// Aplicacion del microservicio ms-analisis: monta los modulos de dominio
const { createServiceApp } = require('../../../shared/server/createServiceApp');
const { buildSpec } = require('../../../shared/docs/openapi');
const marketAnalysis = require('./modules/market-analysis');
const tradeValidations = require('./modules/trade-validations');

module.exports = createServiceApp({
  name: 'ms-analisis',
  origin: 'IA',
  routes: [marketAnalysis, tradeValidations],
  openapi: buildSpec({ tags: ['MarketAnalysis', 'TradeValidations'], title: 'ms-analisis - Analisis y validaciones', serverUrl: '/api/v1' })
});
