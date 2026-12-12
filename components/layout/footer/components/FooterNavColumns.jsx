'use client';

import Link from 'next/link';

export default function FooterNavColumns({ title, links = [] }) {
  if (!links.length) return null;

  return (
    <div className="flex flex-col items-start space-y-4 text-start">
      <h3 className="text-base font-bold tracking-tight text-white">
        {title}
      </h3>

      <ul className="space-y-3">
        {links.map((item) => (
          <li key={item.label}>
            <Link
              href={item.href}
              className="inline-block text-sm text-zinc-400 transition-colors duration-200 hover:text-[#b6f04a]"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}