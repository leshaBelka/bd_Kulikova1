// server/routes/karuselRouter.js
const Router = require('express')
const router = new Router()
const karuselController = require('../controllers/karuselController')
const authMiddleware = require('../middleware/authMiddleware')
const checkRoleMiddleware = require('../middleware/checkRoleMiddleware')

// Создание элемента карусели (только админ)
router.post('/', 
    authMiddleware, 
    checkRoleMiddleware('ADMIN'), 
    karuselController.create
)

// Обновление элемента карусели по ID (только админ)
router.put('/:id',
    authMiddleware,
    checkRoleMiddleware('ADMIN'),
    karuselController.update
)

// Удаление элемента карусели по ID (только админ)
router.delete('/:id', 
    authMiddleware, 
    checkRoleMiddleware('ADMIN'), 
    karuselController.delete
)

// Получение всех элементов карусели
router.get('/', karuselController.getAll)

// Получение одного элемента карусели по ID
router.get('/:id', karuselController.getOne)

module.exports = router
