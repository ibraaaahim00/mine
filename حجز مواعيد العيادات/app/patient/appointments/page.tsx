'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { getAppointments, cancelAppointment } from '@/services/appointment-service';
import type { Appointment, AppointmentStatus } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { StatusBadge } from '@/components/ui/status-badge';
import { LoadingState, EmptyState, ErrorState } from '@/components/ui/states';
import { toast } from 'sonner';
import { Calendar, Clock, MapPin, X, CalendarPlus } from 'lucide-react';

export default function MyAppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [appointmentToCancel, setAppointmentToCancel] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');

  const fetchAppointments = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      setError(null);

      const response = await getAppointments({ patientId: user.id });
      if (response.success && response.data) {
        setAppointments(response.data.data);
      } else {
        setError(response.error || 'حدث خطأ أثناء تحميل المواعيد');
      }
    } catch {
      setError('حدث خطأ أثناء تحميل البيانات');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [user]);

  const handleCancelClick = (appointmentId: string) => {
    setAppointmentToCancel(appointmentId);
    setCancelDialogOpen(true);
  };

  const handleCancelConfirm = async () => {
    if (!appointmentToCancel) return;

    setIsCancelling(true);
    const response = await cancelAppointment(appointmentToCancel);
    
    if (response.success) {
      toast.success('تم إلغاء الموعد بنجاح');
      fetchAppointments();
    } else {
      toast.error(response.error || 'حدث خطأ أثناء إلغاء الموعد');
    }

    setIsCancelling(false);
    setCancelDialogOpen(false);
    setAppointmentToCancel(null);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('');
  };

  const today = new Date().toISOString().split('T')[0];
  const upcomingAppointments = appointments.filter(
    (apt) => apt.date >= today && apt.status !== 'cancelled' && apt.status !== 'completed'
  );
  const pastAppointments = appointments.filter(
    (apt) => apt.date < today || apt.status === 'cancelled' || apt.status === 'completed'
  );

  const canCancel = (status: AppointmentStatus) => {
    return status === 'pending' || status === 'confirmed';
  };

  if (isLoading) {
    return <LoadingState message="جاري تحميل المواعيد..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchAppointments} />;
  }

  const AppointmentCard = ({ appointment }: { appointment: Appointment }) => (
    <Card key={appointment.id}>
      <CardContent className="p-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <Avatar className="h-12 w-12">
              <AvatarFallback className="bg-primary/10 text-primary">
                {appointment.doctor?.name ? getInitials(appointment.doctor.name) : 'د'}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold">{appointment.doctor?.name}</h3>
              <p className="text-sm text-muted-foreground">
                {appointment.doctor?.specialty?.name}
              </p>
              <div className="mt-2 flex flex-wrap gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {appointment.date}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {appointment.time}
                </span>
              </div>
              {appointment.reason && (
                <p className="mt-2 text-sm">
                  <span className="text-muted-foreground">السبب:</span> {appointment.reason}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={appointment.status} />
            {canCancel(appointment.status) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCancelClick(appointment.id)}
                className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
              >
                <X className="ml-1 h-4 w-4" />
                إلغاء
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold">مواعيدي</h1>
          <p className="text-muted-foreground">إدارة ومتابعة مواعيدك الطبية</p>
        </div>
        <Button asChild>
          <Link href="/patient/doctors">
            <CalendarPlus className="ml-2 h-4 w-4" />
            حجز موعد جديد
          </Link>
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'upcoming' | 'past')}>
        <TabsList>
          <TabsTrigger value="upcoming">
            القادمة ({upcomingAppointments.length})
          </TabsTrigger>
          <TabsTrigger value="past">
            السابقة ({pastAppointments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="mt-4 space-y-4">
          {upcomingAppointments.length === 0 ? (
            <EmptyState
              title="لا توجد مواعيد قادمة"
              description="لم تقم بحجز أي مواعيد بعد"
              action={{
                label: 'حجز موعد',
                onClick: () => window.location.href = '/patient/doctors',
              }}
            />
          ) : (
            upcomingAppointments.map((appointment) => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))
          )}
        </TabsContent>

        <TabsContent value="past" className="mt-4 space-y-4">
          {pastAppointments.length === 0 ? (
            <EmptyState
              title="لا توجد مواعيد سابقة"
              description="ليس لديك مواعيد مكتملة أو ملغاة"
            />
          ) : (
            pastAppointments.map((appointment) => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))
          )}
        </TabsContent>
      </Tabs>

      {/* Cancel Confirmation Dialog */}
      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>تأكيد إلغاء الموعد</AlertDialogTitle>
            <AlertDialogDescription>
              هل أنت متأكد من رغبتك في إلغاء هذا الموعد؟ لا يمكن التراجع عن هذا الإجراء.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel disabled={isCancelling}>تراجع</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancelConfirm}
              disabled={isCancelling}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isCancelling ? 'جاري الإلغاء...' : 'تأكيد الإلغاء'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
