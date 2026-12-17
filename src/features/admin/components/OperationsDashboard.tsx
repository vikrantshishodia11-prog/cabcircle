'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ACTIVE_CREWS, RECENT_USERS, ROUTES, USER_ACTIVITY } from '@/features/admin/data/operationsSampleData';

const WEEKLY_ACTIVITY = [
  { day: 'Mon', searches: 62, matched: 43 },
  { day: 'Tue', searches: 78, matched: 54 },
  { day: 'Wed', searches: 71, matched: 49 },
  { day: 'Thu', searches: 94, matched: 68 },
  { day: 'Fri', searches: 112, matched: 79 },
  { day: 'Sat', searches: 128, matched: 94 },
  { day: 'Sun', searches: 105, matched: 76 },
];

const METRICS = [
  { label: 'Searches today', value: '128', change: '+14%', icon: '↗' },
  { label: 'Crew matches', value: '94', change: '73% match rate', icon: '◎' },
  { label: 'Active crews', value: '14', change: '8 airport · 6 railway', icon: '◉' },
  { label: 'Avg. time to match', value: '4m 12s', change: '−38 sec', icon: '◷' },
];

const maxSearches = Math.max(...WEEKLY_ACTIVITY.map((item) => item.searches));

export type DashboardView = 'overview' | 'users' | 'user-detail' | 'crews' | 'routes' | 'attention';

const DASHBOARD_PAGES: { label: string; href: string; view: DashboardView; icon: string }[] = [
  { label: 'Overview', href: '/dashboard', view: 'overview', icon: '▦' },
  { label: 'Users', href: '/dashboard/users', view: 'users', icon: '♙' },
  { label: 'Live crews', href: '/dashboard/crews', view: 'crews', icon: '◎' },
  { label: 'Route demand', href: '/dashboard/routes', view: 'routes', icon: '↗' },
  { label: 'Needs attention', href: '/dashboard/attention', view: 'attention', icon: '◇' },
];

function MetricCard({ label, value, change, icon }: (typeof METRICS)[number]) {
  return (
    <article className="rounded-2xl border border-[#E6E9EF] bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold text-[#68758A]">{label}</p>
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FBF6EC] text-sm font-bold text-[#9A722E]">{icon}</span>
      </div>
      <p className="mt-3 text-2xl font-extrabold tracking-tight text-[#0D1F3C] sm:text-[28px]">{value}</p>
      <p className="mt-1 text-[11px] font-semibold text-[#16805A]">{change}</p>
    </article>
  );
}

