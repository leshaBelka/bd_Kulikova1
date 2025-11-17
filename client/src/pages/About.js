// client/src/pages/About.js
import React from "react";
import { Button, Container, Row, Col } from "react-bootstrap";
import NavBar from "../components/Common/NavBar";
import { CONTACT_ROUTER } from "../utils/consts";
import { useNavigate } from "react-router-dom";
import logoImage from "../assest/logo.jpg"; 
import backgroundImage from "../assest/Picsart2.jpg"; 
import CarouselAbout from "../components/About/CarouselAbout";
import CardsAbout from "../components/About/CardsAbout";

const About = () => {
    const navigate = useNavigate();
    
    const styles = {
        section: {
            marginTop: "4rem",
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            padding: "4rem 0",
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.8), rgba(0, 0, 0, 0.8)), url(${backgroundImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            backgroundAttachment: "fixed" 
        },
        box: {
            textAlign: "center",
        },
        image: {
            width: "100%",
            maxWidth: "20rem",
            height: "auto",
            aspectRatio: "1/1",
            borderRadius: "50%",
            border: "3px solid #f8f3f3",
            objectFit: "cover",
            marginBottom: "2rem"
        },
        title: {
            fontSize: "clamp(2rem, 5vw, 3rem)",
            marginBottom: "1.5rem",
            color: "#f6f1f1",
            fontWeight: "bold"
        },
        text: {
            fontSize: "clamp(1rem, 3vw, 1.3rem)",
            padding: "0 1rem",
            marginBottom: "2.5rem",
            lineHeight: "1.7",
            color: "#eee7e7"
        },
        button: {
            backgroundColor: "#39cf43",
            border: "3px solid #f8f3f3",
            borderRadius: "50px", 
            color: "#141313",
            padding: "12px 30px",
            fontSize: "1.2rem",
            fontWeight: "bold",
            minWidth: "200px",
            transition: "all 0.3s ease"
        }
    };

    return (
        <div >
            <NavBar />
            
            <section style={styles.section}>
                <Container>
                    <Row className="justify-content-center">
                        <Col xs={12} md={10} lg={8} xl={6}>
                            <div style={styles.box}>
                                <img 
                                    src={logoImage} 
                                    alt="Anya Kulikova Portrait" 
                                    style={styles.image}
                                    onError={(e) => {
                                        e.target.src = "https://via.placeholder.com/300x300?text=Anya+Kulikova";
                                    }}
                                />
                                <h1 style={styles.title}>Anya Kulikova</h1>
                                <p style={styles.text}>
                                    Hi! I'm Anya, a realism oil painting artist. I create nostalgic, story-driven artworks 
                                    available for purchase or commission. Worldwide shipping available. 
                                    Let's create something unique together!
                                </p>
                                <Button 
                                    style={styles.button}
                                    size="lg"
                                    onClick={() => navigate(CONTACT_ROUTER)}
                                    className="mb-3"
                                    onMouseEnter={(e) => {
                                        e.target.style.backgroundColor = "#2db836";
                                        e.target.style.transform = "scale(1.05)";
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.backgroundColor = "#39cf43";
                                        e.target.style.transform = "scale(1)";
                                    }}
                                >
                                    Contact Me
                                </Button>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </section>
            <CardsAbout />
            <CarouselAbout /> {/* Теперь карусель использует данные из контекста */}
        </div>
    );
};

export default About;
