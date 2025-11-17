// client/src/pages/PaintingDetail.js
import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Container, 
  Row, 
  Col, 
  Button, 
  Form, 
  Accordion, 
  Card, 
  Spinner, 
  Alert,
  Modal,
  Image,
  Badge
} from 'react-bootstrap';
import NavBar from '../components/Common/NavBar';
import { $host } from '../utils/http';

const PaintingDetail = () => {
  const { id } = useParams();
  const [currentPainting, setCurrentPainting] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [showForm, setShowForm] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [showFullscreen, setShowFullscreen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Загрузка данных картины
  const loadPaintingDetail = useCallback(async () => {
    if (!id) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      const galeriId = id.replace('galeri-', '');
      console.log('Loading painting detail for ID:', galeriId);
      
      const response = await $host.get(`/api/galeri/${galeriId}/painting`);
      
      if (response.data) {
        console.log('Painting detail loaded:', response.data);
        const paintingDetail = {
          ...response.data,
          img: response.data.img ? `http://localhost:5000/${response.data.img}` : response.data.img
        };
        setCurrentPainting(paintingDetail);
      } else {
        console.log('No painting detail found for ID:', galeriId);
        setError('Картина не найдена');
      }
    } catch (err) {
      console.error('Ошибка загрузки детальной информации:', err);
      setError('Ошибка загрузки информации о картине: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  // Основной эффект загрузки данных
  useEffect(() => {
    loadPaintingDetail();
  }, [loadPaintingDetail]);

  // Создаем массив миниатюр
  const carouselItems = currentPainting ? Array.from({ length: 9 }, (_, index) => ({
    id: index,
    img: currentPainting.img,
    title: `${currentPainting?.name} - вид ${index + 1}`
  })) : [];

  const handleThumbnailClick = useCallback((index) => {
    setSelectedImageIndex(index);
  }, []);

  const handleMainImageClick = useCallback(() => {
    setShowFullscreen(true);
  }, []);

  const handleFullscreenClose = useCallback(() => {
    setShowFullscreen(false);
  }, []);

  const handlePrevImage = useCallback(() => {
    setSelectedImageIndex(prev => 
      prev === 0 ? carouselItems.length - 1 : prev - 1
    );
  }, [carouselItems.length]);

  const handleNextImage = useCallback(() => {
    setSelectedImageIndex(prev => 
      prev === carouselItems.length - 1 ? 0 : prev + 1
    );
  }, [carouselItems.length]);

  // Функция для обработки клавиш в полноэкранном режиме
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (showFullscreen) {
        if (e.key === 'ArrowLeft') {
          handlePrevImage();
        } else if (e.key === 'ArrowRight') {
          handleNextImage();
        } else if (e.key === 'Escape') {
          handleFullscreenClose();
        }
      }
    };

    if (showFullscreen) {
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showFullscreen, handlePrevImage, handleNextImage, handleFullscreenClose]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
    setSubmitStatus({ message: 'Сообщение отправлено успешно! Мы свяжемся с вами в ближайшее время.', type: 'success' });
    setFormData({ name: '', email: '', message: '' });
    setShowForm(false);
  };

  if (isLoading) {
    return (
      <div>
        <NavBar />
        <Container className="mt-4" style={{ minHeight: '80vh', paddingTop: '20px' }}>
          <div className="text-center py-5">
            <Spinner animation="border" role="status" variant="primary">
              <span className="visually-hidden">Загрузка...</span>
            </Spinner>
            <p className="mt-3">Загрузка информации о картине...</p>
          </div>
        </Container>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <NavBar />
        <Container className="mt-4" style={{ minHeight: '80vh', paddingTop: '20px' }}>
          <Alert variant="danger" className="text-center">
            <h5>Ошибка загрузки</h5>
            <p>{error}</p>
            <Button 
              variant="outline-danger" 
              onClick={() => window.location.reload()}
            >
              Обновить страницу
            </Button>
          </Alert>
        </Container>
      </div>
    );
  }

  if (!currentPainting) {
    return (
      <div>
        <NavBar />
        <Container className="mt-4" style={{ minHeight: '80vh', paddingTop: '20px' }}>
          <Alert variant="warning" className="text-center">
            <h5>Картина не найдена</h5>
            <p>Извините, запрашиваемая картина не существует или была удалена.</p>
          </Alert>
        </Container>
      </div>
    );
  }

  return (
    <div>
      <NavBar />
      <Container className="mt-3" style={{ minHeight: '80vh' }}>
        {/* Оповещения */}
        {submitStatus && (
          <Alert variant={submitStatus.type} className="mt-3">
            {submitStatus.message}
          </Alert>
        )}

        <Row className="g-3">
          {/* Миниатюры */}
          <Col xs={12} md={2} className="order-2 order-md-1">
            <div className="d-flex flex-md-column flex-row gap-2 overflow-auto pb-2">
              {carouselItems.map((item, index) => (
                <div 
                  key={item.id}
                  className={`thumbnail-container flex-shrink-0 ${selectedImageIndex === index ? 'active' : ''}`}
                  onClick={() => handleThumbnailClick(index)}
                  style={{
                    cursor: 'pointer',
                    border: selectedImageIndex === index ? '3px solid #007bff' : '2px solid #dee2e6',
                    borderRadius: '8px',
                    padding: '2px',
                    transition: 'all 0.3s ease',
                    width: '60px',
                    height: '60px'
                  }}
                >
                  <Image
                    src={item.img}
                    alt={item.title}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      borderRadius: '5px'
                    }}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/60x60?text=No+Image';
                    }}
                  />
                </div>
              ))}
            </div>
          </Col>

          {/* Главное изображение */}
          <Col xs={12} md={5} className="order-1 order-md-2">
            <Card className="h-100 shadow-sm">
              <Card.Body className="d-flex align-items-center justify-content-center p-3">
                <div 
                  className="main-image-container text-center"
                  onClick={handleMainImageClick}
                  style={{
                    cursor: 'pointer',
                    width: '100%'
                  }}
                >
                  <Image
                    src={carouselItems[selectedImageIndex]?.img}
                    alt={carouselItems[selectedImageIndex]?.title}
                    style={{
                      maxHeight: '400px',
                      width: 'auto',
                      maxWidth: '100%',
                      objectFit: 'contain',
                      borderRadius: '8px'
                    }}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/500x400?text=No+Image';
                    }}
                  />
                  <div className="mt-2 text-muted">
                    <small>
                      <i className="bi bi-zoom-in"></i> Нажмите для увеличения
                    </small>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>

          {/* Информация о картине */}
          <Col xs={12} md={5} className="order-3">
            <Card className="h-100 shadow-sm">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <h1 className="h3 mb-2">{currentPainting.name}</h1>
                    <h4 className="h6 text-muted mb-3">{currentPainting.title}</h4>
                  </div>
                  <Badge bg="success" className="fs-6">
                    {currentPainting.price}
                  </Badge>
                </div>
                
                {/* Основная информация */}
                <Row className="mb-4">
                  <Col xs={6} className="mb-2">
                    <strong>Год создания:</strong>
                    <p className="mb-1">{currentPainting.year || 'Не указан'}</p>
                  </Col>
                  <Col xs={6} className="mb-2">
                    <strong>Размер:</strong>
                    <p className="mb-1">{currentPainting.size || 'Не указан'}</p>
                  </Col>
                  <Col xs={6} className="mb-2">
                    <strong>Материал:</strong>
                    <p className="mb-1">{currentPainting.material || 'Не указан'}</p>
                  </Col>
                  <Col xs={6} className="mb-2">
                    <strong>Артикул:</strong>
                    <p className="mb-1 text-muted">{currentPainting.article}</p>
                  </Col>
                </Row>

                {/* Описание картины */}
                <Accordion defaultActiveKey="0" className="mb-3">
                  <Accordion.Item eventKey="0">
                    <Accordion.Header>Описание картины</Accordion.Header>
                    <Accordion.Body style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      {currentPainting.description || 'Описание отсутствует...'}
                    </Accordion.Body>
                  </Accordion.Item>
                </Accordion>

                {/* Кнопка обратной связи */}
                <div className="text-center mb-3">
                  <Button 
                    variant="primary" 
                    size="lg"
                    onClick={() => setShowForm(!showForm)}
                    className="w-100"
                  >
                    {showForm ? 'Скрыть форму' : 'Запросить информацию'}
                  </Button>
                </div>

                {/* Форма обратной связи */}
                {showForm && (
                  <Card className="mt-3 border-primary">
                    <Card.Body>
                      <h5 className="mb-3">Свяжитесь с нами</h5>
                      <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                          <Form.Label>Имя *</Form.Label>
                          <Form.Control
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            placeholder="Введите ваше имя"
                            size="lg"
                          />
                        </Form.Group>
                        
                        <Form.Group className="mb-3">
                          <Form.Label>Email *</Form.Label>
                          <Form.Control
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            placeholder="Введите ваш email"
                            size="lg"
                          />
                        </Form.Group>
                        
                        <Form.Group className="mb-3">
                          <Form.Label>Сообщение *</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={4}
                            name="message"
                            value={formData.message}
                            onChange={handleChange}
                            required
                            placeholder="Введите ваше сообщение..."
                            size="lg"
                          />
                        </Form.Group>
                        
                        <div className="d-grid">
                          <Button variant="success" type="submit" size="lg">
                            Отправить сообщение
                          </Button>
                        </div>
                      </Form>
                    </Card.Body>
                  </Card>
                )}

                {/* Дополнительная информация */}
                {currentPainting.details && (
                  <Accordion className="mt-3">
                    <Accordion.Item eventKey="1">
                      <Accordion.Header>Дополнительная информация</Accordion.Header>
                      <Accordion.Body style={{ maxHeight: '200px', overflowY: 'auto' }}>
                        {currentPainting.details}
                      </Accordion.Body>
                    </Accordion.Item>
                  </Accordion>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Модальное окно полноэкранного просмотра */}
      {showFullscreen && (
        <Modal 
          show={showFullscreen} 
          onHide={handleFullscreenClose} 
          size="xl" 
          centered
          fullscreen
        >
          <Modal.Header closeButton className="bg-dark text-white">
            <Modal.Title className="d-flex align-items-center">
              <span>{currentPainting?.name}</span>
              <Badge bg="light" text="dark" className="ms-2">
                {selectedImageIndex + 1} / {carouselItems.length}
              </Badge>
            </Modal.Title>
          </Modal.Header>
          <Modal.Body className="bg-dark p-0 d-flex align-items-center justify-content-center position-relative">
            {/* Кнопка "Назад" */}
            <Button
              variant="outline-light"
              onClick={handlePrevImage}
              style={{
                position: 'absolute',
                left: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 1000,
                width: '50px',
                height: '50px',
                borderRadius: '50%'
              }}
              className="d-flex align-items-center justify-content-center"
            >
              ‹
            </Button>

            {/* Главное изображение в полноэкранном режиме */}
            <div className="text-center" style={{ maxWidth: '90%', maxHeight: '90%' }}>
              <Image
                src={carouselItems[selectedImageIndex]?.img}
                alt={carouselItems[selectedImageIndex]?.title}
                style={{
                  maxHeight: '90vh',
                  maxWidth: '100%',
                  objectFit: 'contain'
                }}
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/800x600?text=No+Image';
                }}
              />
            </div>

            {/* Кнопка "Вперед" */}
            <Button
              variant="outline-light"
              onClick={handleNextImage}
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 1000,
                width: '50px',
                height: '50px',
                borderRadius: '50%'
              }}
              className="d-flex align-items-center justify-content-center"
            >
              ›
            </Button>

            {/* Индикатор текущего изображения для мобильных */}
            <div
              className="d-md-none"
              style={{
                position: 'absolute',
                bottom: '20px',
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'rgba(0,0,0,0.7)',
                color: 'white',
                padding: '8px 16px',
                borderRadius: '20px',
                zIndex: 1000
              }}
            >
              {selectedImageIndex + 1} / {carouselItems.length}
            </div>
          </Modal.Body>
          <Modal.Footer className="bg-dark text-white justify-content-center">
            <div className="d-flex gap-2 overflow-auto pb-2" style={{ maxWidth: '100%' }}>
              {carouselItems.map((item, index) => (
                <div 
                  key={item.id}
                  className={`thumbnail-fullscreen flex-shrink-0 ${selectedImageIndex === index ? 'active' : ''}`}
                  onClick={() => handleThumbnailClick(index)}
                  style={{
                    cursor: 'pointer',
                    border: selectedImageIndex === index ? '3px solid #007bff' : '2px solid #666',
                    borderRadius: '5px',
                    padding: '2px',
                    width: '30px',
                    height: '30px'
                  }}
                >
                  <Image
                    src={item.img}
                    alt={item.title}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      borderRadius: '3px'
                    }}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/60x60?text=No+Image';
                    }}
                  />
                </div>
              ))}
            </div>
          </Modal.Footer>
        </Modal>
      )}

      {/* Стили для адаптации */}
      <style>
        {`
          @media (max-width: 768px) {
            .thumbnail-container {
              width: 50px !important;
              height: 50px !important;
            }
            
            .main-image-container img {
              max-height: 300px !important;
            }
            
            .modal-body .btn {
              width: 40px !important;
              height: 40px !important;
              font-size: 16px;
            }
          }
          
          @media (max-width: 576px) {
            .container {
              padding-left: 10px;
              padding-right: 10px;
            }
            
            .thumbnail-container {
              width: 45px !important;
              height: 45px !important;
            }
            
            h1.h3 {
              font-size: 1.4rem;
            }
            
            .btn-lg {
              padding: 0.75rem 1rem;
              font-size: 1rem;
            }
          }
          
          @media (max-width: 360px) {
            .thumbnail-container {
              width: 40px !important;
              height: 40px !important;
            }
            
            .card-body {
              padding: 1rem;
            }
          }
          
          .thumbnail-container:hover {
            border-color: #007bff !important;
            transform: scale(1.05);
          }
          
          .thumbnail-fullscreen:hover {
            border-color: #007bff !important;
            transform: scale(1.05);
          }
          
          .accordion-button:not(.collapsed) {
            background-color: #007bff;
            color: white;
          }
        `}
      </style>
    </div>
  );
};

export default PaintingDetail;
