// client/src/context/GaleriContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { $host, $authHost } from '../utils/http';

const GaleriContext = createContext();

export const useGaleri = () => {
  const context = useContext(GaleriContext);
  if (!context) {
    throw new Error('useGaleri must be used within a GaleriProvider');
  }
  return context;
};

export const GaleriProvider = ({ children }) => {
  const [galeris, setGaleris] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);

  // Загрузка картин галереи с сервера
  const fetchGaleris = useCallback(async (page = 1, limit = 12) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await $host.get(`/api/galeri?page=${page}&limit=${limit}`);
      
      if (response.data && response.data.rows) {
        const formattedGaleris = response.data.rows.map(galeri => ({
          ...galeri,
          img: galeri.img ? `http://localhost:5000/${galeri.img}` : galeri.img,
          hasPainting: !!galeri.painting,
          paintingId: galeri.painting?.id
        }));
        setGaleris(formattedGaleris);
        setTotalCount(response.data.count);
      } else {
        setGaleris([]);
        setTotalCount(0);
      }
    } catch (err) {
      console.error('Ошибка загрузки галереи:', err);
      setError('Ошибка загрузки галереи: ' + (err.response?.data?.message || err.message));
      setGaleris([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, []);

  // Загрузка детальной информации о картине
  const fetchGaleriWithPainting = useCallback(async (galeriId) => {
    console.log('Fetching galeri with painting for ID:', galeriId);
    try {
      setError(null);
      
      const response = await $host.get(`/api/galeri/${galeriId}/painting`);
      
      if (response.data) {
        console.log('Painting data received:', response.data);
        const paintingDetail = {
          ...response.data,
          img: response.data.img ? `http://localhost:5000/${response.data.img}` : response.data.img
        };
        return paintingDetail;
      }
      return null;
    } catch (err) {
      console.error('Ошибка загрузки детальной информации:', err);
      setError('Ошибка загрузки детальной информации: ' + (err.response?.data?.message || err.message));
      throw err;
    }
  }, []);

  // Обновление картины
  const updateGaleri = useCallback(async (index, formData) => {
    try {
      const galeriId = galeris[index].id;
      
      const response = await $authHost.put(`/api/galeri/${galeriId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      const newGaleris = [...galeris];
      newGaleris[index] = {
        ...response.data,
        img: response.data.img ? `http://localhost:5000/${response.data.img}` : response.data.img,
        hasPainting: !!response.data.painting,
        paintingId: response.data.painting?.id
      };
      setGaleris(newGaleris);
      
      return response.data;
    } catch (err) {
      console.error('Ошибка обновления картины:', err);
      throw err;
    }
  }, [galeris]);

  // Создание новой картины
  const createGaleri = useCallback(async (formData) => {
    try {
      const response = await $authHost.post('/api/galeri', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      await fetchGaleris();
      return response.data;
    } catch (err) {
      console.error('Ошибка создания картины:', err);
      throw err;
    }
  }, [fetchGaleris]);

  // Удаление картины
  const deleteGaleri = useCallback(async (galeriId) => {
    try {
      await $authHost.delete(`/api/galeri/${galeriId}`);
      await fetchGaleris();
    } catch (err) {
      console.error('Ошибка удаления картины:', err);
      throw err;
    }
  }, [fetchGaleris]);

  useEffect(() => {
    fetchGaleris();
  }, [fetchGaleris]);

  const value = {
    galeris,
    loading,
    error,
    totalCount,
    fetchGaleris,
    fetchGaleriWithPainting,
    updateGaleri,
    createGaleri,
    deleteGaleri
  };

  return (
    <GaleriContext.Provider value={value}>
      {children}
    </GaleriContext.Provider>
  );
};
