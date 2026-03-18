import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

useEffect(() => {
    // Проверяем наличие токена в куках перед вызовом fetchUser
    const checkToken = async () => {
      try {
        const response = await api.get('/auth/profile');
        if (response.data.success) {
          setUser(response.data.data.user);
        }
        setLoading(false);
      } catch (error) {
        setLoading(false);
      }
    };
    checkToken();
  }, []);


const login = async (login, password) => {
    try {
      const response = await api.post('/auth/login', { email: login, password });
      if (response.data.success) {
        // Закомментировано: больше не сохраняем токен в localStorage
        // localStorage.setItem('token', response.data.data.token);
        setUser(response.data.data.user);
        return { success: true };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      return { success: false, message: error.response?.data?.message || error.message };
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout', {}, { 
        withCredentials: true 
      });
      setUser(null);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || error.message };
    }
};

  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      if (response.data.success) {
        // Закомментировано: больше не сохраняем токен в localStorage
        // localStorage.setItem('token', response.data.data.token);
        setUser(response.data.data.user);
        return { success: true };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      return { success: false, message: error.response?.data?.message || error.message };
    }
  };

  const value = {
    user,
    loading,
    login,
    logout,
    register,
    setUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);