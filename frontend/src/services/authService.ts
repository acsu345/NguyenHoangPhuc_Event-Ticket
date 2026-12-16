import axiosClient from './axiosClient';
import {
  ApiResponse,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  Role,
  User,
} from '@/types/auth.types';
import { DEFAULT_AVATAR_URL, STORAGE_KEYS } from '@/utils/constants';
import { MOCK_USERS } from '@/data/mockData';

function createDemoToken(user: User): string {
  return `demo-jwt-${user.role.toLowerCase()}-${user.id}-${Date.now()}`;
}

export const authService = {
  async login(payload: LoginRequest): Promise<AuthResponse> {
    try {
      const { data } = await axiosClient.post<ApiResponse<AuthResponse>>('/auth/login', payload);
      return data.data;
    } catch (error: unknown) {
      // Fallback sang tài khoản demo nếu Backend chưa bật hoặc chưa có kết nối local
      const axiosErr = error as { response?: { status?: number; data?: { message?: string } } };
      if (axiosErr.response && axiosErr.response.status && axiosErr.response.status < 500) {
        throw new Error(axiosErr.response.data?.message || 'Email hoặc mật khẩu không chính xác');
      }
      const matched = MOCK_USERS.find(
        (u) => u.email.toLowerCase() === payload.email.trim().toLowerCase()
      );
      if (!matched) {
        throw new Error('Không thể kết nối máy chủ hoặc tài khoản demo không tồn tại');
      }
      return {
        accessToken: createDemoToken(matched),
        tokenType: 'Bearer',
        expiresInMs: 86400000,
        user: matched,
      };
    }
  },

  async register(payload: RegisterRequest): Promise<AuthResponse> {
    try {
      const { data } = await axiosClient.post<ApiResponse<AuthResponse>>('/auth/register', payload);
      return data.data;
    } catch (error: unknown) {
      const axiosErr = error as { response?: { status?: number; data?: { message?: string } } };
      if (axiosErr.response && axiosErr.response.status && axiosErr.response.status < 500) {
        throw new Error(axiosErr.response.data?.message || 'Đăng ký thất bại');
      }
      const newUser: User = {
        id: Date.now(),
        fullName: payload.fullName.trim(),
        email: payload.email.trim().toLowerCase(),
        phone: payload.phone?.trim() || '',
        avatarUrl: DEFAULT_AVATAR_URL,
        role: payload.role || 'ATTENDEE',
        status: 'ACTIVE',
        createdAt: new Date().toISOString(),
      };
      return {
        accessToken: createDemoToken(newUser),
        tokenType: 'Bearer',
        expiresInMs: 86400000,
        user: newUser,
      };
    }
  },

  async getProfile(): Promise<User> {
    try {
      const { data } = await axiosClient.get<ApiResponse<User>>('/users/me');
      return data.data;
    } catch {
      const raw = localStorage.getItem(STORAGE_KEYS.USER);
      if (raw) {
        return JSON.parse(raw) as User;
      }
      return MOCK_USERS[2];
    }
  },

  async updateProfile(payload: { fullName: string; phone?: string }): Promise<User> {
    try {
      const { data } = await axiosClient.put<ApiResponse<User>>('/users/me', payload);
      return data.data;
    } catch {
      const raw = localStorage.getItem(STORAGE_KEYS.USER);
      const current: User = raw ? (JSON.parse(raw) as User) : MOCK_USERS[2];
      const updated: User = { ...current, fullName: payload.fullName, phone: payload.phone };
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
      return updated;
    }
  },

  getDemoAuthForRole(role: Role): AuthResponse {
    const user = MOCK_USERS.find((u) => u.role === role) || MOCK_USERS[2];
    return {
      accessToken: createDemoToken(user),
      tokenType: 'Bearer',
      expiresInMs: 86400000,
      user,
    };
  },
};
