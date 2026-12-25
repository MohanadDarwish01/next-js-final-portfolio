'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  Layers,
  Mic,
  Palette,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  useAdminServices,
  useServiceForm,
  useUpsertServiceForm,
} from '@/lib/dashboard-api/hooks';

const FIELD_TYPES = [
  'text',
  'textarea',
  'email',
  'phone',
  'select',
  'radio',
  'checkbox',
];

const DEFAULT_THEME = {
  primaryColor: '#b6f04a',
  surfaceColor: '#11130e',
  accentColor: '#d9ff7a',
  buttonRadius: '12px',
};

const DEFAULT_AUDIO_RULES = {
  allow_voice_note: true,
  max_audio_seconds: 120,
  max_file_mb: 10,
};

function makeStep(order) {
  return {
    id: `step-${Date.now().toString(36)}-${order}`,
    order,
    title: { en: `Step ${order}`, ar: `الخطوة ${order}` },
    description: { en: '', ar: '' },
    fields: [
      {
        id: `field-${Date.now().toString(36)}`,
        key: `field_${order}_1`,
        type: 'text',
        required: true,
        label: { en: 'Project Summary', ar: 'ملخص المشروع' },
        placeholder: { en: 'Tell us about your project...', ar: 'أخبرنا عن مشروعك...' },
        options: [],
      },
    ],
  };
}

