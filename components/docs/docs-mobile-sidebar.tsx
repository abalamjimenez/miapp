"use client";

import { DocsSidebar } from "@/components/docs/docs-sidebar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Menu, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

export function DocsMobileSidebar() {
  const [isOpen, setIsOpen] = useState(false);

  const close = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    const onHashChange = () => close();
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [close]);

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

  return (
    <>
      <header className="flex lg:hidden items-center justify-between gap-3 border-b border-border px-4 py-3 sticky top-0 z-40 bg-background">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setIsOpen(true)}
          aria-label="Abrir índice"
          aria-expanded={isOpen}
          aria-controls="docs-mobile-drawer"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <span className="text-sm font-semibold truncate">Guía de instalación</span>
        <span className="w-9" aria-hidden />
      </header>

      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden transition-opacity",
          isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        aria-hidden={!isOpen}
      >
        <button
          type="button"
          className="absolute inset-0 bg-black/50"
          onClick={close}
          tabIndex={isOpen ? 0 : -1}
          aria-label="Cerrar índice"
        />
        <aside
          id="docs-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Índice de documentación"
          className={cn(
            "absolute left-0 top-0 flex h-full w-[min(20rem,90vw)] flex-col border-r border-border bg-background shadow-xl transition-transform duration-200 ease-out",
            isOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="font-semibold text-sm">Índice</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={close}
              aria-label="Cerrar índice"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto py-4" onClick={close}>
            <DocsSidebar />
          </div>
        </aside>
      </div>
    </>
  );
}
