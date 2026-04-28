import { api } from '../lib/axios';
import type { LoginResponse, ApiResponse, User } from '../types';

export const AuthService = {
  async register(data: { firstName: string; lastName: string; email: string; password: string }) {
    const res = await api.post<ApiResponse<User>>('/auth/register', data);
    return res.data;
  },

  async login(data: { email: string; password: string }) {
    const res = await api.post<LoginResponse>('/auth/login', data);
    return res.data;
  },

  async logout() {
    // Body me kuch nahi — server cookie se refreshToken padega
    await api.post('/auth/logout');
  },

  async getMe() {
    const res = await api.get<ApiResponse<User>>('/auth/me');
    return res.data.data!;
  },

  async changePassword(data: { currentPassword: string; newPassword: string }) {
    const res = await api.post<ApiResponse>('/auth/change-password', data);
    return res.data;
  },

  async forgotPassword(email: string) {
    const res = await api.post<ApiResponse>('/auth/forgot-password', { email });
    return res.data;
  },

  async resetPassword(data: { token: string; password: string }) {
    const res = await api.post<ApiResponse>('/auth/reset-password', data);
    return res.data;
  },
};