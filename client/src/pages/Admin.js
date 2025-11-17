// client/src/pages/Admin.js
import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import NavBar from '../components/Common/NavBar';
import { useNavigate } from 'react-router-dom';

const Admin = () => {
    const navigate = useNavigate();

    const adminCards = [
        {
            title: 'Редактирование карточек',
            description: 'Управление карточками на главной странице',
            path: '/admin/cards',
            variant: 'primary'
        },
        {
            title: 'Редактирование карусели',
            description: 'Управление элементами карусели на главной странице',
            path: '/admin/karusel',
            variant: 'info'
        },
        {
            title: 'Управление магазином',
            description: 'Добавление и редактирование картин в магазине',
            path: '/admin/galeri',
            variant: 'success'
        }
    ];

    return (
        <div>
            <NavBar />
            <Container className="mt-4 pt-5" style={{ minHeight: '80vh' }}>
                <div className="text-center mb-5">
                    <h1 className="display-5 fw-bold">Панель администратора</h1>
                    <p className="lead text-muted">
                        Управление контентом сайта Anya Kulikova
                    </p>
                </div>

                <Row className="g-4 justify-content-center">
                    {adminCards.map((card, index) => (
                        <Col key={index} xs={12} md={6} lg={4}>
                            <Card className="h-100 shadow-sm border-0">
                                <Card.Body className="d-flex flex-column">
                                    <div className="mb-3">
                                        <div 
                                            className={`bg-${card.variant} bg-opacity-10 rounded p-3 mb-3`}
                                            style={{ width: '60px', height: '60px' }}
                                        >
                                            <i className={`bi bi-tools text-${card.variant} fs-4`}></i>
                                        </div>
                                        <Card.Title className="h5">{card.title}</Card.Title>
                                        <Card.Text className="text-muted">
                                            {card.description}
                                        </Card.Text>
                                    </div>
                                    <div className="mt-auto">
                                        <Button 
                                            variant={card.variant}
                                            onClick={() => navigate(card.path)}
                                            size="lg"
                                            className="w-100"
                                        >
                                            Перейти к редактированию
                                        </Button>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>

                {/* Дополнительная информация */}
                <Row className="mt-5">
                    <Col xs={12}>
                        <Card className="bg-light border-0">
                            <Card.Body className="text-center">
                                <h5 className="mb-3">Быстрые подсказки</h5>
                                <Row className="g-3">
                                    <Col xs={12} md={4}>
                                        <div className="d-flex align-items-center justify-content-center">
                                            <i className="bi bi-image text-primary me-2"></i>
                                            <small>Загружайте изображения в формате JPG, PNG</small>
                                        </div>
                                    </Col>
                                    <Col xs={12} md={4}>
                                        <div className="d-flex align-items-center justify-content-center">
                                            <i className="bi bi-shield-check text-success me-2"></i>
                                            <small>Максимальный размер файла: 5MB</small>
                                        </div>
                                    </Col>
                                    <Col xs={12} md={4}>
                                        <div className="d-flex align-items-center justify-content-center">
                                            <i className="bi bi-phone text-info me-2"></i>
                                            <small>Интерфейс адаптирован для мобильных</small>
                                        </div>
                                    </Col>
                                </Row>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default Admin;
