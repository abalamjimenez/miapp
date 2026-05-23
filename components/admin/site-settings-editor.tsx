"use client";

import {
  resetSiteSettings,
  saveSiteSettings,
  type ResetSiteSettingsState,
  type SiteSettingsActionState,
} from "@/app/(app)/admin/settings/actions";
import {
  handleResetFormSubmit,
  SITE_SETTINGS_RESET_FORM_ID,
  SiteSettingsResetPanel,
} from "@/components/admin/site-settings-reset";
import { SiteSettingsAdvancedTab } from "@/components/admin/site-settings-advanced-tab";
import { SiteSettingsAccentField } from "@/components/admin/site-settings-accent-field";
import { SiteSettingsLogoUpload } from "@/components/admin/site-settings-logo-upload";
import { SiteSettingsBrandingPreview } from "@/components/admin/site-settings-branding-preview";
import { SiteSettingsImpactWarning } from "@/components/admin/site-settings-impact-warning";
import { SiteSettingsModulesTab } from "@/components/admin/site-settings-modules-tab";
import { SiteSettingsPresetsTab } from "@/components/admin/site-settings-presets-tab";
import { SiteSettingsRegistrationField } from "@/components/admin/site-settings-registration-field";
import { SiteSettingsPreviewPanel } from "@/components/admin/site-settings-preview";
import { SiteSettingsSaveConfirmDialog } from "@/components/admin/site-settings-save-confirm";
import {
  LOGO_SIZE_LABELS,
  LOGO_SIZE_VALUES,
} from "@/lib/brand-logo";
import {
  selectClassName,
  SettingsField,
  textareaClassName,
  updateDraft,
} from "@/components/admin/site-settings-shared";
import { SettingsCard } from "@/components/admin/settings-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { detectImportantSettingsChanges } from "@/lib/site-settings-important-changes";
import { BUSINESS_TYPE_LABELS } from "@/lib/site-settings-labels";
import {
  draftFromResolvedConfig,
  buildPreviewBusinessState,
  type SiteSettingsDraft,
  type SiteSettingsPreviewState,
} from "@/lib/site-settings-preview";
import { validateEnabledModules } from "@/lib/modules/module-runtime";
import { BUSINESS_TYPES } from "@/types/business";
import type { SiteSettings } from "@/types/site-settings";
import type { ResolvedSiteConfig, SiteConfigSource } from "@/types/site-settings";
import { useActionState, useMemo, useRef, useState } from "react";

const initialState: SiteSettingsActionState = {};
const initialResetState: ResetSiteSettingsState = {};

type SiteSettingsEditorProps = {
  defaults: ResolvedSiteConfig;
  currentPreview: SiteSettingsPreviewState;
  settingsId?: string | null;
  source: SiteConfigSource;
  databaseOverrides: (keyof SiteSettings)[];
  configuredBusinessType: string;
  fileItemsLabel: string;
  fileBusinessType: string;
  usesPresetFallback: boolean;
};

