import { DashboardView, OperationsDashboard } from '@/features/admin/components/OperationsDashboard';

export function AdminDashboardPage({ view, userId }: { view: DashboardView; userId?: string }) {
  return <OperationsDashboard view={view} userId={userId} />;
}
