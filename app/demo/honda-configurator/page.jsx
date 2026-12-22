'use client';

import { useState } from 'react';
import { Car, Check, Gauge, ShieldCheck, Sparkles } from 'lucide-react';

const TRIMS = [
  { id: 'sport', name: 'Sport Hybrid', msrp: 31450, hp: '204 hp', mpg: '48 mpg' },
  { id: 'touring', name: 'Touring AWD', msrp: 36800, hp: '212 hp', mpg: '44 mpg' },
  { id: 'type-r', name: 'Performance R', msrp: 44900, hp: '315 hp', mpg: '28 mpg' },
];

const COLORS = [
  { id: 'lime', name: 'Electric Lime Concept', hex: '#b6f04a' },
  { id: 'red', name: 'Championship Red', hex: '#e11d48' },
  { id: 'obsidian', name: 'Obsidian Pearl', hex: '#18181b' },
  { id: 'chalk', name: 'Sonic Gray Pearl', hex: '#e4e4e7' },
];

export default function HondaConfiguratorDemo() {
  const [trim, setTrim] = useState(TRIMS[0]);
  const [color, setColor] = useState(COLORS[0]);
  const [downPayment, setDownPayment] = useState(4500);
  const [booked, setBooked] = useState(false);

  const monthly = Math.round(((trim.msrp - downPayment) * (0.042 / 12)) / (1 - Math.pow(1 + 0.042 / 12, -36)));

  return (
    <div className="min-h-screen bg-[#0a0c0a] p-5 text-white sm:p-8">
      <header className="mx-auto flex max-w-5xl items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#b6f04a] text-[#0a0c0a]">
            <Car className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-extrabold tracking-tight">HONDA STUDIO</p>
            <p className="font-mono text-[10px] text-zinc-400">INTERACTIVE CONFIGURATOR</p>
          </div>
        </div>
        <span className="rounded-full border border-[#b6f04a]/40 bg-[#b6f04a]/10 px-3 py-1 font-mono text-xs text-[#b6f04a]">
          2025 EDITION
        </span>
      </header>

      <main className="mx-auto mt-6 grid max-w-5xl gap-6 lg:grid-cols-12">
        {/* Visual Stage */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#101410] p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400">{trim.name}</span>
            <span className="font-mono text-xs text-[#b6f04a]">{color.name}</span>
          </div>

          <div className="my-8 flex flex-col items-center justify-center">
            <div
              className="flex h-44 w-full max-w-md items-center justify-center rounded-2xl border border-white/15 transition-colors duration-300"
              style={{
                background: `radial-gradient(circle at 50% 45%, ${color.hex}35, #0a0c0a 75%)`,
              }}
            >
              <Car className="h-24 w-24 transition-colors duration-300" style={{ color: color.hex }} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-center">
            <div>
              <p className="font-mono text-[11px] text-zinc-400">OUTPUT</p>
              <p className="mt-0.5 text-sm font-bold">{trim.hp}</p>
            </div>
            <div>
              <p className="font-mono text-[11px] text-zinc-400">EFFICIENCY</p>
              <p className="mt-0.5 text-sm font-bold">{trim.mpg}</p>
            </div>
            <div>
              <p className="font-mono text-[11px] text-zinc-400">MSRP</p>
              <p className="mt-0.5 text-sm font-bold text-[#b6f04a]">${trim.msrp.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-5 rounded-2xl border border-white/10 bg-[#101410] p-6 lg:col-span-5">
          <div className="space-y-2">
            <p className="font-mono text-xs text-zinc-400">1. SELECT TRIM</p>
            <div className="space-y-2">
              {TRIMS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTrim(t)}
                  className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-start text-sm transition-colors ${
                    trim.id === t.id
                      ? 'border-[#b6f04a] bg-[#b6f04a]/10 text-white'
                      : 'border-white/10 bg-white/[0.02] text-zinc-300 hover:border-white/25'
                  }`}
                >
                  <span className="font-semibold">{t.name}</span>
                  <span className="font-mono text-xs text-[#b6f04a]">${t.msrp.toLocaleString()}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-mono text-xs text-zinc-400">2. EXTERIOR FINISH</p>
            <div className="flex flex-wrap gap-2.5">
              {COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={c.name}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-transform ${
                    color.id === c.id ? 'scale-110 border-[#b6f04a]' : 'border-white/20'
                  }`}
                  style={{ backgroundColor: c.hex }}
                >
                  {color.id === c.id && <Check className="h-4 w-4 text-black mix-blend-difference" />}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-white/10 pt-4">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-400">Down Payment</span>
              <span className="font-mono font-bold">${downPayment.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={1000}
              max={12000}
              step={500}
              value={downPayment}
              onChange={(e) => setDownPayment(Number(e.target.value))}
              className="w-full accent-[#b6f04a]"
            />
            <div className="flex items-baseline justify-between pt-2">
              <span className="text-xs text-zinc-400">Est. 36-mo Lease</span>
              <span className="text-2xl font-extrabold text-[#b6f04a]">${monthly}/mo</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setBooked(true)}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#b6f04a] py-3 text-sm font-bold text-[#0a0c0a] hover:brightness-110"
          >
            {booked ? <ShieldCheck className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
            <span>{booked ? 'Test Drive Reserved!' : 'Book Test Drive'}</span>
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
            <Gauge className="h-3.5 w-3.5" />
            Self-contained frontend demo inside sandboxed iframe
          </p>
        </div>
      </main>
    </div>
  );
}
