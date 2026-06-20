import type { Specialty, Doctor, Patient, Appointment, AvailabilitySlot, User } from '@/types';

// Mock Specialties
export const specialties: Specialty[] = [
  {
    id: 'sp1',
    name: 'طب عام',
    description: 'الرعاية الصحية الأولية والفحوصات العامة',
  },
  {
    id: 'sp2',
    name: 'طب الأطفال',
    description: 'رعاية صحة الأطفال والمراهقين',
  },
  {
    id: 'sp3',
    name: 'طب القلب',
    description: 'تشخيص وعلاج أمراض القلب والأوعية الدموية',
  },
  {
    id: 'sp4',
    name: 'طب العيون',
    description: 'فحص وعلاج مشاكل البصر والعيون',
  },
  {
    id: 'sp5',
    name: 'طب الأسنان',
    description: 'العناية بصحة الفم والأسنان',
  },
  {
    id: 'sp6',
    name: 'طب الجلدية',
    description: 'علاج الأمراض الجلدية والتجميل',
  },
  {
    id: 'sp7',
    name: 'طب العظام',
    description: 'علاج أمراض العظام والمفاصل',
  },
  {
    id: 'sp8',
    name: 'طب النساء والتوليد',
    description: 'رعاية صحة المرأة والحمل',
  },
];

// Mock Doctors
export const doctors: Doctor[] = [
  {
    id: 'd1',
    name: 'د. أحمد محمد العلي',
    email: 'ahmed.ali@clinic.com',
    phone: '0501234567',
    role: 'doctor',
    specialtyId: 'sp1',
    bio: 'طبيب عام متخصص في الطب الباطني مع خبرة تزيد عن 15 سنة في تشخيص وعلاج الأمراض المختلفة. حاصل على شهادة البورد العربي.',
    experience: 15,
    consultationFee: 150,
    rating: 4.8,
    totalReviews: 234,
    availableDays: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday'],
    workingHours: { start: '09:00', end: '17:00' },
    createdAt: '2020-01-15',
  },
  {
    id: 'd2',
    name: 'د. فاطمة حسن الزهراني',
    email: 'fatima.zahrani@clinic.com',
    phone: '0507654321',
    role: 'doctor',
    specialtyId: 'sp2',
    bio: 'استشارية طب الأطفال مع تخصص دقيق في أمراض الجهاز التنفسي للأطفال. خريجة جامعة الملك سعود.',
    experience: 12,
    consultationFee: 200,
    rating: 4.9,
    totalReviews: 456,
    availableDays: ['sunday', 'monday', 'wednesday', 'thursday'],
    workingHours: { start: '08:00', end: '16:00' },
    createdAt: '2019-06-20',
  },
  {
    id: 'd3',
    name: 'د. خالد عبدالله السعيد',
    email: 'khaled.saeed@clinic.com',
    phone: '0509876543',
    role: 'doctor',
    specialtyId: 'sp3',
    bio: 'استشاري طب القلب والأوعية الدموية. متخصص في القسطرة القلبية وتركيب الدعامات. خبرة 18 سنة.',
    experience: 18,
    consultationFee: 300,
    rating: 4.7,
    totalReviews: 189,
    availableDays: ['sunday', 'tuesday', 'thursday'],
    workingHours: { start: '10:00', end: '18:00' },
    createdAt: '2018-03-10',
  },
  {
    id: 'd4',
    name: 'د. نورة سعد القحطاني',
    email: 'noura.qahtani@clinic.com',
    phone: '0502345678',
    role: 'doctor',
    specialtyId: 'sp4',
    bio: 'استشارية طب العيون وجراحة الليزك. متخصصة في علاج أمراض الشبكية وجراحة المياه البيضاء.',
    experience: 10,
    consultationFee: 250,
    rating: 4.6,
    totalReviews: 312,
    availableDays: ['monday', 'tuesday', 'wednesday', 'thursday'],
    workingHours: { start: '09:00', end: '15:00' },
    createdAt: '2021-01-05',
  },
  {
    id: 'd5',
    name: 'د. عمر يوسف الشمري',
    email: 'omar.shamri@clinic.com',
    phone: '0503456789',
    role: 'doctor',
    specialtyId: 'sp5',
    bio: 'طبيب أسنان متخصص في تجميل الأسنان وزراعة الأسنان. حاصل على دبلوم التجميل من بريطانيا.',
    experience: 8,
    consultationFee: 180,
    rating: 4.5,
    totalReviews: 267,
    availableDays: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'saturday'],
    workingHours: { start: '08:00', end: '20:00' },
    createdAt: '2022-02-14',
  },
  {
    id: 'd6',
    name: 'د. سارة محمد الغامدي',
    email: 'sara.ghamdi@clinic.com',
    phone: '0504567890',
    role: 'doctor',
    specialtyId: 'sp6',
    bio: 'استشارية الأمراض الجلدية والتجميل. متخصصة في علاج حب الشباب والتصبغات وإجراءات التجميل غير الجراحية.',
    experience: 9,
    consultationFee: 220,
    rating: 4.8,
    totalReviews: 398,
    availableDays: ['sunday', 'monday', 'wednesday', 'saturday'],
    workingHours: { start: '10:00', end: '18:00' },
    createdAt: '2020-09-01',
  },
  {
    id: 'd7',
    name: 'د. محمد علي الدوسري',
    email: 'mohammed.dosari@clinic.com',
    phone: '0505678901',
    role: 'doctor',
    specialtyId: 'sp7',
    bio: 'استشاري جراحة العظام والمفاصل. متخصص في جراحة الركبة والكتف بالمنظار وإصابات الملاعب.',
    experience: 14,
    consultationFee: 280,
    rating: 4.7,
    totalReviews: 156,
    availableDays: ['sunday', 'tuesday', 'thursday'],
    workingHours: { start: '09:00', end: '17:00' },
    createdAt: '2019-04-15',
  },
  {
    id: 'd8',
    name: 'د. هند عبدالرحمن العتيبي',
    email: 'hind.otaibi@clinic.com',
    phone: '0506789012',
    role: 'doctor',
    specialtyId: 'sp8',
    bio: 'استشارية طب النساء والتوليد. متخصصة في متابعة الحمل عالي الخطورة والولادة الطبيعية والقيصرية.',
    experience: 16,
    consultationFee: 350,
    rating: 4.9,
    totalReviews: 521,
    availableDays: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday'],
    workingHours: { start: '08:00', end: '16:00' },
    createdAt: '2017-11-20',
  },
];

