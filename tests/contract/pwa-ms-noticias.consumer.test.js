// Prueba de contrato (Pact) - lado CONSUMIDOR: la PWA define lo que espera de ms-noticias.
// Genera el archivo pacts/the-wheel-pwa-ms-noticias.json que despues verifica el proveedor.
const path = require('path');
const { PactV4, MatchersV3 } = require('@pact-foundation/pact');
const { createNewsClient } = require('./newsClient');

const { like, eachLike, boolean, integer, regex } = MatchersV3;

const pact = new PactV4({
  consumer: 'the-wheel-pwa',
  provider: 'ms-noticias',
  dir: path.resolve(__dirname, '..', '..', 'pacts'),
  logLevel: 'warn'
});

const news = {
  _id: like('6745a1b2c3d4e5f601234567'),
  symbol: like('KO'),
  headline: like('Coca-Cola reporta resultados del tercer trimestre'),
  source: like('Reuters'),
  published_at: like('2026-11-18T14:00:00.000Z'),
  sentiment: { score: like(0.4), label: regex('POSITIVE|NEUTRAL|NEGATIVE', 'POSITIVE') },
  blocks_trading: boolean(true)
};

describe('Contrato PWA -> ms-noticias', () => {
  test('consulta de noticias por accion', () => pact
    .addInteraction()
    .given('existen noticias de KO')
    .uponReceiving('una consulta de las noticias de KO')
    .withRequest('GET', '/api/v1/news-sentiment', (b) => b
      .query({ symbol: 'KO' })
      .headers({ Authorization: regex('^Bearer .+$', 'Bearer token') }))
    .willRespondWith(200, (b) => b
      .headers({ 'Content-Type': regex('application/json.*', 'application/json; charset=utf-8') })
      .jsonBody({ success: boolean(true), dbServer: like('Supabase'), count: integer(1), data: eachLike(news) }))
    .executeTest(async (mock) => {
      const { status, body } = await createNewsClient(mock.url, 'token').listBySymbol('KO');
      expect(status).toBe(200);
      expect(body.data[0].symbol).toBe('KO');
    }));

  test('consulta de bloqueo de operaciones', () => pact
    .addInteraction()
    .given('existen noticias de KO')
    .uponReceiving('una consulta de bloqueo de KO')
    .withRequest('GET', '/api/v1/news-sentiment/blocking/KO', (b) => b
      .headers({ Authorization: regex('^Bearer .+$', 'Bearer token') }))
    .willRespondWith(200, (b) => b.jsonBody({
      success: boolean(true),
      data: { symbol: like('KO'), blocked: boolean(true), count: integer(1), news: eachLike(news) }
    }))
    .executeTest(async (mock) => {
      const { body } = await createNewsClient(mock.url, 'token').blocking('KO');
      expect(body.data.blocked).toBe(true);
    }));

  test('consulta sin sesion valida', () => pact
    .addInteraction()
    .given('el token no es valido')
    .uponReceiving('una consulta con token no valido')
    .withRequest('GET', '/api/v1/news-sentiment', (b) => b
      .query({ symbol: 'KO' })
      .headers({ Authorization: regex('^Bearer .+$', 'Bearer vencido') }))
    .willRespondWith(401, (b) => b.jsonBody({ success: boolean(false), message: like('Token no valido') }))
    .executeTest(async (mock) => {
      const { status } = await createNewsClient(mock.url, 'vencido').listBySymbol('KO');
      expect(status).toBe(401);
    }));
});
