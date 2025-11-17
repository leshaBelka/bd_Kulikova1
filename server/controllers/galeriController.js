// server/controllers/galeriController.js
const uuid = require('uuid');
const path = require('path');
const { Galeri, Painting, Miniature } = require('../models/models'); // Добавил Miniature
const ApiError = require('../error/apiError');
const fs = require('fs');

class GaleriController {
  /**
   * Создание новой галереи с автоматическим созданием Painting
   */
  async create(req, res, next) {
    try {
      const { name, article, price, link, title, year, size, material, description, details } = req.body;
      
      // Проверка обязательных полей
      if (!name || !article || !price) {
        return next(ApiError.badRequest('Не указаны обязательные поля (name, article, price)!'));
      }
      
      // Проверка загруженного файла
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
      const existingGaleri = await Galeri.findOne({ where: { name } });
      if (existingGaleri) {
        return next(ApiError.badRequest('Картина с таким названием уже существует'));
      }

      // Генерация уникального имени файла
      const fileName = uuid.v4() + '.' + fileExtension;
      const filePath = path.resolve(__dirname, '..', 'static', fileName);

      // Перемещение файла
      await img.mv(filePath);
      
      // Создание записи Galeri
      const galeri = await Galeri.create({ 
        name, 
        article, 
        price, 
        link: link || `/painting/galeri-${name.toLowerCase().replace(/\s+/g, '-')}`,
        img: fileName 
      });

      // Автоматическое создание связанной записи Painting
      await Painting.create({
        title: title || name, // Используем название как заголовок по умолчанию
        year: year || '2024',
        size: size || 'Не указан',
        material: material || 'Масло, холст',
        description: description || 'Описание картины...',
        details: details || 'Дополнительная информация о картине...',
        galeriId: galeri.id // Связываем с созданной Galeri
      });

      // Загружаем созданную Galeri с включенной Painting
      const createdGaleri = await Galeri.findByPk(galeri.id, {
        include: [{ model: Painting, as: 'painting' }]
      });

      return res.json(createdGaleri);
    } catch (e) {
      if (e.name === 'SequelizeUniqueConstraintError') {
        return next(ApiError.badRequest('Картина с таким названием уже существует'));
      }
      next(ApiError.internal(e.message));
    }
  }

  /**
   * Обновление галереи
   */
  async update(req, res, next) {
    try {
      const { id } = req.params;
      const { name, article, price, link } = req.body;
      
      const galeri = await Galeri.findByPk(id, {
        include: [{ model: Painting, as: 'painting' }]
      });
      
      if (!galeri) {
        return next(ApiError.notFound('Картина не найдена'));
      }

      let fileName = galeri.img;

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
        if (galeri.img) {
          const oldFilePath = path.resolve(__dirname, '..', 'static', galeri.img);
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
      if (name && name !== galeri.name) {
        const existingGaleri = await Galeri.findOne({ where: { name } });
        if (existingGaleri) {
          return next(ApiError.badRequest('Картина с таким названием уже существует'));
        }
      }

      // Обновление записи Galeri
      await galeri.update({
        name: name !== undefined ? name : galeri.name,
        article: article !== undefined ? article : galeri.article,
        price: price !== undefined ? price : galeri.price,
        link: link !== undefined ? link : galeri.link,
        img: fileName
      });

      // Перезагружаем обновленную Galeri с Painting
      const updatedGaleri = await Galeri.findByPk(id, {
        include: [{ model: Painting, as: 'painting' }]
      });

      return res.json(updatedGaleri);
    } catch (e) {
      if (e.name === 'SequelizeUniqueConstraintError') {
        return next(ApiError.badRequest('Картина с таким названием уже существует'));
      }
      next(ApiError.internal(e.message));
    }
  }

  /**
   * Удаление галереи с автоматическим удалением связанной Painting
   */
  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const galeri = await Galeri.findByPk(id);
      
      if (!galeri) {
        return next(ApiError.notFound('Картина не найдена'));
      }

      // Удаление файла изображения
      if (galeri.img) {
        const filePath = path.resolve(__dirname, '..', 'static', galeri.img);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }

      // Painting удалится автоматически благодаря CASCADE
      await galeri.destroy();
      
      return res.json({ message: 'Картина успешно удалена' });
    } catch (e) {
      next(ApiError.internal(e.message));
    }
  }

  /**
   * Получение всех картин галереи с информацией о связанных Painting
   */
  async getAll(req, res, next) {
    try {
      let { limit, page } = req.query;
      page = page || 1;
      limit = limit || 12;
      const offset = (page - 1) * limit;
      
      const galeris = await Galeri.findAndCountAll({ 
        order: [['id', 'ASC']],
        limit, 
        offset,
        include: [{ model: Painting, as: 'painting' }]
      });
      
      return res.json(galeris);
    } catch (e) {
      next(ApiError.internal(e.message));
    }
  }

  /**
   * Получение одной картины по ID с информацией о связанной Painting
   */
  async getOne(req, res, next) {
    try {
      const { id } = req.params;
      const galeri = await Galeri.findByPk(id, {
        include: [{ model: Painting, as: 'painting' }]
      });
      
      if (!galeri) {
        return next(ApiError.notFound('Картина не найдена'));
      }
      
      return res.json(galeri);
    } catch (e) {
      next(ApiError.internal(e.message));
    }
  }

  /**
   * Получение Galeri по ID с включенной Painting для детальной страницы
   */
  async getWithPainting(req, res, next) {
    try {
      const { id } = req.params;
      const galeri = await Galeri.findByPk(id, {
        include: [{ 
          model: Painting, 
          as: 'painting',
          include: [{ model: Miniature, as: 'miniatures' }] // Добавил включение миниатюр
        }]
      });
      
      if (!galeri) {
        return next(ApiError.notFound('Картина не найдена'));
      }

      if (!galeri.painting) {
        return next(ApiError.notFound('Детальная информация о картине не найдена'));
      }
      
      // Объединяем данные из Galeri и Painting для детальной страницы
      const paintingDetail = {
        id: galeri.painting.id,
        galeriId: galeri.id,
        name: galeri.name,
        article: galeri.article,
        price: galeri.price,
        img: galeri.img,
        link: galeri.link,
        title: galeri.painting.title,
        year: galeri.painting.year,
        size: galeri.painting.size,
        material: galeri.painting.material,
        description: galeri.painting.description,
        details: galeri.painting.details,
        miniatures: galeri.painting.miniatures || [] // Добавил миниатюры
      };

      return res.json(paintingDetail);
    } catch (e) {
      next(ApiError.internal(e.message));
    }
  }
}

module.exports = new GaleriController();