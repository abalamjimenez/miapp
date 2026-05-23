import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { AdminUserListItem, AdminUsersListResult } from "@/types/admin-user";
import { normalizeRole } from "@/types/roles";

type AdminListUsersRow = {
  id: string;
  email: string | null;
  role: string;
  full_name: string | null;
  avatar_url: string | null;
  profile_created_at: string;
  auth_created_at: string | null;
  provider: string | null;
  is_active: boolean;
  must_change_password: boolean;
};

function mapRow(row: AdminListUsersRow): AdminUserListItem {
  return {
    id: row.id,
    email: row.email,
    role: normalizeRole(row.role),
    fullName: row.full_name,
    avatarUrl: row.avatar_url,
    profileCreatedAt: row.profile_created_at,
    authCreatedAt: row.auth_created_at,
    provider: row.provider?.trim() || "email",
    isActive: row.is_active !== false,
    mustChangePassword: row.must_change_password === true,
  };
}

/**
 * Listado SSR de usuarios vía RPC `admin_list_users` (security definer + is_admin).
 * No usa service_role en la app.
 */
export async function listAdminUsers(): Promise<AdminUsersListResult> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("admin_list_users");

  if (error) {
    console.warn("[listAdminUsers]", error.message);
    return { users: [], total: 0 };
  }

  const users = ((data ?? []) as AdminListUsersRow[]).map(mapRow);

  return {
    users,
    total: users.length,
  };
}
