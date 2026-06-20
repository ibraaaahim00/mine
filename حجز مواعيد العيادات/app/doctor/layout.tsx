import { ProtectedRoute } from '@/components/auth/protected-route';
import { DoctorLayout } from '@/components/layout/dashboard-layout';

export default function DoctorDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute allowedRoles={['doctor']}>
      <DoctorLayout>{children}</DoctorLayout>
    </ProtectedRoute>
  );
}
