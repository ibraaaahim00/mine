'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getDoctors, getSpecialties } from '@/services/doctor-service';
import type { Doctor, Specialty } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { LoadingState, EmptyState, ErrorState } from '@/components/ui/states';
import { Search, Star, Clock, Banknote } from 'lucide-react';

export default function DoctorsListPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSpecialties = async () => {
      const response = await getSpecialties();
      if (response.success && response.data) {
        setSpecialties(response.data);
      }
    };
    fetchSpecialties();
  }, []);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const params: { specialtyId?: string; search?: string } = {};
        if (selectedSpecialty !== 'all') {
          params.specialtyId = selectedSpecialty;
        }
        if (searchQuery.trim()) {
          params.search = searchQuery;
        }

        const response = await getDoctors(params);
        if (response.success && response.data) {
          setDoctors(response.data.data);
        } else {
          setError(response.error || 'حدث خطأ أثناء تحميل الأطباء');
        }
      } catch {
        setError('حدث خطأ أثناء تحميل البيانات');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDoctors();
  }, [selectedSpecialty, searchQuery]);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">الأطباء</h1>
        <p className="text-muted-foreground">ابحث عن طبيب واحجز موعدك</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="ابحث بالاسم..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
            <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
              <SelectTrigger className="w-full md:w-64">
                <SelectValue placeholder="اختر التخصص" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع التخصصات</SelectItem>
                {specialties.map((specialty) => (
                  <SelectItem key={specialty.id} value={specialty.id}>
                    {specialty.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {isLoading ? (
        <LoadingState message="جاري تحميل الأطباء..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => window.location.reload()} />
      ) : doctors.length === 0 ? (
        <EmptyState
          title="لا يوجد أطباء"
          description="لم يتم العثور على أطباء مطابقين للبحث"
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doctor) => (
            <Card key={doctor.id} className="overflow-hidden transition-shadow hover:shadow-lg">
              <CardHeader className="pb-4">
                <div className="flex items-start gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarFallback className="bg-primary/10 text-primary text-lg">
                      {getInitials(doctor.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <CardTitle className="text-lg">{doctor.name}</CardTitle>
                    <CardDescription className="mt-1">
                      {doctor.specialty?.name}
                    </CardDescription>
                    <div className="mt-2 flex items-center gap-1 text-amber-500">
                      <Star className="h-4 w-4 fill-current" />
                      <span className="text-sm font-medium">{doctor.rating}</span>
                      <span className="text-xs text-muted-foreground">
                        ({doctor.totalReviews} تقييم)
                      </span>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {doctor.bio}
                </p>
                <div className="flex flex-wrap gap-4 text-sm">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>{doctor.experience} سنة خبرة</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Banknote className="h-4 w-4" />
                    <span>{doctor.consultationFee} ريال</span>
                  </div>
                </div>
                <Button asChild className="w-full">
                  <Link href={`/patient/doctors/${doctor.id}`}>
                    عرض التفاصيل وحجز موعد
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
