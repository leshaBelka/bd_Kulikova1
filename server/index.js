// server/index.js
require('dotenv').config();
const express = require('express');
const sequelize = require('./db');
const cors = require('cors');
const fileupload = require('express-fileupload');
const router = require('./routes/indexRoutes');
const ErrorHandlingMiddleware = require('./middleware/ErrorHandingMiddleware');
const path = require('path');

const PORT = process.env.PORT || 5000;

const app = express();

// Middleware
const corsOptions = {
  origin: 'http://localhost:3000', // URL вашего React-приложения
  credentials: true,
};
app.use(cors(corsOptions)); // Разрешаем CORS запросы
app.use(express.json()); // Парсим JSON тела запросов
app.use(express.static(path.resolve(__dirname, 'static'))); // Статические файлы
app.use(fileupload({})); // Обработка загрузки файлов
app.use('/api', router); // Основной роутер

// Middleware обработки ошибок (должен быть последним!)
app.use(ErrorHandlingMiddleware);
// server/index.js
const start = async () => {
  try {
    // Проверка подключения к БД
    await sequelize.authenticate();
    console.log('Подключение к БД успешно установлено.');
    
    // Синхронизация моделей с БД (force: true только для разработки!)
    await sequelize.sync({ force: false });
    console.log('Модели синхронизированы с базой данных.');
    
    // Запуск сервера
    app.listen(PORT, () => {
      console.log(`Сервер запущен на порту ${PORT}`);
      console.log(`Режим работы: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (e) {
    console.error('Ошибка запуска сервера:', e);
    process.exit(1);
  }
};
/*
const start = async () => {
  try {
    // Проверка подключения к БД
    await sequelize.authenticate();
    console.log('Подключение к БД успешно установлено.');
    
    // Синхронизация моделей с БД
    await sequelize.sync();
    
    console.log('Модели синхронизированы с базой данных.');
    
    // Запуск сервера
    app.listen(PORT, () => {
      console.log(`Сервер запущен на порту ${PORT}`);
      console.log(`Просто Персик`);
    });
  } catch (e) {
    console.error('Ошибка запуска сервера:', e);
    process.exit(1); // Завершаем процесс при ошибке
  }
};*/

start();