// Prueba de contrato (Pact) - lado PROVEEDOR: ms-noticias verifica que cumple el
// contrato que definio la PWA (pacts/the-wheel-pwa-ms-noticias.json).
const path = require('path');
const jwt = require('jsonwebtoken');
const { Verifier } = require('@pact-foundation/pact');
const config = require('../../shared/config/config');
const { setSupabaseClient } = require('../../shared/config/supabase.config');
const { createFakeSupabase } = require('../helpers/fakeSupabase');
const app = require('../../services/ms-noticias/src/app');

const PACT_FILE = path.resolve(__dirname, '..', '..', 'pacts', 'the-wheel-pwa-ms-noticias.json');
let server;
let tokenMode = 'valid';

const seedNews = () => setSupabaseClient(createFakeSupabase({
  zt_news_sentiment: [{
    id: '6745a1b2c3d4e5f601234567', symbol: 'KO', published_at: '2026-11-18T14:00:00.000Z', source: 'Reuters',
    headline: 'Coca-Cola reporta resultados del tercer trimestre', url: null,
    sentiment: { score: 0.4, label: 'POSITIVE' }, event: { is_earnings: true, event_date: '2026-11-20' },
    blocks_trading: true, actived: true, deleted: false, detail_row_reg: []
  }]
}));

beforeAll((done) => { server = app.listen(0, done); });
afterAll((done) => { server.close(done); });

test('ms-noticias cumple el contrato de la PWA', () => {
  const port = server.address().port;
  return new Verifier({
    provider: 'ms-noticias',
    providerBaseUrl: `http://127.0.0.1:${port}`,
    pactUrls: [PACT_FILE],
    logLevel: 'warn',
    stateHandlers: {
      'existen noticias de KO': async () => { tokenMode = 'valid'; seedNews(); },
      'el token no es valido': async () => { tokenMode = 'invalid'; seedNews(); }
    },
    // Sustituye el token del contrato por uno real firmado para la prueba
    requestFilter: (req, res, next) => {
      const token = tokenMode === 'valid'
        ? jwt.sign({ usuario: 'MJGONZALEZ', rol: 'ADMIN', dbServer: 'Supabase' }, config.JWT_SECRET)
        : 'token-no-valido';
      req.headers.authorization = `Bearer ${token}`;
      next();
    }
  }).verifyProvider();
});
