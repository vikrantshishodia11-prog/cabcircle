import { AdminDashboardPage } from '@/features/admin/components/DashboardPage';

export default async function DashboardUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminDashboardPage view="user-detail" userId={id} />;
}
