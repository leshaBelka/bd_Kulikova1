// client/src/components/About/CarouselAbout.js
import React from 'react';
import { Carousel, Container } from 'react-bootstrap';
import { useKarusel } from '../../context/KaruselContext';
import { Alert } from 'react-bootstrap'; // Убрали Spinner

function CarouselAbout() {
  const { karusels, loading, error } = useKarusel();

  if (loading) {
    return (
      <Container fluid className="px-0">
        <div className="text-center py-5">Загрузка карусели...</div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container fluid className="px-0">
        <Alert variant="danger" className="text-center">
          {error}
        </Alert>
      </Container>
    );
  }

  if (karusels.length === 0) {
    return null; // Не показываем карусель если нет элементов
  }

  return (
    <Container fluid className="px-0">
      <Carousel className="mb-4">
        {karusels.map((karusel, index) => (
          <Carousel.Item key={karusel.id}>
            <div 
              style={{ 
                height: '80vh',
                minHeight: '300px',
                background: `url(${karusel.img}) center/cover no-repeat`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                
              }}
              onError={(e) => {
                e.target.style.background = '#6c757d';
              }}
            >
              <div style={{ 
                color: '#fff', 
                textAlign: 'center',
                textShadow: '1px 1px 2px rgba(0,0,0,1)'
              }}>
                <h3 style={{paddingTop: "15rem"}}>{karusel.name}</h3>
                <p>{karusel.title}</p>
              </div>
            </div>
          </Carousel.Item>
        ))}
      </Carousel>
    </Container>
  );
}

export default CarouselAbout;
