import type { UserRole } from "@/types/roles";

/** Fila del listado admin (10B.1). Placeholder para 10B.2+ (gestión). */
export type AdminUserListItem = {
  id: string;
  email: string | null;
  role: UserRole;
  fullName: string | null;
  avatarUrl: string | null;
  profileCreatedAt: string;
  authCreatedAt: string | null;
  provider: string;
  isActive: boolean;
  mustChangePassword: boolean;
};

export type AdminUsersListResult = {
  users: AdminUserListItem[];
  total: number;
};
