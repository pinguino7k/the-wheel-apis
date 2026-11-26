// Origen: IA (OpenSpec change crear-ms-noticias)
// Esquemas de validacion (zod) de las APIs de noticias
const { z } = require('zod');

const sentiment = z.object({
  score: z.number().min(-1, 'score debe estar entre -1 y 1').max(1, 'score debe estar entre -1 y 1'),
  label: z.enum(['POSITIVE', 'NEUTRAL', 'NEGATIVE'])
});

const event = z.object({
  is_earnings: z.boolean().optional(),
  event_date: z.coerce.date().nullable().optional()
});

const news = z.looseObject({
  symbol: z.string().trim().min(1).max(10).nullable().optional(),
  published_at: z.coerce.date({ error: 'published_at es obligatorio y debe ser una fecha' }),
  source: z.string({ error: 'source es obligatorio' }).trim().min(1, 'source es obligatorio'),
  headline: z.string({ error: 'headline es obligatorio' }).trim().min(3, 'headline debe tener al menos 3 caracteres'),
  url: z.url('url no valida').optional(),
  sentiment,
  event: event.optional(),
  blocks_trading: z.boolean().optional()
});

const newsUpdate = news.partial().extend({ sentiment: sentiment.partial().optional() });

const listQuery = z.looseObject({
  symbol: z.string().max(10).optional(),
  blocks_trading: z.enum(['true', 'false']).optional(),
  includeDeleted: z.enum(['true', 'false']).optional()
});

module.exports = {
  createNews: news,
  createManyNews: z.array(news).min(1, 'Envie al menos una noticia'),
  updateNews: newsUpdate,
  updateManyNews: z.array(newsUpdate.extend({ _id: z.string() })).min(1),
  sentiment,
  sentimentUpdate: sentiment.partial(),
  event,
  listQuery,
  symbolParam: z.object({ symbol: z.string().trim().min(1).max(10) })
};
