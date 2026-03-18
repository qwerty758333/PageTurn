import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, setAuthToken } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('pageTurnAuth');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setUser(parsed.user);
        setAuthToken(parsed.accessToken);
      } catch {
        localStorage.removeItem('pageTurnAuth');
      }
    }
    setLoading(false);
  }, []);

  const login = async ({ email, password }) => {
    const resp = await api.post('/auth/login', { email, password });
    const { accessToken, refreshToken, user } = resp.data;
    localStorage.setItem('pageTurnAuth', JSON.stringify({ accessToken, refreshToken, user }));
    setAuthToken(accessToken);
    setUser(user);
    return user;
  };

  const register = async ({ email, password, name }) => {
    const resp = await api.post('/auth/register', { email, password, name });
    const { accessToken, refreshToken, user } = resp.data;
    localStorage.setItem('pageTurnAuth', JSON.stringify({ accessToken, refreshToken, user }));
    setAuthToken(accessToken);
    setUser(user);
    return user;
  };

  const logout = async () => {
    const stored = localStorage.getItem('pageTurnAuth');
    if (stored) {
      const { refreshToken } = JSON.parse(stored);
      await api.post('/auth/logout', { refreshToken }).catch(() => {});
    }
    localStorage.removeItem('pageTurnAuth');
    setAuthToken(null);
    setUser(null);
  };

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
