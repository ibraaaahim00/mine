'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { getAppointments } from '@/services/appointment-service';
import type { Appointment, Patient } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { LoadingState, EmptyState, ErrorState } from '@/components/ui/states';
import { Search, Phone, Mail, Calendar } from 'lucide-react';

export default function DoctorPatientsPage() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<(Patient & { appointmentCount: number; lastVisit: string })[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPatients = async () => {
      if (!user) return;

      try {
        setIsLoading(true);
        setError(null);

        // Get all appointments for this doctor
        const response = await getAppointments({ doctorId: user.id, pageSize: 100 });
        
        if (response.success && response.data) {
          // Extract unique patients from appointments
          const patientMap = new Map<string, { patient: Patient; appointmentCount: number; lastVisit: string }>();
          
          response.data.data.forEach((apt) => {
            if (apt.patient) {
              const existing = patientMap.get(apt.patientId);
              if (existing) {
                existing.appointmentCount++;
                if (apt.date > existing.lastVisit) {
                  existing.lastVisit = apt.date;
                }
              } else {
                patientMap.set(apt.patientId, {
                  patient: apt.patient,
                  appointmentCount: 1,
                  lastVisit: apt.date,
                });
              }
            }
          });

          const patientsList = Array.from(patientMap.values()).map((item) => ({
            ...item.patient,
            appointmentCount: item.appointmentCount,
            lastVisit: item.lastVisit,
          }));

          setPatients(patientsList);
        } else {
          setError(response.error || 'حدث خطأ');
        }
      } catch {
        setError('حدث خطأ أثناء تحميل البيانات');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPatients();
  }, [user]);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('');
  };

  const filteredPatients = patients.filter((patient) =>
    patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.phone.includes(searchQuery) ||
    patient.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return <LoadingState message="جاري تحميل المرضى..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">المرضى</h1>
        <p className="text-muted-foreground">قائمة المرضى الذين زاروك</p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="ابحث بالاسم أو رقم الهاتف..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pr-10"
        />
      </div>

      {/* Patients Grid */}
      {filteredPatients.length === 0 ? (
        <EmptyState
          title="لا يوجد مرضى"
          description={searchQuery ? 'لم يتم العثور على نتائج مطابقة' : 'ليس لديك مرضى بعد'}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredPatients.map((patient) => (
            <Card key={patient.id}>
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {getInitials(patient.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="font-semibold">{patient.name}</h3>
                    <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                      <p className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5" />
                        <span dir="ltr">{patient.phone}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5" />
                        <span dir="ltr" className="truncate">{patient.email}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{patient.appointmentCount} زيارة</span>
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
