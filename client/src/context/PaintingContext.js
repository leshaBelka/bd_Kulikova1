// client/src/context/PaintingContext.js
import React, { createContext, useContext, useState, useCallback } from 'react';
import { $host, $authHost } from '../utils/http';

const PaintingContext = createContext();

export const usePainting = () => {
  const context = useContext(PaintingContext);
  if (!context) {
    throw new Error('usePainting must be used within a PaintingProvider');
  }
  return context;
};

// Измените экспорт на default
const PaintingProvider = ({ children }) => {
  const [paintings, setPaintings] = useState([]);
  const [currentPainting, setCurrentPainting] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);

  // Загрузка всех детальных записей картин
  const fetchPaintings = useCallback(async (page = 1, limit = 12) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await $host.get(`/api/paintings?page=${page}&limit=${limit}`);
      
      if (response.data && response.data.rows) {
        const formattedPaintings = response.data.rows.map(painting => ({
          ...painting,
          img: painting.galeri?.img ? `http://localhost:5000/${painting.galeri.img}` : painting.img,
          miniatures: painting.miniatures ? painting.miniatures.map(mini => ({
            ...mini,
            url: mini.url ? `http://localhost:5000/${mini.url}` : mini.url
          })) : []
        }));
        setPaintings(formattedPaintings);
        setTotalCount(response.data.count);
      } else {
        setPaintings([]);
        setTotalCount(0);
      }
    } catch (err) {
      console.error('Ошибка загрузки детальных записей:', err);
      setError('Ошибка загрузки детальных записей: ' + (err.response?.data?.message || err.message));
      setPaintings([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, []);

  // Загрузка одной детальной записи по ID
  const fetchPaintingById = useCallback(async (id) => {
    if (!id) return null;
    
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching painting by ID:', id);
      const response = await $host.get(`/api/paintings/${id}`);
      
      if (response.data) {
        const painting = {
          ...response.data,
          img: response.data.galeri?.img ? `http://localhost:5000/${response.data.galeri.img}` : response.data.img,
          miniatures: response.data.miniatures ? response.data.miniatures.map(mini => ({
            ...mini,
            url: mini.url ? `http://localhost:5000/${mini.url}` : mini.url
          })) : []
        };
        setCurrentPainting(painting);
        return painting;
      }
      return null;
    } catch (err) {
      console.error('Ошибка загрузки детальной записи:', err);
      const errorMessage = err.response?.data?.message || err.message;
      setError('Ошибка загрузки детальной записи: ' + errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  // Обновление детальной информации
  const updatePainting = useCallback(async (id, formData) => {
    if (!id) throw new Error('ID картины не указан');
    
    try {
      setLoading(true);
      setError(null);
      
      console.log('Updating painting with ID:', id, formData);
      const response = await $authHost.put(`/api/paintings/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Обновляем текущую картину
      if (currentPainting && currentPainting.id === parseInt(id)) {
        const updatedPainting = {
          ...currentPainting,
          ...response.data,
          miniatures: response.data.miniatures ? response.data.miniatures.map(mini => ({
            ...mini,
            url: mini.url ? `http://localhost:5000/${mini.url}` : mini.url
          })) : []
        };
        setCurrentPainting(updatedPainting);
      }
      
      // Обновляем список картин
      setPaintings(prev => 
        prev.map(painting => 
          painting.id === parseInt(id) 
            ? { 
                ...painting, 
                ...response.data,
                miniatures: response.data.miniatures ? response.data.miniatures.map(mini => ({
                  ...mini,
                  url: mini.url ? `http://localhost:5000/${mini.url}` : mini.url
                })) : []
              }
            : painting
        )
      );
      
      return response.data;
    } catch (err) {
      console.error('Ошибка обновления детальной информации:', err);
      const errorMessage = err.response?.data?.message || err.message;
      setError('Ошибка обновления детальной информации: ' + errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [currentPainting]);

  // Создание новой детальной записи
  const createPainting = useCallback(async (formData) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await $authHost.post('/api/paintings', formData);
      await fetchPaintings();
      return response.data;
    } catch (err) {
      console.error('Ошибка создания детальной записи:', err);
      setError('Ошибка создания детальной записи: ' + (err.response?.data?.message || err.message));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchPaintings]);

  // Удаление детальной записи
  const deletePainting = useCallback(async (id) => {
    try {
      setLoading(true);
      setError(null);
      
      await $authHost.delete(`/api/paintings/${id}`);
      await fetchPaintings();
    } catch (err) {
      console.error('Ошибка удаления детальной записи:', err);
      setError('Ошибка удаления детальной записи: ' + (err.response?.data?.message || err.message));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchPaintings]);

  const value = {
    paintings,
    currentPainting,
    loading,
    error,
    totalCount,
    fetchPaintings,
    fetchPaintingById,
    updatePainting,
    createPainting,
    deletePainting
  };

  return (
    <PaintingContext.Provider value={value}>
      {children}
    </PaintingContext.Provider>
  );
};

// Экспортируем как default
export default PaintingProvider;

// Именованный экспорт для контекста, если он нужен
export { PaintingProvider };
