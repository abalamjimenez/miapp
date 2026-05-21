"use client";

import { BrandLogo } from "@/components/branding/brand-logo";
import { SettingsField } from "@/components/admin/site-settings-shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadBrandLogo } from "@/lib/storage/branding-storage-client";
import { buildPreviewConfigFromDraft } from "@/lib/site-settings-preview";
import type { SiteSettingsDraft } from "@/lib/site-settings-preview";
import { useEffect, useMemo, useRef, useState } from "react";

type SiteSettingsLogoUploadProps = {
  draft: SiteSettingsDraft;
  onLogoUrlChange: (url: string) => void;
};

export function SiteSettingsLogoUpload({
  draft,
  onLogoUrlChange,
}: SiteSettingsLogoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  const previewConfig = useMemo(
    () => buildPreviewConfigFromDraft(draft),
    [draft],
  );

  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setUploadError(null);
    setUploadSuccess(null);

    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
    }
    const blobUrl = URL.createObjectURL(file);
    setLocalPreviewUrl(blobUrl);

    setIsUploading(true);

    const result = await uploadBrandLogo(file, {
      previousPublicUrl: draft.logo_image_url || null,
    });

    setIsUploading(false);

    if (!result.ok) {
      setUploadError(result.error);
      return;
    }

    onLogoUrlChange(result.publicUrl);
    setUploadSuccess("Logo subido. Pulsa Guardar configuración para persistir en la base de datos.");
    setLocalPreviewUrl(null);
    URL.revokeObjectURL(blobUrl);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function handleClearUploadedUrl() {
    onLogoUrlChange("");
    setUploadSuccess(null);
    setUploadError(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  const displayLogoUrl =
    localPreviewUrl || previewConfig.branding.logoImageUrl || null;

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <SettingsField
        id="logo_file"
        label="Subir logo"
        hint="PNG, JPEG, WebP o SVG · máximo 2 MB · bucket Supabase «branding»"
      >
        <Input
          ref={inputRef}
          id="logo_file"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          disabled={isUploading}
          onChange={handleFileChange}
          className="cursor-pointer file:mr-3 file:rounded file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-sm"
        />
      </SettingsField>

      {isUploading ? (
        <p className="text-sm text-muted-foreground" role="status">
          Subiendo logo…
        </p>
      ) : null}

      {uploadError ? (
        <p className="text-sm text-destructive" role="alert">
          {uploadError}
        </p>
      ) : null}

      {uploadSuccess ? (
        <p className="text-sm text-green-600 dark:text-green-500" role="status">
          {uploadSuccess}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-4">
        <BrandLogo
          logoText={previewConfig.branding.logoText}
          appName={previewConfig.appName}
          accentColor={previewConfig.branding.accentColor}
          logoImageUrl={displayLogoUrl}
          logoSize={previewConfig.branding.logoSize}
          variant="compact"
          href={null}
        />
        <div className="text-xs text-muted-foreground space-y-1 min-w-0">
          <p>Vista previa del logo</p>
          {previewConfig.branding.logoImageUrl ? (
            <p className="font-mono truncate max-w-[240px]">
              {previewConfig.branding.logoImageUrl}
            </p>
          ) : (
            <p>Inicial automática (sin imagen guardada)</p>
          )}
        </div>
      </div>

      {draft.logo_image_url ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isUploading}
          onClick={handleClearUploadedUrl}
        >
          Quitar URL del logo (usar inicial)
        </Button>
      ) : null}
    </div>
  );
}
