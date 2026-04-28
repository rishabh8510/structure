import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSearchParams, Link } from 'react-router-dom';
import { useState } from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/index';
import { useResetPassword } from '../hooks/useAuth';

const schema = z.object({
  password: z.string()
    .min(8, 'At least 8 characters')
    .regex(/[A-Z]/, 'One uppercase letter')
    .regex(/[0-9]/, 'One number')
    .regex(/[^A-Za-z0-9]/, 'One special character'),
  confirm: z.string(),
}).refine((d) => d.password === d.confirm, {
  message: 'Passwords do not match', path: ['confirm'],
});
type FormData = z.infer<typeof schema>;

export function ResetPasswordPage() {
  const [showPw, setShowPw] = useState(false);
  const [params] = useSearchParams();
  const token    = params.get('token') || '';
  const mutation = useResetPassword();

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  if (!token) {
    return (
      <AuthLayout title="Invalid link">
        <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl p-4">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <p className="text-sm text-red-300">Invalid or missing reset token.</p>
        </div>
        <Link to="/forgot-password" className="btn-primary btn text-sm mt-4 w-full justify-center">
          Request new link
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Set new password" subtitle="Choose a strong password">
      <form onSubmit={handleSubmit((d) => mutation.mutate({ token, password: d.password }))} className="space-y-4">
        <div className="space-y-1.5">
          <label className="label">New password</label>
          <div className="relative">
            <input type={showPw ? 'text' : 'password'} placeholder="••••••••"
              className={`input pr-10 ${errors.password ? 'input-error' : ''}`}
              {...register('password')} />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
        </div>

        <Input label="Confirm password" type="password" placeholder="••••••••"
          error={errors.confirm?.message} {...register('confirm')} />

        <Button type="submit" className="w-full" size="lg" loading={mutation.isPending}>
          Reset password
        </Button>
      </form>
    </AuthLayout>
  );
}
