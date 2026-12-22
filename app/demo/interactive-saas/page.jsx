'use client';

import { useState } from 'react';
import { Activity, ArrowUpRight, DollarSign, PackageCheck, Users } from 'lucide-react';

const ORDERS = [
  { id: '#ORD-9041', customer: 'Nadia Mansour', amount: '$420.00', status: 'Fulfilled' },
  { id: '#ORD-9042', customer: 'Liam Carter', amount: '$189.50', status: 'Processing' },
  { id: '#ORD-9043', customer: 'Omar Hassan', amount: '$860.00', status: 'Fulfilled' },
  { id: '#ORD-9044', customer: 'Elena Rostova', amount: '$129.00', status: 'Pending' },
];

export default function InteractiveSaasDemo() {
  const [range, setRange] = useState('7d');
  const [statusFilter, setStatusFilter] = useState('All');

  const multiplier = range === '30d' ? 4 : range === '90d' ? 11 : 1;
  const filteredOrders =
    statusFilter === 'All' ? ORDERS : ORDERS.filter((o) => o.status === statusFilter);

  return (
    <div className="min-h-screen bg-[#0a0c0a] p-5 text-white sm:p-8">
      <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <p className="text-base font-bold">Merchant Operations Console</p>
          <p className="font-mono text-[11px] text-zinc-400">LIVE TELEMETRY SANDBOX</p>
        </div>
        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-[#101410] p-1">
          {['7d', '30d', '90d'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`rounded-full px-3 py-1 font-mono text-xs font-semibold ${
                range === r ? 'bg-[#b6f04a] text-[#0a0c0a]' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {r.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto mt-6 max-w-5xl space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: 'Net Revenue', value: `$${(48200 * multiplier).toLocaleString()}`, icon: DollarSign, delta: '+18.4%' },
            { label: 'Active Cohorts', value: (1240 * multiplier).toLocaleString(), icon: Users, delta: '+9.2%' },
            { label: 'Fulfillment Rate', value: '98.7%', icon: PackageCheck, delta: 'SLA Met' },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div key={kpi.label} className="rounded-2xl border border-white/10 bg-[#101410] p-5">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="text-xs">{kpi.label}</span>
                  <Icon className="h-4 w-4 text-[#b6f04a]" />
                </div>
                <p className="mt-2 text-2xl font-extrabold">{kpi.value}</p>
                <p className="mt-1 flex items-center gap-1 font-mono text-xs text-[#b6f04a]">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  {kpi.delta}
                </p>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#101410] p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#b6f04a]" />
              <h2 className="text-sm font-bold">Recent Orders</h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Fulfilled', 'Processing', 'Pending'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full border px-3 py-1 text-xs ${
                    statusFilter === st
                      ? 'border-[#b6f04a] bg-[#b6f04a]/15 text-[#b6f04a]'
                      : 'border-white/10 text-zinc-400 hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-white/8">
            {filteredOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between py-3 text-xs sm:text-sm">
                <div>
                  <span className="font-mono font-bold text-[#b6f04a]">{order.id}</span>
                  <span className="ms-3 text-zinc-200">{order.customer}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-white">{order.amount}</span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-zinc-300">
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
