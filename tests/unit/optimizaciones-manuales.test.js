// Pruebas unitarias de las optimizaciones manuales (ms-configuracion, ms-usuarios, gateway)
jest.mock('../../shared/config/supabase.config', () => ({ getSupabase: jest.fn(), connectSupabase: jest.fn(), setSupabaseClient: jest.fn() }));

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getSupabase } = require('../../shared/config/supabase.config');
const { cache, clearCache } = require('../../services/ms-configuracion/middlewares/cache');
const authService = require('../../services/ms-usuarios/services/auth.service');
const { templateOf } = require('../../gateway/src/usage');

const fakeRes = () => {
  const r = { statusCode: 200, headers: {} };
  r.set = (k, v) => { r.headers[k] = v; return r; };
  r.status = (s) => { r.statusCode = s; return r; };
  r.json = jest.fn(() => r);
  return r;
};

describe('ms-configuracion: cache de consultas', () => {
  beforeEach(clearCache);

  test('la segunda consulta igual sale de la cache (HIT)', () => {
    const req = { method: 'GET', originalUrl: '/api/v1/wheel-config/KO', auth: { dbServer: 'MongoDB' } };
    const r1 = fakeRes();
    cache(req, r1, () => r1.json({ data: 'KO' }));
    expect(r1.headers['X-Cache']).toBe('MISS');
    const r2 = fakeRes();
    const next = jest.fn();
    cache(req, r2, next);
    expect(next).not.toHaveBeenCalled();
    expect(r2.headers['X-Cache']).toBe('HIT');
  });

  test('un PUT limpia la cache', () => {
    const req = { method: 'GET', originalUrl: '/api/v1/wheel-config', auth: { dbServer: 'MongoDB' } };
    const r1 = fakeRes();
    cache(req, r1, () => r1.json({}));
    cache({ ...req, method: 'PUT' }, fakeRes(), jest.fn());
    const next = jest.fn();
    cache(req, fakeRes(), next);
    expect(next).toHaveBeenCalled();
  });
});

describe('ms-usuarios: login', () => {
  test('el token lleva la base de datos elegida', async () => {
    const hash = await bcrypt.hash('TheWheel2026', 4);
    const row = { usuario: 'MJGONZALEZ', nombre: 'Maria Jose', apellido: 'Gonzalez', email: 'mariajose@thewheel.mx', rol: 'ADMIN', password_hash: hash, activo: true, eliminado: false };
    const query = { select: () => query, eq: () => query, maybeSingle: async () => ({ data: row, error: null }) };
    getSupabase.mockReturnValue({ from: () => query });
    const { token } = await authService.login({ email: 'mariajose@thewheel.mx', password: 'TheWheel2026', dbServer: 'Supabase' });
    expect(jwt.decode(token)).toMatchObject({ usuario: 'MJGONZALEZ', dbServer: 'Supabase' });
  });

  test('dbServer no valido responde 400', async () => {
    await expect(authService.login({ email: 'a@b.mx', password: 'x', dbServer: 'Oracle' })).rejects.toMatchObject({ status: 400 });
  });
});

describe('gateway: analitica de uso', () => {
  test('agrupa las rutas por plantilla', () => {
    expect(templateOf('/api/v1/active-wheels/WHL-0001/contracts/CT-0002?x=1')).toBe('/api/v1/active-wheels/:id/contracts/:id');
    expect(templateOf('/api/v1/news-sentiment/6745a1b2c3d4e5f601234567')).toBe('/api/v1/news-sentiment/:id');
  });
});
