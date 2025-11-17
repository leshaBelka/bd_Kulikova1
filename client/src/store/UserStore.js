// client/src/store/UserStore.js
import { makeAutoObservable } from "mobx";
import { $host, $authHost } from "../utils/http";
import { jwtDecode } from "jwt-decode";

export default class UserStore {
  constructor() {
    this._isAuth = false;
    this._user = {};
    this._loading = false;
    makeAutoObservable(this);
  }

  setIsAuth(bool) {
    this._isAuth = bool;
  }

  setUser(user) {
    this._user = user;
  }

  setLoading(bool) {
    this._loading = bool;
  }

  get isAuth() {
    return this._isAuth;
  }

  get user() {
    return this._user;
  }

  get loading() {
    return this._loading;
  }

  async login(email, password) {
    try {
      this.setLoading(true);
      const response = await $host.post('/api/user/login', { email, password });
      localStorage.setItem('token', response.data.token);
      this.setIsAuth(true);
      this.setUser(jwtDecode(response.data.token));
      return response;
    } catch (e) {
      console.error('Login error:', e.response?.data?.message);
      throw e;
    } finally {
      this.setLoading(false);
    }
  }

  async registration(email, password) {
    try {
      this.setLoading(true);
      const response = await $host.post('/api/user/registration', { email, password });
      localStorage.setItem('token', response.data.token);
      this.setIsAuth(true);
      this.setUser(jwtDecode(response.data.token));
      return response;
    } catch (e) {
      console.error('Registration error:', e.response?.data?.message);
      throw e;
    } finally {
      this.setLoading(false);
    }
  }

  async checkAuth() {
    try {
      this.setLoading(true);
      const token = localStorage.getItem('token');
      if (token) {
        const response = await $authHost.get('/api/user/auth');
        localStorage.setItem('token', response.data.token);
        this.setIsAuth(true);
        this.setUser(jwtDecode(response.data.token));
      }
    } catch (e) {
      console.error('Auth check error:', e.response?.data?.message);
      localStorage.removeItem('token');
      this.setIsAuth(false);
      this.setUser({});
    } finally {
      this.setLoading(false);
    }
  }

  logout() {
    localStorage.removeItem('token');
    this.setIsAuth(false);
    this.setUser({});
  }
}
