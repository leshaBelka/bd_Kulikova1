// server/routes/cardRouter.js
const Router = require('express')
const cardController = require('../controllers/cardController')
const authMiddleware = require('../middleware/authMiddleware')
const checkRoleMiddleware = require('../middleware/checkRoleMiddleware')

const router = new Router()

// Создание карточки (только для администратора)
router.post('/',
    authMiddleware, 
    checkRoleMiddleware('ADMIN'),
    cardController.create)

// Обновление карточки по ID (только для администратора) - ДОБАВЛЕНО
router.put('/:id',
    authMiddleware,
    checkRoleMiddleware('ADMIN'),
    cardController.update)

// Удаление карточки по ID (только админ)
router.delete('/:id', 
    authMiddleware, 
    checkRoleMiddleware('ADMIN'), 
    cardController.delete
)

// Получение всех карточек
router.get('/', cardController.getAll)

module.exports = router
 