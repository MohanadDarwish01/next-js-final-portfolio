'use client';

import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Globe,
  Link2,
  Navigation,
  Plus,
  Save,
  Settings,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  useAdminHero,
  useAdminNavigation,
  useAdminSocials,
  useAdminStats,
  useCreateNavigationItem,
  useCreateSocialLink,
  useCreateStatItem,
  useDeleteNavigationItem,
  useDeleteSocialLink,
  useDeleteStatItem,
  useReorderNavigation,
  useReorderSocials,
  useReorderStats,
  useSiteSettings,
  useUpdateHero,
  useUpdateNavigationItem,
  useUpdateSiteSettings,
  useUpdateSocialLink,
  useUpdateStatItem,
  useUploadSiteMedia,
} from '@/lib/dashboard-api/hooks';
import ConfirmDeleteModal from './ConfirmDeleteModal';

const TABS = [
  { id: 'general', label: 'General & Media', icon: Settings },
  { id: 'navigation', label: 'Header & Footer Tabs', icon: Navigation },
  { id: 'socials', label: 'Social Links', icon: Link2 },
  { id: 'home', label: 'Home (Hero & Stats)', icon: Sparkles },
];

const PLATFORMS = ['github', 'linkedin', 'facebook', 'instagram', 'whatsapp', 'tiktok'];

