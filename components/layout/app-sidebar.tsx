import { LogoutButton } from "@/components/auth/logout-button";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import { ROUTES } from "@/lib/routes";
import { site } from "@/lib/site";
import { isAdmin } from "@/types/roles";
import Link from "next/link";

export async function AppSidebar() {
  const profile = await getCurrentProfile();
  const showAdmin = profile && isAdmin(profile.role);

  return (
    <aside className="w-full md:w-56 border-b md:border-b-0 md:border-r border-border bg-muted/30">
      <div className="flex flex-col gap-1 p-4 md:min-h-screen">
        <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {site.appName}
        </p>
        <nav className="flex flex-col gap-1">
          <Link
            href={ROUTES.DASHBOARD}
            className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
          >
            {site.dashboardTitle}
          </Link>
          <Link
            href={ROUTES.PROFILE}
            className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
          >
            Perfil
          </Link>
          <Link
            href={ROUTES.ITEMS}
            className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
          >
            Items
          </Link>
          {showAdmin ? (
            <Link
              href={ROUTES.ADMIN}
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
            >
              Admin
            </Link>
          ) : null}
        </nav>
        <div className="mt-auto pt-4 px-3">
          <LogoutButton />
        </div>
      </div>
    </aside>
  );
}
