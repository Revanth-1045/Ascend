import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { setAccessToken } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const res = await api.get('/notifications');
      setUnreadCount(res.data.unreadCount || 0);
    } catch {
      // Ignore notification fetch error when unauthenticated
    }
  }, []);

  const loadUser = useCallback(async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
      setCompany(res.data.company || null);
      fetchUnreadCount();
    } catch {
      setUser(null);
      setCompany(null);
      setAccessToken(null);
    } finally {
      setLoading(false);
    }
  }, [fetchUnreadCount]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    setAccessToken(res.data.accessToken);
    setUser(res.data.user);
    setCompany(res.data.company || null);
    fetchUnreadCount();
    return res.data;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    if (res.data.accessToken) {
      setAccessToken(res.data.accessToken);
      setUser(res.data.user);
      setCompany(res.data.company || null);
    }
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Proceed clearing local auth state regardless
    }
    setAccessToken(null);
    setUser(null);
    setCompany(null);
    setUnreadCount(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        company,
        setCompany,
        loading,
        unreadCount,
        setUnreadCount,
        fetchUnreadCount,
        login,
        register,
        logout,
        refreshUser: loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
