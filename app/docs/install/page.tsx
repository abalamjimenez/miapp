import { InstallGuideContent } from "@/components/docs/install-guide-content";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Guía de instalación",
  description:
    "Instala la plantilla desde cero: Supabase, SQL, Storage, admin, branding y deploy en Vercel.",
};

export default function DocsInstallPage() {
  return <InstallGuideContent />;
}
