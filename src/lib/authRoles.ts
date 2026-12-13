export type UserRole =
  | "superAdmin"
  | "administrator"
  | "counselor"
  | "courtViewer"
  | "volunteer"
  | "client";

export interface StaffProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  emailVerified: boolean;
  assignedDepartment?: string;
  activeStatus: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SecurityAuditLog {
  id: string;
  action: string;
  actorEmail: string;
  actorUid: string;
  actorRole: UserRole;
  targetResource: string;
  details: string;
  ipAddress?: string;
  timestamp: string;
  success: boolean;
}

export const APPROVED_SUPER_ADMIN_EMAIL = "tamispencer@apwth.org";

/**
 * Validates whether the currently authenticated user meets strict Super Administrator criteria:
 * 1. Authenticated Firebase user with verified Google email
 * 2. Strictly matches tamispencer@apwth.org (no client customClaims spoofing allowed)
 */
export function isSuperAdmin(user: any): boolean {
  if (!user || typeof user.email !== "string") return false;
  const normalizedEmail = user.email.trim().toLowerCase();

  if (normalizedEmail !== APPROVED_SUPER_ADMIN_EMAIL.toLowerCase()) {
    return false;
  }

  const isVerifiedGoogleAccount =
    user.emailVerified === true ||
    Boolean(user.providerData?.some((p: any) => p.providerId === "google.com"));

  return isVerifiedGoogleAccount;
}

/**
 * Returns the effective user role. Only the verified Founder & Executive Director account
 * is elevated to superAdmin; all other public or participant sessions remain 'client'.
 */
export function getUserRole(user: any): UserRole {
  if (!user) return "client";
  if (isSuperAdmin(user)) return "superAdmin";
  return "client";
}

/**
 * Checks if the user has one of the allowed roles (strictly enforced).
 */
export function hasRequiredRole(user: any, allowedRoles: UserRole[]): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  const role = getUserRole(user);
  return allowedRoles.includes(role);
}

/**
 * Strict Executive / Staff authorization check (locked to verified Executive Director)
 */
export function isStaffMember(user: any): boolean {
  return isSuperAdmin(user);
}

/**
 * Court & participant confidential record authorization check
 */
export function isCourtAuthorized(user: any): boolean {
  return isSuperAdmin(user);
}
