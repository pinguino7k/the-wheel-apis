// Prueba de integracion con base de datos REAL: microservicios + MongoDB Atlas.
// Usa una base de pruebas separada (the_wheel_test) que se borra al terminar.
// Se ejecuta solo si existe MONGO_TEST_URI en el .env; si no, se omite.
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { api, API } = require('../helpers/apps');

const URI = process.env.MONGO_TEST_URI;
// Igual que shared/config/mongo.config.js: DNS publico para resolver mongodb+srv en Windows
if (URI && URI.startsWith('mongodb+srv://')) require('dns').setServers(['8.8.8.8', '1.1.1.1']);
const describeIfDb = URI ? describe : describe.skip;

describeIfDb('Integracion con MongoDB Atlas (the_wheel_test)', () => {
  let token;
  const auth = () => ({ Authorization: `Bearer ${token}` });

  beforeAll(async () => {
    await mongoose.connect(URI, { dbName: 'the_wheel_test' });
    await mongoose.connection.db.dropDatabase();
    await mongoose.connection.collection('users').insertOne({
      usuario: 'MJGONZALEZ', nombre: 'Maria Jose', apellido: 'Gonzalez Acuna', email: 'mariajose@thewheel.mx',
      password: await bcrypt.hash('TheWheel2026', 10), rol: 'ADMIN', DETAIL_ROW: { ACTIVED: true, DELETED: false, DETAIL_ROW_REG: [] }
    });
  });

  afterAll(async () => {
    await mongoose.connection.db.dropDatabase();
    await mongoose.disconnect();
  });

  test('login con MongoDB (ms-usuarios + Atlas)', async () => {
    const res = await api.post(`${API}/auth/login`).send({ email: 'mariajose@thewheel.mx', password: 'TheWheel2026', dbServer: 'MongoDB' });
    expect(res.status).toBe(200);
    token = res.body.data.token;
  });

  test('ciclo completo de un wheel en Atlas (ms-ciclos)', async () => {
    let res = await api.post(`${API}/active-wheels`).set(auth()).send({
      symbol: 'KO', broker: { name: 'ALPACA', mode: 'PAPER' }, capital: { collateral: 6800, cash_reserved: 6800 },
      contracts: [{ type: 'PUT', occ_symbol: 'KO261218P00068000', strike: 68, expiration: '2026-12-18', quantity: 1, premium: { per_share: 0.85 } }]
    });
    expect(res.status).toBe(201);
    const id = res.body.data.wheel_id;
    res = await api.put(`${API}/active-wheels/${id}`).set(auth()).send({ phase: 'ASSIGNED', position: { shares: 100, assignment_price: 68 } });
    expect(res.body.data.phase).toBe('ASSIGNED');
    res = await api.get(`${API}/active-wheels?symbol=KO&fields=wheel_id,phase&limit=5&page=1`).set(auth());
    expect(res.body.data[0]).toEqual({ wheel_id: id, phase: 'ASSIGNED' });
  });

  test('noticia de earnings bloquea operar (ms-noticias + Atlas)', async () => {
    const res = await api.post(`${API}/news-sentiment`).set(auth()).send({
      symbol: 'KO', published_at: '2026-11-19', source: 'Reuters', headline: 'Coca-Cola publicara resultados',
      sentiment: { score: 0.1, label: 'NEUTRAL' }, event: { is_earnings: true }
    });
    expect(res.status).toBe(201);
    const blocking = await api.get(`${API}/news-sentiment/blocking/KO`).set(auth());
    expect(blocking.body.data.blocked).toBe(true);
  });
});
