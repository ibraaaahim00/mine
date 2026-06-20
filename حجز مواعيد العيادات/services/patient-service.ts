/**
 * Patient Service
 * Handles patient-related operations with mock data
 * Ready to be connected to a real backend API
 */

import type { Patient, ApiResponse, PaginatedResponse } from '@/types';
import { patients } from '@/data/mock-data';

// Simulated delay to mimic API calls
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Get all patients with optional filtering
 */
export async function getPatients(params?: {
  search?: string;
  page?: number;
  pageSize?: number;
}): Promise<ApiResponse<PaginatedResponse<Patient>>> {
  await delay(500);
  
  let filteredPatients = [...patients];
  
  // Filter by search term
  if (params?.search) {
    const searchLower = params.search.toLowerCase();
    filteredPatients = filteredPatients.filter(
      p => p.name.toLowerCase().includes(searchLower) ||
           p.email.toLowerCase().includes(searchLower) ||
           p.phone.includes(params.search || '')
    );
  }
  
  // Pagination
  const page = params?.page || 1;
  const pageSize = params?.pageSize || 10;
  const startIndex = (page - 1) * pageSize;
  const paginatedPatients = filteredPatients.slice(startIndex, startIndex + pageSize);
  
  return {
    success: true,
    data: {
      data: paginatedPatients,
      total: filteredPatients.length,
      page,
      pageSize,
      totalPages: Math.ceil(filteredPatients.length / pageSize),
    },
  };
}

/**
 * Get patient by ID
 */
export async function getPatientById(id: string): Promise<ApiResponse<Patient>> {
  await delay(300);
  
  const patient = patients.find(p => p.id === id);
  
  if (!patient) {
    return {
      success: false,
      error: 'المريض غير موجود',
    };
  }
  
  return {
    success: true,
    data: patient,
  };
}

/**
 * Create new patient (admin only)
 */
export async function createPatient(data: Partial<Patient>): Promise<ApiResponse<Patient>> {
  await delay(600);
  
  // Check if email already exists
  const existing = patients.find(p => p.email === data.email);
  if (existing) {
    return {
      success: false,
      error: 'البريد الإلكتروني مسجل مسبقاً',
    };
  }
  
  const newPatient: Patient = {
    id: 'p' + Date.now(),
    name: data.name || '',
    email: data.email || '',
    phone: data.phone || '',
    role: 'patient',
    dateOfBirth: data.dateOfBirth,
    gender: data.gender,
    address: data.address,
    createdAt: new Date().toISOString(),
  };
  
  patients.push(newPatient);
  
  return {
    success: true,
    data: newPatient,
    message: 'تم إضافة المريض بنجاح',
  };
}

/**
 * Update patient
 */
export async function updatePatient(id: string, data: Partial<Patient>): Promise<ApiResponse<Patient>> {
  await delay(500);
  
  const index = patients.findIndex(p => p.id === id);
  
  if (index === -1) {
    return {
      success: false,
      error: 'المريض غير موجود',
    };
  }
  
  const updatedPatient = { ...patients[index], ...data };
  patients[index] = updatedPatient;
  
  return {
    success: true,
    data: updatedPatient,
    message: 'تم تحديث بيانات المريض بنجاح',
  };
}

/**
 * Delete patient (admin only)
 */
export async function deletePatient(id: string): Promise<ApiResponse<null>> {
  await delay(500);
  
  const index = patients.findIndex(p => p.id === id);
  
  if (index === -1) {
    return {
      success: false,
      error: 'المريض غير موجود',
    };
  }
  
  patients.splice(index, 1);
  
  return {
    success: true,
    message: 'تم حذف المريض بنجاح',
  };
}

/**
 * Get patient statistics (for admin dashboard)
 */
export async function getPatientStats(): Promise<ApiResponse<{
  total: number;
  thisMonth: number;
  male: number;
  female: number;
}>> {
  await delay(300);
  
  const now = new Date();
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  
  return {
    success: true,
    data: {
      total: patients.length,
      thisMonth: patients.filter(p => p.createdAt >= firstOfMonth).length,
      male: patients.filter(p => p.gender === 'male').length,
      female: patients.filter(p => p.gender === 'female').length,
    },
  };
}
