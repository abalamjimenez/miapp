"use client";

import { UserActiveActions } from "@/components/users/user-active-actions";
import { UserPasswordResetActions } from "@/components/users/user-password-reset-actions";
import { UserPasswordStatusBadge } from "@/components/users/user-password-status-badge";
import { UserRoleActions } from "@/components/users/user-role-actions";
import {
  formatShortUserId,
  formatUserDate,
  formatUserProvider,
  getUserAvatarInitial,
} from "@/lib/users/format-user";
import { getAccentBadgeStyle } from "@/lib/accent-styles";
import { useAccentColor } from "@/components/branding/brand-accent";
import type { AdminUserListItem } from "@/types/admin-user";
import { cn } from "@/lib/utils";

type UsersTableProps = {
  users: AdminUserListItem[];
  actorId: string;
  canManageUsers: boolean;
};

function UserAvatar({
  user,
  accentColor,
}: {
  user: AdminUserListItem;
  accentColor: string;
}) {
  const initial = getUserAvatarInitial(user.fullName, user.email);

  if (user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt=""
        className="h-9 w-9 shrink-0 rounded-full object-cover"
        width={36}
        height={36}
      />
    );
  }

  return (
    <span
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
      style={getAccentBadgeStyle(accentColor, "solid")}
      aria-hidden
    >
      {initial}
    </span>
  );
}

export function UsersTable({
  users,
  actorId,
  canManageUsers,
}: UsersTableProps) {
  const accentColor = useAccentColor();

  return (
    <div className="space-y-4">
      {!canManageUsers ? (
        <p className="text-sm text-muted-foreground rounded-lg border border-dashed px-4 py-3 bg-muted/30">
          Vista de <strong>solo lectura</strong> para <strong>admin</strong>. Solo
          un <strong>superadmin</strong> puede cambiar roles.
        </p>
      ) : (
        <p className="text-sm text-muted-foreground rounded-lg border border-border px-4 py-3 bg-muted/20">
          Como superadmin puedes asignar roles y activar o desactivar cuentas. No
          puedes cambiar tu propio rol ni desactivarte. Debe quedar al menos un
          superadmin activo.
        </p>
      )}

      {/* Desktop / tablet */}
      <div className="hidden md:block overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-left">
              <th className="p-3 font-medium">Usuario</th>
              <th className="p-3 font-medium min-w-[220px]">Rol</th>
              <th className="p-3 font-medium">Proveedor</th>
              <th className="p-3 font-medium">Registro</th>
              <th className="p-3 font-medium">ID</th>
              <th className="p-3 font-medium">Estado</th>
              <th className="p-3 font-medium">Contraseña</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr
                key={user.id}
                className="border-b last:border-b-0 hover:bg-muted/20"
              >
                <td className="p-3">
                  <div className="flex items-center gap-3 min-w-[200px]">
                    <UserAvatar user={user} accentColor={accentColor} />
                    <div className="min-w-0">
                      <p className="font-medium truncate">
                        {user.fullName?.trim() || "Sin nombre"}
                      </p>
                      <p className="text-muted-foreground truncate text-xs">
                        {user.email ?? "—"}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="p-3 align-top">
                  <UserRoleActions
                    user={user}
                    actorId={actorId}
                    canManageUsers={canManageUsers}
                    layout="stacked"
                  />
                </td>
                <td className="p-3 align-top text-muted-foreground">
                  {formatUserProvider(user.provider)}
                </td>
                <td className="p-3 align-top text-muted-foreground whitespace-nowrap">
                  {formatUserDate(user.profileCreatedAt)}
                </td>
                <td className="p-3 align-top">
                  <code
                    className="text-xs text-muted-foreground"
                    title={user.id}
                  >
                    {formatShortUserId(user.id)}
                  </code>
                </td>
                <td className="p-3 align-top">
                  <UserActiveActions
                    user={user}
                    actorId={actorId}
                    canManageUsers={canManageUsers}
                  />
                </td>
                <td className="p-3 align-top">
                  <div className="space-y-2 min-w-[200px]">
                    <UserPasswordStatusBadge
                      mustChangePassword={user.mustChangePassword}
                    />
                    <UserPasswordResetActions
                      user={user}
                      actorId={actorId}
                      canManageUsers={canManageUsers}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="md:hidden flex flex-col gap-3">
        {users.map((user) => (
          <li
            key={user.id}
            className={cn("rounded-lg border bg-card p-4 shadow-sm space-y-3")}
          >
            <div className="flex items-start gap-3">
              <UserAvatar user={user} accentColor={accentColor} />
              <div className="min-w-0 flex-1">
                <p className="font-medium truncate">
                  {user.fullName?.trim() || "Sin nombre"}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {user.email ?? "—"}
                </p>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Rol</p>
              <UserRoleActions
                user={user}
                actorId={actorId}
                canManageUsers={canManageUsers}
                layout="stacked"
              />
            </div>
            <dl className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <dt className="text-muted-foreground">Proveedor</dt>
                <dd>{formatUserProvider(user.provider)}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-muted-foreground mb-1">Estado</dt>
                <dd>
                  <UserActiveActions
                    user={user}
                    actorId={actorId}
                    canManageUsers={canManageUsers}
                  />
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-muted-foreground mb-1">Contraseña</dt>
                <dd className="space-y-2">
                  <UserPasswordStatusBadge
                    mustChangePassword={user.mustChangePassword}
                  />
                  <UserPasswordResetActions
                    user={user}
                    actorId={actorId}
                    canManageUsers={canManageUsers}
                  />
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-muted-foreground">Registro</dt>
                <dd>{formatUserDate(user.profileCreatedAt)}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-muted-foreground">ID</dt>
                <dd>
                  <code className="text-[11px]" title={user.id}>
                    {formatShortUserId(user.id)}
                  </code>
                </dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
