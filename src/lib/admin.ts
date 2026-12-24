import type { User } from 'firebase/auth';

export const ADMIN_EMAIL = 'ndtwws99@gmail.com';

/**
 * Checks whether the signed-in Firebase user is the verified site administrator.
 * Firestore security rules independently enforce the same email + email_verified check.
 */
export function isAdminUser(user: User | null | undefined): boolean {
  if (!user || !user.emailVerified || !user.email) return false;
  return user.email.trim().toLowerCase() === ADMIN_EMAIL;
}
