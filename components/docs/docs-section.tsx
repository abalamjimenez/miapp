import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type DocsSectionProps = {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
};

export function DocsSection({
  id,
  title,
  description,
  children,
  className,
}: DocsSectionProps) {
  return (
    <section
      id={id}
      className={cn("scroll-mt-24 border-b border-border pb-12 last:border-b-0", className)}
    >
      <header className="sticky top-14 z-10 -mx-1 mb-6 border-b border-border/80 bg-background/95 px-1 py-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:top-0">
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        {description ? (
          <p className="mt-2 text-muted-foreground leading-relaxed">{description}</p>
        ) : null}
      </header>
      <div className="docs-prose space-y-6 text-[15px] leading-relaxed text-foreground/90">
        {children}
      </div>
    </section>
  );
}
