import "server-only";

import {
  buildCsvFilename,
  createCsv,
  createCsvResponse,
} from "@/lib/csv/create-csv";
import type { AdminUserListItem } from "@/types/admin-user";

const USER_CSV_HEADERS = [
  "id",
  "email",
  "role",
  "is_active",
  "must_change_password",
  "provider",
  "created_at",
  "updated_at",
] as const;

export function usersToCsvRows(users: AdminUserListItem[]): unknown[][] {
  return users.map((user) => [
    user.id,
    user.email ?? "",
    user.role,
    user.isActive,
    user.mustChangePassword,
    user.provider,
    user.profileCreatedAt,
    "",
  ]);
}

export function createUsersCsv(users: AdminUserListItem[]): string {
  return createCsv([...USER_CSV_HEADERS], usersToCsvRows(users));
}

export function createUsersCsvResponse(users: AdminUserListItem[]): Response {
  return createCsvResponse(createUsersCsv(users), buildCsvFilename("usuarios"));
}
