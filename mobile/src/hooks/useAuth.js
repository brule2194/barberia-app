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

  // Sincronizar Axios con el token cada vez que cambie
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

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
    
    // Obtener perfil inmediatamente con el nuevo token
    const userRes = await axios.get(`${BASE_URL}/users/me`, {
      headers: { 'Authorization': `Bearer ${access_token}` }
    });
    const userData = userRes.data;

    await AsyncStorage.setItem('token', access_token);
    await AsyncStorage.setItem('refreshToken', refresh_token);
    await AsyncStorage.setItem('user', JSON.stringify(userData));

    setToken(access_token);
    setRefreshToken(refresh_token);
    setUser(userData);
  };

  const logout = async () => {
    try {
      if (token) {
        await axios.post(`${BASE_URL}/logout`);
      }
    } catch (e) {
      console.log('Error logging out from server', e);
    }
    setToken(null);
    setRefreshToken(null);
    setUser(null);
    await AsyncStorage.clear();
  };

  const refreshSession = async () => {
    if (!refreshToken) {
      logout();
      return null;
    }
    try {
      const response = await axios.post(`${BASE_URL}/refresh?refresh_token=${refreshToken}`);
      const { access_token, refresh_token: newRefresh } = response.data;
      
      await AsyncStorage.setItem('token', access_token);
      await AsyncStorage.setItem('refreshToken', newRefresh);
      
      setToken(access_token);
      setRefreshToken(newRefresh);
      
      return access_token;
    } catch (e) {
      logout();
      return null;
    }
  };

  // Interceptor para manejar 401/403 y refrescar
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        
        // Si el error es 401 y no hemos reintentado aún
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          const newToken = await refreshSession();
          if (newToken) {
            originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
            return axios(originalRequest);
          }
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
