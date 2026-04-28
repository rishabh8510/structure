import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import { useMe, useUpdateProfile } from '../hooks/useUsers';
import { authStore } from '../store/auth.store';
import { PageHeader, Spinner, Avatar, Badge, Button } from '../components/ui/index';
import { Input } from '../components/ui/Input';
import type { User } from '../types';

const schema = z.object({
  firstName: z.string().min(1).max(50).trim(),
  lastName:  z.string().min(1).max(50).trim(),
  phone:     z.string().max(20).optional().or(z.literal('')),
});
type FormData = z.infer<typeof schema>;

export function ProfilePage() {
  const { data: user, isLoading } = useMe();
  const mutation = useUpdateProfile();
  const fileRef  = useRef<HTMLInputElement>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile,    setAvatarFile]    = useState<File | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    values:   user ? { firstName: user.firstName, lastName: user.lastName, phone: user.phone || '' } : undefined,
  });

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const onSubmit = async (data: FormData) => {
    let payload: FormData | Record<string, unknown>;

    if (avatarFile) {
      const fd = new window.FormData();
      fd.append('firstName', data.firstName);
      fd.append('lastName',  data.lastName);
      if (data.phone) fd.append('phone', data.phone);
      fd.append('avatar', avatarFile);
      payload = fd;
    } else {
      payload = data;
    }

    const updated = await mutation.mutateAsync(payload);
    // Sync auth store
    authStore.hydrateUser(updated as User);
  };

  if (isLoading) return <div className="flex justify-center py-16"><Spinner /></div>;
  if (!user) return null;

  const fullName = `${user.firstName} ${user.lastName}`;

  return (
    <div className="max-w-2xl">
      <PageHeader title="My Profile" subtitle="Manage your personal information" />

      <div className="card mb-5">
        {/* Avatar section */}
        <div className="flex items-center gap-5 mb-6 pb-6 border-b border-slate-800">
          <div className="relative">
            <Avatar name={fullName} src={avatarPreview || user.avatar} size="lg" />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="absolute -bottom-1 -right-1 w-7 h-7 bg-indigo-600 rounded-full flex items-center justify-center hover:bg-indigo-500 transition-colors shadow-lg"
            >
              <Camera className="w-3.5 h-3.5 text-white" />
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">{fullName}</h3>
            <p className="text-slate-400 text-sm">{user.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge label={user.role} />
              <Badge label={user.status} />
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="First name" error={errors.firstName?.message} {...register('firstName')} />
            <Input label="Last name"  error={errors.lastName?.message}  {...register('lastName')} />
          </div>
          <Input label="Email address" type="email" value={user.email} disabled
            hint="Email cannot be changed" className="opacity-60" />
          <Input label="Phone (optional)" type="tel" placeholder="+91 98765 43210"
            error={errors.phone?.message} {...register('phone')} />

          <div className="pt-2 flex justify-end">
            <Button type="submit" loading={mutation.isPending}>Save changes</Button>
          </div>
        </form>
      </div>

      {/* Account details */}
      <div className="card">
        <h3 className="font-semibold text-white mb-4">Account Information</h3>
        <dl className="space-y-3 text-sm">
          {[
            { label: 'Member since', value: new Date(user.createdAt).toLocaleDateString('en-IN', { year:'numeric', month:'long', day:'numeric' }) },
            { label: 'Last login',   value: user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'N/A' },
            { label: 'Email verified', value: user.isEmailVerified ? '✓ Verified' : '✗ Not verified' },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between">
              <dt className="text-slate-500">{label}</dt>
              <dd className="text-slate-300">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
