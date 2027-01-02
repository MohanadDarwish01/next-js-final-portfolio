'use client';

import { Eye, LayoutGrid, LayoutTemplate, SlidersHorizontal } from 'lucide-react';

export default function MobileBottomNav({
  activeTab = 'canvas',
  previewOpen = false,
  onTabChange,
  onPreviewClick,
  isRtl = false,
}) {
  const tabs = [

    {
      id: 'blocks',
      label: isRtl ? 'البلوكات' : 'Blocks',
      Icon: LayoutGrid,
      onClick: () => onTabChange?.('blocks'),
      isActive: !previewOpen && activeTab === 'blocks',
    },
    {
      id: 'canvas',
      label: isRtl ? 'التصميم' : 'Canvas',
      Icon: LayoutTemplate,
      onClick: () => onTabChange?.('canvas'),
      isActive: !previewOpen && activeTab === 'canvas',
    },
    {
      id: 'inspector',
      label: isRtl ? 'الإعدادات' : 'Inspector',
      Icon: SlidersHorizontal,
      onClick: () => onTabChange?.('inspector'),
      isActive: !previewOpen && (activeTab === 'inspector' || activeTab === 'media'),
    },
    // {
    //   id: 'preview',
    //   label: isRtl ? 'معاينة' : 'Preview',
    //   Icon: Eye,
    //   onClick: () => onPreviewClick?.(),
    //   isActive: previewOpen || activeTab === 'preview',
    // },
  ];

  return (
    <nav
      aria-label={isRtl ? 'التنقل في المحرر' : 'Builder navigation'}
      className="lg:hidden shrink-0 grid grid-cols-3 border-t border-[#242B24] bg-[#0D110D] pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      {tabs.map(({ id, label, Icon, onClick, isActive }) => (
        <button
          key={id}
          type="button"
          aria-current={isActive ? 'page' : undefined}
          onClick={onClick}
          className={`flex h-[56px] flex-col items-center justify-center gap-1 border-b-2 px-1 text-[11px] font-semibold transition-colors ${isActive
            ? 'border-[#A8FF35] text-[#A8FF35]'
            : 'border-transparent text-[#9CA39C] hover:text-white'
            }`}
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{label}</span>
        </button>
      ))}
    </nav>
  );
}

