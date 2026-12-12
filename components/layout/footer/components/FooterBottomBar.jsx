'use client';

export default function FooterBottomBar({ copyright }) {
  return (
    <div className="mt-14 border-t border-white/10 pt-7 text-center">
      <p className="text-xs text-zinc-500">{copyright}</p>
    </div>
  );
}