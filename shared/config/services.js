// Origen: MANUAL
// Mapa de microservicios de The Wheel: nombre, puerto, rutas que atiende y origen
// (IA = generado con OpenSpec, MANUAL = desarrollado y optimizado a mano).
// El gateway usa este mapa para enrutar y para revisar la salud de cada servicio.
const env = (name, def) => process.env[name] || def;

const SERVICES = [
  { name: 'ms-usuarios', port: Number(env('MS_USUARIOS_PORT', 3021)), routes: ['/auth', '/users'], origin: 'MANUAL' },
  { name: 'ms-ciclos', port: Number(env('MS_CICLOS_PORT', 3022)), routes: ['/active-wheels'], origin: 'MANUAL' },
  { name: 'ms-analisis', port: Number(env('MS_ANALISIS_PORT', 3023)), routes: ['/market-analysis', '/trade-validations'], origin: 'IA' },
  { name: 'ms-indices', port: Number(env('MS_INDICES_PORT', 3024)), routes: ['/market-indices'], origin: 'IA' },
  { name: 'ms-noticias', port: Number(env('MS_NOTICIAS_PORT', 3025)), routes: ['/news-sentiment'], origin: 'IA' },
  { name: 'ms-configuracion', port: Number(env('MS_CONFIGURACION_PORT', 3026)), routes: ['/wheel-config'], origin: 'MANUAL' }
];

const SERVICES_HOST = env('SERVICES_HOST', 'localhost');
const urlOf = (service) => env(`${service.name.toUpperCase().replace(/-/g, '_')}_URL`, `http://${SERVICES_HOST}:${service.port}`);
const byName = (name) => SERVICES.find((s) => s.name === name);

module.exports = { SERVICES, urlOf, byName };
