import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@/types';

interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('jh_user');
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    // Map backend 'ward' to frontend 'wardNumber' if needed
    if (parsed.ward && !parsed.wardNumber) parsed.wardNumber = parsed.ward;
    return parsed;
  });

  const login = (userData: any) => {
    // Map backend 'ward' to frontend 'wardNumber' if needed
    if (userData.ward && !userData.wardNumber) userData.wardNumber = userData.ward;
    setUser(userData);
    localStorage.setItem('jh_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('jh_user');
  };

  // Sync user state with localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('jh_user');
    if (stored && !user) {
      const parsed = JSON.parse(stored);
      if (parsed.ward && !parsed.wardNumber) parsed.wardNumber = parsed.ward;
      setUser(parsed);
    }
  }, []);

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};