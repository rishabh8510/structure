// ─── Button ───────────────────────────────────────────────────
import { ButtonHTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:  'primary' | 'secondary' | 'danger' | 'ghost';
  size?:     'sm' | 'md' | 'lg';
  loading?:  boolean;
  children:  ReactNode;
}

const variants = {
  primary:   'btn-primary',
  secondary: 'btn-secondary',
  danger:    'btn-danger',
  ghost:     'btn-ghost',
};

const sizes = {
  sm: 'text-xs px-3 py-1.5 h-8',
  md: 'text-sm px-4 py-2 h-9',
  lg: 'text-sm px-5 py-2.5 h-11',
};

export function Button({
  variant = 'primary', size = 'md', loading = false, children, className, disabled, ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
        </svg>
      )}
      {children}
    </button>
  );
}

// ─── Spinner ──────────────────────────────────────────────────
export function Spinner({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <div className={clsx('border-2 border-indigo-500 border-t-transparent rounded-full animate-spin', className)} />
  );
}

// ─── Badge ────────────────────────────────────────────────────
type BadgeVariant = 'success' | 'danger' | 'warning' | 'info' | 'neutral';
const badgeMap: Record<string, BadgeVariant> = {
  ACTIVE:      'success',
  BLOCKED:     'danger',
  PENDING:     'warning',
  USER:        'neutral',
  ADMIN:       'info',
  SUPER_ADMIN: 'info',
};

export function Badge({ label }: { label: string }) {
  const variant = badgeMap[label] ?? 'neutral';
  return <span className={`badge-${variant}`}>{label.replace('_', ' ')}</span>;
}

// ─── Modal ────────────────────────────────────────────────────
import { X } from 'lucide-react';

interface ModalProps {
  open:     boolean;
  onClose:  () => void;
  title:    string;
  children: ReactNode;
  size?:    'sm' | 'md' | 'lg';
}

const modalSizes = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl' };

export function Modal({ open, onClose, title, children, size = 'md' }: ModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className={clsx(
        'relative w-full bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl',
        'animate-in fade-in zoom-in-95 duration-200',
        modalSizes[size]
      )}>
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-base font-semibold text-slate-100">{title}</h2>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

// ─── PageHeader ───────────────────────────────────────────────
interface PageHeaderProps {
  title:       string;
  subtitle?:   string;
  action?:     ReactNode;
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">{title}</h1>
        {subtitle && <p className="text-slate-400 text-sm mt-1">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

// ─── EmptyState ───────────────────────────────────────────────
export function EmptyState({ message = 'No data found' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-500">
      <svg className="w-12 h-12 mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
      </svg>
      <p className="text-sm">{message}</p>
    </div>
  );
}

// ─── Avatar ───────────────────────────────────────────────────
export function Avatar({ name, src, size = 'md' }: { name: string; src?: string | null; size?: 'sm'|'md'|'lg' }) {
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-16 h-16 text-xl' };
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  if (src) {
    return <img src={src} alt={name} className={clsx('rounded-full object-cover', sizes[size])} />;
  }

  return (
    <div className={clsx('rounded-full bg-indigo-600 flex items-center justify-center text-white font-semibold', sizes[size])}>
      {initials}
    </div>
  );
}

// ─── ConfirmDialog ────────────────────────────────────────────
interface ConfirmDialogProps {
  open:       boolean;
  onClose:    () => void;
  onConfirm:  () => void;
  title:      string;
  message:    string;
  loading?:   boolean;
  danger?:    boolean;
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, loading, danger = true }: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <p className="text-slate-400 text-sm mb-5">{message}</p>
      <div className="flex gap-3 justify-end">
        <Button variant="secondary" onClick={onClose} disabled={loading}>Cancel</Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>Confirm</Button>
      </div>
    </Modal>
  );
}