// Mock Patients
export const patients: Patient[] = [
  {
    id: 'p1',
    name: 'سلمان أحمد الحربي',
    email: 'salman@email.com',
    phone: '0551234567',
    role: 'patient',
    dateOfBirth: '1985-03-15',
    gender: 'male',
    address: 'الرياض - حي النرجس',
    createdAt: '2023-01-10',
  },
  {
    id: 'p2',
    name: 'منى خالد السبيعي',
    email: 'mona@email.com',
    phone: '0557654321',
    role: 'patient',
    dateOfBirth: '1990-07-22',
    gender: 'female',
    address: 'الرياض - حي الياسمين',
    createdAt: '2023-02-15',
  },
  {
    id: 'p3',
    name: 'عبدالله محمد الشهري',
    email: 'abdullah@email.com',
    phone: '0559876543',
    role: 'patient',
    dateOfBirth: '1978-11-08',
    gender: 'male',
    address: 'جدة - حي الروضة',
    createdAt: '2023-03-20',
  },
  {
    id: 'p4',
    name: 'ريم فهد القرني',
    email: 'reem@email.com',
    phone: '0552345678',
    role: 'patient',
    dateOfBirth: '1995-05-30',
    gender: 'female',
    address: 'الدمام - حي الفيصلية',
    createdAt: '2023-04-05',
  },
  {
    id: 'p5',
    name: 'ناصر سعيد المطيري',
    email: 'nasser@email.com',
    phone: '0553456789',
    role: 'patient',
    dateOfBirth: '1982-09-12',
    gender: 'male',
    address: 'الرياض - حي الملقا',
    createdAt: '2023-05-12',
  },
];

// Mock Admin User
export const adminUser: User = {
  id: 'admin1',
  name: 'مدير النظام',
  email: 'admin@clinic.com',
  phone: '0500000000',
  role: 'admin',
  createdAt: '2020-01-01',
};

