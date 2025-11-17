// server/controllers/cardController.js
const uuid = require('uuid');
const path = require('path');
const { Cards } = require('../models/models');
const ApiError = require('../error/apiError');
const fs = require('fs');

class cardController {
  /**
   * Создание карточки с загрузкой изображения
   */
  async create(req, res, next) {
    try {
      const { title, text, link } = req.body;
      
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

      // Генерация уникального имени файла
      const fileName = uuid.v4() + '.' + fileExtension;
      const filePath = path.resolve(__dirname, '..', 'static', fileName);

      // Перемещение файла
      await img.mv(filePath);

      // Создание записи в БД
      const card = await Cards.create({ 
        title: title || 'Новая карточка',
        text: text || 'Описание карточки',
        link: link || '/shop',
        img: fileName
      });

      return res.json(card);
    } catch (e) {
      next(ApiError.internal(e.message));
    }
  }

  /**
   * Обновление карточки
   */
  async update(req, res, next) {
    try {
      const { id } = req.params;
      const { title, text, link } = req.body;
      
      const card = await Cards.findByPk(id);
      if (!card) {
        return next(ApiError.notFound('Карточка не найдена'));
      }

      let fileName = card.img;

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
        if (card.img) {
          const oldFilePath = path.resolve(__dirname, '..', 'static', card.img);
          if (fs.existsSync(oldFilePath)) {
            fs.unlinkSync(oldFilePath);
          }
        }

        // Генерация нового имени файла
        fileName = uuid.v4() + '.' + fileExtension;
        const filePath = path.resolve(__dirname, '..', 'static', fileName);
        await img.mv(filePath);
      }

      // Обновление записи
      await card.update({
        title: title !== undefined ? title : card.title,
        text: text !== undefined ? text : card.text,
        link: link !== undefined ? link : card.link,
        img: fileName
      });

      return res.json(card);
    } catch (e) {
      next(ApiError.internal(e.message));
    }
  }

  /**
   * Удаление карточки
   */
  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const card = await Cards.findByPk(id);
      
      if (!card) {
        return next(ApiError.notFound('Карточка не найдена'));
      }

      // Удаление файла изображения
      if (card.img) {
        const filePath = path.resolve(__dirname, '..', 'static', card.img);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }

      await card.destroy();
      
      return res.json({ message: 'Карточка успешно удалена' });
    } catch (e) {
      next(ApiError.internal(e.message));
    }
  }

  /**
   * Получение всех карточек
   */
  async getAll(req, res, next) {
    try {
      const cards = await Cards.findAll({
        order: [['id', 'ASC']]
      });
      return res.json(cards);
    } catch (e) {
      next(ApiError.internal(e.message));
    }
  }
}

module.exports = new cardController();
