// Origen: MANUAL
// Validaciones del formulario de usuarios (mismas reglas que la PWA)
const { z } = require('zod');

const ROLES = ['ADMIN', 'TRADER', 'CONSULTA'];
const password = z.string().min(8, 'Minimo 8 caracteres')
  .regex(/[A-Za-z]/, 'Debe tener al menos una letra')
  .regex(/[0-9]/, 'Debe tener al menos un numero');

const createUser = z.object({
  usuario: z.string().trim().regex(/^[A-Za-z0-9_]{4,30}$/, 'De 4 a 30 letras, numeros o guion bajo'),
  nombre: z.string().trim().min(2, 'Minimo 2 caracteres').max(60),
  apellido: z.string().trim().min(2, 'Minimo 2 caracteres').max(60),
  email: z.string().trim().email('Correo no valido'),
  password,
  rol: z.enum(ROLES).optional(),
  activo: z.boolean().optional()
});

const updateUser = z.object({
  nombre: z.string().trim().min(2, 'Minimo 2 caracteres').max(60).optional(),
  apellido: z.string().trim().min(2, 'Minimo 2 caracteres').max(60).optional(),
  email: z.string().trim().email('Correo no valido').optional(),
  password: password.optional(),
  rol: z.enum(ROLES).optional(),
  activo: z.boolean().optional()
});

module.exports = { createUser, updateUser };
