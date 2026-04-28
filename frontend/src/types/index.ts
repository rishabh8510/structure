export type Role   = 'USER' | 'ADMIN' | 'SUPER_ADMIN';
export type Status = 'ACTIVE' | 'BLOCKED' | 'PENDING';

export interface User {
  id:              string;
  email:           string;
  firstName:       string;
  lastName:        string;
  role:            Role;
  status:          Status;
  avatar:          string | null;
  phone:           string | null;
  isEmailVerified: boolean;
  lastLoginAt:     string | null;
  createdAt:       string;
  updatedAt:       string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?:   T;
  errors?: { field: string; message: string }[];
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: {
    page:        number;
    limit:       number;
    total:       number;
    totalPages:  number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface LoginResponse extends ApiResponse {
  data: {
    user: User;
    // tokens removed — sirf cookies me jayenge
  };
}

export interface PaginationParams {
  page?:      number;
  limit?:     number;
  search?:    string;
  sortBy?:    string;
  sortOrder?: 'asc' | 'desc';
  role?:      Role;
  status?:    Status;
}