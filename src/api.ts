import { API_URL, MOBILE_REDIRECT_SCHEME } from './config';

/** Thrown by api() so callers can detect 401 (retry with refresh) or 403 (PENDING_APPROVAL, BANNED, ACCESS_EXPIRED). */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public errorCode?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function is401(e: unknown): e is ApiError {
  return e instanceof ApiError && e.status === 401;
}

export function is403(e: unknown): e is ApiError {
  return e instanceof ApiError && e.status === 403;
}

type ApiOptions = {
  token?: string | null;
  body?: unknown;
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  adminKey?: string;
  adminEmail?: string;
};

function buildFetchError(url: string, err: unknown): Error {
  const message =
    err instanceof TypeError && err.message === 'Failed to fetch'
      ? `Network error: cannot reach ${url}. Check connectivity.`
      : err instanceof Error
        ? err.message
        : 'Network request failed';
  return new Error(message);
}

export async function api<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
  const { token, body, method = 'GET', adminKey, adminEmail } = options;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (adminKey) headers['X-Admin-Key'] = adminKey;
  if (adminEmail) headers['X-Admin-Email'] = adminEmail;

  const url = `${API_URL}${path}`;
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      mode: 'cors',
    });
  } catch (err) {
    throw buildFetchError(url, err);
  }

  const data = await res.json().catch(() => ({}));
  const msg = data?.error || data?.message || `Request failed: ${res.status}`;
  const message = typeof msg === 'string' ? msg : `Request failed: ${res.status}`;

  if (!res.ok) {
    const errorCode = res.status === 403 && typeof data?.error === 'string' ? data.error : undefined;
    throw new ApiError(message, res.status, errorCode);
  }
  return data as T;
}

/** Result of email/password login. Backend: POST /auth/login-email. */
export type LoginResult =
  | { success: true; access_token: string; refresh_token: string }
  | { success: false; status: 401 | 500 | 504 | 0; message: string }
  | { success: false; status: 200; needsRedirect: true; redirectUrl: string };

/**
 * Email/password login. Mobile: send redirect_url "postora://auth/callback"; backend returns tokens.
 * 200 + access_token → success. 401 → invalid credentials or set password on web. 500 → try again. 504 → timeout.
 */
export async function loginWithEmailPassword(email: string, password: string): Promise<LoginResult> {
  const url = `${API_URL}/auth/login-email`;
  const body = { email: email.trim(), password, redirect_url: MOBILE_REDIRECT_SCHEME };
  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      mode: 'cors',
    });
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.message.includes('timeout') || err.message.includes('Timeout') || err.name === 'AbortError');
    return {
      success: false,
      status: 0,
      message: isTimeout
        ? 'Request timed out. Please try again.'
        : err instanceof Error
          ? err.message
          : 'Network error. Check your connection.',
    };
  }

  const data = await res.json().catch(() => ({}));
  const serverMessage = typeof data?.error === 'string' ? data.error : '';

  if (res.status === 504) {
    return { success: false, status: 504, message: 'Request timed out. Please try again.' };
  }
  if (res.status === 500) {
    return { success: false, status: 500, message: 'Login failed. Try again.' };
  }
  if (res.status === 401) {
    const message =
      serverMessage.toLowerCase().includes('password') && serverMessage.toLowerCase().includes('web')
        ? 'Use the app website to set a password first.'
        : 'Invalid email or password.';
    return { success: false, status: 401, message };
  }
  if (res.ok) {
    if (data.access_token && data.refresh_token) {
      return { success: true, access_token: data.access_token, refresh_token: data.refresh_token };
    }
    if (data.redirectUrl) {
      return { success: false, status: 200, needsRedirect: true, redirectUrl: data.redirectUrl };
    }
  }
  return { success: false, status: 0, message: serverMessage || 'Login failed. Try again.' };
}

/**
 * Refresh session using refresh_token. Backend may expose POST /auth/refresh with body { refresh_token }.
 * Returns new tokens or null if refresh not supported or failed.
 */
