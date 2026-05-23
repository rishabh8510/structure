import { LayoutDashboard, Users } from 'lucide-react';

export const navItems = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    roles: ['USER', 'ADMIN', 'SUPER_ADMIN'],
  },
  {
    to: '/users',
    label: 'Users',
    icon: Users,
    roles: ['ADMIN', 'SUPER_ADMIN'],
  },
];