// Pruebas unitarias de las reglas de negocio y validaciones de los microservicios
// generados con IA (ms-noticias, ms-indices y ms-analisis).
const noticias = require('../../services/ms-noticias/src/modules/news-sentiment/news-sentiment.service');
const noticiasSchema = require('../../services/ms-noticias/src/modules/news-sentiment/news-sentiment.schema');
const indices = require('../../services/ms-indices/src/modules/market-indices/market-indices.service');
const validaciones = require('../../services/ms-analisis/src/modules/trade-validations/trade-validations.service');
const { validate } = require('../../shared/middlewares/validate');

describe('ms-noticias', () => {
  test('una noticia de earnings bloquea operar', () => {
    const doc = noticias.applyEarningsRule({ event: { is_earnings: true }, blocks_trading: false });
    expect(doc.blocks_trading).toBe(true);
  });

  test('el esquema rechaza score fuera de rango y headline vacio', () => {
    const r = noticiasSchema.createNews.safeParse({ published_at: '2026-11-19', source: 'Reuters', headline: '', sentiment: { score: 5, label: 'POSITIVE' } });
    expect(r.success).toBe(false);
    const fields = r.error.issues.map((i) => i.path.join('.'));
    expect(fields).toEqual(expect.arrayContaining(['headline', 'sentiment.score']));
  });
});

describe('ms-indices', () => {
  test.each([[15, 'LOW'], [20, 'MEDIUM'], [29.9, 'MEDIUM'], [30, 'HIGH']])('VIX %p -> riesgo %p', (vix, level) => {
    expect(indices.riskFromVix(vix)).toBe(level);
  });

  test('con riesgo alto no se permite operar', () => {
    const doc = indices.applyRiskRule({ indices: [{ symbol: 'VIX', close: 35 }] });
    expect(doc).toMatchObject({ risk_level: 'HIGH', trading_allowed: false });
  });
});

describe('ms-analisis', () => {
  test('se rechaza si algun filtro no pasa y se indica cual', () => {
    const doc = validaciones.applyResultRule({ checks: { technical: { passed: true }, financial: { passed: true }, indices: { passed: true }, news: { passed: false } } });
    expect(doc.result).toBe('REJECTED');
    expect(doc.reason).toBe('Filtros no aprobados: news');
  });

  test('se aprueba si pasan los 4 filtros', () => {
    const doc = validaciones.applyResultRule({ checks: { technical: { passed: true }, financial: { passed: true }, indices: { passed: true }, news: { passed: true } } });
    expect(doc.result).toBe('APPROVED');
  });
});

describe('middleware validate', () => {
  const res = () => {
    const r = {};
    r.status = jest.fn(() => r);
    r.json = jest.fn(() => r);
    return r;
  };

  test('responde 400 con la lista de errores', () => {
    const r = res();
    const next = jest.fn();
    validate({ body: noticiasSchema.createNews })({ body: {}, query: {} }, r, next);
    expect(r.status).toHaveBeenCalledWith(400);
    expect(r.json.mock.calls[0][0].errors.length).toBeGreaterThan(0);
    expect(next).not.toHaveBeenCalled();
  });

  test('deja pasar datos validos', () => {
    const next = jest.fn();
    validate({ body: noticiasSchema.sentiment })({ body: { score: 0.4, label: 'POSITIVE' }, query: {} }, res(), next);
    expect(next).toHaveBeenCalled();
  });
});
