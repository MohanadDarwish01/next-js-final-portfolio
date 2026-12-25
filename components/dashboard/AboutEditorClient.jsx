'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  FileText,
  Image as ImageIcon,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  useAdminAbout,
  useUpdateAdminAbout,
  useUploadSiteMedia,
} from '@/lib/dashboard-api/hooks';

const EMPTY_FORM = {
  badge: { en: '', ar: '' },
  heading: { en: '', ar: '' },
  bio: { en: '', ar: '' },
  primary_cta: { label: { en: 'Get in touch', ar: 'تواصل معي' }, href: '/contact' },
  secondary_cta: {
    label: { en: 'Download Resume', ar: 'تحميل السيرة الذاتية' },
    href: '/api/v1/cv/download',
  },
  trust_strip: {
    label: { en: '', ar: '' },
    note: { en: '', ar: '' },
    clients: [],
  },
  stats: [],
  experience_title: { en: 'Work Experience Timeline', ar: 'الخبرات العملية' },
  experience: [],
  skills_title: { en: 'Skills Matrix', ar: 'المهارات التقنية' },
  skills: [],
};

function normalizeAbout(data) {
  if (!data) return EMPTY_FORM;
  return {
    badge: { en: data.badge?.en || '', ar: data.badge?.ar || '' },
    heading: { en: data.heading?.en || '', ar: data.heading?.ar || '' },
    bio: { en: data.bio?.en || '', ar: data.bio?.ar || '' },
    primary_cta: {
      label: {
        en: data.primary_cta?.label?.en || 'Get in touch',
        ar: data.primary_cta?.label?.ar || 'تواصل معي',
      },
      href: data.primary_cta?.href || '/contact',
    },
    secondary_cta: {
      label: {
        en: data.secondary_cta?.label?.en || 'Download Resume',
        ar: data.secondary_cta?.label?.ar || 'تحميل السيرة الذاتية',
      },
      href: data.secondary_cta?.href || '/api/v1/cv/download',
    },
    trust_strip: {
      label: {
        en: data.trust_strip?.label?.en || '',
        ar: data.trust_strip?.label?.ar || '',
      },
      note: {
        en: data.trust_strip?.note?.en || '',
        ar: data.trust_strip?.note?.ar || '',
      },
      clients: Array.isArray(data.trust_strip?.clients)
        ? data.trust_strip.clients.map((c) => ({
            name: c.name || '',
            icon: c.icon || '',
            logoUrl: c.logoUrl || '',
          }))
        : [],
    },
    stats: Array.isArray(data.stats)
      ? data.stats.map((s, idx) => ({
          id: s.id || `stat-${idx + 1}`,
          value: s.value || '',
          label: { en: s.label?.en || '', ar: s.label?.ar || '' },
          visual: s.visual || '',
          meta: { en: s.meta?.en || '', ar: s.meta?.ar || '' },
        }))
      : [],
    experience_title: {
      en: data.experience_title?.en || 'Work Experience Timeline',
      ar: data.experience_title?.ar || 'الخبرات العملية',
    },
    experience: Array.isArray(data.experience)
      ? data.experience.map((e, idx) => ({
          id: e.id || `exp-${idx + 1}`,
          role: { en: e.role?.en || '', ar: e.role?.ar || '' },
          company: { en: e.company?.en || '', ar: e.company?.ar || '' },
          period: { en: e.period?.en || '', ar: e.period?.ar || '' },
          summary: { en: e.summary?.en || '', ar: e.summary?.ar || '' },
        }))
      : [],
    skills_title: {
      en: data.skills_title?.en || 'Skills Matrix',
      ar: data.skills_title?.ar || 'المهارات التقنية',
    },
    skills: Array.isArray(data.skills)
      ? data.skills.map((sk, idx) => ({
          id: sk.id || `skill-${idx + 1}`,
          category: { en: sk.category?.en || '', ar: sk.category?.ar || '' },
          items: { en: sk.items?.en || '', ar: sk.items?.ar || '' },
          level: sk.level ?? 90,
        }))
      : [],
  };
}

