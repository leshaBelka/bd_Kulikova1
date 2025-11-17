// server/routes/galeriRouter.js
const Router = require('express')
const router = new Router()
const galeriController = require('../controllers/galeriController')
const authMiddleware = require('../middleware/authMiddleware')
const checkRoleMiddleware = require('../middleware/checkRoleMiddleware')

// Создание галереи (только админ)
router.post('/', 
    authMiddleware, 
    checkRoleMiddleware('ADMIN'), 
    galeriController.create
)

// Обновление галереи по ID (только админ)
router.put('/:id',
    authMiddleware,
    checkRoleMiddleware('ADMIN'),
    galeriController.update
)

// Удаление галереи по ID (только админ)
router.delete('/:id', 
    authMiddleware, 
    checkRoleMiddleware('ADMIN'), 
    galeriController.delete
)

// Получение всех галерей
router.get('/', galeriController.getAll)

// Получение одной галереи по ID
router.get('/:id', galeriController.getOne)

// Получение Galeri с Painting для детальной страницы
router.get('/:id/painting', galeriController.getWithPainting)

module.exports = router
