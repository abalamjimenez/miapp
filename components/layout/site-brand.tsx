import { site } from "@/lib/site";
import { ROUTES } from "@/lib/routes";
import Link from "next/link";

type SiteBrandProps = {
  className?: string;
};

export function SiteBrand({ className }: SiteBrandProps) {
  return (
    <Link href={ROUTES.HOME} className={className}>
      {site.appName}
    </Link>
  );
}