export async function refreshSession(refreshToken: string): Promise<{ access_token: string; refresh_token: string } | null> {
  const url = `${API_URL}/auth/refresh`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
      mode: 'cors',
    });
    if (!res.ok) return null;
    const data = await res.json().catch(() => ({}));
    if (data.access_token) return { access_token: data.access_token, refresh_token: data.refresh_token ?? refreshToken };
    return null;
  } catch {
    return null;
  }
}

export const apiCalls = {
  health: () => api<{ ok: boolean }>('/health'),

  /** @deprecated Use loginWithEmailPassword for proper 401/500/504 handling. */
  loginEmail: (email: string, password: string, redirectUrl: string = MOBILE_REDIRECT_SCHEME) =>
    api<{ redirectUrl?: string; access_token?: string; refresh_token?: string }>('/auth/login-email', {
      method: 'POST',
      body: { email, password, redirect_url: redirectUrl },
    }),

  getFeatureFlags: (token: string) =>
    api<Record<string, { enabled: boolean; messageType: string; message: string }>>('/api/feature-flags', { token }),

  getMyInvoices: (token: string) =>
    api<{ id: string; status: string; amount?: number; created_at?: string; invoice_number?: string; description?: string; due_date?: string; paid_at?: string | null; currency?: string }[]>('/api/invoices', { token }),

  /** Returns HTML string for view/print. */
  getInvoiceHtml: async (token: string, invoiceId: string): Promise<string> => {
    const url = `${API_URL}/api/invoices/${invoiceId}/html`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      mode: 'cors',
    });
    if (!res.ok) throw new Error('Invoice not found');
    return res.text();
  },

  getGenerationPaused: (token: string) =>
    api<{ generation_paused: boolean }>('/api/settings/generation-paused', { token }),

  setGenerationPaused: (token: string, paused: boolean) =>
    api<{ success: boolean; generation_paused: boolean }>('/api/settings/generation-paused', {
      token,
      method: 'PATCH',
      body: { paused },
    }),

  /** Trigger content generation job for the current user. */
  triggerGenerate: (token: string, force?: boolean) =>
    api<{ success: boolean; message?: string; result?: unknown }>('/api/generate', {
      token,
      method: 'POST',
      body: { force: !!force },
    }),

  getKieKeyStatus: (token: string) =>
    api<{ hasKey: boolean; valid: boolean; paid: boolean; credits: number }>('/api/kie-key-status', { token }),

  /** Trigger like & comment automation (n8n webhook). Payload must include user_id. */
  triggerLikeComment: (token: string, payload: { user_id: string }) =>
    api<{ success?: boolean }>('/api/automation/trigger-like-comment', {
      token,
      method: 'POST',
      body: payload,
    }),

  /** Trigger reply-to-comments automation (n8n webhook). Payload must include user_id. */
  triggerReplyComments: (token: string, payload: { user_id: string }) =>
    api<{ success?: boolean }>('/api/automation/trigger-reply-comments', {
      token,
      method: 'POST',
      body: payload,
    }),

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

  updatePassword: (token: string, newPassword: string) =>
    api<{ success: boolean }>('/api/auth/update-password', {
      token,
      method: 'POST',
      body: { newPassword },
    }),

  regenerateImage: (token: string, postId: string) =>
    api<{ success?: boolean }>('/api/regenerate-image', { token, method: 'POST', body: { postId } }),

  generateImageForPost: (token: string, postId: string) =>
    api<{ success?: boolean }>('/api/generate-image-for-post', { token, method: 'POST', body: { postId } }),

  generateVideoForPost: (token: string, postId: string, options?: { duration?: number; prompt?: string }) =>
    api<{ success?: boolean }>('/api/generate-video-for-post', {
      token,
      method: 'POST',
      body: { postId, ...options },
    }),

  validateKieKey: (token: string, apiKey: string) =>
    api<{ valid?: boolean }>('/api/validate-kie-key', { token, method: 'POST', body: { apiKey } }),

  regeneratePost: (token: string, postId: string) =>
    api<{ success?: boolean }>('/api/regenerate-post', { token, method: 'POST', body: { postId } }),

  publishNow: (token: string, postId: string, contentOnly?: boolean) =>
    api<{ success?: boolean }>('/api/publish-now', {
      token,
      method: 'POST',
      body: { postId, contentOnly },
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
