import { BrandLogoHomeLink } from "@/components/branding/brand-logo";

type SiteBrandProps = {
  className?: string;
  logoText?: string;
  accentColor?: string;
  appName?: string;
};

/** @deprecated Usa `BrandLogo` o `BrandLogoHomeLink`. Mantenido por compatibilidad. */
export function SiteBrand({
  className,
  logoText,
  accentColor,
  appName,
}: SiteBrandProps) {
  return (
    <BrandLogoHomeLink
      className={className}
      logoText={logoText}
      accentColor={accentColor}
      appName={appName}
      variant="full"
      size="md"
    />
  );
}
