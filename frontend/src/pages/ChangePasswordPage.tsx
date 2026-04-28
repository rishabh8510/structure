import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { PageHeader, Button } from '../components/ui/index';
import { Input } from '../components/ui/Input';
import { useChangePassword } from '../hooks/useAuth';

const schema = z.object({
  currentPassword: z.string().min(1, 'Required'),
  newPassword: z.string()
    .min(8, 'At least 8 characters')
    .regex(/[A-Z]/, 'One uppercase letter')
    .regex(/[0-9]/, 'One number')
    .regex(/[^A-Za-z0-9]/, 'One special character'),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: 'Passwords do not match', path: ['confirmPassword'],
}).refine((d) => d.currentPassword !== d.newPassword, {
  message: 'New password must differ from current', path: ['newPassword'],
});
type FormData = z.infer<typeof schema>;

export function ChangePasswordPage() {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew,     setShowNew]     = useState(false);
  const mutation = useChangePassword();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    await mutation.mutateAsync({ currentPassword: data.currentPassword, newPassword: data.newPassword });
    reset();
  };

  return (
    <div className="max-w-md">
      <PageHeader title="Security" subtitle="Update your password" />

      <div className="card">
        <div className="flex items-center gap-3 mb-6 pb-5 border-b border-slate-800">
          <div className="w-10 h-10 bg-indigo-600/20 rounded-xl flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-200">Change Password</p>
            <p className="text-xs text-slate-500">All sessions will be logged out after change</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Current password */}
          <div className="space-y-1.5">
            <label className="label">Current password</label>
            <div className="relative">
              <input type={showCurrent ? 'text' : 'password'} placeholder="••••••••"
                className={`input pr-10 ${errors.currentPassword ? 'input-error' : ''}`}
                {...register('currentPassword')} />
              <button type="button" onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.currentPassword && <p className="text-xs text-red-400">{errors.currentPassword.message}</p>}
          </div>

          {/* New password */}
          <div className="space-y-1.5">
            <label className="label">New password</label>
            <div className="relative">
              <input type={showNew ? 'text' : 'password'} placeholder="••••••••"
                className={`input pr-10 ${errors.newPassword ? 'input-error' : ''}`}
                {...register('newPassword')} />
              <button type="button" onClick={() => setShowNew(!showNew)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.newPassword
              ? <p className="text-xs text-red-400">{errors.newPassword.message}</p>
              : <p className="text-xs text-slate-500">Min 8 chars · uppercase · number · special character</p>
            }
          </div>

          <Input label="Confirm new password" type="password" placeholder="••••••••"
            error={errors.confirmPassword?.message} {...register('confirmPassword')} />

          <div className="pt-2">
            <Button type="submit" className="w-full" loading={mutation.isPending}>
              Update password
            </Button>
          </div>
        </form>
      </div>

      {/* Tips */}
      <div className="mt-4 card bg-slate-800/30">
        <p className="text-xs font-medium text-slate-400 mb-2">Password requirements</p>
        <ul className="space-y-1 text-xs text-slate-500">
          {['At least 8 characters', 'One uppercase letter (A–Z)', 'One number (0–9)', 'One special character (!@#$…)']
            .map((t) => <li key={t} className="flex items-center gap-2"><span className="w-1 h-1 bg-slate-600 rounded-full" />{t}</li>)}
        </ul>
      </div>
    </div>
  );
}
