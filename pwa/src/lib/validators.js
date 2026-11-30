// Reglas de validacion de los formularios (las mismas que valida ms-usuarios con zod)
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const USUARIO_RE = /^[A-Za-z0-9_]{4,30}$/;
export const ROLES = ['ADMIN', 'TRADER', 'CONSULTA'];

export const passwordRules = (p = '') => [
  { ok: p.length >= 8, text: 'Mínimo 8 caracteres' },
  { ok: /[A-Za-z]/.test(p), text: 'Al menos una letra' },
  { ok: /[0-9]/.test(p), text: 'Al menos un número' }
];

// Valida el formulario de usuarios; editing = true permite dejar la contraseña vacía
export function validateUser(f, editing) {
  const e = {};
  if (!editing && !USUARIO_RE.test(f.usuario || '')) e.usuario = 'De 4 a 30 letras, números o guion bajo';
  if ((f.nombre || '').trim().length < 2) e.nombre = 'Mínimo 2 caracteres';
  if ((f.apellido || '').trim().length < 2) e.apellido = 'Mínimo 2 caracteres';
  if (!EMAIL_RE.test((f.email || '').trim())) e.email = 'Correo no válido';
  if (!editing || f.password) {
    if (passwordRules(f.password).some((r) => !r.ok)) e.password = 'La contraseña no cumple las reglas';
    if (f.password !== f.confirm) e.confirm = 'Las contraseñas no coinciden';
  }
  if (!ROLES.includes(f.rol)) e.rol = 'Elige un rol';
  return e;
}

export function validateLogin(f) {
  const e = {};
  if (!EMAIL_RE.test((f.email || '').trim())) e.email = 'Escribe un correo válido';
  if (!f.password) e.password = 'Escribe tu contraseña';
  return e;
}
