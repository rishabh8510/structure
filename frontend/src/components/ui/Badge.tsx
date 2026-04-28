import clsx from 'clsx';
import type { Role, Status } from '../../types';

export function RoleBadge({ role }: { role: Role }) {
  const map: Record<Role, string> = {
    USER:        'badge-neutral',
    ADMIN:       'badge-info',
    SUPER_ADMIN: 'badge-warning',
  };
  const labels: Record<Role, string> = {
    USER: 'User', ADMIN: 'Admin', SUPER_ADMIN: 'Super Admin',
  };
  return <span className={clsx(map[role])}>{labels[role]}</span>;
}

export function StatusBadge({ status }: { status: Status }) {
  const map: Record<Status, string> = {
    ACTIVE:  'badge-success',
    BLOCKED: 'badge-danger',
    PENDING: 'badge-warning',
  };
  return <span className={clsx(map[status])}>{status}</span>;
}
