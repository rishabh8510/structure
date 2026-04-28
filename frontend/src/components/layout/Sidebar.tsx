import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, User, Lock, X, Shield } from 'lucide-react';
import { useAuthStore } from '../../store/auth.store';
import clsx from 'clsx';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const navItems = [
  { to: '/dashboard', label: 'Dashboard',       icon: LayoutDashboard, roles: ['USER','ADMIN','SUPER_ADMIN'] },
  { to: '/users',     label: 'Users',            icon: Users,           roles: ['ADMIN','SUPER_ADMIN'] },
  { to: '/profile',   label: 'My Profile',       icon: User,            roles: ['USER','ADMIN','SUPER_ADMIN'] },
  { to: '/change-password', label: 'Security',   icon: Lock,            roles: ['USER','ADMIN','SUPER_ADMIN'] },
];

export function Sidebar({ open, onClose }: SidebarProps) {
  const { user } = useAuthStore();

  const allowed = navItems.filter((item) =>
    user?.role && item.roles.includes(user.role)
  );

  return (
    <aside className={clsx(
      'fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 border-r border-slate-800',
      'flex flex-col transition-transform duration-300 ease-in-out',
      'lg:translate-x-0',
      open ? 'translate-x-0' : '-translate-x-full'
    )}>
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-white tracking-tight">
            {import.meta.env.VITE_APP_NAME || 'MyApp'}
          </span>
        </div>
        <button onClick={onClose} className="lg:hidden btn-ghost p-1 rounded">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {allowed.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) => clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
              isActive
                ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/20'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User card */}
      {user && (
        <div className="p-3 border-t border-slate-800 shrink-0">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-slate-800/50">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-semibold shrink-0">
              {user.firstName[0]}{user.lastName[0]}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-200 truncate">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-slate-500 truncate">{user.role}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
