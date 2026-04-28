// ForgotPasswordPage.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/index';
import { useForgotPassword } from '../hooks/useAuth';

const schema = z.object({ email: z.string().email('Invalid email') });
type FormData = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const mutation = useForgotPassword();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  if (mutation.isSuccess) {
    return (
      <AuthLayout title="Check your email" subtitle="We sent you a reset link">
        <div className="text-center">
          <div className="w-16 h-16 bg-indigo-600/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Mail className="w-8 h-8 text-indigo-400" />
          </div>
          <p className="text-slate-400 text-sm mb-6">
            If your email is registered, you'll receive a reset link shortly. Check your spam folder too.
          </p>
          <Link to="/login" className="btn-primary btn text-sm">
            Back to login
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Forgot password" subtitle="We'll send you a reset link">
      <form onSubmit={handleSubmit((d) => mutation.mutate(d.email))} className="space-y-4">
        <Input
          label="Email address"
          type="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Button type="submit" className="w-full" size="lg" loading={mutation.isPending}>
          Send reset link
        </Button>
      </form>
      <div className="mt-6 text-center">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-200 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to login
        </Link>
      </div>
    </AuthLayout>
  );
}
