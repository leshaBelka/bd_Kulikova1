// client/src/pages/Contact.js
import React from 'react';
import { Container } from 'react-bootstrap';
import NavBar from '../components/Common/NavBar';

const Contact = () => {
    return (
        <div>
            <NavBar />
            <Container className="mt-5 pt-5">
                <h1>Contact</h1>
                <p>Contact information will be here</p>
            </Container>
        </div>
    );
};

export default Contact;