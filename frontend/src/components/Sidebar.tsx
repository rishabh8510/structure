import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Users, User, KeyRound, X, Shield,
} from 'lucide-react';
import { useAuthStore } from '../store/auth.store';
import clsx from 'clsx';

interface Props {
  open:    boolean;
  onClose: () => void;
}

const navItems = [
  { to: '/',        label: 'Dashboard', icon: LayoutDashboard, roles: [] },
  { to: '/users',   label: 'Users',     icon: Users,           roles: ['ADMIN', 'SUPER_ADMIN'] },
  { to: '/profile', label: 'Profile',   icon: User,            roles: [] },
  { to: '/change-password', label: 'Security', icon: KeyRound, roles: [] },
];

export default function Sidebar({ open, onClose }: Props) {
  const { user } = useAuthStore();

  const visibleItems = navItems.filter(
    (item) => !item.roles.length || (user && item.roles.includes(user.role))
  );

  return (
    <aside
      className={clsx(
        'fixed inset-y-0 left-0 z-30 w-64 flex flex-col bg-slate-900 border-r border-slate-800',
        'transform transition-transform duration-300 ease-in-out',
        'lg:relative lg:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full'
      )}
    >
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-5 border-b border-slate-800 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className="text-white font-semibold text-sm tracking-wide">
            {import.meta.env.VITE_APP_NAME || 'AdminApp'}
          </span>
        </div>
        <button onClick={onClose} className="lg:hidden btn-ghost p-1.5 rounded-lg">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <ul className="space-y-1">
          {visibleItems.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                    isActive
                      ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/20'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                  )
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* User footer */}
      {user && (
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center flex-shrink-0">
              <span className="text-indigo-400 text-xs font-semibold">
                {user.firstName[0]}{user.lastName[0]}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-slate-200 text-sm font-medium truncate">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-slate-500 text-xs truncate">{user.role}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
