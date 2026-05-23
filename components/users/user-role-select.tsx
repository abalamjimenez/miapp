"use client";

import { ASSIGNABLE_ROLES } from "@/lib/users/role-rules";
import { formatRoleLabel, type UserRole } from "@/types/roles";
import { cn } from "@/lib/utils";

const selectClassName =
  "flex h-9 w-full min-w-[7.5rem] rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

type UserRoleSelectProps = {
  id: string;
  name?: string;
  value: UserRole;
  onChange: (role: UserRole) => void;
  disabled?: boolean;
  className?: string;
};

export function UserRoleSelect({
  id,
  name = "role",
  value,
  onChange,
  disabled,
  className,
}: UserRoleSelectProps) {
  return (
    <select
      id={id}
      name={name}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value as UserRole)}
      className={cn(selectClassName, className)}
      aria-label="Rol del usuario"
    >
      {ASSIGNABLE_ROLES.map((role) => (
        <option key={role} value={role}>
          {formatRoleLabel(role)}
        </option>
      ))}
    </select>
  );
}
