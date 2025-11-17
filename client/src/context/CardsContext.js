// client/src/context/CardsContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { $host, $authHost } from '../utils/http';

const CardsContext = createContext();

export const useCards = () => {
  const context = useContext(CardsContext);
  if (!context) {
    throw new Error('useCards must be used within a CardsProvider');
  }
  return context;
};

export const CardsProvider = ({ children }) => {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Загрузка карточек с сервера
  const fetchCards = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await $host.get('/api/cards');
      
      if (response.data && Array.isArray(response.data)) {
        // Добавляем полный URL к изображениям
        const formattedCards = response.data.map(card => ({
          ...card,
          img: card.img ? `http://localhost:5000/${card.img}` : card.img
        }));
        setCards(formattedCards);
      } else {
        setCards([]);
      }
    } catch (err) {
      console.error('Ошибка загрузки карточек:', err);
      setError('Ошибка загрузки карточек: ' + (err.response?.data?.message || err.message));
      setCards([]);
    } finally {
      setLoading(false);
    }
  };

  // Обновление карточки
  const updateCard = async (index, formData) => {
    try {
      const cardId = cards[index].id;
      
      const response = await $authHost.put(`/api/cards/${cardId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      const newCards = [...cards];
      newCards[index] = {
        ...response.data,
        img: response.data.img ? `http://localhost:5000/${response.data.img}` : response.data.img
      };
      setCards(newCards);
      
      return response.data;
    } catch (err) {
      console.error('Ошибка обновления карточки:', err);
      throw err;
    }
  };

  // Создание новой карточки
  const createCard = async (formData) => {
    try {
      const response = await $authHost.post('/api/cards', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      await fetchCards(); // Перезагружаем список
      return response.data;
    } catch (err) {
      console.error('Ошибка создания карточки:', err);
      throw err;
    }
  };

  // Удаление карточки
  const deleteCard = async (cardId) => {
    try {
      await $authHost.delete(`/api/cards/${cardId}`);
      await fetchCards(); // Перезагружаем список
    } catch (err) {
      console.error('Ошибка удаления карточки:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  const value = {
    cards,
    loading,
    error,
    fetchCards,
    updateCard,
    createCard,
    deleteCard
  };

  return (
    <CardsContext.Provider value={value}>
      {children}
    </CardsContext.Provider>
  );
};
