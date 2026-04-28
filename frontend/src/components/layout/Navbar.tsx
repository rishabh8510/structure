import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Bell, ChevronDown, LogOut, User, Lock } from 'lucide-react';
import { useAuthStore, authStore } from '../../store/auth.store';
import { AuthService } from '../../services/auth.service';
import toast from 'react-hot-toast';

interface NavbarProps { onMenuClick: () => void; }

export function Navbar({ onMenuClick }: NavbarProps) {
  const { user } = useAuthStore();
  const navigate  = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    try {
      await AuthService.logout(localStorage.getItem('refreshToken') ?? undefined);
    } finally {
      authStore.logout();
      navigate('/login');
      toast.success('Logged out');
    }
  };

  return (
    <header className="h-16 bg-slate-900/80 backdrop-blur border-b border-slate-800 flex items-center justify-between px-4 md:px-6 shrink-0 sticky top-0 z-10">
      {/* Left: hamburger */}
      <button onClick={onMenuClick} className="btn-ghost p-2 rounded-lg lg:hidden">
        <Menu className="w-5 h-5" />
      </button>

      {/* Right: actions */}
      <div className="ml-auto flex items-center gap-2">
        {/* Bell (placeholder) */}
        <button className="btn-ghost p-2 rounded-lg relative">
          <Bell className="w-5 h-5" />
        </button>

        {/* User dropdown */}
        <div className="relative" ref={ref}>
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-semibold">
              {user?.firstName[0]}{user?.lastName[0]}
            </div>
            <span className="hidden md:block text-sm font-medium text-slate-200">
              {user?.firstName}
            </span>
            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-52 bg-slate-800 border border-slate-700 rounded-xl shadow-xl overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-slate-700">
                <p className="text-sm font-medium text-slate-200 truncate">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-slate-500 truncate mt-0.5">{user?.email}</p>
              </div>
              <div className="p-1">
                <Link
                  to="/profile"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                >
                  <User className="w-4 h-4" /> My Profile
                </Link>
                <Link
                  to="/change-password"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                >
                  <Lock className="w-4 h-4" /> Change Password
                </Link>
                <div className="my-1 border-t border-slate-700" />
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
