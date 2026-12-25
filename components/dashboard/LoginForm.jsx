'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { ArrowRight, Globe, Lock, Mail, Sparkles } from 'lucide-react';
import { useLoginMutation } from '@/lib/dashboard-api/hooks';
import { useDashboardLocale } from './i18n';

export default function LoginForm() {
  const router = useRouter();
  const { t, toggleLang } = useDashboardLocale();
  const loginMutation = useLoginMutation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    try {
      const data = await loginMutation.mutateAsync({ email, password });
      const role = data?.user?.role;
      toast.success('Welcome back!');
      router.replace(
        role === 'super_admin' ? '/dashboard/super-admin' : '/dashboard'
      );
      router.refresh();
    } catch (err) {
      setFormError(err?.message || 'Sign in failed.');
      if (err?.errors) {
        setFieldErrors(err.errors);
      }
    }
  };

  return (
    <div className="studio-grid-bg flex min-h-screen items-center justify-center p-4 sm:p-6">
      <div className="studio-card relative w-full max-w-md rounded-3xl p-7 sm:p-9">
        <div className="mb-6 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#b6f04a]/35 bg-[#b6f04a]/10 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.18em] text-[#b6f04a]">
            <Sparkles className="h-3 w-3" />
            {t.login.badge}
          </span>

          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs font-medium text-zinc-300 transition hover:border-[#b6f04a]/40 hover:text-[#b6f04a]"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{t.actions.switchLang}</span>
          </button>
        </div>

        <h1 className="text-2xl font-black tracking-tight text-white">
          {t.login.title}
        </h1>
        <p className="mt-2 text-sm text-zinc-400">{t.login.subtitle}</p>

        {formError && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-200"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
              {t.login.email}
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="mohanad@portfolio-saas.test"
                className="w-full rounded-xl border border-white/12 bg-black/40 py-2.5 ps-10 pe-3.5 text-sm text-white outline-none transition focus:border-[#b6f04a]"
              />
            </div>
            {fieldErrors.email?.[0] && (
              <p className="mt-1 text-xs text-rose-300">{fieldErrors.email[0]}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
              {t.login.password}
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/12 bg-black/40 py-2.5 ps-10 pe-3.5 text-sm text-white outline-none transition focus:border-[#b6f04a]"
              />
            </div>
            {fieldErrors.password?.[0] && (
              <p className="mt-1 text-xs text-rose-300">
                {fieldErrors.password[0]}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#b6f04a] px-4 py-3 text-sm font-bold text-[#080a08] shadow-[0_0_24px_-6px_rgba(182,240,74,0.85)] transition hover:bg-[#c8f76c] disabled:opacity-60"
          >
            <span>
              {loginMutation.isPending ? t.login.submitting : t.login.submit}
            </span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </button>
        </form>
      </div>
    </div>
  );
}
