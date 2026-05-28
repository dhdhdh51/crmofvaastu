import { createContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('vastu_token');
    localStorage.removeItem('vastu_user');
    setUser(null);
  }, []);

  // Fetch current user details on boot if token exists
  const checkTokenValidity = useCallback(async () => {
    const token = localStorage.getItem('vastu_token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await api.get('/auth/me');
      if (res.data && res.data.user) {
        setUser(res.data.user);
        localStorage.setItem('vastu_user', JSON.stringify(res.data.user));
      } else {
        logout();
      }
    } catch (err) {
      console.warn('Auto login verification failed:', err.message);
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    checkTokenValidity();

    // Listen to automatic 401 unauthorized intercepts in axios
    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener('vastu_unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('vastu_unauthorized', handleUnauthorized);
    };
  }, [checkTokenValidity, logout]);

  const login = async (employee_id, password) => {
    try {
      const res = await api.post('/auth/login', { employee_id, password });
      if (res.data && res.data.token) {
        localStorage.setItem('vastu_token', res.data.token);
        localStorage.setItem('vastu_user', JSON.stringify(res.data.user));
        setUser(res.data.user);
        return { success: true };
      }
      return { success: false, message: 'Invalid server response structure' };
    } catch (err) {
      const message = err.response?.data?.message || 'Login operational failure';
      return { success: false, message };
    }
  };

  const value = {
    user,
    loading,
    login,
    logout,
    isLoggedIn: !!user,
    refreshUser: checkTokenValidity
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
