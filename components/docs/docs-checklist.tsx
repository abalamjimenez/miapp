import { cn } from "@/lib/utils";
import { Circle } from "lucide-react";

type DocsChecklistProps = {
  items: string[];
  className?: string;
};

export function DocsChecklist({ items, className }: DocsChecklistProps) {
  return (
    <ul className={cn("space-y-2", className)}>
      {items.map((item) => (
        <li
          key={item}
          className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground"
        >
          <Circle
            className="mt-1.5 h-3.5 w-3.5 shrink-0 stroke-[1.5] text-muted-foreground/70"
            aria-hidden
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
