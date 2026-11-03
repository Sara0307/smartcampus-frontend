import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { User } from '../../api/types';
import apiClient from '../../api/client';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(sessionStorage.getItem('auth_token'));

  useEffect(() => {
    const handleAuthExpired = () => {
      logout();
    };
    window.addEventListener('auth-expired', handleAuthExpired);
    return () => window.removeEventListener('auth-expired', handleAuthExpired);
  }, []);

  const login = (newToken: string, newUser: User) => {
    sessionStorage.setItem('auth_token', newToken);
    setToken(newToken);
    setUser(newUser);
  };

  async function logout() {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Ignored
    } finally {
      sessionStorage.removeItem('auth_token');
      setToken(null);
      setUser(null);
    }
  }

  const checkSession = async () => {
    if (!token) return;
    try {
      const { data } = await apiClient.get('/auth/me');
      setUser(data.user);
    } catch {
      logout();
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, checkSession, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