// Generate availability slots for the next 7 days
function generateAvailabilitySlots(): AvailabilitySlot[] {
  const slots: AvailabilitySlot[] = [];
  const today = new Date();
  
  doctors.forEach(doctor => {
    for (let dayOffset = 0; dayOffset < 14; dayOffset++) {
      const date = new Date(today);
      date.setDate(today.getDate() + dayOffset);
      
      const dayName = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][date.getDay()];
      
      if (doctor.availableDays.includes(dayName)) {
        const startHour = parseInt(doctor.workingHours.start.split(':')[0]);
        const endHour = parseInt(doctor.workingHours.end.split(':')[0]);
        
        for (let hour = startHour; hour < endHour; hour++) {
          const slotId = `slot-${doctor.id}-${date.toISOString().split('T')[0]}-${hour}`;
          slots.push({
            id: slotId,
            doctorId: doctor.id,
            date: date.toISOString().split('T')[0],
            startTime: `${hour.toString().padStart(2, '0')}:00`,
            endTime: `${(hour + 1).toString().padStart(2, '0')}:00`,
            isBooked: Math.random() < 0.3, // 30% chance of being booked
          });
        }
      }
    }
  });
  
  return slots;
}

export const availabilitySlots: AvailabilitySlot[] = generateAvailabilitySlots();

// Mock Appointments
export const appointments: Appointment[] = [
  {
    id: 'apt1',
    patientId: 'p1',
    doctorId: 'd1',
    slotId: 'slot-d1-1',
    date: new Date().toISOString().split('T')[0],
    time: '10:00',
    status: 'confirmed',
    reason: 'فحص دوري',
    notes: 'المريض يعاني من ارتفاع ضغط الدم',
    createdAt: '2024-01-15T08:00:00Z',
    updatedAt: '2024-01-15T08:00:00Z',
  },
  {
    id: 'apt2',
    patientId: 'p2',
    doctorId: 'd2',
    slotId: 'slot-d2-1',
    date: new Date().toISOString().split('T')[0],
    time: '11:00',
    status: 'pending',
    reason: 'متابعة حالة طفل',
    createdAt: '2024-01-16T09:00:00Z',
    updatedAt: '2024-01-16T09:00:00Z',
  },
  {
    id: 'apt3',
    patientId: 'p3',
    doctorId: 'd3',
    slotId: 'slot-d3-1',
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Yesterday
    time: '14:00',
    status: 'completed',
    reason: 'فحص القلب',
    notes: 'تم إجراء تخطيط القلب والنتائج طبيعية',
    createdAt: '2024-01-10T10:00:00Z',
    updatedAt: '2024-01-14T14:30:00Z',
  },
  {
    id: 'apt4',
    patientId: 'p4',
    doctorId: 'd4',
    slotId: 'slot-d4-1',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    time: '09:00',
    status: 'confirmed',
    reason: 'فحص نظر',
    createdAt: '2024-01-17T11:00:00Z',
    updatedAt: '2024-01-17T11:00:00Z',
  },
  {
    id: 'apt5',
    patientId: 'p5',
    doctorId: 'd5',
    slotId: 'slot-d5-1',
    date: new Date(Date.now() + 172800000).toISOString().split('T')[0], // Day after tomorrow
    time: '15:00',
    status: 'pending',
    reason: 'تنظيف أسنان',
    createdAt: '2024-01-18T12:00:00Z',
    updatedAt: '2024-01-18T12:00:00Z',
  },
  {
    id: 'apt6',
    patientId: 'p1',
    doctorId: 'd6',
    slotId: 'slot-d6-1',
    date: new Date(Date.now() - 172800000).toISOString().split('T')[0], // 2 days ago
    time: '10:00',
    status: 'cancelled',
    reason: 'استشارة جلدية',
    createdAt: '2024-01-12T08:00:00Z',
    updatedAt: '2024-01-13T09:00:00Z',
  },
];

// Helper function to get doctor with specialty
export function getDoctorWithSpecialty(doctorId: string): Doctor | null {
  const doctor = doctors.find(d => d.id === doctorId);
  if (!doctor) return null;
  
  const specialty = specialties.find(s => s.id === doctor.specialtyId);
  return { ...doctor, specialty };
}

// Helper function to get appointment with full details
export function getAppointmentWithDetails(appointmentId: string): Appointment | null {
  const appointment = appointments.find(a => a.id === appointmentId);
  if (!appointment) return null;
  
  const patient = patients.find(p => p.id === appointment.patientId);
  const doctor = getDoctorWithSpecialty(appointment.doctorId);
  const slot = availabilitySlots.find(s => s.id === appointment.slotId);
  
  return {
    ...appointment,
    patient: patient || undefined,
    doctor: doctor || undefined,
    slot: slot || undefined,
  };
}
