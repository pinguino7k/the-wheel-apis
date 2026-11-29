// Cliente de noticias de la PWA (misma logica que pwa/src/api/news.js) usado como
// consumidor en la prueba de contrato.
const createNewsClient = (baseUrl, token) => {
  const get = async (path) => {
    const res = await fetch(`${baseUrl}/api/v1${path}`, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } });
    return { status: res.status, body: await res.json() };
  };
  return {
    listBySymbol: (symbol) => get(`/news-sentiment?symbol=${encodeURIComponent(symbol)}`),
    blocking: (symbol) => get(`/news-sentiment/blocking/${encodeURIComponent(symbol)}`)
  };
};

module.exports = { createNewsClient };
