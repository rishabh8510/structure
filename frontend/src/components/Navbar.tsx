import { Menu, LogOut, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuthStore, authStore } from '../store/auth.store';
import { AuthService } from '../services/auth.service';

interface Props {
  onMenuClick: () => void;
}

export default function Navbar({ onMenuClick }: Props) {
  const navigate   = useNavigate();
  const { user }   = useAuthStore();

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken') ?? undefined;
      await AuthService.logout(refreshToken);
    } catch {
      // ignore — still log out client-side
    } finally {
      authStore.logout();
      navigate('/login', { replace: true });
      toast.success('Logged out successfully');
    }
  };

  return (
    <header className="flex items-center justify-between h-16 px-5 lg:px-8 border-b border-slate-800 bg-slate-900 flex-shrink-0">
      {/* Left: hamburger */}
      <button
        onClick={onMenuClick}
        className="lg:hidden btn-ghost p-2 rounded-lg"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Page title placeholder */}
      <div className="hidden lg:block" />

      {/* Right actions */}
      <div className="flex items-center gap-2">
        <button className="btn-ghost p-2 rounded-lg relative" aria-label="Notifications">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-indigo-500 rounded-full" />
        </button>

        <div className="h-5 w-px bg-slate-700 mx-1" />

        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
            <span className="text-indigo-400 text-xs font-semibold">
              {user?.firstName[0]}{user?.lastName[0]}
            </span>
          </div>
          <span className="hidden sm:block text-sm text-slate-300 font-medium">
            {user?.firstName}
          </span>
        </div>

        <button
          onClick={handleLogout}
          className="btn-ghost p-2 rounded-lg text-slate-400 hover:text-red-400"
          aria-label="Logout"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
