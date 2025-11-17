// server/routes/paintingRouter.js
const Router = require('express');
const router = new Router();
const paintingController = require('../controllers/paintingController');
const authMiddleware = require('../middleware/authMiddleware');
const checkRoleMiddleware = require('../middleware/checkRoleMiddleware');

// Обновление деталей картины по ID (только админ)
router.put('/:id',
  authMiddleware,
  checkRoleMiddleware('ADMIN'),
  paintingController.update
);

// Добавление миниатюр к картине (только админ)
router.post('/:id/miniatures',
  authMiddleware,
  checkRoleMiddleware('ADMIN'),
  paintingController.addMiniatures
);

// Удаление миниатюры (только админ)
router.delete('/:id/miniatures/:miniatureId',
  authMiddleware,
  checkRoleMiddleware('ADMIN'),
  paintingController.deleteMiniature
);

// Получение всех детальных записей картин
router.get('/', paintingController.getAll);

// Получение одной детальной записи по ID
router.get('/:id', paintingController.getOne);

module.exports = router;