import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  getToken,
  getStoredUser,
  setToken,
  setStoredUser,
  clearAuthSession,
  loginUser as apiLogin,
  registerUser as apiRegister,
  fetchCurrentUser as apiFetchUser,
} from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser());
  const [token, setAuthToken] = useState(getToken());
  const [isLoading, setIsLoading] = useState(true);

  // On mount, verify existing token with backend /api/auth/me
  useEffect(() => {
    async function initAuth() {
      const existingToken = getToken();
      if (!existingToken) {
        setIsLoading(false);
        return;
      }

      const res = await apiFetchUser();
      if (res.success && res.user) {
        setUser(res.user);
        setAuthToken(existingToken);
      } else {
        clearAuthSession();
        setUser(null);
        setAuthToken(null);
      }
      setIsLoading(false);
    }

    initAuth();
  }, []);

  const login = async (email, password, role) => {
    const res = await apiLogin({ email, password, role });
    if (res.success) {
      setAuthToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const register = async (name, email, password) => {
    return await apiRegister({ name, email, password });
  };

  const logout = () => {
    clearAuthSession();
    setUser(null);
    setAuthToken(null);
  };

  const refreshUser = async () => {
    const res = await apiFetchUser();
    if (res.success && res.user) {
      setUser(res.user);
    }
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
