'use client';

import { useState } from 'react';
import { Inbox, Mic } from 'lucide-react';
import ContactMessagesClient from './ContactMessagesClient';
import SubmissionsClient from './SubmissionsClient';

export default function InquiriesHubClient() {
  const [tab, setTab] = useState('messages');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
            Inquiries &amp; Voice Briefs
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Manage direct contact messages, NDA flags, attachments, and service form voice submissions.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-white/10 bg-[#0a0b09] p-1">
          <button
            type="button"
            onClick={() => setTab('messages')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'messages'
                ? 'bg-[#b6f04a] text-[#080a08]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Inbox className="h-3.5 w-3.5" />
            Contact Messages
          </button>
          <button
            type="button"
            onClick={() => setTab('submissions')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'submissions'
                ? 'bg-[#b6f04a] text-[#080a08]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Mic className="h-3.5 w-3.5" />
            Service Submissions
          </button>
        </div>
      </div>

      {tab === 'messages' ? <ContactMessagesClient /> : <SubmissionsClient />}
    </div>
  );
}
