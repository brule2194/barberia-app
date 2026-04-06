import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../config';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredSession();
  }, []);

  const loadStoredSession = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('token');
      const storedRefreshToken = await AsyncStorage.getItem('refreshToken');
      const storedUser = await AsyncStorage.getItem('user');
      
      if (storedToken && storedUser) {
        setToken(storedToken);
        setRefreshToken(storedRefreshToken);
        setUser(JSON.parse(storedUser));
        axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      }
    } catch (e) {
      console.error('Error loading session', e);
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    const params = new URLSearchParams();
    params.append('username', username);
    params.append('password', password);

    const response = await axios.post(`${BASE_URL}/login`, params, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });

    const { access_token, refresh_token } = response.data;
    
    // Obtener perfil
    axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
    const userRes = await axios.get(`${BASE_URL}/users/me`);
    const userData = userRes.data;

    setToken(access_token);
    setRefreshToken(refresh_token);
    setUser(userData);

    await AsyncStorage.setItem('token', access_token);
    await AsyncStorage.setItem('refreshToken', refresh_token);
    await AsyncStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = async () => {
    setToken(null);
    setRefreshToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
    await AsyncStorage.clear();
  };

  const refreshSession = async () => {
    if (!refreshToken) return logout();
    try {
      const response = await axios.post(`${BASE_URL}/refresh?refresh_token=${refreshToken}`);
      const { access_token, refresh_token: newRefresh } = response.data;
      
      setToken(access_token);
      setRefreshToken(newRefresh);
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      
      await AsyncStorage.setItem('token', access_token);
      await AsyncStorage.setItem('refreshToken', newRefresh);
    } catch (e) {
      logout();
    }
  };

  // Interceptor para manejar 401 y refrescar
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          await refreshSession();
          originalRequest.headers['Authorization'] = `Bearer ${axios.defaults.headers.common['Authorization']}`;
          return axios(originalRequest);
        }
        return Promise.reject(error);
      }
    );
    return () => axios.interceptors.response.eject(interceptor);
  }, [refreshToken]);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
