import type { Appointment, AppointmentStatus, ApiResponse, PaginatedResponse } from '@/types';
import { apiClient } from '@/lib/api-client';

export async function getAppointments(params?: {
  status?: AppointmentStatus;
  date?: string;
  page?: number;
  pageSize?: number;
}): Promise<ApiResponse<PaginatedResponse<Appointment>>> {
  try {
    const query = new URLSearchParams();
    if (params?.status)   query.append('status', params.status);
    if (params?.date)     query.append('date', params.date);
    if (params?.page)     query.append('page', String(params.page));
    if (params?.pageSize) query.append('pageSize', String(params.pageSize));

    const res = await apiClient.get<{ success: boolean; data: PaginatedResponse<Appointment> }>(
        `/appointments?${query.toString()}`
    );
    return { success: true, data: res.data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getAppointmentById(id: string): Promise<ApiResponse<Appointment>> {
  try {
    const res = await apiClient.get<{ success: boolean; data: Appointment }>(
        `/appointments/${id}`
    );
    return { success: true, data: res.data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createAppointment(data: {
  slotId: string;
  reason: string;
  notes?: string;
}): Promise<ApiResponse<Appointment>> {
  try {
    const res = await apiClient.post<{ success: boolean; data: Appointment; message: string }>(
        '/appointments',
        data
    );
    return { success: true, data: res.data, message: res.message };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateAppointmentStatus(
    id: string,
    status: AppointmentStatus,
    notes?: string
): Promise<ApiResponse<Appointment>> {
  try {
    const res = await apiClient.patch<{ success: boolean; data: Appointment; message: string }>(
        `/appointments/${id}/status`,
        { status, ...(notes ? { notes } : {}) }
    );
    return { success: true, data: res.data, message: res.message };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function cancelAppointment(id: string): Promise<ApiResponse<Appointment>> {
  return updateAppointmentStatus(id, 'cancelled');
}

export async function confirmAppointment(id: string): Promise<ApiResponse<Appointment>> {
  return updateAppointmentStatus(id, 'confirmed');
}

export async function completeAppointment(id: string, notes?: string): Promise<ApiResponse<Appointment>> {
  return updateAppointmentStatus(id, 'completed', notes);
}

export async function deleteAppointment(id: string): Promise<ApiResponse<null>> {
  try {
    const res = await apiClient.delete<{ success: boolean; message: string }>(
        `/appointments/${id}`
    );
    return { success: true, message: res.message };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getAppointmentStats(params?: {
  doctorId?: string;
  patientId?: string;
}): Promise<ApiResponse<{
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  todayCount: number;
}>> {
  try {
    const res = await getAppointments({ pageSize: 1000 });

    if (!res.success || !res.data) {
      return { success: false, error: res.error };
    }

    const all = res.data.data;
    const today = new Date().toISOString().split('T')[0];

    return {
      success: true,
      data: {
        total:      all.length,
        pending:    all.filter(a => a.status === 'pending').length,
        confirmed:  all.filter(a => a.status === 'confirmed').length,
        completed:  all.filter(a => a.status === 'completed').length,
        cancelled:  all.filter(a => a.status === 'cancelled').length,
        todayCount: all.filter(a => a.date === today).length,
      },
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}