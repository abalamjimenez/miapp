import { ROUTES } from "@/lib/routes";
import { site } from "@/lib/site";
import Link from "next/link";

type SiteBrandProps = {
  className?: string;
  /** Si se omite, usa `site` síncrono (archivos) */
  logoText?: string;
};

export function SiteBrand({ className, logoText }: SiteBrandProps) {
  return (
    <Link href={ROUTES.HOME} className={className}>
      {logoText ?? site.branding.logoText}
    </Link>
  );
}
