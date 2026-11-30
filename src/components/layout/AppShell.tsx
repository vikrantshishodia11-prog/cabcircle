'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AppTab } from '@/types/cabcircle';
import { useSahYatri } from '@/store/SahYatriStore';
import { AuthFlow } from '@/features/auth/components/AuthFlow';
import { BottomNav } from '@/components/layout/BottomNav';

const TAB_TO_PATH: Record<AppTab, string> = {
  discover: '/discover',
  match: '/crew',
  chat: '/chat',
  profile: '/profile',
};

function resolveActiveTab(pathname: string): AppTab {
  if (pathname.startsWith('/crew')) return 'match';
  if (pathname.startsWith('/chat')) return 'chat';
  if (pathname.startsWith('/profile')) return 'profile';
  return 'discover';
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { isHydrated, currentUser, setCurrentUser } = useSahYatri();
  const pathname = usePathname();
  const router = useRouter();
  const activeTab = resolveActiveTab(pathname);
  const isAuthenticated = isHydrated && currentUser !== null;

  return (
    <div className="min-h-screen flex items-center justify-center p-0 sm:p-4 bg-[#E6E9EF]">
      <div className="w-full max-w-[420px] min-h-screen sm:min-h-[820px] sm:h-[820px] bg-[#F5F6F8] sm:rounded-[36px] sm:shadow-2xl border border-[#DCE0E8] flex flex-col overflow-hidden">
        {isHydrated && !isAuthenticated && <AuthFlow onAuthenticated={setCurrentUser} />}
        {isAuthenticated && currentUser && (
          <>
            <header className="px-5 pt-5 pb-3 bg-white border-b border-[#E6E9EF] shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C89D54]" />
                <span className="font-bold text-base tracking-tight text-[#0D1F3C]">SahYatri</span>
              </div>
              <p className="text-[11px] text-[#5C667A]">
                Hi,{' '}
                <span className="font-semibold text-[#111622]">
                  {currentUser.fullName.split(' ')[0]}
                </span>
              </p>
            </header>

            <main className="flex-1 overflow-y-auto p-4 bg-[#F5F6F8]">{children}</main>

            <BottomNav
              activeTab={activeTab}
              onSelectTab={(tab) => router.push(TAB_TO_PATH[tab])}
            />
          </>
        )}
        {!isAuthenticated && <main hidden>{children}</main>}
      </div>
    </div>
  );
}
