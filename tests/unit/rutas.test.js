// Prueba de regresion: verifica que cada API del catalogo exista en los archivos de ruteo y viceversa
const assert = require('node:assert');
const { buildEndpoints } = require('../../shared/docs/catalog');

test('el catalogo de APIs y los archivos de ruteo coinciden', () => {
  const files = {
    // microservicios MANUAL (estructura por capas)
    '/auth': require('../../services/ms-usuarios/routes/auth.routes'),
    '/users': require('../../services/ms-usuarios/routes/users.routes'),
    '/active-wheels': require('../../services/ms-ciclos/routes/activeWheel.routes'),
    '/wheel-config': require('../../services/ms-configuracion/routes/wheelConfig.routes'),
    // microservicios IA (estructura modular por dominio)
    '/market-analysis': require('../../services/ms-analisis/src/modules/market-analysis').routes,
    '/trade-validations': require('../../services/ms-analisis/src/modules/trade-validations').routes,
    '/market-indices': require('../../services/ms-indices/src/modules/market-indices').routes,
    '/news-sentiment': require('../../services/ms-noticias/src/modules/news-sentiment').routes
  };
  const registered = [];
  Object.entries(files).forEach(([base, router]) => {
    router.stack.forEach((layer) => {
      if (!layer.route) return;
      Object.keys(layer.route.methods).forEach((m) => {
        registered.push(`${m.toUpperCase()} ${base}${layer.route.path === '/' ? '' : layer.route.path}`);
      });
    });
  });
  const catalog = buildEndpoints().map((e) => `${e.method} ${e.path}`);
  assert.strictEqual(new Set(catalog).size, catalog.length, 'hay rutas repetidas en el catalogo');
  assert.deepStrictEqual([...catalog].sort(), [...registered].sort());
});
