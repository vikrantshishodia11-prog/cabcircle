'use client';

import React, { useEffect, useState } from 'react';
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
  const {
    isHydrated,
    currentUser,
    setCurrentUser,
    notifications,
    markNotificationsRead,
    clearNotifications,
  } = useSahYatri();
  const pathname = usePathname();
  const router = useRouter();
  const activeTab = resolveActiveTab(pathname);
  const isChatRoute = pathname.startsWith('/chat');
  const isDashboardPath = pathname.startsWith('/dashboard');
  const isDashboardLoginRoute = pathname === '/dashboard/login';
  const isDashboardRoute = isDashboardPath;
  const isAuthenticated = isHydrated && currentUser !== null;
  const [notificationPath, setNotificationPath] = useState<string | null>(null);
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const notificationsOpen = notificationPath === pathname;
  const unreadNotifications = notifications.filter((notification) => !notification.read).length;

  useEffect(() => {
    if (!isDashboardPath) return;
    const hasAdminSession = window.localStorage.getItem('sahyatri-admin-session') === 'active';
    setAdminAuthenticated(hasAdminSession);
    if (!hasAdminSession && !isDashboardLoginRoute) router.replace('/dashboard/login');
  }, [isDashboardPath, isDashboardLoginRoute, pathname, router]);

  useEffect(() => {
    if (!isChatRoute) return;

    const viewport = window.visualViewport;
    const androidChrome = /Android/i.test(navigator.userAgent) && /Chrome\//i.test(navigator.userAgent);
    let restingHeight = Math.max(window.innerHeight, viewport?.height ?? 0);
    let previousWidth = window.innerWidth;
    let frame = 0;
    const updateHeight = () => {
      const mobile = window.innerWidth < 640;
      const focused = document.activeElement?.matches('input, textarea, [contenteditable=true]') ?? false;
      const visibleHeight = androidChrome ? window.innerHeight : viewport?.height ?? window.innerHeight;
      if (!focused || previousWidth !== window.innerWidth) {
        restingHeight = Math.max(window.innerHeight, visibleHeight);
      }
      previousWidth = window.innerWidth;
      document.documentElement.dataset.chatKeyboardOpen = String(
        mobile && focused && restingHeight - visibleHeight > 120
      );
      const height = mobile
        ? visibleHeight
        : Math.min(820, Math.max(0, window.innerHeight - 32));
      document.documentElement.style.setProperty('--chat-viewport-height', `${height}px`);
      document.documentElement.style.setProperty('--chat-viewport-top', `${mobile && !androidChrome ? viewport?.offsetTop ?? 0 : 0}px`);
    };

    const scheduleHeightUpdate = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(updateHeight);
    };

    updateHeight();
    document.addEventListener('focusin', scheduleHeightUpdate);
    document.addEventListener('focusout', scheduleHeightUpdate);
    window.addEventListener('resize', updateHeight);
    viewport?.addEventListener('resize', updateHeight);
    viewport?.addEventListener('scroll', updateHeight);

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('focusin', scheduleHeightUpdate);
      document.removeEventListener('focusout', scheduleHeightUpdate);
      delete document.documentElement.dataset.chatKeyboardOpen;
      window.removeEventListener('resize', updateHeight);
      viewport?.removeEventListener('resize', updateHeight);
      viewport?.removeEventListener('scroll', updateHeight);
      document.documentElement.style.removeProperty('--chat-viewport-height');
      document.documentElement.style.removeProperty('--chat-viewport-top');
    };
  }, [isChatRoute]);

  return (
    <div

      className={`${isChatRoute ? 'chat-viewport-shell' : ''} ${isDashboardRoute ? 'min-h-screen items-start' : isChatRoute ? 'h-[100dvh] min-h-0 items-stretch sm:h-auto sm:min-h-screen sm:items-center' : 'h-[100dvh] min-h-0 items-center sm:h-auto sm:min-h-screen'} flex justify-center p-0 sm:p-4 bg-[#E6E9EF]`}
    >
      <div
        style={isChatRoute ? { height: 'var(--chat-viewport-height, 100dvh)' } : undefined}
        className={`${isDashboardRoute ? 'w-full max-w-none min-h-screen' : `w-full ${isChatRoute ? "max-w-none sm:border" : "max-w-[420px] border"} sm:max-w-[640px] lg:max-w-[720px] h-[100dvh] min-h-0 sm:h-[820px] sm:max-h-[calc(100dvh_-_2rem)] sm:min-h-0 sm:rounded-[36px] sm:shadow-2xl border-[#DCE0E8]`} bg-[#F5F6F8] flex flex-col overflow-hidden`}
      >
        {isDashboardLoginRoute && <main className="min-h-screen w-full flex-1">{children}</main>}
        {isDashboardRoute && !isDashboardLoginRoute && (adminAuthenticated ? (
          <main className="min-h-screen w-full flex-1">{children}</main>
        ) : (
          <main className="flex min-h-screen w-full items-center justify-center text-sm text-[#5C667A]">Opening admin sign in…</main>
        ))}
        {!isDashboardPath && isHydrated && !isAuthenticated && <AuthFlow onAuthenticated={setCurrentUser} />}
        {!isDashboardPath && isAuthenticated && currentUser && (
          <>
            <header className={`${isChatRoute ? 'hidden sm:block px-5 pt-5 pb-3' : 'px-5 pt-5 pb-3'} bg-white border-b border-[#E6E9EF] shrink-0`}>
              <div className="flex min-w-0 items-start justify-between gap-2 sm:gap-3">
                <div>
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
                </div>
                <div className="relative">
                  <button
                    type="button"
                    aria-label={`Notifications${unreadNotifications ? `, ${unreadNotifications} unread` : ''}`}
                    aria-expanded={notificationsOpen}
                    onClick={() => {
                      setNotificationPath(notificationsOpen ? null : pathname);
                      markNotificationsRead();
                    }}
                    className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6E9EF] text-[#0D1F3C] hover:bg-[#F5F6F8]"
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                      <path d="M10 21h4" />
                    </svg>
                    {unreadNotifications > 0 && (
                      <span className="absolute -right-1 -top-1 min-w-4 h-4 px-1 rounded-full bg-[#C89D54] text-[9px] font-extrabold text-[#0D1F3C] flex items-center justify-center">
                        {unreadNotifications > 9 ? '9+' : unreadNotifications}
                      </span>
                    )}
                  </button>
                  {notificationsOpen && (
                    <div role="dialog" aria-label="Notifications" className="absolute right-0 top-12 z-50 w-[min(20rem,calc(100vw-2rem))] max-h-[60vh] overflow-y-auto rounded-2xl border border-[#E6E9EF] bg-white p-3 shadow-xl">
                      <div className="flex items-center justify-between gap-2 px-1 pb-2">
                        <h2 className="text-sm font-bold text-[#0D1F3C]">Notifications</h2>
                        <button type="button" onClick={clearNotifications} disabled={notifications.length === 0} className="text-[11px] font-semibold text-[#0D1F3C] disabled:text-[#8A94A6] disabled:cursor-not-allowed">Clear all</button>
                      </div>
                      {notifications.length === 0 ? (
                        <p className="px-1 py-4 text-xs text-[#5C667A]">You&apos;re all caught up.</p>
                      ) : (
                        <ul className="space-y-1">
                          {notifications.slice(0, 8).map((notification) => (
                            <li key={notification.id} className="rounded-xl bg-[#F5F6F8] p-3">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-xs font-bold text-[#111622]">{notification.title}</p>
                                <span className="shrink-0 text-[10px] text-[#8A94A6]">{notification.createdAt}</span>
                              </div>
                              <p className="mt-1 text-[11px] text-[#5C667A]">{notification.body}</p>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </header>

            <main className={`min-h-0 min-w-0 flex-1 ${isChatRoute ? 'overflow-hidden p-0 sm:p-4' : 'overflow-y-auto px-4 pt-4 pb-24 sm:pb-4'} bg-[#F5F6F8}`}>
              {children}
            </main>

            <BottomNav
              inFlow={isChatRoute}
              activeTab={activeTab}
              onSelectTab={(tab) => {
                setNotificationPath(null);
                router.push(TAB_TO_PATH[tab]);
              }}
            />
          </>
        )}
        {!isDashboardPath && !isAuthenticated && <main hidden>{children}</main>}
      </div>
    </div>
  );
}
