// client/src/pages/Auth.js
import React, { useState, useContext } from "react";
import { Container, Form, Row, Card, Button, Alert } from "react-bootstrap";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { LOGIN_ROUTER, REGISTRATION_ROUTER, ABOUT_ROUTER} from "../utils/consts";
import { Context } from "../context/Context";
import { observer } from "mobx-react-lite";

const Auth = observer(() => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useContext(Context);
  const isLogin = location.pathname === LOGIN_ROUTER;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const click = async () => {
    try {
      if (!user) {
        setError('Системная ошибка: пользователь не инициализирован');
        return;
      }

      if (isLogin) {
        await user.login(email, password);
      } else {
        await user.registration(email, password);
      }
      navigate(ABOUT_ROUTER);
    } catch (e) {
      setError(e.response?.data?.message || 'Произошла ошибка');
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center"
      style={{ height: window.innerHeight - 54 }}
    >
      <Card style={{ width: 600 }} className="p-5">
        <h2 className="m-auto">{isLogin ? "Авторизация" : "Регистрация"}</h2>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form className="d-flex flex-column">
          <Form.Control
            className="mt-3"
            placeholder="Введите ваш email..."
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
          <Form.Control
            className="mt-3"
            type="password"
            placeholder="Введите ваш пароль..."
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          <Row className="d-flex justify-content-between mt-3 pl-3 pr-3">
            {isLogin ? (
              <div>
                Нет аккаунта? <NavLink to={REGISTRATION_ROUTER}>Зарегистрируйтесь...</NavLink>
              </div>
            ) : (
              <div>
                Есть аккаунт? <NavLink to={LOGIN_ROUTER}>Войдите.</NavLink>
              </div>
            )}
            <Button variant="outline-success" onClick={click}>
              {isLogin ? "Войти" : "Регистрация"}
            </Button>
          </Row>
        </Form>
      </Card>
    </Container>
  );
});

export default Auth;
