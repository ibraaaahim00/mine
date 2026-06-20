import { ProtectedRoute } from '@/components/auth/protected-route';
import { AdminLayout } from '@/components/layout/dashboard-layout';

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminLayout>{children}</AdminLayout>
    </ProtectedRoute>
  );
}
