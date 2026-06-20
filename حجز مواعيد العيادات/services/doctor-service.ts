import type { Doctor, Specialty, AvailabilitySlot, ApiResponse, PaginatedResponse } from '@/types';
import { apiClient } from '@/lib/api-client';

export async function getSpecialties(): Promise<ApiResponse<Specialty[]>> {
  try {
    const res = await apiClient.get<{ success: boolean; data: Specialty[] }>('/specialties');
    return { success: true, data: res.data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getSpecialtyById(id: string): Promise<ApiResponse<Specialty>> {
  try {
    const res = await apiClient.get<{ success: boolean; data: Specialty }>(`/specialties/${id}`);
    return { success: true, data: res.data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getDoctors(params?: {
  specialtyId?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}): Promise<ApiResponse<PaginatedResponse<Doctor>>> {
  try {
    const query = new URLSearchParams();
    if (params?.specialtyId) query.append('specialtyId', params.specialtyId);
    if (params?.search)      query.append('search', params.search);
    if (params?.page)        query.append('page', String(params.page));
    if (params?.pageSize)    query.append('pageSize', String(params.pageSize));

    const res = await apiClient.get<{ success: boolean; data: PaginatedResponse<Doctor> }>(
        `/doctors?${query.toString()}`
    );
    return { success: true, data: res.data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getDoctorById(id: string): Promise<ApiResponse<Doctor>> {
  try {
    const res = await apiClient.get<{ success: boolean; data: Doctor }>(`/doctors/${id}`);
    return { success: true, data: res.data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getDoctorAvailability(
    doctorId: string,
    date?: string
): Promise<ApiResponse<AvailabilitySlot[]>> {
  try {
    const query = new URLSearchParams();
    if (date) query.append('date', date);

    const res = await apiClient.get<{ success: boolean; data: AvailabilitySlot[] }>(
        `/doctors/${doctorId}/availability?${query.toString()}`
    );
    return { success: true, data: res.data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createDoctor(data: Partial<Doctor>): Promise<ApiResponse<Doctor>> {
  try {
    const res = await apiClient.post<{ success: boolean; data: Doctor; message: string }>(
        '/doctors',
        data
    );
    return { success: true, data: res.data, message: res.message };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateDoctor(id: string, data: Partial<Doctor>): Promise<ApiResponse<Doctor>> {
  try {
    const res = await apiClient.patch<{ success: boolean; data: Doctor; message: string }>(
        `/doctors/${id}`,
        data
    );
    return { success: true, data: res.data, message: res.message };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deleteDoctor(id: string): Promise<ApiResponse<null>> {
  try {
    const res = await apiClient.delete<{ success: boolean; message: string }>(`/doctors/${id}`);
    return { success: true, message: res.message };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createSpecialty(data: Partial<Specialty>): Promise<ApiResponse<Specialty>> {
  try {
    const res = await apiClient.post<{ success: boolean; data: Specialty; message: string }>(
        '/specialties',
        data
    );
    return { success: true, data: res.data, message: res.message };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateSpecialty(id: string, data: Partial<Specialty>): Promise<ApiResponse<Specialty>> {
  try {
    const res = await apiClient.patch<{ success: boolean; data: Specialty; message: string }>(
        `/specialties/${id}`,
        data
    );
    return { success: true, data: res.data, message: res.message };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deleteSpecialty(id: string): Promise<ApiResponse<null>> {
  try {
    const res = await apiClient.delete<{ success: boolean; message: string }>(`/specialties/${id}`);
    return { success: true, message: res.message };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}