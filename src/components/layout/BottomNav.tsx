// src/components/layout/BottomNav.tsx
'use client';

import React from 'react';
import { AppTab } from '@/types/cabcircle';

interface BottomNavProps {
  inFlow?: boolean;
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'discover', label: 'Discover' },
  { id: 'match', label: 'Crew' },
  { id: 'chat', label: 'Chat' },
  { id: 'profile', label: 'Profile' },
];

export function BottomNav({ inFlow = false, activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      className={`${inFlow ? "nav-in-flow relative w-full" : "fixed bottom-0 left-1/2 w-full max-w-[420px] -translate-x-1/2 sm:static sm:w-auto sm:max-w-none sm:translate-x-0"} bottom-navigation z-50 grid shrink-0 grid-cols-4 gap-1 border-t border-[#E6E9EF] bg-white px-2 py-2.5 text-center shadow-[0_-8px_24px_rgba(13,31,60,0.08)] sm:shadow-none`}
    >
      {NAV_ITEMS.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelectTab(item.id)}
          aria-current={activeTab === item.id ? 'page' : undefined}
          className={`py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer ${
            activeTab === item.id
              ? 'bg-[#0D1F3C] text-[#E5C285] shadow-xs'
              : 'text-[#5C667A] hover:text-[#111622] hover:bg-[#F5F6F8]'
          }`}
        >
          <span className="flex flex-col items-center justify-center gap-0.5">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              {item.id === 'discover' && <>
                <circle cx="12" cy="12" r="9" />
                <path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z" />
              </>}
              {item.id === 'match' && <>
                <circle cx="9" cy="8" r="3" />
                <path d="M3.5 19v-1.2A4.8 4.8 0 0 1 8.3 13h1.4a4.8 4.8 0 0 1 4.8 4.8V19" />
                <path d="M16 5.3a3 3 0 0 1 0 5.8M17 13.2a4.7 4.7 0 0 1 3.5 4.6V19" />
              </>}
              {item.id === 'chat' && <>
                <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-5.2A7.5 7.5 0 1 1 20 11.5Z" />
                <path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01" />
              </>}
              {item.id === 'profile' && <>
                <circle cx="12" cy="8" r="3.5" />
                <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
              </>}
            </svg>
            <span>{item.label}</span>
          </span>
        </button>
      ))}
    </nav>
  );
}
