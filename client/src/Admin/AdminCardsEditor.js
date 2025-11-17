// client/src/Admin/AdminCardsEditor.js
import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Modal, Alert, Image } from 'react-bootstrap';
import { useCards } from '../context/CardsContext';

const AdminCardsEditor = () => {
  const { cards, loading, error, updateCard, createCard, deleteCard, fetchCards } = useCards();
  const [showModal, setShowModal] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    text: '',
    link: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });

  const showAlert = (message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 3000);
  };

  const handleCreate = () => {
    setEditingCard(null);
    setFormData({
      title: 'Новая карточка',
      text: 'Описание карточки',
      link: '/shop'
    });
    setSelectedFile(null);
    setImagePreview(null);
    setShowModal(true);
  };

  const handleEdit = (card) => {
    setEditingCard(card);
    setFormData({
      title: card.title || '',
      text: card.text || '',
      link: card.link || '/shop'
    });
    setSelectedFile(null);
    setImagePreview(card.img || null);
    setShowModal(true);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Проверка формата файла
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        showAlert('Допустимы только файлы JPG, JPEG и PNG!', 'danger');
        return;
      }

      // Проверка размера файла (максимум 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showAlert('Размер файла не должен превышать 5MB!', 'danger');
        return;
      }

      setSelectedFile(file);
      
      // Создание preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('text', formData.text);
      formDataToSend.append('link', formData.link);

      if (selectedFile) {
        formDataToSend.append('img', selectedFile);
      }

      if (editingCard) {
        // Находим индекс карточки для обновления
        const index = cards.findIndex(card => card.id === editingCard.id);
        await updateCard(index, formDataToSend);
        showAlert('Карточка успешно обновлена!');
      } else {
        await createCard(formDataToSend);
        showAlert('Карточка успешно создана!');
      }
      setShowModal(false);
    } catch (err) {
      showAlert('Ошибка при сохранении карточки: ' + err.message, 'danger');
    }
  };

  const handleDelete = async (cardId) => {
    if (window.confirm('Вы уверены, что хотите удалить эту карточку?')) {
      try {
        await deleteCard(cardId);
        showAlert('Карточка успешно удалена!');
      } catch (err) {
        showAlert('Ошибка при удалении карточки', 'danger');
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (loading) {
    return (
      <Container className="my-4" style={{ marginTop: '100px' }}>
        <div className="text-center">Загрузка карточек...</div>
      </Container>
    );
  }

  return (
    <Container className="my-4" style={{ paddingTop: "100px",marginTop: '100px', minHeight: '80vh' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Управление карточками</h2>
        <Button variant="success" onClick={handleCreate}>
          + Добавить карточку
        </Button>
      </div>

      {alert.show && (
        <Alert variant={alert.type} className="mt-3">
          {alert.message}
        </Alert>
      )}

      {error && (
        <Alert variant="danger">
          {error}
          <Button variant="outline-danger" className="ms-3" onClick={fetchCards}>
            Повторить попытку
          </Button>
        </Alert>
      )}

      {cards.length > 0 ? (
        <Row>
          {cards.map((card) => (
            <Col md={4} key={card.id} className="mb-4">
              <Card>
                <Card.Img 
                  variant="top" 
                  src={card.img} 
                  style={{ height: '200px', objectFit: 'cover' }}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                  }}
                />
                <Card.Body>
                  <Card.Title>{card.title}</Card.Title>
                  <Card.Text>{card.text}</Card.Text>
                  <Card.Text>
                    <small className="text-muted">Ссылка: {card.link}</small>
                  </Card.Text>
                  <div className="d-flex gap-2">
                    <Button variant="primary" onClick={() => handleEdit(card)}>
                      Редактировать
                    </Button>
                    <Button variant="danger" onClick={() => handleDelete(card.id)}>
                      Удалить
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      ) : (
        <div className="text-center text-muted py-5" style={{ minHeight: '50vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <h4 className="mb-4">Карточки не найдены</h4>
          <p className="mb-4">Создайте первую карточку, нажав на кнопку ниже</p>
          <Button 
            variant="success" 
            size="lg"
            onClick={handleCreate}
            style={{ padding: '12px 30px', fontSize: '1.2rem' }}
          >
            + Добавить карточку
          </Button>
        </div>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingCard ? 'Редактирование карточки' : 'Создание карточки'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Заголовок</Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Введите заголовок"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Изображение *</Form.Label>
              <Form.Control
                type="file"
                accept=".jpg,.jpeg,.png"
                onChange={handleFileSelect}
              />
              <Form.Text className="text-muted">
                Допустимые форматы: JPG, JPEG, PNG. Максимальный размер: 5MB
              </Form.Text>
            </Form.Group>

            {imagePreview && (
              <div className="mb-3">
                <Form.Label>Предпросмотр:</Form.Label>
                <div>
                  <Image 
                    src={imagePreview} 
                    style={{ maxWidth: '200px', maxHeight: '200px', objectFit: 'cover' }}
                    thumbnail 
                  />
                </div>
              </div>
            )}

            <Form.Group className="mb-3">
              <Form.Label>Текст</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="text"
                value={formData.text}
                onChange={handleChange}
                placeholder="Введите описание"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Ссылка</Form.Label>
              <Form.Control
                type="text"
                name="link"
                value={formData.link}
                onChange={handleChange}
                placeholder="/shop"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Отмена
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSave}
            disabled={!editingCard && !selectedFile} // Для новой карточки файл обязателен
          >
            {editingCard ? 'Сохранить' : 'Создать'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default AdminCardsEditor;

