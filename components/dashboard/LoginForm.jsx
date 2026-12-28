'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Globe,
  Layers,
  Lock,
  Sparkles,
} from 'lucide-react';
import { useLoginMutation } from '@/lib/dashboard-api/hooks';
import { useDashboardLocale } from './i18n';
import { Button, Card, FieldWrapper, Input } from './ui';
import LanguageSwitcher from './shell/LanguageSwitcher';

const PILLAR_ICONS = [Layers, Globe, Lock];

function DirectionalArrowIcon({ className = '', ...props }) {
  return <ArrowRight {...props} className={`${className} rtl:rotate-180`} />;
}

export default function LoginForm() {
  const router = useRouter();
  const { t, toggleLang } = useDashboardLocale();
  const loginMutation = useLoginMutation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loginMutation.isPending) return;

    setFormError(null);
    setFieldErrors({});

    try {
      const data = await loginMutation.mutateAsync({ email, password });
      const role = data?.user?.role;
      toast.success(t.login.welcomeBack);
      router.replace(
        role === 'super_admin' ? '/dashboard/super-admin' : '/dashboard'
      );
      router.refresh();
    } catch (err) {
      setFormError(err?.message || t.login.signInFailed);
      if (err?.errors) {
        setFieldErrors(err.errors);
      }
    }
  };

  return (
    <div className="studio-grid-bg grid min-h-dvh w-full grid-cols-1 overflow-x-clip lg:grid-cols-12">
      {/* Start Column — Minimal Brand Presentation Panel (Desktop only) */}
      <aside className="relative hidden flex-col justify-between border-e border-[var(--studio-border)] bg-[var(--studio-surface)]/80 p-10 lg:col-span-6 lg:flex xl:col-span-7 xl:p-14">
        {/* Top Brand Mark */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="text-sm font-bold tracking-tight text-[var(--studio-text)]">
            {t.brand}
          </span>
        </div>

        {/* Center Editorial Statement + 3 Quiet Pillars */}
        <div className="max-w-lg space-y-8">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--studio-accent)] rtl:font-sans rtl:tracking-normal">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--studio-accent)]"
              />
              {t.login.badge}
            </span>
            <h2 className="text-3xl font-black leading-[1.15] tracking-tight text-[var(--studio-text)] xl:text-4xl">
              {t.login.brandHeadline}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--studio-muted)]">
              {t.login.brandDescription}
            </p>
          </div>

          <div className="divide-y divide-[var(--studio-border)] rounded-xl border border-[var(--studio-border)] bg-[var(--studio-bg)]/50">
            {t.login.pillars.map((pillar, index) => {
              const Icon = PILLAR_ICONS[index] || Layers;
              return (
                <div key={pillar.title} className="flex items-start gap-3.5 px-4 py-3.5">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-elevated)] text-[var(--studio-accent)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--studio-text)]">
                      {pillar.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--studio-muted)]">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Note */}
        <p className="font-mono text-[11px] text-[var(--studio-muted)] rtl:font-sans">
          {t.login.footerNote}
        </p>
      </aside>

      {/* End Column — Focused Authentication Area */}
      <main className="flex flex-col justify-between p-4 sm:p-6 lg:col-span-6 lg:p-10 xl:col-span-5">
        {/* Top Bar: Mobile Brand Mark + Language Switcher */}
        <div className="flex items-center justify-between gap-3 lg:justify-end">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--studio-border-strong)] bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-sm font-bold text-[var(--studio-text)]">
              {t.brand}
            </span>
          </div>

          <LanguageSwitcher
            label={t.actions.switchLang}
            onToggle={toggleLang}
          />
        </div>

        {/* Centered Login Card */}
        <div className="mx-auto my-auto flex w-full max-w-[400px] flex-col py-6 sm:py-8">
          <div className="mb-6">
            <span className="mb-3 inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--studio-accent)] lg:hidden rtl:font-sans rtl:tracking-normal">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--studio-accent)]"
              />
              {t.login.badge}
            </span>
            <h1 className="text-2xl font-black tracking-tight text-[var(--studio-text)]">
              {t.login.title}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--studio-muted)]">
              {t.login.subtitle}
            </p>
          </div>

          <Card className="p-6 sm:p-7">
            {formError && (
              <div
                role="alert"
                className="mb-5 rounded-lg border border-[var(--studio-danger-border)] bg-[var(--studio-danger-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--studio-danger)]"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <FieldWrapper
                label={t.login.email}
                required
                error={fieldErrors.email?.[0]}
              >
                <Input
                  type="email"
                  name="email"
                  dir="ltr"
                  required
                  autoComplete="username"
                  disabled={loginMutation.isPending}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.login.emailPlaceholder}
                />
              </FieldWrapper>

              <FieldWrapper
                label={t.login.password}
                required
                error={fieldErrors.password?.[0]}
              >
                <div dir="ltr" className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    dir="ltr"
                    required
                    autoComplete="current-password"
                    disabled={loginMutation.isPending}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.login.passwordPlaceholder}
                    className="pe-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? t.login.hidePassword : t.login.showPassword
                    }
                    aria-pressed={showPassword}
                    disabled={loginMutation.isPending}
                    className="studio-focus-ring absolute end-2 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-[var(--studio-muted)] transition-colors hover:text-[var(--studio-text)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </FieldWrapper>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={loginMutation.isPending}
                  rightIcon={DirectionalArrowIcon}
                  className="w-full"
                >
                  {loginMutation.isPending ? t.login.submitting : t.login.submit}
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Mobile Footer Note */}
        <p className="text-center font-mono text-[11px] text-[var(--studio-muted)] lg:hidden rtl:font-sans">
          {t.login.footerNote}
        </p>
      </main>
    </div>
  );
}
