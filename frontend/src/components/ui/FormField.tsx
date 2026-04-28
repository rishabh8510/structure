import clsx from 'clsx';

interface Props {
  label:       string;
  error?:      string;
  children:    React.ReactNode;
  required?:   boolean;
  hint?:       string;
}

export default function FormField({ label, error, children, required, hint }: Props) {
  return (
    <div className="space-y-1.5">
      <label className="label">
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && <p className="text-xs text-red-400 flex items-center gap-1">{error}</p>}
    </div>
  );
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export function Input({ error, className, ...props }: InputProps) {
  return (
    <input
      className={clsx('input', error && 'input-error', className)}
      {...props}
    />
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export function Select({ error, className, children, ...props }: SelectProps) {
  return (
    <select
      className={clsx('input', error && 'input-error', className)}
      {...props}
    >
      {children}
    </select>
  );
}
