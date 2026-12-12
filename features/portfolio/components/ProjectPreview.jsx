'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

export default function ProjectPreview({ project }) {
  const imageSource = project?.image || null;
  const imageKey =
    typeof imageSource === 'string' ? imageSource : imageSource?.src || '';

  const [imgFailed, setImgFailed] = useState(false);
console.log('[ProjectPreview]', project?.id, project?.image);
  useEffect(() => {
    setImgFailed(false);
    
  }, [imageKey]);

  return (
    <div className="relative h-52 w-full overflow-hidden border-b border-white/8 bg-[#0b0e0b] sm:h-60">
      {!imgFailed && imageSource ? (
        <Image
          src={imageSource}
          alt={project?.title || 'Project preview'}
          fill
          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 55vw, 42vw"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="select-none object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      ) : (
        /* Fallback dark-lime UI mockup when image is null or fails */
        <div
          dir="ltr"
          aria-hidden="true"
          className="relative flex h-full w-full items-center justify-center overflow-hidden p-4 sm:p-5"
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(182,240,74,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(182,240,74,0.06) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />
          <div className="relative flex h-full w-[88%] flex-col justify-between rounded-xl border border-white/12 bg-[#121712]/95 p-3.5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/8 pb-2">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-white/25" />
                <span className="h-2 w-2 rounded-full bg-white/15" />
                <span className="h-2 w-2 rounded-full bg-[#b6f04a]/80" />
              </div>
              <span className="font-mono text-[9px] tracking-[0.18em] text-[#b6f04a]/75">
                {project?.id?.toUpperCase()}
              </span>
            </div>
            <div className="grid flex-1 grid-cols-12 gap-2.5 pt-3">
              <div className="col-span-4 rounded-lg border border-white/8 bg-white/[0.03]" />
              <div className="col-span-8 rounded-lg border border-[#b6f04a]/25 bg-[#b6f04a]/[0.05]" />
            </div>
          </div>
        </div>
      )}

      {/* Smooth bottom vignette into card body */}
      {/* <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t from-[#101410] to-transparent"
      /> */}
    </div>
  );
}