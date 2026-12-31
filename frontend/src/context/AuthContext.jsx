import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { TOKEN_STORAGE_KEY } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY) || sessionStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setUser(null);
      setUnreadNotifications(0);
      setLoading(false);
      return null;
    }
    try {
      const res = await api.get('/auth/me.php');
      const data = res.data.data;
      setUser(data.user);
      setUnreadNotifications(data.unread_notifications || 0);
      return data.user;
    } catch {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      setUser(null);
      setUnreadNotifications(0);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = async (email, password, role = '') => {
    const res = await api.post('/auth/login.php', { email, password, role });
    const { token, user: loggedInUser } = res.data.data;
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    setUser(loggedInUser);
    await refreshMe();
    return loggedInUser;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register.php', payload);
    const { token, user: newUser } = res.data.data;
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    setUser(newUser);
    await refreshMe();
    return newUser;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout.php');
    } catch {
      // Ignore network error during logout cleanup
    }
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
    setUnreadNotifications(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        unreadNotifications,
        setUnreadNotifications,
        refreshMe,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
