'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { getAppointments, getAppointmentStats, confirmAppointment, completeAppointment } from '@/services/appointment-service';
import type { Appointment } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { StatCard } from '@/components/ui/stat-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { LoadingState, EmptyState, ErrorState } from '@/components/ui/states';
import { toast } from 'sonner';
import { Calendar, Clock, Users, CheckCircle, XCircle, ArrowLeft, CalendarDays } from 'lucide-react';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([]);
  const [pendingAppointments, setPendingAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState<{
    total: number;
    pending: number;
    confirmed: number;
    completed: number;
    todayCount: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      setError(null);

      const today = new Date().toISOString().split('T')[0];

      const [todayRes, pendingRes, statsRes] = await Promise.all([
        getAppointments({ doctorId: user.id, date: today }),
        getAppointments({ doctorId: user.id, status: 'pending', pageSize: 5 }),
        getAppointmentStats({ doctorId: user.id }),
      ]);

      if (todayRes.success && todayRes.data) {
        setTodayAppointments(todayRes.data.data);
      }

      if (pendingRes.success && pendingRes.data) {
        setPendingAppointments(pendingRes.data.data);
      }

      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data);
      }
    } catch {
      setError('حدث خطأ أثناء تحميل البيانات');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleConfirm = async (appointmentId: string) => {
    const response = await confirmAppointment(appointmentId);
    if (response.success) {
      toast.success('تم تأكيد الموعد');
      fetchData();
    } else {
      toast.error(response.error || 'حدث خطأ');
    }
  };

  const handleComplete = async (appointmentId: string) => {
    const response = await completeAppointment(appointmentId);
    if (response.success) {
      toast.success('تم إكمال الموعد');
      fetchData();
    } else {
      toast.error(response.error || 'حدث خطأ');
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('');
  };

  if (isLoading) {
    return <LoadingState message="جاري تحميل لوحة التحكم..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchData} />;
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-2xl font-bold">مرحباً، {user?.name}</h1>
        <p className="text-muted-foreground">إليك نظرة عامة على مواعيدك اليوم</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="مواعيد اليوم"
          value={stats?.todayCount || 0}
          icon={<CalendarDays className="h-5 w-5" />}
        />
        <StatCard
          title="قيد الانتظار"
          value={stats?.pending || 0}
          icon={<Clock className="h-5 w-5" />}
        />
        <StatCard
          title="مؤكدة"
          value={stats?.confirmed || 0}
          icon={<CheckCircle className="h-5 w-5" />}
        />
        <StatCard
          title="مكتملة"
          value={stats?.completed || 0}
          icon={<Users className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's Appointments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>مواعيد اليوم</CardTitle>
              <CardDescription>
                {new Date().toLocaleDateString('ar-SA', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/doctor/appointments">
                عرض الكل
                <ArrowLeft className="mr-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {todayAppointments.length === 0 ? (
              <EmptyState
                title="لا توجد مواعيد اليوم"
                description="ليس لديك أي مواعيد مجدولة لهذا اليوم"
              />
            ) : (
              <div className="space-y-3">
                {todayAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary/10 text-primary text-xs">
                          {apt.patient?.name ? getInitials(apt.patient.name) : 'م'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{apt.patient?.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {apt.time} - {apt.reason}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={apt.status} />
                      {apt.status === 'confirmed' && (
                        <Button size="sm" onClick={() => handleComplete(apt.id)}>
                          إكمال
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Approvals */}
        <Card>
          <CardHeader>
            <CardTitle>طلبات الحجز الجديدة</CardTitle>
            <CardDescription>مواعيد تنتظر التأكيد</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingAppointments.length === 0 ? (
              <EmptyState
                title="لا توجد طلبات"
                description="ليس لديك طلبات حجز جديدة"
              />
            ) : (
              <div className="space-y-3">
                {pendingAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="rounded-lg border p-3"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs">
                            {apt.patient?.name ? getInitials(apt.patient.name) : 'م'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{apt.patient?.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {apt.date} - {apt.time}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            السبب: {apt.reason}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleConfirm(apt.id)}
                        className="flex-1"
                      >
                        <CheckCircle className="ml-1 h-4 w-4" />
                        قبول
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                      >
                        <XCircle className="ml-1 h-4 w-4" />
                        رفض
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
