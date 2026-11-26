// Origen: IA (OpenSpec change crear-ms-analisis)
// Esquemas de validacion (zod) de las validaciones previas a operar
const { z } = require('zod');

const check = z.looseObject({ passed: z.boolean({ error: 'passed es obligatorio (true/false)' }), note: z.string().optional() });
const checks = z.object({ technical: check, financial: check, indices: check, news: check });

const validation = z.looseObject({
  symbol: z.string({ error: 'symbol es obligatorio' }).trim().min(1).max(10),
  wheel_id: z.string().regex(/^WHL-[0-9]{4}$/, 'wheel_id debe tener el formato WHL-0000').nullable().optional(),
  requested_phase: z.enum(['CSP', 'CC'], { error: 'requested_phase debe ser CSP o CC' }),
  date: z.coerce.date().optional(),
  checks,
  result: z.enum(['APPROVED', 'REJECTED']).optional(),
  reason: z.string().optional()
});

const validationUpdate = validation.partial().extend({ checks: checks.partial().optional() });

module.exports = {
  createValidation: validation,
  createManyValidations: z.array(validation).min(1),
  updateValidation: validationUpdate,
  updateManyValidations: z.array(validationUpdate.extend({ _id: z.string() })).min(1),
  checks,
  checksUpdate: checks.partial(),
  listQuery: z.looseObject({ symbol: z.string().optional(), result: z.string().optional(), wheel_id: z.string().optional(), includeDeleted: z.enum(['true', 'false']).optional() })
};
