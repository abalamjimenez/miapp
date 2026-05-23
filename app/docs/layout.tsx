import { BrandLogoHomeLink } from "@/components/branding/brand-logo";
import { AccentLink } from "@/components/branding/brand-accent";
import { DocsShell } from "@/components/docs/docs-shell";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Documentación",
  description:
    "Guía de instalación, configuración Supabase y despliegue de la plantilla base.",
};

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 sticky top-0 z-50">
        <div className="mx-auto flex h-14 max-w-[90rem] items-center justify-between gap-4 px-4 md:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogoHomeLink variant="compact" className="shrink-0" />
            <span className="hidden sm:inline text-muted-foreground">/</span>
            <Link
              href="/docs/install"
              className="hidden sm:inline text-sm font-medium truncate hover:underline"
            >
              Documentación
            </Link>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="secondary" className="hidden sm:inline-flex">
              Fase 9B
            </Badge>
            <AccentLink href="/login" variant="muted" className="text-xs sm:text-sm">
              Iniciar sesión
            </AccentLink>
          </div>
        </div>
      </header>
      <DocsShell>{children}</DocsShell>
    </div>
  );
}
