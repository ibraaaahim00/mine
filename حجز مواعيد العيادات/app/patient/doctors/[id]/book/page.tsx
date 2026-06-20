'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { getDoctorById } from '@/services/doctor-service';
import { createAppointment } from '@/services/appointment-service';
import type { Doctor } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { LoadingState, ErrorState } from '@/components/ui/states';
import { toast } from 'sonner';
import { ArrowRight, Calendar, Clock, CheckCircle, Banknote } from 'lucide-react';

export default function BookAppointmentPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();

  const doctorId = params.id as string;
  const date = searchParams.get('date');
  const time = searchParams.get('time');
  const slotId = searchParams.get('slotId');

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    if (!date || !time || !slotId) {
      router.replace(`/patient/doctors/${doctorId}`);
      return;
    }

    const fetchDoctor = async () => {
      try {
        setIsLoading(true);
        const response = await getDoctorById(doctorId);
        if (response.success && response.data) {
          setDoctor(response.data);
        } else {
          setError(response.error || 'الطبيب غير موجود');
        }
      } catch {
        setError('حدث خطأ أثناء تحميل البيانات');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDoctor();
  }, [doctorId, date, time, slotId, router]);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('');
  };

  const formatDate = (dateStr: string) => {
    const dateObj = new Date(dateStr);
    return dateObj.toLocaleDateString('ar-SA', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!reason.trim()) {
      toast.error('يرجى إدخال سبب الزيارة');
      return;
    }

    if (!user || !slotId || !date || !time) {
      toast.error('بيانات الحجز غير مكتملة');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await createAppointment({
        patientId: user.id,
        doctorId,
        slotId,
        date,
        time,
        reason,
      });

      if (response.success) {
        setBookingSuccess(true);
        toast.success('تم حجز الموعد بنجاح!');
      } else {
        toast.error(response.error || 'حدث خطأ أثناء حجز الموعد');
      }
    } catch {
      toast.error('حدث خطأ أثناء حجز الموعد');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingState message="جاري تحميل بيانات الحجز..." />;
  }

  if (error || !doctor) {
    return <ErrorState message={error || 'حدث خطأ'} onRetry={() => window.location.reload()} />;
  }

  // Success state
  if (bookingSuccess) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="w-full max-w-md text-center">
          <CardContent className="p-8">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
              <CheckCircle className="h-8 w-8 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold">تم الحجز بنجاح!</h2>
            <p className="mt-2 text-muted-foreground">
              تم حجز موعدك مع {doctor.name}
            </p>
            <div className="mt-4 rounded-lg bg-muted p-4 text-sm">
              <div className="flex items-center justify-center gap-4">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {date && formatDate(date)}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {time}
                </span>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              ستتلقى تأكيداً عند مراجعة موعدك من قبل العيادة
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <Button asChild>
                <Link href="/patient/appointments">عرض مواعيدي</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/patient">العودة للوحة التحكم</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button variant="ghost" asChild className="mb-4">
        <Link href={`/patient/doctors/${doctorId}`}>
          <ArrowRight className="ml-2 h-4 w-4" />
          العودة لصفحة الطبيب
        </Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Booking Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>تأكيد الحجز</CardTitle>
              <CardDescription>أكمل بياناتك لإتمام حجز الموعد</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="reason">سبب الزيارة *</Label>
                  <Input
                    id="reason"
                    placeholder="مثال: فحص دوري، استشارة، متابعة..."
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">ملاحظات إضافية (اختياري)</Label>
                  <Textarea
                    id="notes"
                    placeholder="أي معلومات إضافية تود إضافتها..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    disabled={isSubmitting}
                    rows={4}
                  />
                </div>

                <Separator />

                <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                    disabled={isSubmitting}
                  >
                    تراجع
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'جاري الحجز...' : 'تأكيد الحجز'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Booking Summary */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>ملخص الحجز</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Doctor Info */}
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-primary/10 text-primary">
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

              <Separator />

              {/* Date & Time */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    التاريخ
                  </span>
                  <span className="text-sm font-medium">
                    {date && formatDate(date)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    الوقت
                  </span>
                  <span className="text-sm font-medium">{time}</span>
                </div>
              </div>

              <Separator />

              {/* Fee */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Banknote className="h-4 w-4" />
                  رسوم الكشف
                </span>
                <span className="text-lg font-bold text-primary">
                  {doctor.consultationFee} ريال
                </span>
              </div>
            </CardContent>
          </Card>

          <p className="mt-4 text-xs text-muted-foreground text-center">
            بالضغط على &quot;تأكيد الحجز&quot; أنت توافق على سياسة الحجز والإلغاء
          </p>
        </div>
      </div>
    </div>
  );
}
