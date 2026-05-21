import { site } from "@/lib/site";

export function PublicFooter() {
  return (
    <footer className="w-full flex items-center justify-center border-t py-8 text-center text-xs text-muted-foreground">
      <p>
        {site.appName} · Next.js · Supabase · Vercel
      </p>
    </footer>
  );
}
