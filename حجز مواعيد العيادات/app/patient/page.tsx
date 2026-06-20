'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { getAppointments, getAppointmentStats } from '@/services/appointment-service';
import { getDoctors } from '@/services/doctor-service';
import type { Appointment, Doctor } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { StatCard } from '@/components/ui/stat-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { LoadingState, EmptyState, ErrorState } from '@/components/ui/states';
import { Calendar, Clock, Users, ArrowLeft, Stethoscope, CalendarPlus } from 'lucide-react';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [stats, setStats] = useState<{ total: number; pending: number; confirmed: number; completed: number } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      
      try {
        setIsLoading(true);
        setError(null);

        const [appointmentsRes, doctorsRes, statsRes] = await Promise.all([
          getAppointments({ patientId: user.id, pageSize: 5 }),
          getDoctors({ pageSize: 4 }),
          getAppointmentStats({ patientId: user.id }),
        ]);

        if (appointmentsRes.success && appointmentsRes.data) {
          setAppointments(appointmentsRes.data.data);
        }

        if (doctorsRes.success && doctorsRes.data) {
          setDoctors(doctorsRes.data.data);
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

    fetchData();
  }, [user]);

  if (isLoading) {
    return <LoadingState message="جاري تحميل لوحة التحكم..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('');
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold">مرحباً، {user?.name}</h1>
          <p className="text-muted-foreground">هذه نظرة عامة على مواعيدك وأنشطتك</p>
        </div>
        <Button asChild>
          <Link href="/patient/doctors">
            <CalendarPlus className="ml-2 h-4 w-4" />
            حجز موعد جديد
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="إجمالي المواعيد"
          value={stats?.total || 0}
          icon={<Calendar className="h-5 w-5" />}
        />
        <StatCard
          title="قيد الانتظار"
          value={stats?.pending || 0}
          icon={<Clock className="h-5 w-5" />}
        />
        <StatCard
          title="مؤكدة"
          value={stats?.confirmed || 0}
          icon={<Stethoscope className="h-5 w-5" />}
        />
        <StatCard
          title="مكتملة"
          value={stats?.completed || 0}
          icon={<Users className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Appointments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>المواعيد القادمة</CardTitle>
              <CardDescription>أحدث مواعيدك المحجوزة</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/patient/appointments">
                عرض الكل
                <ArrowLeft className="mr-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {appointments.length === 0 ? (
              <EmptyState
                title="لا توجد مواعيد"
                description="لم تقم بحجز أي مواعيد بعد"
                action={{
                  label: 'حجز موعد',
                  onClick: () => window.location.href = '/patient/doctors',
                }}
              />
            ) : (
              <div className="space-y-4">
                {appointments.slice(0, 3).map((appointment) => (
                  <div
                    key={appointment.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary/10 text-primary text-xs">
                          {appointment.doctor?.name ? getInitials(appointment.doctor.name) : 'د'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{appointment.doctor?.name || 'طبيب'}</p>
                        <p className="text-sm text-muted-foreground">
                          {appointment.doctor?.specialty?.name || 'تخصص'}
                        </p>
                      </div>
                    </div>
                    <div className="text-left">
                      <StatusBadge status={appointment.status} />
                      <p className="mt-1 text-xs text-muted-foreground">
                        {appointment.date} - {appointment.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Featured Doctors */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>أطباء مميزون</CardTitle>
              <CardDescription>أطباء بتقييمات عالية</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/patient/doctors">
                عرض الكل
                <ArrowLeft className="mr-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {doctors.map((doctor) => (
                <Link
                  key={doctor.id}
                  href={`/patient/doctors/${doctor.id}`}
                  className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-accent"
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary/10 text-primary text-xs">
                        {getInitials(doctor.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{doctor.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {doctor.specialty?.name}
                      </p>
                    </div>
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-1 text-amber-500">
                      <span className="text-sm font-medium">{doctor.rating}</span>
                      <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {doctor.consultationFee} ريال
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
