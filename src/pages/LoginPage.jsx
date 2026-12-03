import React, { useState } from 'react';
import { Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';

export default function LoginPage({ onAuthenticated }) {
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, password: form.password })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Login failed (HTTP ${res.status}).`);
      onAuthenticated(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full pl-10 pr-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37]';

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Brand panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#092143] text-white flex-col justify-between p-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#D4AF37] flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#092143]" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M12 2L19 7V17L12 22L5 17V7L12 2Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </div>
          <div>
            <p className="font-display font-bold text-lg">Skenetic Digital</p>
            <p className="text-xs text-[#E2C45E]">Lead Finder</p>
          </div>
        </div>
        <div>
          <h2 className="font-display text-4xl font-bold leading-tight">
            Find businesses that need a website — <span className="text-[#D4AF37]">before anyone else.</span>
          </h2>
          <p className="mt-4 text-slate-300 text-sm max-w-md">
            Discover Google Business Profiles by region and category, spot website gaps, and manage your
            outreach pipeline in one place.
          </p>
        </div>
        <p className="text-xs text-slate-400">© {new Date().getFullYear()} Skenetic Digital</p>
      </div>

      {/* Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-2xl font-bold text-[#092143]">
            Welcome back
          </h1>
          <p className="text-sm text-slate-500 mt-1 mb-6">
            Sign in to continue to your workspace.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Email</span>
              <div className="relative mt-1">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input required type="email" autoComplete="email" value={form.email} onChange={update('email')} className={inputClass} placeholder="you@company.com" />
              </div>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Password</span>
              <div className="relative mt-1">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={update('password')}
                  className={`${inputClass} pr-10`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded text-slate-400 hover:text-[#092143] cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            {error && (
              <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#092143] text-white text-sm font-medium hover:bg-[#11305E] disabled:opacity-60 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Sign in
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
