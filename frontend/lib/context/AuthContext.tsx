'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { jwtDecode } from 'jwt-decode';
import { authApi, UserResponse } from '../api/auth';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: UserResponse | null;
  role: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (tokenData: any) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const initializeAuth = async () => {
      const token = Cookies.get('access_token');
      if (token) {
        try {
          const decoded: any = jwtDecode(token);
          setRole(decoded.role || null);
          const userData = await authApi.getMe();
          setUser(userData);
        } catch (error) {
          console.error('Failed to initialize auth', error);
          Cookies.remove('access_token');
          Cookies.remove('refresh_token');
        }
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (tokenData: any) => {
    Cookies.set('access_token', tokenData.access_token);
    Cookies.set('refresh_token', tokenData.refresh_token);
    
    const decoded: any = jwtDecode(tokenData.access_token);
    setRole(decoded.role || null);
    
    const userData = await authApi.getMe();
    setUser(userData);

    // Redirect based on role
    if (decoded.role === 'admin') router.push('/admin');
    else if (decoded.role === 'officer') router.push('/officer');
    else router.push('/dashboard');
  };

  const logout = () => {
    Cookies.remove('access_token');
    Cookies.remove('refresh_token');
    setUser(null);
    setRole(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, role, isAuthenticated: !!user, isLoading, login, logout }}>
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
