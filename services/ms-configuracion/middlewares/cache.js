// Origen: MANUAL
// Optimizacion manual: cache en memoria de las consultas GET de la configuracion.
// La configuracion casi no cambia y se consulta en cada validacion de operacion,
// por eso se guarda la respuesta por 60 s. Cualquier POST, PUT o DELETE limpia la cache.
const TTL_MS = Number(process.env.CONFIG_CACHE_TTL_MS || 60000);
const store = new Map();

const cacheKey = (req) => `${req.auth ? req.auth.dbServer : '-'}:${req.originalUrl}`;

const cache = (req, res, next) => {
  if (req.method !== 'GET') {
    store.clear();
    return next();
  }
  const key = cacheKey(req);
  const hit = store.get(key);
  if (hit && hit.expires > Date.now()) {
    res.set('X-Cache', 'HIT');
    return res.status(hit.status).json(hit.body);
  }
  const json = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode === 200) store.set(key, { status: 200, body, expires: Date.now() + TTL_MS });
    res.set('X-Cache', 'MISS');
    return json(body);
  };
  return next();
};

const clearCache = () => store.clear();

module.exports = { cache, clearCache };
