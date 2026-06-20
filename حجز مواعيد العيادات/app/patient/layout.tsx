import { ProtectedRoute } from '@/components/auth/protected-route';
import { PatientLayout } from '@/components/layout/dashboard-layout';

export default function PatientDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute allowedRoles={['patient']}>
      <PatientLayout>{children}</PatientLayout>
    </ProtectedRoute>
  );
}
