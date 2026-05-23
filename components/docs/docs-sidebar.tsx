"use client";

import { AccentLink } from "@/components/branding/brand-accent";
import {
  INSTALL_GUIDE_DEFAULT_SECTION_ID,
  INSTALL_GUIDE_NAV,
} from "@/lib/docs/install-guide-nav";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

type DocsSidebarProps = {
  className?: string;
};

export function DocsSidebar({ className }: DocsSidebarProps) {
  const [activeId, setActiveId] = useState(INSTALL_GUIDE_DEFAULT_SECTION_ID);

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.replace("#", "");
      setActiveId(hash || INSTALL_GUIDE_DEFAULT_SECTION_ID);
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  return (
    <nav
      className={cn("flex flex-col gap-0.5 text-sm", className)}
      aria-label="Índice de la guía"
    >
      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        En esta página
      </p>
      <ul className="flex flex-col gap-0.5">
        {INSTALL_GUIDE_NAV.map((item) => {
          const isActive = activeId === item.id;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={cn(
                  "block rounded-md px-3 py-2 transition-colors hover:bg-muted",
                  isActive && "bg-muted font-medium text-foreground",
                  !isActive && "text-muted-foreground",
                )}
                onClick={() => setActiveId(item.id)}
              >
                {item.title}
              </a>
            </li>
          );
        })}
      </ul>
      <div className="mt-8 border-t border-border pt-4 px-3 space-y-2 text-xs text-muted-foreground">
        <p>
          Fuente técnica:{" "}
          <span className="font-mono text-foreground/80">
            docs/09-guia-instalacion-nuevo-proyecto.md
          </span>
        </p>
        <AccentLink href="/" variant="muted" className="no-underline hover:underline block">
          ← Volver al inicio
        </AccentLink>
      </div>
    </nav>
  );
}
