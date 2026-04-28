import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { UserService } from '../services/user.service';
import type { PaginationParams } from '../types';

export const userKeys = {
  all:    ['users'] as const,
  list:   (p: PaginationParams) => ['users', 'list', p] as const,
  detail: (id: string) => ['users', id] as const,
  me:     ['users', 'me'] as const,
};

export function useUsers(params: PaginationParams) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn:  () => UserService.getAll(params),
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn:  () => UserService.getById(id),
    enabled:  !!id,
  });
}

export function useMe() {
  return useQuery({
    queryKey: userKeys.me,
    queryFn:  UserService.getMe,
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: UserService.updateProfile,
    onSuccess:  () => {
      qc.invalidateQueries({ queryKey: userKeys.me });
      toast.success('Profile updated');
    },
  });
}

export function useBlockUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: UserService.block,
    onSuccess:  () => {
      qc.invalidateQueries({ queryKey: userKeys.all });
      toast.success('User blocked');
    },
  });
}

export function useUnblockUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: UserService.unblock,
    onSuccess:  () => {
      qc.invalidateQueries({ queryKey: userKeys.all });
      toast.success('User unblocked');
    },
  });
}

export function useUpdateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) => UserService.updateRole(id, role),
    onSuccess:  () => {
      qc.invalidateQueries({ queryKey: userKeys.all });
      toast.success('Role updated');
    },
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: UserService.delete,
    onSuccess:  () => {
      qc.invalidateQueries({ queryKey: userKeys.all });
      toast.success('User deleted');
    },
  });
}