export default function AboutEditorClient() {
  const { data: res, isLoading, isError, error } = useAdminAbout();
  const updateAbout = useUpdateAdminAbout();
  const uploadMedia = useUploadSiteMedia();

  const [lang, setLang] = useState('en');
  const [form, setForm] = useState(EMPTY_FORM);
  const [syncedKey, setSyncedKey] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const remoteData = res?.data;
  const media = res?.media || {};
  const remoteKey = remoteData
    ? `${remoteData.id}:${remoteData.updated_at || ''}`
    : null;

  if (remoteKey && remoteKey !== syncedKey) {
    setSyncedKey(remoteKey);
    setForm(normalizeAbout(remoteData));
  }

  const isRtl = lang === 'ar';

  const handleSave = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    try {
      await updateAbout.mutateAsync(form);
      toast.success('About page updated and public cache refreshed.');
    } catch (err) {
      if (err?.errors) {
        setFieldErrors(err.errors);
      }
      toast.error(err?.message || 'Unable to save About page.');
    }
  };

  const handleMediaUpload = async (collection, file) => {
    if (!file) return;
    try {
      await uploadMedia.mutateAsync({ collection, file });
      toast.success(
        collection === 'cv' ? 'CV PDF uploaded.' : 'Portrait image updated.'
      );
    } catch (err) {
      toast.error(err?.message || `Unable to upload ${collection}.`);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-40 animate-pulse rounded-2xl border border-white/10 bg-[#11130e]"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="studio-card rounded-2xl border-rose-500/35 p-5 text-xs text-rose-200">
        {error?.message || 'Unable to load About profile.'}
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Bar: Locale Toggle + Save */}
      <div className="studio-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="inline-flex rounded-xl border border-white/10 bg-[#0a0b09] p-1">
          {['en', 'ar'].map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              className={`cursor-pointer rounded-lg px-3 py-1 font-mono text-xs font-bold uppercase ${
                lang === code
                  ? 'bg-[#b6f04a] text-[#080a08]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {code === 'en' ? 'English (LTR)' : 'العربية (RTL)'}
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={updateAbout.isPending}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#b6f04a] px-4 py-2 text-xs font-bold text-[#080a08] hover:bg-[#c8f76c] disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {updateAbout.isPending ? 'Saving...' : 'Save About Page'}
        </button>
      </div>

      {Object.keys(fieldErrors).length > 0 && (
        <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-xs text-rose-200">
          <p className="font-semibold">Please fix the following validation errors:</p>
          <ul className="mt-1.5 list-disc space-y-0.5 ps-5">
            {Object.entries(fieldErrors).map(([key, msgs]) => (
              <li key={key}>
                <span className="font-mono">{key}</span>: {Array.isArray(msgs) ? msgs[0] : msgs}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Portrait & CV Media */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="studio-card flex items-center justify-between gap-4 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#b6f04a]/15 text-[#b6f04a]">
              <ImageIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-white">About Portrait</p>
              <p className="text-xs text-zinc-400">
                {media.portrait ? 'Uploaded (PNG/WebP)' : 'Using default fallback'}
              </p>
            </div>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-[#0a0b09] px-3 py-2 text-xs font-semibold text-white hover:border-[#b6f04a]">
            <Upload className="h-3.5 w-3.5 text-[#b6f04a]" />
            Upload
            <input
              type="file"
              accept="image/png,image/webp"
              className="hidden"
              onChange={(e) => handleMediaUpload('portrait', e.target.files?.[0])}
            />
          </label>
        </div>

        <div className="studio-card flex items-center justify-between gap-4 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#b6f04a]/15 text-[#b6f04a]">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-white">Resume / CV (PDF)</p>
              <p className="text-xs text-zinc-400">
                {media.cv ? 'Private CV ready for download' : 'No PDF uploaded yet'}
              </p>
            </div>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-[#0a0b09] px-3 py-2 text-xs font-semibold text-white hover:border-[#b6f04a]">
            <Upload className="h-3.5 w-3.5 text-[#b6f04a]" />
            Upload PDF
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => handleMediaUpload('cv', e.target.files?.[0])}
            />
          </label>
        </div>
      </div>

      {/* Hero Intro Copy */}
      <section dir={isRtl ? 'rtl' : 'ltr'} className="studio-card space-y-4 rounded-2xl p-5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#b6f04a]">
          Hero Intro ({lang.toUpperCase()})
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-zinc-400">Badge</label>
            <input
              type="text"
              value={form.badge[lang]}
              onChange={(e) =>
                setForm((p) => ({ ...p, badge: { ...p.badge, [lang]: e.target.value } }))
              }
              className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-sm text-white outline-none focus:border-[#b6f04a]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-zinc-400">Heading</label>
            <input
              type="text"
              value={form.heading[lang]}
              onChange={(e) =>
                setForm((p) => ({ ...p, heading: { ...p.heading, [lang]: e.target.value } }))
              }
              className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-sm text-white outline-none focus:border-[#b6f04a]"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs text-zinc-400">Bio</label>
          <textarea
            rows={3}
            value={form.bio[lang]}
            onChange={(e) =>
              setForm((p) => ({ ...p, bio: { ...p.bio, [lang]: e.target.value } }))
            }
            className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-sm text-white outline-none focus:border-[#b6f04a]"
          />
        </div>
      </section>

      {/* Stats */}
      <section dir={isRtl ? 'rtl' : 'ltr'} className="studio-card space-y-4 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#b6f04a]">
            About Metrics ({form.stats.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setForm((p) => ({
                ...p,
                stats: [
                  ...p.stats,
                  {
                    id: `stat-${Date.now()}`,
                    value: '10+',
                    label: { en: '', ar: '' },
                    visual: 'sparkline',
                    meta: { en: '', ar: '' },
                  },
                ],
              }))
            }
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-[#b6f04a] hover:bg-[#b6f04a]/10"
          >
            <Plus className="h-3.5 w-3.5" /> Add Metric
          </button>
        </div>

        <div className="space-y-3">
          {form.stats.map((item, idx) => (
            <div
              key={item.id || idx}
              className="grid grid-cols-1 gap-3 rounded-xl border border-white/5 bg-[#0a0b09] p-3 md:grid-cols-12"
            >
              <input
                type="text"
                placeholder="Value (e.g. 30+)"
                value={item.value}
                onChange={(e) => {
                  const next = [...form.stats];
                  next[idx] = { ...next[idx], value: e.target.value };
                  setForm((p) => ({ ...p, stats: next }));
                }}
                className="rounded-lg border border-white/10 bg-[#11130e] px-2.5 py-1.5 text-xs text-white md:col-span-3"
              />
              <input
                type="text"
                placeholder={`Label (${lang.toUpperCase()})`}
                value={item.label[lang]}
                onChange={(e) => {
                  const next = [...form.stats];
                  next[idx] = {
                    ...next[idx],
                    label: { ...next[idx].label, [lang]: e.target.value },
                  };
                  setForm((p) => ({ ...p, stats: next }));
                }}
                className="rounded-lg border border-white/10 bg-[#11130e] px-2.5 py-1.5 text-xs text-white md:col-span-5"
              />
              <input
                type="text"
                placeholder={`Meta (${lang.toUpperCase()})`}
                value={item.meta?.[lang] || ''}
                onChange={(e) => {
                  const next = [...form.stats];
                  next[idx] = {
                    ...next[idx],
                    meta: { ...next[idx].meta, [lang]: e.target.value },
                  };
                  setForm((p) => ({ ...p, stats: next }));
                }}
                className="rounded-lg border border-white/10 bg-[#11130e] px-2.5 py-1.5 text-xs text-white md:col-span-3"
              />
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    stats: p.stats.filter((_, i) => i !== idx),
                  }))
                }
                className="flex cursor-pointer items-center justify-center rounded-lg border border-rose-500/25 text-rose-300 hover:bg-rose-500/15 md:col-span-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Experience */}
      <section dir={isRtl ? 'rtl' : 'ltr'} className="studio-card space-y-4 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#b6f04a]">
            Experience Timeline ({form.experience.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setForm((p) => ({
                ...p,
                experience: [
                  ...p.experience,
                  {
                    id: `exp-${Date.now()}`,
                    role: { en: '', ar: '' },
                    company: { en: '', ar: '' },
                    period: { en: '', ar: '' },
                    summary: { en: '', ar: '' },
                  },
                ],
              }))
            }
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-[#b6f04a] hover:bg-[#b6f04a]/10"
          >
            <Plus className="h-3.5 w-3.5" /> Add Role
          </button>
        </div>

        <div className="space-y-3">
          {form.experience.map((exp, idx) => (
            <div
              key={exp.id || idx}
              className="space-y-2.5 rounded-xl border border-white/5 bg-[#0a0b09] p-3.5"
            >
              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
                <input
                  type="text"
                  placeholder={`Role (${lang.toUpperCase()})`}
                  value={exp.role[lang]}
                  onChange={(e) => {
                    const next = [...form.experience];
                    next[idx] = {
                      ...next[idx],
                      role: { ...next[idx].role, [lang]: e.target.value },
                    };
                    setForm((p) => ({ ...p, experience: next }));
                  }}
                  className="rounded-lg border border-white/10 bg-[#11130e] px-2.5 py-1.5 text-xs text-white md:col-span-4"
                />
                <input
                  type="text"
                  placeholder={`Company (${lang.toUpperCase()})`}
                  value={exp.company[lang]}
                  onChange={(e) => {
                    const next = [...form.experience];
                    next[idx] = {
                      ...next[idx],
                      company: { ...next[idx].company, [lang]: e.target.value },
                    };
                    setForm((p) => ({ ...p, experience: next }));
                  }}
                  className="rounded-lg border border-white/10 bg-[#11130e] px-2.5 py-1.5 text-xs text-white md:col-span-4"
                />
                <input
                  type="text"
                  placeholder={`Period (${lang.toUpperCase()})`}
                  value={exp.period[lang]}
                  onChange={(e) => {
                    const next = [...form.experience];
                    next[idx] = {
                      ...next[idx],
                      period: { ...next[idx].period, [lang]: e.target.value },
                    };
                    setForm((p) => ({ ...p, experience: next }));
                  }}
                  className="rounded-lg border border-white/10 bg-[#11130e] px-2.5 py-1.5 text-xs text-white md:col-span-3"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      experience: p.experience.filter((_, i) => i !== idx),
                    }))
                  }
                  className="flex cursor-pointer items-center justify-center rounded-lg border border-rose-500/25 text-rose-300 hover:bg-rose-500/15 md:col-span-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                placeholder={`Summary (${lang.toUpperCase()})`}
                value={exp.summary[lang]}
                onChange={(e) => {
                  const next = [...form.experience];
                  next[idx] = {
                    ...next[idx],
                    summary: { ...next[idx].summary, [lang]: e.target.value },
                  };
                  setForm((p) => ({ ...p, experience: next }));
                }}
                className="w-full rounded-lg border border-white/10 bg-[#11130e] px-2.5 py-1.5 text-xs text-white"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Skills */}
      <section dir={isRtl ? 'rtl' : 'ltr'} className="studio-card space-y-4 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#b6f04a]">
            Skills Matrix ({form.skills.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setForm((p) => ({
                ...p,
                skills: [
                  ...p.skills,
                  {
                    id: `skill-${Date.now()}`,
                    category: { en: '', ar: '' },
                    items: { en: '', ar: '' },
                    level: 90,
                  },
                ],
              }))
            }
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-[#b6f04a] hover:bg-[#b6f04a]/10"
          >
            <Plus className="h-3.5 w-3.5" /> Add Group
          </button>
        </div>

        <div className="space-y-3">
          {form.skills.map((skill, idx) => (
            <div
              key={skill.id || idx}
              className="grid grid-cols-1 gap-2.5 rounded-xl border border-white/5 bg-[#0a0b09] p-3 md:grid-cols-12"
            >
              <input
                type="text"
                placeholder={`Category (${lang.toUpperCase()})`}
                value={skill.category[lang]}
                onChange={(e) => {
                  const next = [...form.skills];
                  next[idx] = {
                    ...next[idx],
                    category: { ...next[idx].category, [lang]: e.target.value },
                  };
                  setForm((p) => ({ ...p, skills: next }));
                }}
                className="rounded-lg border border-white/10 bg-[#11130e] px-2.5 py-1.5 text-xs text-white md:col-span-3"
              />
              <input
                type="text"
                placeholder={`Skills list (${lang.toUpperCase()})`}
                value={skill.items[lang]}
                onChange={(e) => {
                  const next = [...form.skills];
                  next[idx] = {
                    ...next[idx],
                    items: { ...next[idx].items, [lang]: e.target.value },
                  };
                  setForm((p) => ({ ...p, skills: next }));
                }}
                className="rounded-lg border border-white/10 bg-[#11130e] px-2.5 py-1.5 text-xs text-white md:col-span-6"
              />
              <input
                type="number"
                min={0}
                max={100}
                placeholder="Level %"
                value={skill.level ?? 90}
                onChange={(e) => {
                  const next = [...form.skills];
                  next[idx] = { ...next[idx], level: Number(e.target.value) };
                  setForm((p) => ({ ...p, skills: next }));
                }}
                className="rounded-lg border border-white/10 bg-[#11130e] px-2.5 py-1.5 text-xs text-white md:col-span-2"
              />
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    skills: p.skills.filter((_, i) => i !== idx),
                  }))
                }
                className="flex cursor-pointer items-center justify-center rounded-lg border border-rose-500/25 text-rose-300 hover:bg-rose-500/15 md:col-span-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Trust Strip */}
      <section dir={isRtl ? 'rtl' : 'ltr'} className="studio-card space-y-4 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#b6f04a]">
            Trust Strip &amp; Clients ({form.trust_strip.clients.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setForm((p) => ({
                ...p,
                trust_strip: {
                  ...p.trust_strip,
                  clients: [
                    ...p.trust_strip.clients,
                    { name: '', icon: 'activity', logoUrl: '' },
                  ],
                },
              }))
            }
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-[#b6f04a] hover:bg-[#b6f04a]/10"
          >
            <Plus className="h-3.5 w-3.5" /> Add Client
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <input
            type="text"
            placeholder={`Strip label (${lang.toUpperCase()})`}
            value={form.trust_strip.label[lang]}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                trust_strip: {
                  ...p.trust_strip,
                  label: { ...p.trust_strip.label, [lang]: e.target.value },
                },
              }))
            }
            className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            placeholder={`Footer note (${lang.toUpperCase()})`}
            value={form.trust_strip.note[lang]}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                trust_strip: {
                  ...p.trust_strip,
                  note: { ...p.trust_strip.note, [lang]: e.target.value },
                },
              }))
            }
            className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
          />
        </div>

        <div className="space-y-2">
          {form.trust_strip.clients.map((client, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-2 rounded-xl border border-white/5 bg-[#0a0b09] p-2.5 md:grid-cols-12"
            >
              <input
                type="text"
                placeholder="Client Name"
                value={client.name}
                onChange={(e) => {
                  const next = [...form.trust_strip.clients];
                  next[idx] = { ...next[idx], name: e.target.value };
                  setForm((p) => ({
                    ...p,
                    trust_strip: { ...p.trust_strip, clients: next },
                  }));
                }}
                className="rounded-lg border border-white/10 bg-[#11130e] px-2.5 py-1.5 text-xs text-white md:col-span-5"
              />
              <input
                type="text"
                placeholder="Icon key (e.g. heart-pulse)"
                value={client.icon}
                onChange={(e) => {
                  const next = [...form.trust_strip.clients];
                  next[idx] = { ...next[idx], icon: e.target.value };
                  setForm((p) => ({
                    ...p,
                    trust_strip: { ...p.trust_strip, clients: next },
                  }));
                }}
                className="rounded-lg border border-white/10 bg-[#11130e] px-2.5 py-1.5 text-xs text-white md:col-span-6"
              />
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    trust_strip: {
                      ...p.trust_strip,
                      clients: p.trust_strip.clients.filter((_, i) => i !== idx),
                    },
                  }))
                }
                className="flex cursor-pointer items-center justify-center rounded-lg border border-rose-500/25 text-rose-300 hover:bg-rose-500/15 md:col-span-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}
