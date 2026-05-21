"use client";

import { BrandLogo } from "@/components/branding/brand-logo";
import {
  AppSidebarContent,
  type AppSidebarContentProps,
} from "@/components/layout/app-sidebar-content";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type MobileAppSidebarProps = AppSidebarContentProps;

export function MobileAppSidebar(props: MobileAppSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const close = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    close();
  }, [pathname, close]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, close]);

  const {
    logoText,
    appName,
    accentColor,
    logoImageUrl,
    logoSize,
  } = props;

  return (
    <>
      <header className="flex md:hidden items-center gap-3 border-b border-border px-4 py-3 sticky top-0 z-40 bg-background shrink-0">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setIsOpen(true)}
          aria-label="Abrir menú"
          aria-expanded={isOpen}
          aria-controls="mobile-app-sidebar-drawer"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <BrandLogo
          logoText={logoText}
          appName={appName}
          accentColor={accentColor}
          logoImageUrl={logoImageUrl}
          logoSize={logoSize}
          variant="compact"
          href={null}
          className="min-w-0 flex-1"
        />
      </header>

      <div
        className={cn(
          "fixed inset-0 z-50 md:hidden transition-opacity",
          isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0",
        )}
        aria-hidden={!isOpen}
      >
        <button
          type="button"
          className="absolute inset-0 bg-black/50"
          onClick={close}
          tabIndex={isOpen ? 0 : -1}
          aria-label="Cerrar menú"
        />
        <aside
          id="mobile-app-sidebar-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
          className={cn(
            "absolute left-0 top-0 flex h-full w-[min(18rem,85vw)] flex-col border-r border-border bg-background shadow-xl transition-transform duration-200 ease-out",
            isOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between gap-2 border-b border-border p-4">
            <BrandLogo
              logoText={logoText}
              appName={appName}
              accentColor={accentColor}
              logoImageUrl={logoImageUrl}
              logoSize={logoSize}
              variant="full"
              href={null}
              className="min-w-0"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={close}
              aria-label="Cerrar menú"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-muted/30">
            <AppSidebarContent
              {...props}
              showLogo={false}
              onNavClick={close}
              className="min-h-full flex-1"
            />
          </div>
        </aside>
      </div>
    </>
  );
}
