import { api } from '../lib/axios';
import type { ApiResponse, PaginatedResponse, User, PaginationParams } from '../types';

export const UserService = {
  async getAll(params?: PaginationParams) {
    const res = await api.get<PaginatedResponse<User>>('/users', { params });
    return res.data;
  },

  async getById(id: string) {
    const res = await api.get<ApiResponse<User>>(`/users/${id}`);
    return res.data.data!;
  },

  async getMe() {
    const res = await api.get<ApiResponse<User>>('/users/me');
    return res.data.data!;
  },

  async updateProfile(data: FormData | Record<string, unknown>) {
    const isFormData = data instanceof FormData;
    const res = await api.put<ApiResponse<User>>('/users/me', data, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
    return res.data.data!;
  },

  async block(id: string) {
    const res = await api.patch<ApiResponse<User>>(`/users/${id}/block`);
    return res.data.data!;
  },

  async unblock(id: string) {
    const res = await api.patch<ApiResponse<User>>(`/users/${id}/unblock`);
    return res.data.data!;
  },

  async updateRole(id: string, role: string) {
    const res = await api.patch<ApiResponse<User>>(`/users/${id}/role`, { role });
    return res.data.data!;
  },

  async delete(id: string) {
    await api.delete(`/users/${id}`);
  },
};
