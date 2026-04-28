import { Users, Shield, UserCheck, Activity } from 'lucide-react';
import { useAuthStore } from '../store/auth.store';
import { useUsers } from '../hooks/useUsers';
import { PageHeader, Spinner } from '../components/ui/index';

function StatCard({ label, value, icon: Icon, color }: {
  label: string; value: string | number; icon: React.ElementType; color: string;
}) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-2xl font-bold text-white">{value}</p>
        <p className="text-sm text-slate-400">{label}</p>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuthStore();
  const isAdmin  = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

  const { data: usersData, isLoading } = useUsers({ limit: 1000 });

  const stats = {
    total:    usersData?.meta?.total ?? 0,
    admins:   usersData?.data?.filter((u) => u.role !== 'USER').length ?? 0,
    active:   usersData?.data?.filter((u) => u.status === 'ACTIVE').length ?? 0,
    blocked:  usersData?.data?.filter((u) => u.status === 'BLOCKED').length ?? 0,
  };

  const hour    = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div>
      <PageHeader
        title={`${greeting}, ${user?.firstName}!`}
        subtitle="Here's what's happening in your workspace today."
      />

      {isAdmin ? (
        isLoading ? (
          <div className="flex justify-center py-16"><Spinner /></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
            <StatCard label="Total Users"   value={stats.total}   icon={Users}     color="bg-indigo-600/20 text-indigo-400" />
            <StatCard label="Admins"        value={stats.admins}  icon={Shield}    color="bg-violet-600/20 text-violet-400" />
            <StatCard label="Active Users"  value={stats.active}  icon={UserCheck} color="bg-emerald-600/20 text-emerald-400" />
            <StatCard label="Blocked Users" value={stats.blocked} icon={Activity}  color="bg-red-600/20 text-red-400" />
          </div>
        )
      ) : (
        <div className="grid gap-4">
          <div className="card">
            <h3 className="font-semibold text-white mb-2">Your Account</h3>
            <div className="space-y-2 text-sm text-slate-400">
              <p><span className="text-slate-500">Email:</span> <span className="text-slate-200">{user?.email}</span></p>
              <p><span className="text-slate-500">Role:</span> <span className="text-slate-200">{user?.role}</span></p>
              <p><span className="text-slate-500">Status:</span> <span className="text-emerald-400">Active</span></p>
            </div>
          </div>
        </div>
      )}

      {/* Quick links */}
      <div className="card mt-4">
        <h3 className="font-semibold text-white mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { label: 'Edit Profile',      path: '/profile',         desc: 'Update your personal information' },
            { label: 'Change Password',   path: '/change-password', desc: 'Update your security credentials' },
            ...(isAdmin ? [{ label: 'Manage Users', path: '/users', desc: 'View and manage all users' }] : []),
          ].map(({ label, path, desc }) => (
            <a key={path} href={path}
              className="flex items-start gap-3 p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-indigo-500/40 hover:bg-slate-800 transition-all group">
              <div className="w-8 h-8 rounded-lg bg-indigo-600/20 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-indigo-600/30 transition-colors">
                <div className="w-2 h-2 bg-indigo-400 rounded-full" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200 group-hover:text-white">{label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