export default function SettingsGlobalsClient() {
  const [activeTab, setActiveTab] = useState('general');
  const [lang, setLang] = useState('en');
  const [deleteDialog, setDeleteDialog] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  // Queries
  const settingsQ = useSiteSettings();
  const navQ = useAdminNavigation();
  const socialsQ = useAdminSocials();
  const heroQ = useAdminHero();
  const statsQ = useAdminStats();

  // Mutations
  const updateSettings = useUpdateSiteSettings();
  const uploadMedia = useUploadSiteMedia();
  const createNav = useCreateNavigationItem();
  const updateNav = useUpdateNavigationItem();
  const deleteNav = useDeleteNavigationItem();
  const reorderNav = useReorderNavigation();
  const createSocial = useCreateSocialLink();
  const updateSocial = useUpdateSocialLink();
  const deleteSocial = useDeleteSocialLink();
  const reorderSocials = useReorderSocials();
  const updateHero = useUpdateHero();
  const createStat = useCreateStatItem();
  const updateStat = useUpdateStatItem();
  const deleteStat = useDeleteStatItem();
  const reorderStats = useReorderStats();

  // General state
  const [general, setGeneral] = useState({
    brand_name: { en: '', ar: '' },
    brand_tagline: { en: '', ar: '' },
    availability_label: { en: '', ar: '' },
    is_available: true,
    email: '',
    phone: '',
    location: { en: '', ar: '' },
  });

  // Hero state
  const [heroForm, setHeroForm] = useState({
    typewriter_prefix: { en: '', ar: '' },
    typewriter_words_text: { en: '', ar: '' },
    primary_cta_label: { en: '', ar: '' },
    primary_cta_href: '#portfolio',
    secondary_cta_label: { en: '', ar: '' },
    secondary_cta_href: '#contact',
  });

  // New item forms
  const [newNav, setNewNav] = useState({
    location: 'header',
    labelEn: '',
    labelAr: '',
    href: '',
    is_external: false,
    group_key: 'quick_links',
  });
  const [newSocial, setNewSocial] = useState({
    platform: 'github',
    url: '',
    labelEn: '',
    labelAr: '',
  });
  const [newStat, setNewStat] = useState({
    slot_key: '',
    value: 0,
    suffix: '+',
    titleEn: '',
    titleAr: '',
  });

  const [syncedSettingsKey, setSyncedSettingsKey] = useState(null);
  const serverSettings = settingsQ.data?.data || null;
  if (serverSettings && (serverSettings.updated_at || 'init') !== syncedSettingsKey) {
    setSyncedSettingsKey(serverSettings.updated_at || 'init');
    setGeneral({
      brand_name: {
        en: serverSettings.brand_name?.en || '',
        ar: serverSettings.brand_name?.ar || '',
      },
      brand_tagline: {
        en: serverSettings.brand_tagline?.en || '',
        ar: serverSettings.brand_tagline?.ar || '',
      },
      availability_label: {
        en: serverSettings.availability_label?.en || '',
        ar: serverSettings.availability_label?.ar || '',
      },
      is_available: Boolean(serverSettings.is_available),
      email: serverSettings.email || '',
      phone: serverSettings.phone || '',
      location: {
        en: serverSettings.location?.en || '',
        ar: serverSettings.location?.ar || '',
      },
    });
  }

  const [syncedHeroKey, setSyncedHeroKey] = useState(null);
  const serverHero = heroQ.data?.data || null;
  if (serverHero && (serverHero.updated_at || 'init') !== syncedHeroKey) {
    setSyncedHeroKey(serverHero.updated_at || 'init');
    setHeroForm({
      typewriter_prefix: {
        en: serverHero.typewriter_prefix?.en || '',
        ar: serverHero.typewriter_prefix?.ar || '',
      },
      typewriter_words_text: {
        en: Array.isArray(serverHero.typewriter_words?.en)
          ? serverHero.typewriter_words.en.join(', ')
          : '',
        ar: Array.isArray(serverHero.typewriter_words?.ar)
          ? serverHero.typewriter_words.ar.join(', ')
          : '',
      },
      primary_cta_label: {
        en: serverHero.primary_cta_label?.en || '',
        ar: serverHero.primary_cta_label?.ar || '',
      },
      primary_cta_href: serverHero.primary_cta_href || '#portfolio',
      secondary_cta_label: {
        en: serverHero.secondary_cta_label?.en || '',
        ar: serverHero.secondary_cta_label?.ar || '',
      },
      secondary_cta_href: serverHero.secondary_cta_href || '#contact',
    });
  }

  const navItems = useMemo(() => navQ.data?.data || [], [navQ.data]);
  const headerTabs = useMemo(
    () => navItems.filter((i) => i.location === 'header'),
    [navItems]
  );
  const footerTabs = useMemo(
    () => navItems.filter((i) => i.location === 'footer'),
    [navItems]
  );
  const socials = useMemo(() => socialsQ.data?.data || [], [socialsQ.data]);
  const stats = useMemo(() => statsQ.data?.data || [], [statsQ.data]);

  const handleUpload = async (collection, file) => {
    if (!file) return;
    if (file.type === 'image/svg+xml') {
      toast.error('SVG uploads are rejected.');
      return;
    }
    try {
      await uploadMedia.mutateAsync({ collection, file });
      toast.success(`${collection.toUpperCase()} uploaded!`);
    } catch (err) {
      toast.error(err?.message || 'Upload failed.');
    }
  };

  const handleMove = async (list, idx, delta, reorderMutation) => {
    const target = idx + delta;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    try {
      await reorderMutation.mutateAsync(next.map((i) => i.id));
      toast.success('Order saved.');
    } catch (err) {
      toast.error(err?.message || 'Reorder failed.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
            Settings &amp; Site Globals
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Configure brand identity, private CV, dynamic Header/Footer tabs, socials, Hero copy, and Bento stats.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-[#0a0b09] p-1">
          {['en', 'ar'].map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => setLang(loc)}
              className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase ${
                lang === loc
                  ? 'bg-[#b6f04a] text-[#080a08]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Globe className="me-1 inline h-3 w-3" />
              {loc}
            </button>
          ))}
        </div>
      </div>

      {/* Studio Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? 'border-[#b6f04a]/45 bg-[#b6f04a]/15 text-[#b6f04a]'
                  : 'border-white/10 bg-[#11130e] text-zinc-400 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: GENERAL & MEDIA */}
      {activeTab === 'general' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await updateSettings.mutateAsync(general);
                toast.success('Site settings updated!');
              } catch (err) {
                toast.error(err?.message || 'Save failed.');
              }
            }}
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            className="studio-card space-y-4 rounded-2xl p-5 lg:col-span-7"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">
                Brand &amp; Contact ({lang.toUpperCase()})
              </h2>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#b6f04a]">
                <input
                  type="checkbox"
                  checked={general.is_available}
                  onChange={(e) =>
                    setGeneral((p) => ({ ...p, is_available: e.target.checked }))
                  }
                  className="accent-[#b6f04a]"
                />
                <span>Available for Freelance</span>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={general.brand_name[lang]}
                onChange={(e) =>
                  setGeneral((p) => ({
                    ...p,
                    brand_name: { ...p.brand_name, [lang]: e.target.value },
                  }))
                }
                placeholder="Brand Name"
                className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={general.brand_tagline[lang]}
                onChange={(e) =>
                  setGeneral((p) => ({
                    ...p,
                    brand_tagline: { ...p.brand_tagline, [lang]: e.target.value },
                  }))
                }
                placeholder="Tagline"
                className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
              />
              <input
                type="email"
                dir="ltr"
                value={general.email}
                onChange={(e) => setGeneral((p) => ({ ...p, email: e.target.value }))}
                placeholder="Email"
                className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 font-mono text-xs text-white"
              />
              <input
                type="text"
                dir="ltr"
                value={general.phone}
                onChange={(e) => setGeneral((p) => ({ ...p, phone: e.target.value }))}
                placeholder="Phone"
                className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 font-mono text-xs text-white"
              />
              <input
                type="text"
                value={general.location[lang]}
                onChange={(e) =>
                  setGeneral((p) => ({
                    ...p,
                    location: { ...p.location, [lang]: e.target.value },
                  }))
                }
                placeholder="Location"
                className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={general.availability_label[lang]}
                onChange={(e) =>
                  setGeneral((p) => ({
                    ...p,
                    availability_label: {
                      ...p.availability_label,
                      [lang]: e.target.value,
                    },
                  }))
                }
                placeholder="Availability Badge Label"
                className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
              />
            </div>

            <button
              type="submit"
              disabled={updateSettings.isPending}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#b6f04a] px-4 py-2 text-xs font-bold text-[#080a08] hover:bg-[#c8f76c]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save Settings</span>
            </button>
          </form>

          {/* Media Uploads */}
          <div className="studio-card space-y-3 rounded-2xl p-5 lg:col-span-5">
            <h2 className="text-sm font-bold text-white">
              Brand Media &amp; Private CV
            </h2>
            {[
              ['logo', 'Signature Logo (PNG/WebP)', 'image/png,image/webp'],
              ['portrait', 'About Portrait (PNG/WebP)', 'image/png,image/webp'],
              ['cv', 'Private CV (PDF only)', 'application/pdf'],
            ].map(([col, label, accept]) => (
              <div
                key={col}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0a0b09] p-3"
              >
                <div>
                  <p className="text-xs font-semibold text-white">{label}</p>
                  <p className="font-mono text-[10px] text-zinc-500">
                    {settingsQ.data?.data?.media?.[col] ? 'Uploaded ✓' : 'Not uploaded'}
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#b6f04a]/40 bg-[#b6f04a]/10 px-3 py-1.5 text-xs font-bold text-[#b6f04a] hover:bg-[#b6f04a] hover:text-[#080a08]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept={accept}
                    onChange={(e) => handleUpload(col, e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: HEADER & FOOTER TABS */}
      {activeTab === 'navigation' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createNav.mutateAsync({
                  location: newNav.location,
                  label: { en: newNav.labelEn, ar: newNav.labelAr || newNav.labelEn },
                  href: newNav.href,
                  is_external: newNav.is_external,
                  is_enabled: true,
                  group_key: newNav.location === 'footer' ? newNav.group_key : null,
                });
                toast.success('Navigation tab added.');
                setNewNav((p) => ({ ...p, labelEn: '', labelAr: '', href: '' }));
              } catch (err) {
                toast.error(err?.message || 'Unable to add tab.');
              }
            }}
            className="studio-card grid grid-cols-1 gap-3 rounded-2xl p-5 sm:grid-cols-6"
          >
            <select
              value={newNav.location}
              onChange={(e) => setNewNav((p) => ({ ...p, location: e.target.value }))}
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
            >
              <option value="header">Header</option>
              <option value="footer">Footer</option>
            </select>
            <input
              type="text"
              required
              value={newNav.labelEn}
              onChange={(e) => setNewNav((p) => ({ ...p, labelEn: e.target.value }))}
              placeholder="Label EN"
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              dir="rtl"
              value={newNav.labelAr}
              onChange={(e) => setNewNav((p) => ({ ...p, labelAr: e.target.value }))}
              placeholder="الاسم بالعربية"
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              required
              dir="ltr"
              value={newNav.href}
              onChange={(e) => setNewNav((p) => ({ ...p, href: e.target.value }))}
              placeholder="/projects or https://..."
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 font-mono text-xs text-white"
            />
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={newNav.is_external}
                onChange={(e) =>
                  setNewNav((p) => ({ ...p, is_external: e.target.checked }))
                }
                className="accent-[#b6f04a]"
              />
              <span>External</span>
            </label>
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#b6f04a] px-3 py-2 text-xs font-bold text-[#080a08]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Tab</span>
            </button>
          </form>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {[
              ['Header Tabs', headerTabs],
              ['Footer Tabs', footerTabs],
            ].map(([heading, list]) => (
              <div key={heading} className="studio-card space-y-2.5 rounded-2xl p-5">
                <h2 className="text-sm font-bold text-white">
                  {heading} ({list.length})
                </h2>
                {list.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-white">
                        {item.label?.[lang] || item.label?.en}{' '}
                        <span className="font-mono text-[10px] text-zinc-500">
                          {item.href}
                        </span>
                      </p>
                      {item.group_key && (
                        <span className="font-mono text-[10px] text-[#b6f04a]">
                          group: {item.group_key}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateNav.mutate({
                            id: item.id,
                            payload: {
                              ...item,
                              is_enabled: !item.is_enabled,
                            },
                          })
                        }
                        className={`cursor-pointer rounded-md px-2 py-0.5 font-mono text-[10px] ${
                          item.is_enabled
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-zinc-700/40 text-zinc-400'
                        }`}
                      >
                        {item.is_enabled ? 'ON' : 'OFF'}
                      </button>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(list, idx, -1, reorderNav)}
                        className="cursor-pointer p-1 text-zinc-400 hover:text-[#b6f04a] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === list.length - 1}
                        onClick={() => handleMove(list, idx, 1, reorderNav)}
                        className="cursor-pointer p-1 text-zinc-400 hover:text-[#b6f04a] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError(null);
                          setDeleteDialog({
                            kind: 'nav',
                            id: item.id,
                            entityType: 'Navigation Tab',
                            itemName: item.label?.[lang] || item.label?.en || item.href,
                          });
                        }}
                        className="cursor-pointer p-1 text-zinc-500 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SOCIAL LINKS */}
      {activeTab === 'socials' && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createSocial.mutateAsync({
                  platform: newSocial.platform,
                  url: newSocial.url,
                  label: {
                    en: newSocial.labelEn || newSocial.platform,
                    ar: newSocial.labelAr || newSocial.labelEn || newSocial.platform,
                  },
                  show_in_hero: true,
                  show_in_footer: true,
                  is_active: true,
                });
                toast.success('Social link added.');
                setNewSocial((p) => ({ ...p, url: '', labelEn: '', labelAr: '' }));
              } catch (err) {
                toast.error(err?.message || 'Unable to add social link.');
              }
            }}
            className="studio-card grid grid-cols-1 gap-3 rounded-2xl p-5 sm:grid-cols-5"
          >
            <select
              value={newSocial.platform}
              onChange={(e) =>
                setNewSocial((p) => ({ ...p, platform: e.target.value }))
              }
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 font-mono text-xs text-white"
            >
              {PLATFORMS.map((pl) => (
                <option key={pl} value={pl}>
                  {pl}
                </option>
              ))}
            </select>
            <input
              type="url"
              required
              dir="ltr"
              value={newSocial.url}
              onChange={(e) => setNewSocial((p) => ({ ...p, url: e.target.value }))}
              placeholder="https://..."
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 font-mono text-xs text-white"
            />
            <input
              type="text"
              value={newSocial.labelEn}
              onChange={(e) =>
                setNewSocial((p) => ({ ...p, labelEn: e.target.value }))
              }
              placeholder="Label EN"
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              dir="rtl"
              value={newSocial.labelAr}
              onChange={(e) =>
                setNewSocial((p) => ({ ...p, labelAr: e.target.value }))
              }
              placeholder="الاسم بالعربية"
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-[#b6f04a] px-3 py-2 text-xs font-bold text-[#080a08]"
            >
              + Add Social
            </button>
          </form>

          <div className="studio-card space-y-2.5 rounded-2xl p-5">
            {socials.map((soc, idx) => (
              <div
                key={soc.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0a0b09] px-3.5 py-2.5 text-xs"
              >
                <div>
                  <span className="font-mono font-bold uppercase text-[#b6f04a]">
                    {soc.platform}
                  </span>
                  <span className="ms-2 font-mono text-zinc-400">{soc.url}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateSocial.mutate({
                        id: soc.id,
                        payload: {
                          platform: soc.platform,
                          url: soc.url,
                          label: soc.label,
                          is_active: !soc.is_active,
                        },
                      })
                    }
                    className={`cursor-pointer rounded-md px-2 py-0.5 font-mono text-[10px] ${
                      soc.is_active
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-zinc-700/40 text-zinc-400'
                    }`}
                  >
                    {soc.is_active ? 'Active' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(socials, idx, -1, reorderSocials)}
                    className="cursor-pointer p-1 text-zinc-400 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === socials.length - 1}
                    onClick={() => handleMove(socials, idx, 1, reorderSocials)}
                    className="cursor-pointer p-1 text-zinc-400 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError(null);
                      setDeleteDialog({
                        kind: 'social',
                        id: soc.id,
                        entityType: 'Social Link',
                        itemName: soc.platform,
                      });
                    }}
                    className="cursor-pointer p-1 text-zinc-500 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: HOME CONTENT (HERO & STATS) */}
      {activeTab === 'home' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await updateHero.mutateAsync({
                  typewriter_prefix: heroForm.typewriter_prefix,
                  typewriter_words: {
                    en: heroForm.typewriter_words_text.en
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                    ar: heroForm.typewriter_words_text.ar
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                  primary_cta_label: heroForm.primary_cta_label,
                  primary_cta_href: heroForm.primary_cta_href,
                  secondary_cta_label: heroForm.secondary_cta_label,
                  secondary_cta_href: heroForm.secondary_cta_href,
                });
                toast.success('Hero copy updated!');
              } catch (err) {
                toast.error(err?.message || 'Unable to update hero.');
              }
            }}
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            className="studio-card space-y-3 rounded-2xl p-5"
          >
            <h2 className="text-sm font-bold text-white">
              Hero Section ({lang.toUpperCase()})
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={heroForm.typewriter_prefix[lang]}
                onChange={(e) =>
                  setHeroForm((p) => ({
                    ...p,
                    typewriter_prefix: {
                      ...p.typewriter_prefix,
                      [lang]: e.target.value,
                    },
                  }))
                }
                placeholder="Typewriter Prefix"
                className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={heroForm.typewriter_words_text[lang]}
                onChange={(e) =>
                  setHeroForm((p) => ({
                    ...p,
                    typewriter_words_text: {
                      ...p.typewriter_words_text,
                      [lang]: e.target.value,
                    },
                  }))
                }
                placeholder="Typewriter Words (comma-separated)"
                className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={heroForm.primary_cta_label[lang]}
                onChange={(e) =>
                  setHeroForm((p) => ({
                    ...p,
                    primary_cta_label: {
                      ...p.primary_cta_label,
                      [lang]: e.target.value,
                    },
                  }))
                }
                placeholder="Primary CTA Label"
                className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={heroForm.secondary_cta_label[lang]}
                onChange={(e) =>
                  setHeroForm((p) => ({
                    ...p,
                    secondary_cta_label: {
                      ...p.secondary_cta_label,
                      [lang]: e.target.value,
                    },
                  }))
                }
                placeholder="Secondary CTA Label"
                className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              disabled={updateHero.isPending}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#b6f04a] px-4 py-2 text-xs font-bold text-[#080a08]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save Hero</span>
            </button>
          </form>

          {/* Stats Manager */}
          <div className="studio-card space-y-4 rounded-2xl p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <BarChart3 className="h-4 w-4 text-[#b6f04a]" />
              <span>Bento Stat Items ({stats.length})</span>
            </div>

            <div className="space-y-2.5">
              {stats.map((st, idx) => (
                <div
                  key={st.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0a0b09] px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-base font-black text-[#b6f04a]">
                      {st.value}
                      {st.suffix}
                    </span>
                    <div>
                      <p className="font-semibold text-white">
                        {st.title?.[lang] || st.title?.en}
                      </p>
                      <p className="font-mono text-[10px] text-zinc-500">
                        slot: {st.slot_key}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        updateStat.mutate({
                          id: st.id,
                          payload: {
                            value: st.value + 1,
                            suffix: st.suffix,
                            title: st.title,
                          },
                        })
                      }
                      className="cursor-pointer rounded-md border border-white/10 px-2 py-0.5 font-mono text-[10px] text-[#b6f04a]"
                    >
                      +1
                    </button>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(stats, idx, -1, reorderStats)}
                      className="cursor-pointer p-1 text-zinc-400 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === stats.length - 1}
                      onClick={() => handleMove(stats, idx, 1, reorderStats)}
                      className="cursor-pointer p-1 text-zinc-400 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError(null);
                        setDeleteDialog({
                          kind: 'stat',
                          id: st.id,
                          entityType: 'Stat Item',
                          itemName: st.title?.[lang] || st.title?.en || st.slot_key,
                        });
                      }}
                      className="cursor-pointer p-1 text-zinc-500 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await createStat.mutateAsync({
                    slot_key: newStat.slot_key,
                    value: Number(newStat.value) || 0,
                    suffix: newStat.suffix,
                    title: {
                      en: newStat.titleEn,
                      ar: newStat.titleAr || newStat.titleEn,
                    },
                  });
                  toast.success('Stat item added.');
                  setNewStat({
                    slot_key: '',
                    value: 0,
                    suffix: '+',
                    titleEn: '',
                    titleAr: '',
                  });
                } catch (err) {
                  toast.error(err?.message || 'Unable to add stat.');
                }
              }}
              className="grid grid-cols-1 gap-2 pt-2 sm:grid-cols-6"
            >
              <input
                type="text"
                required
                dir="ltr"
                value={newStat.slot_key}
                onChange={(e) =>
                  setNewStat((p) => ({ ...p, slot_key: e.target.value }))
                }
                placeholder="slot_key"
                className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-1.5 font-mono text-xs text-white"
              />
              <input
                type="number"
                required
                value={newStat.value}
                onChange={(e) =>
                  setNewStat((p) => ({ ...p, value: e.target.value }))
                }
                placeholder="Value"
                className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-1.5 font-mono text-xs text-white"
              />
              <input
                type="text"
                value={newStat.suffix}
                onChange={(e) =>
                  setNewStat((p) => ({ ...p, suffix: e.target.value }))
                }
                placeholder="Suffix (+, %)"
                className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-1.5 font-mono text-xs text-white"
              />
              <input
                type="text"
                required
                value={newStat.titleEn}
                onChange={(e) =>
                  setNewStat((p) => ({ ...p, titleEn: e.target.value }))
                }
                placeholder="Title EN"
                className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-1.5 text-xs text-white"
              />
              <input
                type="text"
                dir="rtl"
                value={newStat.titleAr}
                onChange={(e) =>
                  setNewStat((p) => ({ ...p, titleAr: e.target.value }))
                }
                placeholder="العنوان بالعربية"
                className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-1.5 text-xs text-white"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-[#b6f04a] px-3 py-1.5 text-xs font-bold text-[#080a08]"
              >
                + Add Stat
              </button>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteDialog)}
        entityType={deleteDialog?.entityType || 'Item'}
        itemName={deleteDialog?.itemName || ''}
        isPending={
          deleteNav.isPending || deleteSocial.isPending || deleteStat.isPending
        }
        error={deleteError}
        onClose={() => {
          setDeleteDialog(null);
          setDeleteError(null);
        }}
        onConfirm={async () => {
          if (!deleteDialog) return;
          setDeleteError(null);
          try {
            if (deleteDialog.kind === 'nav') {
              await deleteNav.mutateAsync(deleteDialog.id);
              toast.success('Navigation tab deleted.');
            } else if (deleteDialog.kind === 'social') {
              await deleteSocial.mutateAsync(deleteDialog.id);
              toast.success('Social link deleted.');
            } else if (deleteDialog.kind === 'stat') {
              await deleteStat.mutateAsync(deleteDialog.id);
              toast.success('Stat item deleted.');
            }
            setDeleteDialog(null);
          } catch (err) {
            const msg = err?.message || 'Unable to delete item.';
            setDeleteError(msg);
            toast.error(msg);
          }
        }}
      />
    </div>
  );
}
