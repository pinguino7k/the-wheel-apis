// Origen: MANUAL
// Solo el rol ADMIN puede crear, modificar o eliminar usuarios
const requireAdmin = (req, res, next) => {
  if (req.auth && req.auth.rol === 'ADMIN') return next();
  return res.status(403).json({ success: false, message: 'Solo un usuario ADMIN puede administrar usuarios' });
};

module.exports = { requireAdmin };
