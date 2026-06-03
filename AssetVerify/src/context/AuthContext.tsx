import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDatabase } from '../db/schema';

interface AuthContextType {
  user: string | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  login: async () => false,
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    restoreSession();
  }, []);

  async function restoreSession() {
    try {
      const savedUser = await AsyncStorage.getItem('current_user');
      if (savedUser) {
        setUser(savedUser);
      }
    } catch (e) {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }

  async function login(username: string, password: string): Promise<boolean> {
    try {
      const db = await getDatabase();
      const result = await db.getFirstAsync<{ username: string }>(
        'SELECT username FROM users WHERE username = ? AND password = ?',
        [username.trim(), password]
      );
      if (result) {
        setUser(result.username);
        await AsyncStorage.setItem('current_user', result.username);
        return true;
      }
      return false;
    } catch (e) {
      console.error('Login error:', e);
      return false;
    }
  }

  async function logout() {
    setUser(null);
    await AsyncStorage.removeItem('current_user');
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
