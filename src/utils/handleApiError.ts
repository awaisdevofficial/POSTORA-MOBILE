import { ApiError, is403 } from '../api';

const STATUS_ROUTES: Record<string, string> = {
  PENDING_APPROVAL: 'Pending',
  BANNED: 'Banned',
  ACCESS_EXPIRED: 'Expired',
};

/**
 * If the error is a 403 with PENDING_APPROVAL, BANNED, or ACCESS_EXPIRED, navigate to the matching screen.
 * Returns true if handled (caller should not show error message), false otherwise.
 * navigation: { navigate: (name: string) => void }
 */
export function handleApiError(e: unknown, navigation: { navigate: (name: string) => void }): boolean {
  if (!is403(e)) return false;
  const code = (e as ApiError).errorCode ?? (e as ApiError).message;
  const route = code && STATUS_ROUTES[code];
  if (route) {
    navigation.navigate(route);
    return true;
  }
  return false;
}
