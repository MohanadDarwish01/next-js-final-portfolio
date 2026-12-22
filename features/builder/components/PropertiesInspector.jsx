'use client';

import { useState } from 'react';
import { Image as ImageIcon, Palette, Sliders } from 'lucide-react';
import { getBlockDefinition } from '@/features/blocks/registry';
import MediaLibraryClient from '@/features/media/components/MediaLibraryClient';
import { useBuilderStore } from '../store/useBuilderStore';

function Field({ label, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
        {label}
      </span>
      {children}
    </label>
  );
}

const INPUT_CLASS =
  'w-full rounded-xl border border-white/10 bg-black/45 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#b6f04a] focus:outline-none';

export default function PropertiesInspector() {
  const blocks = useBuilderStore((s) => s.blocks);
  const selectedBlockId = useBuilderStore((s) => s.selectedBlockId);
  const getSelectedBlock = useBuilderStore((s) => s.getSelectedBlock);
  const updateBlockContent = useBuilderStore((s) => s.updateBlockContent);
  const updateBlockSettings = useBuilderStore((s) => s.updateBlockSettings);
  const themeConfig = useBuilderStore((s) => s.themeConfig);
  const updateThemeConfig = useBuilderStore((s) => s.updateThemeConfig);
  const summary = useBuilderStore((s) => s.summary);
  const setSummary = useBuilderStore((s) => s.setSummary);

  const [mediaTargetField, setMediaTargetField] = useState(null);

  // Subscribe to blocks so selectedBlock re-renders on edits
  const selectedBlock = blocks && selectedBlockId ? getSelectedBlock() : null;

  if (!selectedBlock) {
    return (
      <aside className="flex h-full w-80 shrink-0 flex-col border-s border-white/10 bg-[#0d110d]">
        <div className="flex items-center gap-2 border-b border-white/10 p-4">
          <Palette className="h-4 w-4 text-[#b6f04a]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
            Project Appearance
          </h2>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <Field label="Project Summary (EN)">
            <textarea
              rows={3}
              value={summary.en}
              onChange={(e) => setSummary('en', e.target.value)}
              className={INPUT_CLASS}
            />
          </Field>

          <Field label="Background Color">
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={themeConfig.backgroundColor || '#0a0c0a'}
                onChange={(e) => updateThemeConfig({ backgroundColor: e.target.value })}
                className="h-9 w-12 cursor-pointer rounded border border-white/15 bg-transparent"
              />
              <input
                type="text"
                value={themeConfig.backgroundColor || '#0a0c0a'}
                onChange={(e) => updateThemeConfig({ backgroundColor: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          </Field>

          <Field label="Accent Color">
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={themeConfig.accentColor || '#b6f04a'}
                onChange={(e) => updateThemeConfig({ accentColor: e.target.value })}
                className="h-9 w-12 cursor-pointer rounded border border-white/15 bg-transparent"
              />
              <input
                type="text"
                value={themeConfig.accentColor || '#b6f04a'}
                onChange={(e) => updateThemeConfig({ accentColor: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          </Field>

          <Field label="Hero Layout">
            <select
              value={themeConfig.heroLayout || 'editorial'}
              onChange={(e) => updateThemeConfig({ heroLayout: e.target.value })}
              className={INPUT_CLASS}
            >
              <option value="editorial">Editorial</option>
              <option value="split">Split</option>
              <option value="fullbleed">Full-Bleed</option>
              <option value="minimal">Minimal</option>
            </select>
          </Field>

          <Field label="Typography Preset">
            <select
              value={themeConfig.typographyPreset || 'modern'}
              onChange={(e) => updateThemeConfig({ typographyPreset: e.target.value })}
              className={INPUT_CLASS}
            >
              <option value="modern">Modern Sans</option>
              <option value="editorial">Editorial</option>
              <option value="technical">Technical Mono-Accent</option>
            </select>
          </Field>
        </div>
      </aside>
    );
  }

  const def = getBlockDefinition(selectedBlock.type);
  const content = selectedBlock.content || {};
  const settings = selectedBlock.settings || {};

  const updateC = (patch) => updateBlockContent(selectedBlock.id, patch);
  const updateS = (patch) => updateBlockSettings(selectedBlock.id, patch);

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-s border-white/10 bg-[#0d110d]">
      <div className="flex items-center justify-between border-b border-white/10 p-4">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-[#b6f04a]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
            {def?.name || selectedBlock.type}
          </h2>
        </div>
        <span className="font-mono text-[10px] text-zinc-500">{selectedBlock.id}</span>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        {/* Content Controls */}
        <div className="space-y-3">
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#b6f04a]">
            Content
          </p>

          {'text' in content && (
            <Field label="Text">
              <textarea
                rows={3}
                value={content.text || ''}
                onChange={(e) => updateC({ text: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
          )}

          {'title' in content && (
            <Field label="Title">
              <input
                type="text"
                value={content.title || ''}
                onChange={(e) => updateC({ title: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
          )}

          {'description' in content && (
            <Field label="Description">
              <textarea
                rows={2}
                value={content.description || ''}
                onChange={(e) => updateC({ description: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
          )}

          {'level' in content && (
            <Field label="Heading Level">
              <select
                value={content.level || 'h2'}
                onChange={(e) => updateC({ level: e.target.value })}
                className={INPUT_CLASS}
              >
                <option value="h1">H1</option>
                <option value="h2">H2</option>
                <option value="h3">H3</option>
              </select>
            </Field>
          )}

          {'isChapter' in content && (
            <label className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-xs text-zinc-200">
              <span>Include in Chapter TOC</span>
              <input
                type="checkbox"
                checked={Boolean(content.isChapter)}
                onChange={(e) =>
                  updateC({
                    isChapter: e.target.checked,
                    chapterId: content.chapterId || selectedBlock.id,
                  })
                }
                className="accent-[#b6f04a]"
              />
            </label>
          )}

          {'url' in content && (
            <Field label="URL / Source">
              <div className="space-y-2">
                <input
                  type="text"
                  value={content.url || ''}
                  onChange={(e) => updateC({ url: e.target.value })}
                  className={INPUT_CLASS}
                />
                {['single_image', 'image_with_caption', 'image_and_text', 'device_mockup'].includes(
                  selectedBlock.type
                ) && (
                  <button
                    type="button"
                    onClick={() => setMediaTargetField('url')}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#b6f04a]/40 bg-[#b6f04a]/10 py-2 text-xs font-semibold text-[#b6f04a] hover:bg-[#b6f04a] hover:text-[#0a0c0a]"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>Choose from Media Library</span>
                  </button>
                )}
              </div>
            </Field>
          )}

          {'caption' in content && (
            <Field label="Caption">
              <input
                type="text"
                value={content.caption || ''}
                onChange={(e) => updateC({ caption: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
          )}

          {'code' in content && (
            <Field label="Code / Diagram">
              <textarea
                rows={6}
                value={content.code || ''}
                onChange={(e) => updateC({ code: e.target.value })}
                className={`${INPUT_CLASS} font-mono`}
              />
            </Field>
          )}

          {'label' in content && (
            <Field label="Button Label">
              <input
                type="text"
                value={content.label || ''}
                onChange={(e) => updateC({ label: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
          )}

          {'href' in content && (
            <Field label="Button Link">
              <input
                type="text"
                value={content.href || ''}
                onChange={(e) => updateC({ href: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
          )}

          {'ratio' in content && (
            <Field label="Column Ratio">
              <select
                value={content.ratio || '50-50'}
                onChange={(e) => updateC({ ratio: e.target.value })}
                className={INPUT_CLASS}
              >
                <option value="50-50">50 / 50</option>
                <option value="60-40">60 / 40</option>
                <option value="70-30">70 / 30</option>
              </select>
            </Field>
          )}
        </div>

        {/* Layout & Style Controls */}
        <div className="space-y-3 border-t border-white/10 pt-4">
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#b6f04a]">
            Layout & Appearance
          </p>

          <Field label="Width">
            <select
              value={settings.width || 'contained'}
              onChange={(e) => updateS({ width: e.target.value })}
              className={INPUT_CLASS}
            >
              <option value="narrow">Narrow</option>
              <option value="contained">Contained</option>
              <option value="wide">Wide</option>
              <option value="full">Full Width</option>
            </select>
          </Field>

          <Field label="Alignment">
            <select
              value={settings.alignment || 'left'}
              onChange={(e) => updateS({ alignment: e.target.value })}
              className={INPUT_CLASS}
            >
              <option value="left">Start / Left</option>
              <option value="center">Center</option>
              <option value="right">End / Right</option>
            </select>
          </Field>

          <Field label="Vertical Padding">
            <select
              value={settings.paddingY || 'md'}
              onChange={(e) => updateS({ paddingY: e.target.value })}
              className={INPUT_CLASS}
            >
              <option value="none">None</option>
              <option value="sm">Small</option>
              <option value="md">Medium</option>
              <option value="lg">Large</option>
            </select>
          </Field>

          {selectedBlock.type === 'website_embed' && (
            <Field label="Frame Height (px)">
              <input
                type="number"
                min={320}
                max={900}
                step={20}
                value={settings.height || 560}
                onChange={(e) => updateS({ height: Number(e.target.value) })}
                className={INPUT_CLASS}
              />
            </Field>
          )}
        </div>
      </div>

      {mediaTargetField && (
        <MediaLibraryClient
          isModal={true}
          allowedKinds={['image']}
          onClose={() => setMediaTargetField(null)}
          onSelectAsset={(asset) => {
            updateC({ [mediaTargetField]: asset.url, alt: asset.altText || asset.title });
            setMediaTargetField(null);
          }}
        />
      )}
    </aside>
  );
}
