'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { getAppointments, getAppointmentStats } from '@/services/appointment-service';
import { getDoctors, getSpecialties } from '@/services/doctor-service';
import { getPatients, getPatientStats } from '@/services/patient-service';
import type { Appointment, Doctor } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatCard } from '@/components/ui/stat-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { LoadingState, ErrorState } from '@/components/ui/states';
import {
  Users, UserCog, Calendar, ClipboardList, ArrowLeft,
  TrendingUp, Activity
} from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<{
    totalDoctors: number;
    totalPatients: number;
    totalAppointments: number;
    totalSpecialties: number;
    pendingAppointments: number;
    todayAppointments: number;
  } | null>(null);
  const [recentAppointments, setRecentAppointments] = useState<Appointment[]>([]);
  const [topDoctors, setTopDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [doctorsRes, patientsRes, appointmentsRes, specialtiesRes, appointmentStatsRes] =
            await Promise.all([
              getDoctors({ pageSize: 100 }),
              getPatients({ pageSize: 100 }),
              getAppointments({ pageSize: 5 }),
              getSpecialties(),
              getAppointmentStats(),
            ]);

        setStats({
          totalDoctors: doctorsRes.data?.total || 0,
          totalPatients: patientsRes.data?.total || 0,
          totalAppointments: appointmentStatsRes.data?.total || 0,
          totalSpecialties: specialtiesRes.data?.length || 0,
          pendingAppointments: appointmentStatsRes.data?.pending || 0,
          todayAppointments: appointmentStatsRes.data?.todayCount || 0,
        });

        if (appointmentsRes.success && appointmentsRes.data) {
          setRecentAppointments(appointmentsRes.data.data);
        }

        if (doctorsRes.success && doctorsRes.data) {
          const sorted = [...doctorsRes.data.data].sort((a, b) => b.rating - a.rating);
          setTopDoctors(sorted.slice(0, 5));
        }
      } catch {
        setError('حدث خطأ أثناء تحميل البيانات');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return <LoadingState message="جاري تحميل لوحة التحكم..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  }

  return (
      <div className="space-y-6">
        {/* Welcome Section */}
        <div>
          <h1 className="text-2xl font-bold">مرحباً، {user?.name}</h1>
          <p className="text-muted-foreground">نظرة عامة على النظام</p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Link href="/admin/doctors">
            <StatCard
                title="الأطباء"
                value={stats?.totalDoctors || 0}
                icon={<UserCog className="h-5 w-5" />}
            />
          </Link>
          <Link href="/admin/patients">
            <StatCard
                title="المرضى"
                value={stats?.totalPatients || 0}
                icon={<Users className="h-5 w-5" />}
            />
          </Link>
          <Link href="/admin/appointments">
            <StatCard
                title="المواعيد"
                value={stats?.totalAppointments || 0}
                icon={<Calendar className="h-5 w-5" />}
            />
          </Link>
          <Link href="/admin/specialties">
            <StatCard
                title="التخصصات"
                value={stats?.totalSpecialties || 0}
                icon={<ClipboardList className="h-5 w-5" />}
            />
          </Link>
        </div>

        {/* Secondary Stats */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">مواعيد اليوم</p>
                  <p className="text-3xl font-bold">{stats?.todayAppointments || 0}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <Activity className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">قيد الانتظار</p>
                  <p className="text-3xl font-bold">{stats?.pendingAppointments || 0}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10">
                  <TrendingUp className="h-6 w-6 text-amber-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Appointments */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>أحدث المواعيد</CardTitle>
                <CardDescription>آخر المواعيد المسجلة في النظام</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/appointments">
                  عرض الكل
                  <ArrowLeft className="mr-1 h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentAppointments.length === 0 ? (
                    <p className="text-center text-sm text-muted-foreground py-4">لا توجد مواعيد حتى الآن</p>
                ) : (
                    recentAppointments.map((apt) => (
                        <div
                            key={apt.id}
                            className="flex items-center justify-between rounded-lg border p-3"
                        >
                          <div>
                            <p className="font-medium">{apt.patient?.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {apt.doctor?.name} - {apt.date}
                            </p>
                          </div>
                          <StatusBadge status={apt.status} />
                        </div>
                    ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Top Doctors */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>أفضل الأطباء</CardTitle>
                <CardDescription>الأطباء الأعلى تقييماً</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/doctors">
                  عرض الكل
                  <ArrowLeft className="mr-1 h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topDoctors.length === 0 ? (
                    <p className="text-center text-sm text-muted-foreground py-4">لا يوجد أطباء حتى الآن</p>
                ) : (
                    topDoctors.map((doctor, index) => (
                        <div
                            key={doctor.id}
                            className="flex items-center justify-between rounded-lg border p-3"
                        >
                          <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                        {index + 1}
                      </span>
                            <div>
                              <p className="font-medium">{doctor.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {doctor.specialty?.name}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 text-amber-500">
                            <span className="font-medium">{doctor.rating}</span>
                            <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          </div>
                        </div>
                    ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
  );
}