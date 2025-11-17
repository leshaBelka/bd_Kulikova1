// client/src/Admin/AdminPaintingEditor.js
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Form, Button, Card, Alert, Spinner, Row, Col, Image, Modal } from 'react-bootstrap';
import { usePainting } from '../context/PaintingContext';

const AdminPaintingEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { fetchPaintingById, updatePainting, loading, error } = usePainting();
  const [formData, setFormData] = useState({
    title: '',
    year: '',
    size: '',
    material: '',
    description: '',
    details: ''
  });
  const [miniatures, setMiniatures] = useState([]);
  const [newMiniatures, setNewMiniatures] = useState([]);
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });
  const [currentPainting, setCurrentPainting] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  
  const isMounted = useRef(true);

  const showAlert = useCallback((message, type = 'success') => {
    if (isMounted.current) {
      setAlert({ show: true, message, type });
      setTimeout(() => {
        if (isMounted.current) {
          setAlert({ show: false, message: '', type: '' });
        }
      }, 5000);
    }
  }, []);

  // Загрузка данных картины
  const loadPaintingData = useCallback(async () => {
    if (!id || !isMounted.current) return;
    
    try {
      console.log('Loading painting data for ID:', id);
      const painting = await fetchPaintingById(id);
      if (isMounted.current && painting) {
        setCurrentPainting(painting);
        setFormData({
          title: painting.title || '',
          year: painting.year || '',
          size: painting.size || '',
          material: painting.material || '',
          description: painting.description || '',
          details: painting.details || ''
        });
        
        // Загружаем миниатюры если они есть
        if (painting.miniatures && painting.miniatures.length > 0) {
          setMiniatures(painting.miniatures.map(img => ({
            id: img.id || Date.now() + Math.random(),
            url: img.url ? `http://localhost:5000/${img.url}` : img.url,
            file: null
          })));
        } else {
          // Если миниатюр нет, создаем пустой массив для загрузки
          setMiniatures([]);
        }
      }
    } catch (err) {
      console.error('Error loading painting:', err);
      if (isMounted.current) {
        showAlert('Ошибка загрузки данных картины: ' + (err.response?.data?.message || err.message), 'danger');
      }
    }
  }, [id, fetchPaintingById, showAlert]);

  // Загружаем данные при монтировании
  useEffect(() => {
    isMounted.current = true;
    loadPaintingData();

    return () => {
      isMounted.current = false;
    };
  }, [loadPaintingData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Обработчик загрузки миниатюр
  const handleMiniatureUpload = (e) => {
    const files = Array.from(e.target.files);
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    
    files.forEach(file => {
      if (!allowedTypes.includes(file.type)) {
        showAlert('Допустимы только файлы JPG, JPEG и PNG!', 'danger');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        showAlert('Размер файла не должен превышать 5MB!', 'danger');
        return;
      }

      const newMiniature = {
        id: Date.now() + Math.random(),
        url: URL.createObjectURL(file),
        file: file
      };

      setNewMiniatures(prev => [...prev, newMiniature]);
    });

    // Сбрасываем значение input
    e.target.value = '';
  };

  // Удаление миниатюры
  const handleRemoveMiniature = (id, isNew = false) => {
    if (isNew) {
      setNewMiniatures(prev => prev.filter(item => item.id !== id));
    } else {
      setMiniatures(prev => prev.filter(item => item.id !== id));
    }
  };

  // Просмотр миниатюры
  const handleViewMiniature = (url) => {
    setSelectedImage(url);
    setShowImageModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || !id) return;
    
    setIsSubmitting(true);
    try {
      const formDataToSend = new FormData();
      
      // Добавляем текстовые данные
      Object.keys(formData).forEach(key => {
        formDataToSend.append(key, formData[key]);
      });

      // Добавляем новые миниатюры
      newMiniatures.forEach((miniature, index) => {
        if (miniature.file) {
          formDataToSend.append('miniatures', miniature.file);
        }
      });

      // Добавляем информацию о существующих миниатюрах (ID для удаления и т.д.)
      const existingMiniatures = miniatures.map(m => ({
        id: m.id,
        url: m.url
      }));
      formDataToSend.append('existingMiniatures', JSON.stringify(existingMiniatures));

      await updatePainting(id, formDataToSend);
      if (isMounted.current) {
        showAlert('Детальная информация о картине успешно обновлена!');
        // Обновляем данные после успешного сохранения
        await loadPaintingData();
        setNewMiniatures([]);
      }
    } catch (err) {
      console.error('Error updating painting:', err);
      if (isMounted.current) {
        showAlert('Ошибка при сохранении: ' + (err.response?.data?.message || err.message), 'danger');
      }
    } finally {
      if (isMounted.current) {
        setIsSubmitting(false);
      }
    }
  };

  const handleBack = () => {
    navigate('/admin/galeri');
  };

  if (loading && !currentPainting) {
    return (
      <Container className="my-4" style={{ marginTop: '100px', minHeight: '80vh' }}>
        <div className="text-center">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Загрузка...</span>
          </Spinner>
          <p>Загрузка информации о картине...</p>
        </div>
      </Container>
    );
  }

  if (error && !currentPainting) {
    return (
      <Container className="my-4" style={{ marginTop: '100px', minHeight: '80vh' }}>
        <Alert variant="danger">
          {error}
          <Button variant="outline-danger" className="ms-3" onClick={loadPaintingData}>
            Повторить попытку
          </Button>
          <Button variant="outline-secondary" className="ms-2" onClick={handleBack}>
            Вернуться к галерее
          </Button>
        </Alert>
      </Container>
    );
  }

  if (!currentPainting) {
    return (
      <Container className="my-4" style={{ marginTop: '100px', minHeight: '80vh' }}>
        <Alert variant="warning">
          Картина не найдена
          <Button variant="outline-warning" className="ms-3" onClick={handleBack}>
            Вернуться к галерее
          </Button>
        </Alert>
      </Container>
    );
  }

  const allMiniatures = [...miniatures, ...newMiniatures];

  return (
    <Container className="my-4" style={{paddingTop: "100px", marginTop: '100px', minHeight: '80vh' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <Button variant="outline-secondary" onClick={handleBack} className="me-3">
            ← Назад к галерее
          </Button>
          <h2 className="d-inline-block mb-0">Редактирование деталей картины</h2>
        </div>
      </div>

      {alert.show && (
        <Alert variant={alert.type} className="mt-3">
          {alert.message}
        </Alert>
      )}

      <Row>
        {/* Информация о связанной Galeri */}
        <Col md={4} className="mb-4">
          <Card>
            <Card.Header>
              <h5>Основная информация</h5>
            </Card.Header>
            <Card.Body>
              {currentPainting.galeri ? (
                <>
                  <p><strong>Название:</strong> {currentPainting.galeri.name}</p>
                  <p><strong>Артикул:</strong> {currentPainting.galeri.article}</p>
                  <p><strong>Цена:</strong> {currentPainting.galeri.price}</p>
                  <div className="text-center mt-3">
                    <img
                      src={currentPainting.galeri.img}
                      alt={currentPainting.galeri.name}
                      style={{
                        maxWidth: '100%',
                        maxHeight: '200px',
                        objectFit: 'contain'
                      }}
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                      }}
                    />
                  </div>
                </>
              ) : (
                <p className="text-muted">Информация о картине не найдена</p>
              )}
            </Card.Body>
          </Card>

          {/* Управление миниатюрами */}
          <Card className="mt-4">
            <Card.Header>
              <h5>Управление миниатюрами</h5>
            </Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Label>Добавить миниатюры</Form.Label>
                <Form.Control
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png"
                  onChange={handleMiniatureUpload}
                />
                <Form.Text className="text-muted">
                  Вы можете выбрать несколько файлов. Допустимые форматы: JPG, JPEG, PNG. Максимальный размер: 5MB
                </Form.Text>
              </Form.Group>

              {allMiniatures.length > 0 && (
                <div>
                  <h6>Миниатюры ({allMiniatures.length}):</h6>
                  <Row className="g-2 mt-2">
                    {allMiniatures.map((miniature, index) => (
                      <Col xs={4} key={miniature.id}>
                        <div className="position-relative">
                          <Image
                            src={miniature.url}
                            style={{
                              width: '100%',
                              height: '80px',
                              objectFit: 'cover',
                              borderRadius: '5px',
                              cursor: 'pointer'
                            }}
                            onClick={() => handleViewMiniature(miniature.url)}
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/100x80?text=Error';
                            }}
                          />
                          <Button
                            variant="danger"
                            size="sm"
                            className="position-absolute top-0 end-0"
                            style={{ transform: 'translate(50%, -50%)' }}
                            onClick={() => handleRemoveMiniature(miniature.id, index >= miniatures.length)}
                          >
                            ×
                          </Button>
                        </div>
                      </Col>
                    ))}
                  </Row>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Форма редактирования */}
        <Col md={8}>
          <Card>
            <Card.Header>
              <h5>Детальная информация о картине</h5>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Заголовок *</Form.Label>
                  <Form.Control
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Введите заголовок картины"
                    required
                  />
                  <Form.Text className="text-muted">
                    Основной заголовок, который будет отображаться на странице картины
                  </Form.Text>
                </Form.Group>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Год создания</Form.Label>
                      <Form.Control
                        type="text"
                        name="year"
                        value={formData.year}
                        onChange={handleChange}
                        placeholder="2024"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Размер</Form.Label>
                      <Form.Control
                        type="text"
                        name="size"
                        value={formData.size}
                        onChange={handleChange}
                        placeholder="50x70 см"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Материал</Form.Label>
                  <Form.Control
                    type="text"
                    name="material"
                    value={formData.material}
                    onChange={handleChange}
                    placeholder="Масло, холст"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Описание картины *</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={6}
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Подробное описание картины, техника исполнения, художественные особенности..."
                    required
                  />
                  <Form.Text className="text-muted">
                    Основное описание картины (до 15000 символов)
                  </Form.Text>
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>Дополнительная информация</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    name="details"
                    value={formData.details}
                    onChange={handleChange}
                    placeholder="Дополнительная информация о картине: история создания, вдохновение, технические детали..."
                  />
                  <Form.Text className="text-muted">
                    Дополнительные детали (до 2000 символов)
                  </Form.Text>
                </Form.Group>

                <div className="d-flex gap-3">
                  <Button 
                    variant="primary" 
                    type="submit" 
                    disabled={isSubmitting || loading}
                    style={{ minWidth: '160px' }}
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
                        Сохранение...
                      </>
                    ) : (
                      'Сохранить изменения'
                    )}
                  </Button>
                  <Button variant="outline-secondary" onClick={handleBack}>
                    Отмена
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>

          {/* Предпросмотр */}
          <Card className="mt-4">
            <Card.Header>
              <h5>Предпросмотр описания</h5>
            </Card.Header>
            <Card.Body>
              <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                <h6>Заголовок:</h6>
                <p className="mb-3">{formData.title || <em className="text-muted">Не указан</em>}</p>

                <h6>Описание:</h6>
                <p className="mb-3">{formData.description || <em className="text-muted">Не указано</em>}</p>

                <h6>Дополнительная информация:</h6>
                <p>{formData.details || <em className="text-muted">Не указана</em>}</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Модальное окно для просмотра изображения */}
      <Modal show={showImageModal} onHide={() => setShowImageModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>Просмотр миниатюры</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center">
          {selectedImage && (
            <Image
              src={selectedImage}
              style={{
                maxWidth: '100%',
                maxHeight: '70vh',
                objectFit: 'contain'
              }}
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/500x400?text=No+Image';
              }}
            />
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default AdminPaintingEditor;
