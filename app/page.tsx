import { HomeHero } from "@/components/layout/home-hero";
import { SiteBrand } from "@/components/layout/site-brand";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { getRuntimeSiteBranding } from "@/lib/runtime-site";
import { Suspense } from "react";

function HomeHeaderFallback() {
  return (
    <header className="w-full border-b border-b-foreground/10">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
        <div className="h-5 w-32 animate-pulse rounded bg-muted" />
        <ThemeSwitcher />
      </div>
    </header>
  );
}

async function HomeHeader() {
  const branding = await getRuntimeSiteBranding();

  return (
    <header className="w-full border-b border-b-foreground/10">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
        <SiteBrand
          className="text-sm font-semibold"
          logoText={branding.logoText}
          appName={branding.appName}
          accentColor={branding.accentColor}
        />
        <ThemeSwitcher />
      </div>
    </header>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
      <Suspense fallback={<HomeHeaderFallback />}>
        <HomeHeader />
      </Suspense>
      <Suspense
        fallback={
          <section className="flex flex-1 items-center justify-center p-8">
            <p className="text-sm text-muted-foreground">Cargando…</p>
          </section>
        }
      >
        <HomeHero />
      </Suspense>
    </main>
  );
}
