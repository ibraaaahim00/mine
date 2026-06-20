'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { getAppointments, confirmAppointment, completeAppointment, cancelAppointment } from '@/services/appointment-service';
import type { Appointment, AppointmentStatus } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatusBadge } from '@/components/ui/status-badge';
import { LoadingState, EmptyState, ErrorState } from '@/components/ui/states';
import { toast } from 'sonner';
import { Calendar, Clock, CheckCircle, XCircle, Check } from 'lucide-react';

export default function DoctorAppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAppointments = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      setError(null);

      const params: { doctorId: string; status?: AppointmentStatus } = { doctorId: user.id };
      if (statusFilter !== 'all') {
        params.status = statusFilter as AppointmentStatus;
      }

      const response = await getAppointments(params);
      if (response.success && response.data) {
        setAppointments(response.data.data);
      } else {
        setError(response.error || 'حدث خطأ');
      }
    } catch {
      setError('حدث خطأ أثناء تحميل البيانات');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [user, statusFilter]);

  const handleAction = async (action: 'confirm' | 'complete' | 'cancel', appointmentId: string) => {
    let response;
    
    switch (action) {
      case 'confirm':
        response = await confirmAppointment(appointmentId);
        break;
      case 'complete':
        response = await completeAppointment(appointmentId);
        break;
      case 'cancel':
        response = await cancelAppointment(appointmentId);
        break;
    }

    if (response.success) {
      toast.success(response.message);
      fetchAppointments();
    } else {
      toast.error(response.error || 'حدث خطأ');
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('');
  };

  if (isLoading) {
    return <LoadingState message="جاري تحميل المواعيد..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchAppointments} />;
  }

  const today = new Date().toISOString().split('T')[0];
  const upcomingAppointments = appointments.filter(a => a.date >= today && a.status !== 'cancelled' && a.status !== 'completed');
  const pastAppointments = appointments.filter(a => a.date < today || a.status === 'cancelled' || a.status === 'completed');

  const AppointmentCard = ({ appointment }: { appointment: Appointment }) => (
    <Card key={appointment.id}>
      <CardContent className="p-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <Avatar className="h-12 w-12">
              <AvatarFallback className="bg-primary/10 text-primary">
                {appointment.patient?.name ? getInitials(appointment.patient.name) : 'م'}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold">{appointment.patient?.name}</h3>
              <p className="text-sm text-muted-foreground">{appointment.patient?.phone}</p>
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
              <p className="mt-1 text-sm">
                <span className="text-muted-foreground">السبب:</span> {appointment.reason}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <StatusBadge status={appointment.status} />
            <div className="flex gap-2">
              {appointment.status === 'pending' && (
                <>
                  <Button size="sm" onClick={() => handleAction('confirm', appointment.id)}>
                    <CheckCircle className="ml-1 h-4 w-4" />
                    تأكيد
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleAction('cancel', appointment.id)}
                    className="text-destructive"
                  >
                    <XCircle className="ml-1 h-4 w-4" />
                    رفض
                  </Button>
                </>
              )}
              {appointment.status === 'confirmed' && (
                <Button size="sm" onClick={() => handleAction('complete', appointment.id)}>
                  <Check className="ml-1 h-4 w-4" />
                  إكمال
                </Button>
              )}
            </div>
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
          <h1 className="text-2xl font-bold">المواعيد</h1>
          <p className="text-muted-foreground">إدارة مواعيد المرضى</p>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="تصفية حسب الحالة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الحالات</SelectItem>
            <SelectItem value="pending">قيد الانتظار</SelectItem>
            <SelectItem value="confirmed">مؤكد</SelectItem>
            <SelectItem value="completed">مكتمل</SelectItem>
            <SelectItem value="cancelled">ملغي</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">القادمة ({upcomingAppointments.length})</TabsTrigger>
          <TabsTrigger value="past">السابقة ({pastAppointments.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="mt-4 space-y-4">
          {upcomingAppointments.length === 0 ? (
            <EmptyState title="لا توجد مواعيد قادمة" />
          ) : (
            upcomingAppointments.map((apt) => (
              <AppointmentCard key={apt.id} appointment={apt} />
            ))
          )}
        </TabsContent>

        <TabsContent value="past" className="mt-4 space-y-4">
          {pastAppointments.length === 0 ? (
            <EmptyState title="لا توجد مواعيد سابقة" />
          ) : (
            pastAppointments.map((apt) => (
              <AppointmentCard key={apt.id} appointment={apt} />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
