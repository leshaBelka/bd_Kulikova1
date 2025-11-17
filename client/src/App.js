// client/src/App.js
import React, { useContext, useEffect } from "react";
import { BrowserRouter } from "react-router-dom";
import AppRouter from "./components/Common/AppRouter";
import NavBar from "./components/Common/NavBar";
import Footer from "./components/Common/Footer";
import { Context } from "./context/Context";
import { CardsProvider } from "./context/CardsContext";
import { KaruselProvider } from "./context/KaruselContext";
import { GaleriProvider } from "./context/GaleriContext";
import { PaintingProvider } from "./context/PaintingContext";
import { observer } from "mobx-react-lite";
import { Spinner, Container } from "react-bootstrap";

const App = observer(() => {
    const { user } = useContext(Context);

    useEffect(() => {
        user.checkAuth();
    }, [user]);

    if (user.loading) {
        return (
            <Container className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">Загрузка...</span>
                </Spinner>
            </Container>
        );
    }

    return (
        <CardsProvider>
            <KaruselProvider>
                <GaleriProvider>
                    <PaintingProvider>
                        <BrowserRouter>
                            <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
                                <NavBar />
                                <main style={{ flex: 1 }}>
                                    <AppRouter />
                                </main>
                                <Footer />
                            </div>
                        </BrowserRouter>
                    </PaintingProvider>
                </GaleriProvider>
            </KaruselProvider>
        </CardsProvider>
    );
});

export default App;
