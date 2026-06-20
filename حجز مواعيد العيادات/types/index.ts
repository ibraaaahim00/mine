// User Roles
export type UserRole = 'patient' | 'doctor' | 'admin';

// User Model
export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
}

// Patient extends User
export interface Patient extends User {
  role: 'patient';
  dateOfBirth?: string;
  gender?: 'male' | 'female';
  address?: string;
  medicalHistory?: string;
}

// Specialty Model
export interface Specialty {
  id: string;
  name: string;
  description: string;
  icon?: string;
}

// Doctor extends User
export interface Doctor extends User {
  role: 'doctor';
  specialtyId: string;
  specialty?: Specialty;
  bio: string;
  experience: number; // years
  consultationFee: number;
  rating: number;
  totalReviews: number;
  availableDays: string[];
  workingHours: {
    start: string;
    end: string;
  };
}

// Availability Slot Model
export interface AvailabilitySlot {
  id: string;
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
}

// Appointment Status
export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

// Arabic Status Labels
export const appointmentStatusLabels: Record<AppointmentStatus, string> = {
  pending: 'قيد الانتظار',
  confirmed: 'مؤكد',
  cancelled: 'ملغي',
  completed: 'مكتمل',
};

// Appointment Model
export interface Appointment {
  id: string;
  patientId: string;
  patient?: Patient;
  doctorId: string;
  doctor?: Doctor;
  slotId: string;
  slot?: AvailabilitySlot;
  date: string;
  time: string;
  status: AppointmentStatus;
  reason: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Auth Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone: string;
  role?: UserRole;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Form Validation Messages in Arabic
export const validationMessages = {
  required: 'هذا الحقل مطلوب',
  email: 'يرجى إدخال بريد إلكتروني صحيح',
  minLength: (min: number) => `يجب أن يكون ${min} أحرف على الأقل`,
  maxLength: (max: number) => `يجب أن لا يتجاوز ${max} حرف`,
  phone: 'يرجى إدخال رقم هاتف صحيح',
  password: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل',
  passwordMatch: 'كلمات المرور غير متطابقة',
};

// UI State Messages in Arabic
export const uiMessages = {
  loading: 'جاري التحميل...',
  error: 'حدث خطأ، يرجى المحاولة مرة أخرى',
  noData: 'لا توجد بيانات',
  success: 'تمت العملية بنجاح',
  confirmDelete: 'هل أنت متأكد من الحذف؟',
  save: 'حفظ',
  cancel: 'إلغاء',
  edit: 'تعديل',
  delete: 'حذف',
  add: 'إضافة',
  search: 'بحث',
  filter: 'تصفية',
  all: 'الكل',
};

// Days of Week in Arabic
export const daysOfWeek = [
  { id: 'sunday', name: 'الأحد' },
  { id: 'monday', name: 'الإثنين' },
  { id: 'tuesday', name: 'الثلاثاء' },
  { id: 'wednesday', name: 'الأربعاء' },
  { id: 'thursday', name: 'الخميس' },
  { id: 'friday', name: 'الجمعة' },
  { id: 'saturday', name: 'السبت' },
];
