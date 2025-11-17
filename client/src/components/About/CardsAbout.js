// client/src/components/About/CardsAbout.js
import React from 'react';
import { Card, Row, Col, Container, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useCards } from '../../context/CardsContext';

function CardsAbout() {
  const { cards, loading, error } = useCards();

  if (loading) {
    return (
      <Container fluid className="py-5">
        <Row className="justify-content-center">
          <Col className="text-center">
            <Spinner animation="border" role="status">
              <span className="visually-hidden">Загрузка...</span>
            </Spinner>
            <p>Загрузка карточек...</p>
          </Col>
        </Row>
      </Container>
    );
  }

  if (error) {
    return (
      <Container fluid className="py-5">
        <Row className="justify-content-center">
          <Col className="text-center">
            <Alert variant="danger">
              {error}
            </Alert>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container fluid className="py-5">
      <Row className="justify-content-center">
        {cards.map((card) => (
          <Col key={card.id} xs={12} sm={6} md={4} className="mb-4 d-flex justify-content-center">
            <Link 
              to={card.link} 
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <Card 
                style={{ 
                  width: '18rem', 
                  maxWidth: '100%', 
                  cursor: 'pointer', 
                  overflow: 'hidden'
                }} 
                className="shadow-sm"
              >
                <Card.Img 
                  variant="top"
                  src={card.img} 
                  style={{ 
                    height: '200px', 
                    objectFit: 'cover', 
                    transition: 'transform 0.3s'
                  }}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/286x200?text=Image+Not+Found';
                  }}
                />
                <Card.ImgOverlay className="d-flex flex-column justify-content-end p-0">
                  <div style={{
                    background: 'linear-gradient(transparent 0%, rgba(0,0,0,0.8) 100%)',
                    padding: '1rem',
                    textAlign: 'center'
                  }}>
                    <Card.Title style={{ 
                      color: "#ffffff", 
                      marginBottom: '0.5rem',
                      fontSize: '1.2rem',
                      textShadow: '1px 1px 2px rgba(0,0,0,0.8)'
                    }}>
                      {card.title}
                    </Card.Title>
                    <Card.Text style={{ 
                      color: "#f6f1f1ff", 
                      fontSize: '0.9rem',
                      margin: 0,
                      textShadow: '1px 1px 2px rgba(0,0,0,0.8)'
                    }}>
                      {card.text}
                    </Card.Text>
                  </div>
                </Card.ImgOverlay>
              </Card>
            </Link>
          </Col>
        ))}
      </Row>
    </Container>
  );
}

export default CardsAbout;
