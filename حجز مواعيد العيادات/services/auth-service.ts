import type { User, LoginCredentials, RegisterData, ApiResponse } from '@/types';
import { apiClient } from '@/lib/api-client';

export async function login(credentials: LoginCredentials): Promise<ApiResponse<User>> {
  try {
    const res = await apiClient.post<{ success: boolean; data: User; token: string; message: string }>(
        '/auth/login',
        credentials
    );

    localStorage.setItem('clinic_token', res.token);
    localStorage.setItem('clinic_user', JSON.stringify(res.data));

    return { success: true, data: res.data, message: res.message };
  } catch (error: any) {
    return { success: false, error: error.message || 'حدث خطأ أثناء تسجيل الدخول' };
  }
}

export async function register(data: RegisterData): Promise<ApiResponse<User>> {
  try {
    const res = await apiClient.post<{ success: boolean; data: User; token: string; message: string }>(
        '/auth/register',
        data
    );

    localStorage.setItem('clinic_token', res.token);
    localStorage.setItem('clinic_user', JSON.stringify(res.data));

    return { success: true, data: res.data, message: res.message };
  } catch (error: any) {
    return { success: false, error: error.message || 'حدث خطأ أثناء إنشاء الحساب' };
  }
}

export async function logout(): Promise<ApiResponse<null>> {
  try {
    await apiClient.post('/auth/logout', {});
  } catch {
    // حتى لو فشل الـ API، نمسح البيانات المحلية
  } finally {
    localStorage.removeItem('clinic_token');
    localStorage.removeItem('clinic_user');
  }

  return { success: true, message: 'تم تسجيل الخروج بنجاح' };
}

export async function getCurrentUser(): Promise<ApiResponse<User>> {
  try {
    const token = localStorage.getItem('clinic_token');

    if (!token) {
      return { success: false, error: 'لم يتم تسجيل الدخول' };
    }

    const res = await apiClient.get<{ success: boolean; data: User }>('/auth/me');

    localStorage.setItem('clinic_user', JSON.stringify(res.data));

    return { success: true, data: res.data };
  } catch (error: any) {
    localStorage.removeItem('clinic_token');
    localStorage.removeItem('clinic_user');
    return { success: false, error: 'جلسة غير صالحة' };
  }
}

export function isAuthenticated(): boolean {
  return !!localStorage.getItem('clinic_token');
}

export function getToken(): string | null {
  return localStorage.getItem('clinic_token');
}