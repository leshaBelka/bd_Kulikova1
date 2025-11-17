// client/src/Admin/AdminGaleriEditor.js
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Modal, Alert, Image, Spinner } from 'react-bootstrap';
import { useGaleri } from '../context/GaleriContext';

const AdminGaleriEditor = () => {
  const navigate = useNavigate();
  const { galeris, loading, error, updateGaleri, createGaleri, deleteGaleri, fetchGaleris } = useGaleri();
  const [showModal, setShowModal] = useState(false);
  const [editingGaleri, setEditingGaleri] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    article: '',
    price: '',
    link: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Загружаем данные при монтировании
  useEffect(() => {
    fetchGaleris();
  }, [fetchGaleris]);

  const showAlert = useCallback((message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 3000);
  }, []);

  const handleCreate = () => {
    setEditingGaleri(null);
    setFormData({
      name: '',
      article: '',
      price: '',
      link: ''
    });
    setSelectedFile(null);
    setImagePreview(null);
    setShowModal(true);
  };

  const handleEdit = (galeri) => {
    setEditingGaleri(galeri);
    setFormData({
      name: galeri.name || '',
      article: galeri.article || '',
      price: galeri.price || '',
      link: galeri.link || ''
    });
    setSelectedFile(null);
    setImagePreview(galeri.img || null);
    setShowModal(true);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        showAlert('Допустимы только файлы JPG, JPEG и PNG!', 'danger');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        showAlert('Размер файла не должен превышать 5MB!', 'danger');
        return;
      }

      setSelectedFile(file);
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('article', formData.article);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('link', formData.link);

      if (selectedFile) {
        formDataToSend.append('img', selectedFile);
      }

      if (editingGaleri) {
        const index = galeris.findIndex(galeri => galeri.id === editingGaleri.id);
        await updateGaleri(index, formDataToSend);
        showAlert('Картина успешно обновлена!');
      } else {
        await createGaleri(formDataToSend);
        showAlert('Картина успешно создана!');
      }
      setShowModal(false);
    } catch (err) {
      console.error('Ошибка сохранения:', err);
      showAlert('Ошибка при сохранении: ' + (err.response?.data?.message || err.message), 'danger');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (galeriId) => {
    if (window.confirm('Вы уверены, что хотите удалить эту картину? Детальная информация также будет удалена.')) {
      try {
        await deleteGaleri(galeriId);
        showAlert('Картина успешно удалена!');
      } catch (err) {
        showAlert('Ошибка при удалении картины: ' + (err.response?.data?.message || err.message), 'danger');
      }
    }
  };

  const handleEditDetails = (galeri) => {
    if (galeri.paintingId) {
      navigate(`/admin/paintings/${galeri.paintingId}`);
    } else {
      showAlert('Детальная информация для этой картины еще не создана', 'warning');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingGaleri(null);
    setFormData({ name: '', article: '', price: '', link: '' });
    setSelectedFile(null);
    setImagePreview(null);
  };

  if (loading && galeris.length === 0) {
    return (
      <Container className="my-4" style={{ marginTop: '100px' }}>
        <div className="text-center">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Загрузка...</span>
          </Spinner>
          <p>Загрузка галереи...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="my-4" style={{ paddingTop: "100px", marginTop: '100px', minHeight: '80vh' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Управление галереей (Магазин)</h2>
        <Button variant="success" onClick={handleCreate}>
          + Добавить картину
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
          <Button variant="outline-danger" className="ms-3" onClick={fetchGaleris}>
            Повторить попытку
          </Button>
        </Alert>
      )}

      {galeris.length > 0 ? (
        <Row>
          {galeris.map((galeri) => (
            <Col md={4} key={galeri.id} className="mb-4">
              <Card className="h-100">
                <Card.Img 
                  variant="top" 
                  src={galeri.img} 
                  style={{ height: '250px', objectFit: 'cover' }}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x250?text=No+Image';
                  }}
                />
                <Card.Body className="d-flex flex-column">
                  <Card.Title>{galeri.name}</Card.Title>
                  <Card.Text>
                    <strong>Артикул:</strong> {galeri.article}
                  </Card.Text>
                  <Card.Text>
                    <strong>Цена:</strong> {galeri.price}
                  </Card.Text>
                  <Card.Text>
                    <small className="text-muted">Ссылка: {galeri.link}</small>
                  </Card.Text>
                  <div className="mt-auto">
                    <div className="d-flex gap-2 flex-wrap">
                      <Button 
                        variant="primary" 
                        onClick={() => handleEdit(galeri)}
                        size="sm"
                      >
                        Редактировать
                      </Button>
                      <Button 
                        variant="info" 
                        onClick={() => handleEditDetails(galeri)}
                        size="sm"
                      >
                        Детали
                      </Button>
                      <Button 
                        variant="danger" 
                        onClick={() => handleDelete(galeri.id)}
                        size="sm"
                      >
                        Удалить
                      </Button>
                    </div>
                    {galeri.paintingId && (
                      <div className="mt-2">
                        <small className="text-muted">
                          ID деталей: {galeri.paintingId}
                        </small>
                      </div>
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      ) : (
        <div className="text-center text-muted py-5" style={{ minHeight: '50vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <h4 className="mb-4">Картины не найдены</h4>
          <p className="mb-4">Добавьте первую картину в магазин</p>
          <Button 
            variant="success" 
            size="lg"
            onClick={handleCreate}
            style={{ padding: '12px 30px', fontSize: '1.2rem' }}
          >
            + Добавить картину
          </Button>
        </div>
      )}

      <Modal show={showModal} onHide={handleModalClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingGaleri ? 'Редактирование картины' : 'Добавление новой картины'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Название картины *</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Введите название картины"
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Артикул *</Form.Label>
              <Form.Control
                type="text"
                name="article"
                value={formData.article}
                onChange={handleChange}
                placeholder="Введите артикул"
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Цена *</Form.Label>
              <Form.Control
                type="text"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="Введите цену"
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Ссылка</Form.Label>
              <Form.Control
                type="text"
                name="link"
                value={formData.link}
                onChange={handleChange}
                placeholder="/painting/nazvanie-kartiny"
              />
              <Form.Text className="text-muted">
                Оставьте пустым для автоматической генерации
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Изображение {!editingGaleri && '*'}</Form.Label>
              <Form.Control
                type="file"
                accept=".jpg,.jpeg,.png"
                onChange={handleFileSelect}
              />
              <Form.Text className="text-muted">
                Допустимые форматы: JPG, JPEG, PNG. Максимальный размер: 5MB
                {editingGaleri && ' (оставьте пустым, чтобы сохранить текущее изображение)'}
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
          <Button variant="secondary" onClick={handleModalClose}>
            Отмена
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSave}
            disabled={isSubmitting || !formData.name || !formData.article || !formData.price || (!editingGaleri && !selectedFile)}
          >
            {isSubmitting ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  className="me-2"
                />
                {editingGaleri ? 'Сохранение...' : 'Создание...'}
              </>
            ) : (
              editingGaleri ? 'Сохранить' : 'Создать'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default AdminGaleriEditor;
