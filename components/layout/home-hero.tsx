import { HomeHeroBrand } from "@/components/layout/home-hero-brand";
import { HomeHeroMotion } from "@/components/layout/home-hero-motion";
import { HomeCta } from "@/components/layout/home-cta";
import { getRuntimeSiteBranding } from "@/lib/runtime-site";
import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";

function HomeCtaFallback() {
  return (
    <div className="flex flex-col sm:flex-row gap-3 justify-center">
      <div className="h-11 min-w-[160px] rounded-md bg-muted animate-pulse" />
      <div className="h-11 min-w-[160px] rounded-md bg-muted animate-pulse" />
    </div>
  );
}

async function HomeCtaLoader({ dashboardTitle }: { dashboardTitle: string }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const isAuthenticated = Boolean(data?.claims);

  return (
    <HomeCta
      isAuthenticated={isAuthenticated}
      dashboardTitle={dashboardTitle}
    />
  );
}

export async function HomeHero() {
  const branding = await getRuntimeSiteBranding();

  return (
    <>
      <section className="flex flex-1 flex-col items-center justify-center px-6 py-16">
        <HomeHeroMotion>
          <HomeHeroBrand branding={branding} />

          <Suspense fallback={<HomeCtaFallback />}>
            <HomeCtaLoader dashboardTitle={branding.dashboardTitle} />
          </Suspense>
        </HomeHeroMotion>
      </section>

      <footer className="border-t py-8 text-center text-xs text-muted-foreground">
        <p>
          {branding.logoText} · Next.js · Supabase · Vercel
        </p>
      </footer>
    </>
  );
}
