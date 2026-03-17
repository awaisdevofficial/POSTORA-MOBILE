/**
 * Base64url decode (works in React Native where atob may be missing).
 */
function base64UrlDecode(str: string): string {
  const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = base64.length % 4;
  const padded = pad ? base64 + '='.repeat(4 - pad) : base64;
  if (typeof globalThis !== 'undefined' && 'atob' in globalThis) {
    return (globalThis as any).atob(padded);
  }
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(padded, 'base64').toString('utf8');
  }
  return '';
}

/**
 * Decode JWT payload without verification (token is from our own backend login).
 * Returns the payload's `sub` (user id) or null.
 */
export function getUserIdFromToken(token: string | null): string | null {
  if (!token || typeof token !== 'string') return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const json = base64UrlDecode(parts[1]);
    const decoded = JSON.parse(json) as { sub?: string };
    return decoded.sub ?? null;
  } catch {
    return null;
  }
}
