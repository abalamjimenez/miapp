import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";
import { getRuntimeSiteBranding } from "@/lib/runtime-site";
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

async function HomeCta({ dashboardTitle }: { dashboardTitle: string }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  if (user) {
    return (
      <Button asChild size="lg" className="min-w-[200px]">
        <Link href={ROUTES.DASHBOARD}>Ir a {dashboardTitle}</Link>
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

export async function HomeHero() {
  const branding = await getRuntimeSiteBranding();

  return (
    <>
      <section className="flex flex-1 flex-col items-center justify-center px-6 py-16">
        <div className="w-full max-w-2xl text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              {branding.logoText}
            </h1>
            <p className="text-lg text-muted-foreground sm:text-xl">
              {branding.appDescription}
            </p>
            <p className="text-base text-muted-foreground/90">{branding.slogan}</p>
          </div>

          <Suspense fallback={<HomeCtaFallback />}>
            <HomeCta dashboardTitle={branding.dashboardTitle} />
          </Suspense>
        </div>
      </section>

      <footer className="border-t py-8 text-center text-xs text-muted-foreground">
        <p>
          {branding.logoText} · Next.js · Supabase · Vercel
        </p>
      </footer>
    </>
  );
}
