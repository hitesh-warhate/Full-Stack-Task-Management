import { createContext, useState, useEffect } from 'react';
import authService from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authState, setAuthState] = useState('loading');

  useEffect(() => {
    const initializeAuth = () => {
      const storedUser = authService.getCurrentUser();
      if (storedUser && storedUser.accessToken) {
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
    if (response.data?.requires2fa) {
      return response; // Caller handles 2FA step
    }
    setUser(response.data.data || response.data);
    setAuthState('authenticated');
    return response;
  };

  const verify2FALogin = async (userId, token) => {
    const response = await authService.verify2FALogin(userId, token);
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
    <AuthContext.Provider value={{ user, authState, login, verify2FALogin, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
