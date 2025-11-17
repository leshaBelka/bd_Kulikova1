// client/src/context/KaruselContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { $host, $authHost } from '../utils/http';

const KaruselContext = createContext();

export const useKarusel = () => {
  const context = useContext(KaruselContext);
  if (!context) {
    throw new Error('useKarusel must be used within a KaruselProvider');
  }
  return context;
};

export const KaruselProvider = ({ children }) => {
  const [karusels, setKarusels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Загрузка элементов карусели с сервера
  const fetchKarusels = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await $host.get('/api/karusel');
      
      if (response.data && Array.isArray(response.data)) {
        // Добавляем полный URL к изображениям
        const formattedKarusels = response.data.map(karusel => ({
          ...karusel,
          img: karusel.img ? `http://localhost:5000/${karusel.img}` : karusel.img
        }));
        setKarusels(formattedKarusels);
      } else {
        setKarusels([]);
      }
    } catch (err) {
      console.error('Ошибка загрузки карусели:', err);
      setError('Ошибка загрузки карусели: ' + (err.response?.data?.message || err.message));
      setKarusels([]);
    } finally {
      setLoading(false);
    }
  };

  // Обновление элемента карусели
  const updateKarusel = async (index, formData) => {
    try {
      const karuselId = karusels[index].id;
      
      const response = await $authHost.put(`/api/karusel/${karuselId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      const newKarusels = [...karusels];
      newKarusels[index] = {
        ...response.data,
        img: response.data.img ? `http://localhost:5000/${response.data.img}` : response.data.img
      };
      setKarusels(newKarusels);
      
      return response.data;
    } catch (err) {
      console.error('Ошибка обновления элемента карусели:', err);
      throw err;
    }
  };

  // Создание нового элемента карусели
  const createKarusel = async (formData) => {
    try {
      const response = await $authHost.post('/api/karusel', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      await fetchKarusels(); // Перезагружаем список
      return response.data;
    } catch (err) {
      console.error('Ошибка создания элемента карусели:', err);
      throw err;
    }
  };

  // Удаление элемента карусели
  const deleteKarusel = async (karuselId) => {
    try {
      await $authHost.delete(`/api/karusel/${karuselId}`);
      await fetchKarusels(); // Перезагружаем список
    } catch (err) {
      console.error('Ошибка удаления элемента карусели:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchKarusels();
  }, []);

  const value = {
    karusels,
    loading,
    error,
    fetchKarusels,
    updateKarusel,
    createKarusel,
    deleteKarusel
  };

  return (
    <KaruselContext.Provider value={value}>
      {children}
    </KaruselContext.Provider>
  );
};
