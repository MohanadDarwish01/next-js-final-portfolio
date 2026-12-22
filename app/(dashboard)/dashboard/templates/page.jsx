'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Layers, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { getTemplates } from '@/features/templates/services/templates.service';
import { createProject } from '@/features/projects/services/projects.service';

export default function DashboardTemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    getTemplates().then(setTemplates);
  }, []);

  const handleUseTemplate = async (tpl) => {
    const project = await createProject({
      title: `${tpl.name.en} Draft`,
      templateId: tpl.id,
    });
    toast.success(`Created project from "${tpl.name.en}"`);
    router.push(`/dashboard/projects/${project.id}/edit`);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Reusable Starter Templates</h1>
        <p className="text-sm text-zinc-400">
          Templates are predefined collections of editable blocks. Customize every block freely after creation.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((tpl) => (
          <div
            key={tpl.id}
            className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#101410]"
          >
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={tpl.coverImage}
                alt={tpl.name.en}
                className="aspect-[16/9] w-full object-cover"
              />
              <div className="space-y-2 p-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-[#b6f04a]">
                    {tpl.blocks.length} starter blocks
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] text-zinc-300">
                    {tpl.isSystem ? 'System' : 'Custom'}
                  </span>
                </div>
                <h2 className="text-base font-bold text-white">{tpl.name.en}</h2>
                <p className="text-xs leading-relaxed text-zinc-400">{tpl.description.en}</p>
              </div>
            </div>

            <div className="border-t border-white/10 p-4">
              <button
                type="button"
                onClick={() => handleUseTemplate(tpl)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#b6f04a] py-2.5 text-xs font-bold text-[#0a0c0a] hover:brightness-110"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Use Template</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs text-zinc-400">
        <Layers className="h-4 w-4 text-[#b6f04a]" />
        <span>Every template initializes an editable Draft revision — categories never lock your blocks.</span>
      </div>
    </div>
  );
}
