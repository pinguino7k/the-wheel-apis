// Origen: MANUAL
// Controladores del CRUD de usuarios
const s = require('../services/users.service');
const c = require('../../../shared/core/base.controller');

module.exports = {
  list: c.list(s.list),
  getOne: c.getOne(s.getOne, 'usuario'),
  create: c.create(s.create, 'Usuario creado'),
  update: c.update(s.update, 'usuario', 'Usuario actualizado'),
  remove: c.remove(s.remove, 'usuario', 'Usuario eliminado')
};
