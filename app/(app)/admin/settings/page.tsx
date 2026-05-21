import { SiteSettingsEditor } from "@/components/admin/site-settings-editor";
import { buildCurrentPreviewState } from "@/lib/site-settings-preview";
import { PageHeader } from "@/components/shared/page-header";
import { requireAdmin } from "@/lib/auth/get-current-profile";
import {
  isBusinessPresetKey,
} from "@/lib/business-presets";
import { modules as fileModules } from "@/lib/business-config";
import { routes } from "@/lib/routes";
import { getRuntimeBusinessState } from "@/lib/runtime-business";
import { getResolvedSiteConfig } from "@/lib/site-settings";
import { siteConfig } from "@/lib/site-config";
import Link from "next/link";
import { Suspense } from "react";

function SettingsFallback() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      <div className="h-9 w-56 rounded bg-muted" />
      <div className="h-48 rounded-lg border bg-muted/50" />
      <div className="h-40 rounded-lg border bg-muted/50" />
    </div>
  );
}

async function AdminSettingsContent() {
  await requireAdmin();

  const [resolved, runtime] = await Promise.all([
    getResolvedSiteConfig(),
    getRuntimeBusinessState(),
  ]);

  const { itemsModule: modules, moduleFields, activeBusinessType } = runtime;
  const configuredType = resolved.config.business.type;
  const usesPresetFallback =
    !isBusinessPresetKey(configuredType) ||
    activeBusinessType !== configuredType;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={routes.adminSettings.label}
        description="Panel de configuración por pestañas. Vista previa local y confirmación antes de guardar cambios importantes."
      />

      <div
        className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm"
        role="status"
      >
        Los cambios se guardan en <span className="font-mono text-xs">site_settings</span>.
        Branding, metadata, menú lateral y módulo{" "}
        <span className="font-mono text-xs">/items</span> usan configuración runtime (Fase 6C).{" "}
        La vista previa (7B) y las pestañas (7D) son locales hasta pulsar Guardar.
      </div>

      <SiteSettingsEditor
        defaults={resolved.config}
        currentPreview={buildCurrentPreviewState(
          resolved.config,
          runtime.activeBusinessType,
          modules,
          moduleFields,
        )}
        settingsId={resolved.databaseRow?.id ?? null}
        source={resolved.source}
        databaseOverrides={resolved.databaseOverrides}
        configuredBusinessType={configuredType}
        fileItemsLabel={fileModules.items.label}
        fileBusinessType={siteConfig.business.type}
        usesPresetFallback={usesPresetFallback}
      />

      <p className="text-sm text-muted-foreground">
        <Link href={routes.admin.href} className="underline hover:text-foreground">
          ← Volver a {routes.admin.label}
        </Link>
      </p>
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<SettingsFallback />}>
      <AdminSettingsContent />
    </Suspense>
  );
}
