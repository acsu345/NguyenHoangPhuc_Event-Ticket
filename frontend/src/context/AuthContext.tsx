import React, { createContext, useCallback, useEffect, useState } from 'react';
import { AuthResponse, LoginRequest, RegisterRequest, Role, User } from '@/types/auth.types';
import { authService } from '@/services/authService';
import { STORAGE_KEYS } from '@/utils/constants';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginRequest) => Promise<User>;
  register: (payload: RegisterRequest) => Promise<User>;
  loginAsDemo: (role: Role) => void;
  updateUserState: (updated: User) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function persistAuth(auth: AuthResponse) {
  localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, auth.accessToken);
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(auth.user));
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    try {
      const savedToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser) as User);
      } else {
        // Khởi tạo phiên demo mặc định để người dùng trải nghiệm ngay theo Stitch UI
        const demo = authService.getDemoAuthForRole('ATTENDEE');
        persistAuth(demo);
        setToken(demo.accessToken);
        setUser(demo.user);
      }
    } catch {
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (payload: LoginRequest) => {
    const auth = await authService.login(payload);
    persistAuth(auth);
    setToken(auth.accessToken);
    setUser(auth.user);
    return auth.user;
  }, []);

  const register = useCallback(async (payload: RegisterRequest) => {
    const auth = await authService.register(payload);
    persistAuth(auth);
    setToken(auth.accessToken);
    setUser(auth.user);
    return auth.user;
  }, []);

  const loginAsDemo = useCallback((role: Role) => {
    const auth = authService.getDemoAuthForRole(role);
    persistAuth(auth);
    setToken(auth.accessToken);
    setUser(auth.user);
  }, []);

  const updateUserState = useCallback((updated: User) => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
    setUser(updated);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        isLoading,
        login,
        register,
        loginAsDemo,
        updateUserState,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