export function SiteSettingsEditor({
  defaults,
  currentPreview,
  settingsId,
  source,
  databaseOverrides,
  configuredBusinessType,
  fileItemsLabel,
  fileBusinessType,
  usesPresetFallback,
}: SiteSettingsEditorProps) {
  const [state, formAction, isPending] = useActionState(
    saveSiteSettings,
    initialState,
  );
  const [resetState, resetFormAction, resetPending] = useActionState(
    resetSiteSettings,
    initialResetState,
  );
  const [draft, setDraft] = useState<SiteSettingsDraft>(() =>
    draftFromResolvedConfig(defaults),
  );
  const [activeTab, setActiveTab] = useState("general");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const skipConfirmRef = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  const importantChanges = useMemo(
    () => detectImportantSettingsChanges(currentPreview, draft),
    [currentPreview, draft],
  );

  const previewItemsLabel = useMemo(
    () => buildPreviewBusinessState(draft).itemsModule.label,
    [draft],
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (skipConfirmRef.current || !importantChanges.hasImportantChanges) {
      skipConfirmRef.current = false;
      return;
    }
    event.preventDefault();
    setConfirmOpen(true);
  }

  function handleConfirmSave() {
    skipConfirmRef.current = true;
    setConfirmOpen(false);
    formRef.current?.requestSubmit();
  }

  return (
    <>
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(260px,320px)]">
      <form
        ref={formRef}
        action={formAction}
        onSubmit={handleSubmit}
        className="flex flex-col gap-6 min-w-0"
      >
        {settingsId ? (
          <input type="hidden" name="settings_id" value={settingsId} />
        ) : null}

        <SettingsCard
          title="Configuración de plantilla"
          description="Organizado por pestañas. La vista previa lateral se actualiza al escribir."
        >
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="h-auto">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="business">Negocio</TabsTrigger>
              <TabsTrigger value="branding">Branding</TabsTrigger>
              <TabsTrigger value="modules">Módulos</TabsTrigger>
              <TabsTrigger value="presets">Presets</TabsTrigger>
              <TabsTrigger value="advanced">Avanzado</TabsTrigger>
            </TabsList>

            <TabsContent value="general">
              <SettingsField id="app_name" label="Nombre de la app">
                <Input
                  id="app_name"
                  name="app_name"
                  required
                  value={draft.app_name}
                  onChange={(e) =>
                    setDraft((d) => updateDraft(d, "app_name", e.target.value))
                  }
                  placeholder="Ej. NailsByShecc"
                />
              </SettingsField>
              <SettingsField id="app_short_name" label="Nombre corto">
                <Input
                  id="app_short_name"
                  name="app_short_name"
                  value={draft.app_short_name}
                  onChange={(e) =>
                    setDraft((d) =>
                      updateDraft(d, "app_short_name", e.target.value),
                    )
                  }
                  placeholder="Opcional"
                />
              </SettingsField>
              <SettingsField id="app_description" label="Descripción">
                <textarea
                  id="app_description"
                  name="app_description"
                  rows={3}
                  value={draft.app_description}
                  onChange={(e) =>
                    setDraft((d) =>
                      updateDraft(d, "app_description", e.target.value),
                    )
                  }
                  placeholder="Opcional"
                  className={textareaClassName}
                />
              </SettingsField>
              <SettingsField
                id="app_url"
                label="URL"
                hint="Opcional. http:// o https://. Vacío = fallback de archivos."
              >
                <Input
                  id="app_url"
                  name="app_url"
                  type="url"
                  value={draft.app_url}
                  onChange={(e) =>
                    setDraft((d) => updateDraft(d, "app_url", e.target.value))
                  }
                  placeholder="https://ejemplo.com"
                />
              </SettingsField>
              <SiteSettingsRegistrationField
                draft={draft}
                onDraftChange={setDraft}
              />
            </TabsContent>

            <TabsContent value="business">
              <SettingsField
                id="business_type"
                label="Tipo de negocio"
                hint="Cambia preset, menú, dashboard y formularios (vista previa y confirmación al guardar)."
              >
                <select
                  id="business_type"
                  name="business_type"
                  required
                  value={draft.business_type}
                  onChange={(e) => {
                    const nextType = e.target.value;
                    setDraft((d) => ({
                      ...updateDraft(d, "business_type", nextType),
                      enabled_modules: validateEnabledModules(
                        d.enabled_modules,
                        nextType,
                      ),
                    }));
                  }}
                  className={selectClassName}
                >
                  {BUSINESS_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {BUSINESS_TYPE_LABELS[type]} ({type})
                    </option>
                  ))}
                </select>
              </SettingsField>
              <SettingsField id="business_name" label="Nombre del negocio">
                <Input
                  id="business_name"
                  name="business_name"
                  value={draft.business_name}
                  onChange={(e) =>
                    setDraft((d) =>
                      updateDraft(d, "business_name", e.target.value),
                    )
                  }
                  placeholder="Opcional"
                />
              </SettingsField>
              <SettingsField id="business_category" label="Categoría">
                <Input
                  id="business_category"
                  name="business_category"
                  value={draft.business_category}
                  onChange={(e) =>
                    setDraft((d) =>
                      updateDraft(d, "business_category", e.target.value),
                    )
                  }
                  placeholder="Opcional"
                />
              </SettingsField>
              <SiteSettingsImpactWarning
                draft={draft}
                current={currentPreview}
                changes={importantChanges}
              />
            </TabsContent>

            <TabsContent value="branding">
              <SettingsField id="logo_text" label="Texto del logo">
                <Input
                  id="logo_text"
                  name="logo_text"
                  value={draft.logo_text}
                  onChange={(e) =>
                    setDraft((d) => updateDraft(d, "logo_text", e.target.value))
                  }
                  placeholder="Opcional"
                />
              </SettingsField>
              <SiteSettingsLogoUpload
                draft={draft}
                onLogoUrlChange={(url) =>
                  setDraft((d) => updateDraft(d, "logo_image_url", url))
                }
              />

              <SettingsField
                id="logo_size"
                label="Tamaño del logo"
                hint="Afecta sidebar, header, auth y dashboard. El hero público sigue en tamaño grande."
              >
                <select
                  id="logo_size"
                  name="logo_size"
                  value={draft.logo_size}
                  onChange={(e) =>
                    setDraft((d) => updateDraft(d, "logo_size", e.target.value))
                  }
                  className={selectClassName}
                >
                  {LOGO_SIZE_VALUES.map((value) => (
                    <option key={value} value={value}>
                      {LOGO_SIZE_LABELS[value]}
                    </option>
                  ))}
                </select>
              </SettingsField>

              <SettingsField
                id="logo_image_url"
                label="Logo URL"
                hint="Se rellena al subir un archivo o puedes pegar una URL externa. Vacío = inicial."
              >
                <Input
                  id="logo_image_url"
                  name="logo_image_url"
                  type="url"
                  value={draft.logo_image_url}
                  onChange={(e) =>
                    setDraft((d) =>
                      updateDraft(d, "logo_image_url", e.target.value),
                    )
                  }
                  placeholder="https://ejemplo.com/logo.png"
                />
              </SettingsField>
              <SettingsField id="slogan" label="Slogan">
                <Input
                  id="slogan"
                  name="slogan"
                  value={draft.slogan}
                  onChange={(e) =>
                    setDraft((d) => updateDraft(d, "slogan", e.target.value))
                  }
                  placeholder="Opcional — vacío usa preset/archivo"
                />
              </SettingsField>
              <SiteSettingsAccentField
                draft={draft}
                onAccentChange={(value) =>
                  setDraft((d) => updateDraft(d, "accent_color", value))
                }
              />
              <SiteSettingsBrandingPreview draft={draft} />
            </TabsContent>

            <TabsContent value="modules">
              <SiteSettingsModulesTab
                draft={draft}
                onDraftChange={setDraft}
                itemsModuleLabel={previewItemsLabel}
              />
            </TabsContent>

            <TabsContent value="presets">
              <SiteSettingsPresetsTab draft={draft} />
            </TabsContent>

            <TabsContent value="advanced">
              <SiteSettingsResetPanel
                source={source}
                settingsId={settingsId}
                formId={SITE_SETTINGS_RESET_FORM_ID}
                state={resetState}
                isPending={resetPending}
              />
              <SiteSettingsAdvancedTab
                source={source}
                settingsId={settingsId}
                databaseOverrides={databaseOverrides}
                configuredBusinessType={configuredBusinessType}
                activeBusinessType={currentPreview.activeBusinessType}
                runtimeItemsLabel={currentPreview.sidebarLabel}
                fileItemsLabel={fileItemsLabel}
                usesPresetFallback={usesPresetFallback}
                fileBusinessType={fileBusinessType}
              />
            </TabsContent>
          </Tabs>

          {draft.enabled_modules.map((moduleKey) => (
            <input
              key={moduleKey}
              type="hidden"
              name="enabled_modules"
              value={moduleKey}
            />
          ))}

          <div className="mt-6 flex flex-col gap-4 border-t pt-6">
            {state.error ? (
              <p className="text-sm text-destructive" role="alert">
                {state.error}
              </p>
            ) : null}
            {state.success ? (
              <p
                className="text-sm text-green-600 dark:text-green-500"
                role="status"
              >
                Configuración guardada correctamente.
              </p>
            ) : null}

            <Button type="submit" disabled={isPending} className="w-fit">
              {isPending ? "Guardando…" : "Guardar configuración"}
            </Button>
          </div>
        </SettingsCard>
      </form>

      <form
        id={SITE_SETTINGS_RESET_FORM_ID}
        action={resetFormAction}
        onSubmit={handleResetFormSubmit}
        className="hidden"
        aria-hidden
        tabIndex={-1}
      />

      <aside className="hidden xl:block min-w-0">
        <SiteSettingsPreviewPanel draft={draft} current={currentPreview} />
      </aside>
    </div>

    <div className="xl:hidden">
      <SiteSettingsPreviewPanel draft={draft} current={currentPreview} />
    </div>

    <SiteSettingsSaveConfirmDialog
      open={confirmOpen}
      onOpenChange={setConfirmOpen}
      changes={importantChanges}
      onConfirm={handleConfirmSave}
      isPending={isPending}
    />
    </>
  );
}
