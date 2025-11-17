// client/src/pages/HowToOrder.js
import React from 'react';
import { Container } from 'react-bootstrap';
import NavBar from '../components/Common/NavBar';

const HowToOrder = () => {
    return (
        <div>
            <NavBar />
            <Container className="mt-5 pt-5">
                <h1>How to Order</h1>
                <p>Order instructions will be here</p>
            </Container>
        </div>
    );
};

export default HowToOrder;
