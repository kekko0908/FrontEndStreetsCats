// src/contexts/AuthContext.tsx
import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthContextType } from '../types';
import { sanitizeText } from '../utils/security';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('streetcats_user');
    const storedToken = localStorage.getItem('streetcats_token');

    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('streetcats_user');
        localStorage.removeItem('streetcats_token');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const res = await fetch('http://localhost:3000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) throw new Error('Login fallito');

      const { user, accessToken } = await res.json(); // expects { user, accessToken }

      setUser(user);
      localStorage.setItem('streetcats_user', JSON.stringify(user));
      localStorage.setItem('streetcats_token', accessToken);

      return true;
    } catch (err) {
      console.error('Login error:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (username: string, email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const res = await fetch('http://localhost:3000/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: sanitizeText(username),
          email: email.toLowerCase().trim(),
          password,
        }),
      });

      if (!res.ok) throw new Error('Registrazione fallita');

      const { user, accessToken } = await res.json(); // expects { user, accessToken }

      setUser(user);
      localStorage.setItem('streetcats_user', JSON.stringify(user));
      localStorage.setItem('streetcats_token', accessToken);

      return true;
    } catch (err) {
      console.error('Register error:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('streetcats_user');
    localStorage.removeItem('streetcats_token');
    sessionStorage.clear();
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export { AuthContext };
