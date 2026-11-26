// Origen: IA (OpenSpec change crear-ms-analisis)
// Esquemas de validacion (zod) del analisis tecnico y financiero
const { z } = require('zod');

const technical = z.looseObject({
  close: z.number({ error: 'technical.close es obligatorio' }),
  rsi14: z.number().min(0, 'rsi14 debe estar entre 0 y 100').max(100, 'rsi14 debe estar entre 0 y 100'),
  trend: z.enum(['BULLISH', 'BEARISH', 'SIDEWAYS']).optional(),
  signal: z.enum(['FAVORABLE', 'NEUTRAL', 'UNFAVORABLE'])
});

const financial = z.looseObject({
  pe_ratio: z.number({ error: 'financial.pe_ratio es obligatorio' }),
  rating: z.enum(['APTO', 'REVISAR', 'NO_APTO'])
});

const instrument = z.looseObject({ name: z.string().optional(), sector: z.string().optional(), exchange: z.string().optional(), optionable: z.boolean().optional() });

const analysis = z.looseObject({
  symbol: z.string({ error: 'symbol es obligatorio' }).trim().min(1).max(10),
  date: z.coerce.date({ error: 'date es obligatorio y debe ser una fecha' }),
  instrument: instrument.optional(),
  technical,
  financial
});

const analysisUpdate = analysis.partial().extend({ technical: technical.partial().optional(), financial: financial.partial().optional() });

module.exports = {
  createAnalysis: analysis,
  createManyAnalysis: z.array(analysis).min(1),
  updateAnalysis: analysisUpdate,
  updateManyAnalysis: z.array(analysisUpdate.extend({ _id: z.string() })).min(1),
  instrument,
  technical,
  technicalUpdate: technical.partial(),
  financial,
  financialUpdate: financial.partial(),
  listQuery: z.looseObject({ symbol: z.string().max(10).optional(), includeDeleted: z.enum(['true', 'false']).optional() })
};