export function OperationsDashboard({ view = 'overview', userId }: { view?: DashboardView; userId?: string }) {
  const router = useRouter();
  const [userQuery, setUserQuery] = useState('');
  const [userVerification, setUserVerification] = useState('all');
  const [routeQuery, setRouteQuery] = useState('');
  const [routeHub, setRouteHub] = useState('all');
  const [crewQuery, setCrewQuery] = useState('');
  const [crewStatus, setCrewStatus] = useState('all');
  const activeView = view === 'user-detail' ? 'users' : view;
  const activePage = DASHBOARD_PAGES.find((page) => page.view === activeView) ?? DASHBOARD_PAGES[0];
  const normalizedUserQuery = userQuery.trim().toLowerCase();
  const filteredUsers = RECENT_USERS.filter((user) =>
    (user.name.toLowerCase().includes(normalizedUserQuery) || user.id.toLowerCase().includes(normalizedUserQuery)) &&
    (userVerification === 'all' || user.verification === userVerification),
  );
  const normalizedRouteQuery = routeQuery.trim().toLowerCase();
  const filteredRoutes = ROUTES.filter((route) =>
    (route.destination.toLowerCase().includes(normalizedRouteQuery) || route.hub.toLowerCase().includes(normalizedRouteQuery)) &&
    (routeHub === 'all' || route.hubType === routeHub),
  );
  const normalizedCrewQuery = crewQuery.trim().toLowerCase();
  const filteredCrews = ACTIVE_CREWS.filter((crew) =>
    (crew.route.toLowerCase().includes(normalizedCrewQuery) || crew.hub.toLowerCase().includes(normalizedCrewQuery)) &&
    (crewStatus === 'all' || crew.status === crewStatus),
  );
  const selectedUser = RECENT_USERS.find((user) => user.id === userId);

  const handleSignOut = () => {
    window.localStorage.removeItem('sahyatri-admin-session');
    router.replace('/dashboard/login');
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#111622]">
      <div className="flex min-h-screen">
        <aside className="hidden w-[232px] shrink-0 flex-col border-r border-[#E6E9EF] bg-white p-5 lg:flex">
          <Link href="/discover" className="flex items-center gap-2 text-[#0D1F3C]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#C89D54]" />
            <span className="text-base font-extrabold">SahYatri</span>
          </Link>
          <p className="mb-3 mt-9 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A94A6]">Operations</p>
          <nav className="space-y-1" aria-label="Operations dashboard">
            {DASHBOARD_PAGES.map((page) => (
              <Link key={page.view} href={page.href} aria-current={page.view === activeView ? 'page' : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs ${page.view === activeView ? 'bg-[#0D1F3C] font-bold text-white' : 'font-semibold text-[#5C667A] hover:bg-[#F5F6F8]'}`}>
                <span aria-hidden="true">{page.icon}</span> {page.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto rounded-2xl border border-[#E6E9EF] bg-[#F8FAFC] p-3">
            <p className="text-[11px] font-bold text-[#0D1F3C]">Traveller app</p>
            <p className="mt-1 text-[10px] leading-4 text-[#68758A]">Return to the passenger experience.</p>
            <Link href="/discover" className="mt-3 inline-flex text-[11px] font-bold text-[#0D1F3C] hover:underline">Open app →</Link>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-[#E6E9EF] bg-white/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-9">
            <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <Link href="/discover" aria-label="Back to SahYatri app" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#E6E9EF] text-sm text-[#0D1F3C] min-[380px]:h-9 min-[380px]:w-9 lg:hidden">←</Link>
                <div>
                  <p className="text-[10px] font-bold text-[#0D1F3C] min-[380px]:text-xs lg:hidden">SahYatri · Operations</p>
                  <p className="hidden text-xs font-semibold text-[#68758A] lg:block">Operations / {activePage.label}</p>
                  <h1 className="text-[15px] font-extrabold tracking-tight text-[#0D1F3C] min-[380px]:text-lg sm:text-xl">{view === 'user-detail' ? 'User details' : activePage.label === 'Overview' ? 'Operations dashboard' : activePage.label}</h1>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1 min-[380px]:gap-2">
                <span className="hidden rounded-full border border-[#C89D54]/40 bg-[#FBF6EC] px-3 py-1.5 text-[10px] font-bold text-[#8B6525] sm:inline-flex">Preview data</span>
                <button type="button" aria-label="Notifications" className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E6E9EF] text-sm text-[#0D1F3C] min-[380px]:h-9 min-[380px]:w-9">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></svg>
                </button>
                <button type="button" onClick={handleSignOut} aria-label="Sign out" title="Sign out" className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E6E9EF] text-[#0D1F3C] hover:bg-[#F5F6F8] min-[380px]:h-9 min-[380px]:w-9">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></svg>
                </button>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0D1F3C] text-xs font-bold text-[#E5C285] min-[380px]:h-9 min-[380px]:w-9" aria-label="Admin profile">A</div>
              </div>
            </div>
          </header>

          <nav className="sticky top-[62px] z-10 flex flex-wrap gap-2 border-b border-[#E6E9EF] bg-white px-3 py-2 lg:hidden" aria-label="Operations dashboard pages">
            {DASHBOARD_PAGES.map((page) => (
              <Link key={page.view} href={page.href} aria-current={page.view === activeView ? 'page' : undefined} className={`shrink-0 rounded-full px-3 py-2 text-[11px] font-semibold ${page.view === activeView ? 'bg-[#0D1F3C] text-white' : 'bg-[#F5F6F8] text-[#40506A]'}`}>
                {page.label}
              </Link>
            ))}
          </nav>

          <div className="mx-auto max-w-[1440px] space-y-5 p-4 pb-10 sm:space-y-6 sm:p-6 lg:p-9">
            {view === 'overview' && <>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium text-[#68758A]">A quick view of traveller activity and crew matching.</p>
                <p className="mt-1 text-[11px] text-[#8A94A6]">Today</p>
              </div>
              <div className="flex w-fit items-center gap-2 rounded-xl border border-[#E6E9EF] bg-white px-3 py-2 text-[11px] font-semibold text-[#40506A]">
                <span className="h-2 w-2 rounded-full bg-[#D2A64F]" /> Airport + Railway
                <span aria-hidden="true" className="text-[#8A94A6]">⌄</span>
              </div>
            </div>

            <div role="status" className="flex items-start gap-2 rounded-2xl border border-[#E7D5AF] bg-[#FBF6EC] px-4 py-3 text-[11px] leading-5 text-[#72551F]">
              <span aria-hidden="true" className="font-extrabold">i</span>
              <p><strong>Dashboard preview:</strong> these sample figures are for layout review only. Real searches, match rates and crew activity will appear after the admin analytics API is connected.</p>
            </div>

            <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 xl:grid-cols-4 sm:gap-4">
              {METRICS.map((metric) => <MetricCard key={metric.label} {...metric} />)}
            </section>

            <section className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)]">
              <article className="rounded-2xl border border-[#E6E9EF] bg-white p-4 shadow-sm sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-extrabold text-[#0D1F3C]">Searches & successful matches</h2>
                    <p className="mt-1 text-[11px] text-[#68758A]">Daily volume · last 7 days</p>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] font-semibold text-[#68758A]">
                    <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-[#C89D54]" /> Searches</span>
                    <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-[#0D1F3C]" /> Matched</span>
                  </div>
                </div>
                <div className="mt-6 flex h-48 items-end justify-between gap-2 border-b border-[#E6E9EF] px-1 sm:h-56 sm:gap-4 sm:px-3">
                  {WEEKLY_ACTIVITY.map((item) => (
                    <div key={item.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                      <div className="flex h-full w-full items-end justify-center gap-1 sm:gap-1.5">
                        <div title={`${item.searches} searches`} className="w-[35%] max-w-5 rounded-t-md bg-[#DCC08D]" style={{ height: `${(item.searches / maxSearches) * 100}%` }} />
                        <div title={`${item.matched} matched`} className="w-[35%] max-w-5 rounded-t-md bg-[#0D1F3C]" style={{ height: `${(item.matched / maxSearches) * 100}%` }} />
                      </div>
                      <span className="pb-2 text-[10px] font-medium text-[#8A94A6]">{item.day}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between text-[10px] text-[#8A94A6]"><span>0</span><span>Sample activity only</span><span>{maxSearches}</span></div>
              </article>

              <article className="rounded-2xl border border-[#E6E9EF] bg-white p-4 shadow-sm sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-extrabold text-[#0D1F3C]">Needs attention</h2>
                    <p className="mt-1 text-[11px] text-[#68758A]">Sample operations queue</p>
                  </div>
                  <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-[#FBF6EC] px-2 text-xs font-extrabold text-[#8B6525]">3</span>
                </div>
                <div className="mt-4 space-y-2.5">
                  <div className="rounded-xl border border-[#F0E3C8] bg-[#FFFCF6] p-3">
                    <div className="flex items-center justify-between gap-2"><span className="text-[11px] font-bold text-[#111622]">Unmatched searches</span><span className="text-[10px] font-bold text-[#A56B1F]">12 waiting</span></div>
                    <p className="mt-1 text-[10px] leading-4 text-[#68758A]">Most are BLR T1 → HSR Layout, 8–10 PM.</p>
                  </div>
                  <div className="rounded-xl border border-[#E6E9EF] bg-[#F8FAFC] p-3">
                    <div className="flex items-center justify-between gap-2"><span className="text-[11px] font-bold text-[#111622]">Pickup not confirmed</span><span className="text-[10px] font-bold text-[#40506A]">4 crews</span></div>
                    <p className="mt-1 text-[10px] leading-4 text-[#68758A]">Crew members have not marked arrival yet.</p>
                  </div>
                  <div className="rounded-xl border border-[#E6E9EF] bg-[#F8FAFC] p-3">
                    <div className="flex items-center justify-between gap-2"><span className="text-[11px] font-bold text-[#111622]">Safety reports</span><span className="text-[10px] font-bold text-emerald-700">None urgent</span></div>
                    <p className="mt-1 text-[10px] leading-4 text-[#68758A]">Sample status · real report queue not connected.</p>
                  </div>
                </div>
              </article>
            </section>
            </>}

            {(view === 'overview' || view === 'routes') && <section className={`grid gap-4 ${view === 'overview' ? 'xl:grid-cols-[minmax(0,1.4fr)_minmax(360px,1fr)]' : ''}`}>
              <article className="overflow-hidden rounded-2xl border border-[#E6E9EF] bg-white shadow-sm">
                <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
                  <div><h2 className="text-sm font-extrabold text-[#0D1F3C]">Popular routes</h2><p className="mt-1 text-[11px] text-[#68758A]">{filteredRoutes.length} of {ROUTES.length} sample routes</p></div>
                  <span className="rounded-lg border border-[#E6E9EF] px-2.5 py-1.5 text-[10px] font-semibold text-[#40506A]">Last 7 days</span>
                </div>
                {view === 'routes' && <div className="flex flex-col gap-2 border-y border-[#E6E9EF] bg-[#F8FAFC] p-4 sm:flex-row">
                  <label className="sr-only" htmlFor="route-search">Search routes</label>
                  <input id="route-search" value={routeQuery} onChange={(event) => setRouteQuery(event.target.value)} placeholder="Search destination or hub" className="min-w-0 flex-1 rounded-xl border border-[#DCE0E8] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0D1F3C] sm:text-xs" />
                  <label className="sr-only" htmlFor="route-hub">Filter routes by hub type</label>
                  <select id="route-hub" value={routeHub} onChange={(event) => setRouteHub(event.target.value)} className="rounded-xl border border-[#DCE0E8] bg-white px-3 py-2.5 text-sm text-[#40506A] outline-none focus:border-[#0D1F3C] sm:text-xs">
                    <option value="all">Airport + Railway</option>
                    <option value="Airport">Airport</option>
                    <option value="Railway">Railway</option>
                  </select>
                </div>}
                <div className="overflow-x-auto">
                  <table className="w-full max-[719px]:min-w-0 min-[720px]:min-w-[520px] text-left">
                    <thead><tr className="border-y border-[#E6E9EF] bg-[#F8FAFC] text-[10px] font-bold uppercase tracking-wide text-[#8A94A6]"><th className="px-3 py-2.5 sm:px-5">Route</th><th className="hidden px-3 py-2.5 min-[720px]:table-cell">Searches</th><th className="px-2 py-2.5 sm:px-3">Match</th><th className="hidden px-4 py-2.5 sm:px-5 min-[720px]:table-cell">Trend</th></tr></thead>
                    <tbody>
                      {filteredRoutes.map((route) => <tr key={`${route.hub}-${route.destination}`} className="border-b border-[#F0F2F5] last:border-0"><td className="min-w-0 px-3 py-3 sm:px-5"><p className="break-words text-[10px] font-bold text-[#111622] [overflow-wrap:anywhere]">{route.destination}</p><p className="mt-0.5 text-[9px] text-[#8A94A6] sm:text-[10px]">{route.hub} · {route.hubType}</p></td><td className="hidden px-3 py-3 text-xs font-semibold text-[#40506A] min-[720px]:table-cell">{route.searches}</td><td className="px-2 py-3 sm:px-3"><span className="rounded-full bg-[#EDF7F2] px-1.5 py-1 text-[9px] font-bold text-[#16805A] sm:px-2 sm:text-[10px]">{route.matchRate}</span></td><td className="hidden px-4 py-3 text-[10px] font-bold text-[#16805A] sm:px-5 min-[720px]:table-cell">{route.trend}</td></tr>)}
                      {filteredRoutes.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-xs text-[#68758A]">No sample routes match this search.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </article>

              {view === 'overview' && <article className="overflow-hidden rounded-2xl border border-[#E6E9EF] bg-white shadow-sm">
                <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
                  <div><h2 className="text-sm font-extrabold text-[#0D1F3C]">Live crews</h2><p className="mt-1 text-[11px] text-[#68758A]">Sample current coordination</p></div>
                  <span className="flex items-center gap-1.5 text-[10px] font-semibold text-[#16805A]"><i className="h-2 w-2 animate-pulse rounded-full bg-[#16805A]" /> Live</span>
                </div>
                <div className="divide-y divide-[#F0F2F5]">
                  {ACTIVE_CREWS.map((crew) => (
                    <div key={crew.route} className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
                      <div className="min-w-0"><p className="truncate text-[11px] font-bold text-[#111622]">{crew.route}</p><div className="mt-1 flex items-center gap-2"><span className="text-[10px] text-[#8A94A6]">{crew.hub}</span><span className="h-1 w-1 rounded-full bg-[#CBD5E1]" /><span className="text-[10px] font-semibold text-[#40506A]">{crew.members} passengers</span></div></div>
                      <span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-bold ${crew.tone === 'green' ? 'bg-[#EDF7F2] text-[#16805A]' : crew.tone === 'gold' ? 'bg-[#FBF6EC] text-[#8B6525]' : 'bg-[#EEF3FA] text-[#345781]'}`}>{crew.status}</span>
                    </div>
                  ))}
                </div>
              </article>}
            </section>
            }

            {view === 'users' && <section className="overflow-hidden rounded-2xl border border-[#E6E9EF] bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
                <div>
                  <h2 className="text-sm font-extrabold text-[#0D1F3C]">Recent users</h2>
                  <p className="mt-1 text-[11px] text-[#68758A]">Sample profiles and activity · not real user records</p>
                </div>
                <span className="rounded-full bg-[#EEF3FA] px-2.5 py-1 text-[10px] font-bold text-[#345781]">{filteredUsers.length} of {RECENT_USERS.length} sample users</span>
              </div>
              <div className="flex flex-col gap-2 border-t border-[#E6E9EF] bg-[#F8FAFC] p-4 sm:flex-row">
                <label className="sr-only" htmlFor="user-search">Search users</label>
                <input id="user-search" value={userQuery} onChange={(event) => setUserQuery(event.target.value)} placeholder="Search by name or user ID" className="min-w-0 flex-1 rounded-xl border border-[#DCE0E8] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0D1F3C] sm:text-xs" />
                <label className="sr-only" htmlFor="user-verification">Filter by verification</label>
                <select id="user-verification" value={userVerification} onChange={(event) => setUserVerification(event.target.value)} className="rounded-xl border border-[#DCE0E8] bg-white px-3 py-2.5 text-sm text-[#40506A] outline-none focus:border-[#0D1F3C] sm:text-xs">
                  <option value="all">All verification</option>
                  <option value="Verified">Verified</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full max-[719px]:min-w-0 min-[720px]:min-w-[680px] text-left">
                  <thead>
                    <tr className="border-y border-[#E6E9EF] bg-[#F8FAFC] text-[10px] font-bold uppercase tracking-wide text-[#8A94A6]">
                      <th className="px-4 py-2.5 sm:px-5">Traveller</th>
                      <th className="hidden px-3 py-2.5 min-[720px]:table-cell">Joined</th>
                      <th className="px-3 py-2.5">Searches</th>
                      <th className="hidden px-3 py-2.5 min-[720px]:table-cell">Crews</th>
                      <th className="px-4 py-2.5 sm:px-5">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="border-b border-[#F0F2F5] last:border-0">
                        <td className="px-4 py-3 sm:px-5">
                          <Link href={`/dashboard/users/${user.id}`} className="flex items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[#0D1F3C]">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0D1F3C] text-[10px] font-bold text-[#E5C285]">{user.initials}</span>
                            <div>
                              <p className="text-[11px] font-bold text-[#111622] hover:underline">{user.name}</p>
                              <p className="mt-0.5 text-[10px] text-[#8A94A6]">{user.id}</p>
                            </div>
                          </Link>
                        </td>
                        <td className="hidden px-3 py-3 text-[10px] text-[#68758A] min-[720px]:table-cell">{user.joined}</td>
                        <td className="px-3 py-3 text-xs font-semibold text-[#40506A]">{user.searches}</td>
                        <td className="hidden px-3 py-3 text-xs font-semibold text-[#40506A] min-[720px]:table-cell">{user.crews}</td>
                        <td className="px-4 py-3 sm:px-5">
                          <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${user.verification === 'Verified' ? 'bg-[#EDF7F2] text-[#16805A]' : 'bg-[#FBF6EC] text-[#8B6525]'}`}>{user.verification}</span>
                        </td>
                      </tr>
                    ))}
                    {filteredUsers.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-xs text-[#68758A]">No sample users match this search.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>}

            {view === 'user-detail' && (selectedUser ? (
              <section className="space-y-4">
                <Link href="/dashboard/users" className="inline-flex items-center gap-2 text-xs font-bold text-[#40506A] hover:text-[#0D1F3C]">← Back to users</Link>
                <article className="rounded-2xl border border-[#E6E9EF] bg-white p-5 shadow-sm sm:p-7">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0D1F3C] text-base font-extrabold text-[#E5C285]">{selectedUser.initials}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-[#8A94A6]">Sample profile · {selectedUser.id}</p>
                      <h2 className="mt-1 text-xl font-extrabold text-[#0D1F3C]">{selectedUser.name}</h2>
                      <p className="mt-1 text-xs text-[#68758A]">Joined {selectedUser.joined}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${selectedUser.verification === 'Verified' ? 'bg-[#EDF7F2] text-[#16805A]' : 'bg-[#FBF6EC] text-[#8B6525]'}`}>{selectedUser.verification}</span>
                  </div>
                  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl bg-[#F8FAFC] p-4"><p className="text-[10px] font-semibold text-[#68758A]">Route searches</p><p className="mt-1 text-xl font-extrabold text-[#0D1F3C]">{selectedUser.searches}</p></div>
                    <div className="rounded-xl bg-[#F8FAFC] p-4"><p className="text-[10px] font-semibold text-[#68758A]">Crews joined</p><p className="mt-1 text-xl font-extrabold text-[#0D1F3C]">{selectedUser.crews}</p></div>
                    <div className="col-span-2 rounded-xl bg-[#F8FAFC] p-4 sm:col-span-1"><p className="text-[10px] font-semibold text-[#68758A]">Account status</p><p className="mt-1 text-sm font-extrabold text-[#0D1F3C]">Active sample</p></div>
                  </div>
                </article>
                <article className="rounded-2xl border border-[#E6E9EF] bg-white p-5 shadow-sm sm:p-7">
                  <h2 className="text-sm font-extrabold text-[#0D1F3C]">Activity timeline</h2>
                  <p className="mt-1 text-[11px] text-[#68758A]">Example activity for this sample account</p>
                  <ol className="mt-5 space-y-4">
                    {(USER_ACTIVITY[selectedUser.id] ?? []).map((activity, index) => (
                      <li key={`${activity.title}-${activity.time}`} className="flex gap-3">
                        <span className="flex flex-col items-center"><span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#C89D54]" />{index < (USER_ACTIVITY[selectedUser.id]?.length ?? 0) - 1 && <span className="mt-1 h-full w-px bg-[#E6E9EF]" />}</span>
                        <div className="flex flex-1 flex-col gap-1 pb-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                          <div><p className="text-xs font-bold text-[#111622]">{activity.title}</p><p className="mt-1 text-[11px] text-[#68758A]">{activity.detail}</p></div>
                          <time className="shrink-0 text-[10px] text-[#8A94A6]">{activity.time}</time>
                        </div>
                      </li>
                    ))}
                  </ol>
                </article>
              </section>
            ) : (
              <section className="rounded-2xl border border-[#E6E9EF] bg-white p-6 text-center">
                <h2 className="text-sm font-extrabold text-[#0D1F3C]">Sample user not found</h2>
                <p className="mt-1 text-xs text-[#68758A]">This ID is not in the current demo data.</p>
                <Link href="/dashboard/users" className="mt-4 inline-flex rounded-xl bg-[#0D1F3C] px-4 py-2.5 text-xs font-bold text-white">Back to users</Link>
              </section>
            ))}

            {view === 'crews' && <section className="overflow-hidden rounded-2xl border border-[#E6E9EF] bg-white shadow-sm">
              <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
                <div><h2 className="text-sm font-extrabold text-[#0D1F3C]">Live crews</h2><p className="mt-1 text-[11px] text-[#68758A]">Sample current coordination</p></div>
                <span className="text-[10px] font-semibold text-[#68758A]">{filteredCrews.length} of {ACTIVE_CREWS.length} sample crews</span>
              </div>
              <div className="flex flex-col gap-2 border-t border-[#E6E9EF] bg-[#F8FAFC] p-4 sm:flex-row">
                <label className="sr-only" htmlFor="crew-search">Search crews</label>
                <input id="crew-search" value={crewQuery} onChange={(event) => setCrewQuery(event.target.value)} placeholder="Search route or hub" className="min-w-0 flex-1 rounded-xl border border-[#DCE0E8] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0D1F3C] sm:text-xs" />
                <label className="sr-only" htmlFor="crew-status">Filter crews by status</label>
                <select id="crew-status" value={crewStatus} onChange={(event) => setCrewStatus(event.target.value)} className="rounded-xl border border-[#DCE0E8] bg-white px-3 py-2.5 text-sm text-[#40506A] outline-none focus:border-[#0D1F3C] sm:text-xs">
                  <option value="all">All crew status</option>
                  {[...new Set(ACTIVE_CREWS.map((crew) => crew.status))].map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </div>
              <div className="divide-y divide-[#F0F2F5]">
                {filteredCrews.map((crew) => (
                  <div key={crew.route} className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
                    <div className="min-w-0"><p className="truncate text-[11px] font-bold text-[#111622]">{crew.route}</p><div className="mt-1 flex items-center gap-2"><span className="text-[10px] text-[#8A94A6]">{crew.hub}</span><span className="h-1 w-1 rounded-full bg-[#CBD5E1]" /><span className="text-[10px] font-semibold text-[#40506A]">{crew.members} passengers</span></div></div>
                    <span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-bold ${crew.tone === 'green' ? 'bg-[#EDF7F2] text-[#16805A]' : crew.tone === 'gold' ? 'bg-[#FBF6EC] text-[#8B6525]' : 'bg-[#EEF3FA] text-[#345781]'}`}>{crew.status}</span>
                  </div>
                ))}
                {filteredCrews.length === 0 && <p className="px-4 py-8 text-center text-xs text-[#68758A]">No sample crews match this search.</p>}
              </div>
            </section>}

            {view === 'attention' && <section className="rounded-2xl border border-[#E6E9EF] bg-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div><h2 className="text-sm font-extrabold text-[#0D1F3C]">Needs attention</h2><p className="mt-1 text-[11px] text-[#68758A]">Sample operations queue</p></div>
                <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-[#FBF6EC] px-2 text-xs font-extrabold text-[#8B6525]">3</span>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                <div className="rounded-xl border border-[#F0E3C8] bg-[#FFFCF6] p-3"><div className="flex items-center justify-between gap-2"><span className="text-[11px] font-bold text-[#111622]">Unmatched searches</span><span className="text-[10px] font-bold text-[#A56B1F]">12 waiting</span></div><p className="mt-1 text-[10px] leading-4 text-[#68758A]">Most are BLR T1 → HSR Layout, 8–10 PM.</p></div>
                <div className="rounded-xl border border-[#E6E9EF] bg-[#F8FAFC] p-3"><div className="flex items-center justify-between gap-2"><span className="text-[11px] font-bold text-[#111622]">Pickup not confirmed</span><span className="text-[10px] font-bold text-[#40506A]">4 crews</span></div><p className="mt-1 text-[10px] leading-4 text-[#68758A]">Sample crew members have not marked arrival yet.</p></div>
                <div className="rounded-xl border border-[#E6E9EF] bg-[#F8FAFC] p-3"><div className="flex items-center justify-between gap-2"><span className="text-[11px] font-bold text-[#111622]">Safety reports</span><span className="text-[10px] font-bold text-emerald-700">None urgent</span></div><p className="mt-1 text-[10px] leading-4 text-[#68758A]">Sample status · real report queue not connected.</p></div>
              </div>
            </section>}
          </div>
        </main>
      </div>
    </div>
  );
}
