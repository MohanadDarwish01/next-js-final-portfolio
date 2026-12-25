'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  Activity,
  ArrowUpRight,
  Ban,
  Building2,
  Calendar,
  CheckCircle2,
  FolderKanban,
  Inbox,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  useCreateTenant,
  useImpersonateTenant,
  useSuperAdminAuditLogs,
  useSuperAdminStats,
  useSuperAdminTenants,
  useUpdateTenantStatus,
} from '@/lib/dashboard-api/hooks';

const STATUS_BADGES = {
  active: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300',
  suspended: 'border-rose-400/35 bg-rose-500/15 text-rose-300',
  trial: 'border-amber-400/35 bg-amber-500/15 text-amber-300',
};

const TARGET_TYPES = [
  'all',
  'Tenant',
  'User',
  'Project',
  'SiteSetting',
  'ContactMessage',
  'ServiceForm',
  'ServiceFormSubmission',
];

export default function SuperAdminOverviewClient() {
  const router = useRouter();

  // Tenant filters
  const [tenantSearch, setTenantSearch] = useState('');
  const [tenantStatusFilter, setTenantStatusFilter] = useState('all');

  // Provision form state
  const [showProvision, setShowProvision] = useState(false);
  const [newTenant, setNewTenant] = useState({
    name: '',
    slug: '',
    plan: 'pro',
    home_swiper_cap: 6,
    ownerName: '',
    ownerEmail: '',
    ownerPassword: '',
  });
  const [provisionErrors, setProvisionErrors] = useState({});

  // Audit log filters
  const [auditSearch, setAuditSearch] = useState('');
  const [auditAction, setAuditAction] = useState('');
  const [auditTarget, setAuditTarget] = useState('all');
  const [auditFrom, setAuditFrom] = useState('');
  const [auditTo, setAuditTo] = useState('');

  // Queries & Mutations
  const statsQuery = useSuperAdminStats();
  const tenantsQuery = useSuperAdminTenants();
  const auditQuery = useSuperAdminAuditLogs({
    search: auditSearch,
    action: auditAction,
    target_type: auditTarget === 'all' ? '' : auditTarget,
    from: auditFrom,
    to: auditTo,
  });

  const createTenant = useCreateTenant();
  const updateStatus = useUpdateTenantStatus();
  const impersonateTenant = useImpersonateTenant();

  const stats = statsQuery.data;
  const tenants = useMemo(() => {
    const raw = tenantsQuery.data?.data;
    return Array.isArray(raw) ? raw : raw?.data || [];
  }, [tenantsQuery.data]);

  const auditLogs = useMemo(() => {
    const raw = auditQuery.data?.data;
    return Array.isArray(raw) ? raw : raw?.data || [];
  }, [auditQuery.data]);

  const filteredTenants = useMemo(() => {
    const q = tenantSearch.trim().toLowerCase();
    return tenants.filter((t) => {
      if (tenantStatusFilter !== 'all' && t.status !== tenantStatusFilter) {
        return false;
      }
      if (!q) return true;
      return [t.name, t.slug, t.customDomain, t.plan]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [tenants, tenantSearch, tenantStatusFilter]);

  const handleToggleStatus = async (tenant) => {
    const nextStatus = tenant.status === 'suspended' ? 'active' : 'suspended';
    try {
      await updateStatus.mutateAsync({ id: tenant.id, status: nextStatus });
      toast.success(
        nextStatus === 'suspended'
          ? `Tenant "${tenant.slug}" suspended.`
          : `Tenant "${tenant.slug}" activated.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to update tenant status.');
    }
  };

  const handleEnterStudio = async (tenant) => {
    if (tenant.status === 'suspended') {
      toast.error('Activate this tenant before entering their studio.');
      return;
    }

    try {
      await impersonateTenant.mutateAsync(tenant.id);
      toast.success(`Entering ${tenant.slug}'s Studio...`);
      router.replace('/dashboard');
      router.refresh();
    } catch (err) {
      toast.error(
        err?.errors?.tenant?.[0] ||
          err?.message ||
          'Unable to start impersonation.'
      );
    }
  };

  const handleProvisionSubmit = async (e) => {
    e.preventDefault();
    setProvisionErrors({});

    try {
      await createTenant.mutateAsync({
        name: newTenant.name,
        slug: newTenant.slug,
        plan: newTenant.plan,
        settings: {
          home_swiper_cap: Number(newTenant.home_swiper_cap) || 6,
        },
        owner: {
          name: newTenant.ownerName || newTenant.name,
          email: newTenant.ownerEmail,
          password: newTenant.ownerPassword,
        },
      });
      toast.success(`Tenant "${newTenant.slug}" provisioned!`);
      setShowProvision(false);
      setNewTenant({
        name: '',
        slug: '',
        plan: 'pro',
        home_swiper_cap: 6,
        ownerName: '',
        ownerEmail: '',
        ownerPassword: '',
      });
    } catch (err) {
      if (err?.errors) {
        setProvisionErrors(err.errors);
      }
      toast.error(err?.message || 'Unable to provision tenant.');
    }
  };

  const kpis = [
    {
      label: 'Total Tenants',
      value: stats?.totalTenants ?? 0,
      icon: Building2,
      accent: true,
    },
    {
      label: 'Active / Suspended',
      value: `${stats?.activeTenants ?? 0} / ${stats?.suspendedTenants ?? 0}`,
      icon: ShieldCheck,
    },
    {
      label: 'Platform Users',
      value: stats?.totalUsers ?? 0,
      icon: Users,
    },
    {
      label: 'All Projects',
      value: stats?.totalProjects ?? 0,
      icon: FolderKanban,
    },
    {
      label: 'All Inquiries',
      value: stats?.totalMessages ?? 0,
      icon: Inbox,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b6f04a]/35 bg-[#b6f04a]/10 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.18em] text-[#b6f04a]">
            <ShieldCheck className="h-3 w-3" />
            SUPER ADMIN CONSOLE
          </span>
          <h1 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">
            Platform Governance &amp; Tenants
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Manage workspaces, suspend or activate tenants, enter any tenant studio via scoped impersonation, and inspect append-only audit logs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              statsQuery.refetch();
              tenantsQuery.refetch();
              auditQuery.refetch();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/12 bg-[#11130e] px-3 py-2 text-xs font-semibold text-zinc-300 hover:border-[#b6f04a] hover:text-[#b6f04a]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => setShowProvision((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#b6f04a] px-4 py-2 text-xs font-bold text-[#080a08] shadow-[0_0_24px_-6px_rgba(182,240,74,0.85)] hover:bg-[#c8f76c]"
          >
            {showProvision ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            <span>{showProvision ? 'Close' : 'Provision Tenant'}</span>
          </button>
        </div>
      </div>

      {/* Platform Summary KPIs */}
      {statsQuery.isError && (
        <div className="studio-card rounded-2xl border-rose-500/35 p-4 text-xs text-rose-200">
          {statsQuery.error?.message || 'Unable to load platform KPIs.'}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="studio-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-zinc-400">{card.label}</span>
                <Icon className="h-4 w-4 text-[#b6f04a]" />
              </div>
              <p
                className={`mt-3 font-mono text-2xl font-black ${
                  card.accent ? 'text-[#b6f04a]' : 'text-white'
                }`}
              >
                {statsQuery.isLoading ? '—' : card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Collapsible Provision Tenant Form */}
      {showProvision && (
        <form
          onSubmit={handleProvisionSubmit}
          className="studio-card space-y-4 rounded-2xl border-[#b6f04a]/30 p-5"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Sparkles className="h-4 w-4 text-[#b6f04a]" />
            <span>Provision New Portfolio Tenant</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Workspace Name</label>
              <input
                type="text"
                required
                value={newTenant.name}
                onChange={(e) => setNewTenant((p) => ({ ...p, name: e.target.value }))}
                placeholder="Studio Nova"
                className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
              />
              {provisionErrors.name?.[0] && (
                <p className="mt-1 text-[11px] text-rose-300">{provisionErrors.name[0]}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">Slug</label>
              <input
                type="text"
                required
                dir="ltr"
                value={newTenant.slug}
                onChange={(e) => setNewTenant((p) => ({ ...p, slug: e.target.value }))}
                placeholder="studio-nova"
                className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 font-mono text-xs text-white outline-none focus:border-[#b6f04a]"
              />
              {provisionErrors.slug?.[0] && (
                <p className="mt-1 text-[11px] text-rose-300">{provisionErrors.slug[0]}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs text-zinc-400">Plan</label>
                <select
                  value={newTenant.plan}
                  onChange={(e) => setNewTenant((p) => ({ ...p, plan: e.target.value }))}
                  className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-2.5 py-2 text-xs text-white"
                >
                  <option value="free">free</option>
                  <option value="pro">pro</option>
                  <option value="enterprise">enterprise</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-zinc-400">Swiper Cap</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={newTenant.home_swiper_cap}
                  onChange={(e) =>
                    setNewTenant((p) => ({ ...p, home_swiper_cap: e.target.value }))
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-2.5 py-2 font-mono text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">Owner Name</label>
              <input
                type="text"
                required
                value={newTenant.ownerName}
                onChange={(e) =>
                  setNewTenant((p) => ({ ...p, ownerName: e.target.value }))
                }
                placeholder="Alex Morgan"
                className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">Owner Email</label>
              <input
                type="email"
                required
                dir="ltr"
                value={newTenant.ownerEmail}
                onChange={(e) =>
                  setNewTenant((p) => ({ ...p, ownerEmail: e.target.value }))
                }
                placeholder="alex@studio-nova.com"
                className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 font-mono text-xs text-white outline-none focus:border-[#b6f04a]"
              />
              {provisionErrors['owner.email']?.[0] && (
                <p className="mt-1 text-[11px] text-rose-300">
                  {provisionErrors['owner.email'][0]}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-400">
                Owner Password (min 8)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newTenant.ownerPassword}
                onChange={(e) =>
                  setNewTenant((p) => ({ ...p, ownerPassword: e.target.value }))
                }
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
              />
              {provisionErrors['owner.password']?.[0] && (
                <p className="mt-1 text-[11px] text-rose-300">
                  {provisionErrors['owner.password'][0]}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={createTenant.isPending}
              className="cursor-pointer rounded-xl bg-[#b6f04a] px-4 py-2 text-xs font-bold text-[#080a08] hover:bg-[#c8f76c] disabled:opacity-50"
            >
              {createTenant.isPending ? 'Provisioning...' : 'Create Tenant'}
            </button>
          </div>
        </form>
      )}

      {/* 1. Tenants Management Table */}
      <section className="studio-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Building2 className="h-4 w-4 text-[#b6f04a]" />
            <span>Tenants ({filteredTenants.length})</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                value={tenantSearch}
                onChange={(e) => setTenantSearch(e.target.value)}
                placeholder="Search tenants..."
                className="rounded-xl border border-white/10 bg-[#0a0b09] py-1.5 ps-8 pe-3 text-xs text-white outline-none focus:border-[#b6f04a]"
              />
            </div>

            <select
              value={tenantStatusFilter}
              onChange={(e) => setTenantStatusFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-1.5 font-mono text-xs text-zinc-200 outline-none focus:border-[#b6f04a]"
            >
              <option value="all">All Statuses</option>
              <option value="active">active</option>
              <option value="suspended">suspended</option>
              <option value="trial">trial</option>
            </select>
          </div>
        </div>

        {tenantsQuery.isError ? (
          <p className="text-xs text-rose-300">
            {tenantsQuery.error?.message || 'Unable to load tenants.'}
          </p>
        ) : tenantsQuery.isLoading ? (
          <div className="h-36 animate-pulse rounded-xl bg-white/[0.03]" />
        ) : filteredTenants.length === 0 ? (
          <p className="py-6 text-center text-xs text-zinc-500">
            No tenants match your search.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="border-b border-white/10 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                <tr>
                  <th className="px-3 py-2.5 text-start">Tenant</th>
                  <th className="px-3 py-2.5 text-start">Plan</th>
                  <th className="px-3 py-2.5 text-start">Status</th>
                  <th className="px-3 py-2.5 text-start">Swiper Cap</th>
                  <th className="px-3 py-2.5 text-start">Usage</th>
                  <th className="px-3 py-2.5 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {filteredTenants.map((tenant) => {
                  const swiperCap = tenant.settings?.home_swiper_cap ?? 6;
                  const isSuspended = tenant.status === 'suspended';

                  return (
                    <tr key={tenant.id} className="hover:bg-white/[0.02]">
                      <td className="px-3 py-3">
                        <p className="font-semibold text-white">{tenant.name}</p>
                        <p className="font-mono text-[10px] text-zinc-500">
                          {tenant.slug}
                          {tenant.customDomain ? ` • ${tenant.customDomain}` : ''}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        <span className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] uppercase text-zinc-200">
                          {tenant.plan || 'free'}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                            STATUS_BADGES[tenant.status] || STATUS_BADGES.active
                          }`}
                        >
                          {tenant.status}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-mono text-zinc-300">
                        {swiperCap} slots
                      </td>
                      <td className="px-3 py-3 font-mono text-[11px] text-zinc-400">
                        {tenant.usersCount ?? 0} users • {tenant.projectsCount ?? 0} projects
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={updateStatus.isPending}
                            onClick={() => handleToggleStatus(tenant)}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                              isSuspended
                                ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                                : 'border-rose-400/35 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                            }`}
                          >
                            {isSuspended ? (
                              <>
                                <CheckCircle2 className="h-3 w-3" />
                                <span>Activate</span>
                              </>
                            ) : (
                              <>
                                <Ban className="h-3 w-3" />
                                <span>Suspend</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={isSuspended || impersonateTenant.isPending}
                            onClick={() => handleEnterStudio(tenant)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#b6f04a]/45 bg-[#b6f04a]/12 px-2.5 py-1 text-[11px] font-bold text-[#b6f04a] transition hover:bg-[#b6f04a] hover:text-[#080a08] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <span>Enter Studio</span>
                            <ArrowUpRight className="h-3 w-3 rtl:-scale-x-100" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 2. Append-Only Audit Logs Viewer */}
      <section className="studio-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Activity className="h-4 w-4 text-[#b6f04a]" />
            <span>Platform Audit Logs (Append-Only)</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Search actor, IP, tenant..."
                className="rounded-xl border border-white/10 bg-[#0a0b09] py-1.5 ps-8 pe-3 text-xs text-white outline-none focus:border-[#b6f04a]"
              />
            </div>

            <input
              type="text"
              value={auditAction}
              onChange={(e) => setAuditAction(e.target.value)}
              placeholder="Action (e.g. impersonation)"
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-1.5 font-mono text-xs text-white outline-none focus:border-[#b6f04a]"
            />

            <select
              value={auditTarget}
              onChange={(e) => setAuditTarget(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-2.5 py-1.5 font-mono text-xs text-zinc-200"
            >
              {TARGET_TYPES.map((tt) => (
                <option key={tt} value={tt}>
                  {tt === 'all' ? 'All Entities' : tt}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0a0b09] px-2.5 py-1 text-xs text-zinc-400">
              <Calendar className="h-3.5 w-3.5 text-[#b6f04a]" />
              <input
                type="date"
                value={auditFrom}
                onChange={(e) => setAuditFrom(e.target.value)}
                aria-label="From date"
                className="bg-transparent font-mono text-[11px] text-zinc-200 outline-none"
              />
              <span>→</span>
              <input
                type="date"
                value={auditTo}
                onChange={(e) => setAuditTo(e.target.value)}
                aria-label="To date"
                className="bg-transparent font-mono text-[11px] text-zinc-200 outline-none"
              />
            </div>
          </div>
        </div>

        {auditQuery.isError ? (
          <p className="text-xs text-rose-300">
            {auditQuery.error?.message || 'Unable to load audit logs.'}
          </p>
        ) : auditQuery.isLoading ? (
          <div className="h-36 animate-pulse rounded-xl bg-white/[0.03]" />
        ) : auditLogs.length === 0 ? (
          <p className="py-6 text-center text-xs text-zinc-500">
            No audit events recorded for the selected filters.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="border-b border-white/10 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                <tr>
                  <th className="px-3 py-2 text-start">Timestamp (UTC)</th>
                  <th className="px-3 py-2 text-start">Action</th>
                  <th className="px-3 py-2 text-start">Entity</th>
                  <th className="px-3 py-2 text-start">Tenant</th>
                  <th className="px-3 py-2 text-start">Actor</th>
                  <th className="px-3 py-2 text-end">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/[0.02]">
                    <td className="px-3 py-2.5 font-mono text-[11px] text-zinc-400">
                      {log.created_at
                        ? new Date(log.created_at).toISOString().replace('T', ' ').slice(0, 19)
                        : '—'}
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="rounded-md border border-[#b6f04a]/30 bg-[#b6f04a]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#b6f04a]">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-zinc-300">
                      {log.target_type || 'system'}
                      {log.target_id ? ` #${log.target_id}` : ''}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-zinc-400">
                      {log.tenant?.slug || 'platform'}
                    </td>
                    <td className="px-3 py-2.5 text-zinc-200">
                      {log.actor?.name || 'System'}{' '}
                      {log.actor_role && (
                        <span className="font-mono text-[10px] text-zinc-500">
                          ({log.actor_role})
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-end font-mono text-[11px] text-zinc-500">
                      {log.ip_address || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
