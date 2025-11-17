// client/src/components/Common/Footer.js
import React from 'react';
import { Container } from 'react-bootstrap';
import logoImage from "../../assest/logo.jpg";
import instagram from "../../icons8/icons8-instagram.svg";
import telegram from "../../icons8/icons8-telegram.svg";
import whatsapp from "../../icons8/icons8-whatsapp.svg";
import vkontakte from "../../icons8/icons8-vk.svg";
import youtube from "../../icons8/icons8-youtube.svg"

const Footer = () => {
  const styles = {
    footer: {
      background: "linear-gradient(rgba(0,0,0,.8), rgba(0,0,0,.8)), url(/img/Picsart1.jpg) center/cover",
      padding: "5rem 0",
      color: "#fff",
      textAlign: "center"
    },
    footerLogo: {
      width: "15rem",
      height: "15rem",
      borderRadius: "50%",
      marginBottom: "2rem",
      border: "2px solid #6c757d", 
      objectFit: "cover"
    },
    socialLinks: {
      display: "flex",
      justifyContent: "center",
      gap: "2rem",
      marginTop: "3rem"
    },
    socialIcon: {
      width: "4rem",
      height: "4rem",
      transition: "transform 0.3s"
    }
  };

  const handleMouseEnter = (e) => {
    e.target.style.transform = "translateY(-3px)";
  };

  const handleMouseLeave = (e) => {
    e.target.style.transform = "none";
  };

  return (
    <footer style={styles.footer}>
      <Container>
        <img 
          src={logoImage}
          style={styles.footerLogo} 
          alt="Anya Kulikova Logo"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/150x150?text=Logo';
          }}
        />
        <h3>Anya Kulikova</h3>
        <p>Oil Painting Artist</p>
        
        <address style={{ marginTop: "2rem" }}>
          <p>Phone: +7 918 054-18-53</p>
          <p>
            Email: {' '}
            <a href="mailto:kulikova.anne@gmail.com" style={{ color: "#fff", textDecoration: "none" }}>
              kulikova.anne@gmail.com
            </a>
          </p>
        </address>

        <div style={styles.socialLinks}>
          <a href="https://wa.me/79180541853" aria-label="WhatsApp">
            <img 
              src={whatsapp} 
              alt="WhatsApp"
              style={styles.socialIcon}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/40x40?text=WA';
              }}
            />
          </a>
          <a 
            href="https://www.instagram.com/anya_kulikova_art" 
            target="_blank" 
            rel="noopener noreferrer" 
            aria-label="Instagram"
          >
            <img 
              src={instagram} 
              alt="Instagram"
              style={styles.socialIcon}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/40x40?text=IG';
              }}
            />
          </a>
          <a 
            href="https://vk.com"
            target="_blank" 
            rel="noopener noreferrer" 
            aria-label="VKontakte"
          >
            <img 
              src={vkontakte} 
              alt="Vkontakte"
              style={styles.socialIcon}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/40x40?text=VK';
              }}
            />
          </a>
          <a 
            href="https://t.me/anya_kulikova" 
            target="_blank" 
            rel="noopener noreferrer" 
            aria-label="Telegram"
          >
            <img 
              src={telegram}
              alt="Telegram"
              style={styles.socialIcon}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/40x40?text=TG';
              }}
            />
          </a>
          <a 
            href="https://youtube.com" 
            target="_blank" 
            rel="noopener noreferrer" 
            aria-label="YouTube"
          >
            <img 
              src={youtube}
              alt="YouTube"
              style={styles.socialIcon}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/40x40?text=YT';
              }}
            />
          </a>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
