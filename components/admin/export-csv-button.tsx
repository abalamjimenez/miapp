import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import Link from "next/link";

type ExportCsvButtonProps = {
  href: string;
  hasActiveFilters: boolean;
  className?: string;
};

export function ExportCsvButton({
  href,
  hasActiveFilters,
  className,
}: ExportCsvButtonProps) {
  return (
    <div className={className}>
      <Button variant="outline" size="sm" className="gap-1.5" asChild>
        <Link href={href} prefetch={false}>
          <Download className="h-3.5 w-3.5" aria-hidden />
          Exportar CSV
        </Link>
      </Button>
      <p className="mt-2 text-xs text-muted-foreground">
        {hasActiveFilters
          ? "Exporta todos los resultados que coinciden con los filtros actuales."
          : "Exporta todo el listado disponible."}
      </p>
    </div>
  );
}
