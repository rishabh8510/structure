import { ReactNode } from 'react';
import { Shield } from 'lucide-react';

export function AuthLayout({ children, title, subtitle }: {
  children: ReactNode; title: string; subtitle?: string;
}) {
  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Left panel — decorative */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 relative overflow-hidden flex-col items-center justify-center p-16">
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'linear-gradient(#6366f1 1px,transparent 1px),linear-gradient(90deg,#6366f1 1px,transparent 1px)', backgroundSize: '40px 40px' }} />
        {/* Glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />

        <div className="relative z-10 text-center">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-lg shadow-indigo-900/50">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-4 tracking-tight">
            {import.meta.env.VITE_APP_NAME || 'MyApp'}
          </h1>
          <p className="text-slate-400 text-lg max-w-xs mx-auto leading-relaxed">
            Production-ready admin platform with enterprise-grade security.
          </p>

          <div className="mt-12 grid grid-cols-2 gap-4 text-left">
            {['Role-Based Access', 'Audit Logging', 'JWT Auth', 'Secure API'].map((f) => (
              <div key={f} className="flex items-center gap-2.5 bg-white/5 border border-white/10 rounded-xl px-4 py-3">
                <div className="w-2 h-2 bg-indigo-400 rounded-full shrink-0" />
                <span className="text-sm text-slate-300">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-white text-lg">{import.meta.env.VITE_APP_NAME || 'MyApp'}</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white tracking-tight">{title}</h2>
            {subtitle && <p className="text-slate-400 mt-1.5 text-sm">{subtitle}</p>}
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
