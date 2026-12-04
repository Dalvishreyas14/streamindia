import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import api from '../lib/api';
import type { User } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true, login: async () => {}, register: async () => {}, logout: async () => {}, refreshUser: async () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      if (data.success) setUser(data.data);
      else setUser(null);
    } catch { setUser(null); }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) { refreshUser().finally(() => setLoading(false)); }
    else { setLoading(false); }
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password });
    if (data.success) { localStorage.setItem('accessToken', data.data.accessToken); setUser(data.data.user); }
    else throw new Error(data.error?.message || 'Login failed');
  };

  const register = async (body: any) => {
    const { data } = await api.post('/auth/register', body);
    if (data.success) { localStorage.setItem('accessToken', data.data.accessToken); setUser(data.data.user); }
    else throw new Error(data.error?.message || 'Registration failed');
  };

  const logout = async () => {
    try { await api.post('/auth/logout'); } catch {}
    localStorage.removeItem('accessToken');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
