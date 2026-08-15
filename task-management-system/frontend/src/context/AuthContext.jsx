import { createContext, useState, useEffect } from 'react';
import authService from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authState, setAuthState] = useState('loading');

  useEffect(() => {
    const initializeAuth = () => {
      const storedUser = authService.getCurrentUser();
      if (storedUser && storedUser.token) {
        setUser(storedUser);
        setAuthState('authenticated');
      } else {
        authService.logout();
        setUser(null);
        setAuthState('unauthenticated');
      }
    };
    
    initializeAuth();
  }, []);

  const login = async (userData) => {
    const response = await authService.login(userData);
    setUser(response.data.data || response.data);
    setAuthState('authenticated');
    return response;
  };

  const register = async (userData) => {
    const response = await authService.register(userData);
    // User must log in manually, so we don't set user state here
    return response;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setAuthState('unauthenticated');
  };

  return (
    <AuthContext.Provider value={{ user, authState, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
