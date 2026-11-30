// Origen: MANUAL
// Ruteo del CRUD de usuarios: /api/v1/users
const { Router } = require('express');
const c = require('../controllers/users.controller');
const { authenticate } = require('../../../shared/middlewares/auth.middleware');
const { validate } = require('../../../shared/middlewares/validate');
const { requireAdmin } = require('../middlewares/requireAdmin');
const { createUser, updateUser } = require('../middlewares/users.validation');

const router = Router();
router.use(authenticate);

router.get('/', c.list);
router.get('/:usuario', c.getOne);
router.post('/', requireAdmin, validate({ body: createUser }), c.create);
router.put('/:usuario', requireAdmin, validate({ body: updateUser }), c.update);
router.delete('/:usuario', requireAdmin, c.remove);

module.exports = router;
