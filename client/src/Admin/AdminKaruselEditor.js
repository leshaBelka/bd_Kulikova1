// client/src/Admin/AdminKaruselEditor.js
import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Modal, Alert, Image } from 'react-bootstrap';
import { useKarusel } from '../context/KaruselContext';

const AdminKaruselEditor = () => {
  const { karusels, loading, error, updateKarusel, createKarusel, deleteKarusel, fetchKarusels } = useKarusel();
  const [showModal, setShowModal] = useState(false);
  const [editingKarusel, setEditingKarusel] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    title: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });

  const showAlert = (message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 3000);
  };

  const handleCreate = () => {
    setEditingKarusel(null);
    setFormData({
      name: '',
      title: ''
    });
    setSelectedFile(null);
    setImagePreview(null);
    setShowModal(true);
  };

  const handleEdit = (karusel) => {
    setEditingKarusel(karusel);
    setFormData({
      name: karusel.name || '',
      title: karusel.title || ''
    });
    setSelectedFile(null);
    setImagePreview(karusel.img || null);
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
      formDataToSend.append('name', formData.name);
      formDataToSend.append('title', formData.title);

      if (selectedFile) {
        formDataToSend.append('img', selectedFile);
      }

      if (editingKarusel) {
        // Находим индекс элемента для обновления
        const index = karusels.findIndex(karusel => karusel.id === editingKarusel.id);
        await updateKarusel(index, formDataToSend);
        showAlert('Элемент карусели успешно обновлен!');
      } else {
        await createKarusel(formDataToSend);
        showAlert('Элемент карусели успешно создан!');
      }
      setShowModal(false);
    } catch (err) {
      showAlert('Ошибка при сохранении: ' + err.message, 'danger');
    }
  };

  const handleDelete = async (karuselId) => {
    if (window.confirm('Вы уверены, что хотите удалить этот элемент карусели?')) {
      try {
        await deleteKarusel(karuselId);
        showAlert('Элемент карусели успешно удален!');
      } catch (err) {
        showAlert('Ошибка при удалении элемента карусели', 'danger');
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
      <Container className="my-4" style={{  marginTop: '100px' }}>
        <div className="text-center">Загрузка карусели...</div>
      </Container>
    );
  }

  return (
    <Container className="my-4" style={{ paddingTop: "100px", marginTop: '100px', minHeight: '80vh' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Управление каруселью</h2>
        <Button variant="success" onClick={handleCreate}>
          + Добавить элемент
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
          <Button variant="outline-danger" className="ms-3" onClick={fetchKarusels}>
            Повторить попытку
          </Button>
        </Alert>
      )}

      {karusels.length > 0 ? (
        <Row>
          {karusels.map((karusel) => (
            <Col md={4} key={karusel.id} className="mb-4">
              <Card>
                <Card.Img 
                  variant="top" 
                  src={karusel.img} 
                  style={{ height: '200px', objectFit: 'cover' }}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                  }}
                />
                <Card.Body>
                  <Card.Title>{karusel.name}</Card.Title>
                  <Card.Text>{karusel.title}</Card.Text>
                  <div className="d-flex gap-2">
                    <Button variant="primary" onClick={() => handleEdit(karusel)}>
                      Редактировать
                    </Button>
                    <Button variant="danger" onClick={() => handleDelete(karusel.id)}>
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
          <h4 className="mb-4">Элементы карусели не найдены</h4>
          <p className="mb-4">Создайте первый элемент, нажав на кнопку ниже</p>
          <Button 
            variant="success" 
            size="lg"
            onClick={handleCreate}
            style={{ padding: '12px 30px', fontSize: '1.2rem' }}
          >
            + Добавить элемент
          </Button>
        </div>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingKarusel ? 'Редактирование элемента карусели' : 'Создание элемента карусели'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Название *</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Введите уникальное название"
                required
              />
              <Form.Text className="text-muted">
                Уникальное имя для идентификации элемента
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Заголовок *</Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Введите заголовок"
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Изображение {!editingKarusel && '*'}</Form.Label>
              <Form.Control
                type="file"
                accept=".jpg,.jpeg,.png"
                onChange={handleFileSelect}
              />
              <Form.Text className="text-muted">
                Допустимые форматы: JPG, JPEG, PNG. Максимальный размер: 5MB
                {editingKarusel && ' (оставьте пустым, чтобы сохранить текущее изображение)'}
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
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Отмена
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSave}
            disabled={!formData.name || !formData.title || (!editingKarusel && !selectedFile)}
          >
            {editingKarusel ? 'Сохранить' : 'Создать'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default AdminKaruselEditor;
