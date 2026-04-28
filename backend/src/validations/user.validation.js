import { z } from 'zod';

export const updateProfileSchema = z.object({
  firstName: z.string().min(1).max(50).trim().optional(),
  lastName:  z.string().min(1).max(50).trim().optional(),
  phone:     z.string().max(20).optional().nullable(),
});

export const updateRoleSchema = z.object({
  role: z.enum(['USER', 'ADMIN', 'SUPER_ADMIN']),
});

export const userQuerySchema = z.object({
  page:      z.string().optional(),
  limit:     z.string().optional(),
  search:    z.string().optional(),
  role:      z.enum(['USER', 'ADMIN', 'SUPER_ADMIN']).optional(),
  status:    z.enum(['ACTIVE', 'BLOCKED', 'PENDING']).optional(),
  sortBy:    z.enum(['createdAt', 'email', 'firstName', 'lastName']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});
