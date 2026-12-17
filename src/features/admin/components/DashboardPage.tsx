import Link from 'next/link';
import { DashboardView, OperationsDashboard } from '@/features/admin/components/OperationsDashboard';

export function AdminDashboardPage({ view, userId }: { view: DashboardView; userId?: string }) {
  if (process.env.NODE_ENV === 'production') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F6F8] p-6">
        <div className="max-w-md rounded-3xl border border-[#E6E9EF] bg-white p-6 text-center shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wide text-[#9A722E]">Admin access required</p>
          <h1 className="mt-2 text-xl font-extrabold text-[#0D1F3C]">Operations dashboard is not connected yet</h1>
          <p className="mt-2 text-sm leading-6 text-[#5C667A]">The preview uses sample metrics. Connect the backend admin role and analytics API before enabling real dashboard data.</p>
          <Link href="/discover" className="mt-5 inline-flex rounded-xl bg-[#0D1F3C] px-4 py-2.5 text-xs font-bold text-white">Back to SahYatri</Link>
        </div>
      </div>
    );
  }

  return <OperationsDashboard view={view} userId={userId} />;
}
