import { useState } from 'react';
import { Search, UserPlus, RefreshCw, Trash2, ShieldCheck, Ban, ShieldOff } from 'lucide-react';
import {
  useUsers, useBlockUser, useUnblockUser, useUpdateRole, useDeleteUser,
} from '../hooks/useUsers';
import { useAuthStore } from '../store/auth.store';
import {
  PageHeader, Badge, Avatar, Spinner, EmptyState, ConfirmDialog, Modal, Button,
} from '../components/ui/index';
import { Pagination } from '../components/ui/Pagination';
import type { User, Role } from '../types';

const ROLES: Role[] = ['USER', 'ADMIN', 'SUPER_ADMIN'];

export function UsersPage() {
  const { user: me } = useAuthStore();

  // Filters & pagination
  const [page,   setPage]   = useState(1);
  const [search, setSearch] = useState('');
  const [role,   setRole]   = useState<Role | ''>('');
  const [status, setStatus] = useState<'ACTIVE' | 'BLOCKED' | ''>('');

  // Modals
  const [deleteTarget, setDeleteTarget]     = useState<User | null>(null);
  const [roleTarget,   setRoleTarget]       = useState<User | null>(null);
  const [selectedRole, setSelectedRole]     = useState<Role>('USER');

  const { data, isLoading, refetch } = useUsers({
    page, limit: 10, search: search || undefined,
    role: role || undefined, status: status || undefined,
  });

  const blockMutation   = useBlockUser();
  const unblockMutation = useUnblockUser();
  const roleMutation    = useUpdateRole();
  const deleteMutation  = useDeleteUser();

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteMutation.mutateAsync(deleteTarget.id);
    setDeleteTarget(null);
  };

  const handleRoleUpdate = async () => {
    if (!roleTarget) return;
    await roleMutation.mutateAsync({ id: roleTarget.id, role: selectedRole });
    setRoleTarget(null);
  };

  return (
    <div>
      <PageHeader
        title="Users"
        subtitle={`${data?.meta?.total ?? 0} total users`}
        action={
          <button onClick={() => refetch()} className="btn-secondary gap-2">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="input pl-9"
          />
        </div>
        <select value={role} onChange={(e) => { setRole(e.target.value as Role | ''); setPage(1); }}
          className="input w-full sm:w-36">
          <option value="">All roles</option>
          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <select value={status} onChange={(e) => { setStatus(e.target.value as 'ACTIVE'|'BLOCKED'|''); setPage(1); }}
          className="input w-full sm:w-36">
          <option value="">All status</option>
          <option value="ACTIVE">Active</option>
          <option value="BLOCKED">Blocked</option>
        </select>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16"><Spinner /></div>
        ) : !data?.data?.length ? (
          <EmptyState message="No users found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/50">
                  {['User', 'Role', 'Status', 'Joined', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {data.data.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-800/30 transition-colors">
                    {/* User */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={`${user.firstName} ${user.lastName}`} src={user.avatar} size="sm" />
                        <div>
                          <p className="font-medium text-slate-200">{user.firstName} {user.lastName}</p>
                          <p className="text-xs text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    {/* Role */}
                    <td className="px-4 py-3"><Badge label={user.role} /></td>
                    {/* Status */}
                    <td className="px-4 py-3"><Badge label={user.status} /></td>
                    {/* Joined */}
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    {/* Actions */}
                    <td className="px-4 py-3">
                      {user.id !== me?.id && user.role !== 'SUPER_ADMIN' && (
                        <div className="flex items-center gap-1.5">
                          {/* Block/Unblock */}
                          {user.status === 'ACTIVE' ? (
                            <button
                              onClick={() => blockMutation.mutate(user.id)}
                              disabled={blockMutation.isPending}
                              title="Block user"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-amber-400/10 transition-colors"
                            >
                              <Ban className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() => unblockMutation.mutate(user.id)}
                              disabled={unblockMutation.isPending}
                              title="Unblock user"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-emerald-400/10 transition-colors"
                            >
                              <ShieldOff className="w-4 h-4" />
                            </button>
                          )}

                          {/* Change role */}
                          <button
                            onClick={() => { setRoleTarget(user); setSelectedRole(user.role); }}
                            title="Change role"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-400/10 transition-colors"
                          >
                            <ShieldCheck className="w-4 h-4" />
                          </button>

                          {/* Delete (super admin only) */}
                          {me?.role === 'SUPER_ADMIN' && (
                            <button
                              onClick={() => setDeleteTarget(user)}
                              title="Delete user"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      )}
                      {user.id === me?.id && (
                        <span className="text-xs text-slate-600 italic">You</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {data && data.meta.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-800">
            <p className="text-xs text-slate-500">
              Showing {(page - 1) * 10 + 1}–{Math.min(page * 10, data.meta.total)} of {data.meta.total}
            </p>
            <Pagination page={page} totalPages={data.meta.totalPages} onPage={setPage} />
          </div>
        )}
      </div>

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleteMutation.isPending}
        title="Delete User"
        message={`Are you sure you want to permanently delete ${deleteTarget?.firstName} ${deleteTarget?.lastName}? This cannot be undone.`}
      />

      {/* Role modal */}
      <Modal open={!!roleTarget} onClose={() => setRoleTarget(null)} title="Update Role" size="sm">
        <p className="text-slate-400 text-sm mb-4">
          Change role for <strong className="text-slate-200">{roleTarget?.firstName} {roleTarget?.lastName}</strong>
        </p>
        <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value as Role)}
          className="input mb-5">
          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setRoleTarget(null)}>Cancel</Button>
          <Button onClick={handleRoleUpdate} loading={roleMutation.isPending}>Update Role</Button>
        </div>
      </Modal>
    </div>
  );
}
