// client/src/components/Common/NavBar.js
import React, { useContext, useState } from "react";
import { useNavigate, Link } from 'react-router-dom';
import { 
  Navbar, 
  Nav, 
  Button, 
  Container,
  Offcanvas
} from 'react-bootstrap';
import { 
  ABOUT_ROUTER, 
  SHOP_ROUTER, 
  COMMISSION_ROUTER, 
  HOW_TO_ORDER_ROUTER, 
  CONTACT_ROUTER, 
  ADMIN_ROUTER,
  LOGIN_ROUTER 
} from "../../utils/consts";
import { Context } from "../../context/Context";

const CustomNavBar = () => {
    const navigate = useNavigate();
    const { user } = useContext(Context);
    const [showOffcanvas, setShowOffcanvas] = useState(false);

    const handleAuthClick = () => {
        if (user && user.isAuth) {
            navigate(ADMIN_ROUTER);
        } else {
            navigate(LOGIN_ROUTER);
        }
        setShowOffcanvas(false);
    };

    const handleLogout = () => {
        user.logout();
        navigate(ABOUT_ROUTER);
        setShowOffcanvas(false);
    };

    const handleNavClick = () => {
        setShowOffcanvas(false);
    };

    return (
        <>
            <Navbar 
                bg="dark" 
                variant="dark" 
                expand="lg" 
                fixed="top"
                style={{ 
                    padding: '0.5rem 1rem',
                    minHeight: '70px'
                }}
            >
                <Container fluid>
                    {/* Бренд/логотип */}
                    <Navbar.Brand 
                        as={Link} 
                        to={ABOUT_ROUTER}
                        style={{ 
                            fontSize: '1.5rem',
                            fontWeight: 'bold'
                        }}
                    >
                        Anya Kulikova
                    </Navbar.Brand>

                    {/* Кнопка для мобильного меню */}
                    <Navbar.Toggle 
                        aria-controls="offcanvasNavbar"
                        onClick={() => setShowOffcanvas(true)}
                    />

                    {/* Десктопное меню */}
                    <Navbar.Collapse id="navbar-nav">
                        <Nav className="mx-auto" style={{ gap: '1.5rem' }}>
                            <Nav.Link 
                                as={Link} 
                                to={ABOUT_ROUTER}
                                style={{ 
                                    fontSize: '1.1rem',
                                    color: '#fff',
                                    padding: '0.5rem 1rem'
                                }}
                            >
                                About
                            </Nav.Link>
                            <Nav.Link 
                                as={Link} 
                                to={SHOP_ROUTER}
                                style={{ 
                                    fontSize: '1.1rem',
                                    color: '#fff',
                                    padding: '0.5rem 1rem'
                                }}
                            >
                                Shop
                            </Nav.Link>
                            <Nav.Link 
                                as={Link} 
                                to={COMMISSION_ROUTER}
                                style={{ 
                                    fontSize: '1.1rem',
                                    color: '#fff',
                                    padding: '0.5rem 1rem'
                                }}
                            >
                                Commission
                            </Nav.Link>
                            <Nav.Link 
                                as={Link} 
                                to={HOW_TO_ORDER_ROUTER}
                                style={{ 
                                    fontSize: '1.1rem',
                                    color: '#fff',
                                    padding: '0.5rem 1rem'
                                }}
                            >
                                How to Order
                            </Nav.Link>
                            <Nav.Link 
                                as={Link} 
                                to={CONTACT_ROUTER}
                                style={{ 
                                    fontSize: '1.1rem',
                                    color: '#fff',
                                    padding: '0.5rem 1rem'
                                }}
                            >
                                Contact
                            </Nav.Link>
                        </Nav>

                        {/* Кнопки авторизации */}
                        <Nav>
                            {user && user.isAuth ? (
                                <div className="d-flex align-items-center gap-2 flex-wrap">
                                    <span 
                                        className="text-white me-3 d-none d-md-block"
                                        style={{ fontSize: '0.9rem' }}
                                    >
                                        {user.user.email} ({user.user.role})
                                    </span>
                                    <Button 
                                        variant="outline-light"
                                        onClick={handleAuthClick}
                                        size="sm"
                                        className="mb-1"
                                    >
                                        Админ
                                    </Button>
                                    <Button 
                                        variant="outline-warning"
                                        onClick={handleLogout}
                                        size="sm"
                                        className="mb-1"
                                    >
                                        Выйти
                                    </Button>
                                </div>
                            ) : (
                                <Button 
                                    variant="outline-light"
                                    onClick={handleAuthClick}
                                    size="sm"
                                >
                                    Войти
                                </Button>
                            )}
                        </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>

            {/* Мобильное меню */}
            <Offcanvas 
                show={showOffcanvas} 
                onHide={() => setShowOffcanvas(false)}
                placement="end"
                style={{ backgroundColor: '#343a40', color: 'white' }}
            >
                <Offcanvas.Header closeButton closeVariant="white">
                    <Offcanvas.Title>Меню</Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                    <Nav className="flex-column gap-3">
                        <Nav.Link 
                            as={Link} 
                            to={ABOUT_ROUTER}
                            onClick={handleNavClick}
                            style={{ color: '#fff', fontSize: '1.2rem' }}
                        >
                            About
                        </Nav.Link>
                        <Nav.Link 
                            as={Link} 
                            to={SHOP_ROUTER}
                            onClick={handleNavClick}
                            style={{ color: '#fff', fontSize: '1.2rem' }}
                        >
                            Shop
                        </Nav.Link>
                        <Nav.Link 
                            as={Link} 
                            to={COMMISSION_ROUTER}
                            onClick={handleNavClick}
                            style={{ color: '#fff', fontSize: '1.2rem' }}
                        >
                            Commission
                        </Nav.Link>
                        <Nav.Link 
                            as={Link} 
                            to={HOW_TO_ORDER_ROUTER}
                            onClick={handleNavClick}
                            style={{ color: '#fff', fontSize: '1.2rem' }}
                        >
                            How to Order
                        </Nav.Link>
                        <Nav.Link 
                            as={Link} 
                            to={CONTACT_ROUTER}
                            onClick={handleNavClick}
                            style={{ color: '#fff', fontSize: '1.2rem' }}
                        >
                            Contact
                        </Nav.Link>

                        {/* Информация пользователя в мобильном меню */}
                        {user && user.isAuth && (
                            <div className="mt-4 p-3 bg-dark rounded">
                                <p className="mb-2 text-white">
                                    <strong>Пользователь:</strong><br />
                                    {user.user.email}<br />
                                    <small>({user.user.role})</small>
                                </p>
                                <div className="d-grid gap-2">
                                    <Button 
                                        variant="outline-light"
                                        onClick={handleAuthClick}
                                        size="sm"
                                    >
                                        Админ панель
                                    </Button>
                                    <Button 
                                        variant="outline-warning"
                                        onClick={handleLogout}
                                        size="sm"
                                    >
                                        Выйти
                                    </Button>
                                </div>
                            </div>
                        )}

                        {!user?.isAuth && (
                            <div className="mt-4">
                                <Button 
                                    variant="outline-light"
                                    onClick={handleAuthClick}
                                    size="lg"
                                    className="w-100"
                                >
                                    Войти
                                </Button>
                            </div>
                        )}
                    </Nav>
                </Offcanvas.Body>
            </Offcanvas>

        </>
    );
};

export default CustomNavBar;