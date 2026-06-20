'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getDoctorById, getDoctorAvailability } from '@/services/doctor-service';
import type { Doctor, AvailabilitySlot } from '@/types';
import { daysOfWeek } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { LoadingState, ErrorState } from '@/components/ui/states';
import { 
  ArrowRight, Star, Clock, Banknote, Calendar, Phone, Mail, 
  Briefcase, GraduationCap, CheckCircle2 
} from 'lucide-react';

export default function DoctorDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const doctorId = params.id as string;

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [availableSlots, setAvailableSlots] = useState<AvailabilitySlot[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [doctorRes, slotsRes] = await Promise.all([
          getDoctorById(doctorId),
          getDoctorAvailability(doctorId, new Date().toISOString().split('T')[0]),        ]);

        if (doctorRes.success && doctorRes.data) {
          setDoctor(doctorRes.data);
        } else {
          setError(doctorRes.error || 'الطبيب غير موجود');
        }

        if (slotsRes.success && slotsRes.data) {
          setAvailableSlots(slotsRes.data);
        }
      } catch {
        setError('حدث خطأ أثناء تحميل البيانات');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDoctor();
  }, [doctorId]);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('');
  };

  // Group slots by date
  const slotsByDate = availableSlots.reduce((acc, slot) => {
    if (!acc[slot.date]) {
      acc[slot.date] = [];
    }
    acc[slot.date].push(slot);
    return acc;
  }, {} as Record<string, AvailabilitySlot[]>);

  const availableDates = Object.keys(slotsByDate).slice(0, 7);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const dayName = daysOfWeek[date.getDay()].name;
    const day = date.getDate();
    const month = date.getMonth() + 1;
    return `${dayName} ${day}/${month}`;
  };

  if (isLoading) {
    return <LoadingState message="جاري تحميل بيانات الطبيب..." />;
  }

  if (error || !doctor) {
    return <ErrorState message={error || 'الطبيب غير موجود'} onRetry={() => window.location.reload()} />;
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button variant="ghost" asChild className="mb-4">
        <Link href="/patient/doctors">
          <ArrowRight className="ml-2 h-4 w-4" />
          العودة للقائمة
        </Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Doctor Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Info Card */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col gap-6 md:flex-row">
                <Avatar className="h-24 w-24 md:h-32 md:w-32">
                  <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                    {getInitials(doctor.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h1 className="text-2xl font-bold">{doctor.name}</h1>
                  <Badge variant="secondary" className="mt-2">
                    {doctor.specialty?.name}
                  </Badge>
                  
                  <div className="mt-4 flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-1.5 text-amber-500">
                      <Star className="h-5 w-5 fill-current" />
                      <span className="font-semibold">{doctor.rating}</span>
                      <span className="text-muted-foreground">
                        ({doctor.totalReviews} تقييم)
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Briefcase className="h-4 w-4" />
                      <span>{doctor.experience} سنة خبرة</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Banknote className="h-4 w-4" />
                      <span>{doctor.consultationFee} ريال</span>
                    </div>
                  </div>

                  <p className="mt-4 text-muted-foreground leading-relaxed">
                    {doctor.bio}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Working Hours Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                أوقات العمل
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">ساعات العمل</p>
                  <p className="font-medium">
                    {doctor.workingHours.start} - {doctor.workingHours.end}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">أيام العمل</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {daysOfWeek.map((day) => (
                      <Badge
                        key={day.id}
                        variant={doctor.availableDays.includes(day.id) ? 'default' : 'outline'}
                        className={!doctor.availableDays.includes(day.id) ? 'opacity-50' : ''}
                      >
                        {day.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Info Card */}
          <Card>
            <CardHeader>
              <CardTitle>معلومات التواصل</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span dir="ltr">{doctor.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span dir="ltr">{doctor.email}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Booking Section */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                حجز موعد
              </CardTitle>
              <CardDescription>اختر التاريخ والوقت المناسب</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Date Selection */}
              <div>
                <p className="mb-2 text-sm font-medium">اختر التاريخ</p>
                <div className="flex flex-wrap gap-2">
                  {availableDates.length === 0 ? (
                    <p className="text-sm text-muted-foreground">لا توجد مواعيد متاحة حالياً</p>
                  ) : (
                    availableDates.map((date) => (
                      <Button
                        key={date}
                        variant={selectedDate === date ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSelectedDate(date)}
                        className="min-w-[100px]"
                      >
                        {formatDate(date)}
                      </Button>
                    ))
                  )}
                </div>
              </div>

              {/* Time Slots */}
              {selectedDate && (
                <div>
                  <Separator className="my-4" />
                  <p className="mb-2 text-sm font-medium">اختر الوقت</p>
                  <div className="grid grid-cols-2 gap-2">
                    {slotsByDate[selectedDate]?.map((slot) => (
                      <Button
                        key={slot.id}
                        variant="outline"
                        size="sm"
                        asChild
                        className="justify-center"
                      >
                        <Link
                          href={`/patient/doctors/${doctor.id}/book?date=${slot.date}&time=${slot.startTime}&slotId=${slot.id}`}
                        >
                          {slot.startTime}
                        </Link>
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Booking Summary */}
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg">ملاحظات الحجز</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary mt-0.5" />
                <span>يمكنك إلغاء الموعد قبل 24 ساعة</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary mt-0.5" />
                <span>سيتم تأكيد الموعد من قبل العيادة</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary mt-0.5" />
                <span>يرجى الحضور قبل الموعد بـ 15 دقيقة</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
