"use client";

import { useRuntimeSiteBranding } from "@/components/layout/site-branding-provider";

export function PublicFooter() {
  const branding = useRuntimeSiteBranding();

  return (
    <footer className="w-full flex items-center justify-center border-t py-8 text-center text-xs text-muted-foreground">
      <p>
        {branding.logoText} · Next.js · Supabase · Vercel
      </p>
    </footer>
  );
}
