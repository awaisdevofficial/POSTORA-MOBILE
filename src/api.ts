import { API_URL } from './config';

type ApiOptions = {
  token?: string | null;
  body?: unknown;
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  adminKey?: string;
  adminEmail?: string;
};

export async function api<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
  const { token, body, method = 'GET', adminKey, adminEmail } = options;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (adminKey) headers['X-Admin-Key'] = adminKey;
  if (adminEmail) headers['X-Admin-Email'] = adminEmail;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = data?.error || data?.message || `Request failed: ${res.status}`;
    if (res.status === 403 && typeof data?.error === 'string') {
      throw new Error(data.error);
    }
    throw new Error(msg);
  }
  return data as T;
}

export const apiCalls = {
  health: () => api<{ ok: boolean }>('/health'),

  loginEmail: (email: string, password: string, redirectUrl?: string) =>
    api<{ redirectUrl: string }>('/auth/login-email', {
      method: 'POST',
      body: { email, password, ...(redirectUrl ? { redirect_url: redirectUrl } : {}) },
    }),

  getFeatureFlags: (token: string) =>
    api<Record<string, { enabled: boolean; messageType: string; message: string }>>('/api/feature-flags', { token }),

  getMyInvoices: (token: string) =>
    api<{ id: string; status: string; amount?: number; created_at?: string }[]>('/api/invoices', { token }),

  getGenerationPaused: (token: string) =>
    api<{ generation_paused: boolean }>('/api/settings/generation-paused', { token }),

  hasPassword: (token: string) =>
    api<{ hasPassword: boolean }>('/api/auth/has-password', { token }),

  setPassword: (token: string, password: string) =>
    api<{ success: boolean }>('/api/auth/set-password', { token, method: 'POST', body: { password } }),

  changePassword: (token: string, currentPassword: string, newPassword: string) =>
    api<{ success: boolean }>('/api/auth/change-password', {
      token,
      method: 'POST',
      body: { currentPassword, newPassword },
    }),

  adminLogin: (email: string, apiKey: string) =>
    api<{ success: boolean; admin: { id: number; email: string; role: string } }>('/admin/login', {
      method: 'POST',
      body: { email: email.trim().toLowerCase(), api_key: apiKey },
    }),

  adminStats: (adminKey: string, adminEmail: string) =>
    api<{ users: Record<string, number>; invoices: { total: number; totalPaid: number; totalUnpaid: number } }>(
      '/admin/stats',
      { adminKey, adminEmail }
    ),

  adminUsers: (adminKey: string, adminEmail: string) =>
    api<
      {
        id: string;
        email: string;
        full_name: string;
        status: string;
        plan: string | null;
        created_at: string;
        access_expires_at: string | null;
        ban_reason: string | null;
        notes: string | null;
      }[]
    >('/admin/users', { adminKey, adminEmail }),

  adminUser: (adminKey: string, adminEmail: string, userId: string) =>
    api<Record<string, unknown>>(`/admin/users/${userId}`, { adminKey, adminEmail }),

  adminApproveUser: (adminKey: string, adminEmail: string, userId: string, days: number) =>
    api<{ success: boolean; access_expires_at: string }>(`/admin/users/${userId}/approve`, {
      adminKey,
      adminEmail,
      method: 'POST',
      body: { days },
    }),

  adminBanUser: (adminKey: string, adminEmail: string, userId: string, reason: string) =>
    api<{ success: boolean }>(`/admin/users/${userId}/ban`, {
      adminKey,
      adminEmail,
      method: 'POST',
      body: { reason },
    }),

  adminUnbanUser: (adminKey: string, adminEmail: string, userId: string) =>
    api<{ success: boolean }>(`/admin/users/${userId}/unban`, {
      adminKey,
      adminEmail,
      method: 'POST',
      body: {},
    }),

  adminExtendUser: (adminKey: string, adminEmail: string, userId: string, days: number) =>
    api<{ success: boolean; access_expires_at: string }>(`/admin/users/${userId}/extend`, {
      adminKey,
      adminEmail,
      method: 'POST',
      body: { days },
    }),

  adminInvoices: (adminKey: string, adminEmail: string) =>
    api<
      {
        id: string;
        user_id: string;
        status: string;
        amount: number;
        created_at: string;
        email?: string;
      }[]
    >('/admin/invoices', { adminKey, adminEmail }),

  adminErrors: (adminKey: string, adminEmail: string, limit?: number) =>
    api<{ id: string; created_at: string; message?: string }[]>(
      `/admin/errors${limit ? `?limit=${limit}` : ''}`,
      { adminKey, adminEmail }
    ),

  adminResolveError: (adminKey: string, adminEmail: string, id: string) =>
    api<{ resolved: boolean }>(`/admin/errors/${id}/resolve`, {
      adminKey,
      adminEmail,
      method: 'POST',
      body: {},
    }),

  adminFeatureFlags: (adminKey: string, adminEmail: string) =>
    api<
      {
        key: string;
        enabled: boolean;
        message_type: string;
        custom_message: string | null;
      }[]
    >('/admin/feature-flags', { adminKey, adminEmail }),

  adminPatchFeatureFlags: (adminKey: string, adminEmail: string, updates: Record<string, { enabled?: boolean; custom_message?: string }>) =>
    api<unknown>('/admin/feature-flags', {
      adminKey,
      adminEmail,
      method: 'PATCH',
      body: updates,
    }),

  adminLogs: (adminKey: string, adminEmail: string, limit?: number) =>
    api<{ id: string; action: string; created_at: string; admin_email?: string; details?: unknown }[]>(
      `/admin/logs${limit ? `?limit=${limit}` : ''}`,
      { adminKey, adminEmail }
    ),
};
