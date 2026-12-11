import axios from 'axios';
import { clearAdminToken, getAdminToken } from './adminAuth';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

const isAdminRequest = (url?: string) => Boolean(url?.startsWith('/admin'));

// Pasang token Bearer hanya untuk endpoint admin
apiClient.interceptors.request.use((config) => {
  const token = getAdminToken();
  if (token && isAdminRequest(config.url)) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Error dari API dengan status HTTP dan detail `errors` dari Laravel (422 / 409). */
export class ApiError extends Error {
  readonly status: number | undefined;
  readonly errors: Record<string, unknown>;

  constructor(message: string, status?: number, errors?: Record<string, unknown>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors ?? {};
  }
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Token admin kedaluwarsa/dicabut → logout; guard admin akan mengarahkan ke halaman login
    if (
      error.response?.status === 401 &&
      isAdminRequest(error.config?.url) &&
      error.config?.url !== '/admin/login'
    ) {
      clearAdminToken();
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      'Terjadi kesalahan saat menghubungi server';
    return Promise.reject(
      new ApiError(
        Array.isArray(message) ? message.join(', ') : message,
        error.response?.status,
        error.response?.data?.errors,
      ),
    );
  },
);


