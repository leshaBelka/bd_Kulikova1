// server/routes/indexRoutes.js
const Router = require('express');
const router = new Router();

// Импорт всех роутеров
const userRouter = require('./userRouter');
const cardRouter = require('./cardRouter');
const karuselRouter = require('./karuselRouter');
const galeriRouter = require('./galeriRouter');
const paintingRouter = require('./paintingRouter');

// Настройка путей
router.use('/user', userRouter);
router.use('/cards', cardRouter);
router.use('/karusel', karuselRouter);
router.use('/galeri', galeriRouter);
router.use('/paintings', paintingRouter);

module.exports = router;