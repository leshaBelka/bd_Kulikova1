// server/controllers/paintingController.js
const uuid = require('uuid');
const path = require('path');
const { Painting, Galeri, Miniature } = require('../models/models');
const ApiError = require('../error/apiError');
const fs = require('fs');

class PaintingController {
  /**
   * Обновление деталей картины
   */
  async update(req, res, next) {
    try {
      const { id } = req.params;
      const { title, year, size, material, description, details } = req.body;
      
      const painting = await Painting.findByPk(id, {
        include: [
          { model: Galeri, as: 'galeri' },
          { model: Miniature, as: 'miniatures' }
        ]
      });
      
      if (!painting) {
        return next(ApiError.notFound('Детальная информация о картине не найдена'));
      }

      // Обновление записи
      await painting.update({
        title: title !== undefined ? title : painting.title,
        year: year !== undefined ? year : painting.year,
        size: size !== undefined ? size : painting.size,
        material: material !== undefined ? material : painting.material,
        description: description !== undefined ? description : painting.description,
        details: details !== undefined ? details : painting.details
      });

      // Обработка миниатюр
      if (req.files && req.files.miniatures) {
        // Удаляем старые миниатюры
        if (painting.miniatures && painting.miniatures.length > 0) {
          for (const miniature of painting.miniatures) {
            const filePath = path.resolve(__dirname, '..', 'static', miniature.url);
            if (fs.existsSync(filePath)) {
              fs.unlinkSync(filePath);
            }
            await miniature.destroy();
          }
        }

        // Добавляем новые миниатюры
        const miniatures = Array.isArray(req.files.miniatures) 
          ? req.files.miniatures 
          : [req.files.miniatures];

        for (const img of miniatures) {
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

          // Создание записи миниатюры
          await Miniature.create({
            url: fileName,
            paintingId: painting.id
          });
        }
      }

      // Возвращаем обновленную картину с информацией о Galeri и миниатюрами
      const updatedPainting = await Painting.findByPk(id, {
        include: [
          { model: Galeri, as: 'galeri' },
          { model: Miniature, as: 'miniatures' }
        ]
      });

      return res.json(updatedPainting);
    } catch (e) {
      next(ApiError.internal(e.message));
    }
  }

  /**
   * Получение всех детальных записей картин с миниатюрами
   */
  async getAll(req, res, next) {
    try {
      let { limit, page } = req.query;
      page = page || 1;
      limit = limit || 12;
      const offset = (page - 1) * limit;
      
      const paintings = await Painting.findAndCountAll({ 
        order: [['id', 'ASC']],
        limit, 
        offset,
        include: [
          { model: Galeri, as: 'galeri' },
          { model: Miniature, as: 'miniatures' }
        ]
      });
      
      return res.json(paintings);
    } catch (e) {
      next(ApiError.internal(e.message));
    }
  }

  /**
   * Получение одной детальной записи по ID с миниатюрами
   */
  async getOne(req, res, next) {
    try {
      const { id } = req.params;
      const painting = await Painting.findByPk(id, {
        include: [
          { model: Galeri, as: 'galeri' },
          { model: Miniature, as: 'miniatures' }
        ]
      });
      
      if (!painting) {
        return next(ApiError.notFound('Детальная информация о картине не найдена'));
      }
      
      return res.json(painting);
    } catch (e) {
      next(ApiError.internal(e.message));
    }
  }

  /**
   * Добавление миниатюр к существующей картине
   */
  async addMiniatures(req, res, next) {
    try {
      const { id } = req.params;
      
      const painting = await Painting.findByPk(id);
      if (!painting) {
        return next(ApiError.notFound('Картина не найдена'));
      }

      if (!req.files || !req.files.miniatures) {
        return next(ApiError.badRequest('Миниатюры не загружены!'));
      }

      const miniatures = Array.isArray(req.files.miniatures) 
        ? req.files.miniatures 
        : [req.files.miniatures];

      const createdMiniatures = [];

      for (const img of miniatures) {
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

        // Создание записи миниатюры
        const miniature = await Miniature.create({
          url: fileName,
          paintingId: painting.id
        });

        createdMiniatures.push(miniature);
      }

      return res.json(createdMiniatures);
    } catch (e) {
      next(ApiError.internal(e.message));
    }
  }

  /**
   * Удаление миниатюры
   */
  async deleteMiniature(req, res, next) {
    try {
      const { id, miniatureId } = req.params;
      
      const painting = await Painting.findByPk(id);
      if (!painting) {
        return next(ApiError.notFound('Картина не найдена'));
      }

      const miniature = await Miniature.findOne({
        where: { 
          id: miniatureId,
          paintingId: id 
        }
      });

      if (!miniature) {
        return next(ApiError.notFound('Миниатюра не найдена'));
      }

      // Удаление файла
      const filePath = path.resolve(__dirname, '..', 'static', miniature.url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      await miniature.destroy();
      
      return res.json({ message: 'Миниатюра успешно удалена' });
    } catch (e) {
      next(ApiError.internal(e.message));
    }
  }
}

module.exports = new PaintingController();