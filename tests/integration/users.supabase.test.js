// Prueba de integracion del CRUD de usuarios (formulario de usuarios de la PWA)
// con el cliente de Supabase simulado en memoria.
const assert = require('node:assert');
const bcrypt = require('bcryptjs');
const { setSupabaseClient } = require('../../shared/config/supabase.config');
const { createFakeSupabase } = require('../helpers/fakeSupabase');
const { api, API } = require('../helpers/apps');

let admin;
let trader;
const auth = (t) => ({ Authorization: `Bearer ${t}` });

beforeAll(async () => {
  setSupabaseClient(createFakeSupabase({
    zt_usuarios: [{
      mongo_id: '1', usuario: 'MJGONZALEZ', nombre: 'Maria Jose', apellido: 'Gonzalez Acuna',
      email: 'mariajose@thewheel.mx', password_hash: await bcrypt.hash('TheWheel2026', 10),
      rol: 'ADMIN', activo: true, eliminado: false
    }]
  }));
  const res = await api.post(`${API}/auth/login`).send({ email: 'mariajose@thewheel.mx', password: 'TheWheel2026', dbServer: 'Supabase' });
  admin = res.body.data.token;
});

test('alta de usuario con datos invalidos responde 400 con los campos', async () => {
  const res = await api.post(`${API}/users`).set(auth(admin)).send({ usuario: 'x', nombre: 'L', apellido: 'R', email: 'no-correo', password: '123' });
  assert.strictEqual(res.status, 400);
  const campos = res.body.errors.map((e) => e.field);
  ['usuario', 'nombre', 'email', 'password'].forEach((c) => assert.ok(campos.includes(c), c));
});

test('CRUD completo de usuarios y login del usuario nuevo', async () => {
  let res = await api.post(`${API}/users`).set(auth(admin)).send({
    usuario: 'ltrader', nombre: 'Laura', apellido: 'Ramirez', email: 'Laura@TheWheel.mx', password: 'Wheel2026', rol: 'TRADER'
  });
  assert.strictEqual(res.status, 201, JSON.stringify(res.body));
  assert.strictEqual(res.body.data.usuario, 'LTRADER');
  assert.strictEqual(res.body.data.email, 'laura@thewheel.mx');
  assert.strictEqual(res.body.data.password_hash, undefined);

  res = await api.post(`${API}/users`).set(auth(admin)).send({
    usuario: 'LTRADER', nombre: 'Laura', apellido: 'Ramirez', email: 'otra@thewheel.mx', password: 'Wheel2026'
  });
  assert.strictEqual(res.status, 409);

  res = await api.get(`${API}/users?q=laura`).set(auth(admin));
  assert.strictEqual(res.body.count, 1);

  res = await api.put(`${API}/users/LTRADER`).set(auth(admin)).send({ rol: 'CONSULTA', apellido: 'Ramirez Lopez' });
  assert.strictEqual(res.body.data.rol, 'CONSULTA');

  res = await api.post(`${API}/auth/login`).send({ email: 'laura@thewheel.mx', password: 'Wheel2026', dbServer: 'Supabase' });
  assert.strictEqual(res.status, 200);
  trader = res.body.data.token;

  res = await api.post(`${API}/users`).set(auth(trader)).send({ usuario: 'OTRO', nombre: 'Otro', apellido: 'Usuario', email: 'o@thewheel.mx', password: 'Wheel2026' });
  assert.strictEqual(res.status, 403);

  res = await api.delete(`${API}/users/MJGONZALEZ`).set(auth(admin));
  assert.strictEqual(res.status, 400);

  res = await api.delete(`${API}/users/LTRADER`).set(auth(admin));
  assert.strictEqual(res.status, 200);
  res = await api.get(`${API}/users`).set(auth(admin));
  assert.deepStrictEqual(res.body.data.map((u) => u.usuario), ['MJGONZALEZ']);
  res = await api.get(`${API}/users?includeDeleted=true`).set(auth(admin));
  assert.strictEqual(res.body.count, 2);

  res = await api.post(`${API}/auth/login`).send({ email: 'laura@thewheel.mx', password: 'Wheel2026', dbServer: 'Supabase' });
  assert.strictEqual(res.status, 401);
});
