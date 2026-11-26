// Origen: IA (OpenSpec change crear-ms-indices)
// Esquemas de validacion (zod) de las APIs de indices de mercado
const { z } = require('zod');

const indexItem = z.looseObject({
  symbol: z.enum(['SPX', 'NDX', 'DJI', 'VIX']),
  name: z.string().optional(),
  close: z.number({ error: 'close es obligatorio y numerico' }),
  change_pct: z.number().optional()
});

const snapshot = z.looseObject({
  date: z.coerce.date({ error: 'date es obligatorio y debe ser una fecha' }),
  indices: z.array(indexItem).min(1, 'Debe tener al menos un indice'),
  risk_level: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  trading_allowed: z.boolean().optional()
});

const snapshotUpdate = snapshot.partial();

module.exports = {
  createSnapshot: snapshot,
  createManySnapshots: z.array(snapshot).min(1),
  updateSnapshot: snapshotUpdate,
  updateManySnapshots: z.array(snapshotUpdate.extend({ _id: z.string() })).min(1),
  indexItem,
  indexItems: z.array(indexItem).min(1),
  indexItemUpdate: indexItem.partial(),
  listQuery: z.looseObject({ risk_level: z.string().optional(), includeDeleted: z.enum(['true', 'false']).optional() })
};