export default function ServiceFormBuilderClient() {
  const [selectedServiceId, setSelectedServiceId] = useState(null);
  const [activeLang, setActiveLang] = useState('en');
  const [previewStepIdx, setPreviewStepIdx] = useState(0);

  const [title, setTitle] = useState({ en: '', ar: '' });
  const [subtitle, setSubtitle] = useState({ en: '', ar: '' });
  const [isActive, setIsActive] = useState(true);
  const [steps, setSteps] = useState([]);
  const [theme, setTheme] = useState(DEFAULT_THEME);
  const [audioRules, setAudioRules] = useState(DEFAULT_AUDIO_RULES);

  const { data: servicesRes, isLoading: loadingServices } = useAdminServices();
  const services = servicesRes?.data || [];
  const activeServiceId = selectedServiceId ?? services[0]?.id ?? null;

  const { data: formRes, isLoading: loadingForm } = useServiceForm(
    activeServiceId
  );
  const upsertForm = useUpsertServiceForm(activeServiceId);

  const [syncedFormKey, setSyncedFormKey] = useState(null);
  const serverForm = formRes?.data || null;
  const serverFormKey = serverForm
    ? `${activeServiceId}:${serverForm.updated_at || 'init'}`
    : null;

  if (serverForm && serverFormKey !== syncedFormKey) {
    setSyncedFormKey(serverFormKey);
    setTitle({ en: serverForm.title?.en || '', ar: serverForm.title?.ar || '' });
    setSubtitle({
      en: serverForm.subtitle?.en || '',
      ar: serverForm.subtitle?.ar || '',
    });
    setIsActive(Boolean(serverForm.is_active ?? true));
    setSteps(
      Array.isArray(serverForm.steps) && serverForm.steps.length > 0
        ? serverForm.steps
        : [makeStep(1)]
    );
    setTheme({ ...DEFAULT_THEME, ...(serverForm.theme || {}) });
    setAudioRules({ ...DEFAULT_AUDIO_RULES, ...(serverForm.audio_rules || {}) });
    setPreviewStepIdx(0);
  }

  const addStep = () => setSteps((prev) => [...prev, makeStep(prev.length + 1)]);

  const removeStep = (idx) => {
    setSteps((prev) => prev.filter((_, i) => i !== idx));
    setPreviewStepIdx(0);
  };

  const moveStep = (idx, delta) => {
    setSteps((prev) => {
      const target = idx + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const updateStepText = (idx, field, value) => {
    setSteps((prev) => {
      const next = [...prev];
      next[idx] = {
        ...next[idx],
        [field]: { ...(next[idx][field] || {}), [activeLang]: value },
      };
      return next;
    });
  };

  const addField = (stepIdx) => {
    setSteps((prev) => {
      const next = [...prev];
      const fields = next[stepIdx].fields || [];
      next[stepIdx] = {
        ...next[stepIdx],
        fields: [
          ...fields,
          {
            id: `field-${Date.now().toString(36)}`,
            key: `field_${stepIdx + 1}_${fields.length + 1}`,
            type: 'text',
            required: false,
            label: { en: 'New Field', ar: 'حقل جديد' },
            placeholder: { en: '', ar: '' },
            options: [],
          },
        ],
      };
      return next;
    });
  };

  const updateField = (stepIdx, fieldIdx, patch) => {
    setSteps((prev) => {
      const next = [...prev];
      const fields = [...next[stepIdx].fields];
      fields[fieldIdx] = { ...fields[fieldIdx], ...patch };
      next[stepIdx] = { ...next[stepIdx], fields };
      return next;
    });
  };

  const removeField = (stepIdx, fieldIdx) => {
    setSteps((prev) => {
      const next = [...prev];
      next[stepIdx] = {
        ...next[stepIdx],
        fields: next[stepIdx].fields.filter((_, i) => i !== fieldIdx),
      };
      return next;
    });
  };

  const handleSave = async () => {
    if (!activeServiceId) return;
    try {
      await upsertForm.mutateAsync({
        title,
        subtitle,
        is_active: isActive,
        steps: steps.map((s, idx) => ({ ...s, order: idx + 1 })),
        theme,
        audio_rules: {
          allow_voice_note: Boolean(audioRules.allow_voice_note),
          max_audio_seconds: Number(audioRules.max_audio_seconds) || 120,
          max_file_mb: Number(audioRules.max_file_mb) || 10,
        },
      });
      toast.success('Service form saved!');
    } catch (err) {
      toast.error(err?.message || 'Unable to save service form.');
    }
  };

  const previewStep = steps[previewStepIdx] || steps[0] || null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
            Service Form Builder
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Design per-service bilingual multi-step forms with custom theme colors &amp; voice-note rules.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-[#0a0b09] p-1">
            {['en', 'ar'].map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setActiveLang(loc)}
                className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase ${
                  activeLang === loc
                    ? 'bg-[#b6f04a] text-[#080a08]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {loc}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={upsertForm.isPending || !activeServiceId}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#b6f04a] px-4 py-2 text-xs font-bold text-[#080a08] shadow-[0_0_24px_-6px_rgba(182,240,74,0.85)] hover:bg-[#c8f76c] disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{upsertForm.isPending ? 'Saving...' : 'Save Form'}</span>
          </button>
        </div>
      </div>

      {/* Service Selector Strip */}
      <div className="flex flex-wrap gap-2">
        {loadingServices ? (
          <div className="h-9 w-48 animate-pulse rounded-xl bg-white/5" />
        ) : (
          services.map((svc) => (
            <button
              key={svc.id}
              type="button"
              onClick={() => setSelectedServiceId(svc.id)}
              className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                activeServiceId === svc.id
                  ? 'border-[#b6f04a] bg-[#b6f04a]/15 text-[#b6f04a]'
                  : 'border-white/10 bg-[#11130e] text-zinc-300 hover:border-white/25'
              }`}
            >
              {svc.title?.[activeLang] || svc.title?.en || svc.slug}
            </button>
          ))
        )}
      </div>

      {loadingForm ? (
        <div className="h-64 animate-pulse rounded-2xl bg-[#11130e]" />
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Left: Builder Controls */}
          <div className="space-y-5 xl:col-span-7">
            {/* Title & Subtitle */}
            <section
              dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
              className="studio-card space-y-3 rounded-2xl p-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white">
                  Form Header ({activeLang.toUpperCase()})
                </h2>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-300">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="accent-[#b6f04a]"
                  />
                  <span>Active</span>
                </label>
              </div>
              <input
                type="text"
                value={title[activeLang]}
                onChange={(e) =>
                  setTitle((p) => ({ ...p, [activeLang]: e.target.value }))
                }
                placeholder="Form title"
                className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3.5 py-2 text-sm text-white outline-none focus:border-[#b6f04a]"
              />
              <input
                type="text"
                value={subtitle[activeLang]}
                onChange={(e) =>
                  setSubtitle((p) => ({ ...p, [activeLang]: e.target.value }))
                }
                placeholder="Optional subtitle"
                className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3.5 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
              />
            </section>

            {/* Voice Recording Rules (Audio-Only) */}
            <section className="studio-card space-y-4 rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Mic className="h-4 w-4 text-[#b6f04a]" />
                  <span>Voice Recording Rules</span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#b6f04a]/35 bg-[#b6f04a]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#b6f04a]">
                  <ShieldCheck className="h-3 w-3" />
                  AUDIO ONLY — NO IMAGES / VIDEOS
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2.5 text-xs text-zinc-200">
                  <span>Allow Voice Note</span>
                  <input
                    type="checkbox"
                    checked={Boolean(audioRules.allow_voice_note)}
                    onChange={(e) =>
                      setAudioRules((p) => ({
                        ...p,
                        allow_voice_note: e.target.checked,
                      }))
                    }
                    className="accent-[#b6f04a]"
                  />
                </label>

                <div className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2">
                  <label className="block font-mono text-[10px] text-zinc-400">
                    Max Duration (sec)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={600}
                    value={audioRules.max_audio_seconds}
                    onChange={(e) =>
                      setAudioRules((p) => ({
                        ...p,
                        max_audio_seconds: Number(e.target.value),
                      }))
                    }
                    className="mt-1 w-full bg-transparent font-mono text-xs font-bold text-white outline-none"
                  />
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2">
                  <label className="block font-mono text-[10px] text-zinc-400">
                    Max File Size (MB)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={audioRules.max_file_mb}
                    onChange={(e) =>
                      setAudioRules((p) => ({
                        ...p,
                        max_file_mb: Number(e.target.value),
                      }))
                    }
                    className="mt-1 w-full bg-transparent font-mono text-xs font-bold text-white outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Theme Color Controls */}
            <section className="studio-card space-y-3 rounded-2xl p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Palette className="h-4 w-4 text-[#b6f04a]" />
                <span>Theme Colors</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  ['primaryColor', 'Primary'],
                  ['surfaceColor', 'Surface'],
                  ['accentColor', 'Accent'],
                ].map(([key, label]) => (
                  <label
                    key={key}
                    className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#0a0b09] p-2.5 text-xs text-zinc-300"
                  >
                    <input
                      type="color"
                      value={theme[key] || '#b6f04a'}
                      onChange={(e) =>
                        setTheme((p) => ({ ...p, [key]: e.target.value }))
                      }
                      className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-white">{label}</p>
                      <p className="font-mono text-[10px] text-zinc-400">
                        {theme[key]}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </section>

            {/* Steps & Fields */}
            <section className="studio-card space-y-4 rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Layers className="h-4 w-4 text-[#b6f04a]" />
                  <span>Steps ({steps.length})</span>
                </div>
                <button
                  type="button"
                  onClick={addStep}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#b6f04a]/40 bg-[#b6f04a]/10 px-3 py-1.5 text-xs font-bold text-[#b6f04a] hover:bg-[#b6f04a] hover:text-[#080a08]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Step</span>
                </button>
              </div>

              <div className="space-y-4">
                {steps.map((step, sIdx) => (
                  <div
                    key={step.id}
                    className="rounded-2xl border border-white/10 bg-[#0a0b09]/90 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#b6f04a]">
                        STEP {String(sIdx + 1).padStart(2, '0')}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={sIdx === 0}
                          onClick={() => moveStep(sIdx, -1)}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-300 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={sIdx === steps.length - 1}
                          onClick={() => moveStep(sIdx, 1)}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-300 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={steps.length <= 1}
                          onClick={() => removeStep(sIdx)}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:text-rose-300 disabled:opacity-30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div
                      dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                      className="space-y-2.5"
                    >
                      <input
                        type="text"
                        value={step.title?.[activeLang] || ''}
                        onChange={(e) =>
                          updateStepText(sIdx, 'title', e.target.value)
                        }
                        placeholder="Step title"
                        className="w-full rounded-xl border border-white/10 bg-[#11130e] px-3 py-2 text-xs font-semibold text-white outline-none focus:border-[#b6f04a]"
                      />

                      <div className="space-y-2 pt-1">
                        {(step.fields || []).map((field, fIdx) => (
                          <div
                            key={field.id}
                            className="grid grid-cols-12 items-center gap-2 rounded-xl border border-white/8 bg-[#11130e] p-2.5"
                          >
                            <input
                              type="text"
                              value={field.label?.[activeLang] || ''}
                              onChange={(e) =>
                                updateField(sIdx, fIdx, {
                                  label: {
                                    ...(field.label || {}),
                                    [activeLang]: e.target.value,
                                  },
                                })
                              }
                              placeholder="Field label"
                              className="col-span-5 rounded-lg border border-white/10 bg-[#0a0b09] px-2.5 py-1.5 text-xs text-white outline-none"
                            />
                            <select
                              value={field.type}
                              onChange={(e) =>
                                updateField(sIdx, fIdx, { type: e.target.value })
                              }
                              className="col-span-3 rounded-lg border border-white/10 bg-[#0a0b09] px-2 py-1.5 font-mono text-[11px] text-zinc-200"
                            >
                              {FIELD_TYPES.map((ft) => (
                                <option key={ft} value={ft}>
                                  {ft}
                                </option>
                              ))}
                            </select>
                            <label className="col-span-3 flex cursor-pointer items-center gap-1.5 text-[11px] text-zinc-400">
                              <input
                                type="checkbox"
                                checked={Boolean(field.required)}
                                onChange={(e) =>
                                  updateField(sIdx, fIdx, {
                                    required: e.target.checked,
                                  })
                                }
                                className="accent-[#b6f04a]"
                              />
                              <span>Req</span>
                            </label>
                            <button
                              type="button"
                              disabled={step.fields.length <= 1}
                              onClick={() => removeField(sIdx, fIdx)}
                              className="col-span-1 flex justify-end text-zinc-500 hover:text-rose-300 disabled:opacity-30"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => addField(sIdx)}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#b6f04a] hover:underline"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Add Field</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right: Live Interactive Preview */}
          <div className="xl:col-span-5">
            <div className="sticky top-20 space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-zinc-400">
                <Eye className="h-3.5 w-3.5 text-[#b6f04a]" />
                <span>Live Preview ({activeLang.toUpperCase()})</span>
              </div>

              <div
                dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                className="rounded-3xl border border-white/12 p-6 shadow-2xl"
                style={{ backgroundColor: theme.surfaceColor }}
              >
                <h3 className="text-lg font-black text-white">
                  {title[activeLang] || 'Untitled Service Form'}
                </h3>
                {subtitle[activeLang] && (
                  <p className="mt-1 text-xs text-zinc-400">
                    {subtitle[activeLang]}
                  </p>
                )}

                {/* Step Dots */}
                <div className="my-4 flex items-center gap-2">
                  {steps.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setPreviewStepIdx(idx)}
                      className="h-2 flex-1 cursor-pointer rounded-full transition-all"
                      style={{
                        backgroundColor:
                          idx <= previewStepIdx
                            ? theme.primaryColor
                            : 'rgba(255,255,255,0.12)',
                      }}
                    />
                  ))}
                </div>

                {previewStep && (
                  <div className="space-y-3">
                    <p
                      className="font-mono text-xs font-bold"
                      style={{ color: theme.primaryColor }}
                    >
                      {previewStep.title?.[activeLang] || `Step ${previewStepIdx + 1}`}
                    </p>

                    {(previewStep.fields || []).map((f) => (
                      <div key={f.id}>
                        <label className="mb-1 block text-xs font-medium text-zinc-200">
                          {f.label?.[activeLang] || f.key}
                          {f.required && (
                            <span style={{ color: theme.primaryColor }}> *</span>
                          )}
                        </label>
                        {f.type === 'textarea' ? (
                          <textarea
                            disabled
                            rows={2}
                            placeholder={f.placeholder?.[activeLang] || ''}
                            className="w-full rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-xs text-zinc-400"
                          />
                        ) : (
                          <input
                            disabled
                            type="text"
                            placeholder={f.placeholder?.[activeLang] || f.type}
                            className="w-full rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-xs text-zinc-400"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {audioRules.allow_voice_note && (
                  <div className="mt-4 flex items-center justify-between rounded-2xl border border-dashed border-white/15 bg-black/30 p-3">
                    <div className="flex items-center gap-2 text-xs text-zinc-300">
                      <Mic
                        className="h-4 w-4"
                        style={{ color: theme.primaryColor }}
                      />
                      <span>
                        Voice Note (max {audioRules.max_audio_seconds}s •{' '}
                        {audioRules.max_file_mb}MB)
                      </span>
                    </div>
                    <span
                      className="rounded-full px-2.5 py-1 font-mono text-[10px] font-bold text-black"
                      style={{ backgroundColor: theme.primaryColor }}
                    >
                      REC
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  disabled
                  className="mt-5 w-full py-2.5 text-xs font-bold text-black"
                  style={{
                    backgroundColor: theme.primaryColor,
                    borderRadius: theme.buttonRadius || '12px',
                  }}
                >
                  {previewStepIdx < steps.length - 1 ? 'Next Step' : 'Submit Brief'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
