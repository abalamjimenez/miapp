import { Button } from "@/components/ui/button";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { SiteBrand } from "@/components/layout/site-brand";
import { ROUTES } from "@/lib/routes";
import { site } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Suspense } from "react";

function HomeCtaFallback() {
  return (
    <div className="flex flex-col sm:flex-row gap-3 justify-center">
      <Button size="lg" disabled className="min-w-[160px]">
        Cargando…
      </Button>
    </div>
  );
}

async function HomeCta() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  if (user) {
    return (
      <Button asChild size="lg" className="min-w-[200px]">
        <Link href={ROUTES.DASHBOARD}>Ir al dashboard</Link>
      </Button>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row gap-3 justify-center">
      <Button asChild size="lg" className="min-w-[160px]">
        <Link href={ROUTES.LOGIN}>Iniciar sesión</Link>
      </Button>
      <Button asChild size="lg" variant="outline" className="min-w-[160px]">
        <Link href={ROUTES.REGISTER}>Registrarme</Link>
      </Button>
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
      <header className="w-full border-b border-b-foreground/10">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <SiteBrand className="text-sm font-semibold" />
          <ThemeSwitcher />
        </div>
      </header>

      <section className="flex flex-1 flex-col items-center justify-center px-6 py-16">
        <div className="w-full max-w-2xl text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              {site.appName}
            </h1>
            <p className="text-lg text-muted-foreground sm:text-xl">
              {site.appDescription}
            </p>
          </div>

          <Suspense fallback={<HomeCtaFallback />}>
            <HomeCta />
          </Suspense>
        </div>
      </section>

      <footer className="border-t py-8 text-center text-xs text-muted-foreground">
        <p>
          {site.appName} · Next.js · Supabase · Vercel
        </p>
      </footer>
    </main>
  );
}
