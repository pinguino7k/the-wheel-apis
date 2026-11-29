// Prueba unitaria del servicio base (nucleo comun) con el repositorio simulado (mock).
// No se conecta a ninguna base de datos.
jest.mock('../../shared/data/repositories', () => ({ getRepository: jest.fn() }));

const { getRepository } = require('../../shared/data/repositories');
const { createBaseService } = require('../../shared/core/base.service');

const repo = {
  find: jest.fn(),
  findOne: jest.fn(),
  insertMany: jest.fn(async (docs) => docs),
  replaceOne: jest.fn(async (key, doc) => doc),
  deleteMany: jest.fn(async (keys) => keys.length)
};
const ctx = { user: 'MJGONZALEZ', dbServer: 'MongoDB' };
const modelDef = { keyField: 'wheel_id' };

beforeEach(() => {
  jest.clearAllMocks();
  getRepository.mockReturnValue(repo);
});

describe('servicio base', () => {
  const service = createBaseService({ modelDef, label: 'ciclo', filters: { symbol: 'upper' }, paginate: true });

  test('GET convierte los filtros y pagina en la base de datos', async () => {
    repo.find.mockResolvedValue([]);
    await service.getAll(ctx, { symbol: 'ko', page: '2', limit: '5' });
    expect(repo.find).toHaveBeenCalledWith({ symbol: 'KO' }, false, { skip: 5, limit: 5 });
  });

  test('POST crea el DETAIL_ROW con el usuario de la sesion', async () => {
    repo.findOne.mockResolvedValue(null);
    const saved = await service.addOne(ctx, { wheel_id: 'WHL-0100', symbol: 'KO' });
    expect(saved.DETAIL_ROW.ACTIVED).toBe(true);
    expect(saved.DETAIL_ROW.DETAIL_ROW_REG[0].REGUSER).toBe('MJGONZALEZ');
  });

  test('POST con llave existente responde 409', async () => {
    repo.findOne.mockResolvedValue({ wheel_id: 'WHL-0100' });
    await expect(service.addOne(ctx, { wheel_id: 'WHL-0100' })).rejects.toMatchObject({ status: 409 });
  });

  test('PUT de un registro inexistente responde 404', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(service.updateOne(ctx, 'WHL-9999', { symbol: 'X' })).rejects.toMatchObject({ status: 404 });
  });

  test('DELETE logico marca ACTIVED=false y DELETED=true', async () => {
    repo.findOne.mockResolvedValue({ wheel_id: 'WHL-0100', DETAIL_ROW: { ACTIVED: true, DELETED: false, DETAIL_ROW_REG: [] } });
    const doc = await service.deleteOne(ctx, 'WHL-0100');
    expect(doc.DETAIL_ROW).toMatchObject({ ACTIVED: false, DELETED: true });
    expect(repo.deleteMany).not.toHaveBeenCalled();
  });

  test('DELETE fisico borra el registro', async () => {
    repo.findOne.mockResolvedValue({ wheel_id: 'WHL-0100', DETAIL_ROW: {} });
    const result = await service.deleteOne(ctx, 'WHL-0100', 'physical');
    expect(repo.deleteMany).toHaveBeenCalledWith(['WHL-0100']);
    expect(result.deleted).toBe('physical');
  });
});
