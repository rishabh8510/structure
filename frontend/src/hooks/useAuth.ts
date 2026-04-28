import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AuthService } from '../services/auth.service';
import { authStore } from '../store/auth.store';

export function useLogin() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: AuthService.login,
    onSuccess: (res) => {
      const { user } = res.data;
      authStore.setUser(user); // sirf user, token nahi
      toast.success(`Welcome back, ${user.firstName}!`);
      navigate('/dashboard');
    },
  });
}

export function useRegister() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: AuthService.register,
    onSuccess: () => {
      toast.success('Account created! Please login.');
      navigate('/login');
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: AuthService.changePassword,
    onSuccess: () => toast.success('Password changed successfully'),
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) => AuthService.forgotPassword(email),
    onSuccess: () => toast.success('If registered, a reset link has been sent'),
  });
}

export function useResetPassword() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: AuthService.resetPassword,
    onSuccess: () => {
      toast.success('Password reset! Please login.');
      navigate('/login');
    },
  });
}