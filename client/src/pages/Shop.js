// client/src/pages/Shop.js
import React from 'react';
import { Container, Row, Col, Card, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import NavBar from '../components/Common/NavBar';
import { useGaleri } from '../context/GaleriContext';

const Shop = () => {
  const { galeris, loading, error } = useGaleri();

  if (loading) {
    return (
      <div>
        <NavBar />
        <Container className="mt-5 pt-5" style={{ marginTop: '100px', minHeight: '80vh' }}>
          <div className="text-center">
            <Spinner animation="border" role="status">
              <span className="visually-hidden">Загрузка...</span>
            </Spinner>
            <p>Загрузка галереи...</p>
          </div>
        </Container>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <NavBar />
        <Container className="mt-5 pt-5" style={{ marginTop: '100px', minHeight: '80vh' }}>
          <Alert variant="danger">
            {error}
          </Alert>
        </Container>
      </div>
    );
  }

  return (
    <div>
      <NavBar />
      <Container className="mt-5 pt-5" style={{ marginTop: '100px', minHeight: '80vh' }}>
        

        {galeris.length > 0 ? (
          <Row>
            {galeris.map((galeri) => (
              <Col key={galeri.id} xs={12} sm={6} md={4} lg={3} className="mb-4">
                <Link 
                  to={`/painting/galeri-${galeri.id}`}
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  <Card className="h-100 shadow-sm">
                    <Card.Img 
                      variant="top"
                      src={galeri.img} 
                      style={{ 
                        height: '200px', 
                        objectFit: 'cover',
                        transition: 'transform 0.3s'
                      }}
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.transform = 'scale(1.05)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.transform = 'scale(1)';
                      }}
                    />
                    <Card.Body className="d-flex flex-column">
                      <Card.Title className="flex-grow-0">{galeri.name}</Card.Title>
                      <Card.Text className="flex-grow-0">
                        <small className="text-muted">Артикул: {galeri.article}</small>
                      </Card.Text>
                      <Card.Text className="flex-grow-0">
                        <strong className="text-primary">{galeri.price}</strong>
                      </Card.Text>
                    </Card.Body>
                  </Card>
                </Link>
              </Col>
            ))}
          </Row>
        ) : (
          <div className="text-center text-muted py-5">
            <h4>Магазин пуст</h4>
            <p>В данный момент картины отсутствуют в магазине</p>
          </div>
        )}
      </Container>
    </div>
  );
};

export default Shop;
