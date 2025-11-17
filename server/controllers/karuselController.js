// server/controllers/karuselController.js
const uuid = require('uuid');
const path = require('path');
const { Karusel } = require('../models/models');
const ApiError = require('../error/apiError');
const fs = require('fs');

class KaruselController {
    /**
     * Создание элемента карусели с загрузкой изображения
     */
    async create(req, res, next) {
        try {
            const { name, title } = req.body;
            
            // Проверка обязательных полей
            if (!name || !title) {
                return next(ApiError.badRequest('Все поля (name, title) обязательны!'));
            }

            // Проверка наличия файла
            if (!req.files || !req.files.img) {
                return next(ApiError.badRequest('Изображение не загружено!'));
            }

            const { img } = req.files;
            
            // Проверка формата файла
            const allowedFormats = ['jpg', 'jpeg', 'png'];
            const fileExtension = img.name.split('.').pop().toLowerCase();
            
            if (!allowedFormats.includes(fileExtension)) {
                return next(ApiError.badRequest('Допустимы только форматы JPG, JPEG и PNG!'));
            }

            // Проверка уникальности имени
            const existingKarusel = await Karusel.findOne({ where: { name } });
            if (existingKarusel) {
                return next(ApiError.badRequest('Элемент с таким именем уже существует'));
            }

            // Генерация уникального имени файла
            const fileName = uuid.v4() + '.' + fileExtension;
            const filePath = path.resolve(__dirname, '..', 'static', fileName);

            // Перемещение файла
            await img.mv(filePath);

            // Создание записи в БД
            const karusel = await Karusel.create({ 
                name, 
                title,
                img: fileName
            });

            return res.json(karusel);
        } catch (e) {
            // Обработка ошибок уникальности
            if (e.name === 'SequelizeUniqueConstraintError') {
                return next(ApiError.badRequest('Элемент с таким именем уже существует'));
            }
            next(ApiError.internal(e.message));
        }
    }

    /**
     * Обновление элемента карусели
     */
    async update(req, res, next) {
        try {
            const { id } = req.params;
            const { name, title } = req.body;
            
            const karusel = await Karusel.findByPk(id);
            if (!karusel) {
                return next(ApiError.notFound('Элемент карусели не найден'));
            }

            let fileName = karusel.img;

            // Если загружено новое изображение
            if (req.files && req.files.img) {
                const { img } = req.files;
                
                // Проверка формата файла
                const allowedFormats = ['jpg', 'jpeg', 'png'];
                const fileExtension = img.name.split('.').pop().toLowerCase();
                
                if (!allowedFormats.includes(fileExtension)) {
                    return next(ApiError.badRequest('Допустимы только форматы JPG, JPEG и PNG!'));
                }

                // Удаление старого файла
                if (karusel.img) {
                    const oldFilePath = path.resolve(__dirname, '..', 'static', karusel.img);
                    if (fs.existsSync(oldFilePath)) {
                        fs.unlinkSync(oldFilePath);
                    }
                }

                // Генерация нового имени файла
                fileName = uuid.v4() + '.' + fileExtension;
                const filePath = path.resolve(__dirname, '..', 'static', fileName);
                await img.mv(filePath);
            }

            // Проверка уникальности имени (если имя изменено)
            if (name && name !== karusel.name) {
                const existingKarusel = await Karusel.findOne({ where: { name } });
                if (existingKarusel) {
                    return next(ApiError.badRequest('Элемент с таким именем уже существует'));
                }
            }

            // Обновление записи
            await karusel.update({
                name: name !== undefined ? name : karusel.name,
                title: title !== undefined ? title : karusel.title,
                img: fileName
            });

            return res.json(karusel);
        } catch (e) {
            if (e.name === 'SequelizeUniqueConstraintError') {
                return next(ApiError.badRequest('Элемент с таким именем уже существует'));
            }
            next(ApiError.internal(e.message));
        }
    }

    /**
     * Удаление элемента карусели
     */
    async delete(req, res, next) {
        try {
            const { id } = req.params;
            const karusel = await Karusel.findByPk(id);
            
            if (!karusel) {
                return next(ApiError.notFound('Элемент карусели не найден'));
            }

            // Удаление файла изображения
            if (karusel.img) {
                const filePath = path.resolve(__dirname, '..', 'static', karusel.img);
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                }
            }

            await karusel.destroy();
            
            return res.json({ message: 'Элемент карусели успешно удален' });
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }

    /**
     * Получение всех элементов карусели
     */
    async getAll(req, res, next) {
        try {
            const karusels = await Karusel.findAll({
                order: [['id', 'ASC']]
            });
            return res.json(karusels);
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }

    /**
     * Получение одного элемента карусели по ID
     */
    async getOne(req, res, next) {
        try {
            const { id } = req.params;
            const karusel = await Karusel.findByPk(id);
            
            if (!karusel) {
                return next(ApiError.notFound('Элемент карусели не найден'));
            }
            
            return res.json(karusel);
        } catch (e) {
            next(ApiError.internal(e.message));
        }
    }
}

module.exports = new KaruselController();
