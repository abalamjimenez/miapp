import { cn } from "@/lib/utils";
import { AlertCircle, Info, Lightbulb } from "lucide-react";
import type { ReactNode } from "react";

type DocsCalloutVariant = "info" | "tip" | "warning";

const variantStyles: Record<DocsCalloutVariant, string> = {
  info: "border-blue-500/30 bg-blue-500/5",
  tip: "border-emerald-500/30 bg-emerald-500/5",
  warning: "border-amber-500/30 bg-amber-500/5",
};

const variantIcons: Record<DocsCalloutVariant, typeof Info> = {
  info: Info,
  tip: Lightbulb,
  warning: AlertCircle,
};

type DocsCalloutProps = {
  title?: string;
  variant?: DocsCalloutVariant;
  children: ReactNode;
  className?: string;
};

export function DocsCallout({
  title,
  variant = "info",
  children,
  className,
}: DocsCalloutProps) {
  const Icon = variantIcons[variant];

  return (
    <div
      className={cn(
        "flex gap-3 rounded-lg border p-4 text-sm leading-relaxed",
        variantStyles[variant],
        className,
      )}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
      <div className="min-w-0 space-y-1">
        {title ? <p className="font-semibold text-foreground">{title}</p> : null}
        <div className="text-muted-foreground [&_strong]:text-foreground">{children}</div>
      </div>
    </div>
  );
}
