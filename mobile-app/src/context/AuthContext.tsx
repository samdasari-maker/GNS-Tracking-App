import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { storage } from '@/services/storage';
import { getSocket } from '@/services/socket';

const API_URL = 'http://localhost:3000/api/auth';

interface User {
  id: number;
  username: string;
  displayName: string;
  deviceId: string | null;
  role: string;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<string | null>;
  register: (username: string, password: string, displayName?: string) => Promise<string | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const saved = await storage.getItem('auth_token');
      const savedUser = await storage.getItem('auth_user');
      if (saved && savedUser) {
        setToken(saved);
        setUser(JSON.parse(savedUser));
      }
      setLoading(false);
    })();
  }, []);

  const login = useCallback(async (username: string, password: string): Promise<string | null> => {
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        const err = await res.json();
        return err.error || 'Login failed';
      }
      const data = await res.json();
      setToken(data.token);
      setUser(data.user);
      await storage.setItem('auth_token', data.token);
      await storage.setItem('auth_user', JSON.stringify(data.user));
      getSocket().connect();
      return null;
    } catch {
      return 'Connection failed';
    }
  }, []);

  const register = useCallback(async (username: string, password: string, displayName?: string): Promise<string | null> => {
    try {
      const res = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, displayName }),
      });
      if (!res.ok) {
        const err = await res.json();
        return err.error || 'Registration failed';
      }
      const data = await res.json();
      setToken(data.token);
      setUser(data.user);
      await storage.setItem('auth_token', data.token);
      await storage.setItem('auth_user', JSON.stringify(data.user));
      return null;
    } catch {
      return 'Connection failed';
    }
  }, []);

  const logout = useCallback(async () => {
    setToken(null);
    setUser(null);
    await storage.removeItem('auth_token');
    await storage.removeItem('auth_user');
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
