"use client";

import { DocsMobileSidebar } from "@/components/docs/docs-mobile-sidebar";
import { DocsSidebar } from "@/components/docs/docs-sidebar";
import type { ReactNode } from "react";
import { useEffect } from "react";

type DocsShellProps = {
  children: ReactNode;
};

export function DocsShell({ children }: DocsShellProps) {
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) {
      return;
    }
    const id = hash.replace("#", "");
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex w-full max-w-[90rem]">
        <aside className="hidden lg:flex lg:w-64 xl:w-72 shrink-0 flex-col border-r border-border">
          <div className="sticky top-0 max-h-screen overflow-y-auto py-8 pl-6 pr-4">
            <DocsSidebar />
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <DocsMobileSidebar />
          <div className="flex-1 px-4 py-8 md:px-8 lg:px-12 lg:py-10">
            <div className="mx-auto max-w-3xl">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
