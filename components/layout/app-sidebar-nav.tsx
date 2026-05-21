"use client";

import {
  AppSidebarContent,
  type AppSidebarContentProps,
} from "@/components/layout/app-sidebar-content";

/** Sidebar de escritorio (legacy). Preferir `AppPrivateLayout`. */
export function AppSidebarNav(props: AppSidebarContentProps) {
  return (
    <aside className="hidden md:flex md:w-56 md:shrink-0 md:flex-col border-r border-border bg-muted/30">
      <AppSidebarContent {...props} />
    </aside>
  );
}
