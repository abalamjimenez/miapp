"use client";

import { AccentBadge } from "@/components/branding/brand-accent";
import { Badge } from "@/components/ui/badge";
import { formatRoleLabel, ROLES, type UserRole } from "@/types/roles";
import { cn } from "@/lib/utils";

type UserRoleBadgeProps = {
  role: UserRole;
  className?: string;
};

export function UserRoleBadge({ role, className }: UserRoleBadgeProps) {
  const label = formatRoleLabel(role);

  if (role === ROLES.USER) {
    return (
      <Badge variant="secondary" className={cn("font-medium", className)}>
        {label}
      </Badge>
    );
  }

  return (
    <AccentBadge
      variant={role === ROLES.SUPERADMIN ? "solid" : "soft"}
      className={className}
    >
      {label}
    </AccentBadge>
  );
}
