// client/src/pages/Commission.js
import React from 'react';
import { Container } from 'react-bootstrap';
import NavBar from '../components/Common/NavBar';

const Commission = () => {
    return (
        <div>
            <NavBar />
            <Container className="mt-5 pt-5">
                <h1>Commission</h1>
                <p>Commission information will be here</p>
            </Container>
        </div>
    );
};

export default Commission;
