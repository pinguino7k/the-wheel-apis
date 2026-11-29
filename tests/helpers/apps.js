// Apps de los 6 microservicios para las pruebas: cada peticion se envia al
// microservicio que atiende la ruta (igual que lo hace el API Gateway).
const request = require('supertest');
const { SERVICES } = require('../../shared/config/services');

const APPS = {
  'ms-usuarios': require('../../services/ms-usuarios/app'),
  'ms-ciclos': require('../../services/ms-ciclos/app'),
  'ms-analisis': require('../../services/ms-analisis/src/app'),
  'ms-indices': require('../../services/ms-indices/src/app'),
  'ms-noticias': require('../../services/ms-noticias/src/app'),
  'ms-configuracion': require('../../services/ms-configuracion/app')
};

const API = '/api/v1';

const appFor = (url) => {
  const svc = SERVICES.find((s) => s.routes.some((r) => url.startsWith(`${API}${r}`)));
  if (!svc) throw new Error(`Ninguna app atiende ${url}`);
  return APPS[svc.name];
};

const api = ['get', 'post', 'put', 'delete'].reduce((acc, method) => {
  acc[method] = (url) => request(appFor(url))[method](url);
  return acc;
}, {});

module.exports = { APPS, API, appFor, api };
